import type { Cube } from './geometry.ts';

export const timber='#f1a84c';
export const docks:Cube[]=[-4,-3,3,4].map(x=>({x,y:0,z:0,color:timber}));
export type Step={x:number,z:number,y:number};
export const start:Step={x:-5,z:0,y:1};
export const star={x:0,z:2};
export function height(cubes:Cube[],x:number,z:number){
  return cubes.reduce((h,c)=>c.x===x&&c.z===z?Math.max(h,c.y+1):h,0);
}

// Search walkable column tops. A visit carrying the star is distinct from an empty-handed visit.
export function journey(cubes:Cube[]){
  const tops=new Map<string,number>();
  for(const c of cubes){
    const k=c.x+','+c.z;
    tops.set(k,Math.max(c.y+1,tops.get(k)??0));
  }
  tops.set('-5,0',1);tops.set('5,0',1);
  const first={path:[start],light:false};
  const queue=[first],seen=new Set(['-5,0,false']);
  let best=first,remaining=10;
  for(const state of queue){
    const p=state.path[state.path.length-1];
    const distance=5-p.x+Math.abs(p.z);
    if(distance<remaining){best=state;remaining=distance;}
    if(distance===0){
      if(state.light)return {...state,won:true,high:false};
      continue;
    }
    for(const [dx,dz] of [[1,0],[0,-1],[0,1],[-1,0]]){
      const x=p.x+dx,z=p.z+dz,y=tops.get(x+','+z);
      if(!y||Math.abs(y-p.y)>1)continue;
      const light=state.light||(x===star.x&&z===star.z);
      const id=[x,z,light].join(',');
      if(seen.has(id))continue;
      seen.add(id);
      queue.push({path:[...state.path,{x,y,z}],light});
    }
  }
  const end=best.path[best.path.length-1];
  const high=[[1,0],[0,-1],[0,1],[-1,0]].some(([dx,dz])=>{
    const y=tops.get([end.x+dx,end.z+dz].join(','));
    return y!==undefined && Math.abs(y-end.y)>1;
  });
  return {...best,won:remaining===0,high};
}
