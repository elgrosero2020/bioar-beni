import assert from 'node:assert/strict';
import {bindGestures} from '../src/ar/gestures.js';
const listeners=new Map(), events=[];
const el={clientWidth:400,clientHeight:800,setPointerCapture(){},addEventListener(k,v){listeners.set(k,v);},removeEventListener(k){listeners.delete(k);}};
const stop=bindGestures(el,Object.fromEntries(['rotate','zoom','twist','move','reset'].map(k=>[k,(...args)=>events.push([k,...args])])));
const send=(k,id,x,y)=>listeners.get(k)({type:k,button:0,pointerId:id,clientX:x,clientY:y,preventDefault(){},deltaY:-100});
send('pointerdown',1,100,100);send('pointermove',1,120,100);assert.equal(events[0][0],'rotate');assert.ok(events[0][1]>0);
send('pointerdown',2,200,100);send('pointermove',2,220,120);assert.ok(events.some(e=>e[0]==='zoom'&&e[1]>1));assert.ok(events.some(e=>e[0]==='move'));assert.ok(events.some(e=>e[0]==='twist'));
send('pointercancel',2,220,120);send('pointerup',1,120,100);stop();assert.equal(listeners.size,0);console.log('Gestos: rotación, pellizco, desplazamiento, giro y limpieza verificados con eventos simulados.');
