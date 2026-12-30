// A corda do roteiro: os seis nós do jogo, em 3D, na mesma corda. Curvas e textos vêm de site/roteiro.json.
(async()=>{
const palco=document.getElementById('palco');if(!palco)return;
const EN=document.documentElement.lang==='en',f=(a,b)=>EN?b:a;
let D;try{D=await (await fetch(f('site/roteiro.json','site/roteiro.en.json'))).json()}catch(e){return}
const V=26,LADOS=14,CORES=[['#d9571e','#f4e6cf'],['#8a5a2b','#e8d3a8'],['#1f9a9a','#e9f3ee'],['#2f7fb8','#f0ece0'],['#7a4fa3','#f2d9a0'],['#c98a1b','#3a2a1a']];
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,aqui=/(roteiro|roadmap)\.html$/.test(location.pathname)?'':f('roteiro.html','roadmap.html');
palco.innerHTML='<canvas tabindex="0" aria-label="'+f('Corda com os seis nós do roteiro. Setas para cima e para baixo trocam de nó, para os lados giram.','Rope with the six knots of the roadmap. Up and down arrows change knots, left and right spin it.')+'"></canvas><div class="lista" role="group" aria-label="'+f('Nós','Knots')+'"></div><div class="painel" aria-live="polite"></div>';
const [tela,lista,painel]=palco.children;
let no=D.atual,ver=0;

// ---------- o painel
const feitos=l=>l.filter(i=>i.ok).length;
const mostra=()=>{const n=D.nos[no],v=n.versoes[ver];
lista.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===no));
painel.innerHTML=`<h3>${n.nome}</h3><p class="quando">${n.apelido}, ${n.quando}</p><p>${n.texto}</p><div class="vs" role="group" aria-label="${f('Versões','Versions')}">${n.versoes.map((x,i)=>`<button data-v="${i}" aria-pressed="${i===ver}">${x.num}</button>`).join('')}</div><h4>${v.nome}</h4><p class="data">${v.feita?f('Lançada em ','Released in '):f('Meta: ','Goal: ')}${v.data}. ${feitos(v.itens)} ${f('de','of')} ${v.itens.length} ${f('prontas','done')}.</p><ul>${v.itens.map(i=>`<li class="${i.ok?'ok':''}">${(i.texto.match(/<b>(.*?)<\/b>/)||[,i.texto])[1].replace(/\.$/,'')}</li>`).join('')}</ul><a href="${aqui}#v${v.num.replace(/\./g,'-')}">${f('Ler a versão '+v.num+' inteira','Read all of version '+v.num)}</a>`};
painel.onclick=e=>{const v=e.target.dataset.v;if(v===undefined)return;ver=+v;mostra();painel.querySelector(`[data-v="${v}"]`).focus()};
lista.innerHTML=D.nos.map((n,i)=>`<button data-n="${i}" style="--cor:${CORES[i][0]}"><b>${n.nome}</b><span>${i===D.atual?f('Estamos aqui','We are here'):n.quando}</span></button>`).join('');
const vai=i=>{i=Math.max(0,Math.min(5,i));if(i===no)return;no=i;ver=Math.max(0,D.nos[i].versoes.findIndex(v=>!v.feita));ata[i]=calmo?1:0;mostra();acorda()};
lista.onclick=e=>{const b=e.target.closest('button');if(b)vai(+b.dataset.n)};
const ata=D.nos.map((_,i)=>i===no&&!calmo?0:1);
mostra();palco.classList.add('pronto');
const velha=document.getElementById('nos');if(velha)velha.hidden=true;

// ---------- a corda
const gl=tela.getContext('webgl',{alpha:true,antialias:true});
if(!gl||!gl.getExtension('OES_standard_derivatives')){tela.remove();palco.classList.add('sem');var acorda=()=>{};return}
const P=(()=>{const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,`attribute vec3 p,n,t;attribute vec2 u;uniform mat4 M;uniform mat3 R;uniform vec3 o;varying vec3 vn,vt,vp;varying vec2 vu;void main(){vn=R*n;vt=R*t;vu=u;vec4 q=M*vec4(p+o,1.);vp=R*p;gl_Position=q;}`],[gl.FRAGMENT_SHADER,`#extension GL_OES_standard_derivatives : enable
precision highp float;varying vec3 vn,vt,vp;varying vec2 vu;uniform vec3 cor,fio;uniform float metal,apaga;
void main(){vec3 N=normalize(vn),b=cor;float br=.12;
if(metal<.5){vec2 g=vec2(vu.x*9.4,vu.y*16.);float a=g.x+g.y,c=g.x-g.y;vec2 f=fract(vec2(a,c))-.5;bool cima=mod(floor(a)+floor(c),2.)<1.;float s=cima?f.y:f.x,k=cima?f.x:f.y;
float monte=(1.-4.*s*s)*(.72+.28*cos(k*3.14159)),nit=1.-smoothstep(.3,1.,max(fwidth(a),fwidth(c)));float q=cima?mod(floor(c),32.):mod(floor(a)+9.,32.);
b=mix(cor,fio,step(q,1.5)+step(abs(q-16.),.5)*.9);b*=mix(.8,.36+.7*monte,nit);
vec3 T=normalize(vt),B=cross(N,T);vec2 i=(cima?vec2(-.7,.7):vec2(.7,.7))*s*1.3*nit;N=normalize(N+T*i.x+B*i.y);}else br=.9;
vec3 L=normalize(vec3(-.55,.7,.75)),L2=normalize(vec3(.8,-.1,.35));float d=max(dot(N,L),0.),e=max(dot(N,L2),0.),r=pow(1.-max(N.z,0.),3.);
float h=pow(max(dot(N,normalize(L+vec3(0.,0.,1.))),0.),metal<.5?14.:70.);
vec3 x=b*(vec3(.17,.21,.27)+vec3(1.12,1.02,.9)*d+vec3(.16,.24,.36)*e)+vec3(.35,.45,.55)*r*.28+h*br*vec3(1.,.96,.9);
gl_FragColor=vec4(mix(x,vec3(dot(x,vec3(.3,.5,.2)))*.5,apaga),1.);}`]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);gl.useProgram(p);return p})();
const U=n=>gl.getUniformLocation(P,n),uM=U('M'),uR=U('R'),uo=U('o'),uc=U('cor'),uf=U('fio'),um=U('metal'),ua=U('apaga');
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cru=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],uni=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
const sobe=(v,id)=>{const b=gl.createBuffer(),i=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(id),gl.STATIC_DRAW);return{b,i,n:id.length}};
const tubo=(p,raio)=>{const v=[],id=[];let f=uni(sub(p[1],p[0])),l=uni(cru(f,Math.abs(f[2])<.9?[0,0,1]:[1,0,0])),s=0;
p.forEach((q,i)=>{const d=sub(p[Math.min(i+1,p.length-1)],p[Math.max(i-1,0)]);if(Math.hypot(...d)>1e-6)f=uni(d);const k=dot(l,f);l=uni([l[0]-f[0]*k,l[1]-f[1]*k,l[2]-f[2]*k]);const c=cru(f,l);if(i)s+=Math.hypot(...sub(q,p[i-1]));
for(let j=0;j<=LADOS;j++){const a=j/LADOS*Math.PI*2,x=Math.cos(a),y=Math.sin(a),n=[l[0]*x+c[0]*y,l[1]*x+c[1]*y,l[2]*x+c[2]*y];v.push(q[0]+n[0]*raio,q[1]+n[1]*raio,q[2]+n[2]*raio,...n,...f,s*.25/raio/raio*.5,j/LADOS);if(i&&j){const g=i*(LADOS+1)+j;id.push(g-LADOS-2,g-LADOS-1,g-1,g-1,g-LADOS-1,g)}}});return sobe(v,id)};
const reta=(a,b,n=12)=>Array.from({length:n},(_,i)=>a.map((x,k)=>x+(b[k]-x)*i/(n-1)));
const hex=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)/255).map(x=>x**1.1);
const pecas=[];
D.nos.forEach((n,i)=>{n.fios.forEach((p,f)=>pecas.push({m:tubo(p,i===3&&f?.44:.5),no:i,cor:hex(CORES[i===3&&f?2:i===2&&f?0:i][0]),fio:hex(CORES[i===3&&f?2:i===2&&f?0:i][1]),metal:0,ordem:f,de:n.fios.length}));
const luva=(a,b,r,c)=>pecas.push({m:tubo(reta(a,b),r),no:i,cor:c,fio:c,metal:1});
if(i<5)luva([0,-12.4,0],[0,-13.6,0],.62,[.05,.06,.07]);
if(i===1){luva([-2.9,0,0],[2.9,0,0],.98,[.5,.54,.57]);luva([-3.2,0,0],[-2.8,0,0],1.3,[.6,.14,.1]);luva([2.8,0,0],[3.2,0,0],1.3,[.6,.14,.1])}});
let ang=.5,inc=.08,vel=0,y=-no*V,larg=1,alt=1,pega=null,rodando=false,avista=false,ant=0;
const mede=()=>{const r=Math.min(devicePixelRatio||1,2);larg=tela.clientWidth;alt=tela.clientHeight;tela.width=larg*r;tela.height=alt*r;gl.viewport(0,0,tela.width,tela.height)};
const pinta=()=>{const asp=larg/alt,fo=1/Math.tan(.30),dist=Math.max(29,25/asp),ca=Math.cos(ang),sa=Math.sin(ang),ci=Math.cos(inc),si=Math.sin(inc);
const R=[ca,si*sa,-ci*sa, 0,ci,si, sa,-si*ca,ci*ca],z=200,w=2;
// coluna a coluna: projeção vezes (rotação, depois recuo)
const M=[];for(let c=0;c<3;c++)M.push(R[c*3]*fo/asp,R[c*3+1]*fo,-(z+w)/(z-w)*R[c*3+2],-R[c*3+2]);M.push(0,0,dist*(z+w)/(z-w)-2*z*w/(z-w),dist);
gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
gl.uniformMatrix4fv(uM,false,M);gl.uniformMatrix3fv(uR,false,R);
for(const k of pecas){const o=-k.no*V-y;if(Math.abs(o)>34)continue;const a=ata[k.no];let q=1;if(!k.metal)q=k.de===2?Math.min(1,Math.max(0,a*2-k.ordem)):a;const n=Math.floor(k.m.n*q/3)*3;if(!n)continue;
gl.uniform3f(uo,0,o,0);gl.uniform3fv(uc,k.cor);gl.uniform3fv(uf,k.fio);gl.uniform1f(um,k.metal);gl.uniform1f(ua,k.no===no?0:.75);
gl.bindBuffer(gl.ARRAY_BUFFER,k.m.b);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,k.m.i);
[['p',3,0],['n',3,12],['t',3,24],['u',2,36]].forEach(([nome,t,d])=>{const l=gl.getAttribLocation(P,nome);if(l<0)return;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,t,gl.FLOAT,false,44,d)});
gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,0)}};
const quadro=t=>{const dt=Math.min(.05,(t-ant)/1000||.016);ant=t;const alvo=-no*V;y=calmo?alvo:y+(alvo-y)*(1-Math.exp(-dt*5));
if(!pega){ang+=(vel+(calmo?0:.28))*dt;vel*=Math.exp(-dt*2.5)}
if(ata[no]<1&&Math.abs(alvo-y)<9)ata[no]=Math.min(1,ata[no]+dt/1.7);
pinta();if(avista&&(!calmo||pega||Math.abs(vel)>.02))requestAnimationFrame(quadro);else rodando=false};
function acorda(){if(!rodando&&avista){rodando=true;ant=performance.now();requestAnimationFrame(quadro)}}
tela.onpointerdown=e=>{pega={x:e.clientX,y:e.clientY};tela.setPointerCapture(e.pointerId);acorda()};
tela.onpointermove=e=>{if(!pega)return;const d=e.clientX-pega.x;ang+=d*.011;vel=d*.4;inc=Math.max(-.7,Math.min(.7,inc+(e.clientY-pega.y)*.006));pega={x:e.clientX,y:e.clientY}};
tela.onpointerup=tela.onpointercancel=()=>{pega=null};
tela.onkeydown=e=>{const k=e.key;if(k==='ArrowDown')vai(no+1);else if(k==='ArrowUp')vai(no-1);else if(k==='ArrowLeft'||k==='ArrowRight'){vel+=k==='ArrowLeft'?-2:2;acorda()}else return;e.preventDefault()};
new ResizeObserver(()=>{mede();pinta();acorda()}).observe(tela);
new IntersectionObserver(e=>{avista=e[0].isIntersecting;acorda()}).observe(tela);
})();
