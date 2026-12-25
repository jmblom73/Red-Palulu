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
    this.mDof = M(DIEP + `uniform sampler2D t,tA;uniform vec2 px;uniform float fo,ap,mx;
      float co(vec2 p,float a){float z=zl(p);return a<.5?0.:clamp(abs(z-fo)/z*ap-1.2,0.,mx);}
      void main(){vec4 c=texture2D(t,u);c.rgb=clamp(c.rgb,0.,60.)*texture2D(tA,u).r;float z=zl(u),k=co(u,c.a);vec3 s=c.rgb;float w=1.;float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;
        for(int i=0;i<48;i++){float q=sqrt((float(i)+.5)/48.)*mx,a=g+float(i)*2.39996;vec2 p=u+vec2(cos(a),sin(a))*q*px;vec4 e=texture2D(t,p);float ze=zl(p),ke=co(p,e.a);float kk=ze>z?min(ke,k*2.):ke;float m=smoothstep(q-1.2,q+1.2,kk);vec3 ec=clamp(e.rgb*texture2D(tA,p).r,0.,6.);float hl=1.+dot(ec,vec3(.33))*.35;s+=ec*m*hl;w+=m*hl;}
        gl_FragColor=vec4(s/w,c.a);}`, { t: null, tA: null, tD: null, n: 1, f: 1, px: new THREE.Vector2(), fo: 5, ap: 1, mx: 12 });
    this.mBew = M(DIEP + `uniform sampler2D t;uniform mat4 iv,vv;uniform float st;uniform vec2 px;
      void main(){vec4 c=texture2D(t,u);float d=texture2D(tD,u).r;vec4 p=iv*vec4(vec3(u,d)*2.-1.,1.);p/=p.w;vec4 q=vv*p;vec2 v=(u-(q.xy/q.w*.5+.5))*st;v=clamp(v,vec2(-.055),vec2(.055))*step(.5,c.a);
        if(length(v/px)<.7){gl_FragColor=c;return;}float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 s=c.rgb;float w=1.;for(int i=0;i<18;i++){vec2 a=u+v*((float(i)+j)/18.-.5);vec4 e=texture2D(t,a);float m=smoothstep(.4,.9,e.a);s+=e.rgb*m;w+=m;}gl_FragColor=vec4(s/w,c.a);}`, { t: null, tD: null, n: 1, f: 1, iv: new THREE.Matrix4(), vv: new THREE.Matrix4(), st: 1, px: new THREE.Vector2() });
    this.mNeer = M(`uniform sampler2D t;uniform vec2 px;uniform float dr;void main(){vec3 c=texture2D(t,u).rgb*4.;c+=texture2D(t,u+px*vec2(1.,1.)).rgb+texture2D(t,u+px*vec2(-1.,1.)).rgb+texture2D(t,u+px*vec2(1.,-1.)).rgb+texture2D(t,u-px).rgb;c/=8.;c=min(c,vec3(12.));if(dr>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(dr,dr*2.4,l);}gl_FragColor=vec4(c,1.);}`, { t: null, px: new THREE.Vector2(), dr: 0 });
    this.mOp = M(`uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.7854;c+=texture2D(t,u+vec2(cos(a),sin(a))*px*1.5).rgb;}gl_FragColor=vec4(c/8.,1.);}`, { t: null, px: new THREE.Vector2() }, { blending: THREE.AdditiveBlending, transparent: true });
    this.mUit = M(`uniform sampler2D t,tB;uniform vec2 px;uniform float tijd,kr;
      void main(){vec3 c=texture2D(t,u).rgb;vec3 bl=(texture2D(t,u+vec2(px.x,0.)).rgb+texture2D(t,u-vec2(px.x,0.)).rgb+texture2D(t,u+vec2(0.,px.y)).rgb+texture2D(t,u-vec2(0.,px.y)).rgb)*.25;c=max(c+clamp((c-bl)*.45,-.12,.12),0.);c+=texture2D(tB,u).rgb*.11*kr;
        float vg=length((u-.5)*vec2(1.05,.95));c*=1.-smoothstep(.42,.95,vg)*.42;gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        vec3 g=gl_FragColor.rgb;float l=dot(g,vec3(.3,.59,.11));g=mix(vec3(l),g,1.07);g=mix(g,g*g*(3.-2.*g),.2);g+=mix(vec3(-.004,.002,.012),vec3(.014,.005,-.012),l);
        float ko=fract(sin(dot(gl_FragCoord.xy+tijd*61.,vec2(12.9898,78.233)))*43758.5453)-.5;g+=ko*.022*(1.-l*.6);gl_FragColor=vec4(g,1.);}`, { t: null, tB: null, px: new THREE.Vector2(), tijd: 0, kr: 1 }, { toneMapped: true });
  }
  zetMaat() {
    const m = this.R.getDrawingBufferSize(new THREE.Vector2()); if (this.a && m.equals(this.maat)) return; this.weg(); this.maat.copy(m); const w = m.x, h = m.y, RT = (x, y, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, x | 0), Math.max(1, y | 0), { type: THREE.HalfFloatType, depthBuffer: false, ...o });
    this.a = RT(w, h, { samples: 4, depthBuffer: true }); this.a.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); this.b = RT(w, h); this.c = RT(w, h); this.o1 = RT(w / 2, h / 2, { type: THREE.UnsignedByteType }); this.o2 = RT(w / 2, h / 2, { type: THREE.UnsignedByteType }); this.g = [2, 4, 8, 16, 32].map(d => RT(w / d, h / d));
  }
  weg() { if (!this.a) return; this.a.depthTexture.dispose(); [this.a, this.b, this.c, this.o1, this.o2, ...this.g].forEach(r => r.dispose()); this.a = null; }
  pas(m, naar, un, houd) { for (const k in un) m.uniforms[k].value = un[k]; this.q.material = m; const oud = this.R.autoClear; this.R.autoClear = !houd; this.R.setRenderTarget(naar); this.R.render(this.sc, this.cam); this.R.autoClear = oud; }
  // één los beeld (de finishfoto), zonder onscherpte: zelfde weg als de film, zodat er geen shaders opnieuw gebouwd worden
  foto(S, cam) { this.zetMaat(); this.R.setRenderTarget(this.a); this.R.render(S, cam); this.pas(this.mUit, null, { t: this.a.texture, tB: this.g[0].texture, px: new THREE.Vector2(1 / this.maat.x, 1 / this.maat.y), tijd: 0, kr: 0 }); this.mUit.uniforms.kr.value = 1; this.pos.set(1e9, 0, 0); }
  teken(S, cam, dt) {
    this.zetMaat(); const R = this.R, { x: w, y: h } = this.maat, a = this.a, D = a.depthTexture, n = cam.near, f = cam.far, sp = R.shadowMap.autoUpdate; R.setRenderTarget(a); Kwaliteit.masker.value = 1; R.render(S, cam); Kwaliteit.masker.value = 0; R.shadowMap.autoUpdate = false;
    this.nu.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); this.inv.copy(this.nu).invert(); const sprong = this.pos.distanceTo(cam.position) > Math.max(1.6, dt * 40); if (sprong) this.vorig.copy(this.nu); this.pos.copy(cam.position); const hp = new THREE.Vector2(2 / w, 2 / h), p1 = new THREE.Vector2(1 / w, 1 / h), th = Math.tan(cam.fov * Math.PI / 360);
    this.pas(this.mAO, this.o1, { tD: D, n, f, px: hp, pi: cam.projectionMatrixInverse, sch: .5 / th }); this.pas(this.mVaag, this.o2, { t: this.o1.texture, tD: D, n, f, r: new THREE.Vector2(2 / w, 0) }); this.pas(this.mVaag, this.o1, { t: this.o2.texture, tD: D, n, f, r: new THREE.Vector2(0, 2 / h) });
    const mx = h / 1080 * 13, ap = this.zacht * h * .0125 * Math.pow(30 / Math.max(3, cam.fov), .55); this.pas(this.mDof, this.b, { t: a.texture, tA: this.o1.texture, tD: D, n, f, px: p1, fo: this.focus, ap, mx });
    this.pas(this.mBew, this.c, { t: this.b.texture, tD: D, n, f, iv: this.inv, vv: this.vorig, st: Math.min(1.4, .0125 / Math.max(.004, dt)), px: p1 }); this.vorig.copy(this.nu);
    let bron = this.c, bw = w, bh = h; this.g.forEach((r, i) => { this.pas(this.mNeer, r, { t: bron.texture, px: new THREE.Vector2(1 / bw, 1 / bh), dr: i ? 0 : .95 }); bron = r; bw = r.width; bh = r.height; }); for (let i = this.g.length - 1; i > 0; i--) this.pas(this.mOp, this.g[i - 1], { t: this.g[i].texture, px: new THREE.Vector2(1 / this.g[i].width, 1 / this.g[i].height) }, true);
    this.t = (this.t + dt) % 10; this.pas(this.mUit, null, { t: this.c.texture, tB: this.g[0].texture, px: p1, tijd: Math.floor(this.t * 24) }); R.shadowMap.autoUpdate = sp;
  }
}
