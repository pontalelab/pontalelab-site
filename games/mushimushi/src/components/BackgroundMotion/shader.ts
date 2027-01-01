export const VERTEX = `
attribute vec2 p;
varying vec2 screen;
void main() {
  screen = vec2(p.x * .5 + .5, .5 - p.y * .5);
  gl_Position = vec4(p, 0., 1.);
}`

/** uv は元の絵の左上が (0,0)。mask は 赤=水、緑=ゆれ、青=雲の影 */
export const FRAGMENT = `
precision highp float;
varying vec2 screen;
uniform sampler2D picture;
uniform sampler2D mask;
uniform vec2 crop;      // 画面に見えている絵の割合（CSS の cover と同じ）
uniform float t;
uniform float water, glint, ripple, sway, cloudShadow;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x),
             mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
}

// 波の輪。x=まんなかからの向きつきの傾き、yは横長につぶす
vec3 ring(vec2 uv, float slot) {
  float life = 6.5;
  float clock = t / life + slot * .5;
  float n = floor(clock), age = fract(clock) * life;
  if (age > 3.4) return vec3(0.);
  vec2 center = vec2(.36 + .3 * hash(vec2(n, slot + 1.)), .60 + .14 * hash(vec2(n, slot + 7.)));
  vec2 d = (uv - center) * vec2(1.5, 4.2);
  float r = length(d), front = age * .05;
  float wave = sin((r - front) * 190.) * exp(-pow((r - front + .012) * 46., 2.));
  return vec3(normalize(d + 1e-5) * wave, wave) * smoothstep(3.4, .6, age) * smoothstep(0., .25, age);
}

void main() {
  vec2 uv = (screen - .5) * crop + .5;
  vec3 m = texture2D(mask, uv).rgb;
  vec2 move = vec2(0.);

  // 風：強まったり弱まったりしながら、左から右へ渡っていく
  float gust = .45 + .55 * noise(vec2(uv.x * 2.2 - t * .22, t * .05));
  float leaf = sin(t * 1.5 + uv.x * 26. + uv.y * 9.) + .5 * sin(t * 2.7 + uv.x * 61. - uv.y * 37.);
  move += vec2(.0016, .0005) * leaf * gust * m.g * sway;

  // 水：遠くは細かく、手前は大きく
  float depth = clamp((uv.y - .53) / .25, 0., 1.);
  float fine = mix(330., 120., depth);
  float w = sin(uv.y * fine - t * 1.5 + 2.5 * noise(uv * vec2(9., 30.) + t * .12))
          + .6 * sin(uv.y * fine * .57 + uv.x * 21. + t * 1.1);
  vec2 waterMove = vec2(.0009 + .0021 * depth, .0004) * w * water;
  vec3 rings = (ring(uv, 0.) + ring(uv, 1.)) * ripple;
  waterMove += rings.xy * vec2(.0026, .0014);
  waterMove *= m.r;
  // 岸の色を水に引きこまない
  waterMove *= smoothstep(.15, .7, texture2D(mask, uv + waterMove).r);
  move += waterMove;

  vec3 c = texture2D(picture, uv + move).rgb;
  float light = dot(c, vec3(.3, .59, .11));
  c += m.r * rings.z * .075;

  // きらめき：明るい水面に、横へ細くのびた光がちらちらする
  float row = floor(uv.y * 400.);
  vec2 cell = vec2(uv.x * 72. + hash(vec2(row, 3.)) * 9., uv.y * 400.);
  float seed = hash(floor(cell));
  float shine = pow(max(0., sin(t * (.7 + seed * 1.3) + seed * 40.)), 10.) * step(.8, seed);
  vec2 q = abs(fract(cell) - .5) * 2.;
  shine *= pow(max(0., 1. - q.x), 1.4) * smoothstep(1. - q.x * .6, 0., q.y);
  c += m.r * glint * shine * smoothstep(.45, .75, light) * .55;

  // 雲の影
  float cloud = smoothstep(.45, .8, noise(uv * vec2(2.4, 4.) + vec2(-t * .035, 0.)));
  c *= 1. - .1 * cloud * m.b * cloudShadow * (1. - .5 * m.r);

  gl_FragColor = vec4(c, 1.);
}`
