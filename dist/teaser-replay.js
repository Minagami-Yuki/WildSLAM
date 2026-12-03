export async function mountTeaserReplay(){
  const film=document.querySelector('#teaser-film'), nav=document.querySelector('#teaser-nav');
  if(!film || !nav)return;
  let data;
  try{
    const response=await fetch(new URL('./assets/teaser-replay/timing.json',import.meta.url));
    if(!response.ok)return;
    data=await response.json();
  }catch{return;} // The film still has native playback controls.
  const {chapters,fps}=data;
  const viewer=document.querySelector('#image-dialog');
  let active=0;
  const buttons=chapters.map((ch,i)=>{
    const btn=document.createElement('button');
    btn.type='button';btn.textContent=String(ch.number).padStart(2,'0');
    btn.title='View '+ch.number+' · frame '+ch.frame;
    btn.setAttribute('aria-label',btn.title);
    btn.addEventListener('click',()=>{
      film.pause();
      // Seek inside the hold, including when native metadata has not loaded yet.
      const seek=()=>{film.currentTime=ch.time+1/fps;};
      if(film.readyState)seek();
      else {
        film.onloadedmetadata=()=>{film.onloadedmetadata=null;seek();};
        film.load();
      }
      highlight(i);
    });
    nav.append(btn);return btn;
  });
  const zoom=document.createElement('button');
  zoom.type='button';zoom.className='teaser-view';
  zoom.addEventListener('click',()=>{
    film.pause();
    const ch=chapters[active], title='Point-cloud projection · view '+ch.number+' · frame '+ch.frame;
    document.querySelector('#dialog-title').textContent=title;
    const im=document.querySelector('#dialog-image');
    im.alt=title;im.src='assets/teaser-replay/view-'+ch.number+'.webp';
    viewer.showModal();
  });
  nav.append(zoom);
  function highlight(index){
    active=index;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    zoom.textContent='View projection '+String(index+1).padStart(2,'0');
  }
  function sync(){
    const t=film.currentTime+.001;
    highlight(chapters.reduce((found,ch,i)=>ch.time<=t?i:found,0));
  }
  for(const event of ['playing','timeupdate','seeked','ended'])film.addEventListener(event,sync);
  // The still poster previews view 4 before playback begins.
  highlight(3);nav.hidden=false;
}
