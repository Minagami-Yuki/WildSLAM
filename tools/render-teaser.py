"""Export the paper teaser replay from the source slide and synchronized GIF pair."""
import argparse
import bisect
import csv
import io
import json
import os
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from zipfile import ZipFile

from PIL import Image, ImageDraw, ImageFont


STOPS = [62, 169, 246, 725, 1223, 2638]
RGB = [10, 9, 15, 14, 13, 12]
VIEWS = [2, 7, 6, 5, 4, 3]
FPS = 12
W, H = 1440, 884
NS = {'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
      'p': 'http://schemas.openxmlformats.org/presentationml/2006/main'}
GREEN, INK, GRAY = '#126249', '#172820', '#52665b'


def source_slide(path):
    with ZipFile(path) as z:
        slide = ET.fromstring(z.read('ppt/slides/slide1.xml'))
        def pic(i):
            im = Image.open(io.BytesIO(z.read(f'ppt/media/image{i}.png'))).convert('RGBA')
            bg = Image.new('RGBA', im.size, 'white')
            return Image.alpha_composite(bg, im).convert('RGB')
        tree = slide.find('.//p:spTree', NS)
        bg = tree.find('p:pic', NS)
        box = bg.find('p:spPr/a:xfrm', NS)
        ox, oy = (int(box[0].get(k)) for k in ('x', 'y'))
        bw, bh = (int(box[1].get(k)) for k in ('cx', 'cy'))
        # Slide 1 contains two sets of numbers: keep the six markers on the map.
        markers = {}
        for shape in tree.findall('p:sp', NS):
            txt = ''.join(n.text or '' for n in shape.findall('.//a:t', NS)).strip()
            if txt not in '1 2 3 4 5 6'.split():
                continue
            x = shape.find('p:spPr/a:xfrm', NS)
            px = (int(x[0].get('x')) + int(x[1].get('cx'))/2 - ox)/bw
            py = (int(x[0].get('y')) + int(x[1].get('cy'))/2 - oy)/bh
            if 0 <= px <= 1 and 0 <= py <= 1:
                markers[int(txt)] = (px, py)
        assert sorted(markers) == list(range(1, 7))
        rect = bg.find('p:blipFill/a:srcRect', NS)
        overview = pic(1)
        l,t,r,b = [int(rect.get(k, '0')) / 100000 for k in ('l','t','r','b')]
        overview = overview.crop((round(l*overview.width),round(t*overview.height),
                                 round((1-r)*overview.width),round((1-b)*overview.height)))
        return [pic(i) for i in RGB], [pic(i) for i in VIEWS], overview, markers


def main():
    p = argparse.ArgumentParser()
    p.add_argument('deck', type=Path)
    p.add_argument('render', type=Path)
    p.add_argument('originals', type=Path)
    p.add_argument('output', type=Path)
    args = p.parse_args()
    out = args.output
    out.mkdir(parents=True, exist_ok=True)
    rgb, view, overview, markers = source_slide(args.deck)
    for i, f in enumerate(STOPS):
        # Bind slide imagery to timestamps by pixel identity, not merely slide order.
        src = Image.open(args.originals / f'{f:06d}.png').convert('RGB')
        proj, = args.originals.glob(f'frame_*_ts_{f:08d}.png')
        assert src.tobytes() == rgb[i].tobytes() and Image.open(proj).convert('RGB').tobytes() == view[i].tobytes()
        view[i].resize((960,540),Image.Resampling.LANCZOS).save(out/f'view-{i+1}.webp',quality=89)
    manifest = json.loads((args.render/'render_metadata.json').read_text())
    movie_frames = [v['source_frame'] for v in manifest['frame_manifest']]
    assert manifest['sequence']=='71707cffa152' and movie_frames == sorted(set(movie_frames))
    with (args.render/'timeline.csv').open() as src:
        assert set(STOPS) <= {int(row['source_frame']) for row in csv.DictReader(src)}
    sequence = sorted(set(STOPS) | {f for f in movie_frames if STOPS[0]<f<STOPS[-1]})
    map_gif = Image.open(args.render/'02_pointcloud_growth_camera.gif')
    rgb_gif = Image.open(args.render/'01_rgb.gif')
    assert map_gif.n_frames == rgb_gif.n_frames == len(movie_frames)
    fontdir = Path(os.environ.get('WINDIR','C:/Windows'))/'Fonts'
    sizes = {}
    def font(size,bold=False):
        if (size,bold) not in sizes:
            sizes[size,bold]=ImageFont.truetype(str(fontdir/('segoeuib.ttf' if bold else 'segoeui.ttf')),size)
        return sizes[size,bold]
    def label(x,y,s,size=20,color=INK,bold=False,anchor='la'):
        draw.text((x,y),s,font=font(size,bold),fill=color,anchor=anchor)
    def tile(im,x,y,w,h):
        canvas.paste(im.resize((w,h),Image.Resampling.LANCZOS),(x,y))
    history, chapters, tick, prev = [], [], 0, -1
    with TemporaryDirectory() as tmp:
        target = Path(tmp)/'replay.mp4'
        cmd=['ffmpeg','-y','-hide_banner','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24',
             '-s',f'{W}x{H}','-r',str(FPS),'-i','pipe:0','-an','-c:v','libx264','-preset','fast',
             '-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',str(target)]
        proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
        try:
            for f in sequence:
                k=bisect.bisect_right(movie_frames,f)-1
                station=bisect.bisect_right(STOPS,f)-1
                stop=f in STOPS
                if k!=prev:
                    map_gif.seek(k); rgb_gif.seek(k)
                    current_map=map_gif.convert('RGB')
                    prev=k
                incoming=rgb[station] if stop else rgb_gif.convert('RGB')
                history=(history+[(f,incoming.resize((224,126),Image.Resampling.LANCZOS))])[-6:]
                canvas=Image.new('RGB',(W,H),'#f5f8f6')
                draw=ImageDraw.Draw(canvas)
                label(20,8,'RGB input',22,bold=True)
                label(1420,9,f'Frame {f:,}',20,GREEN,True,'ra')
                for j,(frame,img) in enumerate(history):
                    x=20+(6-len(history)+j)*236
                    canvas.paste(img,(x,44))
                    if j==len(history)-1: draw.rectangle((x,44,x+223,169),outline='#47c38c',width=4)
                label(20,179,'Third-person map growth',22,bold=True)
                label(883,183,f'Map through frame {movie_frames[k]:,}',17,GRAY,anchor='ra')
                tile(current_map,20,217,864,486)
                label(910,179,'Paper viewpoint',22,bold=True)
                label(1418,183,'Final map',17,GRAY,anchor='ra')
                tile(overview,910,217,510,222)
                for n,(px,py) in markers.items():
                    x=910+px*510;y=217+py*222
                    color=GREEN if n==station+1 else '#607169'
                    draw.ellipse((x-11,y-11,x+11,y+11),fill=color,outline='white',width=2)
                    label(x,y,str(n),13,'white',True,'mm')
                label(910,452,'Keyframe projection',21,bold=True)
                label(1420,455,f'{station+1:02d}  /  {STOPS[station]:,}',18,GREEN,True,'ra')
                tile(view[station],910,488,382,215)
                label(20,714,'Projected static point cloud',22,bold=True)
                for j,frame in enumerate(STOPS):
                    x=20+j*236
                    if j<=station:
                        tile(view[j],x,752,224,126)
                    else:
                        draw.rectangle((x,752,x+223,877),fill='#e6ece8')
                    if j==station: draw.rectangle((x,752,x+223,877),outline='#47c38c',width=4)
                    draw.rounded_rectangle((x+6,759,x+42,786),radius=4,fill=GREEN if j==station else '#43564c')
                    label(x+24,772,f'{j+1:02d}',15,'white',True,'mm')
                if stop:
                    chapters.append({'number':station+1,'frame':f,'mapFrame':movie_frames[k],'time':tick/FPS})
                    if station==3: canvas.save(out/'poster.webp',quality=88)
                nxt=STOPS[min(station+1,5)]
                group=sum(STOPS[station] < v < nxt for v in sequence)
                repeats=(7 if station==0 else 24) if stop else max(2, round(20/max(1,group)))
                raw=canvas.tobytes()
                for _ in range(repeats): proc.stdin.write(raw)
                tick+=repeats
        finally:
            proc.stdin.close()
            if proc.wait(): raise RuntimeError('ffmpeg failed')
        shutil.copyfile(target,out/'mapping-replay.mp4')
    data={'fps':FPS,'seconds':tick/FPS,'chapters':chapters}
    (out/'timing.json').write_text(json.dumps(data,indent=2)+'\n')
    print(json.dumps(data))


if __name__=='__main__': main()
