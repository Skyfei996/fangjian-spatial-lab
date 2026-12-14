import test from 'node:test';
import assert from 'node:assert/strict';
import { levels,solved } from '../src/levels.ts';
import { key } from '../src/geometry.ts';

for(const l of levels) test(l.name+' 初始未解，示例可通关',()=>{
  assert.equal(solved(l,l.base),false);
  assert.equal(solved(l,l.example),true);
  assert.equal(solved(l,[...l.example,l.example[0]]),false);
  assert.equal(solved(l,[...l.example,{...l.example[0],z:2}]),false);
  assert.ok(l.base.every(c=>l.example.some(b=>key(b)===key(c))));
});
test('正面影子允许不同深度的解',()=>{
  assert.ok(solved(levels[0],levels[0].example.map(c=>({...c,z:1}))));
});
test('隐藏关卡必须保留原方块且只增加一块',()=>{
  const l=levels[5];
  assert.equal(solved(l,l.example.map(c=>({...c,z:c.z+1}))),false);
  assert.equal(solved(l,[...l.example,{...l.base[0],z:1}]),false);
});
