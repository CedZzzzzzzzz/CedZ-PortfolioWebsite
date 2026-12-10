/** Lit, coloured triangles; also draws flat part-id colours for picking. */
export const SCENE_VERTEX = `
attribute vec3 aPos;
attribute vec3 aNor;
attribute vec4 aCol;
uniform mat4 uVP;
uniform vec3 uOff;
uniform float uScale;
varying vec3 vN;
varying vec4 vC;
varying vec3 vW;
void main() {
  vec3 w = aPos * uScale + uOff;
  vW = w;
  vN = aNor;
  vC = aCol;
  gl_Position = uVP * vec4(w, 1.0);
}`

export const SCENE_FRAGMENT = `
precision highp float;
varying vec3 vN;
varying vec4 vC;
varying vec3 vW;
uniform vec3 uEye;
uniform vec3 uLight;
uniform vec3 uAccent;
uniform vec3 uBg;
uniform float uHighlight;
uniform float uDim;
uniform float uBlueprint;
uniform float uPick;
uniform vec3 uPickColor;
void main() {
  if (uPick > 0.5) { gl_FragColor = vec4(uPickColor, 1.0); return; }
  vec3 N = normalize(vN);
  vec3 V = normalize(uEye - vW);
  if (dot(N, V) < 0.0) N = -N;
  float diffuse = max(dot(N, uLight), 0.0);
  float shine = min(vC.a, 1.0);
  vec3 H = normalize(uLight + V);
  float spec = pow(max(dot(N, H), 0.0), mix(10.0, 70.0, shine)) * shine;
  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  vec3 c = vC.rgb * (0.2 + 0.14 * N.y + 0.85 * diffuse) + vec3(0.55) * spec + uAccent * rim * 0.22;
  if (vC.a > 1.5) c = vC.rgb * 1.15 + vC.rgb * rim;
  if (uBlueprint > 0.5) c = mix(uBg, uAccent, 0.035 + 0.2 * rim + 0.05 * diffuse);
  c = mix(c, uAccent, uHighlight * 0.22) + uAccent * uHighlight * rim * 0.5;
  c = mix(c, uBg, uDim * 0.72);
  gl_FragColor = vec4(c, 1.0);
}`

/** Part outlines. */
export const LINE_VERTEX = `
attribute vec3 aPos;
uniform mat4 uVP;
uniform vec3 uOff;
uniform float uScale;
void main() { gl_Position = uVP * vec4(aPos * uScale + uOff, 1.0); }`

export const LINE_FRAGMENT = `
precision mediump float;
uniform vec4 uColor;
void main() { gl_FragColor = uColor; }`

/** Floor: soft contact shadow plus a grid that fades out. */
export const GROUND_VERTEX = `
attribute vec2 aQuad;
uniform mat4 uVP;
uniform float uY;
uniform float uSize;
varying vec2 vP;
void main() {
  vP = aQuad * uSize;
  gl_Position = uVP * vec4(vP.x, uY, vP.y, 1.0);
}`

export const GROUND_FRAGMENT = `
precision highp float;
varying vec2 vP;
uniform float uSize;
uniform float uShadow;
uniform float uStep;
uniform vec3 uGrid;
void main() {
  float fade = 1.0 - smoothstep(0.35, 1.0, length(vP) / uSize);
  float shadow = exp(-pow(length(vP) / uShadow, 2.0) * 2.2) * 0.6;
  vec2 f = abs(fract(vP / uStep) - 0.5);
  float grid = step(0.47, max(f.x, f.y)) * 0.22 * fade;
  float a = clamp(shadow + grid, 0.0, 1.0);
  vec3 c = mix(uGrid, vec3(0.0), shadow / (shadow + grid + 1e-4));
  gl_FragColor = vec4(c, a);
}`

/** Halftone dots (mode 1) or ASCII glyphs (mode 2) sampled from the rendered scene. */
export const POST_VERTEX = `
attribute vec2 aQuad;
void main() { gl_Position = vec4(aQuad, 0.0, 1.0); }`

export const POST_FRAGMENT = `
precision highp float;
uniform sampler2D uScene;
uniform sampler2D uGlyphs;
uniform vec2 uResolution;
uniform float uMode;
uniform float uCell;
uniform vec3 uBg;
void main() {
  vec2 p = gl_FragCoord.xy;
  vec2 cell = uMode > 1.5 ? vec2(uCell * 0.6, uCell) : vec2(uCell);
  vec2 centre = (floor(p / cell) + 0.5) * cell;
  vec4 s = texture2D(uScene, centre / uResolution);
  vec3 col = s.a > 0.0 ? s.rgb / s.a : vec3(0.0);
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  float ink;
  if (uMode < 1.5) {
    float radius = sqrt(clamp(lum * 1.3, 0.0, 1.0)) * uCell * 0.56;
    ink = smoothstep(radius + 0.8, radius - 0.8, length(p - centre));
  } else {
    float glyph = s.a > 0.5 ? 1.0 + floor(clamp(lum * 1.35, 0.0, 0.999) * 9.0) : 0.0;
    vec2 local = fract(p / cell);
    ink = texture2D(uGlyphs, vec2((glyph + local.x) / 10.0, local.y)).a;
  }
  gl_FragColor = vec4(mix(uBg, min(col * 1.35 + 0.05, 1.0), ink * s.a), 1.0);
}`
