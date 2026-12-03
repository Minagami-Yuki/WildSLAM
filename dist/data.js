// Transcribed from the canonical CVPR2027 TeX on 2026-12-02.
// null is unavailable, "OOM" is out of memory. Neither is a numerical score.
export const benchmarks = [
  {name:'Bonn',label:'Bonn',unit:'cm'},
  {name:'TUM Dynamic',label:['TUM','Dynamic'],unit:'cm'},
  {name:'DROID-W Downtown',label:['DROID-W','Downtown'],unit:'m'},
  {name:'DyCheck',label:'DyCheck',unit:'unitless ×100'},
  {name:'7-Scenes',label:'7-Scenes',unit:'cm'},
  {name:'TUM Static',label:['TUM','Static'],unit:'cm'},
];
export const methods = [
  {name:'WildSLAM',color:'#16794e',values:[2.21,1.54,0.31,1.61,4.60,3.50],selected:true},
  {name:'DROID-W*',color:'#577fa7',values:[2.61,1.88,0.81,1.63,5.35,7.18],selected:true},
  {name:'WildPose*',color:'#bf7f58',values:[2.47,1.57,1.67,1.97,4.98,6.18],selected:true},
  {name:'VGGT-SLAM 2.0',color:'#b8a051',values:[3.97,1.66,2.25,6.26,6.75,4.14],selected:true},
  {name:'MegaSaM',color:'#8c7296',values:[3.03,2.04,'OOM',1.65,5.67,5.55],selected:true},
  {name:'Pi3MOS-SLAM',color:'#bd929a',values:[8.10,8.99,4.85,21.67,7.42,22.78],selected:false},
  {name:'LingBot-Map',color:'#7a98a0',values:[4.99,3.17,0.91,9.76,7.56,4.36],selected:false},
  {name:'SLAM-Former',color:'#686a80',values:[3.79,3.26,'OOM',null,4.23,3.90],selected:false},
  {name:'MASt3R-SLAM',color:'#aa8061',values:[7.64,9.21,2.46,null,6.59,6.06],selected:false},
];
export const focalMethods = [
  {name:'AnyCalib · single frame',values:[9.90,10.92,12.76]},
  {name:'AnyCalib · 12-frame median',values:[8.97,11.17,12.76]},
  {name:'VGGT-Ω initialization',values:[4.36,1.59,6.50]},
  {name:'DroidCalib · 12 frames',values:[5.10,4.31,21.13]},
  {name:'DroidCalib · full sequence',values:[2.58,1.71,9.99]},
  {name:'Pi3MOS-SLAM',values:[3.07,4.39,7.32]},
  {name:'WildSLAM',values:[1.38,0.73,2.10]},
];
export const scenes = {
  night:{cue:'night-reliability',cueLabel:'Reliability',rgbLabel:'RGB input',caption:'YouTube video. RGB observations, estimated reliability, and a rendered view of the accumulated static point cloud.'},
  city:{cue:'city-reliability',cueLabel:'Reliability',rgbLabel:'RGB input',caption:'YouTube video. Camera motion, independently moving objects, and the estimated static scene structure.'},
  indoor:{cue:'indoor-reliability',cueLabel:'Reliability',rgbLabel:'RGB input',caption:'YouTube video. Indoor motion and changing viewpoints with reliability-guided static reconstruction.'},
  people:{cue:'people-reliability',cueLabel:'Reliability',rgbLabel:'RGB input',caption:'YouTube video. Moving people, estimated reliability, and the accumulated static scene.'},
  street:{cue:'street-reliability',cueLabel:'Reliability',rgbLabel:'RGB input',caption:'YouTube video. Street observations and reliability-guided static reconstruction.'},
  avenue:{cue:'avenue-reliability',cueLabel:'Reliability',rgbLabel:'RGB input',caption:'YouTube video. A moving viewpoint, estimated reliability, and reconstructed scene geometry.'},
  portrait:{cue:'portrait-reliability',cueLabel:'Reliability',rgbLabel:'RGB input',caption:'YouTube video. A rainy night street with pedestrian motion, estimated reliability, and static point-cloud reconstruction.'},
  game:{cue:'game-trajectory',cueLabel:'Estimated trajectory',rgbLabel:'RGB + dynamic mask',caption:'OmniWorld-Game. A third-person follow camera, the estimated dynamic mask, camera trajectory, and static point-cloud reconstruction.'},
  'game-city':{cue:'game-city-trajectory',cueLabel:'Estimated trajectory',rgbLabel:'RGB + dynamic mask',caption:'OmniWorld-Game. Third-person camera motion with dynamic-mask, trajectory, and static-reconstruction visualizations.'},
  'game-road':{cue:'game-road-trajectory',cueLabel:'Estimated trajectory',rgbLabel:'RGB + dynamic mask',caption:'OmniWorld-Game. A further third-person sequence with dynamic-mask, trajectory, and static-reconstruction visualizations.'},
};
