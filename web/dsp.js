class Clip{
 constructor(){this.p={gain:4.5,thr:-3.4,soft:42,ceil:-.2,out:0,sat:35,mode:1,os:4,link:1,auto:0,bypass:0,delta:0};this.os=0;this.ag=1;this.ip=this.op=1e-9;this.dry=[0,1].map(()=>new Float32Array(31));this.di=0;this.dc=[[0,0],[0,0]];this.reset()}
 reset(){this.m={in:[0,0],out:[0,0],ir:[0,0],or:[0,0],gr:0,over:[0,0],rem:0,n:0}}
 design(os){this.os=os;const N=this.N=32*os,h=this.h=new Float64Array(N);let s=0;for(let i=0;i<N;i++){const x=i-(N-1)/2,a=2*Math.PI*i/(N-1),f=.9/os;h[i]=Math.sin(Math.PI*f*x)/(Math.PI*x)*(.35875-.48829*Math.cos(a)+.14128*Math.cos(2*a)-.01168*Math.cos(3*a));s+=h[i]}for(let i=0;i<N;i++)h[i]/=s;this.st=[0,1].map(()=>({u:new Float64Array(32),ui:0,d:new Float64Array(N),di:0}))}
 sat(x){const s=this.p.sat/100,m=this.p.mode;if(!s)return x;if(m==0){const d=1+2*s,b=.2,t=Math.tanh(d*b);return x+s*((Math.tanh(d*(x+b))-t)/(d*(1-t*t))-x)}if(m==1)return x+s*(Math.tanh(1.5*x)/1.5-x);const c=Math.max(-2,Math.min(2,x));return x+.2*s*c*c}
 process(I,O){const p=this.p,db=v=>10**(v/20);if(p.os!=this.os)this.design(p.os);const os=this.os,N=this.N,h=this.h,g=db(p.gain),t=db(p.thr),k=t*(1-.5*p.soft/100),c=db(Math.min(0,p.link?p.ceil+p.thr+3.4:p.ceil)),trim=db(p.out),m=this.m;
  for(let n=0;n<O[0].length;n++){let ag=1;if(p.auto){ag=Math.min(16,Math.max(1/16,Math.sqrt(this.ip/this.op)))}this.ag+=(ag-this.ag)*.0005;
   for(let ch=0;ch<2;ch++){const x=(I[ch]||I[0]||[])[n]||0,q=this.st[ch];q.u[q.ui]=x*g;
    for(let ph=0;ph<os;ph++){let u=0;for(let j=0;j<32;j++)u+=h[j*os+ph]*q.u[(q.ui-j+32)&31];const s=this.sat(u*os),a=Math.abs(s);let y=a;if(a>k)y=t-k<1e-6?Math.min(a,t):k+(t-k)*Math.tanh((a-k)/(t-k));y*=Math.sign(s);const r=s-y;if(a>t)m.over[ch]=1;if(a>k&&y){m.gr=Math.max(m.gr,20*Math.log10(a/Math.abs(y)));m.rem=Math.max(m.rem,Math.abs(r))}q.d[q.di]=p.delta?r:y;q.di=(q.di+1)%N}
    q.ui=(q.ui+1)&31;let w=0;for(let j=0,i=q.di;j<N;j++){i=i?i-1:N-1;w+=h[j]*q.d[i]}
    const dc=this.dc[ch],b=w-dc[0]+.9995*dc[1];dc[0]=w;dc[1]=b;if(p.mode!=1)w=b;
    const d=this.dry[ch][this.di];this.dry[ch][this.di]=x;this.ip+=(d*d-this.ip)*2e-5;this.op+=(w*w-this.op)*2e-5;
    const z=p.bypass?d:Math.max(-c,Math.min(c,w*(p.delta?1:this.ag)))*trim;O[ch][n]=z;
    m.in[ch]=Math.max(m.in[ch],Math.abs(x));m.out[ch]=Math.max(m.out[ch],Math.abs(z));m.ir[ch]+=x*x;m.or[ch]+=z*z}
   this.di=(this.di+1)%31;m.n++}}
}
const WORKLET=Clip.toString()+`;registerProcessor('clip',class extends AudioWorkletProcessor{constructor(){super();this.c=new Clip;this.port.onmessage=e=>Object.assign(this.c.p,e.data)}process(i,o){this.c.process(i[0],o[0]);if(this.c.m.n>=768){this.port.postMessage(this.c.m);this.c.reset()}return true}})`;
