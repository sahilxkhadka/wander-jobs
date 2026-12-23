import * as THREE from "three"

// One flat, two-tone look for everything on stage, plus hard shadows thrown onto the floor.
export const env = {
  uLight: { value: new THREE.Vector3(300, 420, 160) }, // the sun, or the torch at night
  uShade: { value: new THREE.Color("#a98fb5") },
  uFloor: { value: new THREE.Color("#ff4f2e") },
  uCast: { value: new THREE.Color("#b98f9b") },
  uTorch: { value: new THREE.Vector3(0, 0, 5) }, // x, z, radius
  uNight: { value: 0 },
  uPool: { value: new THREE.Color("#4b47d6") },
  uGlow: { value: 0 },
}

const vert = /* glsl */ `
attribute float aTone;
#ifdef USE_INSTANCING
attribute vec3 aC2;
attribute vec4 aFx;
#endif
#ifdef ATLAS
attribute vec4 aUv;
#endif
uniform vec3 uColor; uniform vec3 uColor2;
varying vec3 vA; varying vec3 vB; varying vec3 vN; varying vec3 vW; varying vec2 vUv2; varying float vTone; varying float vY; varying vec4 vFx;
#include <common>
void main(){
  vec4 p = vec4(position, 1.); vec3 n = normal;
  vY = position.y; vTone = aTone; vFx = vec4(-99., 0., 0., 0.); vA = uColor; vB = uColor2;
  #ifdef USE_INSTANCING
    p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
    #ifdef USE_INSTANCING_COLOR
      vA = instanceColor;
    #endif
    vB = aC2; vFx = aFx;
  #endif
  vec4 w = modelMatrix * p; vW = w.xyz; vN = mat3(modelMatrix) * n;
  vUv2 = uv;
  #ifdef ATLAS
    vUv2 = aUv.xy + uv * aUv.zw;
  #endif
  gl_Position = projectionMatrix * viewMatrix * w;
}`

const frag = /* glsl */ `
uniform vec3 uLight; uniform vec3 uShade; uniform vec3 uTorch; uniform float uNight; uniform float uFlat; uniform float uGlow; uniform vec3 uGlowC;
uniform sampler2D uMap; uniform float uAlpha;
varying vec3 vA; varying vec3 vB; varying vec3 vN; varying vec3 vW; varying vec2 vUv2; varying float vTone; varying float vY; varying vec4 vFx;
void main(){
  float second = max(step(.5, vTone) * step(vTone, 1.5), step(vY, vFx.x));
  if (vFx.y > 0.) second = max(second, step(.5, fract(vY * vFx.y)) * step(vTone, .5));
  vec3 c = mix(vA, vB, second);
  if (vTone > 1.5) c = vec3(.024, .013, .035);
  #ifdef MAPPED
    vec4 t = texture2D(uMap, vUv2);
    if (t.a * uAlpha < .01) discard;
    c = t.rgb;
  #endif
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  float l = dot(n, normalize(uLight - vW)), a = fwidth(l) + .012;
  vec3 col = c * mix(uShade, vec3(1.), max(uFlat, smoothstep(-a, a, l - .04)));
  float d = distance(vW.xz, uTorch.xy);
  float pool = 1. - smoothstep(uTorch.z - .06, uTorch.z + .06, d);
  col = mix(col, col * vec3(.09, .075, .2), uNight * (1. - pool) * (1. - vFx.z));
  col = mix(col, uGlowC, uGlow * step(1.5, vTone));
  #ifdef MAPPED
    gl_FragColor = vec4(col, t.a * uAlpha);
  #else
    gl_FragColor = vec4(col, 1.);
  #endif
  #include <colorspace_fragment>
}`

export type Look = {
  color?: string
  color2?: string
  map?: THREE.Texture
  atlas?: boolean
  flat?: boolean
  side?: THREE.Side
  clear?: boolean
}
export const poster = (o: Look = {}) =>
  new THREE.ShaderMaterial({
    vertexShader: vert,
    fragmentShader: frag,
    side: o.side ?? THREE.FrontSide,
    transparent: !!o.clear,
    depthWrite: !o.clear,
    defines: { ...(o.map ? { MAPPED: 1 } : {}), ...(o.atlas ? { ATLAS: 1 } : {}) },
    uniforms: {
      uLight: env.uLight,
      uShade: env.uShade,
      uTorch: env.uTorch,
      uNight: env.uNight,
      uColor: { value: new THREE.Color(o.color ?? "#ffffff") },
      uColor2: { value: new THREE.Color(o.color2 ?? "#ffffff") },
      uFlat: { value: o.flat ? 1 : 0 },
      uMap: { value: o.map ?? null },
      uAlpha: { value: 1 },
      uGlow: { value: 0 },
      uGlowC: { value: new THREE.Color("#ffffff") },
    },
  })

// Everything squashed flat onto the floor along the light. The stencil keeps overlaps from getting darker.
const cast = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: THREE.DoubleSide,
  blending: THREE.CustomBlending,
  blendSrc: THREE.ZeroFactor,
  blendDst: THREE.SrcColorFactor,
  blendEquation: THREE.AddEquation,
  stencilWrite: true,
  stencilFunc: THREE.NotEqualStencilFunc,
  stencilRef: 1,
  stencilZPass: THREE.ReplaceStencilOp,
  uniforms: { uLight: env.uLight, uCast: env.uCast },
  vertexShader: /* glsl */ `uniform vec3 uLight; varying float vH; void main(){
    vec4 p = vec4(position, 1.);
    #ifdef USE_INSTANCING
      p = instanceMatrix * p;
    #endif
    vec4 w = modelMatrix * p; vH = w.y; float h = min(max(w.y, 0.), uLight.y * .9);
    w.xz = uLight.xz + (w.xz - uLight.xz) * (uLight.y / (uLight.y - h)); w.y = .012;
    gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: /* glsl */ `uniform vec3 uCast; varying float vH; void main(){ if (vH < -.02) discard; gl_FragColor = vec4(uCast, 1.);
#include <colorspace_fragment>
}`,
})
export function shadowOf<T extends THREE.Mesh>(m: T, shape = m.geometry as THREE.BufferGeometry): THREE.Mesh {
  let s: THREE.Mesh
  if (m instanceof THREE.InstancedMesh) {
    const i = new THREE.InstancedMesh(shape, cast, 0)
    i.instanceMatrix = m.instanceMatrix
    i.count = m.count
    i.onBeforeRender = () => {
      i.count = m.count
    }
    s = i
  } else s = new THREE.Mesh(shape, cast)
  s.frustumCulled = false
  s.renderOrder = 3
  m.frustumCulled = false
  m.add(s)
  return s
}

export const floorMat = new THREE.ShaderMaterial({
  uniforms: { uFloor: env.uFloor, uPool: env.uPool, uTorch: env.uTorch, uNight: env.uNight },
  vertexShader: `varying vec2 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `uniform vec3 uFloor; uniform vec3 uPool; uniform vec3 uTorch; uniform float uNight; varying vec2 vP; void main(){
    float d = distance(vP, uTorch.xy), a = fwidth(d);
    gl_FragColor = vec4(mix(uFloor, uPool, uNight * (1. - smoothstep(uTorch.z - a, uTorch.z + a, d))), 1.);
    #include <colorspace_fragment>
  }`,
})

const m4 = new THREE.Matrix4()
export const at = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
    new THREE.Vector3(sx, sy, sz),
  )
// Tags a piece of geometry with the colour slot it uses: 0 main, 1 second, 2 ink (or glow).
export const piece = (g: THREE.BufferGeometry, tone = 0, m: THREE.Matrix4 = m4) => {
  const n = g.index ? g.toNonIndexed() : g.clone()
  const c = n.attributes.position.count
  n.applyMatrix4(m)
  n.setAttribute("aTone", new THREE.BufferAttribute(new Float32Array(c).fill(tone), 1))
  if (!n.attributes.uv) n.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(c * 2), 2))
  for (const k of Object.keys(n.attributes)) {
    if (!["position", "normal", "uv", "aTone"].includes(k)) n.deleteAttribute(k)
  }
  return n
}
