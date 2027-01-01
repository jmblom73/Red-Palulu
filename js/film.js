/* Film: nabewerking voor de Ultra-stand. Het beeld wordt eerst met veel licht-bereik getekend en daarna als een filmcamera afgewerkt:
   contactschaduw, scherptediepte, bewegingsonscherpte, gloed en kleur. Honden hebben alpha 0 en blijven daardoor altijd scherp. */
class Film {
  constructor(R) {
    this.R = R; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new THREE.Scene(); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sc.add(this.q); this.vorig = new THREE.Matrix4(); this.nu = new THREE.Matrix4(); this.inv = new THREE.Matrix4(); this.pos = new THREE.Vector3(1e9, 0, 0); this.maat = new THREE.Vector2(); this.focus = 5; this.zacht = 1; this.t = 0;
    const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', M = (fs, un, extra = {}) => { const uniforms = {}; for (const k in un) uniforms[k] = { value: un[k] }; return new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 u;\n' + fs, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...extra }); };
    const DIEP = 'uniform sampler2D tD;uniform float n,f;float zl(vec2 p){float d=texture2D(tD,p).r;return n*f/(f-d*(f-n));}\n';
    this.mAO = M(DIEP + `uniform vec2 px;uniform mat4 pi;uniform float sch;
      vec3 vp(vec2 p){float d=texture2D(tD,p).r;vec4 q=pi*vec4(vec3(p,d)*2.-1.,1.);return q.xyz/q.w;}
      float rn(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
      void main(){vec3 p=vp(u);float z=-p.z;if(z>140.){gl_FragColor=vec4(1.);return;}
        vec3 r=vp(u+vec2(px.x,0.))-p,l=p-vp(u-vec2(px.x,0.)),t=vp(u+vec2(0.,px.y))-p,b=p-vp(u-vec2(0.,px.y));vec3 dx=abs(r.z)<abs(l.z)?r:l,dy=abs(t.z)<abs(b.z)?t:b;vec3 nr=normalize(cross(dx,dy));
        float R=mix(.16,.7,smoothstep(3.,30.,z)),rs=min(R*sch/z,.12),a0=rn(gl_FragCoord.xy)*6.2832,o=0.;
        for(int i=0;i<20;i++){float k=(float(i)+.5)/20.,a=a0+float(i)*2.39996;vec2 q=u+vec2(cos(a)*px.x/px.y,sin(a))*rs*sqrt(k);vec3 v=vp(q)-p;float L=length(v);o+=max(0.,dot(nr,v)/(L+.0001)-.12)*smoothstep(R*1.6,R*.3,L);}
        o=1.-clamp(o/20.*2.3,0.,.82);gl_FragColor=vec4(vec3(mix(o,1.,smoothstep(70.,140.,z))),1.);}`, { tD: null, n: 1, f: 1, px: new THREE.Vector2(), pi: new THREE.Matrix4(), sch: 1 });
    this.mVaag = M(DIEP + `uniform sampler2D t;uniform vec2 r;void main(){float z=zl(u),s=0.,w=0.;for(int i=-4;i<=4;i++){vec2 q=u+r*float(i);float k=exp(-float(i*i)*.1)*exp(-abs(zl(q)-z)*9./(1.+z*.12));s+=texture2D(t,q).r*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}`, { t: null, tD: null, n: 1, f: 1, r: new THREE.Vector2() });
    // scherptediepte in stappen. mMeng: beeld maal contactschaduw, met in alpha hoe onscherp dit punt is (min = voor het scherpe vlak, plus = erachter, hond = 0). mTop en mBuur: per tegel de grootste onscherpte in de buurt.
    // Zo stopt mDof vanzelf bij de verste stap die nog iets kan bijdragen: hetzelfde beeld, met veel minder werk waar het beeld scherp is
    this.mMeng = M(DIEP + `uniform sampler2D t,tA;uniform float fo,ap,mx;void main(){vec4 c=texture2D(t,u);float z=zl(u),q=(z-fo)/z*ap;gl_FragColor=vec4(clamp(c.rgb,0.,60.)*texture2D(tA,u).r,c.a<.5?0.:sign(q)*clamp(abs(q)-1.2,0.,mx));}`, { t: null, tA: null, tD: null, n: 1, f: 1, fo: 5, ap: 1, mx: 12 });
    this.mTop = M(`uniform sampler2D t;uniform int st;uniform float al;void main(){ivec2 o=ivec2(gl_FragCoord.xy)*st,g=textureSize(t,0)-1;float m=0.;for(int y=0;y<12;y++){if(y>=st)break;for(int x=0;x<12;x++){if(x>=st)break;vec4 e=texelFetch(t,min(o+ivec2(x,y),g),0);m=max(m,abs(al>.5?e.a:e.r));}}gl_FragColor=vec4(m);}`, { t: null, st: 4, al: 1 });
    this.mBuur = M(`uniform sampler2D t;void main(){ivec2 o=ivec2(gl_FragCoord.xy),g=textureSize(t,0)-1;float m=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++)m=max(m,texelFetch(t,clamp(o+ivec2(x,y),ivec2(0),g),0).r);gl_FragColor=vec4(m);}`, { t: null });
    this.mDof = M(DIEP + `uniform sampler2D t,t0,tT;uniform vec2 px;uniform float fo,ap,mx,tg;
      void main(){vec4 c=texture2D(t,u);float ma=texture2D(t0,u).a,tm=texelFetch(tT,ivec2(gl_FragCoord.xy/tg),0).r;if(tm<=0.){gl_FragColor=vec4(c.rgb,ma);return;}float z=zl(u),k=abs(c.a),q0=(z-fo)/z*ap,s0=sign(q0)*clamp(abs(q0)-1.2,0.,mx);vec3 s=c.rgb;float w=1.;float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;
        for(int i=0;i<48;i++){float q=sqrt((float(i)+.5)/48.)*mx;if(q>tm+1.2)break;float a=g+float(i)*2.39996;vec4 e=texture2D(t,u+vec2(cos(a),sin(a))*q*px);float ke=abs(e.a),kk=e.a>s0?min(ke,k*2.):ke,m=smoothstep(q-1.2,q+1.2,kk);vec3 ec=min(e.rgb,vec3(6.));float hl=1.+dot(ec,vec3(.33))*.35;s+=ec*m*hl;w+=m*hl;}
        gl_FragColor=vec4(s/w,ma);}`, { t: null, t0: null, tT: null, tD: null, n: 1, f: 1, px: new THREE.Vector2(), fo: 5, ap: 1, mx: 12, tg: 16 });
    this.mBew = M(DIEP + `uniform sampler2D t;uniform mat4 iv,vv;uniform float st;uniform vec2 px;
      void main(){vec4 c=texture2D(t,u);float d=texture2D(tD,u).r;vec4 p=iv*vec4(vec3(u,d)*2.-1.,1.);p/=p.w;vec4 q=vv*p;vec2 v=(u-(q.xy/q.w*.5+.5))*st;v=clamp(v,vec2(-.033),vec2(.033))*step(.5,c.a);
        if(length(v/px)<.7){gl_FragColor=c;return;}float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 s=c.rgb;float w=1.;for(int i=0;i<18;i++){vec2 a=u+v*((float(i)+j)/18.-.5);vec4 e=texture2D(t,a);float m=smoothstep(.4,.9,e.a);s+=e.rgb*m;w+=m;}gl_FragColor=vec4(s/w,c.a);}`, { t: null, tD: null, n: 1, f: 1, iv: new THREE.Matrix4(), vv: new THREE.Matrix4(), st: 1, px: new THREE.Vector2() });
    // zonder nabewerking: alleen gladde randen, voor de lichtere standen na het wisselen (de browser geeft een scherm maar één keer gladde randen)
    this.mKaal = M(`uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,u).rgb,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`, { t: null }, { toneMapped: true }); this.kaal = false;
    this.mNeer = M(`uniform sampler2D t;uniform vec2 px;uniform float dr;void main(){vec3 c=texture2D(t,u).rgb*4.;c+=texture2D(t,u+px*vec2(1.,1.)).rgb+texture2D(t,u+px*vec2(-1.,1.)).rgb+texture2D(t,u+px*vec2(1.,-1.)).rgb+texture2D(t,u-px).rgb;c/=8.;c=min(c,vec3(12.));if(dr>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(dr,dr*2.4,l);}gl_FragColor=vec4(c,1.);}`, { t: null, px: new THREE.Vector2(), dr: 0 });
    this.mOp = M(`uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.7854;c+=texture2D(t,u+vec2(cos(a),sin(a))*px*1.5).rgb;}gl_FragColor=vec4(c/8.,1.);}`, { t: null, px: new THREE.Vector2() }, { blending: THREE.AdditiveBlending, transparent: true });
    this.mUit = M(`uniform sampler2D t,tB;uniform vec2 px;uniform float tijd,kr;uniform vec3 kl;
      float kh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      float kn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(kh(i),kh(i+vec2(1.,0.)),f.x),mix(kh(i+vec2(0.,1.)),kh(i+1.),f.x),f.y)-.5;}
      void main(){vec3 c=texture2D(t,u).rgb;vec3 bl=(texture2D(t,u+vec2(px.x,0.)).rgb+texture2D(t,u-vec2(px.x,0.)).rgb+texture2D(t,u+vec2(0.,px.y)).rgb+texture2D(t,u-vec2(0.,px.y)).rgb)*.25;c=max(c+clamp((c-bl)*.45,-.12,.12),0.);c+=texture2D(tB,u).rgb*.11*kr;
        float vg=length((u-.5)*vec2(1.05,.95));c*=1.-smoothstep(.42,.95,vg)*.42;gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        vec3 g=gl_FragColor.rgb;float l=dot(g,vec3(.3,.59,.11));g=mix(vec3(l),g,1.07);g=mix(g,g*g*(3.-2.*g),.2);g+=mix(vec3(-.004,.002,.012),vec3(.014,.005,-.012),l);
        // kleur naar keuze: x fris, y warm, z een fotorolletje uit 1987 (verbleekt zwart, gele lichten, vaal blauw, donkere hoeken)
        if(kl.x+kl.y+kl.z>0.){l=dot(g,vec3(.3,.59,.11));vec3 a=mix(vec3(l),g,1.13)*vec3(.965,1.,1.04);a=mix(a,a*a*(3.-2.*a),.22);vec3 b=mix(vec3(l),g,1.02)*vec3(1.055,1.,.875);
          vec3 z=mix(vec3(l),g,.86);z=vec3(pow(max(z.r,0.),.9),pow(max(z.g,0.),.97),pow(max(z.b,0.),1.02)*.8);z=vec3(.088,.062,.08)+z*vec3(.94,.875,.89);z+=vec3(.035,.004,-.025)*l;z*=1.-smoothstep(.5,1.05,vg)*.3;g=mix(g,a,kl.x);g=mix(g,b,kl.y);g=mix(g,z,kl.z);}
        float ko=fract(sin(dot(gl_FragCoord.xy+tijd*61.,vec2(12.9898,78.233)))*43758.5453)-.5;g+=ko*.022*(1.-l*.6);
        // de korrel van een filmrolletje (wens van Jeroen, 26-12-2026: een klein beetje). De korrels zijn op elk scherm even groot, en elke kleurlaag heeft er zijn eigen
        if(kl.z>0.){vec2 q=gl_FragCoord.xy/(max(1.,1./(px.y*1080.))*1.5)+vec2(kh(vec2(tijd,3.)),kh(vec2(tijd,7.)))*997.;float a=kn(q)+.6*kn(q*.45+19.);g+=(vec3(a)+.4*vec3(kn(q+31.),kn(q+57.),kn(q+83.)))*.14*kl.z*(1.-l*.5);}gl_FragColor=vec4(g,1.);}`, { t: null, tB: null, px: new THREE.Vector2(), tijd: 0, kr: 1, kl: new THREE.Vector3() }, { toneMapped: true });
  }
  set kleur(k) { this.mUit.uniforms.kl.value.set(+(k === 'fris'), +(k === 'warm'), +(k === 'rol')); }
  zetMaat() {
    const m = this.R.getDrawingBufferSize(new THREE.Vector2()); if (this.a && m.equals(this.maat) && this.was === this.kaal) return; this.weg(); this.maat.copy(m); this.was = this.kaal; const w = m.x, h = m.y, RT = (x, y, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, x | 0), Math.max(1, y | 0), { type: THREE.HalfFloatType, depthBuffer: false, ...o });
    this.a = RT(w, h, { samples: this.R.getPixelRatio() > 2.1 * Math.max(1, self.devicePixelRatio || 1) ? 2 : 4, depthBuffer: true }); if (this.kaal) { this.g = []; return; } const tg = this.tg = 4 * Math.min(12, Math.ceil((h / 1080 * 13 + 1.3) / 4)); this.t1 = RT(Math.ceil(w / 4), Math.ceil(h / 4), { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, format: THREE.RedFormat }); [this.t2, this.t3] = [0, 1].map(() => RT(Math.ceil(w / tg), Math.ceil(h / tg), { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, format: THREE.RedFormat })); this.a.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); this.b = RT(w, h); this.c = RT(w, h); this.o1 = RT(w / 2, h / 2, { type: THREE.UnsignedByteType }); this.o2 = RT(w / 2, h / 2, { type: THREE.UnsignedByteType }); this.g = [2, 4, 8, 16, 32].map(d => RT(w / d, h / d));
  }
  weg() { if (!this.a) return; this.a.depthTexture?.dispose(); [this.a, this.b, this.c, this.o1, this.o2, this.t1, this.t2, this.t3, ...this.g].forEach(r => r?.dispose()); this.a = this.b = this.c = this.o1 = this.o2 = this.t1 = this.t2 = this.t3 = null; }
  pas(m, naar, un, houd) { for (const k in un) m.uniforms[k].value = un[k]; this.q.material = m; const oud = this.R.autoClear; this.R.autoClear = !houd; this.R.setRenderTarget(naar); this.R.render(this.sc, this.cam); this.R.autoClear = oud; }
  // één los beeld (de finishfoto), zonder onscherpte: zelfde weg als de film, zodat er geen shaders opnieuw gebouwd worden
  foto(S, cam) { this.zetMaat(); this.R.setRenderTarget(this.a); this.R.render(S, cam); if (this.kaal) { this.pas(this.mKaal, null, { t: this.a.texture }); return; } this.pas(this.mUit, null, { t: this.a.texture, tB: this.g[0].texture, px: new THREE.Vector2(1 / this.maat.x, 1 / this.maat.y), tijd: 0, kr: 0 }); this.mUit.uniforms.kr.value = 1; this.pos.set(1e9, 0, 0); }
  teken(S, cam, dt) {
    this.zetMaat(); if (this.kaal) { this.R.setRenderTarget(this.a); this.R.render(S, cam); this.pas(this.mKaal, null, { t: this.a.texture }); return; } const R = this.R, { x: w, y: h } = this.maat, a = this.a, D = a.depthTexture, n = cam.near, f = cam.far, sp = R.shadowMap.autoUpdate; R.setRenderTarget(a); Kwaliteit.masker.value = 1; R.render(S, cam); Kwaliteit.masker.value = 0; R.shadowMap.autoUpdate = false;
    this.nu.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); this.inv.copy(this.nu).invert(); const sprong = this.pos.distanceTo(cam.position) > Math.max(1.6, dt * 40); if (sprong) this.vorig.copy(this.nu); this.pos.copy(cam.position); const hp = new THREE.Vector2(2 / w, 2 / h), p1 = new THREE.Vector2(1 / w, 1 / h), th = Math.tan(cam.fov * Math.PI / 360);
    this.pas(this.mAO, this.o1, { tD: D, n, f, px: hp, pi: cam.projectionMatrixInverse, sch: .5 / th }); this.pas(this.mVaag, this.o2, { t: this.o1.texture, tD: D, n, f, r: new THREE.Vector2(2 / w, 0) }); this.pas(this.mVaag, this.o1, { t: this.o2.texture, tD: D, n, f, r: new THREE.Vector2(0, 2 / h) });
    const mx = h / 1080 * 13, ap = this.zacht * h * .0125 * Math.pow(30 / Math.max(3, cam.fov), .55); this.pas(this.mMeng, this.b, { t: a.texture, tA: this.o1.texture, tD: D, n, f, fo: this.focus, ap, mx }); this.pas(this.mTop, this.t1, { t: this.b.texture, st: 4, al: 1 }); this.pas(this.mTop, this.t2, { t: this.t1.texture, st: this.tg / 4, al: 0 }); this.pas(this.mBuur, this.t3, { t: this.t2.texture });
    this.pas(this.mDof, this.c, { t: this.b.texture, t0: a.texture, tT: this.t3.texture, tD: D, n, f, px: p1, fo: this.focus, ap, mx, tg: this.tg });
    this.pas(this.mBew, this.b, { t: this.c.texture, tD: D, n, f, iv: this.inv, vv: this.vorig, st: Math.min(.84, .0075 / Math.max(.004, dt)) /* bewegingsonscherpte: 40% korter sinds 26-12-2026 (Jeroen: "maak de motion blur wat minder") */, px: p1 }); this.vorig.copy(this.nu);
    let bron = this.b, bw = w, bh = h; this.g.forEach((r, i) => { this.pas(this.mNeer, r, { t: bron.texture, px: new THREE.Vector2(1 / bw, 1 / bh), dr: i ? 0 : .95 }); bron = r; bw = r.width; bh = r.height; }); for (let i = this.g.length - 1; i > 0; i--) this.pas(this.mOp, this.g[i - 1], { t: this.g[i].texture, px: new THREE.Vector2(1 / this.g[i].width, 1 / this.g[i].height) }, true);
    this.t = (this.t + dt) % 10; this.pas(this.mUit, null, { t: this.b.texture, tB: this.g[0].texture, px: p1, tijd: Math.floor(this.t * 24) }); R.shadowMap.autoUpdate = sp;
  }
}

/* Wijd: het gezichtsveld van een windhond, bij Hondenkleuren (wens van Jeroen, 26-12-2026). De ogen staan opzij van de kop, dus een windhond ziet tot ongeveer 270 graden om zich heen
   (nationalpurebreddogday.com: Greyhounds tot 270 graden, een gemiddelde hond ongeveer 250). Zo breed past niet door één lens. Daarom tekent het spel drie beelden, links, voor en rechts,
   en legt ze naast elkaar in één panorama. Voor de neus blijft bijna alles even groot als anders; hoe verder opzij, hoe meer het wordt samengedrukt. De horizon blijft recht.
   x en y lopen van -1 tot 1 over het scherm. hoek(x) = a x + b x^3 is de kijkrichting opzij, hoog(x) hoe ver je daar omhoog en omlaag ziet. */
class Wijd {
  constructor(R) {
    this.R = R; this.maat = new THREE.Vector2(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new THREE.Scene(); this.cams = [0, 1, 2].map(() => new THREE.PerspectiveCamera()); this.r = []; this.p = { a: 1.5, b: .856, k: .84, m: .35 }; this.op = 0; this.rol = 0; this.f = new THREE.Vector3(); this.l = new THREE.Vector3();
    this.un = { t0: { value: null }, t1: { value: null }, t2: { value: null }, p: { value: new THREE.Vector4() }, op: { value: 0 }, rol: { value: 0 }, lo: { value: new THREE.Vector3() }, hi: { value: new THREE.Vector3() }, gr: { value: 0 } };
    this.m = new THREE.ShaderMaterial({ uniforms: this.un, depthTest: false, depthWrite: false, toneMapped: true, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 u;uniform sampler2D t0,t1,t2;uniform vec4 p;uniform float op,rol,gr;uniform vec3 lo,hi;
      void main(){float x=u.x*2.-1.,y=u.y*2.-1.,h=p.x*x+p.y*x*x*x,k=p.z*(1.+p.w*3.*p.y*x*x/p.x),v=y*k+op+rol*sin(h);float i=h<-.7854?0.:h>.7854?2.:1.,al=h-(i-1.)*1.5708;vec2 q=vec2(tan(al)/${Wijd.T.toFixed(4)}*.5+.5,v/cos(al));vec3 c;
        if(i<.5)c=texture2D(t0,vec2(q.x,(q.y-lo.x)/(hi.x-lo.x))).rgb;else if(i<1.5)c=texture2D(t1,vec2(q.x,(q.y-lo.y)/(hi.y-lo.y))).rgb;else c=texture2D(t2,vec2(q.x,(q.y-lo.z)/(hi.z-lo.z))).rgb;
        c*=1.-smoothstep(.9,1.,abs(x))*.55;gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        if(gr>.5){vec3 g=gl_FragColor.rgb;float l=dot(g,vec3(.3,.59,.11));g=mix(vec3(l),g,1.07);g=mix(g,g*g*(3.-2.*g),.2);gl_FragColor=vec4(g,1.);}}` });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.m); q.frustumCulled = false; this.sc.add(q);
  }
  hoek(x) { return this.p.a * x + this.p.b * x * x * x; }
  hoog(x) { const { a, b, k, m } = this.p; return k * (1 + m * 3 * b * x * x / a); }
  zetMaat() {
    const m = this.R.getDrawingBufferSize(new THREE.Vector2()); if (this.r.length && m.equals(this.maat)) return; this.weg(); this.maat.copy(m); const asp = m.x / m.y, smal = Math.min(1, asp / 1.6), a = Math.min(1.5, 1.15 * asp), rand = 1.15 + (2.356 - 1.15) * smal; this.p = { a, b: rand - a, k: a / asp, m: .35 }; // op een staand scherm past 270 graden niet: dan ziet de hond minder ver opzij
    const hoogst = Math.max(8, this.R.capabilities.maxTextureSize), RT = (w, h) => new THREE.WebGLRenderTarget(Math.min(hoogst, Math.max(16, w | 0)), Math.min(hoogst, Math.max(16, h | 0)), { type: THREE.HalfFloatType, samples: Kwaliteit.d.film ? 4 : 2 }), d = m.x / 2 / a, v = Math.min(1.4, this.hoog(.47) / .7), z = Math.min(1.95, Math.max(v, this.hoog(1) / .7));
    this.r = [RT(2 * Wijd.T * d * .5, 2 * z * d * .5), RT(2 * Wijd.T * d * .88, 2 * v * d * .88), RT(2 * Wijd.T * d * .5, 2 * z * d * .5)];
  }
  weg() { this.r.forEach(r => r.dispose()); this.r = []; }
  // de kijkrichting van de gewone hondencamera: vlak vooruit, met apart hoe ver omhoog of omlaag en hoe scheef
  richt(cam) {
    cam.updateMatrixWorld(); const e = cam.matrixWorld.elements, f = this.f.set(-e[8], 0, -e[10]), n = f.length() || 1; this.op = Math.max(-1, Math.min(1, -e[9] / n)); this.rol = e[1]; f.divideScalar(n); this.pos = cam.position;
    const lo = [9, 9, 9], hi = [-9, -9, -9]; for (let j = -24; j <= 24; j++) { const x = j / 24, h = this.hoek(x), k = this.hoog(x), v = this.op + this.rol * Math.sin(h); for (let i = 0; i < 3; i++) { const al = h - (i - 1) * Math.PI / 2; if (Math.abs(al) > .87) continue; const c = Math.max(.69, Math.cos(al)); lo[i] = Math.min(lo[i], (v - k) / c, v - k); hi[i] = Math.max(hi[i], (v + k) / c, v + k); } }
    this.cams.forEach((c, i) => { if (lo[i] > hi[i]) { lo[i] = -1; hi[i] = 1; } lo[i] -= .03; hi[i] += .03; const s = Math.sin((i - 1) * Math.PI / 2), co = Math.cos((i - 1) * Math.PI / 2); c.position.copy(cam.position); c.up.set(0, 1, 0); c.lookAt(this.l.set(cam.position.x + f.x * co - f.z * s, cam.position.y, cam.position.z + f.z * co + f.x * s)); const nr = c.near = cam.near; c.far = cam.far; c.projectionMatrix.makePerspective(-Wijd.T * nr, Wijd.T * nr, hi[i] * nr, lo[i] * nr, nr, c.far); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.updateMatrixWorld(); });
    this.un.lo.value.fromArray(lo); this.un.hi.value.fromArray(hi);
  }
  teken(S, cam, schift, mooi) {
    this.zetMaat(); this.richt(cam); const R = this.R, sp = R.shadowMap.autoUpdate, u = this.un; [1, 0, 2].forEach((i, n) => { schift(this.cams[i], this.r[i].height); R.shadowMap.autoUpdate = sp && !n; R.setRenderTarget(this.r[i]); R.render(S, this.cams[i]); }); R.shadowMap.autoUpdate = sp; R.setRenderTarget(null);
    u.t0.value = this.r[0].texture; u.t1.value = this.r[1].texture; u.t2.value = this.r[2].texture; u.p.value.set(this.p.a, this.p.b, this.p.k, this.p.m); u.op.value = this.op; u.rol.value = this.rol; u.gr.value = mooi ? 1 : 0; R.render(this.sc, this.cam);
  }
  // waar een punt in de wereld op het scherm staat, van -1 tot 1
  plek(v) {
    const dx = v.x - this.pos.x, dy = v.y - this.pos.y, dz = v.z - this.pos.z, f = this.f, voor = dx * f.x + dz * f.z, zij = dx * -f.z + dz * f.x, h = Math.atan2(zij, voor); let x = h / this.hoek(1); for (let i = 0; i < 8; i++) x -= (this.hoek(x) - h) / (this.p.a + 3 * this.p.b * x * x);
    return Math.abs(x) > 1 ? null : [x, (dy / Math.max(.05, Math.hypot(voor, zij)) - this.op - this.rol * Math.sin(h)) / this.hoog(x)];
  }
}
Wijd.T = Math.tan(.8);

/* Band: het beeld van een videoband uit de jaren tachtig, over het hele beeld van de baan en het bospad (wens van Jeroen: korrelig, met strepen).
   Zoals op VHS: de helderheid is een beetje zacht met een randje naast elke rand, de kleur is grof en loopt naar rechts uit, elke beeldlijn begint net te vroeg of te laat,
   er zit korrel in, af en toe een wit streepje waar de band versleten is, onderaan een rafelrand van de koppen, en soms trekt er een storingsstrook voorbij.
   In de herhaling staat die strook stil bij pauze en rolt hij mee in slow motion.
   Met `blad` ligt er nog iets over het beeld: de titels, de oude opname en de aftiteling van je jaar op de videoband (js/bandspeler.js). Dat gaat dan door precies hetzelfde beeld als de ren. */
class Band {
  constructor(R, blad) {
    this.R = R; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new THREE.Scene(); this.maat = new THREE.Vector2(); this.t = 0; this.tr = -1; this.ta = 0; this.duur = 0; this.wacht = 9; this.beurt = 0;
    const N = () => ({ value: 0 }); this.un = { t: { value: null }, tv: { value: null }, r: { value: new THREE.Vector2(1, 1) }, lh: N(), f: N(), s: N(), tr: N(), ta: N(), st: N(), ru: N(), vs: N(), ...(blad ? { kt: { value: null }, kv: { value: new THREE.Vector4(0, 1, 0, 1) }, tm: { value: new THREE.Matrix3() }, ka: N(), kz: N(), la: N(), ro: N() } : {}) };
    this.m = new THREE.ShaderMaterial({ defines: blad ? { BLAD: 1 } : {}, uniforms: this.un, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 u;uniform sampler2D t,tv;uniform vec2 r;uniform float lh,f,s,tr,ta,st,ru,vs; // vs: hoe versleten de band is, van .2 (goede band, met een vleugje slijtage) tot 1 (versleten)
#ifdef BLAD
uniform sampler2D kt;uniform vec4 kv;uniform mat3 tm;uniform float ka,kz,la,ro; // kt: het doek met de letters, kv: welk stuk ervan (voor de aftiteling) en tussen welke hoogtes er iets staat. tm: de bewegende camera. kz: zo donker is het beeld achter de letters. la: de naad tussen twee opnamen, ro: hoe ver het beeld dan rolt
#endif
      float h1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
      float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      float vl(float p){float i=floor(p),x=fract(p);x=x*x*(3.-2.*x);return mix(h1(i),h1(i+1.),x);}
      float ruis(float x,float l){float i=floor(x),k=fract(x);k=k*k*(3.-2.*k);return mix(h2(vec2(i,l)),h2(vec2(i+1.,l)),k);} // korrel die langs de lijn is uitgerekt
      vec3 yuv(vec3 c){float y=dot(c,vec3(.299,.587,.114));return vec3(y,(c.b-y)*.564,(c.r-y)*.713);}
#ifdef BLAD
      vec3 g(vec2 p,float od){float bk=1.;if(ro>.001){p.y=fract(p.y+ro);bk=smoothstep(0.,.012,p.y)*smoothstep(1.,.93,p.y);}
        vec2 q=(tm*vec3(p,1.)).xy;vec3 c=texture2D(t,q).rgb;if(od>.5)c=mix(c,texture2D(tv,q).rgb,.24);c=mix(c,vec3(.02,.02,.045),kz);
        if(ka>0.&&p.y>kv.z&&p.y<kv.w){vec4 b=texture2D(kt,vec2(p.x,kv.x+p.y*kv.y));c=c*(1.-b.a*ka)+b.rgb*ka;}return yuv(c*bk);}
#else
      vec3 g(vec2 p,float od){vec3 c=texture2D(t,p).rgb;return yuv(od>.5?mix(c,texture2D(tv,p).rgb,.24):c);}
#endif
      // in de oneven lijnen zit nog iets van het vorige halfbeeld: in beweging zie je een zweem
      void main(){
        float px=lh/r.x,n=r.y/lh,l=floor((1.-u.y)*n),y=(l+.5)/n,od=mod(l,2.)*step(st,.5)*vs;
        // tijdfouten: elke lijn begint net iets te vroeg of te laat, en bovenaan staat het beeld scheef
        float dx=((h2(vec2(l,f))-.5)*.5+(vl(y*26.+f*.37)-.5)*1.5+sin(y*5.+f*.11)*.4)*ru+exp(-y*36.)*(1.5+2.5*sin(f*.23))*ru;
        // storingsstrook, en onderaan de rafelrand waar de koppen wisselen
        float sp=smoothstep(.062,.022,abs(y-tr-.012*sin(f*.9)))*ta,kw=smoothstep(.9775,.982,y)*vs;
        dx+=sp*((h2(vec2(l,f+3.))-.5)*22.+(vl(y*60.+f)-.5)*34.)+kw*(5.+(y-.98)*620.+(h2(vec2(l,f+9.))-.5)*16.)*mix(.4,1.,ru);
#ifdef BLAD
        dx+=la*ru*((vl(y*9.+f*.7)-.5)*70.+(h2(vec2(l,f+21.))-.5)*26.+exp(-y*5.)*90.);
#endif
        vec2 p=vec2(u.x+dx*px*s,1.-mix(1.-u.y,y,.8)+st*(mod(f,2.)-.5)*1.1/n),a=vec2(px*.72*mix(.55,1.,s),0.);
        vec3 c0=g(p,od);float y1=g(p-a,od).x,y2=g(p+a,od).x,y3=g(p-a*2.,od).x,y4=g(p+a*2.,od).x,Y=mix(c0.x,c0.x*.34+(y1+y2)*.22+(y3+y4)*.11,.55+.17*vs); // ietsje scherper (wens van Jeroen, 25-12-2026)
       
        Y+=(Y-(y3+y4)*.5)*.6*s+(Y-g(p-vec2(px*4.6,0.),od).x)*.1*s; // de recorder scherpt na: een licht of donker randje rechts van elke rand
        // op een versleten band verspringt en trekt de kleur (wens van Jeroen, 25-12-2026): hij schuift per strook lijnen opzij, loopt soms ver uit, en springt af en toe een tel weg
        float bl=floor(f/7.),spr=vs*step(.8,h1(bl+3.))*(h1(bl+19.)-.5)*step(vl(y*3.+bl*5.),.62),dk=vs*ru*((vl(y*8.+f*.19)-.5)*15.+(vl(f*.07+3.)-.5)*11.+spr*40.)*px,tk=1.+vs*ru*3.2*smoothstep(.55,.85,vl(y*13.+f*.23+20.));
        vec2 k=vec2(0.);float w=0.;for(int i=0;i<7;i++){float o=float(i)-4.3,q=1.-abs(o+1.3)*.24;q=max(q,.08);k+=g(p+vec2(dk+o*2.3*tk*px*s,1./n),0.).yz*q;w+=q;}k/=w; // kleur: grof, en naar rechts uitgelopen
        float an=vs*ru*((vl(y*4.+f*.13+50.)-.5)*.5+spr*.7);k=mat2(cos(an),-sin(an),sin(an),cos(an))*k*(1.-vs*ru*.45*smoothstep(.72,.95,vl(y*9.-f*.11+80.))); // de tint zwalkt, en hier en daar valt de kleur bijna weg
        // paarse en groene banen (wens van Jeroen, 25-12-2026): zwemen die traag over het beeld trekken, en een baan die een tel lang helemaal verspringt. Nooit vaker dan ongeveer twee keer per seconde, en nooit het hele beeld
        float v1=vl(y*4.2-f*.055+120.)-.5,b2=floor(f/12.),yb=h1(b2+41.)*.85,hb=.05+.2*h1(b2+57.),lg=floor(l/3.),kr=(h2(vec2(lg,b2))-.5)*.055,sb=step(.36,h1(b2+73.))*smoothstep(.0,.05,y+kr-yb)*smoothstep(.0,.07,yb+hb-y+kr)*smoothstep(.2,.62,vl(u.x*3.4+h1(b2+5.)*40.+h2(vec2(lg,b2+9.))*.5)+.12),rk=h1(b2+91.)>.5?1.:-1.;
        float zw=sign(v1)*smoothstep(.17,.4,abs(v1))*.095+rk*sb*(.1+.05*h1(b2+13.))*(.55+.7*h2(vec2(lg,b2+27.)));k=mix(k,k*.55,min(1.,abs(zw)*5.)*vs*ru)+vec2(.95,.8)*zw*vs*ru*(.45+.75*min(1.,c0.x*1.6));
        float x=u.x*r.x/lh,z=1.2-.62*Y;Y+=((ruis(x*.78+h1(f)*97.,l+f*61.)-.5)*.17+(ruis(x*.24+h1(f+7.)*53.,l+f*37.)-.5)*.1)*z*s*(1.-.24*vs);
        float l2=floor(l*.5);k+=(vec2(ruis(x*.075+h1(f+1.)*31.,l2+f*17.),ruis(x*.075+h1(f+2.)*29.,l2+f*23.+300.))-.5)*.085*z*s*(1.-.2*vs);
        // uitval: korte witte streepjes, meer in de strook en in de rafelrand
        if(h2(vec2(l,f*3.+11.))<.003*s*ru*vs+sp*.2+kw*.1){float q=(u.x-h2(vec2(l,f+77.))*1.1+.05)/(.02+.17*h2(vec2(l,f+5.)));if(q>0.&&q<1.)Y=mix(Y,1.05,(1.-q)*(.55+.45*ruis(x*.5,l+f)));}
        float sn=ruis(x*.42+h1(f)*41.,l+f*29.),gat=smoothstep(.3,.6,vl(y*150.+f*1.7));Y=mix(Y,Y*.4+sn*1.15,sp*gat*.85);
        // witte ruis (wens van Jeroen, 25-12-2026): sneeuw over het hele beeld, die aanzwelt in banen en in de storingsstrook bijna alles bedekt
        {float nx=floor(x*.62),sg=smoothstep(.45,.95,vl(y*5.-f*.21+60.)*.7+vl(f*.09+31.)*.42),dk2=(.009+.052*sg+.4*sp)*ru*vs,wr=h2(vec2(nx+h1(f+5.)*907.,l+f*83.)),wl=.5+.5*h2(vec2(nx+f,l+13.));Y=mix(Y,1.02,step(1.-dk2,wr)*(.5+.5*wl));k*=1.-step(1.-dk2,wr)*.8;Y+=(h2(vec2(floor(x*1.1)+f*17.,l+f*29.))-.5)*(.045+.085*sg)*ru*vs;}
        Y=mix(Y,Y*.7+sn*.34,kw*.6);k*=(1.-sp*.6)*(1.-kw*.5);
#ifdef BLAD
        {float am=smoothstep(1.02-la*1.15,1.2-la*1.15,vl(y*6.+f*1.3+9.)*.75+vl(y*31.-f*2.1)*.25);Y=mix(Y,mix(.14,.1+sn*1.1,smoothstep(.2,.5,ru)),am);k*=1.-min(1.,la*1.8+am);} // in de naad zie je eerst alleen sneeuw, en daarna valt het nieuwe beeld er in banen doorheen
#endif
        Y=.05*s+Y*(1.-.07*s);Y-=max(0.,Y-.8)*.35*s;k=k*(1.-.08*s)+vec2(.005,.004)*s;
        vec3 c=vec3(Y+1.402*k.y,Y-.344*k.x-.714*k.y,Y+1.772*k.x);c*=1.-.1*s*mix(.3,1.,vs)*mod(l,2.);c*=1.-smoothstep(.45,.95,length((u-.5)*vec2(1.,.92)))*.34*s;
        gl_FragColor=vec4(c,1.);}` });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.m); q.frustumCulled = false; this.sc.add(q);
  }
  weg() { if (this.b) this.b.forEach(t => t.dispose()); this.b = null; }
  stoot(d = 1) { this.duur = this.d0 = d; this.tr = .15 + Math.random() * .7; } // de band schrikt even: bij het begin van een opname
  // s: hoe sterk. Een goede band (onder .7) is de tussenstap (wens van Jeroen, 25-12-2026): zachte kleuren en lichte korrel. Sinds 31-12-2026 ietsje versletener (Jeroen: "maar nog steeds veel beter dan VHS versleten"): een vleugje van alles wat een versleten band heeft, en af en toe een korte, flauwe storing. Boven .7 is hij versleten; o: { sprong, tempo, rustig, kalm }
  teken(s, dt, o) {
    const R = this.R, m = R.getDrawingBufferSize(new THREE.Vector2()), U = this.un; if (!this.b || !m.equals(this.maat)) { this.weg(); this.maat.copy(m); this.b = [0, 1].map(() => { const t = new THREE.FramebufferTexture(m.x, m.y); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; return t; }); o.sprong = true; }
    const B = o.blad; this.beurt ^= 1; const nu = this.b[this.beurt], oud = this.b[1 - this.beurt]; if (!B?.dicht) { R.copyFramebufferToTexture(new THREE.Vector2(0, 0), nu); if (this.dicht) o.sprong = true; } this.dicht = !!B?.dicht; this.t += Math.min(dt, .1);
    const traag = o.tempo < 1, oud_ = s > .7, vs = o.slijt || (oud_ ? 1 : Band.GOED); if (o.rustig || !oud_ && traag) this.ta = 0; else if (o.tempo === 0) { this.tr = .78 + .02 * Math.sin(this.t * .7); this.ta = .95; } else if (traag) { this.tr -= dt * .2; if (this.tr < -.1 || this.ta < .1) this.tr = 1.1; this.ta = .8; }
    else { if (this.duur > 0) { this.duur -= dt; this.tr -= dt * .16; this.ta = Math.min(1, this.duur * 3, (this.d0 - this.duur) * 6 + .3) * (.65 + .35 * s); } else this.ta = 0; this.wacht -= dt; if (this.wacht < 0) { this.wacht = oud_ ? 2 + Math.random() * 4.5 : 11 + Math.random() * 13; if (!o.kalm) this.stoot(!oud_ ? .3 + Math.random() * .4 : Math.random() < .4 ? .3 + Math.random() * .3 : .8 + Math.random() * 1.7); /* een versleten band hapert vaak (wens van Jeroen): soms een korte tik, soms een strook die voorbijtrekt */ } }
    U.t.value = nu; U.tv.value = o.sprong ? nu : oud; U.r.value.copy(m); { const z = Math.min(m.x, m.y); U.lh.value = z < 560 ? 1 : Math.max(2, Math.round(z / 500)); } U.f.value = Math.floor(this.t * (o.rustig ? 8 : 25)) % 250; U.s.value = s; U.tr.value = this.tr; U.ta.value = Math.max(0, this.ta) * (oud_ ? 1 : .4); U.st.value = o.tempo === 0 && !o.rustig ? 1 : 0; U.ru.value = o.rustig ? .15 : oud_ ? 1 : .5; U.vs.value = vs; if (B) this.leg(B, o.rustig);
    const a = R.autoClear; R.autoClear = false; R.setRenderTarget(null); R.render(this.sc, this.cam); R.autoClear = a;
  }
  // een naad tussen twee opnamen, `ms` lang
  las(ms) { this.lT = ms; this.l0 = performance.now(); this.stoot(.9); }
  /* het blad: { plaat: een doek dat in plaats van de ren te zien is, of niets, tekst: een doek met letters, dicht: de ren is niet te zien, letters: staat er tekst op, v: [waar het beeld op het doek begint, hoe groot, van, tot], m: de camera, donker }.
     Na elke verandering van een doek gaat zijn nummer omhoog (np, nt): dan gaat het opnieuw naar de videokaart. Terug komt: gezien (deze nummers staan nu echt in beeld) en naad (er is nog sneeuw te zien) */
  leg(B, rustig) {
    const U = this.un, doek = (k, d, n) => { let q = this[k]; if (q && (q.image !== d || q.br !== d.width || q.ho !== d.height)) { q.dispose(); q = null; } if (!q) { q = this[k] = new THREE.CanvasTexture(d); q.br = d.width; q.ho = d.height; q.generateMipmaps = false; q.minFilter = q.magFilter = THREE.LinearFilter; q.premultiplyAlpha = true; q.nr = n; } if (q.nr !== n) { q.nr = n; q.needsUpdate = true; } return q; };
    if (B.dicht) U.t.value = U.tv.value = doek('dp', B.plaat, B.np); U.kt.value = doek('dt', B.tekst, B.nt); U.ka.value = B.letters ? 1 : 0; U.kv.value.fromArray(B.v); U.tm.value.fromArray(B.m); U.kz.value = B.donker || 0;
    const x = this.lT ? Math.min(1, (performance.now() - this.l0) / this.lT) : 1; if (x >= 1) this.lT = 0; B.naad = x < 1; B.gezien = B.np + B.nt; U.la.value = x < .45 ? 1 : 1 - (x - .45) / .55; U.ro.value = rustig || x < .35 || x >= 1 ? 0 : .38 * Math.pow(1 - (x - .35) / .65, 3);
  }
  bladWeg() { for (const k of ['dp', 'dt']) { this[k]?.dispose(); this[k] = null; } this.lT = 0; }
}
Band.GOED = .22; // hoe versleten een goede band is, naast 1 voor de versleten band
