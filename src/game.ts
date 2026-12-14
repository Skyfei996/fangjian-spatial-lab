import './game.css';
import { BlockScene } from './scene';
import { island } from './island';
import { blue, inside, levels, solved } from './levels';
import { key, project, type Cube, type View } from './geometry';

document.title='方见 · 方块奇境';
const paths:Record<string,string>={
  plus:'M12 4v16M4 12h16',minus:'M4 12h16',undo:'M8 5 3 10l5 5M3 10h11a6 6 0 0 1 0 12',
  reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',check:'m4 12 5 5L20 6',
  lab:'M9 3h6M10 3v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M8 14h8',
  hint:'M9 18h6M10 21h4M9 15c0-2-4-2-4-6a7 7 0 0 1 14 0c0 4-4 4-4 6',
  camera:'M3 8h4l2-4h6l2 4h4v12H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  eye:'M2 12q10-15 20 0-10 15-20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  star:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
  map:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  help:'M9 9a3.2 3.2 0 1 1 5 2.6Q12 13 12 14M12 17h.01M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
  close:'M6 6l12 12M6 18 18 6',rotate:'M5 8c-8 5 2 10 12 7M14 12l4 3-3 4M19 8c3 1 4 4 2 5M9 5l3-2 3 2v4l-3 2-3-2z'
};
const icon=(id:string)=>`<svg class="${id}" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[id]}"/></svg>`;
const button=(id:string,label:string,symbol=id)=>`<button id="${id}" title="${label}" aria-label="${label}">${icon(symbol)}<span>${label}</span></button>`;
const $=(id:string)=>document.getElementById(id)!;
const names={front:'正面',left:'左面',top:'上面'};
const num=(n:number)=>String(n).padStart(2,'0');
const completed=new Set(levels.flatMap((_,i)=>localStorage.getItem('island-'+i)?[i]:[]));
let index=levels.findIndex((_,i)=>!completed.has(i));
if(index<0)index=0;
let level=levels[index], history:Cube[][]=[];
$('app').innerHTML=`
<div id="sky"></div><div id="stage"></div>
<header><strong><svg viewBox="0 0 40 44"><path fill="#ffcb44" d="M20 2 38 12 20 22 2 12Z"/><path fill="#27be93" d="M2 12 20 22V42L2 32Z"/><path fill="#458bfa" d="M38 12 20 22V42L38 32Z"/></svg>方块奇境</strong>
<b id="stars"></b><a href="./" aria-label="返回河湾村" title="返回河湾村">↩</a><a href="?lab">${icon('lab')}<span>空间实验室</span></a>${button('help','玩法说明')}</header>
<section><button id="map">${icon('map')}<span></span> ▾</button><h1></h1><div id="task"></div></section>
<aside><h2>${icon('eye')}目标影子</h2><div id="targets"></div><small><i></i>已匹配<i></i>待补齐</small></aside>
<nav>${button('hint','提示')}${button('camera','复位')}</nav>
<footer><div id="message" role="status"></div><div class="bar">
<div class="tools">${button('add','添加','plus')}${button('remove','移除','minus')}<em></em>${button('undo','撤销')}${button('reset','重来')}</div>
${button('check','检查答案')}</div></footer>
<dialog></dialog>`;
const dialog=document.querySelector('dialog')!;
const scene=new BlockScene($('stage'),next=>{
  if(level.hide && !level.base.every(b=>next.some(c=>key(c)===key(b)))) {
    scene.clearPreview();message('这一关要保留原有方块。');return;
  }
  if(level.hide && next.length>level.base.length+1){message('只藏一块就好，先撤销再换个位置。');return;}
  history.push(scene.cubes);
  draw(next);
},true);
island(scene);scene.allowed=inside;scene.color=blue;scene.onHint=message;
function message(text=''){
  $('message').innerHTML=text||icon('rotate')+'拖动旋转小岛，点击放置方块';
  $('message').classList.toggle('notice',!!text);
}
function select(tool:'add'|'remove'){
  scene.setTool(tool);
  for(const t of ['add','remove']) $(t).setAttribute('aria-pressed',String(t===tool));
  message(tool==='remove'?'点选要移除的方块':'');
}
function draw(cubes:Cube[]){
  scene.setCubes(cubes);
  ($('undo') as HTMLButtonElement).disabled=!history.length;
  $('targets').innerHTML=level.views.map(v=>{
    const goal=project(level.goal,v),actual=project(cubes,v);
    let cells='';
    for(let row=0;row<3;row++) for(let x=-1;x<=1;x++){
      const k=x+','+((v==='top'?1:2)-row);
      const style=actual.has(k)?goal.has(k)?'match':'extra':goal.has(k)?'missing':'';
      cells+='<div class="'+style+'"></div>';
    }
    return `<article><b>${names[v]}</b><div class="grid">${cells}</div></article>`;
  }).join('');
  message(solved(level,cubes)?'影子对上了！点击「检查答案」':scene.tool==='remove'?'点选要移除的方块':'');
}
function start(i:number){
  index=i;level=levels[i];history=[];
  $('stars').innerHTML=icon('star')+completed.size+' / '+levels.length;
  document.querySelector('#map span')!.textContent='第 '+num(i+1)+' 关';
  document.querySelector('h1')!.textContent=level.name;
  $('task').textContent=level.hide?'藏起一个新方块，让影子保持不变':'搭出与目标影子一致的形状';
  scene.controls.reset();select('add');draw(level.base);
}
function popup(title:string,body:string){
  dialog.innerHTML=button('close','关闭')+'<h2>'+title+'</h2>'+body;
  $('close').onclick=()=>dialog.close();
  dialog.showModal();
}
$('add').onclick=()=>select('add');
$('remove').onclick=()=>select('remove');
$('undo').onclick=()=>{if(history.length) draw(history.pop()!);};
$('reset').onclick=()=>start(index);
$('camera').onclick=()=>{scene.clearPreview();scene.controls.reset();message();};
$('map').onclick=()=>{
  popup('选择关卡','<div class="levels">'+levels.map((l,i)=>`<button data-index="${i}" title="${l.name}" class="${index===i?'current':''}">${num(i+1)}${completed.has(i)?icon('star'):''}</button>`).join('')+'</div>');
  dialog.querySelectorAll<HTMLButtonElement>('[data-index]').forEach(b=>b.onclick=()=>{dialog.close();start(Number(b.dataset.index));});
};
$('help').onclick=()=>popup('怎么玩？','<p>在米色棋盘上搭方块，最多三层。点击方块的顶面或侧面可以继续搭建，触屏操作需再点一次确认。</p><p>沿小岛标记的前方观察，旋转小岛不会改变题目的方向。绿色表示匹配，蓝色虚线表示缺少，红色表示多出。</p><p>每关首次通过获得一颗星。点击关卡编号可以选关，点击空间实验室可以自由搭建。</p>');
function difference(v:View) {
  const goal=project(level.goal,v),actual=project(scene.cubes,v);
  if([...actual].some(k=>!goal.has(k)))return names[v]+'多出了红色的格子，试着移除对应的方块。';
  const missing=[...goal].find(k=>!actual.has(k));
  if(!missing)return '';
  const [x,y]=missing.split(',').map(Number);
  return names[v]+'从左数第 '+(x+2)+' 列，'+(v==='top'?'从后数第 '+(2-y)+' 排':'第 '+(y+1)+' 层')+'还缺一块。';
}
$('hint').onclick=()=>{
  if(solved(level,scene.cubes))return message('可以检查答案了！');
  if(level.hide){
    const c=level.example.find(c=>!level.base.some(b=>key(b)===key(c)))!;
    message('从正面看，试试第 '+(c.x+2)+' 列，从前数第 '+(2-c.z)+' 排，第 '+(c.y+1)+' 层。');
  }else message(level.views.map(difference).find(Boolean));
};
$('check').onclick=()=>{
  if(!solved(level,scene.cubes)){
    message(level.views.map(difference).find(Boolean)||'再添加一个能藏住的方块。');return;
  }
  const first=!completed.has(index);
  completed.add(index);localStorage.setItem('island-'+index,'1');
  $('stars').innerHTML=icon('star')+completed.size+' / '+levels.length;
  const next=levels.findIndex((_,i)=>!completed.has(i)&&i>index);
  const target=next<0?levels.findIndex((_,i)=>!completed.has(i)):next;
  popup(icon('star')+(completed.size===levels.length?'全部通关！':'挑战成功！'),
    '<p>'+(level.hide?'从指定方向看，重叠的方块只留下一个影子。':'每个方向的影子都和目标一致。')+(first?'获得一颗星！':'')+'</p><button id="next">'+(target<0?'回到第一关':'下一关')+'</button>');
  $('next').onclick=()=>{dialog.close();start(Math.max(0,target));};
};
start(index);
