// Elemental auras around the round icons: one shared WebGL canvas paints the living matter, small 2D sprites add leaves, drops and sparks.
const AURA = (() => {
  const all = { boltgold: ["Gold lightning", 3, "#ffc933"], water: ["Water stream", 3, "#35b4ff"], wind: ["Wind", 3, "#a9d8d6"], leaves: ["Leaves", 3, "#5fb044"], petals: ["Cherry petals", 3, "#ff9cc2"],
    bubbles: ["Bubbles", 3, "#8fdcf5"], snow: ["Snow", 3, "#bfe2ff"], smoke: ["Smoke", 3, "#a6a3b8"], boltred: ["Red lightning", 4, "#ff3a48"], boltblue: ["Blue lightning", 4, "#4aa0ff"], fire: ["Fire", 4, "#ff7a1c"],
    bluefire: ["Blue fire", 4, "#3a9bff"], galaxy: ["Galaxy", 4, "#a06bff"], plasma: ["Plasma", 4, "#e05cff"], sunflare: ["Solar flare", 4, "#ffb02e"] };
  const own = (o, i) => Object.prototype.hasOwnProperty.call(o, i), W = 1.9, PI2 = Math.PI * 2, sin = Math.sin, cos = Math.cos, min = Math.min, max = Math.max;
  // ---------- shaders: q is in icon radii (rim = 1, canvas edge = 1.9), output is premultiplied ----------
  const HEAD = `precision highp float;varying vec2 q;uniform vec4 T,U;uniform vec3 C,D;uniform sampler2D N;
#define t T.x
#define S T.y
#define px T.z
#define L T.w
#define k U.x
#define e U.y
#define Q0 U.z
#define ss smoothstep
float r,A;vec4 n(vec2 u){return texture2D(N,u);}float n1(float x){return n(vec2(x,x*.37+.2)).a;}
float dA(float a){return mod(A-a+.5,1.)-.5;}
`, TAIL = `void main(){r=length(q);A=atan(q.y,q.x)/6.28318;vec4 o=f()*ss(.86,1.,r)*ss(1.86,1.5,r)*U.w;o=clamp(o,0.,1.);gl_FragColor=vec4(min(o.rgb,o.a),o.a);}`;
  const FX = {
    bolt: `
float arc(float a,float w,float s,float am,float c,float wd){float x=dA(a),v=ss(w,w*.5,abs(x));
float j=n(vec2(x*.062,s)).a-.5+.45*(n(vec2(x*.21,s+.31)).a-.5);float d=abs(r-c-j*am*(.35+.65*v));return v*wd/(d+wd*.4);}
float bra(float a,float tl,float l,float s,float wd){float g=a*6.28318;vec2 c=vec2(cos(g),sin(g));vec2 p=q-c*1.03;g+=tl;c=vec2(cos(g),sin(g));
float x=dot(p,c),y=p.y*c.x-p.x*c.y,h=x/l;float j=(n(vec2(x*.022,s)).a-.5+.4*(n(vec2(x*.07,s+.4)).a-.5))*.5*min(1.,h*2.5);
float w=wd*(1.15-.8*h);return step(0.,x)*ss(1.,.6,h)*w/(abs(y-j)+w*.4);}
vec4 f(){float w=max(.018,px*.85),I=0.,G=0.;
for(int i=0;i<3;i++){float F=float(i),z=t*(.62+F*.13)+S+F*.37,c=floor(z),m=z-c;float v=ss(0.,.1,m)*ss(1.,.65,m);
I+=arc(n1(c*.071+F*.3)+m*.06,.12+.13*n1(c*.13+F*.2),n1(c*.19+F*.11)+m*.012,.27,1.08,w*1.05)*v*1.45;}
G=exp(-abs(r-1.03)*10.)*(.24+.26*n(vec2(A*2.,t*.07)).r);
if(e>0.){float g=ss(0.,.16,k),d=ss(1.,.35,k),m=k*.02;
I+=arc(Q0,.5*g,Q0*7.1+m,.42,1.16,w*1.2)*d*1.25;I+=arc(Q0+.42,.44*g,Q0*3.7+m,.34,1.1,w)*d*M;I+=arc(Q0+.7,.3*g,Q0*5.3-m,.44,1.2,w*.8)*d*(M-.25);
for(int i=0;i<6;i++){float F=float(i);if(F>M*5.)break;float h=n1(Q0*3.+F*.17);I+=1.15*bra(Q0+F*.17+h*.1,(h-.5)*2.,.6+.3*n1(Q0+F*.31),Q0*9.+F*.13+m,w*1.25)*ss(.03+F*.03,.1+F*.03,k)*ss(.85,.35,k);}
float fl=ss(0.,.07,k)*(ss(.5,.08,k)+.35*ss(.3,.42,k)*ss(.8,.45,k));G+=fl*exp(-abs(r-1.05)*6.)*.5;}
float c=ss(.85,2.1,I),g=1.-exp(-I*.5-G*1.5);vec3 K=mix(mix(D,C,ss(0.,.75,g)),mix(vec3(1.),C+.55,.25),c);if(L>.5){g=1.-exp(-I*1.15-G*.6);K=mix(mix(C,D,ss(.3,.75,I)),vec3(1.),ss(1.8,2.9,I)*.9*ss(.018,.008,px));}return vec4(K,1.)*max(g,c);}`,
    fire: `
vec4 f(){float z=ss(0.,1.,k),y=clamp(q.y*.5+.5,0.,1.);vec2 o=vec2(S*.7,S*1.3);
float w=n(q*vec2(.5,.3)+o-vec2(0.,t*.26+z)).g-.5;vec2 p=q+vec2(w*.42*(.35+max(0.,r-.95)*2.2),0.);
float v=n(p*vec2(.95,.3)+o-vec2(0.,t*.4+z)).r,u=n(p*vec2(1.9,.62)-o-vec2(0.,t*.75+2.*z)).g;
float h=mix(.17,.46,y*y)*(1.+e*(.85-.3*y)),d=(r-.97)/h;
float x=.36+(v-.5)*1.15+(u-.5)*.75-d*.62+e*.12;
float a=ss(.0,.2,x),H=x*1.02+.1*(1.-d);vec3 K=mix(D*.7,D,ss(.02,.26,H));K=mix(K,C,ss(.2,.62,H));K=mix(K,mix(C,vec3(1.,.97,.86),.8),ss(.62,1.15,H)*mix(1.,.8,L));
float g=exp(-max(0.,r-.98)*mix(5.,3.2,e))*(.28+.2*e)*(1.-L*.45);return vec4(K,1.)*a*mix(.94,1.,L)+vec4(mix(D,C,.4),1.)*g*(1.-a);}`,
    water: `
vec4 f(){float a=A,fl=t*.085+ss(0.,1.,k),h=mod(a-Q0+ss(0.,.95,k)*1.15+.5,1.)-.5,su=e*exp(-h*h*26.);vec2 er=q/r;vec4 o=vec4(0.);
float j=n(vec2(a*4.+fl*4.,S*3.+t*.06)).r;
for(int i=0;i<3;i++){float F=float(i),m=n(vec2(a*2.+fl*2.,S+F*.31+t*.015)).r,v=n(vec2(a*(2.+F)+fl*(2.+F),S*2.+F*.23)).g;
float c=1.075+(.062-.012*F)*sin(6.28318*(a*(2.+mod(F,2.))+fl*2.)+F*2.1+S*6.)+.07*(m-.5)+su*(.05+.05*F);
float w=.085*ss(.2-F*.04,.85,v)*(1.15-F*.25)+su*(.045+(F<.5?1.05*pow(max(0.,j-.33),1.6)*step(c,r):0.));
float x=(r-c)/max(w,.012),al=ss(1.,.72,abs(x))*ss(.004,.026,w);if(al<=0.)continue;
vec2 g=n(vec2(a*4.+fl*5.,x*.05+S+F*.4)).rg-.5;float st=n(vec2(a*3.+fl*4.,x*.16+F*.27+S)).b;
vec3 N3=normalize(vec3(er*(x*.95+g.x*.9)+vec2(-er.y,er.x)*g.y*1.5,.75));
float sp=pow(max(0.,dot(N3,normalize(vec3(-.45,.6,.66)))),24.),s2=pow(max(0.,dot(N3,normalize(vec3(.6,-.55,.5)))),6.),fo=ss(.72,1.,st+su*.12+(m-.5)*.3)*ss(1.,.3,abs(x));
vec3 K=mix(D,C,clamp(.3+.55*N3.y+g.x*.9+.25*(1.-abs(x)),0.,1.));K+=s2*vec3(.1,.4,.4)*(1.-L*.4);K=mix(K,vec3(1.),clamp(sp*1.3+fo*.85,0.,1.));
al*=clamp(.42+.22*x*x+sp+s2*.4+fo*.6+L*.14+su*.15,0.,1.);o+=vec4(K,1.)*al*(1.-o.a);}
return o+vec4(mix(D,C,.6),1.)*exp(-abs(r-1.05)*8.)*.15*(1.-o.a)*(1.-L*.5);}`,
    wind: `
vec4 f(){float z=ss(0.,1.,k),s=A+log(r)*.42,I=0.;float w=(n(vec2(A*1.,t*.03+S)).r-.5)*.16;
for(int i=0;i<2;i++){float F=float(i);vec2 u=vec2(s*(1.+F)+t*(.05+.035*F)+z*(1.+F)+S,(r+w)*(1.5+F*.8)+F*.4+S);float v=n(u*vec2(1.,.55)).b;
float m=n(vec2(s*(2.-F)+t*.09+z*2.+F*.5,S+r*.35+F*.3)).g;I+=ss(.6-.12*e,.97,v)*ss(.42-.2*e,.74,m)*(1.-F*.3);}
float f1=ss(.97,1.08,r)*ss(1.32+.5*e,1.04+.16*e,r);float ph=mod(-(A-Q0)+0.,1.);
if(e>0.)for(int i=0;i<3;i++){float F=float(i);float x=mod(A-Q0-F*.36+z*1.2,1.);float c=1.08+F*.13+.16*x+.05*sin(x*9.+F);float wd=max(px,.032*(1.-x))*(.6+.4*F);
I+=e*1.1*exp(-pow((r-c)/wd,2.))*ss(0.,.03,x)*ss(.62,.05,x);}
I=I*f1*mix(M,M>0.?1.25:.6,e)+M*.1*exp(-abs(r-1.05)*12.);float a=1.-exp(-I*1.5);return vec4(mix(C,D,ss(.25,.9,a)),1.)*a;}`,
    frost: `
vec4 f(){float u=ss(-.25,.95,q.y/r),l=n(vec2(A*3.+S,.3)).r,m=n(vec2(A*8.-S,.7)).g;float h=.02+u*(.09+.13*l+.03*m)+e*.02,y=(r-.99)/h;
float a=ss(1.06,.86,y)*ss(.93,.99,r)*ss(.04,.075,h),gr=n(q*1.3+S).a-.5;vec3 K=mix(D,vec3(1.),ss(.1,1.05,y+gr*.3+(l-.5)*.7+(m-.5)*.4-q.x*.2)*mix(.92,1.,L));
float g=n(vec2(A*5.+S,r*.5)).b,i=n(vec2(A*11.-S,r*1.1+S)).b,I=ss(.62,1.1,g*.55+i*.6-(r-1.)*(4.5-e*1.6))*.8*ss(.93,1.,r),sw=0.;
if(e>0.){float s=A-log(r)*.35-ss(0.,1.,k);sw=e*ss(.5,.95,n(vec2(s*1.,r*.8+S)).b)*ss(1.75,1.1,r)*.6;}
float z=clamp(I+sw+.2*exp(-abs(r-1.02)*8.),0.,1.);return vec4(K,1.)*a+vec4(mix(C,vec3(1.),ss(.3,.9,z)*.95),1.)*z*(1.-a);}`,
    smoke: `
float Q(vec2 p){float z=ss(0.,1.,k);vec2 o=vec2(S,S*.7);vec2 w=n(p*.25+o+vec2(t*.01,-t*.03-z)).rg-.5;
return n(p*vec2(.3,.24)+w*(.2+.06*e)+o*2.-vec2(0.,t*.05+z)).r*.72+.28*n(p*.62+w*.45-o-vec2(0.,t*.08+z)).g;}
vec4 f(){float v=Q(q),l=Q(q+vec2(-.09,.13));float y=q.y*.5+.5,h=.27+.2*clamp(y,0.,1.)+e*.34;
float d=(r-1.)/h,x=.7+(v-.5)*1.2-d*.55+e*.12,a=ss(.0,1.05,x)*ss(.9,1.06,r);float li=clamp(.55+(v-l)*1.25+(v-.5)*.45+.2*(y-.5),0.,1.);
return vec4(mix(D,C,li),1.)*a*mix(.8,.95,e);}`,
    galaxy: `
vec4 f(){float z=ss(0.,1.,k),s=A+log(r)*.85-t*.012-z;vec2 w=n(vec2(s*2.,r*.4+S)).rg-.5;
float v=n(vec2(s*2.+w.x*.18,r*.55+w.y*.25+S)).r,u=n(vec2(s*4.-w.y*.2,r*.9-S)).g,ar=.5+.5*cos(12.566*s+w.x*2.);
float y=(r-1.)/(.62+.2*e),x=(v*.9+ar*.55-.28)*(1.2-y)*ss(1.05,.3,y);x-=ss(.55,.8,u)*.22;float a=1.-exp(-max(0.,x)*(2.+1.4*e));
vec3 K=mix(vec3(.16,.1,.62),vec3(.78,.22,.85),ss(.35,.7,v+w.y*.5));K=mix(K,vec3(.25,.62,1.),ss(.5,.85,u)*.7);K=mix(K,vec3(1.,.86,.93),ss(.62,1.15,x)*(1.-L*.5)+.35*exp(-abs(r-1.)*12.));K*=mix(1.,.86,L);
float gr=n(q*2.3+S).a;vec4 o=vec4(K,1.)*a*mix(.88,.95,L);
if(e>0.){float h=mod(A-Q0+ss(.05,.8,k)*.95,1.),c=1.12+.42*(1.-ss(0.,.8,k))+h*.32,wd=max(px,.034*(1.-h*1.7));float I=ss(.05,.12,k)*ss(1.,.72,k)*exp(-h*5.5)*ss(.5,.2,h)*ss(0.,.008,h);
float g=I*wd/(abs(r-c)+wd*.35);g=min(1.,g*.55);o=o*(1.-g)+vec4(mix(vec3(.6,.75,1.),vec3(1.),g),1.)*g;}return o;}`,
    plasma: `
vec4 f(){float w=max(.017,px*.85),y=r-1.,I=0.,z=k*.35;
for(int i=0;i<7;i++){float F=float(i),h=n1(F*.137+floor(S*10.)*.01),a=F/7.+.05*sin(t*(.4+h*.5)+F*2.4)+.02*sin(t*1.7+F);
float x=dA(a)*6.28318*r,B=(n(vec2(y*.22+F*.21+t*.03,F*.143+t*.08)).r-.5)*min(1.,y*3.)*.95+(n(vec2(y*.6-t*.12,F*.31+t*.05)).g-.5)*y*.55;
float l=(.3+.3*h)*(.75+.35*sin(t*(.7+h)+F*1.9))+e*.3;float g=w*(1.-.5*y/l)/(abs(x-B)+w*.45);I+=g*ss(l,l*.35,y)*(.85+.2*e);
if(e>0.){float sp=.06+.06*h,x2=dA(a+sp)/sp,c=(.14+.3*h)*ss(.02,.35,k)*pow(max(0.,1.-x2*x2),.7)+min(1.,2.*(1.-abs(x2)))*(.34*(n(vec2(A*3.+F*.3,F*.2+t*.3)).r-.5)+.14*(n(vec2(A*9.,F*.37-t*.4)).g-.5));I+=ss(1.,.9,abs(x2))*e*w*1.3/(abs(y-c)+w*.4);}}
float m=n(vec2(A*4.+S,y*.6-t*.09)).b;float G=exp(-abs(y-.01)*11.)*(.35+.7*m)+exp(-max(0.,y)*4.)*(.13+.3*e);
float c=ss(.95,2.3,I+G*.3),g=1.-exp(-I*.62-G*.95);vec3 K=mix(D,C,ss(.1,.75,g+.25*sin(A*6.283+t*.3)));K=mix(K,vec3(1.,.9,1.),c*mix(1.,.75,L));return vec4(K,1.)*max(g,c);}`,
    sun: `
vec4 f(){float y=r-1.,z=ss(0.,1.,k),a=n(vec2(A*3.+S+y*.1,y*.22-t*.035-z)).r,c=n(vec2(A*8.-S-y*.15,y*.3-t*.06-z)).g,gr=n(vec2(A*6.+t*.01,r*1.6-t*.03)).b;
float l=.1+.34*a*a+.1*c+.1*e,I=exp(-max(0.,y)/l)*(.5+.75*a+.45*c)*1.05;I+=exp(-abs(y-.01)*20.)*(.35+.6*gr);
if(e>0.){for(int i=0;i<2;i++){float F=float(i),g=ss(0.,.5,k)*(1.-F*.42);float x=dA(Q0+F*.4)*6.28318,ht=(.64-F*.18)*g+.02,wd=.52-F*.14;x+=(n(vec2(y*.4-t*.1,F*.4+S)).r-.5)*y*1.1;vec2 p=vec2(x/wd,y/ht);p.x*=1.+.35*p.y;float R=length(p),th=atan(p.y,p.x);
float st=n(vec2(th*.14-t*.1,R*.12+F*.3+S)).r,s3=n(vec2(th*.09-t*.16,R*.75+S+st*.12)).g;float q1=R-.82-(st-.5)*.4;
I+=step(0.,y+.03)*ss(1.,.62,k)*ss(0.,.12,k)*(exp(-q1*q1*(q1>0.?26.:12.))*(.25+2.1*s3*s3)+exp(-R*R*1.8)*.45);}}
float g=1.-exp(-I*1.25);vec3 K=mix(D,C,ss(.12,mix(.6,.85,L),g*mix(1.,.55+.75*c,L)));K=mix(K,vec3(1.,.96,.8),ss(.66,.96,g)*mix(1.,.7,L));return vec4(K,1.)*g*mix(1.,ss(0.,.4,g)*.35+.65,L);}`
  };
  // id -> shader, colours on dark (light side, deep side), colours on light, strength
  const c3 = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);
  const SH = { boltgold: ["bolt", "#ffc42e", "#d07a00", "#ffb300", "#c97400", .75], boltred: ["bolt", "#ff3242", "#a80020", "#ff4a5c", "#c00826", 1], boltblue: ["bolt", "#3f9dff", "#1238d8", "#4aa2ff", "#1440d8", 1],
    fire: ["fire", "#ffb224", "#f03c08", "#ff9a10", "#ea3606", 1], bluefire: ["fire", "#46c8ff", "#1a42f0", "#1fa8ff", "#1c3ee4", 1], water: ["water", "#4cc6ff", "#0a4fc4", "#3cb4f5", "#0b57c0", 1],
    wind: ["wind", "#9fdcd8", "#f4ffff", "#5fa6aa", "#3b7f8a", 1.1], leaves: ["wind", "#a8cfa0", "#d8f0d0", "#7fae78", "#5f9060", 0], petals: ["wind", "#ffc4dc", "#fff2f8", "#ee9abb", "#e07aa4", 0],
    snow: ["frost", "#8fc6f5", "#a9cdee", "#6fb0e8", "#8fc4f0", 1], smoke: ["smoke", "#d2d0de", "#4a4760", "#a19eb0", "#3c3a4c", 1], galaxy: ["galaxy", "#ffffff", "#ffffff", "#ffffff", "#ffffff", 1],
    plasma: ["plasma", "#f25cff", "#5a28f0", "#d838f0", "#5a22e0", 1], sunflare: ["sun", "#ffb52a", "#e84a08", "#ffa51c", "#ec5a08", 1] };
  // ---------- the one WebGL canvas ----------
  let gl, gc, sheet, sx, tex, progs = {}, bad = false, q = 1, built = 0;
  const noise = () => {
    const Z = 256, d = new Uint8Array(Z * Z * 4); let sd = 7;
    const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let ch = 0; ch < 3; ch++) {
      const f = new Float32Array(Z * Z); let am = 1, lo = 9, hi = -9;
      for (let P = ch > 1 ? 6 : 4; P < 90; P *= 2, am *= ch > 1 ? .55 : .5) {
        const g = Float32Array.from({ length: P * P }, rnd);
        for (let y = 0, i = 0; y < Z; y++) { const v = y * P / Z, y0 = v | 0, a = v - y0, sy = a * a * a * (a * (a * 6 - 15) + 10), r0 = y0 * P, r1 = (y0 + 1) % P * P;
          for (let x = 0; x < Z; x++, i++) { const u = x * P / Z, x0 = u | 0, c = u - x0, sx = c * c * c * (c * (c * 6 - 15) + 10), x1 = (x0 + 1) % P, A = g[r0 + x0], B = g[r1 + x0], m = A + (g[r0 + x1] - A) * sx, n = B + (g[r1 + x1] - B) * sx, w = m + (n - m) * sy; f[i] += am * (ch > 1 ? 1 - Math.abs(2 * w - 1) : w); } }
      }
      for (const v of f) { lo = min(lo, v); hi = max(hi, v); }
      f.forEach((v, i) => d[i * 4 + ch] = 255 * min(1, max(0, ((v - lo) / (hi - lo) - .1) * 1.25)));
    }
    for (let i = 3; i < d.length; i += 4) d[i] = rnd() * 256;
    return d;
  };
  const initGL = () => {
    if (gl || bad) return gl;
    gc = document.createElement("canvas"); gc.width = gc.height = 16;
    gl = gc.getContext("webgl", { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: "low-power" });
    if (!gl) { bad = true; return null; }
    gc.addEventListener("webglcontextlost", () => { gl = null; progs = {}; });
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, noise());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    const v = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * PI2; v.push(cos(a) * .84, sin(a) * .84, cos(a) * 1.9, sin(a) * 1.9); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    return gl;
  };
  const prog = (name, M) => {
    const key = name + M; if (own(progs, key)) return progs[key];
    if (built++ && !still) return null; // at most one new shader a frame
    const p = gl.createProgram(), sh = (ty, s) => { const x = gl.createShader(ty); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); return x; };
    sh(gl.VERTEX_SHADER, "attribute vec2 a;varying vec2 q;void main(){q=a;gl_Position=vec4(a/1.9,0.,1.);}");
    const f = sh(gl.FRAGMENT_SHADER, HEAD + `const float M=${M.toFixed(2)};` + FX[name] + TAIL);
    gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn("aura", name, gl.getShaderInfoLog(f)); return progs[key] = 0; }
    p.u = {}; for (const u of "TUCD") p.u[u] = gl.getUniformLocation(p, u);
    return progs[key] = p;
  };
  // ---------- sprites ----------
  const sprites = {};
  const LEAF = [["#9fd35a", "#2f7a2a"], ["#6cba4c", "#1e6130"], ["#d9c04a", "#8a7a1c"], ["#f0a03c", "#b4501a"]];
  const DRAW = {
    glow(g, c) { const x = g.createRadialGradient(0, 0, 0, 0, 0, 1); x.addColorStop(0, "#fff"); x.addColorStop(.16, c); x.addColorStop(.42, c + "55"); x.addColorStop(1, c + "00"); g.fillStyle = x; g.fillRect(-1, -1, 2, 2); },
    star(g, c) { DRAW.glow(g, c); g.fillStyle = "#fff"; for (let i = 0; i < 8; i++) { const l = i % 2 ? .4 : .96; g.beginPath(); g.moveTo(0, -.07); g.quadraticCurveTo(l * .2, -.02, l, 0); g.quadraticCurveTo(l * .2, .02, 0, .07); g.fill(); g.rotate(Math.PI / 4); } },
    leaf(g, c, L) {
      const [a, z] = LEAF[+c], side = s => { g.beginPath(); g.moveTo(-.86, 0); for (let i = 0; i <= 18; i++) { const u = i / 18, w = .44 * Math.pow(sin(Math.PI * Math.pow(u, .8)), .85) * (1 - .1 * (i % 3) / 2); g.lineTo(-.86 + 1.78 * u, s * w); } g.closePath(); g.fill(); };
      g.lineCap = "round"; const h = g.createLinearGradient(-.8, 0, .9, 0); h.addColorStop(0, z); h.addColorStop(.6, a); h.addColorStop(1, a);
      g.fillStyle = h; side(-1); side(1); g.fillStyle = "rgba(0,30,0,.24)"; side(1); g.strokeStyle = "rgba(255,255,220,.5)"; g.lineWidth = .045; g.beginPath(); g.moveTo(-.98, .04); g.quadraticCurveTo(-.3, -.03, .82, 0); g.stroke();
      g.lineWidth = .025; g.globalAlpha = .7; g.beginPath(); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const x = -.6 + i * .26; g.moveTo(x, 0); g.quadraticCurveTo(x + .1, s * .12, x + .24, s * (.3 - Math.abs(i - 1.5) * .05)); } g.stroke();
    },
    petal(g, c, L) {
      const h = g.createLinearGradient(-.8, 0, .85, 0); h.addColorStop(0, L ? "#e0457f" : "#f0609a"); h.addColorStop(.35, L ? "#f78bb2" : "#ffa3c6"); h.addColorStop(1, L ? "#ffc3d9" : "#ffe6f0");
      g.fillStyle = h; g.beginPath(); g.moveTo(-.85, 0); g.bezierCurveTo(-.5, -.5, .35, -.85, .88, -.3); g.quadraticCurveTo(.8, -.08, .62, 0); g.quadraticCurveTo(.82, .1, .86, .34); g.bezierCurveTo(.3, .8, -.5, .46, -.85, 0); g.fill();
      g.strokeStyle = "rgba(214,60,120,.28)"; g.lineWidth = .035; g.beginPath(); for (const s of [-.34, 0, .34]) { g.moveTo(-.7, 0); g.quadraticCurveTo(-.1, s * .9, .5, s * 1.1); } g.stroke();
    },
    bloom(g, c, L) {
      for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * PI2 / 5 - .3); g.translate(.48, 0); g.scale(.5, .56); DRAW.petal(g, c, L); g.restore(); }
      g.strokeStyle = "#c8306c"; g.fillStyle = "#ffd76a"; g.lineWidth = .03; for (let i = 0; i < 9; i++) { const a = i * .7, l = .2 + .09 * (i % 2); g.beginPath(); g.moveTo(0, 0); g.lineTo(cos(a) * l, sin(a) * l); g.stroke(); g.beginPath(); g.arc(cos(a) * l, sin(a) * l, .045, 0, 7); g.fill(); }
    },
    bubble(g, c, L) {
      const x = g.createRadialGradient(0, 0, .35, 0, 0, .94), r = L ? "30,120,190" : "190,240,255"; x.addColorStop(0, `rgba(${r},.06)`); x.addColorStop(.72, `rgba(${r},.24)`); x.addColorStop(.92, `rgba(${r},.85)`); x.addColorStop(1, `rgba(${r},.05)`);
      g.fillStyle = x; g.beginPath(); g.arc(0, 0, .94, 0, 7); g.fill(); g.lineCap = "round"; g.lineWidth = .14; const a = L ? .8 : .9;
      [[`rgba(255,120,210,${a})`, .2, 1.1], [`rgba(120,150,255,${a})`, 1.2, 2], [`rgba(90,240,210,${a})`, 3.3, 4.1], [`rgba(255,225,120,${a * .8})`, 5, 5.8]].forEach(([s, p, z]) => { g.strokeStyle = s; g.beginPath(); g.arc(0, 0, .82, p, z); g.stroke(); });
      g.strokeStyle = g.fillStyle = "#fff"; g.lineWidth = .13; g.beginPath(); g.arc(0, 0, .62, 3.7, 4.5); g.stroke(); g.beginPath(); g.arc(.36, .42, .07, 0, 7); g.fill();
    },
    drop(g, c, L) {
      const x = g.createRadialGradient(-.15, -.2, .05, 0, 0, .8); x.addColorStop(0, L ? "#8fd6ff" : "#d8f4ff"); x.addColorStop(.5, "#46b6f5"); x.addColorStop(1, L ? "#0b57c0" : "#1a70dc"); g.fillStyle = x;
      g.beginPath(); g.moveTo(-.95, 0); g.bezierCurveTo(-.3, -.12, -.05, -.52, .38, -.52); g.arc(.38, 0, .52, -1.57, 1.57); g.bezierCurveTo(-.05, .52, -.3, .12, -.95, 0); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.ellipse(.46, -.2, .17, .1, .4, 0, 7); g.fill();
    },
    flake(g, c, L) {
      g.strokeStyle = L ? "#4f9ee0" : "#f2faff"; g.lineCap = "round"; for (let i = 0; i < 6; i++) { g.lineWidth = .09; g.beginPath(); g.moveTo(0, 0); g.lineTo(.9, 0); g.stroke(); g.lineWidth = .065; g.beginPath(); for (const [p, l] of [[.36, .24], [.6, .25]]) for (const s of [-1, 1]) { g.moveTo(p, 0); g.lineTo(p + l * .6, s * l); } g.stroke(); g.rotate(PI2 / 6); }
    }
  };
  const sprite = (kind, c, L, sz) => {
    sz = sz > 72 ? 144 : sz > 36 ? 72 : sz > 16 ? 36 : 16; const key = kind + c + L + sz; if (sprites[key]) return sprites[key];
    const x = document.createElement("canvas"); x.width = x.height = sz; const g = x.getContext("2d"); g.translate(sz / 2, sz / 2); g.scale(sz / 2, sz / 2); DRAW[kind](g, c, L); return sprites[key] = x;
  };
  let X, u0, mid, Lt, fade; // current 2D target
  const put = (kind, c, x, y, s, rot, sx, al) => { // s = half size in icon radii
    al *= fade; if (al < .02 || s <= 0) return; const p = s * u0, R = cos(rot || 0) * p, I = sin(rot || 0) * p, w = sx == null ? 1 : sx;
    X.globalAlpha = min(1, al); X.setTransform(R, I, -I * w, R * w, mid + x * u0, mid + y * u0); X.drawImage(sprite(kind, c || "", Lt, p * 2), -1, -1, 2, 2);
  };
  const h1 = (i, s) => { const x = sin(i * 127.1 + s * 311.7) * 43758.547; return x - Math.floor(x); }, st = (a, z, x) => (x = min(1, max(0, (x - a) / (z - a))), x * x * (3 - 2 * x)), fr = x => x - Math.floor(x);
  // embers, stars and other small bodies; everything is a pure function of time, so a rebuilt icon carries on where it was
  const sparks = (t, k, e, s, sm, c, up, n, bn) => {
    for (let i = 0; i < n + (k ? bn : 0); i++) {
      const B = i >= n, z = t / (1.6 + 1.4 * h1(i, s)) + h1(i, s + 1), cy = Math.floor(z), f = B ? (k - .3 * h1(i, s)) / .7 : z - cy, h = h1(i + cy * 7, s + 2); if (f <= 0 || f >= 1) continue;
      const a = h * PI2, d = 1 + f * (B ? .75 : .4) * (.5 + .7 * h1(i, s + 3)); put("glow", c, cos(a) * d + sin(f * 7 + h * 9) * .05, sin(a) * d * (1 - up * .3) - up * f * .42 + .1 * up, (.035 + .035 * h1(i, s + 4)) * (sm ? 1.5 : 1) * (1 - f * .5), 0, 1, st(0, .15, f) * (1 - f) * (B ? 1.4 : .9));
    }
  };
  const drift = (t, k, s, sm, n, cloud) => {
    const lv = cloud === 0; for (let i = 0; i < n; i++) {
      const a0 = i / n * PI2 + h1(i, s) * .5, g = st(0, 1, (k * 1.25 - h1(i, s + 5) * .25)), lift = sin(g * Math.PI), a = a0 + (lv ? .05 * sin(t * .9 + i) : t * .1) + g * PI2, z = h1(i, s + 2);
      const d = 1.07 + .07 * sin(t * .7 + i * 2.1) + (lv ? .04 : .12) * z + lift * (.16 + .34 * h1(i, s + 3)), sz = (lv ? .2 : .13) + (lv ? .09 : .06) * z + (sm ? .05 : 0);
      const ro = a + 1.57 + (lv ? (i % 2 ? .55 : -.45) : z * 6 + t * .3) + .16 * sin(t * 1.3 + i * 1.7) + lift * (2 + 4 * z), fl = lift > .02 ? .55 + .45 * cos(g * 14 * (.6 + z)) : lv ? 1 : .72 + .28 * sin(t * 1.1 + i * 2);
      put(lv ? "leaf" : "petal", lv ? "" + [0, 1, 0, 1, 2, 0, 1, 3][i % 8] : "", cos(a) * d, sin(a) * d, sz, ro, fl, 1);
    }
    if (k) for (let i = 0; i < (sm ? 5 : 11); i++) { const f = (k - .25 * h1(i, s + 7)) / .75; if (f <= 0 || f >= 1) continue; const a = h1(i, s + 8) * PI2 + st(0, 1, f) * 4.6, d = 1.05 + .55 * f * (.4 + h1(i, s + 9) * .6); put(lv ? "leaf" : "petal", lv ? "" + i % 4 : "", cos(a) * d, sin(a) * d, (lv ? .13 : .1) * (sm ? 1.3 : 1), a * 2 + f * 9, .4 + .6 * Math.abs(cos(f * 9 + i)), sin(f * Math.PI) * 1.3); }
  };
  const BODY = {
    fire: (t, k, e, s, sm) => sparks(t, k, e, s, sm, "#ff9a2a", 1, sm ? 3 : 7, 14), bluefire: (t, k, e, s, sm) => sparks(t, k, e, s, sm, "#58b8ff", 1, sm ? 3 : 7, 14),
    boltgold: (t, k, e, s, sm) => k && sparks(t, k, e, s, sm, "#ffc42e", 0, 0, 7), boltred: (t, k, e, s, sm) => sparks(t, k, e, s, sm, "#ff3a48", 0, 2, 13), boltblue: (t, k, e, s, sm) => sparks(t, k, e, s, sm, "#4aa0ff", 0, 2, 13),
    sunflare: (t, k, e, s, sm) => sparks(t, k, e, s, sm, "#ffb52a", 0, 2, 12), plasma: (t, k, e, s, sm) => k && sparks(t, k, e, s, sm, "#f07cff", 0, 0, 10),
    leaves: (t, k, e, s, sm) => drift(t, k, s, sm, sm ? 13 : 24, 0),
    petals: (t, k, e, s, sm) => { drift(t, k, s, sm, sm ? 8 : 13, 1); for (let i = 0; i < 4; i++) { const a = 2.35 + [0, .42, -.38, 3.3][i], z = [.27, .2, .18, .22][i]; put("bloom", "", cos(a) * 1.07, sin(a) * 1.07, z * (1 + .06 * sin(t * .8 + i) + e * .14) * (sm ? 1.15 : 1), i + .12 * sin(t * .6 + i * 2) + st(0, 1, k) * PI2 / 5 * 2, 1, 1); } },
    water: (t, k, e, s, sm, b) => { for (let i = 0; i < (sm ? 3 : 6); i++) { const z = t / (1.5 + h1(i, s)) + h1(i, s + 5), f = fr(z), a = -(h1(i, s + Math.floor(z) * .7) + t * .085) * PI2, d = 1.1 + .3 * f; put("drop", "", cos(a) * d, sin(a) * d + .25 * f * f, (.035 + .03 * h1(i, s + 3)) * (sm ? 1.4 : 1), a - 1.2, .9, st(0, .15, f) * st(1, .6, f)); } if (!k) return; for (let i = 0; i < (sm ? 8 : 18); i++) { const f = (k - .12 - .4 * i / 18) / .5; if (f <= 0 || f >= 1) continue; const a = -(b - 1.15 * st(0, .95, .12 + .4 * i / 18 + .05)) * PI2 + (h1(i, s) - .5) * .5, v = .3 + .5 * h1(i, s + 1), an = a - .7 - .5 * h1(i, s + 2), x = cos(a) * 1.18 + cos(an) * v * f, y = sin(a) * 1.18 + sin(an) * v * f + .5 * f * f, z = (.05 + .055 * h1(i, s + 3)) * (sm ? 1.4 : 1); put("drop", "", x, y, z, Math.atan2(sin(an) * v + f, cos(an) * v), .9, st(0, .1, f) * (1 - st(.7, 1, f))); } },
    wind: (t, k, e, s, sm) => { for (let i = 0; i < 6; i++) { const a = h1(i, s) * PI2 + t * (.25 + .2 * h1(i, s + 1)) + st(0, 1, k) * PI2, d = 1.12 + .16 * h1(i, s + 2) + .05 * sin(t + i) + e * .15; put("glow", Lt ? "#4f9aa0" : "#d8fffb", cos(a) * d, sin(a) * d, sm ? .05 : .034, 0, 1, .4 + .5 * e); } },
    bubbles: (t, k, e, s, sm) => {
      const one = (f, i, z, B) => { const sd = i % 2 ? 1 : -1, y = 1 - st(0, 1, f) * 2, x = Math.sqrt(max(0, 1 - y * y)), h = h1(i, z), d = 1.06 + .13 * h + (f > .8 ? (f - .8) * 1.2 : 0) + (B ? .25 * f : 0), R = (.065 + .15 * Math.pow(h1(i, z + 1), 1.6)) * (sm ? 1.35 : 1) * (B ? 1.15 : 1), X1 = sd * (x * d + .04 * sin(f * 20 + i)), Y = y * d, p = .82 + .15 * h;
        if (f < p) put("bubble", "", X1, Y, R * st(0, .12, f) * (1 + .04 * sin(t * 5 + i)), .3 * sin(t + i), 1, 1);
        else { const g = (f - p) / (B ? .1 : .05); if (g < 1) for (let j = 0; j < 7; j++) { const a = j * .9 + i, l = R * (1 + g * .9); put("glow", Lt ? "#2f8fd0" : "#d0f4ff", X1 + cos(a) * l, Y + sin(a) * l, R * .24 * (1 - g * .6), 0, 1, 1 - g); } } };
      for (let i = 0; i < (sm ? 8 : 15); i++) { const z = t / (7 + 5 * h1(i, s)) + h1(i, s + 4) + i / 15; one(fr(z), i, s + Math.floor(z) * .37, 0); }
      if (k) for (let i = 0; i < (sm ? 9 : 20); i++) { const f = (k - .3 * h1(i, s + 6)) / .7; if (f > 0 && f < 1) one(f * (.85 + .15 * h1(i, 3)) + .02, i, s + 9.1, 1); }
    },
    snow: (t, k, e, s, sm, b) => {
      const g = st(0, 1, k) * PI2; for (let i = 0; i < (sm ? 9 : 20) + (k ? 14 : 0); i++) { const B = i >= (sm ? 9 : 20), z = t / (5 + 4 * h1(i, s)) + h1(i, s + 1), f = fr(z), c = Math.floor(z) * .7, x = (h1(i, s + c + 2) - .5) * 3 + .1 * sin(t * .9 + i * 2), y = -1.5 + 3 * f, C = cos(g * (.6 + .4 * (i % 2 ? 1 : 0))), d = Math.hypot(x, y), a = Math.atan2(y, x) + g, D = d + (1.25 - d) * e * .7;
        const big = i % 4 === 0 && !sm; put(big ? "flake" : "glow", big ? "" : Lt ? "#5fa8e8" : "#e6f5ff", cos(a) * D, sin(a) * D, (big ? .085 : .034 + .03 * h1(i, s + 3)) * (sm ? 1.6 : 1), t * .5 + i + g, 1, B ? e : .95 * st(0, .12, f) * st(1, .85, f)); }
      if (k) { const a = -b * PI2, v = st(.2, .5, k) * st(1, .65, k); put("flake", "", cos(a) * 1.22, sin(a) * 1.22, .3 * (.6 + .4 * v), k * 1.2, 1, v); put("star", Lt ? "#4aa4f0" : "#bfe6ff", cos(a) * 1.22, sin(a) * 1.22, .5 * v, .2 + k * .6, 1, v); }
    },
    galaxy: (t, k, e, s, sm) => { for (let i = 0; i < (sm ? 8 : 22); i++) { const a = h1(i, s) * PI2 - t * .075 - st(0, 1, k) * PI2, d = 1.04 + .58 * Math.pow(h1(i, s + 1), 1.4), w = .55 + .45 * sin(t * (1 + 2 * h1(i, s + 2)) + i * 2); put(i % 4 ? "glow" : "star", ["#bcd0ff", "#ffd9f4", "#9fdcff"][i % 3], cos(a) * d, sin(a) * d, (i % 4 ? .035 : .11) * (sm ? 1.5 : 1) * (.8 + .5 * e), 0, 1, w * (.8 + .5 * e)); } }
  };
  const masks = {}, mask = w => { if (masks[w]) return masks[w]; const c = document.createElement("canvas"); c.width = c.height = w; const g = c.getContext("2d"), x = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); [[0, 0], [.84, 0], [.94, .8], [1.02, 1], [1.5, 1], [1.68, .55], [1.86, 0]].forEach(([p, a]) => x.addColorStop(p / W, `rgba(0,0,0,${a})`)); g.fillStyle = x; g.fillRect(0, 0, w, w); return masks[w] = c; };
  // ---------- icons on the page ----------
  const live = new Set(), pool = {}, DUR = 1550, now = () => performance.now(); let io, ro, raf = 0, last = 0, lastBurst = 0, slow = 0, gap = 31, still = false;
  const size = s => { const d = min(window.devicePixelRatio || 1, 2), w = s.c.offsetWidth, z = min(480, Math.ceil(w * d / 8) * 8); s.css = w; if (z && s.c.width !== z) { s.c.width = s.c.height = z; return true; } };
  const paint = (list, T) => {
    if (!list.length) return; const Lg = document.documentElement.dataset.theme === "light" ? 1 : 0, todo = []; built = 0;
    for (const s of list) {
      s.t = still ? s.sd * 9 : T / 1000 + s.sd * 50; let k = 0;
      if (!still) { if (s.on != null && T - s.on >= DUR) { s.on = null; s.next = T + 5000 - DUR + Math.random() * 6000; } if (s.on == null && T > s.next && T - lastBurst > 260) { s.on = lastBurst = T; s.b = Math.random(); } if (s.on != null) k = max(.001, (T - s.on) / DUR); }
      s.k = k; s.e = st(0, .14, k) * st(1, .52, k); s.sm = s.css < 80; const d = own(SH, s.id) && !(SH[s.id][5] === 0 && !k) ? SH[s.id] : 0; s.r = 0;
      if (d && initGL() && !gl.isContextLost()) { s.p = prog(d[0], d[5]); if (s.p) todo.push(s); }
      if (s.p !== null || bad) s.born = s.born || T; s.fade = still ? 1 : s.born ? st(-80, 420, T - s.born) : 0;
    }
    let i = 0; while (i < todo.length || i === 0) {
      let x = 0, y = 0, h = 0, w = 0, j = i; const max1 = 1536; // pack tiles into rows
      for (; j < todo.length; j++) { const s = todo[j], z = Math.ceil(s.c.width * q / 2) * 2; if (x + z > max1) { x = 0; y += h; h = 0; } if (y + z > max1 && j > i) break; s.r = [x, y, z]; x += z; h = max(h, z); w = max(w, x); }
      if (j > i) {
        h += y; w = Math.ceil(w / 128) * 128; h = Math.ceil(h / 128) * 128; if (gc.width < w || gc.height < h) { gc.width = max(gc.width, w); gc.height = max(gc.height, h); }
        gl.viewport(0, 0, gc.width, gc.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); let cur;
        for (let m = i; m < j; m++) { const s = todo[m], [a, c, z] = s.r, p = s.p, d = SH[s.id]; if (cur !== p) gl.useProgram(cur = p); gl.viewport(a, c, z, z);
          gl.uniform4f(p.u.T, s.t, s.sd, 2 * W / z, Lg); gl.uniform4f(p.u.U, s.k, s.e, s.b, s.fade); if (p.u.C) gl.uniform3fv(p.u.C, c3(d[1 + Lg * 2])); if (p.u.D) gl.uniform3fv(p.u.D, c3(d[2 + Lg * 2])); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 82); }
        if (!sheet) { sheet = document.createElement("canvas"); sx = sheet.getContext("2d"); } // one copy out of WebGL, then cheap 2D blits
        if (sheet.width !== gc.width || sheet.height !== gc.height) { sheet.width = gc.width; sheet.height = gc.height; } sx.globalCompositeOperation = "copy"; sx.drawImage(gc, 0, 0);
      }
      for (const s of i ? todo.slice(i, j) : list.filter(s => todo.indexOf(s) < j)) {
        const w1 = s.c.width; X = s.x; X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; X.clearRect(0, 0, w1, w1);
        if (s.r) X.drawImage(sheet, s.r[0], gc.height - s.r[1] - s.r[2], s.r[2], s.r[2], 0, 0, w1, w1);
        Lt = Lg; mid = w1 / 2; u0 = mid / W; fade = s.fade; const f = BODY[s.id];
        if (bad && own(SH, s.id) && SH[s.id][5]) for (let n = 0; n < 26; n++) { const a = n / 26 * PI2 + s.t * .1, v = sin(a * 3 + s.t) * sin(a * 5 - s.t * 1.3); put("glow", SH[s.id][1 + Lg * 2], cos(a) * (1.08 + .06 * v), sin(a) * (1.08 + .06 * v), .2 + .08 * v + .14 * s.e, 0, 1, .4 + .2 * v + .3 * s.e); }
        if (f) { f(s.t, s.k, s.e, s.sd, s.sm, s.b); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "destination-in"; X.drawImage(mask(w1), 0, 0); }
      }
      if (j >= todo.length) break; i = j;
    }
  };
  const shown = () => { const l = []; for (const s of live) if (s.vis && s.c.width > 1 && s.css) l.push(s); return l; };
  const tick = ts => {
    raf = 0; const l = document.hidden || still ? [] : shown(); if (!l.length) { last = 0; return; }
    raf = requestAnimationFrame(tick); const d = ts - last; if (d < gap) return;
    if (last && d < 400) { slow = max(0, slow + (d > 46 ? 1 : -1)); if (slow > 24 && gap < 60) { if (q > .7) q -= .2; else gap = 62; slow = 0; } } // a struggling phone gets softer tiles, then fewer frames
    last = ts; paint(l, now());
  };
  const wake = () => { if (still) paint(shown(), 0); else if (!raf && !document.hidden) raf = requestAnimationFrame(tick); };
  const add = c => {
    const id = c.dataset.aura; if (!own(all, id)) return; const w = c.offsetWidth, P = pool[id] || [], i = P.findIndex(s => Math.abs(s.css - w) < 2), T = now();
    const s = i >= 0 ? P.splice(i, 1)[0] : { id, sd: Math.random(), b: 0, on: null, next: T + 1200 + Math.random() * 8000 };
    s.c = c; s.x = c.getContext("2d"); c._au = s; live.add(s); size(s); const r = c.getBoundingClientRect(); s.vis = w > 0 && r.bottom > -40 && r.top < innerHeight + 40; io.observe(c); ro.observe(c); return s;
  };
  const drop = s => { live.delete(s); io.unobserve(s.c); ro.unobserve(s.c); s.c._au = null; s.c = s.x = null; const P = pool[s.id] = pool[s.id] || []; P.push(s); if (P.length > 40) P.shift(); };
  let els; const scan = () => {
    for (const s of live) if (!s.c.isConnected || s.c.dataset.aura !== s.id) drop(s);
    const n = []; for (const c of els) if (!c._au) { const s = add(c); if (s) n.push(s); }
    if (n.length) { const v = n.filter(s => s.vis && s.c.width > 1); paint(v, still ? 0 : now()); wake(); } // painted before the browser shows it: no blink on a re-render
  };
  const start = () => {
    document.head.insertAdjacentHTML("beforeend", "<style>.av:has(>canvas.aura){overflow:visible}canvas.aura{position:absolute;left:50%;top:50%;width:190%;height:190%;max-width:none;transform:translate(-50%,-50%);pointer-events:none;border-radius:0;display:block}.aura-i{position:relative;display:block;width:100%;aspect-ratio:1}.aura-i>canvas.aura{width:100%;height:100%}</style>");
    els = document.getElementsByClassName("aura"); const mq = matchMedia("(prefers-reduced-motion: reduce)"); still = mq.matches; mq.addEventListener && mq.addEventListener("change", () => { still = mq.matches; wake(); });
    io = new IntersectionObserver(l => { for (const x of l) if (x.target._au) x.target._au.vis = x.isIntersecting; wake(); }, { rootMargin: "40px" });
    ro = new ResizeObserver(l => { let z = []; for (const x of l) { const s = x.target._au; if (s && size(s) && s.vis) z.push(s); } paint(z, still ? 0 : now()); });
    new MutationObserver(m => { if (els.length || live.size) scan(); if (still && m.some(x => x.attributeName === "data-theme")) wake(); }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-aura", "data-theme"] });
    document.addEventListener("visibilitychange", wake); scan();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  const html = id => own(all, id) ? `<canvas class="aura" data-aura="${id}" aria-hidden="true"></canvas>` : "";
  return { all, html, icon: id => own(all, id) ? `<span class="aura-i" aria-hidden="true">${html(id)}</span>` : "",
    burst(el) { const c = el && (el.matches("canvas.aura") ? el : el.querySelector("canvas.aura")); if (!c) return; if (!c._au && els) scan(); const s = c._au; if (s && !still) { s.on = lastBurst = now(); s.b = Math.random(); wake(); } } };
})();
