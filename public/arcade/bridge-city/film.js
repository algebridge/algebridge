// Bridge City film pass: what a camera adds to the picture after the city is drawn. A soft glow around
// bright things (the sun on white walls, lamps, lit windows, signs), a gentle color grade with warm lights and
// cool shadows, and darker corners. It works on a copy of the finished frame, so the city itself draws exactly
// as it does without it, edges stay smooth, and turning it off (slow machines do, see Q in game.js) costs nothing.
import * as THREE from "../vendor/three.module.min.js";

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const mat = (frag, uniforms) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, toneMapped: false });

export function createFilm(renderer) {
  const size = new THREE.Vector2();
  let w = 0, h = 0, copy = null, T = [];
  // one triangle that covers the screen
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
  const quad = new THREE.Mesh(geo, null); quad.frustumCulled = false;
  const stage = new THREE.Scene(); stage.add(quad);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  // keeps only what is brighter than `thr`, shrinking the frame as it goes (four taps, so nothing flickers)
  const bright = mat(`varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 px; uniform float thr;
    void main(){ vec3 c = (texture2D(tSrc, vUv + px * vec2(-1.0, -1.0)).rgb + texture2D(tSrc, vUv + px * vec2(1.0, -1.0)).rgb + texture2D(tSrc, vUv + px * vec2(-1.0, 1.0)).rgb + texture2D(tSrc, vUv + px * vec2(1.0, 1.0)).rgb) * 0.25;
      float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(thr, thr + 0.22, l), 1.0); }`,
    { tSrc: { value: null }, px: { value: new THREE.Vector2() }, thr: { value: 0.8 } });
  // a blur along one direction; run across, then down
  const blur = mat(`varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 dir;
    void main(){ vec3 c = texture2D(tSrc, vUv).rgb * 0.227;
      c += (texture2D(tSrc, vUv + dir * 1.385).rgb + texture2D(tSrc, vUv - dir * 1.385).rgb) * 0.316;
      c += (texture2D(tSrc, vUv + dir * 3.231).rgb + texture2D(tSrc, vUv - dir * 3.231).rgb) * 0.0703;
      gl_FragColor = vec4(c, 1.0); }`,
    { tSrc: { value: null }, dir: { value: new THREE.Vector2() } });
  const final = mat(`varying vec2 vUv; uniform sampler2D tSrc, tGlowA, tGlowB; uniform float glow, night, grade;
    void main(){ vec3 c = texture2D(tSrc, vUv).rgb;
      vec3 g = texture2D(tGlowA, vUv).rgb * 0.6 + texture2D(tGlowB, vUv).rgb * 0.8;
      // glow is laid on like light on film: it can lift a pixel toward white but never past it
      c = 1.0 - (1.0 - c) * (1.0 - clamp(g * glow, 0.0, 1.0));
      float l = dot(c, vec3(0.299, 0.587, 0.114));
      // a little more color and a slightly steeper curve
      vec3 k = mix(vec3(l), c, 1.0 + 0.14 * grade);
      k = mix(k, k * k * (3.0 - 2.0 * k), 0.22 * grade);
      // cool shadows, warm lights
      k += (mix(vec3(-0.012, 0.0, 0.022), vec3(0.02, 0.008, -0.02), smoothstep(0.15, 0.85, l))) * grade * (1.0 - 0.5 * night);
      // darker corners
      vec2 q = vUv - 0.5; k *= 1.0 - dot(q, q) * (0.34 + 0.16 * night) * grade;
      gl_FragColor = vec4(k, 1.0); }`,
    { tSrc: { value: null }, tGlowA: { value: null }, tGlowB: { value: null }, glow: { value: 0.5 }, night: { value: 0 }, grade: { value: 1 } });

  const target = (ww, hh) => new THREE.WebGLRenderTarget(Math.max(2, ww), Math.max(2, hh), { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const resize = () => {
    renderer.getDrawingBufferSize(size);
    if (size.x === w && size.y === h) return;
    w = size.x; h = size.y;
    if (copy) copy.dispose();
    for (const t of T) t.dispose();
    copy = new THREE.FramebufferTexture(w, h);
    copy.minFilter = copy.magFilter = THREE.LinearFilter;
    // two sizes of glow: a tight one (a quarter of the frame) and a wide one (an eighth), each with a spare to blur into
    T = [target(w >> 2, h >> 2), target(w >> 2, h >> 2), target(w >> 3, h >> 3), target(w >> 3, h >> 3)];
  };
  const pass = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(stage, cam); };

  const film = {
    on: true,
    /** Draws the scene, then the film pass over it. night: 0 by day to 1 at night. */
    render(scene, camera, night = 0) {
      renderer.info.reset();
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
      if (!film.on) return;
      resize();
      renderer.copyFramebufferToTexture(copy);
      const [a, b, c, d] = T;
      // by day only the very brightest things glow; at night lamps and windows do, so the bar drops
      bright.uniforms.tSrc.value = copy; bright.uniforms.px.value.set(1 / w, 1 / h); bright.uniforms.thr.value = 0.8 - 0.12 * night;
      pass(bright, a);
      blur.uniforms.tSrc.value = a.texture; blur.uniforms.dir.value.set(1 / a.width, 0); pass(blur, b);
      blur.uniforms.tSrc.value = b.texture; blur.uniforms.dir.value.set(0, 1 / a.height); pass(blur, a);
      blur.uniforms.tSrc.value = a.texture; blur.uniforms.dir.value.set(1 / c.width, 0); pass(blur, d);
      blur.uniforms.tSrc.value = d.texture; blur.uniforms.dir.value.set(0, 1 / c.height); pass(blur, c);
      final.uniforms.tSrc.value = copy; final.uniforms.tGlowA.value = a.texture; final.uniforms.tGlowB.value = c.texture;
      final.uniforms.glow.value = 0.5 + 0.25 * night; final.uniforms.night.value = night;
      pass(final, null);
    },
    final,
  };
  renderer.info.autoReset = false; // one frame is several draws now; the counters are reset once, at its start
  return film;
}
