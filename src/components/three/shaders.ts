// 2D simplex noise: Ashima Arts / Stefan Gustavson (MIT).
const noise = /* glsl */ `
vec3 permute(vec3 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
float snoise(vec2 v){
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
  m = m*m; m = m*m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
// Ridged multifractal: sharp crests like real ranges.
float ridged(vec2 p){
  float sum = 0.0, amp = 0.55, prev = 1.0;
  for (int i = 0; i < 6; i++) {
    float n = 1.0 - abs(snoise(p));
    n *= n;
    sum += n * amp * prev;
    prev = n;
    p = p * 2.03 + vec2(17.1, 9.2);
    amp *= 0.5;
  }
  return sum;
}
`;

export const terrainVertex = /* glsl */ `
uniform float uTime;
uniform float uRise;
varying float vHeight;
varying vec3 vWorld;
varying float vDepth;
${noise}

float heightAt(vec2 xy){
  // the terrain scrolls towards the camera, so we appear to fly forward
  vec2 q = xy * 0.035 + vec2(0.0, uTime * 0.018);
  float h = ridged(q);
  // keep a valley open down the middle for the camera to fly through
  float valley = smoothstep(4.0, 30.0, abs(xy.x));
  return h * mix(3.0, 22.0, valley) * uRise;
}

void main(){
  vec3 p = position;
  p.z = heightAt(p.xy);
  vHeight = p.z;
  vec4 world = modelMatrix * vec4(p, 1.0);
  vWorld = world.xyz;
  vec4 mv = viewMatrix * world;
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`;

export const terrainFragment = /* glsl */ `
uniform vec3 uLow;
uniform vec3 uHigh;
uniform vec3 uSnow;
uniform vec3 uLine;
uniform vec3 uSky;
uniform float uFogNear;
uniform float uFogFar;
varying float vHeight;
varying vec3 vWorld;
varying float vDepth;

void main(){
  // flat-shaded facets from screen-space derivatives
  vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  vec3 sun = normalize(vec3(-0.6, 0.8, 0.35));
  float light = clamp(dot(n, sun), 0.0, 1.0);

  float h = clamp(vHeight / 18.0, 0.0, 1.0);
  vec3 rock = mix(uLow, uHigh, smoothstep(0.05, 0.6, h));
  // snow settles on high, flat-ish faces
  float snow = smoothstep(0.55, 0.75, h + n.y * 0.15);
  vec3 col = mix(rock, uSnow, snow);
  col *= 0.72 + 0.4 * light;

  // topographic contour lines, anti-aliased
  float steps = vHeight * 0.9;
  float f = abs(fract(steps) - 0.5);
  float w = fwidth(steps);
  float line = 1.0 - smoothstep(0.0, w * 1.5, 0.5 - f);
  col = mix(col, uLine, line * 0.35 * (1.0 - snow * 0.5));

  // distance fog dissolves the range into the page colour
  float fog = smoothstep(uFogNear, uFogFar, vDepth);
  col = mix(col, uSky, fog);
  gl_FragColor = vec4(col, 1.0);
}
`;

export const snowVertex = /* glsl */ `
uniform float uTime;
uniform float uPixelRatio;
attribute float aSeed;
varying float vAlpha;
void main(){
  vec3 p = position;
  float fall = mod(p.y - uTime * (0.6 + aSeed * 0.8), 30.0);
  p.y = fall - 2.0;
  p.x += sin(uTime * 0.4 + aSeed * 40.0) * 0.8;
  p.z += cos(uTime * 0.3 + aSeed * 20.0) * 0.6;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (2.0 + aSeed * 4.0) * uPixelRatio * (18.0 / -mv.z);
  vAlpha = smoothstep(60.0, 10.0, -mv.z) * (0.4 + aSeed * 0.6);
}
`;

export const snowFragment = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.1, d) * vAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(uColor, a);
}
`;
