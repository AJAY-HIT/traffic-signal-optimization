const {test}=require('node:test');
const assert=require('node:assert/strict');
const {arrivals,simulate}=require('./simulator.js');
const stream=arrivals([1100,950,300,280],900,42);
test('same seed gives the same trace',()=>assert.deepEqual(stream,arrivals([1100,950,300,280],900,42)));
test('every arrival is accounted for at every second',()=>{
  for(const adaptive of [true,false]){
    let total=0;
    simulate(stream,adaptive).trace.forEach((s,i)=>{
      total+=stream[i].reduce((a,b)=>a+b,0);
      assert.equal(total,s.served+s.waiting);
      assert.ok(s.q.every(v=>v>=0));
    });
  }
});
test('three seconds of clearance follow a fixed green',()=>{
  assert.deepEqual(simulate(stream,false).trace.slice(24,29).map(t=>t.signal),[0,-1,-1,-1,1]);
});
test('no arrivals produce zero delay',()=>assert.equal(simulate(arrivals([0,0,0,0],90,1),true).mean,0));
test('adaptive policy improves the example, without assuming universal improvement',()=>{
  assert.ok(simulate(stream,true).delay < simulate(stream,false).delay);
});
