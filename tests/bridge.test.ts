import test from 'node:test';
import assert from 'node:assert/strict';
import { docks, journey, timber } from '../src/bridge-path.ts';
const block=(x:number,z=0,y=0)=>({x,y,z,color:timber});
const flat=[...docks,...[-2,-1,0,1,2].map(x=>block(x))];

test('断桥走到缺口，不能斜跳',()=>{
  const r=journey([...docks,block(-2,1)]);
  assert.equal(r.won,false);
  assert.equal(r.path.at(-1)?.x,-3);
  assert.equal(r.high,false);
});
test('平桥直接过河，不会凭空拿星星',()=>{
  const r=journey(flat);
  assert.ok(r.won);assert.equal(r.light,false);assert.equal(r.path.length,11);
});
test('台阶可走，超过一层要停下',()=>{
  assert.ok(journey([...flat,block(0,0,1)]).won);
  const r=journey([...flat,block(0,0,1),block(0,0,2)]);
  assert.equal(r.won,false);assert.ok(r.high);
});
test('连通支路可折返回家，孤立星星不可收集',()=>{
  assert.equal(journey([...flat,block(0,2)]).light,false);
  const r=journey([...flat,block(0,2),block(0,1)]);
  assert.ok(r.won&&r.light);assert.equal(r.path.length,15);
});
test('可以绕开中间的深水区',()=>{
  const r=journey([...docks,...[-3,-2,-1,0,1,2,3].map(x=>block(x,1))]);
  assert.ok(r.won);
});
