#version 300 es
precision highp float;
precision highp int;
float lisse(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
vec2 lisse(vec2 a, vec2 b, vec2 x) { vec2 t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
vec3 lisse(vec3 a, vec3 b, vec3 x) { vec3 t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
vec4 lisse(vec4 a, vec4 b, vec4 x) { vec4 t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
struct Uniforms {
vec2 size;
float time;
float beat;
float energy;
float bass;
float left;
float right;
vec4 accent;
vec4 second;
vec4 back;
vec4 look;
vec4 photo;
vec4 drift;
vec4 subject;
vec4 bands[16];
vec4 wave[64];
vec4 layer;
vec4 shape;
vec4 level1_;
vec4 level2_[2];
vec4 onset;
vec4 notes[3];
vec4 place;
vec4 track;
vec4 walk;
vec4 peaks[16];
vec4 go;
vec4 ground;
vec4 eye;
vec4 side;
vec4 up;
vec4 ahead;
mat4x4 view;
mat4x4 before;
vec4 sky;
vec4 land;
};
struct Out {
vec4 pos;
vec2 uv;
};
struct Glyph {
vec4 at;
vec4 source;
};
struct Words {
vec4 size;
vec4 place;
vec4 life;
vec4 low;
vec4 mode;
vec4 card;
vec4 rows[3];
uvec4 cols[12];
Glyph glyphs[40];
};
struct Hit {
float d;
int i;
vec2 q;
};
const float TAU = 6.2831855;
const bool PAINTED = false;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
uniform highp sampler2D _group_1_binding_0_fs;
layout(std140) uniform Words_block_1Fragment { Words _group_1_binding_2_fs; };
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float hash(vec2 p) {
uint h = 0u;
uvec2 q_3 = uvec2(ivec2(floor((p * 16.0))));
h = ((q_3.x * 1597334677u) ^ (q_3.y * 3812015801u));
uint _e14 = h;
uint _e15 = h;
h = ((_e14 ^ (_e15 >> 16u)) * 2246822519u);
uint _e21 = h;
uint _e22 = h;
h = ((_e21 ^ (_e22 >> 13u)) * 3266489917u);
uint _e28 = h;
uint _e29 = h;
return (float((_e28 ^ (_e29 >> 16u))) / 4294967300.0);
}
float noise(vec2 p_1) {
vec2 i_4 = floor(p_1);
vec2 f = fract(p_1);
vec2 s = ((f * f) * (vec2(3.0) - (2.0 * f)));
float _e10 = hash(i_4);
float _e15 = hash((i_4 + vec2(1.0, 0.0)));
float _e22 = hash((i_4 + vec2(0.0, 1.0)));
float _e27 = hash((i_4 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s.x), mix(_e22, _e27, s.x), s.y);
}
float fbm(vec2 q_1) {
vec2 p_2 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i_1 = 0;
p_2 = q_1;
float _e9 = _group_0_binding_0_fs.shape.z;
int n_1 = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i_1;
i_1 = (_e36 + 1);
}
loop_init = false;
int _e17 = i_1;
if ((_e17 < n_1)) {
} else {
break;
}
{
float _e19 = v;
float _e20 = a;
vec2 _e21 = p_2;
float _e22 = noise(_e21);
v = (_e19 + (_e20 * _e22));
vec2 _e25 = p_2;
p_2 = ((_e25 * 2.03) + vec2(17.0, 9.0));
float _e32 = a;
a = (_e32 * 0.5);
}
}
float _e38 = v;
return _e38;
}
vec3 hue(float h_1) {
return clamp((abs(((fract(vec3(h_1, (h_1 + 0.6667), (h_1 + 0.3333))) * 6.0) - vec3(3.0))) - vec3(1.0)), vec3(0.0), vec3(1.0));
}
vec4 dither(vec3 c_1, vec2 uv) {
vec2 _e4 = _group_0_binding_0_fs.size;
float _e8 = _group_0_binding_0_fs.time;
float _e11 = hash(((uv * _e4) + vec2(_e8)));
return vec4((c_1 + vec3(((_e11 - 0.5) / 255.0))), 1.0);
}
mat2x2 rot(float a_1) {
return mat2x2(vec2(cos(a_1), sin(a_1)), vec2(-(sin(a_1)), cos(a_1)));
}
float ratio() {
float _e3 = _group_0_binding_0_fs.size.x;
float _e7 = _group_0_binding_0_fs.size.y;
return (_e3 / _e7);
}
float vignette(vec2 uv_1, float k_1) {
return (1.0 - (k_1 * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
float kick(float k_2) {
float _e4 = _group_1_binding_2_fs.low.y;
float _e11 = _group_1_binding_2_fs.low.z;
float _e20 = _group_1_binding_2_fs.mode.z;
return ((exp((-(_e4) * k_2)) * (0.5 + (0.5 * _e11))) * _e20);
}
float level() {
float _e3 = _group_1_binding_2_fs.low.w;
return _e3;
}
float steps(float k_3) {
float _e4 = _group_1_binding_2_fs.low.x;
float _e10 = _group_1_binding_2_fs.low.y;
return ((_e4 + 1.0) - exp((-(_e10) * k_3)));
}
int count() {
float _e3 = _group_1_binding_2_fs.size.x;
return int(_e3);
}
vec3 lively(vec3 c_2) {
return (c_2 / vec3(max(max(c_2.x, max(c_2.y, c_2.z)), 0.02)));
}
vec3 one() {
vec4 _e2 = _group_0_binding_0_fs.accent;
vec3 _e4 = lively(_e2.xyz);
return _e4;
}
vec3 two() {
vec4 _e2 = _group_0_binding_0_fs.second;
vec3 _e4 = lively(_e2.xyz);
return _e4;
}
float px() {
float _e3 = _group_0_binding_0_fs.size.y;
float _e7 = _group_1_binding_2_fs.place.z;
return (1.0 / (_e3 * _e7));
}
float letter(int i_2, vec2 q_2) {
Glyph g = _group_1_binding_2_fs.glyphs[i_2];
vec2 c_9 = clamp(q_2, -(g.at.zw), g.at.zw);
vec2 e_1 = (vec2(0.5) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
vec2 t_1 = clamp((g.source.xy + ((((c_9 / g.at.zw) * 0.5) + vec2(0.5)) * g.source.zw)), (g.source.xy + e_1), ((g.source.xy + g.source.zw) - e_1));
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2(t_1), 0.0);
return (_e45.x + length((q_2 - c_9)));
}
int column(int row, float x) {
vec4 r_4 = _group_1_binding_2_fs.rows[row];
int c_10 = ((row * 64) + min(max(int(((x - r_4.z) * r_4.w)), 0), 63));
uint _e27 = _group_1_binding_2_fs.cols[(c_10 / 16)][((c_10 / 4) % 4)];
return int(((_e27 >> uint(((c_10 % 4) * 8))) & 255u));
}
vec4 pose(int i_3) {
return vec4(0.0, 0.0, 0.0, 1.0);
}
Hit within(vec2 p_3, float far) {
Hit best = Hit(0.0, 0, vec2(0.0));
int first = 0;
int r = 1;
int l = 0;
int t = 0;
bool local = false;
best = Hit(far, 0, vec2(9.0));
float _e10 = _group_1_binding_2_fs.life.w;
int n_2 = int(_e10);
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e39 = r;
r = (_e39 + 1);
}
loop_init_1 = false;
int _e16 = r;
if ((_e16 < n_2)) {
} else {
break;
}
{
int _e21 = r;
float _e24 = _group_1_binding_2_fs.rows[_e21].x;
int _e30 = first;
float _e33 = _group_1_binding_2_fs.rows[_e30].x;
if ((abs((p_3.y - _e24)) < abs((p_3.y - _e33)))) {
int _e37 = r;
first = _e37;
}
}
}
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e128 = l;
l = (_e128 + 1);
}
loop_init_2 = false;
int _e43 = l;
if ((_e43 < n_2)) {
} else {
break;
}
{
int _e45 = first;
int _e46 = l;
int row_1 = ((_e45 + _e46) % n_2);
vec4 r_5 = _group_1_binding_2_fs.rows[row_1];
float _e62 = best.d;
if ((((abs((p_3.y - r_5.x)) - r_5.y) - 0.2) >= _e62)) {
continue;
}
int _e65 = column(row_1, p_3.x);
t = 0;
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e125 = t;
t = (_e125 + 1);
}
loop_init_3 = false;
int _e68 = t;
if ((_e68 < 3)) {
} else {
break;
}
{
int _e71 = t;
int _e75 = t;
int i_5 = ((_e65 + (_e71 & 1)) - (_e75 >> 1u));
if (!((i_5 < 0))) {
int _e84 = count();
local = (i_5 >= _e84);
} else {
local = true;
}
bool _e87 = local;
if (_e87) {
continue;
}
vec4 g_1 = _group_1_binding_2_fs.glyphs[i_5].at;
vec4 _e93 = pose(i_5);
mat2x2 _e96 = rot(-(_e93.z));
vec2 q_4 = ((_e96 * ((p_3 - g_1.xy) - _e93.xy)) / vec2(_e93.w));
float _e115 = best.d;
if (((length(max((abs(q_4) - g_1.zw), vec2(0.0))) * _e93.w) >= _e115)) {
continue;
}
float _e117 = letter(i_5, q_4);
float d_5 = (_e117 * _e93.w);
float _e121 = best.d;
if ((d_5 < _e121)) {
best = Hit(d_5, i_5, q_4);
}
}
}
}
}
Hit _e130 = best;
return _e130;
}
Hit word(vec2 p_4) {
Hit _e2 = within(p_4, 100.0);
return _e2;
}
vec2 slope(Hit h_2) {
vec2 e_2 = vec2(0.016, 0.0);
float _e8 = letter(h_2.i, (h_2.q + e_2.xy));
float _e13 = letter(h_2.i, (h_2.q - e_2.xy));
float _e19 = letter(h_2.i, (h_2.q + e_2.yx));
float _e24 = letter(h_2.i, (h_2.q - e_2.yx));
vec2 g_2 = (vec2((_e8 - _e13), (_e19 - _e24)) / vec2((2.0 * e_2.x)));
vec4 _e33 = pose(h_2.i);
mat2x2 _e35 = rot(_e33.z);
return (_e35 * g_2);
}
vec3 bevel(Hit h_3, float r_1) {
bool local_1 = false;
float t_2 = clamp((1.0 + (h_3.d / r_1)), 0.0, 1.0);
if (!((t_2 <= 0.0))) {
local_1 = (h_3.d > r_1);
} else {
local_1 = true;
}
bool _e17 = local_1;
if (_e17) {
return vec3(0.0, 0.0, 1.0);
}
vec2 _e22 = slope(h_3);
return normalize(vec3(((_e22 * t_2) * 1.5), 1.0));
}
vec3 eye(vec2 p_5) {
return normalize(vec3((-(p_5) * 0.22), 1.0));
}
float gloss(vec3 n, vec3 v_1, vec3 l_1, float rough) {
vec3 h_4 = normalize((l_1 + v_1));
float a_2 = (rough * rough);
float nh = max(dot(n, h_4), 0.0);
float lh = max(dot(l_1, h_4), 0.1);
float q_5 = (((nh * nh) * ((a_2 * a_2) - 1.0)) + 1.0);
return min((((((a_2 * a_2) / (q_5 * q_5)) * max(dot(n, l_1), 0.0)) * 0.25) / ((lh * lh) * (rough + 0.5))), 6.0);
}
vec3 lamp() {
float _e2 = _group_0_binding_0_fs.time;
float _e6 = steps(3.0);
float a_3 = (0.55 * sin(((_e2 * 0.45) + (_e6 * 0.55))));
return normalize(vec3((-0.45 + a_3), -0.75, 0.75));
}
float ground() {
return 0.8;
}
vec3 stars(vec2 uv_2) {
vec3 c_3 = vec3(0.0);
int l_2 = 0;
vec4 _e3 = _group_0_binding_0_fs.back;
vec3 _e7 = two();
float _e10 = ratio();
float _e19 = fbm((((uv_2 * vec2(_e10, 1.0)) * 3.0) + vec2(4.0)));
float _e21 = level();
c_3 = ((_e3.xyz * 0.1) + (((_e7 * 0.05) * _e19) * (0.6 + (0.8 * _e21))));
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e95 = l_2;
l_2 = (_e95 + 1);
}
loop_init_4 = false;
int _e31 = l_2;
if ((_e31 < 3)) {
} else {
break;
}
{
int _e34 = l_2;
float n_3 = (14.0 + (16.0 * float(_e34)));
float _e43 = ratio();
int _e48 = l_2;
vec2 q_6 = ((((uv_2 - vec2(0.5)) * vec2(_e43, 1.0)) * n_3) + vec2((float(_e48) * 7.3)));
vec2 id = floor(q_6);
float _e55 = hash(id);
if ((_e55 > 0.55)) {
float _e61 = hash((id + vec2(3.0)));
float _e65 = hash((id + vec2(9.0)));
vec2 o = ((vec2(_e61, _e65) - vec2(0.5)) * 0.7);
float d_6 = (length(((fract(q_6) - vec2(0.5)) - o)) / n_3);
vec3 _e79 = c_3;
c_3 = (_e79 + ((vec3(0.8, 0.9, 1.0) * lisse(0.0022, 0.0, d_6)) * (0.3 + (0.7 * _e55))));
}
}
}
vec3 _e97 = c_3;
return _e97;
}
vec3 decor(vec2 uv_3) {
float _e1 = ground();
vec3 _e2 = stars(uv_3);
if ((uv_3.y > _e1)) {
vec4 _e7 = _group_0_binding_0_fs.back;
vec3 _e11 = two();
vec3 _e13 = hue(0.4);
float _e33 = _group_0_binding_0_fs.time;
float _e38 = noise(vec2((uv_3.x * 12.0), ((uv_3.y * 90.0) - (_e33 * 1.5))));
return ((_e7.xyz * 0.05) + (((mix(_e11, _e13, 0.5) * 0.05) * exp((-((uv_3.y - _e1)) * 9.0))) * (0.5 + _e38)));
}
if ((uv_3.y < (_e1 - 0.09))) {
return _e2;
}
float _e50 = ratio();
float _e56 = fbm(vec2(((uv_3.x * _e50) * 2.3), 4.0));
float hill = ((_e1 - 0.03) - (0.055 * _e56));
float m = lisse(hill, (hill + 0.003), uv_3.y);
vec3 _e68 = two();
return mix(_e2, (vec3(0.008, 0.012, 0.022) + ((_e68 * 0.03) * lisse(hill, _e1, uv_3.y))), m);
}
float soft(float d, float e) {
float _e2 = px();
return clamp((0.5 - (d / max(e, _e2))), 0.0, 1.0);
}
float ink(float d_1) {
float _e1 = px();
return clamp((0.5 - (d_1 / _e1)), 0.0, 1.0);
}
vec4 light(vec3 c_4) {
return vec4(c_4, 0.0);
}
vec4 upon(vec4 top, vec4 under) {
return (top + (under * (1.0 - top.w)));
}
vec4 dusk(float d_2, float r_2, float k_4) {
return vec4(0.0, 0.0, 0.0, (k_4 * exp((-(max(d_2, 0.0)) / r_2))));
}
vec4 tube(float d_3, float r_3, vec3 c_5, float power) {
float a_4 = abs(d_3);
float core = lisse(r_3, (r_3 * 0.2), a_4);
float glass = lisse((r_3 * 1.7), (r_3 * 0.8), a_4);
float glow = (0.55 * exp((-(a_4) / (r_3 * 2.6))));
return vec4((((c_5 * ((glass * 0.9) + glow)) + ((vec3(0.85) * core) * min(power, 1.0))) * power), (glass * min((power * 1.4), 1.0)));
}
vec3 halo(float d_4, vec3 c_6, float power_1) {
float a_5 = abs(d_4);
return ((c_6 * ((0.2 * exp((-(a_5) / 0.16))) + (0.08 * exp((-(a_5) / 0.5))))) * power_1);
}
vec2 place(vec2 uv_4) {
vec4 _e3 = _group_1_binding_2_fs.place;
float _e6 = ratio();
float _e13 = _group_1_binding_2_fs.place.z;
return (((uv_4 - _e3.xy) * vec2(_e6, 1.0)) / vec2(_e13));
}
vec4 effect(vec2 p_6, vec2 uv_5) {
vec3 curtain = vec3(0.0);
bool local_2 = false;
int j = 0;
vec4 ice = vec4(0.0);
float _e5 = _group_1_binding_2_fs.life.w;
int n_4 = ((_e5 > 1.5) ? 6 : 9);
float _e12 = kick(1.7);
Hit _e13 = word(p_6);
float tall = (0.25 + (2.1 * _e12));
vec2 _e23 = _group_0_binding_0_fs.size;
float _e27 = _group_0_binding_0_fs.time;
float _e30 = hash(((uv_5 * _e23) + vec2(_e27)));
float _e36 = _group_1_binding_2_fs.size.w;
if ((abs(p_6.y) < (((_e36 * 0.5) + tall) + 0.1))) {
float _e50 = _group_1_binding_2_fs.size.z;
local_2 = (abs(p_6.x) < ((_e50 * 0.5) + 0.4));
} else {
local_2 = false;
}
bool _e57 = local_2;
if (_e57) {
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e150 = j;
j = (_e150 + 1);
}
loop_init_5 = false;
int _e60 = j;
if ((_e60 < n_4)) {
} else {
break;
}
{
int _e62 = j;
float s_1 = (((float(_e62) + _e30) / float(n_4)) * tall);
float _e74 = _group_1_binding_2_fs.size.w;
if ((abs((p_6.y + s_1)) > ((_e74 * 0.5) + 0.1))) {
continue;
}
float _e87 = _group_0_binding_0_fs.time;
vec2 sway = vec2(((0.1 * s_1) * sin((((p_6.x * 2.6) + (_e87 * 1.3)) + (s_1 * 2.0)))), 0.0);
float fade = exp(((-(s_1) / tall) * 2.6));
Hit _e108 = within(((p_6 + sway) + vec2(0.0, s_1)), 0.03);
float _e111 = soft(_e108.d, 0.05);
vec3 _e112 = two();
vec3 _e113 = one();
vec3 c_11 = mix(_e112, _e113, fract((((p_6.x * 0.17) + 0.5) + (s_1 * 0.15))));
vec3 _e124 = curtain;
float _e130 = _group_0_binding_0_fs.time;
vec3 _e143 = hue(((0.38 + (0.12 * sin(((p_6.x * 0.9) + (_e130 * 0.4))))) + ((0.3 * s_1) / tall)));
curtain = (_e124 + ((mix(c_11, _e143, 0.55) * _e111) * fade));
}
}
}
float _e160 = _group_0_binding_0_fs.time;
float _e164 = noise(vec2((p_6.x * 3.0), (_e160 * 0.7)));
float folds = (0.55 + (0.45 * sin(((p_6.x * 23.0) + (3.0 * _e164)))));
vec3 _e173 = one();
vec3 c_12 = mix(_e173, vec3(1.0), 0.3);
float _e182 = px();
if ((_e13.d < _e182)) {
vec3 _e185 = bevel(_e13, 0.06);
vec3 _e186 = eye(p_6);
vec3 r_6 = reflect(-(_e186), _e185);
vec3 _e190 = hue(0.4);
vec3 _e191 = one();
float _e213 = _group_0_binding_0_fs.time;
float _e217 = noise(vec2(((p_6.x * 2.0) + (r_6.x * 2.0)), (_e213 * 0.4)));
vec3 aurora = (((mix(_e190, _e191, 0.4) * lisse(0.2, -0.8, r_6.y)) * (0.35 + (0.8 * _e12))) * (0.6 + (0.8 * _e217)));
vec3 _e235 = lamp();
float _e237 = gloss(_e185, _e186, _e235, 0.25);
float _e245 = ink(_e13.d);
ice = (vec4(((aurora + (c_12 * (0.1 + (0.2 * lisse(-0.03, 0.0, _e13.d))))) + ((vec3(1.0) * _e237) * 0.35)), 0.62) * _e245);
}
vec4 _e253 = tube(_e13.d, 0.011, c_12, (0.85 - (0.3 * _e12)));
vec4 _e254 = ice;
vec4 _e258 = dusk(_e13.d, 0.6, 0.42);
vec4 _e259 = upon(_e254, _e258);
vec4 _e260 = upon(_e253, _e259);
vec3 _e263 = halo(_e13.d, c_12, 0.7);
vec3 _e264 = curtain;
vec4 _e275 = light((_e263 + (((_e264 / vec3(float(n_4))) * folds) * (0.9 + (2.6 * _e12)))));
return (_e260 + _e275);
}
vec4 shown(vec2 uv_6) {
vec4 c_7 = vec4(0.0);
if (PAINTED) {
vec4 _e4 = effect(vec2(0.0), uv_6);
return _e4;
}
float t_3 = _group_1_binding_2_fs.life.x;
float _e20 = _group_1_binding_2_fs.place.w;
float pop = ((1.0 + (0.16 * exp((-(t_3) * 10.0)))) + (0.06 * (1.0 - _e20)));
vec2 _e26 = place(uv_6);
vec4 _e29 = effect((_e26 / vec2(pop)), uv_6);
float _e33 = _group_1_binding_2_fs.place.w;
float _e38 = _group_1_binding_2_fs.place.w;
c_7 = ((_e29 * _e33) * _e38);
vec4 _e41 = c_7;
float _e53 = c_7.w;
c_7 = vec4((_e41.xyz * (1.0 + (0.9 * exp((-(t_3) * 7.0))))), min(_e53, 1.0));
float _e58 = c_7.x;
float _e60 = c_7.y;
float _e62 = c_7.z;
float m_1 = max(_e58, max(_e60, _e62));
if ((m_1 > 1.0)) {
vec4 _e67 = c_7;
float _e83 = c_7.w;
c_7 = vec4(mix((_e67.xyz / vec3(m_1)), vec3(1.0), (1.0 - exp((-((m_1 - 1.0)) * 0.45)))), _e83);
}
vec4 _e85 = c_7;
return _e85;
}
vec3 shoulder(vec3 c_8) {
vec3 m_2 = max((c_8 - vec3(0.82)), vec3(0.0));
return (min(c_8, vec3(0.82)) + (0.18 * (vec3(1.0) - exp((-(m_2) / vec3(0.18))))));
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec2 q = vec2(0.0);
float k = 1.0;
vec4 i = vec4(0.0);
vec3 c = vec3(0.0);
if (PAINTED) {
vec4 _e3 = shown(in_.uv);
_fs2p_location0 = vec4(_e3.xyz, 1.0);
return;
}
float _e7 = ground();
q = in_.uv;
float _e13 = q.y;
if ((_e13 > _e7)) {
float _e16 = q.y;
float d_7 = (_e16 - _e7);
float _e19 = q.x;
float _e21 = q.x;
float _e25 = q.y;
float _e30 = _group_0_binding_0_fs.time;
float _e33 = noise(vec2((_e21 * 9.0), ((_e25 * 70.0) - _e30)));
q = vec2((_e19 + (((_e33 - 0.5) * 0.1) * d_7)), (_e7 - (d_7 * 1.15)));
k = (0.42 * exp((-(d_7) * 6.5)));
}
int _e53 = count();
if ((_e53 > 0)) {
vec2 _e56 = q;
vec4 _e57 = shown(_e56);
float _e58 = k;
i = (_e57 * _e58);
}
vec4 _e60 = i;
c = _e60.xyz;
float _e64 = i.w;
if ((_e64 < 0.998)) {
vec3 _e67 = c;
vec3 _e69 = decor(in_.uv);
float _e71 = i.w;
c = (_e67 + (_e69 * (1.0 - _e71)));
}
vec3 _e76 = c;
vec3 _e77 = shoulder(_e76);
float _e80 = vignette(in_.uv, 0.3);
vec4 _e83 = dither((_e77 * _e80), in_.uv);
_fs2p_location0 = _e83;
return;
}
