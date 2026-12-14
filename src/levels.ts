import { equal, key, project, type View, type Cube } from './geometry.ts';

export const blue = '#3694ef';
export const inside = (c:Cube) => Math.abs(c.x)<=1 && Math.abs(c.z)<=1 && c.y>=0 && c.y<3;
function build(rows:string) {
  const blocks:Cube[]=[];
  rows.split('/').forEach((row,r)=>[...row].forEach((height,i)=>{
    for(let y=0;y<Number(height);y++) blocks.push({x:i-1,y,z:r-1,color:blue});
  }));
  return blocks;
}

// Rows run from back to front. Each digit is the height of one column.
function level(name:string, start:string, solution:string, views:View[], hide=false) {
  const base=build(start), example=build(solution);
  return {name,base,example,views,hide,goal:hide?base:example};
}
export const levels=[
  level('云端阶梯','000/221/000','000/321/000',['front']),
  level('双子塔','000/111/000','000/212/000',['front']),
  level('小山峰','010/010/000','010/131/000',['front']),
  level('林间小径','010/010/000','030/020/010',['left']),
  level('转角花园','000/110/000','010/110/010',['top']),
  level('藏在身后','000/120/000','010/120/000',['front'],true),
  level('树下捉迷藏','010/020/000','010/120/000',['left'],true),
  level('屋顶秘密','010/110/001','010/210/001',['top'],true),
  level('交错的影子','100/010/000','110/010/000',['front','left'],true),
  level('隐形的台阶','120/210/000','220/210/000',['front','left','top'],true),
  level('风车小屋','010/110/000','020/131/010',['front','left']),
  level('溪边石桥','100/010/000','201/010/102',['front','top']),
  level('松林深处','001/010/100','003/020/101',['left','top']),
  level('云上城墙','010/110/000','121/210/100',['front','left','top']),
  level('天空城堡','101/010/101','303/121/202',['front','left','top'])
];
export function solved(l:typeof levels[number], cubes:Cube[]) {
  const positions=new Set(cubes.map(key));
  if(positions.size!==cubes.length || !cubes.every(inside)) return false;
  if(l.hide && (cubes.length!==l.base.length+1 || !l.base.every(c=>positions.has(key(c))))) return false;
  return l.views.every(v=>equal(project(cubes,v),project(l.goal,v)));
}
