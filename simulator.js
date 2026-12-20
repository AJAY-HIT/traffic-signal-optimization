// Seeded arrivals shared by both controllers. Indices 0,1 are N/S and 2,3 are E/W.
function arrivals(rates, seconds, seed) {
  if (rates.length !== 4 || !rates.every(r => Number.isFinite(r) && r >= 0 && r <= 3600))
    throw Error('Expected four hourly rates from 0 to 3600.');
  let state = seed >>> 0;
  function random() {
    state = (Math.imul(1664525,state) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  return Array.from({length:seconds}, () => rates.map(r => Number(random() < r/3600)));
}

function simulate(stream, adaptive) {
  const q=[0,0,0,0], trace=[];
  let phase=0, green=0, clearance=0, served=0, delay=0, peak=0, switches=0;
  for (const incoming of stream) {
    for (let i=0; i<4; i++) q[i]+=incoming[i];
    if (!clearance) {
      const demand = p => q[p*2] + q[p*2+1];
      const switchNow = adaptive
        ? green >= 40 || (green >= 10 && demand(1-phase) > demand(phase)+1)
        : green >= 25;
      if (switchNow) { clearance=3; switches++; }
    }
    const signal = clearance ? -1 : phase;
    if (clearance) {
      clearance--;
      if (!clearance) {phase=1-phase;green=0;}
    } else {
      green++;
      // Each active approach can release one vehicle per two seconds.
      if (green % 2 === 0) {
        for (const i of [phase*2,phase*2+1]) {
          if (q[i]) {q[i]--;served++;}
        }
      }
    }
    const waiting = q.reduce((a,b)=>a+b,0);
    delay += waiting;
    peak = Math.max(peak,waiting);
    trace.push({q:[...q],signal,waiting,served});
  }
  const total = served + (trace.at(-1)?.waiting || 0);
  return {trace,served,peak,total,switches,delay,mean:total ? delay/total : 0};
}
if (typeof module !== 'undefined') module.exports = {arrivals,simulate};
