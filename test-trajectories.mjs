import assert from 'node:assert/strict';
import {TrajectoryPlayer} from './dist/trajectory-player.js';
import {trajectorySequences} from './dist/trajectory-data.js';

class Element {
  constructor(){this.dataset={};this.attributes={};this.events={};this.children=[];this.currentTime=0;this.readyState=0;this.duration=NaN;this.paused=true;this.seeking=false;this.value='';this.hidden=false;this.classList={add(){},remove(){},toggle(){}};}
  addEventListener(name,fn){(this.events[name]??=[]).push(fn);}
  emit(name){for(const fn of this.events[name]||[])fn();}
  replaceChildren(...children){this.children=children;}
  setAttribute(key,value){this.attributes[key]=value;}
  getAttribute(key){return this.attributes[key]??null;}
  removeAttribute(key){delete this.attributes[key];}
  set src(value){this.setAttribute('src',value);}
  get src(){return this.getAttribute('src');}
  load(){this.readyState=0;this.duration=NaN;this.currentTime=0;}
  pause(){this.paused=true;}
  play(){this.paused=false;return Promise.resolve();}
}
const elements=new Map();
globalThis.document={hidden:false,querySelector(selector){if(!elements.has(selector))elements.set(selector,new Element());return elements.get(selector);},addEventListener(){}};
globalThis.matchMedia=()=>({matches:false});
globalThis.Option=class {constructor(text,value){this.text=text;this.value=value;}};
globalThis.window={};
globalThis.IntersectionObserver=class {observe(){}};
const player=new TrajectoryPlayer(trajectorySequences);
clearInterval(player.timer);
const ready=()=>{
  for(const v of player.activeVideos){v.duration=20;v.readyState=4;v.emit('loadedmetadata');v.emit('canplay');}
};
player.visible=true;player.ensureLoaded();ready();
assert.equal(player.activeVideos.length,3);
assert.ok(player.activeVideos.every(v=>!v.paused));
player.rgb.currentTime=9.25;player.sync();
assert.equal(player.ours.currentTime,9.25);
player.selectMethod('pi3mos');
assert.ok(player.activeVideos.every(v=>v.paused),'All panels wait for replacement media');
ready();
assert.equal(player.baseline.currentTime,9.25,'Method switch retains the RGB timeline');
assert.ok(player.activeVideos.every(v=>!v.paused));
player.paused=true;player.apply();
player.slider.value=.6;player.slider.emit('input');player.slider.emit('change');
assert.ok(player.activeVideos.every(v=>v.currentTime===12&&v.paused));
player.selectSequence(trajectorySequences.find(s=>s.sequence==='heads/seq-01').id);
assert.equal(player.activeVideos.length,2);
assert.equal(player.baseline.src,null);
assert.ok(player.baselineFigure.hidden&&player.methodControl.hidden);
assert.equal(player.methodSelect.options?.length || player.sequence.methods.length,0);
ready();
player.selectSequence(trajectorySequences.find(s=>s.sequence==='46c3d62be7f0').id);
assert.equal(player.activeVideos.length,3);
assert.equal(player.methodSelect.value,'droidw_omega');
ready();player.paused=false;player.apply();
player.baseline.readyState=2;player.baseline.emit('waiting');
assert.ok(player.activeVideos.every(v=>v.paused),'Buffering pauses every panel');
player.baseline.readyState=4;player.baseline.emit('canplay');
assert.ok(player.activeVideos.every(v=>!v.paused));
player.visible=false;player.apply();
assert.ok(player.activeVideos.every(v=>v.paused),'Offscreen playback stops');
console.log('Passed: source switch, method-time preservation, pause/seek, missing baseline, buffering barrier, offscreen pause.');
