import {benchmarks,methods,focalMethods,scenes} from './data.js';
import {trajectorySequences} from './trajectory-data.js';
import {TrajectoryPlayer} from './trajectory-player.js';
import {mountPaperDetails} from './paper-details.js';
import {mountHeroDemo} from './hero-demo.js';

mountHeroDemo();

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const icons = () => window.lucide?.createIcons();
const toast = text => {
  $('#toast').textContent = text;
  $('#toast').classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => $('#toast').classList.remove('show'), 5000);
};
const numeric = value => typeof value === 'number' && Number.isFinite(value);
const displayValue = value => numeric(value) ? value.toFixed(2) : value === 'OOM' ? 'OOM' : '—';
const safePlay = v => {if (v.readyState >= 2) v.play().catch(() => {});};

// Each source GIF may have a different encoded duration; align its normalized phase.
class MediaGroup {
  constructor(videos,button,slider,root) {
    this.videos = videos; this.button = button; this.slider = slider;
    this.paused = reduceMotion; this.visible = false; this.seeking = false;
    videos.forEach(v => {
      v.addEventListener('loadeddata', () => {if (this.visible && !this.paused) safePlay(v);});
      v.addEventListener('error', () => {v.classList.add('media-error');});
    });
    this.observer = new IntersectionObserver(entries => {
      this.visible = entries[0].isIntersecting;
      if (this.visible) this.ensureLoaded();
      this.apply();
    },{threshold:0.08});
    this.observer.observe(root);
    button.addEventListener('click', () => {this.paused=!this.paused;this.ensureLoaded();this.apply();});
    slider.addEventListener('input', () => {
      this.seeking=true;
      videos.forEach(v => {if (Number.isFinite(v.duration)) v.currentTime=Number(slider.value)*v.duration;});
    });
    slider.addEventListener('change', () => {this.seeking=false;});
    this.timer=setInterval(() => this.sync(),200);
    this.apply();
  }
  ensureLoaded() {
    this.videos.forEach(v => {
      if (v.dataset.lazySrc && !v.getAttribute('src')) {v.src=v.dataset.lazySrc;v.load();}
    });
  }
  apply() {
    this.videos.forEach(v => {if (this.visible&&!this.paused&&!document.hidden) safePlay(v);else v.pause();});
    const action=this.paused?'Play':'Pause';
    this.button.innerHTML=`<i data-lucide="${this.paused?'play':'pause'}"></i>`;
    this.button.setAttribute('aria-label',`${action} playback`);this.button.title=`${action} playback`;icons();
  }
  sync() {
    if (!this.visible||this.seeking) return;
    const lead=this.videos[0];
    if (!Number.isFinite(lead.duration)||lead.duration===0) return;
    const phase=lead.currentTime/lead.duration;
    this.slider.value=phase;
    this.videos.slice(1).forEach(v => {
      if (Number.isFinite(v.duration)&&v.duration>0) {
        const expected=phase*v.duration;
        v.playbackRate=Math.max(0.25,Math.min(4,v.duration/lead.duration));
        if (Math.abs(v.currentTime-expected)>0.35) v.currentTime=expected;
      }
    });
  }
}

const rgb=$('#rgb-video'),cue=$('#cue-video'),cloud=$('#cloud-video');
const sceneGroup=new MediaGroup([rgb,cue,cloud],$('#scene-play'),$('#scene-progress'),$('.media-layout'));
let activeScene=$('[data-scene][aria-selected="true"]').dataset.scene;
function setMedia(v,name) {
  v.pause();v.removeAttribute('src');v.dataset.lazySrc=`assets/${name}.mp4`;v.poster=`assets/${name}.jpg`;
}
function selectScene(name) {
  activeScene=name;
  const s=scenes[name];
  setMedia(rgb,`${name}-rgb`);setMedia(cue,s.cue);setMedia(cloud,`${name}-cloud`);
  $('#rgb-caption').textContent=s.rgbLabel;$('#cue-caption').textContent=s.cueLabel;$('#scene-caption').textContent=s.caption;
  $$('[data-scene]').forEach(b=>b.setAttribute('aria-selected',b.dataset.scene===name));
  $('#scene-progress').value=0;
  if (sceneGroup.visible) sceneGroup.ensureLoaded();
  sceneGroup.apply();
}
$$('[data-scene]').forEach(b=>b.addEventListener('click',()=>{closePointCloud();selectScene(b.dataset.scene);}));
selectScene(activeScene);

// Arrow-key navigation complements pointer/touch tabs.
$$('[role=tablist]').forEach(list=>list.addEventListener('keydown',e=>{
  if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
  const tabs=[...list.querySelectorAll('[role=tab]')];const current=tabs.indexOf(document.activeElement);if(current<0)return;
  e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(current+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
  tabs[next].focus();tabs[next].click();
}));

const best=benchmarks.map((_,i)=>Math.min(...methods.map(m=>m.values[i]).filter(numeric)));
const chartData=methods.map((m,i)=>({
  label:m.name,data:m.values.map((v,j)=>numeric(v)?best[j]/v:null),
  borderColor:m.color,backgroundColor:`${m.color}${i===0?'27':'0c'}`,
  borderWidth:i===0?3:1.7,pointRadius:i===0?3:2,pointHoverRadius:6,
  pointBackgroundColor:m.color,fill:m.values.every(numeric),spanGaps:false,
  hidden:!m.selected,order:i===0?0:1,
}));
let chart;
function createRadar() {
  if (chart) return;
  if (!window.Chart) {toast('Chart library could not be loaded. Exact results remain available in the table.');return;}
  chart=new window.Chart($('#radar'),{
    type:'radar',data:{labels:benchmarks.map(b=>b.label),datasets:chartData},
    options:{responsive:true,maintainAspectRatio:false,animation:reduceMotion?false:{duration:350},layout:{padding:12},
      onClick:(event,elements)=>{if(elements.length){$('#benchmark').value=elements[0].index;updateScores();}},
      plugins:{legend:{display:false},tooltip:{backgroundColor:'#162d22',padding:12,titleFont:{size:14},bodyFont:{size:13},callbacks:{
        title:items=>benchmarks[items[0].dataIndex].name,
        label:ctx=>`${methods[ctx.datasetIndex].name}: ${displayValue(methods[ctx.datasetIndex].values[ctx.dataIndex])} ${benchmarks[ctx.dataIndex].unit}`,
      }}},scales:{r:{min:0,max:1,ticks:{stepSize:.25,display:false},grid:{color:'#dfe7e2'},angleLines:{color:'#dfe7e2'},pointLabels:{font:{family:'Inter, Segoe UI, sans-serif',size:14,weight:500},color:'#4c6055',padding:14}}}},
  });
}
const toggles=$('#method-toggles');
methods.forEach((m,i)=>{
  const label=document.createElement('label');const input=document.createElement('input');input.type='checkbox';input.checked=m.selected;input.style.accentColor=m.color;
  const name=document.createElement('span');name.textContent=m.name;label.append(input,name);toggles.append(label);
  input.addEventListener('change',()=>{m.selected=input.checked;if(chart){chart.setDatasetVisibility(i,input.checked);chart.update();}});
});
function updateScores() {
  const index=Number($('#benchmark').value),b=benchmarks[index],ours=methods[0].values[index];
  $('#score-context').textContent=b.name;
  $('#score-value').innerHTML=`${displayValue(ours)}<span>${b.unit}</span>`;
  $('#score-summary').textContent=ours===best[index]?'Lowest ATE among uncalibrated methods':'Second-lowest ATE among uncalibrated methods';
  $('#metric-heading').textContent=`ATE RMSE (${b.unit}) ↓`;
  $('#score-rows').innerHTML=[...methods].sort((a,b)=>{
    if(a.name==='WildSLAM')return -1;if(b.name==='WildSLAM')return 1;
    return (numeric(a.values[index])?a.values[index]:Infinity)-(numeric(b.values[index])?b.values[index]:Infinity);
  }).map(m=>`<tr class="${m.name==='WildSLAM'?'ours':''}"><td><span class="color-dash" style="background:${m.color}"></span>${m.name}</td><td class="${m.values[index]===best[index]?'best-value':''}">${displayValue(m.values[index])}</td></tr>`).join('');
}
$('#benchmark').addEventListener('change',updateScores);updateScores();
$('#full-results').innerHTML=`<thead><tr><th>Method</th>${benchmarks.map(b=>`<th>${b.name}<br>(${b.unit}) ↓</th>`).join('')}</tr></thead><tbody>${methods.map(m=>`<tr class="${m.name==='WildSLAM'?'ours':''}"><td>${m.name}</td>${m.values.map((v,i)=>`<td>${v===best[i]?`<strong>${displayValue(v)}</strong>`:displayValue(v)}</td>`).join('')}</tr>`).join('')}</tbody>`;

const trajectoryGroup=new TrajectoryPlayer(trajectorySequences);
mountPaperDetails();
function setFocal(index) {
  $$('[data-focal]').forEach(b=>b.setAttribute('aria-selected',Number(b.dataset.focal)===index));
  const maximum=Math.max(...focalMethods.map(m=>m.values[index]));
  $('#focal-bars').innerHTML=focalMethods.map(m=>`<div class="focal-row ${m.name==='WildSLAM'?'ours':''}"><span>${m.name}</span><div class="focal-track"><div class="focal-fill" style="width:${m.values[index]/maximum*100}%"></div></div><strong>${m.values[index].toFixed(2)}%</strong></div>`).join('');
}
$$('[data-focal]').forEach(b=>b.addEventListener('click',()=>setFocal(Number(b.dataset.focal))));setFocal(0);

const dialog=$('#image-dialog');
$$('[data-image]').forEach(b=>b.addEventListener('click',()=>{
  $('#dialog-title').textContent=b.dataset.title;$('#dialog-image').src=b.dataset.image;$('#dialog-image').alt=b.dataset.title;dialog.showModal();
}));
$('#close-dialog').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
$('#output-fullscreen').addEventListener('click',async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await $('#output-surface').requestFullscreen();}catch{toast('Fullscreen is unavailable in this browser.');}
});

let pointViewer=null;
function closePointCloud() {
  pointViewer?.dispose();pointViewer=null;
  $('#point-viewer').hidden=true;$('#viewer-controls').hidden=true;$('#point-loading').hidden=true;cloud.hidden=false;
  $('#output-label').innerHTML='<i data-lucide="box"></i>Static reconstruction';$('#scene-status').textContent='Rendered reconstruction';
  sceneGroup.apply();icons();
}
$('#open-ply').addEventListener('click',()=>$('#ply-input').click());
$('#close-cloud').addEventListener('click',closePointCloud);
$('#ply-input').addEventListener('change',async e=>{
  const file=e.target.files[0];if(!file)return;
  if(file.size>200*1024*1024){toast('Choose a PLY file smaller than 200 MB.');e.target.value='';return;}
  closePointCloud();cloud.hidden=true;cloud.pause();$('#point-viewer').hidden=false;$('#point-loading').hidden=false;$('#point-loading').textContent='Loading point cloud…';
  try{
    const {createPointViewer}=await import('./point-viewer.js');
    pointViewer=await createPointViewer($('#point-viewer'),await file.arrayBuffer());
    $('#viewer-controls').hidden=false;$('#point-loading').hidden=true;
    $('#output-label').textContent=file.name;$('#scene-status').textContent=`${pointViewer.count.toLocaleString()} points · local file`;
  }catch(error){closePointCloud();toast(`Unable to load this point cloud: ${error.message}`);}
  e.target.value='';
});
$('#reset-cloud').addEventListener('click',()=>pointViewer?.reset());
$('#point-size').addEventListener('input',e=>pointViewer?.setPointSize(Number(e.target.value)));
document.addEventListener('visibilitychange',()=>sceneGroup.apply());
window.addEventListener('DOMContentLoaded',()=>{icons();createRadar();});
if(document.readyState!=='loading'){icons();createRadar();}

// Read-only diagnostics for reproducible QA, not an application control surface.
window.wildslamDiagnostics=()=>({scene:activeScene,benchmark:benchmarks[Number($('#benchmark').value)].name,chartReady:!!chart,cloudPoints:pointViewer?.count||0,media:$$('video').map(v=>({id:v.id,ready:v.readyState,width:v.videoWidth,height:v.videoHeight,error:v.error?.message||null}))});
