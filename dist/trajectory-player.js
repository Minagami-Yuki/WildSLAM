export class TrajectoryPlayer {
  constructor(sequences) {
    const $=s=>document.querySelector(s);
    this.sequences=sequences;
    this.rgb=$('#trajectory-rgb');this.ours=$('#trajectory-ours');this.baseline=$('#trajectory-baseline');
    this.videos=[this.rgb,this.ours,this.baseline];
    this.sequenceSelect=$('#trajectory-sequence');this.methodSelect=$('#comparison-method');
    this.methodControl=$('#trajectory-method-control');this.baselineFigure=$('#trajectory-baseline-frame');
    this.root=$('.tracking-pair');this.button=$('#trajectory-play');this.slider=$('#trajectory-progress');
    this.caption=$('#trajectory-caption');this.context=$('#trajectory-context');
    this.clock=$('#trajectory-clock');this.note=$('#trajectory-sequence-note');
    this.paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.visible=false;this.seeking=false;this.pendingSeek=new Map();this.lastAction=null;
    this.sequenceSelect.replaceChildren(...sequences.map(s=>new Option(s.label,s.id)));
    this.sequenceSelect.addEventListener('change',()=>this.selectSequence(this.sequenceSelect.value));
    this.methodSelect.addEventListener('change',()=>this.selectMethod(this.methodSelect.value));
    this.videos.forEach(v=>{
      v.addEventListener('loadedmetadata',()=>{
        if(this.pendingSeek.has(v)) {
          v.currentTime=Math.min(this.pendingSeek.get(v),v.duration-.05);
          this.pendingSeek.delete(v);
        }
      });
      for(const event of ['canplay','seeked','waiting'])v.addEventListener(event,()=>this.apply());
      v.addEventListener('error',()=>{
        if(v.getAttribute('src')){v.classList.add('media-error');this.context.textContent='Video unavailable';this.apply();}
      });
    });
    this.button.addEventListener('click',()=>{this.paused=!this.paused;this.ensureLoaded();this.apply();});
    this.slider.addEventListener('input',()=>{
      this.seeking=true;this.videos.forEach(v=>v.pause());
      this.ensureLoaded();
      const time=Number(this.slider.value)*this.sequence.duration;
      this.activeVideos.forEach(v=>{
        if(Number.isFinite(v.duration))v.currentTime=Math.min(time,v.duration-.05);
        else this.pendingSeek.set(v,time);
      });
      this.updateClock(time);
    });
    this.slider.addEventListener('change',()=>{this.seeking=false;this.apply();});
    document.addEventListener('visibilitychange',()=>this.apply());
    this.selectSequence(sequences[0].id);
    this.observer=new IntersectionObserver(entries=>{
      this.visible=entries[0].isIntersecting;
      if(this.visible)this.ensureLoaded();
      this.apply();
    },{threshold:.02});
    this.observer.observe(this.root);
    this.timer=setInterval(()=>this.sync(),100);
  }
  get activeVideos(){return this.videos.filter(v=>v.dataset.active==='true');}
  setMedia(video,asset,time=0) {
    video.pause();video.removeAttribute('src');video.removeAttribute('data-lazy-src');
    video.classList.remove('media-error');this.pendingSeek.delete(video);
    video.dataset.active=String(!!asset);
    if(asset){video.poster=asset.poster;video.dataset.lazySrc=asset.src;this.pendingSeek.set(video,time);}
    else video.removeAttribute('poster');
    video.load();
  }
  selectSequence(id) {
    this.sequence=this.sequences.find(s=>s.id===id);
    const s=this.sequence;this.videos.forEach(v=>v.pause());
    this.sequenceSelect.value=id;this.slider.value=0;this.updateClock(0);
    this.methodSelect.replaceChildren(...s.methods.map(m=>new Option(m.name,m.id)));
    const method=s.methods.find(m=>m.id===s.defaultMethod) || s.methods[0];
    this.methodControl.hidden=!method;this.baselineFigure.hidden=!method;
    this.root.classList.toggle('single-method',!method);
    this.setMedia(this.rgb,s.media.rgb);this.setMedia(this.ours,s.media.wildslam);
    this.setMedia(this.baseline,method?s.media[method.id]:null);
    if(method){this.methodSelect.value=method.id;this.caption.textContent=method.name;}
    this.context.textContent='Final trajectories';
    this.note.textContent=s.nominalTime
      ? 'Heads uses matched frame indices with nominal 30 Hz timing, not a measured capture clock.'
      : s.units==='m' ? '' : 'OmniWorld-Game retains the original ground-truth coordinate units.';
    this.note.hidden=!this.note.textContent;
    if(this.visible)this.ensureLoaded();this.apply();
  }
  selectMethod(id) {
    const method=this.sequence.methods.find(m=>m.id===id);
    if(!method)return;
    const time=this.rgb.currentTime;
    this.videos.forEach(v=>v.pause());
    this.setMedia(this.baseline,this.sequence.media[id],time);
    this.caption.textContent=method.name;
    if(this.visible)this.ensureLoaded();this.apply();
  }
  ensureLoaded() {
    this.activeVideos.forEach(v=>{
      if(!v.getAttribute('src')){v.src=v.dataset.lazySrc;v.load();}
    });
  }
  apply() {
    const active=this.activeVideos;
    // Wait for every panel before resuming the common RGB-clock playback.
    const play=this.visible&&!this.paused&&!this.seeking&&!document.hidden
      &&active.every(v=>v.readyState>=3&&!v.seeking&&!v.error&&!this.pendingSeek.has(v));
    this.videos.forEach(v=>{
      if(play&&active.includes(v)) {if(v.paused)v.play().catch(()=>{});}
      else v.pause();
    });
    const action=this.paused?'Play':'Pause';
    if(this.lastAction!==action){
      this.lastAction=action;
      this.button.innerHTML=`<i data-lucide="${this.paused?'play':'pause'}"></i>`;
      this.button.setAttribute('aria-label',`${action} trajectories`);
      this.button.title=`${action} trajectories`;window.lucide?.createIcons();
    }
  }
  updateClock(time) {
    this.clock.textContent=`${Math.min(20,Math.floor(time)).toString().padStart(2,'0')} / 20 s`;
  }
  sync() {
    if(!this.visible||this.seeking||!Number.isFinite(this.rgb.duration)||this.pendingSeek.size)return;
    const time=this.rgb.currentTime;
    this.slider.value=time/this.rgb.duration;this.updateClock(time);
    for(const v of this.activeVideos.slice(1)) {
      if(v.readyState>=2&&!v.seeking&&Math.abs(v.currentTime-time)>.08)v.currentTime=time;
    }
  }
}
