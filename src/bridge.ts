import './bridge.css';
import * as T from 'three';
import { BlockScene } from './scene';
import { river } from './river';
import { start, star, height, docks, timber, journey, type Step } from './bridge-path';
import type { Cube } from './geometry';

const $=(id:string)=>document.getElementById(id)!;
const icons:Record<string,string>={
  add:'M12 5v14M5 12h14',remove:'M5 12h14',undo:'M9 4 3 10l6 6M3 10h11q7 0 7 9',
  redo:'M15 4l6 6-6 6M21 10H10q-7 0-7 9',reset:'M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7',
  view:'M3 8h4l2-4h6l2 4h4v12H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  top:'m12 3 10 5-10 5L2 8zm-10 9 10 5 10-5M2 16l10 5 10-5',
  menu:'M4 6h16M4 12h16M4 18h16',run:'M6 4 20 12 6 20Z',close:'M6 6l12 12M6 18 18 6',
  flag:'M5 21V4q4-3 8 0t7 0v10q-3 3-7 0t-8 0',star:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'
};
const icon=(id:string)=>`<svg class="${id}" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[id]}"/></svg>`;
const button=(id:string,label:string)=>`<button id="${id}" aria-label="${label}" title="${label}">${icon(id)}<span>${label}</span></button>`;
$('app').innerHTML=`<div id="stage"></div>
<header><div class="title"><i>${icon('flag')}</i><div><small>第一章 · 河湾村</small><h1>消失的桥</h1></div></div>
<button id="bonus">${icon('star')}<span>0 / 1</span></button>${button('menu','菜单')}</header>
<div id="directions"><b>前</b><b>后</b><b>左</b><b>右</b></div>
<nav>${button('top','俯视')}${button('view','复位')}</nav>
<footer>
<div id="speech"><div class="portrait"><i></i></div><div><strong>小满</strong><div id="line" role="status"></div></div></div>
<div class="bar"><div class="tools">${button('add','搭建')}${button('remove','拆除')}<hr>${button('undo','撤销')}${button('redo','重做')}${button('reset','重来')}</div>${button('run','出发')}</div>
</footer>
<dialog>${button('close','关闭')}<h2>河湾村</h2><p>点击水格铺路，点击桥面加高。拆除时每次移走最上面一块。触屏再点一次确认。</p><p>小满只走相邻的格子，每步最多上下一层。把路连到星星下方，它会优先去取星星。</p><p>拖动旋转，滚轮或双指缩放。用俯视看清路线，复位回到初始方向。</p><a href="?shadows">影子关卡</a><a href="?lab">空间实验室</a></dialog>`;

const undo:Cube[][]=[],redo:Cube[][]=[];
let state:'build'|'walking'|'blocked'|'home'='build';
const game=new BlockScene($('stage'),next=>{
  undo.push(game.cubes);redo.length=0;build(next);
},'river');
const world=river(game);
game.color=timber;
(game.ghost.material as T.MeshBasicMaterial).color.set('#fff4ac');
const {controls,camera}=game;
controls.enablePan=false;controls.minZoom=.65;controls.maxZoom=2.6;
controls.minPolarAngle=.02;controls.maxPolarAngle=1.25;
function view(top=false){
  controls.reset();
  const portrait=innerWidth<innerHeight*.85;
  controls.target.set(0,portrait?0:.25,0);
  if(portrait)camera.position.set(-20,19,3); else camera.position.set(-2.7,15,21);
  if(top)camera.position.set(portrait?-.1:0,24,portrait?0:.1);
  camera.zoom=1;camera.updateProjectionMatrix();controls.update();game.clearPreview();
  world.bot.rotation.y=Math.atan2(camera.position.x,camera.position.z)+.32;
}
view();window.addEventListener('resize',()=>view());
$('view').onclick=()=>view();$('top').onclick=()=>view(true);
const dialog=document.querySelector('dialog')!;
$('menu').onclick=()=>dialog.showModal();$('close').onclick=()=>dialog.close();
const say=(text:string)=>$('line').textContent=text;
game.onHint=say;
$('bonus').onclick=()=>say('把桥接到星星下方，带回星光就能点亮我家的窗户！');
function tool(id:'add'|'remove'){
  game.setTool(id);
  for(const k of ['add','remove'])$(k).setAttribute('aria-pressed',String(k===id));
  say(id==='add'?'点水格铺路，点桥面加高。我每步最多爬一层。':'点一下想拆的那列，我会拿走最上面的方块。');
}
$('add').onclick=()=>tool('add');$('remove').onclick=()=>tool('remove');
$('undo').onclick=()=>{if(undo.length){redo.push(game.cubes);build(undo.pop()!);}};
$('redo').onclick=()=>{if(redo.length){undo.push(game.cubes);build(redo.pop()!);}};
$('reset').onclick=()=>{
  undo.push(game.cubes);redo.length=0;view();tool('add');build(docks,true);
};
let result=journey(docks),begin=0,base=0,carrying=false;
const duration=355;
function takeStar(active:boolean){
  carrying=active;world.prize.visible=world.ring.visible=!active;
  $('bonus').classList.toggle('lit',active);
  $('bonus').querySelector('span')!.textContent=active?'1 / 1':'0 / 1';
}
function place(p:Step){
  world.bot.position.set(p.x,p.y,p.z);
  world.bot.rotation.y=Math.atan2(camera.position.x,camera.position.z)+.46;
}
function buttons(){
  game.locked=state==='walking';
  for(const b of Array.from(document.querySelectorAll<HTMLButtonElement>('.tools button'))){
    b.disabled=game.locked||(b.id==='undo'&&!undo.length)||(b.id==='redo'&&!redo.length);
  }
  $('run').querySelector('span')!.textContent={build:'出发',walking:'停下',blocked:'返回',home:'改造'}[state];
}
function build(cubes:Cube[],intro=false){
  state='build';game.setCubes(cubes);place(start);takeStar(false);world.light(false);
  base=height(cubes,star.x,star.z);
  world.deck(cubes);
  buttons();
  say(intro?'昨夜的洪水冲走了桥。能帮我搭条路，送我回对岸吗？':'我准备好啦！搭好桥就点「出发」，我去试试。');
}
$('run').onclick=()=>{
  if(state!=='build'){build(game.cubes);return;}
  result=journey(game.cubes);state='walking';game.clearPreview();buttons();
  begin=performance.now();say('我来探路，看看能不能走到家！');
};
function finish(){
  state=result.won?'home':'blocked';buttons();
  world.bot.rotation.y=Math.atan2(camera.position.x,camera.position.z);
  if(result.won){
    world.light(carrying);
    say(carrying?'家里亮起来了！今晚，河上的船也能看见回家的路了。':'到家啦！窗户还是暗的，再搭条岔路带回星星吧。');
  }else say(result.high?'这里的高度差太大了！帮我搭个台阶，每步只能差一层。':'前面没路啦！把相邻的水格连起来，我不能斜着跳。');
}
const labels=Array.from(document.querySelectorAll<HTMLElement>('#directions b'));
const points=[[0,5.1],[0,-5.1],[-5.05,1.6],[5.05,1.6]];
const projected=new T.Vector3();
game.onFrame=now=>{
  const t=now/1000;
  if(state==='build')world.bot.rotation.y=Math.atan2(camera.position.x,camera.position.z)+.38;
  let walk=0;
  if(state==='walking'){
    const elapsed=(now-begin)/duration;
    const i=Math.min(Math.floor(elapsed),result.path.length-1);
    const a=result.path[i],b=result.path[i+1];
    if(!carrying&&result.path.slice(0,i+1).some(p=>p.x===star.x&&p.z===star.z)){takeStar(true);say('接住星星啦！把它带回家吧。');}
    if(b){
      const k=elapsed-i;
      walk=Math.sin(elapsed*Math.PI);
      world.bot.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);
      world.bot.position.set(a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k+Math.sin(k*Math.PI)*(a.y===b.y ? .1 : .76),a.z+(b.z-a.z)*k);
    }else{
      place(a);
      if(elapsed>.85)finish();
    }
  }else if(state==='home')world.bot.position.y=1+.25*Math.abs(Math.sin(t*5));
  world.frame(t,walk,state==='home',base);
  camera.updateMatrixWorld();
  labels.forEach((label,i)=>{
    const [x,z]=points[i];
    projected.set(x,x?1.05:0,z).project(camera);
    label.style.left=T.MathUtils.clamp(50+projected.x*50,5,95)+'%';
    label.style.top=T.MathUtils.clamp(50-projected.y*50,12,77)+'%';
  });
};
tool('add');build(docks,true);
