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
const float SHARD = 3.1;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
uniform highp sampler2D _group_1_binding_0_fs;
layout(std140) uniform Words_block_1Fragment { Words _group_1_binding_2_fs; };
uniform highp sampler2D _group_1_binding_3_fs;
uniform highp sampler2D _group_1_binding_4_fs;
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float hash(vec2 p) {
uint h = 0u;
uvec2 q_4 = uvec2(ivec2(floor((p * 16.0))));
h = ((q_4.x * 1597334677u) ^ (q_4.y * 3812015801u));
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
vec2 c_10 = clamp(q_1, -(g.at.zw), g.at.zw);
vec2 e = (vec2(0.5) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
vec2 t_1 = clamp((g.source.xy + ((((c_10 / g.at.zw) * 0.5) + vec2(0.5)) * g.source.zw)), (g.source.xy + e), ((g.source.xy + g.source.zw) - e));
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2(t_1), 0.0);
return (_e45.x + length((q_1 - c_10)));
}
int column(int row, float x) {
vec4 r_3 = _group_1_binding_2_fs.rows[row];
int c_11 = ((row * 64) + min(max(int(((x - r_3.z) * r_3.w)), 0), 63));
uint _e27 = _group_1_binding_2_fs.cols[(c_11 / 16)][((c_11 / 4) % 4)];
return int(((_e27 >> uint(((c_11 % 4) * 8))) & 255u));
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
vec4 r_4 = _group_1_binding_2_fs.rows[row_1];
float _e62 = best.d;
if ((((abs((p_3.y - r_4.x)) - r_4.y) - 0.2) >= _e62)) {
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
vec2 q_5 = ((_e96 * ((p_3 - g_1.xy) - _e93.xy)) / vec2(_e93.w));
float _e115 = best.d;
if (((length(max((abs(q_5) - g_1.zw), vec2(0.0))) * _e93.w) >= _e115)) {
continue;
}
float _e117 = letter(i_6, q_5);
float d_3 = (_e117 * _e93.w);
float _e121 = best.d;
if ((d_3 < _e121)) {
best = Hit(d_3, i_6, q_5);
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
vec3 eye(vec2 p_5) {
return normalize(vec3((-(p_5) * 0.22), 1.0));
}
float gloss(vec3 n, vec3 v_1, vec3 l_1, float rough) {
vec3 h_1 = normalize((l_1 + v_1));
float a_3 = (rough * rough);
float nh = max(dot(n, h_1), 0.0);
float lh = max(dot(l_1, h_1), 0.1);
float q_6 = (((nh * nh) * ((a_3 * a_3) - 1.0)) + 1.0);
return min((((((a_3 * a_3) / (q_6 * q_6)) * max(dot(n, l_1), 0.0)) * 0.25) / ((lh * lh) * (rough + 0.5))), 6.0);
}
vec3 lamp() {
float _e2 = _group_0_binding_0_fs.time;
float _e6 = steps(3.0);
float a_4 = (0.55 * sin(((_e2 * 0.45) + (_e6 * 0.55))));
return normalize(vec3((-0.45 + a_4), -0.75, 0.75));
}
vec3 studio(vec3 r_1) {
vec3 c_3 = vec3(0.0);
float _e4 = _group_0_binding_0_fs.time;
float _e8 = steps(3.0);
float x_2 = (r_1.x + (0.25 * sin(((_e4 * 0.45) + (_e8 * 0.55)))));
vec3 _e16 = two();
vec3 _e22 = one();
c_3 = mix(((_e16 * 0.13) + vec3(0.015)), ((_e22 * 0.07) + vec3(0.1, 0.11, 0.14)), lisse(0.25, -0.5, r_1.y));
vec3 _e36 = c_3;
c_3 = (_e36 + (((vec3(1.35, 1.3095001, 1.2420001) * lisse(-0.22, -0.36, r_1.y)) * lisse(-0.92, -0.72, r_1.y)) * lisse(0.8, 0.55, abs(x_2))));
vec3 _e57 = c_3;
vec3 _e58 = one();
vec3 _e66 = two();
c_3 = (_e57 + ((((_e58 * lisse(0.16, 0.05, abs((x_2 - 0.7)))) + (_e66 * lisse(0.16, 0.05, abs((x_2 + 0.74))))) * 0.95) * lisse(0.75, 0.35, abs(r_1.y))));
vec3 _e84 = c_3;
vec3 _e85 = two();
return (_e84 + ((_e85 * 0.3) * lisse(0.35, 0.85, r_1.y)));
}
vec3 backdrop(vec2 uv) {
vec2 s_1 = vec2(uvec2(textureSize(_group_1_binding_4_fs, 0).xy));
float a_5 = (s_1.x / s_1.y);
float _e7 = ratio();
float _e11 = ratio();
float _e15 = ratio();
vec2 fit = ((a_5 > _e15) ? vec2((_e11 / a_5), 1.0) : vec2(1.0, (a_5 / _e7)));
float l_3 = max(log2((s_1.y / 20.0)), 0.0);
vec2 t_2 = (s_1 / vec2(exp2(floor(l_3))));
vec2 x_3 = ((((((uv - vec2(0.5)) * fit) * 0.88) + vec2(0.5)) * t_2) - vec2(0.5));
vec2 i_7 = floor(x_3);
vec2 f_1 = (x_3 - i_7);
vec2 v_2 = (vec2(1.0) - f_1);
vec2 a0_ = ((((v_2 * v_2) * v_2) / vec2(6.0)) + (((vec2(4.0) - ((6.0 * f_1) * f_1)) + (((3.0 * f_1) * f_1) * f_1)) / vec2(6.0)));
vec2 h0_ = ((i_7 + ((((vec2(4.0) - ((6.0 * f_1) * f_1)) + (((3.0 * f_1) * f_1) * f_1)) / vec2(6.0)) / a0_)) - vec2(0.5));
vec2 h1_ = ((i_7 + ((((f_1 * f_1) * f_1) / vec2(6.0)) / (vec2(1.0) - a0_))) + vec2(1.5));
vec4 _e105 = textureLod(_group_1_binding_4_fs, vec2((vec2(h0_.x, h0_.y) / t_2)), floor(l_3));
vec4 _e118 = textureLod(_group_1_binding_4_fs, vec2((vec2(h1_.x, h0_.y) / t_2)), floor(l_3));
vec4 _e134 = textureLod(_group_1_binding_4_fs, vec2((vec2(h0_.x, h1_.y) / t_2)), floor(l_3));
vec4 _e147 = textureLod(_group_1_binding_4_fs, vec2((h1_ / t_2)), floor(l_3));
vec3 c_12 = (((((_e105.xyz * a0_.x) * a0_.y) + ((_e118.xyz * (1.0 - a0_.x)) * a0_.y)) + ((_e134.xyz * a0_.x) * (1.0 - a0_.y))) + ((_e147.xyz * (1.0 - a0_.x)) * (1.0 - a0_.y)));
float _e158 = luma(c_12);
vec3 _e163 = two();
vec3 _e164 = one();
float _e170 = kick(3.0);
return ((c_12 * mix(0.62, 0.3, _e158)) + ((mix(_e163, _e164, uv.x) * 0.018) * (1.0 + (2.0 * _e170))));
}
float ground() {
return 0.8;
}
float pool(vec2 uv_1) {
vec2 q_7 = ((uv_1 - vec2(0.5, 0.48)) * vec2(1.0, 1.25));
return exp((-(dot(q_7, q_7)) * 5.0));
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
vec2 q_8 = (((uv_2 * vec2(_e14, 1.0)) * n_3) + vec2((sin(((_e21 * 0.11) + float(_e24))) * 0.7), (_e32 * (0.1 + (0.06 * float(_e33))))));
vec2 id = floor(q_8);
int _e43 = l_2;
float _e49 = hash((id + vec2((31.0 * float(_e43)))));
if ((_e49 > 0.7)) {
float _e55 = hash((id + vec2(3.0)));
float _e59 = hash((id + vec2(9.0)));
vec2 o_1 = ((vec2(_e55, _e59) - vec2(0.5)) * 0.6);
float d_4 = (length(((fract(q_8) - vec2(0.5)) - o_1)) / n_3);
float _e73 = c_4;
float _e82 = _group_0_binding_0_fs.time;
c_4 = (_e73 + ((lisse(0.0034, 0.0, d_4) * (_e49 - 0.68)) * (1.2 + (0.8 * sin(((_e82 * (0.5 + _e49)) + (_e49 * 40.0)))))));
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
vec3 c_13 = ((_e6.xyz * 0.5) + vec3(0.012));
if ((uv_3.y > _e3)) {
float d_5 = ((uv_3.y - _e3) / max((1.0 - _e3), 0.01));
float _e35 = noise(vec2((((uv_3.x - 0.5) * 9.0) / (0.25 + d_5)), (3.0 / (0.08 + d_5))));
float worn = (0.75 + (0.5 * _e35));
vec3 _e46 = two();
vec3 _e47 = one();
float _e64 = pool(vec2(uv_3.x, 0.48));
return (((c_13 * (0.55 - (0.3 * d_5))) * worn) + (((((mix(_e46, _e47, uv_3.x) * 0.055) * exp((-(d_5) * 3.6))) * (0.5 + _e2)) * worn) * (0.4 + (0.6 * _e64))));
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
return ((((c_13 * (0.8 + (0.5 * uv_3.y))) * (1.0 - (0.35 * exp((-((_e3 - uv_3.y)) * 40.0))))) + (mix(_e109, _e110, uv_3.x) * (((_e113 * ((0.045 + (0.09 * _e2)) + (0.05 * _e118))) * (0.5 + _e85)) + (((0.035 * foot) * (0.6 + _e2)) * (0.5 + _e131))))) + (((mix(vec3(1.0), _e140, 0.5) * _e143) * _e145) * (0.5 + _e2)));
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
vec4 paint(vec3 c_5, float a_2) {
return vec4((c_5 * a_2), a_2);
}
vec4 light(vec3 c_6) {
return vec4(c_6, 0.0);
}
vec4 upon(vec4 top, vec4 under) {
return (top + (under * (1.0 - top.w)));
}
vec4 dusk(float d_1, float r_2, float k_2) {
return vec4(0.0, 0.0, 0.0, (k_2 * exp((-(max(d_1, 0.0)) / r_2))));
}
vec2 place(vec2 uv_6) {
vec4 _e3 = _group_1_binding_2_fs.place;
float _e6 = ratio();
float _e13 = _group_1_binding_2_fs.place.z;
return (((uv_6 - _e3.xy) * vec2(_e6, 1.0)) / vec2(_e13));
}
vec4 shard(vec2 q_2, vec3 c_7, float d_2, float k_3, vec2 uv_7) {
vec2 s_2 = (vec2(((q_2.x + (0.35 * q_2.y)) + (0.1 * sin((q_2.y * 5.0)))), ((q_2.y - (0.22 * q_2.x)) + (0.08 * sin((q_2.x * 4.0))))) * SHARD);
vec2 f_2 = fract(s_2);
float e_1 = (min(min(min(f_2.x, (1.0 - f_2.x)), min(f_2.y, (1.0 - f_2.y))), abs((f_2.x - f_2.y))) / SHARD);
float _e60 = hash(((c_7.xy + vec2((c_7.z * 0.5))) + vec2(3.0)));
float _e70 = hash((((c_7.xy * 1.7) + vec2(c_7.z)) + vec2(11.0)));
float _e74 = steps(5.0);
float a_6 = ((_e70 * TAU) + (_e74 * 0.9));
vec3 n_4 = normalize(vec3((vec2(cos(a_6), sin(a_6)) * ((0.16 + (0.24 * _e60)) + (0.8 * k_3))), 1.0));
vec3 _e92 = eye(q_2);
vec4 _e97 = behind((uv_7 - (n_4.xy * 0.045)));
vec3 _e98 = one();
vec3 _e99 = two();
vec3 tint = mix(_e98, _e99, _e60);
vec3 _e119 = studio(reflect(-(_e92), n_4));
vec3 _e128 = lamp();
float _e130 = gloss(n_4, _e92, _e128, 0.22);
vec3 col = (((mix((tint * 0.42), ((_e97.xyz * ((tint * 0.9) + vec3(0.15))) + (tint * 0.24)), (0.7 * _e97.w)) + (_e119 * (0.34 + (0.3 * _e60)))) + ((vec3(1.0) * _e130) * 0.5)) + (mix(vec3(1.0), tint, 0.3) * (((0.75 * exp((-(e_1) / 0.006))) * (0.3 + min((k_3 * 3.0), 0.9))) + (0.5 * lisse(-0.022, 0.0, d_2)))));
float _e160 = ink(d_2);
vec4 _e161 = paint(col, _e160);
return _e161;
}
vec3 cell(vec2 q_3) {
vec2 s_3 = (vec2(((q_3.x + (0.35 * q_3.y)) + (0.1 * sin((q_3.y * 5.0)))), ((q_3.y - (0.22 * q_3.x)) + (0.08 * sin((q_3.x * 4.0))))) * SHARD);
vec2 c_14 = floor(s_3);
vec2 f_3 = (s_3 - c_14);
return vec3(c_14, step(f_3.x, f_3.y));
}
vec4 effect(vec2 p_6, vec2 uv_8) {
vec4 o = vec4(0.0);
int y = 0;
bool local_1 = false;
int x_1 = 0;
bool local_2 = false;
int z = 0;
float _e3 = kick(5.2);
float k_4 = (0.62 * pow(_e3, 1.4));
Hit _e8 = word(p_6);
if ((k_4 < 0.012)) {
float _e15 = px();
if ((_e8.d < _e15)) {
vec3 _e17 = cell(p_6);
vec4 _e20 = shard(p_6, _e17, _e8.d, 0.0, uv_8);
o = _e20;
}
} else {
float _e29 = _group_1_binding_2_fs.size.z;
if ((_e8.d < (((1.15 * k_4) + (((0.25 * k_4) * _e29) * 0.5)) + 0.1))) {
vec3 _e43 = cell((p_6 / vec2((1.0 + (0.22 * k_4)))));
vec2 base = floor(_e43.xy);
int r_5 = min(int(ceil((((k_4 * 1.05) * SHARD) + 0.2))), 2);
vec4 _e58 = _group_1_binding_2_fs.size;
vec2 box = ((_e58.zw * 0.5) + vec2(0.15));
y = -(r_5);
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e174 = y;
y = (_e174 + 1);
}
loop_init_5 = false;
int _e67 = y;
if ((_e67 <= r_5)) {
float _e72 = o.w;
local_1 = (_e72 < 0.99);
} else {
local_1 = false;
}
bool _e76 = local_1;
if (_e76) {
} else {
break;
}
{
x_1 = -(r_5);
bool loop_init_6 = true;
while(true) {
if (!loop_init_6) {
int _e171 = x_1;
x_1 = (_e171 + 1);
}
loop_init_6 = false;
int _e79 = x_1;
if ((_e79 <= r_5)) {
float _e84 = o.w;
local_2 = (_e84 < 0.99);
} else {
local_2 = false;
}
bool _e88 = local_2;
if (_e88) {
} else {
break;
}
{
int _e89 = x_1;
int _e91 = y;
vec2 n_5 = (base + vec2(float(_e89), float(_e91)));
float _e95 = hash(n_5);
float a_7 = (_e95 * TAU);
float _e101 = hash((n_5 + vec2(7.0)));
vec2 way = vec2(cos(a_7), sin(a_7));
vec2 go = (p_6 - (((n_5 / vec2(3.1)) * 0.22) * k_4));
z = 0;
bool loop_init_7 = true;
while(true) {
if (!loop_init_7) {
int _e168 = z;
z = (_e168 + 1);
}
loop_init_7 = false;
int _e114 = z;
if ((_e114 < 2)) {
} else {
break;
}
{
int _e117 = z;
vec3 c_15 = vec3(n_5, float(_e117));
int _e129 = z;
vec2 v_3 = ((_e129 == 1) ? ((vec2(-(way.y), way.x) * 0.8) - (way * 0.6)) : way);
vec2 q_9 = (go - ((((v_3 * vec2(1.0, 0.8)) - vec2(0.0, 0.25)) * (0.15 + (0.85 * fract((_e101 + (0.41 * c_15.z)))))) * k_4));
if (any(greaterThan(abs(q_9), box))) {
continue;
}
vec3 _e156 = cell(q_9);
if (all(equal(_e156, c_15))) {
float _e159 = px();
Hit _e160 = within(q_9, _e159);
float d_6 = _e160.d;
float _e162 = px();
if ((d_6 < _e162)) {
vec4 _e164 = o;
vec4 _e165 = shard(q_9, c_15, d_6, k_4, uv_8);
vec4 _e166 = upon(_e164, _e165);
o = _e166;
}
}
}
}
}
}
}
}
}
}
vec4 _e176 = o;
Hit _e182 = within((p_6 - vec2(0.03, 0.07)), 0.2);
vec4 _e202 = dusk(_e8.d, 0.3, (0.35 * (1.0 - k_4)));
vec4 _e203 = upon(vec4(0.0, 0.0, 0.0, ((0.4 * lisse(0.1, -0.04, _e182.d)) * (1.0 - k_4))), _e202);
vec4 _e204 = upon(_e176, _e203);
vec3 _e205 = one();
vec4 _e221 = light((((mix(_e205, vec3(1.0), 0.3) * exp((-(max(_e8.d, 0.0)) / 0.25))) * k_4) * 0.9));
return (_e204 + _e221);
}
vec4 shown(vec2 uv_9) {
vec4 c_8 = vec4(0.0);
if (PAINTED) {
vec4 _e4 = effect(vec2(0.0), uv_9);
return _e4;
}
float t_3 = _group_1_binding_2_fs.life.x;
float _e20 = _group_1_binding_2_fs.place.w;
float pop = ((1.0 + (0.16 * exp((-(t_3) * 10.0)))) + (0.06 * (1.0 - _e20)));
vec2 _e26 = place(uv_9);
vec4 _e29 = effect((_e26 / vec2(pop)), uv_9);
float _e33 = _group_1_binding_2_fs.place.w;
float _e38 = _group_1_binding_2_fs.place.w;
c_8 = ((_e29 * _e33) * _e38);
vec4 _e41 = c_8;
float _e53 = c_8.w;
c_8 = vec4((_e41.xyz * (1.0 + (0.9 * exp((-(t_3) * 7.0))))), min(_e53, 1.0));
float _e58 = c_8.x;
float _e60 = c_8.y;
float _e62 = c_8.z;
float m = max(_e58, max(_e60, _e62));
if ((m > 1.0)) {
vec4 _e67 = c_8;
float _e83 = c_8.w;
c_8 = vec4(mix((_e67.xyz / vec3(m)), vec3(1.0), (1.0 - exp((-((m - 1.0)) * 0.45)))), _e83);
}
vec4 _e85 = c_8;
return _e85;
}
float nearby(vec2 uv_10) {
float y_1 = 0.0;
int i_3 = 0;
float n_6 = min(floor(log2(float(max(uvec2(textureSize(_group_1_binding_4_fs, 0).xy).x, uvec2(textureSize(_group_1_binding_4_fs, 0).xy).y)))), 5.0);
bool loop_init_8 = true;
while(true) {
if (!loop_init_8) {
int _e53 = i_3;
i_3 = (_e53 + 1);
}
loop_init_8 = false;
int _e17 = i_3;
if ((_e17 < 9)) {
} else {
break;
}
{
int _e20 = i_3;
int _e26 = i_3;
vec2 e_2 = (vec2((float((_e20 % 3)) - 1.0), (float((_e26 / 3)) - 1.0)) * 0.07);
float _e35 = y_1;
float _e38 = ratio();
vec4 _e45 = textureLod(_group_1_binding_4_fs, vec2((uv_10 + (e_2 * vec2((1.0 / _e38), 1.0)))), n_6);
float _e50 = luma(min(_e45.xyz, vec3(1.0)));
y_1 = (_e35 + _e50);
}
}
float _e55 = y_1;
return (_e55 / 9.0);
}
vec4 inverse_(vec2 uv_11, vec4 c_9) {
vec3 i_4 = vec3(0.0);
vec4 _e5 = textureLod(_group_1_binding_4_fs, vec2(uv_11), 0.0);
vec3 s_4 = min(_e5.xyz, vec3(1.0));
float _e10 = luma(s_4);
i_4 = (vec3(1.0) - s_4);
vec3 _e15 = i_4;
float _e16 = luma(_e15);
vec3 _e18 = i_4;
i_4 = max(mix(vec3(_e16), _e18, 1.9), vec3(0.0));
float _e24 = nearby(uv_11);
float up = lisse(0.52, 0.42, mix(_e10, _e24, 0.88));
vec3 _e30 = i_4;
vec3 _e33 = i_4;
float _e34 = luma(_e33);
vec3 light_1 = min((_e30 + vec3(max(((_e10 + 0.56) - _e34), 0.0))), vec3(1.0));
vec3 _e43 = i_4;
vec3 _e48 = i_4;
float _e49 = luma(_e48);
vec3 dark = (_e43 * clamp((max((_e10 - 0.44), 0.05) / max(_e49, 0.05)), 0.0, 1.0));
float m_1 = clamp(max(c_9.x, max(c_9.y, c_9.z)), 0.0, 1.0);
float a_8 = max(clamp(c_9.w, 0.0, 1.0), m_1);
vec3 edge = mix(vec3(0.96), vec3(0.02), up);
return vec4((mix(edge, mix(dark, light_1, up), lisse(0.08, 0.4, (m_1 / max(a_8, 0.001)))) * a_8), a_8);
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
float d_7 = _e36.x;
float k_5 = lisse(-0.0015, 0.0025, d_7);
vec4 _e41 = c;
float _e56 = c.w;
c = vec4((_e41.xyz * (k_5 + (((1.0 - k_5) * 0.2) * exp((min(d_7, 0.0) * 45.0))))), (_e56 * k_5));
}
vec4 _e59 = c;
vec2 _e64 = _group_0_binding_0_fs.size;
float _e68 = _group_0_binding_0_fs.time;
float _e71 = hash(((in_.uv * _e64) + vec2(_e68)));
float _e82 = c.w;
_fs2p_location0 = vec4(max((_e59.xyz + vec3(((_e71 - 0.5) / 255.0))), vec3(0.0)), _e82);
return;
}
