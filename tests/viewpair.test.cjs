'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const page = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const api = {};
vm.runInNewContext(page.match(/<script id="geometry">([\s\S]*?)<\/script>/)[1], api);
const A = {w: 1600, h: 900};
const center = {x: 0.5, y: 0.5};
const square = {w: 900, h: 900};
const near = (actual, expected) => assert.ok(Math.abs(actual - expected)<1e-8, actual+' vs '+expected);

test('single-file app parses and has no external scripts', () => {
  const scripts = [...page.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 2);
  new vm.Script(scripts.map(m => m[1]).join('\n'));
  assert.doesNotMatch(page, /<(?:link|script|img)\b[^>]*(?:src|href)=/i);
  assert.match(page, /connect-src 'none'/);
});
test('2x output does not change a normalized anchor', () => {
  const p = {x:.17,y:.89};
  near(api.measure(p,p,A,{w:3200,h:1800}).distance,0);
});
test('narrow target is centred with side bars', () => {
  const f = api.fitFrame(A, square);
  assert.equal(f.x,350);
  assert.equal(f.y,0);
  assert.equal(f.w,900);
  near(api.measure(center,center,A,square).distance,0);
});
test('wide target is centred with top and bottom bars', () => {
  const f = api.fitFrame(A,{w:3200,h:1200});
  assert.equal(f.y,150);
  assert.equal(f.h,600);
  assert.equal(f.scale,.5);
});
test('outside clicks are rejected, boundaries are selectable', () => {
  const f=api.fitFrame(A,square);
  assert.equal(api.normalizedPoint({x:349,y:200},f),null);
  assert.equal(api.normalizedPoint({x:1251,y:200},f),null);
  assert.equal(api.normalizedPoint({x:350,y:200},f).x,0);
  assert.equal(api.normalizedPoint({x:1250,y:900},f).y,1);
});
test('signed displacement is expressed in A pixels', () => {
  const p=api.measure(center,{x:803/1600,y:446/900},A,A);
  near(p.dx,3);near(p.dy,-4);near(p.distance,5);
});
test('mapping into B and projecting back cancel', () => {
  for(const b of [square, A, {w:594,h:841}, {w:4096,h:1024}]) {
    const f=api.fitFrame(A,b);
    const pos={x:f.x+f.w*.2,y:f.y+f.h*.9};
    const hit=api.normalizedPoint(pos,f);
    near(api.measure({x:pos.x/A.w,y:pos.y/A.h},hit,A,b).distance,0);
  }
});
test('summary distinguishes no data from a perfect match', () => {
  assert.equal(api.summary([]).mean,null);
  const s=api.summary([{distance:0},{distance:9},{distance:3}]);
  assert.equal(s.mean,4);assert.equal(s.max,9);assert.equal(s.count,3);
});
test('constant field produces no contours', () => {
  assert.ok(api.outlines(new Uint8Array(100).fill(128),5,5).every(v=>!v));
});
test('a vertical edge appears on both sides of the step', () => {
  const d=new Uint8Array(5*5*4);
  for(let y=0;y<5;y++)d.fill(255,4*(y*5+2),4*(y*5+5));
  const e=api.outlines(d,5,5);
  assert.deepEqual(Array.from(e.slice(10,15)),[0,255,255,0,0]);
});
