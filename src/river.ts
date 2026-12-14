import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { BlockScene } from './scene';
import { star, height } from './bridge-path';
import type { Cube } from './geometry';

export function river(game:BlockScene){
  const {scene}=game;
  const water=new T.Mesh(new T.PlaneGeometry(10,100),new T.ShaderMaterial({
    uniforms:{clock:{value:0},dusk:{value:0}},
    vertexShader:`varying vec2 p;
    void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;
    uniform float clock,dusk;
    void main(){
      float x=abs(p.x);
      float wave=sin(p.y*3.+sin(p.x*3.)+clock*1.8);
      vec3 c=mix(vec3(.06,.59,.77),vec3(.22,.85,.84),smoothstep(0.,4.5,x+.22*wave));
      float edge=4.5-x;
      c+=.12*step(edge,.42+.09*wave);
      c+=.26*step(edge,.12+.05*wave);
      if(abs(p.y)<4.5 && x<4.5){
        vec2 d=abs(fract(p+.5)-.5);
        float line=1.-smoothstep(.008,.025,min(d.x,d.y));
        c=mix(c,vec3(.87,1.,1.),line*.5);
        if(abs(p.y)<.5)c+=vec3(.025,.045,.035);
      }
      gl_FragColor=vec4(c*(1.-dusk*vec3(.52,.52,.29)),1.);
    }`
  }));
  water.rotation.x=-Math.PI/2;water.position.y=-.025;scene.add(water);
  let seed=47;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const landscape=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),2400);
  let n=0;
  function box(x:number,y:number,z:number,w:number,h:number,d:number,color:string,angle=0){
    landscape.setMatrixAt(n,new T.Matrix4().makeRotationZ(angle).scale(new T.Vector3(w,h,d)).setPosition(x,y,z));
    landscape.setColorAt(n++,new T.Color(color));
  }
  const grass=['#91c85e','#9dd062','#a6d36a','#94ca60'];
  for(const side of [-1,1]){
    box(25.5*side,.34,0,40,1.24,90,'#91c85e');
    for(let z=-16;z<=16;z++){
      box(5*side,.28,z,1,.98,1,rand()>.5?'#a56442':'#b47b50');
      box(5*side,.81,z,1.05,.32,.998,'#649b44');
      for(let i=5;i<14;i++){
        const x=i*side;
        box(x,.964,z,1,.078,1,grass[Math.floor(rand()*4)]);
        if(Math.abs(z)<1.5||side===1&&i<9&&z<1&&z>-5)continue;
        const px=x+rand()*.65-.34,pz=z+rand()*.65-.32;
        if(rand()<.56){
          for(let k=-1;k<=1;k++)box(px+.09*k,1.048,pz,.043,k?.11:.21,.045,'#60a644',-k*.45);
          if(rand()<.35)box(px,1.19,pz,.15,.13,.15,rand()<.6?'#fffce0':'#ffae20');
        }else if(rand()<.32)box(px,1.03,pz,.27,.05,.21,'#bde16f');
      }
      if(Math.abs(z)>5 && rand()<.54){
        box(4.45*side,.05,z,.6,.33,.75,'#849591');
        box(4.28*side,.04,z+.37,.39,.19,.35,'#b8c5b4');
      }
    }
    for(let i=0;i<11;i++)box(side*(5+.55*i),1.016,0,.56,.032,1.53+rand()*.4,rand()<.5?'#eab974':'#f3cf89');
    for(const z of [-.74,.74]){
      box(side*4.85,1.22,z,.21,.6,.21,'#945237');
      box(side*4.85,1.54,z,.25,.09,.25,'#ffc576');
    }
  }
  function pine(x:number,z:number,h:number){
    box(x,1+.32*h,z,.32*h,.83*h,.32*h,'#875233');
    ['#217353','#298957','#46a458','#75bf53'].forEach((c,i)=>{
      const w=h*(1.55-i*.32);
      box(x,1+(.87+i*.43)*h,z,w,h*.58,w,c);
    });
  }
  for(const [x,z,h] of [[-8,-4,1.32],[-6.6,-4.7,.85],[-9,-2,.9],[-8,5,1.1],[-9.3,4,.82],[8,5,1.3],[9.4,4,.94],[9,-6,1.4],[6.3,-6,.86],[-6.6,8,1.4],[6.4,9,1.2],[-6.2,-9,1.1]])pine(x,z,h);
  for(const side of [-1,1]) for(const z of [2.7,-2.7]){
    if(side===1&&z<0)continue;
    for(let i=0;i<4;i++){
      box(side*(5.45+i*.83),1.35,z,.16,.8,.17,'#a86739');
      box(side*(5.45+i*.83),1.78,z,.19,.09,.2,'#f3be77');
    }
    for(const y of [1.23,1.55])box(side*6.7,y,z,2.54,.13,.12,'#c8874b');
  }
  // Cottage on the far bank, front porch facing the path.
  const hx=6.52;
  box(hx,1.87,-1.88,2.36,1.74,2.15,'#ffe0a0');
  box(hx,1.14,-1.88,2.48,.26,2.22,'#97614a');
  for(const dx of [-1.13,1.13])box(hx+dx,1.95,-.78,.14,1.7,.15,'#8f4830');
  for(let i=0;i<6;i++){
    box(hx,2.72+.19*i,-1.9,2.33-i*.38,.21,2.12,'#ffe3ae');
    for(const sign of [-1,1])box(hx+sign*(1.24-i*.22),2.7+.19*i,-1.9,.42,.22,2.7,i%2?'#db4333':'#eb5435');
  }
  box(hx,3.87,-1.9,.33,.2,2.79,'#ff7044');
  box(hx+.73,3.56,-2.47,.41,1.22,.44,'#904630');
  box(hx+.73,4.2,-2.47,.54,.16,.56,'#bb6245');
  box(hx,1.68,-.72,.62,1.28,.16,'#83492b');
  box(hx+.18,1.61,-.61,.085,.085,.08,'#ffb925');
  const glass=new T.MeshStandardMaterial({color:'#245379'});
  const sideWindow=new T.Mesh(new T.BoxGeometry(.08,.65,.75),glass);
  sideWindow.position.set(hx-1.23,1.94,-1.88);scene.add(sideWindow);
  box(hx-1.19,1.94,-1.88,.07,.78,.88,'#884628');
  box(hx-1.28,1.94,-1.88,.04,.68,.05,'#fff0b1');
  box(hx-1.28,1.94,-1.88,.04,.05,.78,'#fff0b1');
  for(const dx of [-.71,0,.71]){
    const y=dx?1.99:3;
    box(hx+dx,y,-.73,.51,.59,.12,'#884628');
    const window=new T.Mesh(new T.BoxGeometry(.41,.48,.08),glass);
    window.position.set(hx+dx,y,-.65);scene.add(window);
    box(hx+dx,y,-.59,.04,.49,.04,'#fff0b1');
    box(hx+dx,y,-.59,.43,.04,.04,'#fff0b1');
  }
  landscape.count=n;landscape.castShadow=landscape.receiveShadow=true;scene.add(landscape);
  const foam=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:'#beffff',transparent:true,opacity:.57}),105);
  const glints=Array.from({length:foam.count},()=>({x:rand()*8.8-4.4,z:rand()*23,w:.06+rand()*.38}));
  scene.add(foam);
  const bot=new T.Group(),head=new T.Group();
  bot.add(head);scene.add(bot);
  function part(parent:T.Group,x:number,y:number,z:number,w:number,h:number,d:number,color:string){
    const mesh=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,.065),new T.MeshStandardMaterial({color}));
    mesh.castShadow=true;mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  const white='#fff7e8',ink='#193449',orange='#ff8e1e';
  part(bot,0,.48,0,.56,.45,.46,white);
  part(bot,0,.5,.235,.22,.12,.04,orange);
  head.position.y=.99;
  part(head,0,0,0,.92,.67,.66,white);
  part(head,0,0,.31,.78,.49,.14,ink);
  part(head,0,.43,0,.05,.22,.05,ink);
  part(head,0,.56,0,.16,.16,.16,orange);
  const feet:T.Mesh[]=[],arms:T.Mesh[]=[],eyes:T.Mesh[]=[];
  for(const s of [-1,1]){
    part(head,s*.48,0,0,.12,.29,.29,orange);
    const eye=part(head,s*.17,.03,.39,.087,.17,.028,'#71fff7');
    eye.material.emissive.set('#42ccd9');eyes.push(eye);
    feet.push(part(bot,s*.16,.155,.03,.24,.27,.37,ink));
    arms.push(part(bot,s*.375,.46,0,.18,.36,.22,orange));
  }
  const shape=new T.Shape();
  for(let j=0;j<10;j++){
    const a=j*Math.PI/5,r=j%2?.235:.46;
    shape[j?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a));
  }
  shape.closePath();
  const prize=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.11,bevelSize:.038,bevelThickness:.04,bevelSegments:2}),new T.MeshStandardMaterial({color:'#ffcb14',emissive:'#c07300'}));
  scene.add(prize);
  const ring=new T.Mesh(new T.RingGeometry(.32,.37,32),new T.MeshBasicMaterial({color:'#fff9a3',side:T.DoubleSide}));
  ring.rotation.x=-Math.PI/2;scene.add(ring);
  const lamp=new T.PointLight('#ffc149',0,5);
  lamp.position.set(hx,2,-.26);scene.add(lamp);
  const deck=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:'#a8632c'}),81*4);
  deck.frustumCulled=false;
  scene.add(deck);
  const sparks=new T.InstancedMesh(new T.OctahedronGeometry(.07),new T.MeshBasicMaterial({color:'#fff4a4'}),65);
  sparks.frustumCulled=false;
  scene.add(sparks);
  const lights=scene.children.filter((o):o is T.DirectionalLight|T.HemisphereLight=>
    o instanceof T.DirectionalLight || o instanceof T.HemisphereLight).map(light=>({light,initial:light.intensity}));
  let dusk=0;
  return {
    bot,prize,ring,
    deck(cubes:Cube[]){
      let count=0;
      const mat=new T.Matrix4();
      for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++){
        const y=height(cubes,x,z);
        if(!y)continue;
        for(const side of [-1,1]){
          deck.setMatrixAt(count++,mat.makeScale(.016,.006,.93).setPosition(x+side*.16,y-.007,z));
          deck.setMatrixAt(count++,mat.makeScale(.062,.009,.062).setPosition(x+side*.34,y-.007,z+side*.33));
        }
      }
      deck.count=count;deck.instanceMatrix.needsUpdate=true;
    },
    light(on:boolean){
      glass.emissive.set(on?'#ffba35':'#000000');lamp.intensity=on?9:0;
    },
    frame(t:number,walk:number,happy:boolean,base:number){
      dusk+=((lamp.intensity?1:0)-dusk)*.08;
      for(const {light,initial} of lights)light.intensity=initial*(1-.55*dusk);
      water.material.uniforms.dusk.value=dusk;
      sparks.visible=happy;
      if(happy){
        const matrix=new T.Matrix4();
        for(let i=0;i<sparks.count;i++){
          const k=(i*.217+t*.42)%1,r=2.7*k;
          sparks.setMatrixAt(i,matrix.makeScale(1-k,1.7*(1-k),1-k).setPosition(5+r*Math.cos(i*17),1+4*k,Math.sin(i*17)*r));
        }
        sparks.instanceMatrix.needsUpdate=true;
      }
      water.material.uniforms.clock.value=t;
      const m=new T.Matrix4();
      glints.forEach(({x,z,w},i)=>foam.setMatrixAt(i,m.makeScale(w*(1+.4*Math.sin(i+t*2)),.008,.038).setPosition(x,-.012,(z+t*.56)%23-11.5)));
      foam.instanceMatrix.needsUpdate=true;
      prize.position.set(star.x,base+.83+Math.sin(t*3)*.09,star.z);
      prize.quaternion.copy(game.camera.quaternion);prize.rotateY(Math.sin(t*2)*.48);
      ring.position.set(star.x,base+.01,star.z);
      head.position.y=.99+Math.sin(t*3)*.033;
      head.rotation.x=happy?-.25:-.12;
      eyes.forEach(e=>e.scale.y=t%3.7<.11?.1:1);
      feet.forEach((f,i)=>{
        const side=i?1:-1;
        f.position.z=.03+side*walk*.18;
        arms[i].rotation.x=-side*walk*.85;
        arms[i].rotation.z=side*(happy?2.4+.34*Math.sin(t*12):.12);
      });
    }
  };
}
