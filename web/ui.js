const $=s=>[...document.querySelectorAll(s)],B=$('.r button'),math=new Clip,P={...math.p};
const K=[['gain',-24,24,v=>(v>0?'+':'')+v.toFixed(1)+' dB',.1],['thr',-24,0,v=>v.toFixed(1)+' dB',.1],['soft',0,100,v=>Math.round(v)+'%',1],['ceil',-12,0,v=>v.toFixed(1)+' dB',.1],['out',-24,24,v=>v.toFixed(1)+' dB',.1],['sat',0,100,v=>Math.round(v)+'%',1]];
let node,ctx,src,buf,hist=[{...P}],hi=0,ab=[{...P},{...P}],cur=0,M,wave=[],held=[0,0,0,0],hold=[0,0,0,0],holdT=[0,0,0,0],gr=0,grh=[],over=[0,0];
function sync(){node&&node.port.postMessage(P);K.forEach(([k,a,b,f],i)=>{const n=(P[k]-a)/(b-a),r=$('.read')[i];r.textContent=f(P[k]);$('.arc')[i].style.background=`conic-gradient(from 225deg,#ffae2b 0 ${270*n}deg,#2a2f38 0 270deg,#0000 0)`;const c=$('.cap')[i];c.style.transform=`rotate(${-135+270*n}deg)`;c.setAttribute('aria-valuenow',P[k].toFixed(1))});
 [[13,P.link],[14,P.auto],[15,P.bypass],[11,P.bypass],[12,!P.bypass],[3,!cur],[4,cur]].forEach(([i,v])=>B[i].classList.toggle('on',!!v));[2,4,8,16].forEach((v,i)=>B[5+i].classList.toggle('on',P.os==v));$('input[name=m]')[P.mode].checked=true;delta.checked=!!P.delta;drawCurve()}
const commit=()=>{hist=hist.slice(0,hi+1);hist.push({...P});hi++};
const set=o=>{Object.assign(P,o);commit();sync()};
const load=o=>{Object.assign(P,o);sync()};
K.forEach(([k,a,b,,step],i)=>{const c=$('.cap')[i],move=v=>{P[k]=Math.min(b,Math.max(a,v));sync()};c.tabIndex=0;c.setAttribute('role','slider');c.setAttribute('aria-label',k);c.setAttribute('aria-valuemin',a);c.setAttribute('aria-valuemax',b);c.style.cursor='ns-resize';c.style.touchAction='none';
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);let y=e.clientY;c.onpointermove=m=>{move(P[k]+(y-m.clientY)*(b-a)/(m.shiftKey?2000:200));y=m.clientY};c.onpointerup=()=>{c.onpointermove=null;commit()}};
 c.ondblclick=()=>set({[k]:math.p[k]});c.onwheel=e=>{e.preventDefault();move(P[k]-Math.sign(e.deltaY)*step*5);commit()};
 c.onkeydown=e=>{const d={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();move(P[k]+d*step);commit()}}});
const PRE={'Init Preset':math.p,'Drum Punch':{...math.p,gain:6,thr:-5,soft:20,mode:1},'808 Safe':{...math.p,gain:3,thr:-4,soft:75,sat:45,mode:2},'Master Glue':{...math.p,gain:2,thr:-2,soft:60,sat:20,mode:0}},names=Object.keys(PRE);let pi=0;
const sel=document.createElement('select');sel.ariaLabel='Preset';sel.innerHTML=names.map(n=>`<option>${n}</option>`).join('');sel.style.cssText=B[0].style.cssText+';position:absolute;opacity:0';B[0].after(sel);
const preset=i=>{pi=(i+names.length)%names.length;sel.selectedIndex=pi;B[0].textContent=names[pi]+' ▾';set(PRE[names[pi]])};
sel.onchange=()=>preset(sel.selectedIndex);B[1].onclick=()=>preset(pi-1);B[2].onclick=()=>preset(pi+1);
[3,4].forEach((i,s)=>B[i].onclick=()=>{if(s==cur)return;ab[cur]={...P};cur=s;load(ab[s]);commit()});
[2,4,8,16].forEach((v,i)=>B[5+i].onclick=()=>set({os:v}));
B[9].onclick=()=>hi&&load(hist[--hi]);B[10].onclick=()=>hi<hist.length-1&&load(hist[++hi]);
B[11].onclick=B[12].onclick=B[15].onclick=()=>set({bypass:+!P.bypass});B[13].onclick=()=>set({link:+!P.link});B[14].onclick=()=>set({auto:+!P.auto});
$('input[name=m]').forEach((r,i)=>r.onchange=()=>set({mode:i}));delta.onchange=()=>set({delta:+delta.checked});
$('.red').forEach(e=>{e.title='Click to reset';e.onclick=()=>over=[0,0]});
const canvas=(label,w,h)=>{const s=document.querySelector(`[aria-label^="${label}"]`),c=document.createElement('canvas');c.width=w*2;c.height=h*2;c.style.cssText=s.style.cssText+`;width:${w}px;height:${h}px`;c.ariaLabel=label;s.replaceWith(c);const g=c.getContext('2d');g.scale(2,2);g.font='10px Barlow,sans-serif';return g};
const cg=canvas('Transfer',460,428),wg=canvas('Waveform',576,414);
const line=(g,a,b,c,d,col,w=1)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()};
function drawCurve(){const g=cg,S=390,x=d=>46+(d+24)/24*S,y=d=>14+S-(Math.max(-24,d)+24)/24*S,t=10**(P.thr/20),k=t*(1-.005*P.soft);g.clearRect(0,0,460,428);g.fillStyle='#0b0d11';g.fillRect(46,14,S,S);g.fillStyle='#ff8a1f29';g.fillRect(46,14,S,y(P.thr)-14);
 for(let d=-24;d<=0;d+=3){line(g,x(d),14,x(d),404,'#20252e');line(g,46,y(d),436,y(d),'#20252e');if(d%6==0){g.fillStyle='#8f98a5';g.fillText(d,22,y(d)+3);g.fillText(d,x(d)-8,420)}}
 g.setLineDash([5,4]);line(g,46,404,436,14,'#7b8491');g.setLineDash([]);g.beginPath();for(let d=-24;d<=0;d+=.2){const a=10**(d/20),v=a<=k?a:t-k<1e-6?t:k+(t-k)*Math.tanh((a-k)/(t-k));g.lineTo(x(d),y(20*Math.log10(v)))}g.shadowColor='#ffae2b';g.shadowBlur=12;g.strokeStyle='#ffd27a';g.lineWidth=2.5;g.stroke();line(g,46,y(P.thr),436,y(P.thr),'#ff9a2e',1.5);g.shadowBlur=0;g.fillStyle='#ffb45c';g.fillText(`THRESHOLD  ${P.thr.toFixed(1)} dB`,54,y(P.thr)-6)}
const L=[0,-6,-12,-18,-24,-36,-48,-60,-80],lv=v=>{const d=20*Math.log10(v+1e-9);if(d>=0)return 1;for(let i=1;i<9;i++)if(d>=L[i])return 1-50*(i-1+(L[i-1]-d)/(L[i-1]-L[i]))/408;return 0};
const leds=$('.led'),rms=leds.map(e=>{const d=document.createElement('div');d.style.cssText='left:0;width:11px;height:2px;background:#fff';e.append(d);return d});
function frame(now){if(M){M.in.concat(M.out).forEach((v,i)=>{held[i]=Math.max(lv(v),held[i]-.012);if(held[i]>=hold[i]){hold[i]=held[i];holdT[i]=now}else if(now-holdT[i]>1200)hold[i]-=.006;const e=leds[i];e.firstElementChild.style.height=408*(1-held[i])+'px';e.nextElementSibling.style.top=110+408*(1-hold[i])+'px';rms[i].style.top=408*(1-lv(Math.sqrt((i<2?M.ir:M.or)[i%2]/M.n)))+'px'})}
 const sc=[-.1,-3,-6,-12,-18,-24,-36,-60],sy=[16,62,108,176,230,275,335,398],Y=v=>{const d=20*Math.log10(v+1e-9);if(d>=-.1)return 16;for(let i=1;i<8;i++)if(d>=sc[i])return sy[i-1]+(sy[i]-sy[i-1])*(sc[i-1]-d)/(sc[i-1]-sc[i]);return 406};
 wg.fillStyle='#0a0c11';wg.fillRect(0,0,576,414);sc.forEach((d,i)=>{line(wg,0,sy[i],530,sy[i],'#222835');wg.fillStyle='#8f98a5';wg.fillText(d+' dB',536,sy[i]+3)});
 wave.forEach(([o,r],i)=>{const x=2+i*3;line(wg,x,406,x,Y(o),'#7c66e8',2);if(r>.001)line(wg,x,Y(o),x,Math.max(16,Y(o)-Math.min(60,r*200)),'#ff3b30',2)});line(wg,0,Y(10**(P.thr/20)),530,Y(10**(P.thr/20)),'#ff9a2e');
 grh.forEach((v,i)=>line(wg,2+i*3,0,2+i*3,Math.min(12,v)*3,'#ffb43a66',2));
 const f=Math.min(1,gr<=6?gr/6*192/330:(192+(gr-6)/6*128)/330)*330,e=$('.gr')[0].firstElementChild;e.style.top=f+'px';e.style.height=330-f+'px';gr*=.9;
 $('.red').forEach((e,i)=>e.style.filter=over[i]?'none':'brightness(.25)');requestAnimationFrame(frame)}
function signal(type){const r=ctx.sampleRate,len=type=='sweep'?8:2,b=ctx.createBuffer(2,r*len,r),d=b.getChannelData(0);let ph=0;for(let i=0;i<d.length;i++){const t=i/r,s=t%.5,hit=(a,f,e,dec)=>Math.sin(2*Math.PI*(f*a+e*(1-Math.exp(-a*30))/30))*Math.exp(-a*dec);
 if(type=='kick')d[i]=.8*hit(s,50,120,9);else if(type=='808')d[i]=.8*hit(t%1,45,60,2);else if(type=='sweep'){ph+=2*Math.PI*20*1000**(t/len)/r;d[i]=.7*Math.sin(ph)}else d[i]=.7*hit(t%1,48,130,8)+(t%1>=.5?.45*(Math.random()*2-1)*Math.exp(-(t%1-.5)*18):0)+.15*(Math.random()*2-1)*Math.exp(-(t%.25)*60)}b.copyToChannel(d,1);return b}
async function start(){if(!ctx){ctx=new AudioContext;await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([WORKLET],{type:'text/javascript'})));node=new AudioWorkletNode(ctx,'clip',{outputChannelCount:[2]});node.connect(ctx.destination);node.port.onmessage=({data:m})=>{M=m;gr=Math.max(gr,m.gr);over=over.map((v,i)=>v||m.over[i]);wave.push([Math.max(...m.out),m.rem]);grh.push(m.gr);if(wave.length>176){wave.shift();grh.shift()}};sync()}await ctx.resume()}
function stop(){src&&src.stop();src=null;play.textContent='▶ Play'}
async function run(){await start();stop();src=ctx.createBufferSource();src.buffer=source.value=='file'&&buf?buf:signal(source.value);src.loop=true;src.connect(node);src.start();play.textContent='■ Stop'}
play.onclick=()=>src?stop():run();source.onchange=()=>src&&run();
const open=async f=>{if(!f)return;await start();try{buf=await ctx.decodeAudioData(await f.arrayBuffer());source.value='file';run()}catch{alert('Could not decode that audio file.')}};
file.onchange=()=>open(file.files[0]);ondragover=e=>e.preventDefault();ondrop=e=>{e.preventDefault();open(e.dataTransfer.files[0])};
const fit=()=>document.querySelector('main').style.zoom=Math.min(1,innerWidth/1440);onresize=fit;fit();sync();requestAnimationFrame(frame);
