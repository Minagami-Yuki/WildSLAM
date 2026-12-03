// Hotspots and connections use the original figure's 2400 x 819 coordinates.
const paths = {
  frames:'M365 125H394', graph:'M520 192V239', evidence:'M641 326H667V217H716',
  edge:'M641 326H667V450H715', prior:'M520 407V453', depth:'M520 535V580',
  anchor:'M632 693H676', weights:'M966 574V626', aux:'M1247 236H1286',
  patch:'M1293 561H1272V450H1214', prefix:'M1543 561H1517',
  focal:'M1401 600V627', confidence:'M1401 523V495', route:'M1401 322V287',
  base:'M1270 692C1270 614 1303 605 1312 679', resume:'M1313 701C1311 780 1274 780 1270 712',
  verify:'M1804 631V289', keep:'M1564 190V155',
  feedback:'M1564 57V32H520V51', map:'M1840 104H1890'
};
const stages = [
  ['Recurrent frontend',[397,57,246,136],['frames','feedback','graph'],'Dense correspondences link observations across frames; a motion filter selects keyframes.','RGB frames and the current geometry','Correspondence targets, confidences and keyframe graph'],
  ['Reliability fusion',[686,56,560,520],['evidence','edge','patch','weights','aux'],'Cross-view features estimate dynamic uncertainty. Edge alignment and patch agreement adjust the reliability of existing matches.','Frontend confidence, DINO features, edge and patch cues','Base weights with dynamic reliability; auxiliary weights without it'],
  ['Metric3D depth anchor',[398,458,244,79],['prior','depth','anchor'],'Metric3D supplies a depth anchor for each keyframe. It constrains base BA, not the focal solver.','Keyframe RGB and initialization focal scale','Metric inverse-depth prior'],
  ['VGGT-Ω priors',[1292,522,219,79],['prefix','patch','confidence','focal'],'A short video prefix initializes shared intrinsics. Patch cues weight matches, while confidence schedules recovery.','Video prefix and selected keyframes','Initial intrinsics, patch reliability and recovery confidence'],
  ['Reliability-weighted base BA',[686,629,559,131],['weights','anchor','base','resume'],'Base bundle adjustment stabilizes poses and inverse depths while holding intrinsics fixed.','Weighted correspondences and metric inverse depth','Base pose–depth state at the current intrinsics'],
  ['Shared-focal coupled BA',[1331,629,503,131],['base','resume','focal','verify'],'From the base state, the solver jointly refines one shared focal length, poses and inverse depths. The principal point and focal ratio stay fixed.','Base state, correspondence targets, auxiliary weights and focal prior','Coupled candidate: focal length, poses and inverse depths'],
  ['Geometry-verified updates',[1292,189,544,95],['aux','route','verify','keep'],'Confidence schedules a recovery attempt. Reprojection consistency and the induced pose change determine whether to commit or roll back the whole candidate.','Base snapshot, recovery candidate and graph measurements','Accepted candidate or restored base state'],
  ['Persistent online state',[1292,56,544,98],['keep','feedback','map'],'The retained geometry feeds the next frontend update and supplies trajectory and static reconstruction outputs.','Retained intrinsics, keyframe poses and inverse depths','Next tracking state, camera trajectory and scene geometry'],
  ['Base to focal refinement',[1249,624,80,71],['base'],'Focal refinement starts from the pose and depth estimates established by base BA.','Base geometry at the current intrinsics','Starting state for shared-focal BA'],
  ['Return to tracking',[1249,696,80,72],['resume'],'Tracking continues from the retained state, using its intrinsics in subsequent base BA updates.','Retained intrinsics, poses and inverse depths','Geometry for subsequent tracking updates']
];

// Supplement: tab:supp_tum_intrinsic_accuracy and tab:supp_early_focal_freezing.
const tum = [
  ['Sitting / halfsphere',1.486,.353,.847,.674],['Sitting / rpy',2.513,9.162,.963,.560],
  ['Sitting / static',1.050,4.820,3.193,1.050],['Sitting / xyz',2.863,4.559,2.757,.436],
  ['Walking / halfsphere',.907,.354,.518,.687],['Walking / rpy',.452,10.142,1.320,.819],
  ['Walking / static',1.126,3.223,2.660,1.126],['Walking / xyz',2.335,1.890,1.428,.452]
];
export function mountPaperDetails() {
  const by=id=>document.getElementById(id);
  const frame=by('depth-frame'),view=by('depth-view'),ref=by('depth-ref'),split=by('depth-split');
  const names={wildpose:'WildPose',pi3mos:'Pi3MOS-SLAM',gt:'Ground truth'};
  function updateDepth(){
    const error=view.value==='relative_error',gtOption=ref.querySelector('[value=gt]');
    if(error && ref.value==='gt')ref.value='wildpose';
    gtOption.disabled=error;
    const stem='assets/depth/'+frame.value+'-',scene=frame.selectedOptions[0].textContent;
    for(const [id,suffix,label] of [
      ['depth-left',ref.value+'_'+view.value,names[ref.value]+' '+view.selectedOptions[0].textContent],
      ['depth-right','wildslam_cvd_'+view.value,'WildSLAM '+view.selectedOptions[0].textContent],
      ['depth-rgb','rgb','RGB input'],['depth-gt','gt_depth','Ground-truth depth']]){
      const img=by(id);img.src=stem+suffix+'.png';img.alt=label+', '+scene;
    }
    by('depth-left-label').textContent=names[ref.value];
  }
  for(const sel of [frame,view,ref])sel.addEventListener('change',updateDepth);
  function updateSplit(){
    by('depth-wipe').style.setProperty('--split',split.value+'%');
    split.setAttribute('aria-valuetext',split.value+' percent '+names[ref.value]);
  }
  ref.addEventListener('change',updateSplit);view.addEventListener('change',updateSplit);
  split.addEventListener('input',updateSplit);updateSplit();
  const select=by('method-stage'),layer=by('method-hotspots'),flow=by('flow-paths');
  let chosen=4;
  function show(index,mode='idle'){
    const [name,,edges,description,input,output]=stages[index];
    select.value=String(index);
    by('method-description').textContent=description;
    by('method-in').textContent=input;by('method-out').textContent=output;
    for(const b of layer.children)b.setAttribute('aria-pressed',String(mode!=='idle' && b.title===name));
    if(mode==='idle'){flow.replaceChildren();return;}
    const strokes=mode==='animate'?['flow-line','flow-pulse']:['flow-line'];
    flow.replaceChildren(...edges.flatMap(edge=>strokes.map(cls=>{
      const p=document.createElementNS('http://www.w3.org/2000/svg','path');
      p.setAttribute('d',paths[edge]);p.setAttribute('class',cls);
      if(cls==='flow-line')p.setAttribute('marker-end','url(#flow-tip)');
      return p;
    })));
  }
  stages.forEach(([name,[x,y,w,h]],i)=>{
    const b=document.createElement('button');
    b.type='button';b.title=name;b.setAttribute('aria-label',name);
    b.style.cssText='left:'+x/24+'%;top:'+y/8.19+'%;width:'+w/24+'%;height:'+h/8.19+'%';
    b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show(i,'animate');});
    b.addEventListener('pointerleave',()=>show(chosen));
    b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))show(i,'static');});
    b.addEventListener('blur',()=>show(chosen));
    b.addEventListener('click',e=>{chosen=i;show(i,e.pointerType==='mouse' && b.matches(':hover')?'animate':'static');});layer.append(b);
    select.add(new Option(name,i));
  });
  select.addEventListener('change',()=>{chosen=Number(select.value);show(chosen,'static');});show(chosen);

  function table(id,caption,headers,rows){
    const t=document.createElement('table'),cap=t.createCaption();cap.textContent=caption;cap.className='sr-only';
    const h=t.createTHead().insertRow();
    function cell(row,tag,value,scope){
      const c=document.createElement(tag);if(scope)c.scope=scope;c.textContent=value;row.append(c);
    }
    headers.forEach(v=>cell(h,'th',v,'col'));
    const body=t.createTBody();
    rows.forEach(([label,...values])=>{const row=body.insertRow();cell(row,'th',label,'row');values.forEach(v=>cell(row,'td',v));});
    by(id).append(t);
  }
  table('calib-sequences','Per-sequence relative focal error (%) on TUM Dynamic',
    ['Sequence','VGGT-Ω init.','DroidCalib (12 fr.)','DroidCalib (full)','WildSLAM'],
    [...tum.map(([name,...v])=>[name,...v.map(n=>n.toFixed(3))]),['Mean ± SD','1.592 ± 0.871','4.313 ± 3.708','1.711 ± 1.011','0.726 ± 0.258']]);
  table('calib-freeze','Effect of early focal freezing',
    ['Focal policy','Bonn ATE (m)','Bonn focal (%)','Downtown ATE (m)','Downtown focal (%)'],
    [['Fixed initialization','0.0261','4.36','0.8137','6.50'],['Early freeze','0.0241','2.01','0.4856','4.38'],['Full online refinement','0.0221','1.38','0.3137','2.10']]);
}
