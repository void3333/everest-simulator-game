// O som do rádio do site: a mesma faixa estreita, o mesmo chiado e os mesmos cortes de game/narracao.gd.
// estado() devolve {n, q, furos}: a fala, o sinal e os pedaços que somem, em fração da fala (null: só chiado).
window.radioSom=(estado,avisa)=>{
let ctx,saida,volume=.36,entrada,chiado,voz,fonte,relogio,vez=0;
const db=x=>10**(x/20),guarda={};
const pega=nome=>guarda[nome]||(guarda[nome]=fetch('site/voz/'+nome+'.mp3').then(r=>{if(!r.ok)throw Error(nome+' '+r.status);return r.arrayBuffer()}).then(b=>new Promise((s,f)=>ctx.decodeAudioData(b,s,f))).catch(e=>{delete guarda[nome];throw e}));
const monta=()=>{
ctx=new (window.AudioContext||window.webkitAudioContext)();
const filtro=(tipo,hz)=>{const f=ctx.createBiquadFilter();f.type=tipo;f.frequency.value=hz;return f};
const aperta=ctx.createDynamicsCompressor();aperta.threshold.value=-26;aperta.ratio.value=8;
const suja=ctx.createWaveShaper(),c=new Float32Array(1025);for(let i=0;i<1025;i++){const x=i/512-1;c[i]=Math.tanh(1.8*x)/Math.tanh(1.8)}suja.curve=c;
saida=ctx.createGain();saida.gain.value=.6*volume;
entrada=filtro('highpass',420);
[aperta,suja,filtro('lowpass',2700),filtro('lowpass',3200),saida,ctx.destination].reduce((a,b)=>(a.connect(b),b),entrada);
voz=ctx.createGain();voz.connect(entrada);
chiado=ctx.createGain();chiado.gain.value=0;chiado.connect(entrada);
const b=ctx.createBuffer(1,44100,22050),d=b.getChannelData(0);let v=0;
for(let i=0;i<44100;i++){v=v*.55+Math.random()*.8-.4;d[i]=Math.max(-1,Math.min(1,v*.5+(Math.random()<.0006?Math.random()*1.4-.7:0)))*.61}
const r=ctx.createBufferSource();r.buffer=b;r.loop=true;r.connect(chiado);r.start()};
const cala=()=>{vez++;clearInterval(relogio);if(fonte){fonte.onended=null;try{fonte.stop()}catch(e){}fonte=null}if(ctx)chiado.gain.setTargetAtTime(0,ctx.currentTime,.02);avisa(false)};
const clique=b=>{const s=ctx.createBufferSource(),g=ctx.createGain();g.gain.value=.5;s.buffer=b;s.connect(g);g.connect(entrada);s.start()};
const toca=async()=>{
if(!ctx)monta();cala();const eu=vez;avisa(true);
try{
await ctx.resume();const [b,k]=await Promise.all([pega(estado().n+1),pega('clique')]);if(eu!==vez)return;
clique(k);const t0=ctx.currentTime+.25;
fonte=ctx.createBufferSource();fonte.buffer=b;fonte.connect(voz);fonte.onended=()=>{if(eu===vez){cala();clique(k)}};
const ajusta=()=>{const {q,furos}=estado(),u=(ctx.currentTime-t0)/b.duration,some=furos===null||furos.some(f=>u>=f[0]&&u<=f[1]);
voz.gain.setTargetAtTime(some?0:1,ctx.currentTime,.006);chiado.gain.setTargetAtTime(db(-23+(1-q)*9+(some?5:0)),ctx.currentTime,.01)};
ajusta();relogio=setInterval(ajusta,20);fonte.start(t0)
}catch(e){if(eu===vez)cala();console.error('rádio',e)}};
// v de 0 a 1; ao quadrado, para o meio do controle soar como metade
const muda=v=>{volume=v*v;if(ctx)saida.gain.setTargetAtTime(.6*volume,ctx.currentTime,.02)};
return{toca,cala,muda,usado:()=>!!ctx}};
