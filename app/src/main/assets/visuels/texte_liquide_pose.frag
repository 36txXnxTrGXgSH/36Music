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
uniform highp sampler2D _group_1_binding_3_fs;
uniform highp sampler2D _group_1_binding_4_fs;
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float hash(vec2 p) {
uint h = 0u;
uvec2 q_2 = uvec2(ivec2(floor((p * 16.0))));
h = ((q_2.x * 1597334677u) ^ (q_2.y * 3812015801u));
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
vec2 i_5 = floor(p_1);
vec2 f = fract(p_1);
vec2 s = ((f * f) * (vec2(3.0) - (2.0 * f)));
float _e10 = hash(i_5);
float _e15 = hash((i_5 + vec2(1.0, 0.0)));
float _e22 = hash((i_5 + vec2(0.0, 1.0)));
float _e27 = hash((i_5 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s.x), mix(_e22, _e27, s.x), s.y);
}
float fbm(vec2 q) {
vec2 p_2 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i = 0;
p_2 = q;
float _e9 = _group_0_binding_0_fs.shape.z;
int n_1 = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i;
i = (_e36 + 1);
}
loop_init = false;
int _e17 = i;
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
mat2x2 rot(float a_1) {
return mat2x2(vec2(cos(a_1), sin(a_1)), vec2(-(sin(a_1)), cos(a_1)));
}
float ratio() {
float _e3 = _group_0_binding_0_fs.size.x;
float _e7 = _group_0_binding_0_fs.size.y;
return (_e3 / _e7);
}
float kick(float k) {
float _e4 = _group_1_binding_2_fs.low.y;
float _e11 = _group_1_binding_2_fs.low.z;
float _e20 = _group_1_binding_2_fs.mode.z;
return ((exp((-(_e4) * k)) * (0.5 + (0.5 * _e11))) * _e20);
}
float level() {
float _e3 = _group_1_binding_2_fs.low.w;
return _e3;
}
float steps(float k_1) {
float _e4 = _group_1_binding_2_fs.low.x;
float _e10 = _group_1_binding_2_fs.low.y;
return ((_e4 + 1.0) - exp((-(_e10) * k_1)));
}
int count() {
float _e3 = _group_1_binding_2_fs.size.x;
return int(_e3);
}
float luma(vec3 c_1) {
return dot(c_1, vec3(0.3, 0.59, 0.11));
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
float letter(int i_1, vec2 q_1) {
Glyph g = _group_1_binding_2_fs.glyphs[i_1];
vec2 c_8 = clamp(q_1, -(g.at.zw), g.at.zw);
vec2 e = (vec2(0.5) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
vec2 t_1 = clamp((g.source.xy + ((((c_8 / g.at.zw) * 0.5) + vec2(0.5)) * g.source.zw)), (g.source.xy + e), ((g.source.xy + g.source.zw) - e));
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2(t_1), 0.0);
return (_e45.x + length((q_1 - c_8)));
}
int column(int row, float x) {
vec4 r_4 = _group_1_binding_2_fs.rows[row];
int c_9 = ((row * 64) + min(max(int(((x - r_4.z) * r_4.w)), 0), 63));
uint _e27 = _group_1_binding_2_fs.cols[(c_9 / 16)][((c_9 / 4) % 4)];
return int(((_e27 >> uint(((c_9 % 4) * 8))) & 255u));
}
vec4 pose(int i_2) {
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
int i_6 = ((_e65 + (_e71 & 1)) - (_e75 >> 1u));
if (!((i_6 < 0))) {
int _e84 = count();
local = (i_6 >= _e84);
} else {
local = true;
}
bool _e87 = local;
if (_e87) {
continue;
}
vec4 g_1 = _group_1_binding_2_fs.glyphs[i_6].at;
vec4 _e93 = pose(i_6);
mat2x2 _e96 = rot(-(_e93.z));
vec2 q_3 = ((_e96 * ((p_3 - g_1.xy) - _e93.xy)) / vec2(_e93.w));
float _e115 = best.d;
if (((length(max((abs(q_3) - g_1.zw), vec2(0.0))) * _e93.w) >= _e115)) {
continue;
}
float _e117 = letter(i_6, q_3);
float d_2 = (_e117 * _e93.w);
float _e121 = best.d;
if ((d_2 < _e121)) {
best = Hit(d_2, i_6, q_3);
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
vec2 slope(Hit h_1) {
vec2 e_1 = vec2(0.016, 0.0);
float _e8 = letter(h_1.i, (h_1.q + e_1.xy));
float _e13 = letter(h_1.i, (h_1.q - e_1.xy));
float _e19 = letter(h_1.i, (h_1.q + e_1.yx));
float _e24 = letter(h_1.i, (h_1.q - e_1.yx));
vec2 g_2 = (vec2((_e8 - _e13), (_e19 - _e24)) / vec2((2.0 * e_1.x)));
vec4 _e33 = pose(h_1.i);
mat2x2 _e35 = rot(_e33.z);
return (_e35 * g_2);
}
vec3 bevel(Hit h_2, float r_1) {
bool local_1 = false;
float t_2 = clamp((1.0 + (h_2.d / r_1)), 0.0, 1.0);
if (!((t_2 <= 0.0))) {
local_1 = (h_2.d > r_1);
} else {
local_1 = true;
}
bool _e17 = local_1;
if (_e17) {
return vec3(0.0, 0.0, 1.0);
}
vec2 _e22 = slope(h_2);
return normalize(vec3(((_e22 * t_2) * 1.5), 1.0));
}
vec3 eye(vec2 p_5) {
return normalize(vec3((-(p_5) * 0.22), 1.0));
}
float gloss(vec3 n, vec3 v_1, vec3 l_1, float rough) {
vec3 h_3 = normalize((l_1 + v_1));
float a_2 = (rough * rough);
float nh = max(dot(n, h_3), 0.0);
float lh = max(dot(l_1, h_3), 0.1);
float q_4 = (((nh * nh) * ((a_2 * a_2) - 1.0)) + 1.0);
return min((((((a_2 * a_2) / (q_4 * q_4)) * max(dot(n, l_1), 0.0)) * 0.25) / ((lh * lh) * (rough + 0.5))), 6.0);
}
vec3 lamp() {
float _e2 = _group_0_binding_0_fs.time;
float _e6 = steps(3.0);
float a_3 = (0.55 * sin(((_e2 * 0.45) + (_e6 * 0.55))));
return normalize(vec3((-0.45 + a_3), -0.75, 0.75));
}
vec3 studio(vec3 r_2) {
vec3 c_3 = vec3(0.0);
float _e4 = _group_0_binding_0_fs.time;
float _e8 = steps(3.0);
float x_1 = (r_2.x + (0.25 * sin(((_e4 * 0.45) + (_e8 * 0.55)))));
vec3 _e16 = two();
vec3 _e22 = one();
c_3 = mix(((_e16 * 0.13) + vec3(0.015)), ((_e22 * 0.07) + vec3(0.1, 0.11, 0.14)), lisse(0.25, -0.5, r_2.y));
vec3 _e36 = c_3;
c_3 = (_e36 + (((vec3(1.35, 1.3095001, 1.2420001) * lisse(-0.22, -0.36, r_2.y)) * lisse(-0.92, -0.72, r_2.y)) * lisse(0.8, 0.55, abs(x_1))));
vec3 _e57 = c_3;
vec3 _e58 = one();
vec3 _e66 = two();
c_3 = (_e57 + ((((_e58 * lisse(0.16, 0.05, abs((x_1 - 0.7)))) + (_e66 * lisse(0.16, 0.05, abs((x_1 + 0.74))))) * 0.95) * lisse(0.75, 0.35, abs(r_2.y))));
vec3 _e84 = c_3;
vec3 _e85 = two();
return (_e84 + ((_e85 * 0.3) * lisse(0.35, 0.85, r_2.y)));
}
vec3 backdrop(vec2 uv) {
vec2 s_1 = vec2(uvec2(textureSize(_group_1_binding_4_fs, 0).xy));
float a_4 = (s_1.x / s_1.y);
float _e7 = ratio();
float _e11 = ratio();
float _e15 = ratio();
vec2 fit = ((a_4 > _e15) ? vec2((_e11 / a_4), 1.0) : vec2(1.0, (a_4 / _e7)));
float l_3 = max(log2((s_1.y / 20.0)), 0.0);
vec2 t_3 = (s_1 / vec2(exp2(floor(l_3))));
vec2 x_2 = ((((((uv - vec2(0.5)) * fit) * 0.88) + vec2(0.5)) * t_3) - vec2(0.5));
vec2 i_7 = floor(x_2);
vec2 f_1 = (x_2 - i_7);
vec2 v_2 = (vec2(1.0) - f_1);
vec2 a0_ = ((((v_2 * v_2) * v_2) / vec2(6.0)) + (((vec2(4.0) - ((6.0 * f_1) * f_1)) + (((3.0 * f_1) * f_1) * f_1)) / vec2(6.0)));
vec2 h0_ = ((i_7 + ((((vec2(4.0) - ((6.0 * f_1) * f_1)) + (((3.0 * f_1) * f_1) * f_1)) / vec2(6.0)) / a0_)) - vec2(0.5));
vec2 h1_ = ((i_7 + ((((f_1 * f_1) * f_1) / vec2(6.0)) / (vec2(1.0) - a0_))) + vec2(1.5));
vec4 _e105 = textureLod(_group_1_binding_4_fs, vec2((vec2(h0_.x, h0_.y) / t_3)), floor(l_3));
vec4 _e118 = textureLod(_group_1_binding_4_fs, vec2((vec2(h1_.x, h0_.y) / t_3)), floor(l_3));
vec4 _e134 = textureLod(_group_1_binding_4_fs, vec2((vec2(h0_.x, h1_.y) / t_3)), floor(l_3));
vec4 _e147 = textureLod(_group_1_binding_4_fs, vec2((h1_ / t_3)), floor(l_3));
vec3 c_10 = (((((_e105.xyz * a0_.x) * a0_.y) + ((_e118.xyz * (1.0 - a0_.x)) * a0_.y)) + ((_e134.xyz * a0_.x) * (1.0 - a0_.y))) + ((_e147.xyz * (1.0 - a0_.x)) * (1.0 - a0_.y)));
float _e158 = luma(c_10);
vec3 _e163 = two();
vec3 _e164 = one();
float _e170 = kick(3.0);
return ((c_10 * mix(0.62, 0.3, _e158)) + ((mix(_e163, _e164, uv.x) * 0.018) * (1.0 + (2.0 * _e170))));
}
float ground() {
return 0.8;
}
float pool(vec2 uv_1) {
vec2 q_5 = ((uv_1 - vec2(0.5, 0.48)) * vec2(1.0, 1.25));
return exp((-(dot(q_5, q_5)) * 5.0));
}
float motes(vec2 uv_2) {
float c_4 = 0.0;
int l_2 = 0;
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e97 = l_2;
l_2 = (_e97 + 1);
}
loop_init_4 = false;
int _e5 = l_2;
if ((_e5 < 2)) {
} else {
break;
}
{
int _e8 = l_2;
float n_3 = (9.0 + (8.0 * float(_e8)));
float _e14 = ratio();
float _e21 = _group_0_binding_0_fs.time;
int _e24 = l_2;
float _e32 = _group_0_binding_0_fs.time;
int _e33 = l_2;
vec2 q_6 = (((uv_2 * vec2(_e14, 1.0)) * n_3) + vec2((sin(((_e21 * 0.11) + float(_e24))) * 0.7), (_e32 * (0.1 + (0.06 * float(_e33))))));
vec2 id = floor(q_6);
int _e43 = l_2;
float _e49 = hash((id + vec2((31.0 * float(_e43)))));
if ((_e49 > 0.7)) {
float _e55 = hash((id + vec2(3.0)));
float _e59 = hash((id + vec2(9.0)));
vec2 o = ((vec2(_e55, _e59) - vec2(0.5)) * 0.6);
float d_3 = (length(((fract(q_6) - vec2(0.5)) - o)) / n_3);
float _e73 = c_4;
float _e82 = _group_0_binding_0_fs.time;
c_4 = (_e73 + ((lisse(0.0034, 0.0, d_3) * (_e49 - 0.68)) * (1.2 + (0.8 * sin(((_e82 * (0.5 + _e49)) + (_e49 * 40.0)))))));
}
}
}
float _e99 = c_4;
return _e99;
}
vec3 room(vec2 uv_3) {
float _e2 = kick(3.0);
float _e3 = ground();
vec4 _e6 = _group_0_binding_0_fs.back;
vec3 c_11 = ((_e6.xyz * 0.5) + vec3(0.012));
if ((uv_3.y > _e3)) {
float d_4 = ((uv_3.y - _e3) / max((1.0 - _e3), 0.01));
float _e35 = noise(vec2((((uv_3.x - 0.5) * 9.0) / (0.25 + d_4)), (3.0 / (0.08 + d_4))));
float worn = (0.75 + (0.5 * _e35));
vec3 _e46 = two();
vec3 _e47 = one();
float _e64 = pool(vec2(uv_3.x, 0.48));
return (((c_11 * (0.55 - (0.3 * d_4))) * worn) + (((((mix(_e46, _e47, uv_3.x) * 0.055) * exp((-(d_4) * 3.6))) * (0.5 + _e2)) * worn) * (0.4 + (0.6 * _e64))));
}
float _e71 = ratio();
float _e79 = _group_0_binding_0_fs.time;
float _e85 = fbm((((uv_3 * vec2(_e71, 1.0)) * 2.2) + vec2((_e79 * 0.03), 0.0)));
float foot = exp((-((_e3 - uv_3.y)) * 7.0));
vec3 _e109 = two();
vec3 _e110 = one();
float _e113 = pool(uv_3);
float _e118 = level();
float _e131 = pool(uv_3);
vec3 _e140 = one();
float _e143 = motes(uv_3);
float _e145 = pool(uv_3);
return ((((c_11 * (0.8 + (0.5 * uv_3.y))) * (1.0 - (0.35 * exp((-((_e3 - uv_3.y)) * 40.0))))) + (mix(_e109, _e110, uv_3.x) * (((_e113 * ((0.045 + (0.09 * _e2)) + (0.05 * _e118))) * (0.5 + _e85)) + (((0.035 * foot) * (0.6 + _e2)) * (0.5 + _e131))))) + (((mix(vec3(1.0), _e140, 0.5) * _e143) * _e145) * (0.5 + _e2)));
}
vec3 decor(vec2 uv_4) {
vec3 _e1 = room(uv_4);
return _e1;
}
vec4 behind(vec2 uv_5) {
float _e4 = _group_1_binding_2_fs.mode.x;
if ((_e4 > 2.5)) {
vec3 _e7 = backdrop(uv_5);
return vec4(_e7, 1.0);
}
float _e13 = _group_1_binding_2_fs.mode.x;
if ((_e13 > 1.5)) {
vec4 _e19 = textureLod(_group_1_binding_4_fs, vec2(uv_5), 0.0);
return vec4(_e19.xyz, 1.0);
}
float _e26 = _group_1_binding_2_fs.mode.x;
if ((_e26 > 0.5)) {
return vec4(0.0);
}
vec3 _e31 = decor(uv_5);
return vec4(_e31, 1.0);
}
float ink(float d) {
float _e1 = px();
return clamp((0.5 - (d / _e1)), 0.0, 1.0);
}
vec4 light(vec3 c_5) {
return vec4(c_5, 0.0);
}
vec4 upon(vec4 top, vec4 under) {
return (top + (under * (1.0 - top.w)));
}
vec4 dusk(float d_1, float r_3, float k_2) {
return vec4(0.0, 0.0, 0.0, (k_2 * exp((-(max(d_1, 0.0)) / r_3))));
}
vec2 place(vec2 uv_6) {
vec4 _e3 = _group_1_binding_2_fs.place;
float _e6 = ratio();
float _e13 = _group_1_binding_2_fs.place.z;
return (((uv_6 - _e3.xy) * vec2(_e6, 1.0)) / vec2(_e13));
}
vec4 effect(vec2 p_6, vec2 uv_7) {
float _e3 = kick(3.0);
Hit _e4 = word(p_6);
float _e8 = _group_1_binding_2_fs.size.w;
float half_ = (_e8 * 0.5);
float _e16 = _group_0_binding_0_fs.time;
float _e28 = _group_0_binding_0_fs.time;
float _e42 = _group_1_binding_2_fs.low.y;
float slosh = (((sin(((p_6.x * 2.3) + (_e16 * 2.1))) * 0.025) + (sin(((p_6.x * 5.1) - (_e28 * 3.3))) * 0.014)) + ((sin(((p_6.x * 3.4) - (_e42 * 11.0))) * 0.1) * _e3));
float _e56 = level();
float top_1 = (mix((half_ * 0.62), (-(half_) * 0.8), clamp(((_e56 * 0.85) + (0.22 * _e3)), 0.0, 1.0)) + slosh);
vec4 _e72 = dusk((_e4.d - 0.02), 0.05, 0.35);
vec4 _e76 = dusk(_e4.d, 0.25, 0.3);
vec4 _e77 = upon(_e72, _e76);
vec3 _e78 = one();
vec3 _e79 = two();
float _e85 = _group_1_binding_2_fs.size.w;
vec3 c0_ = mix(_e78, _e79, clamp(((p_6.y - top_1) / _e85), 0.0, 1.0));
vec4 _e104 = light(((c0_ * exp((-(max(_e4.d, 0.0)) / 0.14))) * (0.08 + (0.4 * _e3))));
if ((_e4.d > 0.03)) {
return (_e77 + _e104);
}
vec3 _e110 = bevel(_e4, 0.125);
vec3 _e111 = eye(p_6);
vec2 bend = (((_e110.xy * (1.0 - _e110.z)) * 0.3) + (_e110.xy * 0.045));
float _e126 = _group_1_binding_2_fs.place.z;
float _e128 = ratio();
vec4 _e133 = behind((uv_7 - ((bend * _e126) / vec2(_e128, 1.0))));
float fres = (0.05 + (0.95 * pow((1.0 - max(dot(_e110, _e111), 0.0)), 3.0)));
vec3 _e147 = studio(reflect(-(_e111), _e110));
float y_1 = ((p_6.y - top_1) - (_e110.y * 0.06));
float _e154 = px();
float _e156 = px();
float wet = lisse(-(_e154), _e156, y_1);
float _e161 = _group_1_binding_2_fs.size.w;
float deep = clamp((y_1 / _e161), 0.0, 1.0);
vec3 _e166 = one();
vec3 _e167 = two();
vec3 c_12 = mix(_e166, _e167, deep);
float _e177 = _group_0_binding_0_fs.time;
vec2 b = vec2((p_6.x * 6.0), ((p_6.y * 6.0) + (_e177 * (0.9 + (0.8 * _e3)))));
vec2 id_1 = floor(b);
float _e186 = hash(id_1);
float r_6 = (0.1 + (0.18 * _e186));
float _e198 = hash((id_1 + vec2(5.0)));
float o_1 = length(((fract(b) - vec2(0.5)) - vec2((0.2 * (_e198 - 0.5)))));
float _e209 = hash((id_1 + vec2(2.0)));
float bubble = (step(0.62, _e209) * (lisse(r_6, (r_6 - 0.05), o_1) - (0.75 * lisse((r_6 - 0.05), (r_6 - 0.12), o_1))));
float _e236 = _group_0_binding_0_fs.time;
float _e243 = _group_0_binding_0_fs.time;
float _e248 = noise(vec2(((p_6.x * 7.0) + _e236), ((p_6.y * 5.0) - (_e243 * 0.6))));
float caustic = ((pow(max(_e110.y, 0.0), 2.0) * 0.9) + (0.25 * _e248));
vec3 through = (_e133.xyz * ((c_12 * 0.75) + vec3(0.15)));
vec3 water = ((mix((c_12 * 0.52), ((through * 1.3) + (c_12 * 0.26)), (0.55 * _e133.w)) + (c_12 * (caustic + (0.35 * exp((-(max(y_1, 0.0)) / 0.05)))))) + (vec3(1.0) * ((bubble * 0.4) + (0.75 * exp((-(abs(y_1)) / 0.01))))));
vec3 empty = ((_e133.xyz * vec3(0.86, 0.92, 0.95)) + vec3(0.012));
float glassy = mix(0.42, 1.0, _e133.w);
float _e309 = ink(_e4.d);
vec3 _e315 = lamp();
float _e317 = gloss(_e110, _e111, _e315, 0.14);
vec3 hi = (((_e147 * (0.16 + fres)) + ((vec3(1.0) * _e317) * 1.1)) + ((mix(vec3(0.85, 0.93, 1.0), c_12, 0.3) * lisse(-0.026, 0.0, _e4.d)) * (0.3 + (0.35 * _e3))));
vec4 body = mix((vec4(empty, 1.0) * glassy), (vec4(water, 1.0) * mix(0.9, 1.0, _e133.w)), wet);
vec4 _e351 = upon((body * _e309), _e77);
vec4 _e353 = light((hi * _e309));
return ((_e351 + _e353) + (_e104 * (1.0 - _e309)));
}
vec4 shown(vec2 uv_8) {
vec4 c_6 = vec4(0.0);
if (PAINTED) {
vec4 _e4 = effect(vec2(0.0), uv_8);
return _e4;
}
float t_4 = _group_1_binding_2_fs.life.x;
float _e20 = _group_1_binding_2_fs.place.w;
float pop = ((1.0 + (0.16 * exp((-(t_4) * 10.0)))) + (0.06 * (1.0 - _e20)));
vec2 _e26 = place(uv_8);
vec4 _e29 = effect((_e26 / vec2(pop)), uv_8);
float _e33 = _group_1_binding_2_fs.place.w;
float _e38 = _group_1_binding_2_fs.place.w;
c_6 = ((_e29 * _e33) * _e38);
vec4 _e41 = c_6;
float _e53 = c_6.w;
c_6 = vec4((_e41.xyz * (1.0 + (0.9 * exp((-(t_4) * 7.0))))), min(_e53, 1.0));
float _e58 = c_6.x;
float _e60 = c_6.y;
float _e62 = c_6.z;
float m = max(_e58, max(_e60, _e62));
if ((m > 1.0)) {
vec4 _e67 = c_6;
float _e83 = c_6.w;
c_6 = vec4(mix((_e67.xyz / vec3(m)), vec3(1.0), (1.0 - exp((-((m - 1.0)) * 0.45)))), _e83);
}
vec4 _e85 = c_6;
return _e85;
}
float nearby(vec2 uv_9) {
float y = 0.0;
int i_3 = 0;
float n_4 = min(floor(log2(float(max(uvec2(textureSize(_group_1_binding_4_fs, 0).xy).x, uvec2(textureSize(_group_1_binding_4_fs, 0).xy).y)))), 5.0);
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e53 = i_3;
i_3 = (_e53 + 1);
}
loop_init_5 = false;
int _e17 = i_3;
if ((_e17 < 9)) {
} else {
break;
}
{
int _e20 = i_3;
int _e26 = i_3;
vec2 e_2 = (vec2((float((_e20 % 3)) - 1.0), (float((_e26 / 3)) - 1.0)) * 0.07);
float _e35 = y;
float _e38 = ratio();
vec4 _e45 = textureLod(_group_1_binding_4_fs, vec2((uv_9 + (e_2 * vec2((1.0 / _e38), 1.0)))), n_4);
float _e50 = luma(min(_e45.xyz, vec3(1.0)));
y = (_e35 + _e50);
}
}
float _e55 = y;
return (_e55 / 9.0);
}
vec4 inverse_(vec2 uv_10, vec4 c_7) {
vec3 i_4 = vec3(0.0);
vec4 _e5 = textureLod(_group_1_binding_4_fs, vec2(uv_10), 0.0);
vec3 s_2 = min(_e5.xyz, vec3(1.0));
float _e10 = luma(s_2);
i_4 = (vec3(1.0) - s_2);
vec3 _e15 = i_4;
float _e16 = luma(_e15);
vec3 _e18 = i_4;
i_4 = max(mix(vec3(_e16), _e18, 1.9), vec3(0.0));
float _e24 = nearby(uv_10);
float up = lisse(0.52, 0.42, mix(_e10, _e24, 0.88));
vec3 _e30 = i_4;
vec3 _e33 = i_4;
float _e34 = luma(_e33);
vec3 light_1 = min((_e30 + vec3(max(((_e10 + 0.56) - _e34), 0.0))), vec3(1.0));
vec3 _e43 = i_4;
vec3 _e48 = i_4;
float _e49 = luma(_e48);
vec3 dark = (_e43 * clamp((max((_e10 - 0.44), 0.05) / max(_e49, 0.05)), 0.0, 1.0));
float m_1 = clamp(max(c_7.x, max(c_7.y, c_7.z)), 0.0, 1.0);
float a_5 = max(clamp(c_7.w, 0.0, 1.0), m_1);
vec3 edge = mix(vec3(0.96), vec3(0.02), up);
return vec4((mix(edge, mix(dark, light_1, up), lisse(0.08, 0.4, (m_1 / max(a_5, 0.001)))) * a_5), a_5);
}
bool inverted() {
float _e3 = _group_1_binding_2_fs.mode.y;
return (_e3 > 1.5);
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec4 c = vec4(0.0);
vec4 _e2 = shown(in_.uv);
c = _e2;
float _e5 = c.w;
float _e7 = c.x;
float _e9 = c.y;
float _e11 = c.z;
if ((max(_e5, max(_e7, max(_e9, _e11))) < 0.002)) {
discard;
}
bool _e17 = inverted();
if (_e17) {
vec4 _e19 = c;
vec4 _e20 = inverse_(in_.uv, _e19);
c = _e20;
}
float _e24 = _group_1_binding_2_fs.mode.y;
if (((uint((_e24 + 0.5)) % 2u) == 1u)) {
vec4 _e36 = textureLod(_group_1_binding_3_fs, vec2(in_.uv), 0.0);
float d_5 = _e36.x;
float k_3 = lisse(-0.0015, 0.0025, d_5);
vec4 _e41 = c;
float _e56 = c.w;
c = vec4((_e41.xyz * (k_3 + (((1.0 - k_3) * 0.2) * exp((min(d_5, 0.0) * 45.0))))), (_e56 * k_3));
}
vec4 _e59 = c;
vec2 _e64 = _group_0_binding_0_fs.size;
float _e68 = _group_0_binding_0_fs.time;
float _e71 = hash(((in_.uv * _e64) + vec2(_e68)));
float _e82 = c.w;
_fs2p_location0 = vec4(max((_e59.xyz + vec3(((_e71 - 0.5) / 255.0))), vec3(0.0)), _e82);
return;
}
