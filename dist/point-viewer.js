import * as THREE from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {PLYLoader} from './vendor/PLYLoader.js';

export async function createPointViewer(container,buffer) {
  let geometry=new PLYLoader().parse(buffer);
  const positions=geometry.getAttribute('position');
  if(!positions||positions.count===0)throw new Error('No vertex positions in the PLY file.');
  const colors=geometry.getAttribute('color');
  const step=Math.max(1,Math.ceil(positions.count/500000));
  const xyz=[],rgb=[];
  for(let i=0;i<positions.count;i+=step){
    const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
    if(![x,y,z].every(Number.isFinite))continue;
    xyz.push(x,y,z);
    if(colors)rgb.push(colors.getX(i),colors.getY(i),colors.getZ(i));
  }
  geometry.dispose();geometry=new THREE.BufferGeometry();
  if(!xyz.length)throw new Error('No finite vertex positions in the PLY file.');
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  if(rgb.length)geometry.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  geometry.computeBoundingSphere();
  const center=geometry.boundingSphere.center.clone();
  const radius=Math.max(geometry.boundingSphere.radius,0.01);
  geometry.translate(-center.x,-center.y,-center.z);
  const scene=new THREE.Scene();scene.background=new THREE.Color('#0a0d0c');
  const camera=new THREE.PerspectiveCamera(48,1,radius/1000,radius*1000);
  camera.position.set(radius*.8,-radius*.55,radius*2.5);camera.lookAt(0,0,0);
  const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.outputColorSpace=THREE.SRGBColorSpace;container.replaceChildren(renderer.domElement);
  const material=new THREE.PointsMaterial({size:2,sizeAttenuation:false,vertexColors:!!rgb.length,color:rgb.length?0xffffff:0x80cda2});
  const points=new THREE.Points(geometry,material);scene.add(points);
  const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.08;controls.saveState();
  let needsPixelCheck=true;
  controls.addEventListener('change',()=>{container.dataset.cameraPosition=camera.position.toArray().map(n=>n.toFixed(3)).join(',');});
  const resize=new ResizeObserver(()=>{const w=container.clientWidth,h=container.clientHeight;if(!w||!h)return;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();needsPixelCheck=true;});
  resize.observe(container);
  let frame;
  function render(){
    frame=requestAnimationFrame(render);controls.update();renderer.render(scene,camera);
    if(needsPixelCheck&&container.clientWidth>0){
      needsPixelCheck=false;
      const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
      const pixels=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
      let foreground=0;
      for(let i=0;i<pixels.length;i+=4)if(Math.max(pixels[i],pixels[i+1],pixels[i+2])>40)foreground++;
      container.dataset.renderedPixels=String(foreground);container.dataset.canvasSize=`${w}x${h}`;
    }
  }
  render();
  return {count:xyz.length/3,reset:()=>controls.reset(),setPointSize:s=>{material.size=s;},dispose:()=>{cancelAnimationFrame(frame);resize.disconnect();controls.dispose();geometry.dispose();material.dispose();renderer.dispose();container.replaceChildren();}};
}
