// Renderer, HDR pipeline (AO, depth of field, bloom, grade) and the scene mixer.
import * as THREE from 'three';

const VS = `out vec2 v; void main(){ v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;
const HEAD = `precision highp float; precision highp sampler2D; in vec2 v; out vec4 o;\n#define TX(s,u) textureLod(s,u,0.)
`;
const tri = new THREE.BufferGeometry();
tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

export function makeGfx(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.NoToneMapping;
  r.outputColorSpace = THREE.LinearSRGBColorSpace; // the grade pass does the encoding
  r.info.autoReset = true;
  const G = { r, W: 0, H: 0, q: 1, dof: true, ao: true };

  const pass = (fs, u) => {
    const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: HEAD + Object.entries(u).map(([k, x]) => {
      const t = x && x.isVector2 ? 'vec2' : x && x.isVector3 ? 'vec3' : x && x.isVector4 ? 'vec4' : x && x.isMatrix4 ? 'mat4' : typeof x === 'number' ? 'float' : 'sampler2D';
      return `uniform ${t} ${k};\n`;
    }).join('') + fs, uniforms: Object.fromEntries(Object.entries(u).map(([k, x]) => [k, { value: x }])), depthTest: false, depthWrite: false });
    const s = new THREE.Scene(), mesh = new THREE.Mesh(tri, m); mesh.frustumCulled = false; s.add(mesh);
    return { u: m.uniforms, m, to(t) { r.setRenderTarget(t); r.render(s, flat); } };
  };
  const rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(2, w | 0), Math.max(2, h | 0), { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o });

  const V2 = () => new THREE.Vector2();
  const ao = pass(`
    vec3 P(vec2 u){ float z=TX(tD,u).r; vec4 c=iP*vec4(u*2.-1.,z*2.-1.,1.); return c.xyz/c.w; }
    float h(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
    void main(){ vec3 p=P(v); if(TX(tD,v).r>=.99999){ o=vec4(1.); return; }
      vec2 e=px*2.; vec3 a=P(v+vec2(e.x,0.))-p,b=p-P(v-vec2(e.x,0.)),c=P(v+vec2(0.,e.y))-p,d=p-P(v-vec2(0.,e.y));
      vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
      float s=0.,r0=rad*sc/max(-p.z,.01); float j=h(gl_FragCoord.xy)*6.2831;
      for(int i=0;i<14;i++){ float f=(float(i)+.5)/14.; float an=j+float(i)*2.399963; vec2 q=v+vec2(cos(an),sin(an)*asp)*r0*f; vec3 w=P(q)-p; float l=length(w); s+=max(dot(n,w)/max(l,1e-4)-.1,0.)*smoothstep(rad*1.6,rad*.2,l); }
      o=vec4(clamp(1.-s/14.*2.3,0.,1.)); }`, { tD: null, iP: new THREE.Matrix4(), px: V2(), rad: .5, sc: 1, asp: 1 });
  const aoBlur = pass(`void main(){ float s=0.,w=0.; float d0=TX(tD,v).r; for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ vec2 q=v+vec2(x,y)*px; float d=TX(tD,q).r; float k=exp(-abs(d-d0)*4e3); s+=k*TX(tA,q).r; w+=k; } o=vec4(s/max(w,1e-3)); }`, { tA: null, tD: null, px: V2() });
  const dof = pass(`
    float L(float z){ return nf.x*nf.y*2./((nf.y+nf.x)-(z*2.-1.)*(nf.y-nf.x)); }
    float C(vec2 u){ float d=L(TX(tD,u).r); return clamp(abs(d-foc)/d*foc/foc*amt-dead,0.,1.); }
    void main(){ float c0=C(v); vec3 s=TX(tA,v).rgb*mix(1.,TX(tO,v).r,aoK); float w=1.; float R=max(c0,.0);
      vec3 base=s; float d0=L(TX(tD,v).r);
      for(int i=0;i<42;i++){ float f=sqrt((float(i)+.5)/42.); float a=float(i)*2.399963; vec2 q=v+vec2(cos(a),sin(a)*asp)*f*mx; float c=C(q); float dq=L(TX(tD,q).r); float cc=dq>d0?min(c,c0):c; float k=smoothstep(f-.12,f+.12,cc)*step(.02,cc); vec3 t=min(TX(tA,q).rgb,vec3(14.))*mix(1.,TX(tO,q).r,aoK); s+=t*k; w+=k; }
      o=vec4(s/w,1.); }`, { tA: null, tD: null, tO: null, nf: V2(), foc: 5, amt: 1, dead: .02, mx: .012, asp: 1, aoK: 1 });
  const mulAO = pass(`void main(){ o=vec4(TX(tA,v).rgb*mix(1.,TX(tO,v).r,aoK),1.); }`, { tA: null, tO: null, aoK: 1 });
  const down = pass(`vec3 s(vec2 d){ vec3 c=clamp(TX(tA,v+d*px).rgb,0.,60.); if(first>.5){ float l=max(c.r,max(c.g,c.b)); c*=max(0.,l-thr)/max(l,1e-4); } return c; }
    void main(){ vec3 c=s(vec2(0))*.25; c+=(s(vec2(-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1)))*.125; c+=(s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,-2))+s(vec2(0,2)))*.0625; o=vec4(c,1.); }`, { tA: null, px: V2(), first: 0, thr: 1 });
  const up = pass(`void main(){ vec3 c=vec3(0.); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ float w=(x==0?2.:1.)*(y==0?2.:1.); c+=w*TX(tA,v+vec2(x,y)*px).rgb; } o=vec4(TX(tB,v).rgb+c/16.*.9,1.); }`, { tA: null, tB: null, px: V2() });
  const grade = pass(`
    vec3 aces(vec3 x){ x*=.72; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
    vec3 enc(vec3 c){ return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); }
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec3 rw=enc(clamp(TX(tA,v).rgb,0.,1.)); vec3 c=TX(tA,v).rgb+TX(tB,v).rgb*blo; c=enc(aces(max(c*exp_,0.))); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,sat); c=(c-.5)*con+.5;
      vec2 d=(v-.5)*vec2(1.,.8); c*=1.-vig*smoothstep(.2,.85,length(d)*1.35); c=mix(mix(c,rw,raw),fadeC,fade); c+=(h(gl_FragCoord.xy)-.5)/200.; o=vec4(clamp(c,0.,1.),1.); }`,
    { tA: null, tB: null, blo: 0, exp_: 1, sat: 1, con: 1, vig: 0, raw: 0, fade: 0, fadeC: new THREE.Vector3() });
  // rc = rect in uv (x,y centre, w,h). mode 0 = cross fade, 1 = picture B inside rect over A, 2 = picture A inside rect over B.
  const mix = pass(`float bx(vec2 p,vec2 b){ vec2 q=abs(p)-b; return max(q.x,q.y); }
    void main(){ vec3 a=TX(tA,v).rgb,b=TX(tB,v).rgb; if(mode<.5){ o=vec4(mix(a,b,k),1.); return; }
      if(mode>2.5){ float r=length((v-rc.xy)*vec2(asp,1.))-rc.z; o=vec4(mix(b,a*(1.-exp(-max(r,0.)*14.)*.5*soft),smoothstep(-.0012,.0012,r)),1.); return; }
      vec2 q=(v-rc.xy)/rc.zw+.5; float d=bx((v-rc.xy)*vec2(asp,1.),rc.zw*.5*vec2(asp,1.)); float in_=step(d,0.); float sh=exp(-max(d,0.)*16.)*.55*soft;
      if(mode<1.5) o=vec4(mix(a*(1.-sh),TX(tB,q).rgb,in_),1.);
      else o=vec4(mix(b*(1.-sh),mix(TX(tA,q).rgb,b,k),in_),1.); }`, { tA: null, tB: null, k: 0, mode: 0, rc: new THREE.Vector4(.5, .5, 1, 1), asp: 16 / 9, soft: 1 });
  const show = pass(`void main(){ o=vec4(TX(tA,v).rgb,1.); }`, { tA: null });

  let main, aoA, aoB, work, bl = [], bu = [], outA, outB, white;
  white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true;
  const black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); black.needsUpdate = true;
  G.size = (cssW, cssH, dpr) => {
    const W = Math.round(cssW * dpr), H = Math.round(cssH * dpr); if (W === G.W && H === G.H) return;
    G.W = W; G.H = H; r.setPixelRatio(1); r.setSize(W, H, false);
    [main, aoA, aoB, work, outA, outB, ...bl, ...bu].forEach(t => t && t.dispose());
    main = rt(W, H, { depthBuffer: true, samples: 4 }); main.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
    aoA = rt(W / 2, H / 2); aoB = rt(W / 2, H / 2); work = rt(W, H);
    outA = rt(W, H, { type: THREE.UnsignedByteType }); outB = rt(W, H, { type: THREE.UnsignedByteType });
    bl = []; bu = []; for (let i = 0; i < 6; i++) { const w = W >> (i + 1), h = H >> (i + 1); bl.push(rt(w, h)); bu.push(rt(w, h)); }
  };
  const draw = (S, cam, p, target) => {
    r.setRenderTarget(main); r.setClearColor(0x000000, 1); r.clear(); r.render(S, cam);
    let src = main; const asp = G.W / G.H;
    const useAO = G.ao && (p.ao ?? 1) > 0;
    if (useAO) {
      ao.u.tD.value = main.depthTexture; ao.u.iP.value.copy(cam.projectionMatrixInverse); ao.u.px.value.set(1 / G.W, 1 / G.H); ao.u.rad.value = p.aoR ?? .5; ao.u.sc.value = .5 / Math.tan(cam.fov * Math.PI / 360) / asp; ao.u.asp.value = asp; ao.to(aoA);
      aoBlur.u.tA.value = aoA.texture; aoBlur.u.tD.value = main.depthTexture; aoBlur.u.px.value.set(2 / G.W, 2 / G.H); aoBlur.to(aoB);
    }
    const oT = useAO ? aoB.texture : white, K = p.ao ?? 1;
    if (G.dof && p.dof) {
      const u = dof.u; u.tA.value = main.texture; u.tD.value = main.depthTexture; u.tO.value = oT; u.nf.value.set(cam.near, cam.far); u.foc.value = p.focus ?? 5; u.amt.value = p.dof; u.mx.value = p.dofMax ?? .011; u.asp.value = asp; u.aoK.value = K; dof.to(work); src = work;
    } else if (useAO) { mulAO.u.tA.value = main.texture; mulAO.u.tO.value = oT; mulAO.u.aoK.value = K; mulAO.to(work); src = work; }
    let bT = black;
    if (p.bloom) {
      let s = src; bl.forEach((t, i) => { down.u.tA.value = s.texture; down.u.px.value.set(1 / s.width, 1 / s.height); down.u.first.value = i ? 0 : 1; down.u.thr.value = p.thr ?? 1.25; down.to(t); s = t; });
      let q = bl[5]; for (let i = 4; i >= 0; i--) { up.u.tA.value = q.texture; up.u.tB.value = bl[i].texture; up.u.px.value.set(1 / q.width, 1 / q.height); up.to(bu[i]); q = bu[i]; } bT = q.texture;
    }
    const u = grade.u; u.tA.value = src.texture; u.tB.value = bT; u.blo.value = (p.bloom || 0) * .3; u.exp_.value = p.exp ?? 1; u.sat.value = p.sat ?? 1; u.con.value = p.con ?? 1; u.vig.value = p.vig ?? .2; u.raw.value = p.raw || 0; u.fade.value = p.fade || 0; u.fadeC.value.set(...(p.fadeC || [0, 0, 0]));
    grade.to(target);
  };
  G.one = (a) => { draw(a.S, a.cam, a.post, null); };
  G.two = (a, b, m) => {
    draw(a.S, a.cam, a.post, outA); draw(b.S, b.cam, b.post, outB);
    const u = mix.u; u.tA.value = outA.texture; u.tB.value = outB.texture; u.mode.value = m.mode; u.k.value = m.k; u.asp.value = G.W / G.H; if (m.rc) u.rc.value.set(...m.rc); u.soft.value = m.soft ?? 1; mix.to(null);
  };
  G.env = (top, mid, bot, lamps = []) => { // image based light from a gradient room with soft boxes
    const S = new THREE.Scene(); const g = new THREE.SphereGeometry(20, 32, 24);
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { a: { value: new THREE.Color(...top) }, b: { value: new THREE.Color(...mid) }, c: { value: new THREE.Color(...bot) } }, vertexShader: `varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `varying vec3 p; uniform vec3 a,b,c; void main(){ gl_FragColor=vec4(p.y>0.?mix(b,a,smoothstep(0.,.8,p.y)):mix(b,c,smoothstep(0.,.5,-p.y)),1.); }` });
    S.add(new THREE.Mesh(g, m));
    for (const [x, y, z, w, h, k, col] of lamps) { const c = new THREE.Color(col || '#fff').multiplyScalar(k); const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); q.position.set(x, y, z); q.lookAt(0, 0, 0); S.add(q); }
    const P = new THREE.PMREMGenerator(r); const t = P.fromScene(S, .03).texture; P.dispose(); return t;
  };
  return G;
}
