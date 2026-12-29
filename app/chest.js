"use strict";
// The weekly chest: hold, pop, flip, reveal.
const CHEST=(()=>{
// per rarity: word, colour, extra build-up, silence before the pop, shards, ray strength
const RAR=[0,["Common","#c9d1de",0,.26,26,.2],["Rare","#46a6ff",.3,.3,44,.4],["Epic","#ae68ff",.8,.38,70,.6],["Legendary","#ff5fd2",1.5,.6,150,1],["Golden Pass","#ffc93c",.3,1.5,120,1]];
const FOIL=["#ff4fc0","#ffb03c","#fff07a","#46f0a0","#4cc4ff","#a070ff","#fff"];
const CSS=`.~b{position:relative;display:block;width:100%;aspect-ratio:120/132;color:#fff}.~b svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.~ready .~s{animation:~br 3.2s ease-in-out infinite}.~locked{color:#4b4b52;opacity:.62}.~locked .~h{display:none}
.~o{position:fixed;inset:0;z-index:60;overflow:hidden;background:#000;color:#fff;font:500 17px/1.4 Inter,sans-serif;text-align:center;tou~action:none;user-select:none;-webkit-user-select:none;-webkit-tou~callout:none;transition:opacity .35s;animation:~in .35s}
.~o>*{position:absolute;left:0;right:0}.~o>i,.~o>canvas{inset:0;width:100%;height:100%;pointer-events:none}
.~bg{background:radial-gradient(90% 60% at 50% 46%,#26262d,#0b0b0e 60%,#000)}
.~au{opacity:0;background:radial-gradient(70% 52% at 50% 46%,#ffe98f,#f7bd2c 45%,#b96f04 85%,#7d4500)}
.~fl{opacity:0;background:radial-gradient(#fff,#ffffff8c 45%,transparent 90%)}
.~hit{width:190px;height:209px;padding:0}.~hit,.~hit svg,.~card{will-change:transform;outline:0}
.~t{transition:opacity .4s}
.~card{visibility:hidden}.~f{position:absolute;inset:0;overflow:hidden;border-radius:1.1em;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(120% 75% at 50% 30%,color-mix(in srgb,var(--c) 38%,#101014),#0c0c0f 80%);box-shadow:inset 0 0 0 .1em var(--c),inset 0 0 2.4em -.6em var(--c)}
.~leg{isolation:isolate;background:#000;box-shadow:0 0 2.6em -.2em #ff5fd2aa}.~leg:before{content:"";position:absolute;z-index:-2;inset:-55%;background:conic-gradient(#ff3fb4,#ff8a3c,#ffe14a,#46f0a0,#3cc4ff,#8f5bff,#ff3fb4);animation:~turn 3.2s linear infinite}
.~leg:after{content:"";position:absolute;z-index:-1;inset:.26em;border-radius:.9em;background:radial-gradient(90% 55% at 50% 30%,#ff6ad83d,transparent),radial-gradient(80% 50% at 15% 100%,#3cc4ff40,transparent),radial-gradient(80% 50% at 95% 90%,#ffb03c33,transparent),#0d0b14}.~k.~leg:after{background:radial-gradient(#0d0b14 45%,#0d0b14cc)}
.~leg .~ra{font-size:.95em;font-weight:700;color:transparent;background:linear-gradient(90deg,#ff5fc4,#ffb84d,#fff07a,#5ff0b4,#5cc8ff,#b48bff,#ff5fc4) 0/200% 100%;-webkit-background-clip:text;background-clip:text}.~on .~leg .~ra{animation:~up .5s .45s cubic-bezier(.2,1.3,.4,1) both,~foil 2.4s linear infinite}@keyframes ~turn{to{transform:rotate(1turn)}}@keyframes ~foil{to{background-position:-200% 0}}
.~k{transform:scaleX(-1);background:linear-gradient(150deg,#2b2b31,#0d0d10 45%,#17171b);box-shadow:inset 0 0 0 .07em #fff6,inset 0 0 3.4em -.9em var(--c)}.~k .~b{width:46%;color:var(--c)}
.~f>i{will-change:transform;position:absolute;inset:-30% -60%;background:linear-gradient(105deg,transparent 40%,var(--h,transparent) 45%,#ffffff4d 50%,var(--g,transparent) 55%,transparent 60%)}
.~art{width:68%;aspect-ratio:1;display:grid;place-items:center;z-index:1}.~art>svg{width:100%;height:100%;overflow:visible}.~art>.av{width:66%;height:66%;margin-top:6%}
.~nm{font:700 1.6em/1 BC;margin-top:.3em;padding:0 .4em;max-width:100%;overflow-wrap:anywhere;z-index:1}.~ra{font-weight:600;font-size:.76em;margin-top:.4em;color:color-mix(in srgb,var(--c) 72%,#fff);z-index:1}
.~art,.~nm,.~ra,.~ti,.~su{opacity:0}.~on .~art{animation:~land .85s .05s both}.~on .~nm,.~on .~ra,.~gold .~su{animation:~up .5s .3s cubic-bezier(.2,1.3,.4,1) both}.~on .~ra{animation-delay:.45s}
.~ti,.~su{color:#1c1100}.~ti{font:700 min(19vw,104px)/.9 BC}.~su{font-weight:600;white-space:pre-line}.~gold .~ti{animation:~slam .7s both}.~gold .~su{animation-delay:.6s}
@keyframes ~br{50%{opacity:.5}}@keyframes ~in{0%{opacity:0}}@keyframes ~up{0%{opacity:0;transform:translateY(.8em)}to{opacity:1}}
@keyframes ~land{0%{opacity:0;transform:scale(.2) rotate(-14deg)}45%{opacity:1;transform:scale(1.24) rotate(4deg)}72%{transform:scale(.94)}to{opacity:1}}
@keyframes ~slam{0%{opacity:0;transform:scale(2.6)}45%{opacity:1;transform:scale(.94)}to{opacity:1}}
.~o>button.~g{color:#fff;background:#ffffff2b;box-shadow:inset 0 0 0 1.2px #ffffff4d;border-radius:30px;font-weight:600;transition:opacity .4s,transform .5s cubic-bezier(.3,1.7,.5,1)}.~gold>button.~g{background:#1c1100}.~g:active{transform:scale(.93)}
.~take{height:60px;margin:0 max(24px,50% - 180px);bottom:calc(max(env(safe-area-inset-bottom),12px) + 14px)}
.~x{left:auto!important;right:16px!important;top:calc(env(safe-area-inset-top) + 12px);width:44px;height:44px;padding:11px}.~x svg{display:block;stroke:#fff;stroke-width:2;stroke-linecap:round}
.~o>.~off{opacity:0;visibility:hidden;transform:translateY(16px)}
.~n{font:700 1em/1 BC;white-space:pre}.~n b{display:inline-block;animation:~wv 1.8s calc(var(--i)*.09s) ease-in-out infinite}.~pulse b{animation-name:~pu;animation-delay:0s}.~shine b,.~flicker b{animation-name:~br}.~rainbow b{color:#ff5a5a;animation-name:~hu}.~glitch b{animation-name:~gl}
@keyframes ~wv{50%{transform:translateY(-.25em)}}@keyframes ~pu{50%{transform:scale(1.14)}}@keyframes ~hu{to{filter:hue-rotate(1turn)}}@keyframes ~gl{88%,to{text-shadow:none}92%{transform:skewX(-20deg);text-shadow:-.07em 0 #f36,.07em 0 #3cf}}
@media(prefers-reduced-motion:reduce){.~o *,.~b *{animation:none!important}.~on *,.~gold .~ti,.~gold .~su{opacity:1}}`;
const{min,max,sin,cos,random}=Math,D=document,rnd=(a,b)=>a+random()*(b-a),clamp=(v,a=0,b=1)=>max(a,min(b,v)),TAU=6.2832,RAD=57.2958;
const esc=s=>String(s??"").slice(0,40).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const out=t=>1-Math.pow(1-t,3),back=(t,s=1.4)=>1+(s+1)*Math.pow(t-1,3)+s*Math.pow(t-1,2);
let uid=0,live=null,css=()=>{const s=D.createElement("style");s.textContent=CSS.replace(/~/g,"ch-");D.head.append(s);css=()=>{}};
/* ---------- the box: lid and base are separate layers ---------- */
const path=(p,r)=>p.map((a,i)=>{
const to=b=>{const d=r/Math.hypot(b[0]-a[0],b[1]-a[1]);return a.map((v,j)=>(v+(b[j]-v)*d).toFixed(1))};
return `${i?"L":"M"}${to(p.at(i-1))}Q${a} ${to(p[(i+1)%p.length])}`;
}).join("")+"Z";
const svg=(c,s)=>`<svg class="${c}" viewBox="0 0 120 132" fill="none" aria-hidden="true">${s}</svg>`;
function slab(cls,y,h){
const g="ch"+ ++uid,L=[15,y],T=[60,y-25],R=[105,y],F=[60,y+25],dn=p=>[p[0],p[1]+h],lidded=cls==="ch-l";
const shape=(p,r,f)=>`<path d="${path(p,r)}" fill="${f}"/>`;
return svg(cls,"<defs>"+[["#5a5a64","#1a1a1e",1],["#2c2c33","#0c0c0e",0],["#18181c","#050506",0]].map(([a,b,x],i)=>`<linearGradient id="${g+i}" x2="${x}" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join("")+"</defs>"
+shape([L,T,R,dn(R),dn(F),dn(L)],7,'#09090b" stroke="#6b6b7599')+shape([L,F,dn(F),dn(L)],4,`url(#${g}1)`)+shape([F,R,dn(R),dn(F)],4,`url(#${g}2)`)
+shape([L,T,R,F],7,lidded?`url(#${g}0)" stroke="#fff9" stroke-width=".9`:"currentColor")
+(lidded?shape([[30,y],[60,y-16.5],[90,y],[60,y+16.5]],5,'#ffffff0d" stroke="#ffffff2e" stroke-width=".7'):""));
}
const seam=(cls,ws)=>svg("ch-s "+cls,ws.map(([w,o])=>`<path d="M18 61.6L57 83.3Q60 85 63 83.3L102 61.6" stroke="currentColor" stroke-linecap="round" stroke-width="${w}" stroke-opacity="${o}"/>`).join(""));
const box=state=>{css();return `<span class="ch-b ch-${state==="locked"||state==="raw"?state:"ready"}">${slab("ch-d",62,38)}${slab("ch-l",38,19)}${seam("",[[2.6,1]])}${seam("ch-h",[[19,.05],[14,.07],[10,.1],[6,.2]])}</span>`};
/* ---------- sound ---------- */
function synth(on){
let c,m,nb,hum,hg,hf;
const safe=f=>(...a)=>{try{if(on)f(...a)}catch{}};
safe(()=>{
c=new(window.AudioContext||window.webkitAudioContext)();m=c.createDynamicsCompressor();m.connect(c.destination);
nb=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=random()*2-1;
hum=c.createOscillator();hum.type="sawtooth";hf=c.createBiquadFilter();hg=c.createGain();hg.gain.value=0;hum.connect(hf).connect(hg).connect(m);hum.start();
})();
return{
wake:safe(()=>c.resume().catch(()=>0)),pause:safe(()=>c.suspend()),end:safe(()=>c.close()),
hum:safe(q=>{[[hum.frequency,48+92*q],[hf.frequency,120+1500*q*q],[hg.gain,q&&.03+.14*q]].forEach(([p,v])=>p.setTargetAtTime(v,c.currentTime,q?.07:.015))}),
play:safe((type,f,at,d,v,f2)=>{
const t=c.currentTime+at,g=c.createGain(),n=type==="noise",o=n?c.createBufferSource():c.createOscillator(),b=n?c.createBiquadFilter():o;
const go=(p,a,b,s,e)=>{p.setValueAtTime(a,s);p.exponentialRampToValueAtTime(b,e)};go(g.gain,1e-4,v/2,t,t+.012);go(g.gain,v/2,1e-4,t+.012,t+d);if(n){o.buffer=nb;b.type="bandpass";o.connect(b)}else o.type=type;
go(b.frequency,f,f2||f,t,t+d);b.connect(g).connect(m);o.start(t);o.stop(t+d);
}),
};
}
/* ---------- the scene ---------- */
function open({roll,art,onDone,sound}){
if(live)return live;css();
const still=matchMedia("(prefers-reduced-motion: reduce)").matches,M=still?0:1,S=synth(sound),o=D.createElement("div"),was=D.activeElement,html=D.documentElement,ov=html.style.overflow;
o.className="ch-o";o.role="dialog";o.ariaModal="true";o.ariaLabel="Chest";
o.innerHTML=`<i class="ch-bg"></i><i class="ch-au"></i><canvas></canvas><button class="ch-hit" aria-label="Hold to open">${box("raw")}</button><div class="ch-t">Hold to open</div><div class="ch-card" role="button" tabindex="-1" aria-label="Flip the card"></div><div class="ch-ti" aria-hidden="true">GOLDEN PASS</div><div class="ch-su">One day off. Zero push-ups.\nIt still counts.</div><button class="ch-g ch-take ch-off">Take it</button><button class="ch-g ch-x" aria-label="Close"><svg viewBox="0 0 22 22"><path d="M5 5l12 12M17 5L5 17"/></svg></button><i class="ch-fl"></i>`;
const[bg,au,cv,hit,hint,card,ti,su,take,xb,fl]=o.children,[base,lid,line,halo]=hit.firstChild.children,X=cv.getContext("2d");
// st: idle charge hush rise down flip up end; q = charge 0-1; ry = card angle, 180 is face down
let st="idle",T=0,clock=0,last=0,raf,q=0,over=0,tick=0,prize,r=0,col,err,held,ps=[],rings=[],glow,rays,spin=0,light=0,ry=180,a0,a1,shown,tx=0,ty=0,px=0,py=0,drag=null,sheen,res;
let W,H,dpr,cx,cy,by,cw,ch;
const buzz=p=>{try{navigator.vibrate(p)}catch{}},go=s=>{st=s;T=0},show=(el,on)=>el.classList.toggle("ch-off",!on),focus=el=>{try{el.focus({preventScroll:true})}catch{}};
function tint(c){   // soft light and a fan of rays
col=c;const make=(n,stops,f)=>{
const e=D.createElement("canvas"),x=e.getContext("2d"),h=e.width=e.height=n,g=x.createRadialGradient(h/2,h/2,0,h/2,h/2,h/2);
f(x,h/2);stops.forEach((a,i)=>g.addColorStop(i/(stops.length-1),`rgba(0,0,0,${a})`));x.globalAlpha=1;x.globalCompositeOperation="destination-in";x.fillStyle=g;x.fillRect(0,0,h,h);return e;
};
glow=make(128,[1,.45,.18,.05,0],(x,h)=>{const g=x.createRadialGradient(h,h,0,h,h,h/3);g.addColorStop(0,"#fff");g.addColorStop(1,c);x.fillStyle=g;x.fillRect(0,0,128,128)});
rays=make(512,[1,.6,.3,.1,0],(x,h)=>{x.fillStyle=c;for(let i=0;i<120;i++){if(r===4)x.fillStyle=`hsl(${(i>>2)*137%360} 100% 66%)`;const a=(i>>2)*2.4+rnd(-.02,.02),w=(i%4+1)*(.006+i%28*.0008);x.globalAlpha=.1+i%20*.012;x.beginPath();x.moveTo(h,h);x.arc(h,h,h,a-w,a+w);x.fill()}});
}
function size(){
W=o.clientWidth;H=o.clientHeight;dpr=min(1.5,devicePixelRatio);cv.width=W*dpr;cv.height=H*dpr;cx=W/2;by=H*.45;
ch=r>4?min(H*.41,W*.84):min(H*.54,W*.97,430);cw=ch/1.42;cy=H*(r>4?.47:.44);
[[card,"width",cw],[card,"height",ch],[card,"fontSize",cw/11],[hint,"top",max(by+145,cy+ch/2+24)],[ti,"bottom",H-cy+ch/2+18],[su,"top",cy+ch/2+20]].forEach(([e,k,v])=>{e.style[k]=v+"px"});
}
const at=(x,y,a=0,f=1)=>{const c=cos(a)*dpr,s=sin(a)*dpr;X.setTransform(c,s,-s*f,c*f,x*dpr,y*dpr)};
const img=(s,x,y,w,h,a,rot)=>{if(a>.004){X.globalAlpha=min(1,a);at(x,y,rot);X.drawImage(s,-w/2,-h/2,w,h)}};
const ring=(y,n)=>{for(let i=0;i<n;i++)rings.push({y,t:-.13*i})};
const add=(k,x,y,vx,vy,s,w,c,l)=>ps.push({k,x,y,vx,vy,s,w,c,l,a:rnd(0,6),t:0,d:rnd(150,340)});   // streak, shard, mote, coin
const burst=(n,y,v,cols)=>{if(M)for(let i=0;i<n;i++){const a=rnd(0,TAU),s=v*rnd(.2,1);add(1,cx,y,cos(a)*s,sin(a)*s-v*.25,rnd(2.5,4+r*1.6),rnd(-7,7),cols[i%cols.length],rnd(.9,1.8))}};
function begin(){
if(st!=="idle")return;go("charge");hint.style.opacity=0;show(xb);buzz(12);
new Promise(y=>y(roll())).then(v=>{r=v.kind==="pass"?5:clamp(Math.round(v.rarity)||1,1,5);prize=v}).catch(e=>{err=e||new Error("failed")});
}
function pop(){
const name=[...String(prize.label||prize.name).slice(0,16)];let a="";
if(prize.kind==="fx")a=`<span class="ch-n ch-${esc(prize.id)}" style="font-size:${clamp(17/name.length,1,3)}em">${name.map((c,i)=>`<b style="--i:${i}">${esc(c)}</b>`).join("")}</span>`;else try{a=art(prize)}catch{}
tint(RAR[r][1]);size();go("rise");card.style.setProperty("--c",col);if(r>2){card.style.setProperty("--h","#ff5aaa33");card.style.setProperty("--g","#50dcff33")}
card.innerHTML=`<div class="ch-f ch-k${r===4?" ch-leg":""}">${box("raw")}</div><div class="ch-f${r===4?" ch-leg":""}"><i></i><div class="ch-art"${r>4?' style="width:90%"':""}>${a}</div>${r>4?"":`<div class="ch-nm">${esc(prize.name)}</div><div class="ch-ra">${RAR[r][0]}</div>`}</div>`;
sheen=card.querySelector("i");card.style.visibility="visible";ps=[];ring(by,r>3?2:1);burst(RAR[r][4],by,330+r*60,r>4?["#fff6cf","#8f5600","#fff"]:r>3?FOIL:["#fff","#8b8b95","#d9d9e0"]);
if(M)fl.animate([{opacity:0},{opacity:.5+r*.07,offset:.12},{opacity:0}],650);
S.play("sine",170,0,.5,1.6,38);S.play("noise",2600,0,.35,1.2,300);buzz(r>4?[120,60,120,60,300]:45);
if(r>4){au.style.opacity=1;au.animate([{opacity:0},{opacity:1}],350)}
}
function flip(dir=1){if(st==="down"){go("flip");a0=ry;a1=dir>0?360:0;hint.style.opacity=0;S.play("noise",500,0,.3,.5,3500)}}
function reveal(){
shown=light=1;card.classList.add("ch-on");card.ariaLabel=`${prize.name}, ${RAR[r][0]}`;ring(cy,r>3?3:1);burst([0,12,34,70,130,90][r],cy,300+r*70,r>4?["#fff","#ffe27a","#7d4500"]:r>3?FOIL:[col,"#fff"]);buzz([0,25,40,[30,40,50],[40,40,60,40,120],[80,50,80,50,80,50,500]][r]);
if(r>4){
o.classList.add("ch-gold");[[0,523],[.18,523],[.36,523],[.54,698],[.9,784],[1.26,1047]].forEach(([t,f])=>[.5,1,1.26,1.5].forEach(k=>["sawtooth","triangle"].forEach(w=>S.play(w,f*k,t,t>1?2.8:.45,.2))));
}else for(let i=0;i<r+2;i++)S.play("triangle",[523,659,784,988,1175,1568][i],i*.07,.8+r*.25,.4);
if(r>2)for(let i=0;i<r*5;i++)S.play("sine",rnd(2000,4200),.3+i*.07,.35,.07);
if(r===4)[131,196,262,392].forEach(f=>S.play("sawtooth",f,.28,2.2,.25));
}
function draw(dt){
X.setTransform(1,0,0,1,0,0);X.clearRect(0,0,cv.width,cv.height);const big=max(W,H),gold=r>4;
if(st==="idle"||st==="charge"||st==="hush"){
const f=clamp(clock),z=280+620*q,j=M*q*rnd(-.07,.07);
img(glow,cx,by+112,320,74,f*(.6+.12*sin(clock*2))*(1-q*.7));
img(rays,cx,by+6,z,z,q*q*(.9+j),spin);img(rays,cx,by+6,z*.8,z*.8,q*q*.7,2-spin*1.4);img(glow,cx,by+6,200+330*q,140+330*q,q*(.85+j));
}else{
const a=RAR[r][5]*(shown||gold?1:.3)*clamp(T*3+(st!=="rise")),z=big*(.8+r*.16),p=.5+.5*sin(clock*(gold?4:2.6));
img(rays,cx,cy,z,z,a,spin*.6);img(rays,cx,cy,z*.8,z*.8,a*.7,1-spin*.4);
img(glow,cx,cy,cw*(2.3+r*.14+p*.2),ch*(1.9+r*.1+p*.15),.5+(shown?r*.07:0)+p*.2+light*.4);img(glow,cx,cy,big*1.4*light,big*1.4*light,light*.9);
}
at(cx,0);X.strokeStyle=shown&&!gold?col:"#fff";
rings=rings.filter(g=>{g.t+=dt;const p=g.t/.8;if(p>0&&p<1&&M)for(let j=1;j<4;j++){if(r===4&&shown)X.strokeStyle=FOIL[(j+Math.floor(clock*6))%6];X.globalAlpha=(1-p)*.4;X.lineWidth=9*j*j*(1-p)*.4;X.beginPath();X.arc(0,g.y,40+out(p)*big*.62,0,TAU);X.stroke()}return p<1});
ps=ps.filter(p=>{
p.t+=dt;const v=p.t/p.l;if(v>=1||p.y>H+20)return false;X.fillStyle=X.strokeStyle=p.c;
if(!p.k){const R=p.d*(1-v*v);at(cx,by+6,p.a+v*.5);X.globalAlpha=min(.85,v*4);X.lineWidth=p.s;X.beginPath();X.moveTo(R,0);X.lineTo(max(0,R-5-46*v*v),0);X.stroke();return true}
if(p.k===1){p.vx*=1-1.6*dt;p.vy+=(330-p.vy*1.6)*dt}
p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.w*dt;const f=cos(p.a*1.7),s=p.s;at(p.x,p.y,p.a,p.k===2?1:f);X.globalAlpha=p.k===2?sin(v*3.14)*.8:min(1,2.5-2.5*v);X.beginPath();
if(p.k===1){X.moveTo(-s,s*.7);X.lineTo(0,-s*1.2);X.lineTo(s,s*.5)}else X.arc(0,0,s,0,TAU);
if(p.k===3){X.strokeStyle="#a86400";X.lineWidth=1.5;X.stroke();if(f>.8)X.fillStyle="#fff6c4"}X.fill();return true;
});
const n=M*dt*random()**-1;
if(st==="charge"&&n*(14+95*q)>1&&!err)add(0,0,0,0,0,rnd(1,2.6),0,"#fff",rnd(.4,.9));
if(gold&&shown&&n*50>1)add(3,rnd(0,W),-20,rnd(-14,14),rnd(150,380),rnd(4,11),rnd(1,3.4),["#ffd84d","#f5b31f","#ffe58a"][ps.length%3],12);
if(!gold&&shown&&n*r*5>1)add(2,cx+rnd(-1,1)*cw,cy+rnd(-.2,.75)*ch,rnd(-8,8),rnd(-60,-20),rnd(.8,1.1+r*.4),0,r>3?FOIL[ps.length%7]:n>.1?"#fff":col,rnd(1.4,2.8));
}
function frame(now){
raf=requestAnimationFrame(frame);const dt=clamp((now-(last||now))/1000,0,.1);last=now;T+=dt;clock+=dt;
if(st==="end"){if(T>.36)kill(true);return}
let slow=1,amp=0,cs=1,yy=0;const hush=st==="hush";
if(st==="charge"){
if(err){q=max(0,q-dt*2);if(!q&&T>.9)return leave(null,err)}else{q=min(1,q+dt/(still?.4:held?1.7:2.1));if(prize&&q===1)over+=dt}
S.hum(q);if((tick-=dt)<=0&&M&&!err){tick=.3-.24*q;buzz(6+Math.round(q*9));S.play("square",300+900*q+400*min(1,over),0,.05,.1+.16*q)}
amp=M*q*q*(3.2+min(1.5,over)*2.4);if(over>M*RAR[r][2]){go("hush");S.hum(0);buzz(0)}
}else if(hush){
slow=r>4?0:.08;
if(r>4&&T>.45&&col==="#fff"){tint(RAR[5][1]);hit.firstChild.style.color=col;S.play("triangle",523,0,1.2,.5);S.play("sine",1047,.02,1.4,.3);buzz(40)}
if(T>=M*RAR[r][3])pop();
}
if(st==="idle"||st==="charge"||hush){
const p=clamp(clock/.9),e=M*q*q;hit.style.opacity=p;bg.style.opacity=1-.85*q;halo.style.opacity=.6+.2*sin(clock*2)*(1-q)+.4*q;
hit.style.transform=`translate(${cx-95+rnd(-amp,amp)}px,${by-104+M*(70*(1-back(p))+sin(clock*1.7)*6*(1-q))+rnd(-amp,amp)}px) scale(${1+.08*e-(hush?M*.13*out(clamp(T/.22)):0)}) rotate(${rnd(-amp,amp)*.35}deg)`;
lid.style.transform=`translateY(${-e*(hush?9:6)-amp*rnd(0,.6)}px)`;line.style.transform=`translateY(${-e*2}px)`;
}else if(st==="rise"){
const p=clamp(T/(still?.45:r>4?1.5:1.05)),e=out(p),f=clamp(T/.55),g=M*out(f),face=r>4||still;light=M*clamp(1-T/.8);
hit.style.opacity=1-f*f;line.style.opacity=halo.style.opacity=1-M;lid.style.transform=`translate(${g*60}px,${-g*330}px) rotate(${g*75}deg)`;base.style.transform=`translateY(${g*70}px) scale(${1-g*.2})`;
if(still){ry=0;card.style.opacity=p}else{ry=(face?0:180)+(r>4?-1080:720)*(1-e);cs=.12+.88*back(clamp(p*1.15),1.2);yy=(by-cy)*(1-e)-sin(p*3.14)*46}
if(p===1){hit.style.visibility="hidden";if(face){reveal();go("up")}else{go("down");hint.textContent="Tap to flip";hint.style.opacity=1;focus(card)}}
}else if(st==="down"){
ry+=(180+(drag===null?sin(T*2.2)*9:clamp((px-drag)*.7,-75,75))-ry)*min(1,dt*16);if(T>2.5&&drag===null)flip();
}else{
light=max(0,light-dt*2);
if(st==="flip"){const p=clamp(T/.8);ry=a0+(a1-a0)*back(p);cs=1+sin(p*3.14)*.14;if(!shown&&cos(ry/RAD)>0)reveal();if(p===1){ry=0;go("up")}}
else if(!take._on&&T>(still?.1:r>4?1.6:.3)){take._on=1;show(take,1);show(xb,1);focus(take)}
}
if(sheen){
const k=min(1,dt*9),on=px&&(st==="up"||st==="down");tx+=(M*(on?(px/W-.5)*34:sin(clock*1.1)*8)-tx)*k;ty+=(M*(on?(cy-py)/H*26:cos(clock*.9)*4)-ty)*k;
const a=ry+(shown?tx:0),face=cos(a/RAD)>0&&(shown||r>4),[f1,f2]=card.children;f1.style.visibility=face?"hidden":"";f2.style.visibility=face?"":"hidden";
card.style.transform=`translate(${cx-cw/2}px,${cy-ch/2+yy}px) perspective(900px) rotateX(${ty}deg) rotateY(${a}deg) scale(${st==="rise"&&!T?0:cs})`;sheen.style.transform=`translateX(${32+sin(a/RAD)*75+ty}%)`;
}
spin+=M*dt*slow*(.25+q*.4);draw(dt*slow);
}
function leave(...a){if(st!=="end"){res=a;go("end");o.style.opacity=0}}
function kill(tell){if(!live)return;live=null;cancelAnimationFrame(raf);ON.forEach(([t,e,f])=>t.removeEventListener(e,f,true));S.end();buzz(0);o.remove();html.style.overflow=ov;if(was)focus(was);if(tell&&res.length)onDone(...res)}
const shut=()=>{if(take._on)leave(prize);else if(st==="idle")leave()};
const act=()=>{S.wake();if(take._on)shut();else if(st==="down")flip();else begin()};
const ON=[
[o,"pointerdown",e=>{S.wake();px=e.clientX;py=e.clientY;if(e.target.closest(".ch-g"))return;held=true;if(st==="down")drag=px;else begin()}],
[window,"pointermove",e=>{px=e.clientX;py=e.clientY}],
[window,"pointerup",e=>{S.wake();held=false;if(drag===null)return;const d=e.clientX-drag;drag=null;if(Math.abs(d)<9||Math.abs(d)>34)flip(d<-9?-1:1)}],
[window,"pointercancel",()=>{held=false;drag=null}],...["contextmenu","touchmove"].map(n=>[o,n,e=>e.preventDefault()]),
[o,"click",e=>{if(e.target.closest(".ch-g"))shut();else if(!e.detail&&!take._on)act()}],
[window,"resize",size],[D,"visibilitychange",()=>(D.hidden?S.pause():S.wake())],[D,"keyup",()=>{held=false}],
[D,"keydown",e=>{
const f=D.activeElement;e.stopPropagation();if(e.key==="Escape")return shut();
if(e.key==="Tab"){e.preventDefault();focus(f===xb?(take._on?take:hit):xb)}else if((e.key===" "||e.key==="Enter")&&f!==xb){e.preventDefault();if(!e.repeat){held=true;act()}}
}],
];
live={close:()=>kill()};D.body.append(o);html.style.overflow="hidden";ON.forEach(([t,e,f])=>t.addEventListener(e,f,{capture:true,passive:false}));tint("#fff");size();focus(hit);raf=requestAnimationFrame(frame);return live;
}
return{box,open};
})();
