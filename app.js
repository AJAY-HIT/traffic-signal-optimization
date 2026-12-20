const $=id=>document.getElementById(id);
const controls=$('controls');
for (const [i,label] of ['North','South','East','West','Seed'].entries()) {
  const el=document.createElement('label');
  el.textContent=label;
  const input=document.createElement('input');
  Object.assign(input,{type:'number',required:true,min:0,max:i===4?99999:1800,value:[1100,950,300,280,42][i]});
  el.append(input);controls.append(el);
}
controls.insertAdjacentHTML('beforeend','<button class="primary">Run comparison</button>');
let runs,timer;
function road(frame) {
  const {q,signal}=frame;
  let body='<path d="M160 0V240M0 120H320" stroke="#233b52" stroke-width="70"/>';
  const coords=[[160,33],[160,207],[265,120],[55,120]];
  coords.forEach(([x,y],i)=>{
    const color=signal<0?'#ffd067':signal===Math.floor(i/2)?'#87e7ae':'#ffaca0';
    body+='<circle cx="'+x+'" cy="'+y+'" r="22" fill="'+color+'"/><text x="'+x+'" y="'+(y+6)+'" text-anchor="middle" font-weight="700">'+q[i]+'</text>';
  });
  return body+'<text x="160" y="125" text-anchor="middle" fill="white">'+['Clear','N / S','E / W'][signal+1]+'</text>';
}
function draw() {
  const i=Number($('slider').value);
  $('time').value=Math.floor((i+1)/60)+':'+String((i+1)%60).padStart(2,'0');
  ['fixed','adaptive'].forEach((key,j)=>$(key).innerHTML=road(runs[j].trace[i]));
}
function stop() {
  clearInterval(timer);timer=null;$('play').textContent='Play at 10×';
}
function run() {
  stop();
  const values=Array.from(controls.querySelectorAll('input'),i=>Number(i.value));
  const stream=arrivals(values.slice(0,4),900,values[4]);
  runs=[simulate(stream,false),simulate(stream,true)];
  const [a,b]=runs;
  const diff=a.mean-b.mean;
  $('stats').innerHTML=[['Arrivals',a.total],['Fixed wait',a.mean.toFixed(1)+' s'],['Adaptive wait',b.mean.toFixed(1)+' s'],
    [diff>=0?'Wait saved':'Extra wait',Math.abs(diff).toFixed(1)+' s']].map(([k,v])=>'<article><small>'+k+'</small><b>'+v+'</b></article>').join('');
  const max=Math.max(1,a.peak,b.peak);
  $('chart').innerHTML='<text x="0" y="20">'+max+'</text><text x="0" y="170">0</text><text x="40" y="195">0 min</text><text x="789" y="195">15 min</text>'+
    runs.map((r,i)=>'<polyline fill="none" stroke="'+['#ab5321','#205baa'][i]+'" stroke-width="2" points="'+r.trace.map((t,x)=>[40+810*x/899,170-150*t.waiting/max].join(',')).join(' ')+'"/>').join('');
  $('summary').innerHTML=runs.map((r,i)=>'<tr>'+[i?'Adaptive':'Fixed',r.served,r.total-r.served,r.peak,r.switches].map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('');
  draw();
}
controls.onsubmit=e=>{e.preventDefault();run();};
$('slider').oninput=draw;
$('play').onclick=()=>{
  if (timer) return stop();
  const range=$('slider');
  if (+range.value===899) range.value=0;
  $('play').textContent='Pause';
  timer=setInterval(()=>{range.stepUp();draw();if(+range.value===899)stop();},100);
};
run();
