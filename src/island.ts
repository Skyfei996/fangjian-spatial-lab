import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { BlockScene } from './scene';

export function island(scene:BlockScene) {
  const {controls,camera}=scene;
  controls.enablePan=false;
  controls.minZoom=.85; controls.maxZoom=1.55;
  controls.maxPolarAngle=Math.PI/2-.06;
  controls.target.set(0,.22,0);
  camera.position.set(6,8,11);
  controls.update(); controls.saveState();
  const boxes=new T.InstancedMesh(new RoundedBoxGeometry(1,1,1,2,.055),new T.MeshStandardMaterial(),400);
  let count=0;
  function box(x:number,y:number,z:number,w:number,h:number,d:number,color:string,angle=0) {
    const matrix=new T.Matrix4().makeRotationY(angle).scale(new T.Vector3(w,h,d)).setPosition(x,y,z);
    boxes.setMatrixAt(count,matrix);
    boxes.setColorAt(count++,new T.Color(color));
  }
  const grass=['#81c947','#91d34b','#74bf45','#97d956'];
  const rock=['#a86544','#985d47','#b97951','#875045'];
  for(let i=-3;i<=3;i++) for(let j=-3;j<=3;j++){
    const x=i*.7,z=j*.7,r=Math.max(Math.abs(i),Math.abs(j));
    const seed=Math.abs(i*71+j*37+i*j*13);
    if(Math.abs(i)+Math.abs(j)===6) continue;
    const depth=(r===3?.56:r===2?.99:1.44)+(seed%7)*.066;
    box(x,-.41-depth/2,z,.696,depth,.696,rock[seed%4]);
    box(x,-.3,z,.7,.29,.7,'#599638');
    box(x,-.155,z,.701,.28,.701,grass[seed%4]);
    if(r===3 && seed%3===0) box(x,-.5,z,.72,.25,.72,'#78b534');
  }
  box(0,-.06,0,3.18,.15,3.18,'#c99456');
  for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) box(i,-.031,j,.972,.1,.972,'#fff1ca');
  function tree(x:number,z:number,s:number) {
    box(x,.34*s,z,.21*s,.74*s,.21*s,'#894930');
    ['#138560','#20ac63','#60cb58'].forEach((color,i)=>{
      const w=(.86-.18*i)*s;
      box(x,(.64+.33*i)*s,z,w,.52*s,w,color);
    });
  }
  tree(-2,-1.48,1.24);tree(-2.07,-.57,.74);tree(1.97,-1.47,.98);
  tree(1.94,-.73,.55);
  for(const [x,z] of [[-2,.22],[-1.75,1.23],[1.16,2.08],[2.15,.39],[-.95,-2],[.74,-2],[-1.22,2]]){
    for(let i=-1;i<=1;i++) box(x+i*.11,.06,z+i*.03,.075,i===0?.26:.16,.08,'#46a73a');
    box(x,.23,z,.16,.14,.16,x>0?'#ffb402':'#fff9eb');
  }
  for(const [x,z,s] of [[-2,.84,1],[-2.2,1.07,.58],[1.9,1.12,.75]]){
    box(x,.11*s,z,.15*s,.24*s,.15*s,'#ffebbc');
    box(x,.28*s,z,.38*s,.2*s,.38*s,'#fc5138');
    box(x,.39*s,z,.12*s,.035*s,.12*s,'#fff');
  }
  // A little rabbit at the front corner.
  box(1.59,.18,1.73,.39,.4,.39,'#fffcf4');
  box(1.62,.48,1.76,.53,.43,.46,'#fffcf4');
  for(const side of [-1,1]){
    const x=1.62+.135*side;
    box(x,.84,1.76,.134,.39,.15,'#fffaf6');
    box(x,.85,1.84,.069,.25,.025,'#ff999b');
    box(x,.5,2,.054,.076,.027,'#332538');
    box(x+side*.035,.425,2,.076,.036,.027,'#ff9898');
    box(x,.059,1.94,.15,.13,.17,'#fff');
  }
  box(1.62,.445,2,.054,.04,.027,'#ce7067');
  box(.99,.76,-2,.065,1.58,.065,'#925536');
  box(.99,1.58,-2,.13,.13,.13,'#ffbb24');
  box(1.29,1.27,-2,.57,.38,.055,'#ff643f');
  box(1.29,1.28,-1.964,.12,.12,.022,'#fff');
  boxes.count=count; boxes.castShadow=boxes.receiveShadow=true;
  scene.scene.add(boxes);
  const cv=document.createElement('canvas'); cv.width=256;cv.height=128;
  const ctx=cv.getContext('2d')!;
  ctx.fillStyle='#fff';ctx.font='bold 76px sans-serif';ctx.textAlign='center';ctx.fillText('▼ 前',128,92);
  const tag=new T.Mesh(new T.PlaneGeometry(.8,.4),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(cv)}));
  tag.rotation.x=-Math.PI/2;tag.position.set(0,.035,1.99);scene.scene.add(tag);
}
