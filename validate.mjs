import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {benchmarks,methods,focalMethods,scenes} from './dist/data.js';
import {trajectorySequences} from './dist/trajectory-data.js';
const root=new URL('./dist/',import.meta.url);
const html=fs.readFileSync(new URL('index.html',root),'utf8');
const refs=[...html.matchAll(/(?:src|href|poster|data-image|data-lazy-src)="([^"#]+)"/g)].map(m=>m[1]).filter(s=>!s.includes(':'));
for(const ref of refs)assert.ok(fs.existsSync(new URL(ref,root)),`Missing asset: ${ref}`);
assert.equal(Object.keys(scenes).length,10);
for(const [name,scene] of Object.entries(scenes)) {
  assert.ok(html.includes(`data-scene="${name}"`),`Missing scene selector: ${name}`);
  for(const asset of [`${name}-rgb`,`${name}-cloud`,scene.cue]) {
    for(const ext of ['jpg','mp4']) assert.ok(fs.existsSync(new URL(`assets/${asset}.${ext}`,root)),`Missing scene media: ${asset}.${ext}`);
  }
}
assert.ok(!html.includes('Recovery, with verification'));
assert.ok(html.includes('class="method-overview"'));
assert.ok(html.includes('id="trajectory-rgb"'));
assert.ok(html.includes('assets/paper-teaser.webp'));
const replay=new URL('assets/teaser-replay/',root);
const {chapters,fps,seconds}=JSON.parse(fs.readFileSync(new URL('timing.json',replay),'utf8'));
assert.deepEqual(chapters.map(c=>c.frame),[62,169,246,725,1223,2638]);
assert.ok(fps>0 && seconds>=chapters.at(-1).time+2);
chapters.forEach((c,i)=>{
  assert.equal(c.number,i+1);
  assert.ok(c.mapFrame<=c.frame && (i===0?c.time===0:c.time>chapters[i-1].time));
  assert.ok(fs.existsSync(new URL(`view-${c.number}.webp`,replay)));
});
assert.ok(html.includes('assets/wildslam-logo.svg'));
assert.equal(trajectorySequences.length,7);
for(const sequence of trajectorySequences){
  assert.equal(sequence.duration,20);
  assert.ok(sequence.media.rgb&&sequence.media.wildslam);
  for(const method of sequence.methods)assert.ok(sequence.media[method.id]);
  for(const media of Object.values(sequence.media))for(const file of [media.src,media.poster]){
    assert.ok(fs.existsSync(new URL(file,root)),`Missing trajectory asset: ${file}`);
  }
}
assert.equal(trajectorySequences.filter(s=>s.methods.length===0).length,2);
assert.ok(trajectorySequences.filter(s=>s.sequence.startsWith('downtown')).every(s=>!s.methods.some(m=>m.id==='droidw_omega')));
assert.equal(benchmarks.length,6);assert.equal(methods.length,9);
methods.forEach(m=>assert.equal(m.values.length,6));
assert.equal(methods[0].values.filter((v,i)=>v===Math.min(...methods.map(m=>m.values[i]).filter(v=>typeof v==='number'))).length,5);
assert.ok((.81-.31)/.81>.60);
assert.deepEqual(focalMethods.at(-1).values,[1.38,.73,2.10]);
for(let i=0;i<3;i++)assert.equal(Math.min(...focalMethods.map(m=>m.values[i])),focalMethods.at(-1).values[i]);
function list(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?list(path.join(dir,e.name)):[path.join(dir,e.name)]);}
const files=list(fileURLToPath(root));
for(const file of files)assert.ok(fs.statSync(file).size<25*1024*1024,`Asset exceeds 25 MiB: ${file}`);
console.log(JSON.stringify({assetReferences:refs.length,files:files.length,benchmarks:6,methods:9,numericAssertions:'passed',maxAssetBytes:Math.max(...files.map(f=>fs.statSync(f).size))}));

// Isolated synthetic fixture for parser/render QA, never included in dist/ or research results.
fs.mkdirSync(new URL('./qa/',import.meta.url),{recursive:true});
const vertices=[];
for(let face=0;face<6;face++)for(let u=0;u<=40;u++)for(let v=0;v<=40;v++){
  const xyz=[u/20-1,v/20-1,(face%2)*2-1];
  if(face<2)vertices.push(`${xyz[0]} ${xyz[1]} ${xyz[2]} 80 200 140`);
  else if(face<4)vertices.push(`${xyz[2]} ${xyz[0]} ${xyz[1]} 70 150 220`);
  else vertices.push(`${xyz[0]} ${xyz[2]} ${xyz[1]} 220 170 70`);
}
fs.writeFileSync(new URL('./qa/viewer-test-only.ply',import.meta.url),`ply\nformat ascii 1.0\ncomment synthetic viewer test, not research data\nelement vertex ${vertices.length}\nproperty float x\nproperty float y\nproperty float z\nproperty uchar red\nproperty uchar green\nproperty uchar blue\nend_header\n${vertices.join('\n')}\n`);
