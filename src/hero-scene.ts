import * as THREE from "three";
import { isMotionEnabled, subscribeToMotion } from "./motion-preference";

// A continuously deforming metallic surface, lit in the shader rather than a
// translated background image. The HTML gradient remains the WebGL fallback.
export function mountHeroScene(host: HTMLElement) {
  const hero = host.closest<HTMLElement>(".hero");
  if (!hero) throw new Error("The hero atmosphere must be inside .hero");
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: false,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  host.append(canvas);
  const uniforms = {
    uTime: { value: 0 },
    uAspect: { value: 1 },
    uLight: { value: 0 },
    uPointer: { value: new THREE.Vector2() },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position,1.0);}`,
    fragmentShader: `
      precision highp float;
      varying vec2 vUv;
      uniform float uTime, uAspect, uLight;
      uniform vec2 uPointer;
      float surface(vec2 p) {
        float t=uTime*.32;
        p.x += sin(p.y*1.35+t)*.48;
        return sin(p.x*3.8+p.y*1.1+t)*.48
          + sin(p.x*7.4-p.y*1.9-t*.8)*.17
          + sin(p.x*13.0+p.y*2.8+t*.6)*.045;
      }
      void main(){
        vec2 p=(vUv-.5)*vec2(uAspect,1.)*3.;
        p += uPointer*.12;
        float e=.012;
        float dx=(surface(p+vec2(e,0.))-surface(p-vec2(e,0.)))/(2.*e);
        float dy=(surface(p+vec2(0.,e))-surface(p-vec2(0.,e)))/(2.*e);
        vec3 n=normalize(vec3(-dx,-dy,1.));
        vec3 l=normalize(vec3(-.6,.9,1.));
        float diffuse=max(dot(n,l),0.);
        float reflection=pow(max(dot(reflect(-l,n),vec3(0.,0.,1.)),0.),16.);
        float edge=pow(1.-abs(n.z),2.);
        vec3 dark=vec3(.025,.052,.064);
        vec3 steel=vec3(.24,.38,.45);
        vec3 col=dark+steel*pow(diffuse,3.)*.85;
        col+=vec3(.68,.79,.79)*reflection*.85;
        col+=vec3(.30,.18,.10)*edge*.22;
        float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
        col+=(grain-.5)*.014;
        vec3 paper=vec3(.906,.933,.918);
        col=mix(col,mix(paper,vec3(.40,.53,.55),clamp(diffuse*.23+edge*.22+reflection*.25,0.,1.)),uLight);
        gl_FragColor=vec4(col,1.);
      }`,
  });
  const geometry = new THREE.PlaneGeometry(2, 2);
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(geometry, material));
  const camera = new THREE.Camera();
  let frame = 0,
    last = 0,
    visible = true,
    disposed = false;
  function draw() {
    renderer.render(scene, camera);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
  }
  function tick(now: number) {
    frame = 0;
    if (disposed || !visible || document.hidden || !isMotionEnabled()) return;
    if (last) uniforms.uTime.value += Math.min((now - last) / 1000, 0.05);
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    if (disposed) return;
    if (!isMotionEnabled() || !visible || document.hidden) stop();
    else if (!frame) frame = requestAnimationFrame(tick);
    host.dataset.motion = isMotionEnabled() ? "playing" : "paused";
    draw();
  }
  function resize() {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height || disposed) return;
    renderer.setSize(width, height, false);
    uniforms.uAspect.value = width / height;
    draw();
  }
  function theme() {
    uniforms.uLight.value =
      document.documentElement.dataset.theme === "light" ? 1 : 0;
    draw();
  }
  function pointer(event: PointerEvent) {
    if (!isMotionEnabled() || event.pointerType === "touch") return;
    const rect = host.getBoundingClientRect();
    uniforms.uPointer.value.set(
      (event.clientX - rect.left) / rect.width - 0.5,
      0.5 - (event.clientY - rect.top) / rect.height,
    );
  }

  const observer = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    sync();
  });
  const resizeObserver = new ResizeObserver(resize);
  const unsubscribe = subscribeToMotion(sync);
  function dispose() {
    if (disposed) return;
    disposed = true;
    stop();
    unsubscribe();
    observer.disconnect();
    resizeObserver.disconnect();
    hero?.removeEventListener("pointermove", pointer);
    document.removeEventListener("visibilitychange", sync);
    document.removeEventListener("themechange", theme);
    canvas.removeEventListener("webglcontextlost", lost);
    material.dispose();
    geometry.dispose();
    renderer.dispose();
    canvas.remove();
    delete host.dataset.ready;
  }
  function lost(event: Event) {
    event.preventDefault();
    dispose();
  }
  canvas.addEventListener("webglcontextlost", lost);
  hero.addEventListener("pointermove", pointer, { passive: true });
  document.addEventListener("visibilitychange", sync);
  document.addEventListener("themechange", theme);
  resizeObserver.observe(host);
  observer.observe(host);
  resize();
  theme();
  sync();
  host.dataset.ready = "true";
  return dispose;
}
