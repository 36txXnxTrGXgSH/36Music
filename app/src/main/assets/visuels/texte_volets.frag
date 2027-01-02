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
vec2 i_5 = floor(p_1);
vec2 f = fract(p_1);
vec2 s = ((f * f) * (vec2(3.0) - (2.0 * f)));
float _e10 = hash(i_5);
float _e15 = hash((i_5 + vec2(1.0, 0.0)));
float _e22 = hash((i_5 + vec2(0.0, 1.0)));
float _e27 = hash((i_5 + vec2(1.0, 1.0)));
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
vec4 dither(vec3 c_1, vec2 uv) {
vec2 _e4 = _group_0_binding_0_fs.size;
float _e8 = _group_0_binding_0_fs.time;
float _e11 = hash(((uv * _e4) + vec2(_e8)));
return vec4((c_1 + vec3(((_e11 - 0.5) / 255.0))), 1.0);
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
float hit() {
float _e3 = _group_1_binding_2_fs.low.x;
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
float dice(float k_4) {
float _e1 = hit();
float _e5 = hash(vec2((_e1 + 0.5), k_4));
return _e5;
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
vec2 c_8 = clamp(q_2, -(g.at.zw), g.at.zw);
vec2 e = (vec2(0.5) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
vec2 t = clamp((g.source.xy + ((((c_8 / g.at.zw) * 0.5) + vec2(0.5)) * g.source.zw)), (g.source.xy + e), ((g.source.xy + g.source.zw) - e));
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2(t), 0.0);
return (_e45.x + length((q_2 - c_8)));
}
float swapped(vec2 p_3, int i_3, float k_5) {
float _e6 = _group_1_binding_2_fs.size.y;
int n_2 = max(int(_e6), 1);
int _e10 = count();
int j = (_e10 + (int((k_5 * float(n_2))) % n_2));
vec4 _e20 = _group_1_binding_2_fs.glyphs[i_3].at;
float _e23 = letter(j, (p_3 - _e20.xy));
return _e23;
}
vec3 eye(vec2 p_4) {
return normalize(vec3((-(p_4) * 0.22), 1.0));
}
float gloss(vec3 n, vec3 v_1, vec3 l, float rough) {
vec3 h_1 = normalize((l + v_1));
float a_2 = (rough * rough);
float nh = max(dot(n, h_1), 0.0);
float lh = max(dot(l, h_1), 0.1);
float q_4 = (((nh * nh) * ((a_2 * a_2) - 1.0)) + 1.0);
return min((((((a_2 * a_2) / (q_4 * q_4)) * max(dot(n, l), 0.0)) * 0.25) / ((lh * lh) * (rough + 0.5))), 6.0);
}
vec3 lamp() {
float _e2 = _group_0_binding_0_fs.time;
float _e6 = steps(3.0);
float a_3 = (0.55 * sin(((_e2 * 0.45) + (_e6 * 0.55))));
return normalize(vec3((-0.45 + a_3), -0.75, 0.75));
}
vec3 studio(vec3 r) {
vec3 c_3 = vec3(0.0);
float _e4 = _group_0_binding_0_fs.time;
float _e8 = steps(3.0);
float x = (r.x + (0.25 * sin(((_e4 * 0.45) + (_e8 * 0.55)))));
vec3 _e16 = two();
vec3 _e22 = one();
c_3 = mix(((_e16 * 0.13) + vec3(0.015)), ((_e22 * 0.07) + vec3(0.1, 0.11, 0.14)), lisse(0.25, -0.5, r.y));
vec3 _e36 = c_3;
c_3 = (_e36 + (((vec3(1.35, 1.3095001, 1.2420001) * lisse(-0.22, -0.36, r.y)) * lisse(-0.92, -0.72, r.y)) * lisse(0.8, 0.55, abs(x))));
vec3 _e57 = c_3;
vec3 _e58 = one();
vec3 _e66 = two();
c_3 = (_e57 + ((((_e58 * lisse(0.16, 0.05, abs((x - 0.7)))) + (_e66 * lisse(0.16, 0.05, abs((x + 0.74))))) * 0.95) * lisse(0.75, 0.35, abs(r.y))));
vec3 _e84 = c_3;
vec3 _e85 = two();
return (_e84 + ((_e85 * 0.3) * lisse(0.35, 0.85, r.y)));
}
float ground() {
return 0.8;
}
float pool(vec2 uv_2) {
vec2 q_5 = ((uv_2 - vec2(0.5, 0.48)) * vec2(1.0, 1.25));
return exp((-(dot(q_5, q_5)) * 5.0));
}
float motes(vec2 uv_3) {
float c_4 = 0.0;
int l_1 = 0;
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e97 = l_1;
l_1 = (_e97 + 1);
}
loop_init_1 = false;
int _e5 = l_1;
if ((_e5 < 2)) {
} else {
break;
}
{
int _e8 = l_1;
float n_3 = (9.0 + (8.0 * float(_e8)));
float _e14 = ratio();
float _e21 = _group_0_binding_0_fs.time;
int _e24 = l_1;
float _e32 = _group_0_binding_0_fs.time;
int _e33 = l_1;
vec2 q_6 = (((uv_3 * vec2(_e14, 1.0)) * n_3) + vec2((sin(((_e21 * 0.11) + float(_e24))) * 0.7), (_e32 * (0.1 + (0.06 * float(_e33))))));
vec2 id = floor(q_6);
int _e43 = l_1;
float _e49 = hash((id + vec2((31.0 * float(_e43)))));
if ((_e49 > 0.7)) {
float _e55 = hash((id + vec2(3.0)));
float _e59 = hash((id + vec2(9.0)));
vec2 o_1 = ((vec2(_e55, _e59) - vec2(0.5)) * 0.6);
float d_3 = (length(((fract(q_6) - vec2(0.5)) - o_1)) / n_3);
float _e73 = c_4;
float _e82 = _group_0_binding_0_fs.time;
c_4 = (_e73 + ((lisse(0.0034, 0.0, d_3) * (_e49 - 0.68)) * (1.2 + (0.8 * sin(((_e82 * (0.5 + _e49)) + (_e49 * 40.0)))))));
}
}
}
float _e99 = c_4;
return _e99;
}
vec3 room(vec2 uv_4) {
float _e2 = kick(3.0);
float _e3 = ground();
vec4 _e6 = _group_0_binding_0_fs.back;
vec3 c_9 = ((_e6.xyz * 0.5) + vec3(0.012));
if ((uv_4.y > _e3)) {
float d_4 = ((uv_4.y - _e3) / max((1.0 - _e3), 0.01));
float _e35 = noise(vec2((((uv_4.x - 0.5) * 9.0) / (0.25 + d_4)), (3.0 / (0.08 + d_4))));
float worn = (0.75 + (0.5 * _e35));
vec3 _e46 = two();
vec3 _e47 = one();
float _e64 = pool(vec2(uv_4.x, 0.48));
return (((c_9 * (0.55 - (0.3 * d_4))) * worn) + (((((mix(_e46, _e47, uv_4.x) * 0.055) * exp((-(d_4) * 3.6))) * (0.5 + _e2)) * worn) * (0.4 + (0.6 * _e64))));
}
float _e71 = ratio();
float _e79 = _group_0_binding_0_fs.time;
float _e85 = fbm((((uv_4 * vec2(_e71, 1.0)) * 2.2) + vec2((_e79 * 0.03), 0.0)));
float foot = exp((-((_e3 - uv_4.y)) * 7.0));
vec3 _e109 = two();
vec3 _e110 = one();
float _e113 = pool(uv_4);
float _e118 = level();
float _e131 = pool(uv_4);
vec3 _e140 = one();
float _e143 = motes(uv_4);
float _e145 = pool(uv_4);
return ((((c_9 * (0.8 + (0.5 * uv_4.y))) * (1.0 - (0.35 * exp((-((_e3 - uv_4.y)) * 40.0))))) + (mix(_e109, _e110, uv_4.x) * (((_e113 * ((0.045 + (0.09 * _e2)) + (0.05 * _e118))) * (0.5 + _e85)) + (((0.035 * foot) * (0.6 + _e2)) * (0.5 + _e131))))) + (((mix(vec3(1.0), _e140, 0.5) * _e143) * _e145) * (0.5 + _e2)));
}
vec3 decor(vec2 uv_5) {
vec3 _e1 = room(uv_5);
return _e1;
}
float ink(float d) {
float _e1 = px();
return clamp((0.5 - (d / _e1)), 0.0, 1.0);
}
vec4 paint(vec3 c_5, float a_1) {
return vec4((c_5 * a_1), a_1);
}
vec4 upon(vec4 top, vec4 under) {
return (top + (under * (1.0 - top.w)));
}
vec4 dusk(float d_1, float r_1, float k_6) {
return vec4(0.0, 0.0, 0.0, (k_6 * exp((-(max(d_1, 0.0)) / r_1))));
}
vec2 place(vec2 uv_6) {
vec4 _e3 = _group_1_binding_2_fs.place;
float _e6 = ratio();
float _e13 = _group_1_binding_2_fs.place.z;
return (((uv_6 - _e3.xy) * vec2(_e6, 1.0)) / vec2(_e13));
}
vec4 effect(vec2 p_5, vec2 uv_7) {
vec4 o = vec4(0.0);
vec4 under_1 = vec4(0.0);
int i_4 = 0;
vec2 v2_ = vec2(0.0);
bool local = false;
bool local_1 = false;
bool local_2 = false;
float d_2 = 0.0;
vec3 body = vec3(0.0);
float _e3 = kick(4.0);
vec3 _e4 = lamp();
vec3 _e5 = eye(p_5);
float _e13 = _group_1_binding_2_fs.size.z;
float _e21 = _group_1_binding_2_fs.size.w;
vec2 q0_ = ((abs(p_5) - vec2(((_e13 * 0.5) + 0.2), ((_e21 * 0.5) + 0.16))) + vec2(0.1));
float case_ = ((length(max(q0_, vec2(0.0))) + min(max(q0_.x, q0_.y), 0.0)) - 0.1);
vec4 _e45 = dusk(case_, 0.12, 0.6);
under_1 = _e45;
float _e47 = px();
if ((case_ < _e47)) {
float t_1 = clamp((1.0 + (case_ / 0.035)), 0.0, 1.0);
vec2 side = normalize((((q0_.y > q0_.x) ? vec2(0.0, sign(p_5.y)) : vec2(sign(p_5.x), 0.0)) + vec2(0.0001)));
float _e82 = noise(vec2((p_5.x * 3.0), (p_5.y * 160.0)));
vec3 n_4 = normalize(vec3((((side * t_1) * 1.6) + vec2(0.0, (0.1 * (_e82 - 0.5)))), 1.0));
vec3 _e99 = studio(reflect(-(_e5), n_4));
float _e106 = gloss(n_4, _e5, _e4, 0.35);
float _e118 = ink(case_);
vec4 _e119 = paint((((vec3(0.05, 0.053, 0.062) + (_e99 * 0.1)) + ((vec3(1.0) * _e106) * 0.2)) * mix(0.45, 1.0, lisse(-0.1, -0.03, case_))), _e118);
vec4 _e120 = under_1;
vec4 _e121 = upon(_e119, _e120);
under_1 = _e121;
}
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e426 = i_4;
i_4 = (_e426 + 1);
}
loop_init_2 = false;
int _e124 = i_4;
int _e125 = count();
if ((_e124 < _e125)) {
} else {
break;
}
{
int _e129 = i_4;
vec4 g_1 = _group_1_binding_2_fs.glyphs[_e129].at;
vec2 q_7 = (p_5 - vec2(g_1.x, 0.0));
float _e148 = _group_1_binding_2_fs.life.w;
float row = ((_e148 > 1.5) ? (roundEven(((g_1.y / 0.95) * 2.0)) * 0.475) : 0.0);
vec2 half_ = vec2(max((g_1.z - 0.1), 0.27), 0.46);
vec2 c_10 = ((abs((q_7 - vec2(0.0, row))) - half_) + vec2(0.06));
float b = ((length(max(c_10, vec2(0.0))) + min(max(c_10.x, c_10.y), 0.0)) - 0.06);
if ((b > 0.25)) {
continue;
}
int _e182 = i_4;
float _e186 = dice((float(_e182) * 3.0));
float go = step(0.45, _e186);
float _e192 = _group_1_binding_2_fs.low.y;
int _e193 = i_4;
float t_2 = clamp(((_e192 - (0.035 * float(_e193))) / 0.42), 0.0, 1.0);
float turning = (go * step(t_2, 0.999));
float beat = (t_2 * 4.0);
float turn = fract(beat);
float y = (q_7.y - row);
float flap = abs(cos((turn * 3.14159)));
v2_ = p_5;
if ((turning > 0.5)) {
bool upper = (turn < 0.5);
if (upper) {
local = (y < 0.0);
} else {
local = false;
}
bool _e225 = local;
if (!(_e225)) {
if (!(upper)) {
local_2 = (y > 0.0);
} else {
local_2 = false;
}
bool _e235 = local_2;
local_1 = _e235;
} else {
local_1 = true;
}
bool _e237 = local_1;
if (_e237) {
v2_.y = (row + (y / max(flap, 0.08)));
}
}
int _e243 = i_4;
vec2 _e244 = v2_;
float _e247 = letter(_e243, (_e244 - g_1.xy));
d_2 = _e247;
if ((turning > 0.5)) {
float _e252 = v2_.x;
float _e254 = v2_.y;
int _e259 = i_4;
int _e260 = i_4;
float _e262 = hit();
float _e270 = hash(vec2(float(_e260), ((_e262 * 5.0) + floor((beat + 0.5)))));
float _e271 = swapped(vec2(_e252, ((_e254 - row) + g_1.y)), _e259, _e270);
d_2 = _e271;
}
float bow = (y / 0.46);
vec3 n_5 = normalize(vec3((q_7.x * 0.1), ((bow * 0.32) + ((((0.5 - (flap * 0.5)) * turning) * sign(y)) * 1.6)), 1.0));
float lit = (0.55 + (0.55 * max(dot(n_5, _e4), 0.0)));
float hinge = (1.0 - (0.6 * exp((-(abs(y)) / 0.03))));
float seam = lisse(0.003, 0.01, abs(y));
float shade = ((lit * hinge) * mix(1.0, (0.45 + (0.55 * flap)), turning));
float _e346 = gloss(n_5, _e5, _e4, 0.45);
vec3 plate = ((mix(vec3(0.05, 0.053, 0.064), vec3(0.115, 0.12, 0.14), (0.5 - (bow * 0.5))) * (1.0 + (0.9 * lisse(-0.022, 0.0, b)))) + ((vec3(0.55, 0.6, 0.7) * _e346) * 0.16));
vec3 _e355 = one();
vec3 _e358 = two();
vec3 c2_ = (mix(mix(vec3(1.0, 0.93, 0.75), _e355, 0.35), _e358, (turning * 0.5)) * (0.95 + (0.4 * _e3)));
float _e371 = d_2;
float _e372 = ink(_e371);
body = (mix((plate * shade), ((c2_ * shade) * 1.12), _e372) * mix(0.18, 1.0, seam));
float pin = max((abs(((abs(q_7.x) - half_.x) + 0.018)) - 0.018), (abs(y) - 0.05));
vec3 _e392 = body;
float _e405 = ink(pin);
body = mix(_e392, (vec3(0.42, 0.44, 0.48) * (0.45 + (0.8 * lisse(0.05, -0.05, y)))), _e405);
vec3 _e407 = body;
float _e408 = ink(b);
vec4 _e409 = paint(_e407, _e408);
vec4 _e422 = upon(_e409, vec4(0.0, 0.0, 0.0, (0.7 * exp((-(max(b, 0.0)) / 0.03)))));
vec4 _e423 = o;
vec4 _e424 = upon(_e422, _e423);
o = _e424;
}
}
vec4 _e428 = o;
vec4 _e429 = under_1;
vec4 _e430 = upon(_e428, _e429);
return _e430;
}
vec4 shown(vec2 uv_8) {
vec4 c_6 = vec4(0.0);
if (PAINTED) {
vec4 _e4 = effect(vec2(0.0), uv_8);
return _e4;
}
float t_3 = _group_1_binding_2_fs.life.x;
float _e20 = _group_1_binding_2_fs.place.w;
float pop = ((1.0 + (0.16 * exp((-(t_3) * 10.0)))) + (0.06 * (1.0 - _e20)));
vec2 _e26 = place(uv_8);
vec4 _e29 = effect((_e26 / vec2(pop)), uv_8);
float _e33 = _group_1_binding_2_fs.place.w;
float _e38 = _group_1_binding_2_fs.place.w;
c_6 = ((_e29 * _e33) * _e38);
vec4 _e41 = c_6;
float _e53 = c_6.w;
c_6 = vec4((_e41.xyz * (1.0 + (0.9 * exp((-(t_3) * 7.0))))), min(_e53, 1.0));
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
vec3 shoulder(vec3 c_7) {
vec3 m_1 = max((c_7 - vec3(0.82)), vec3(0.0));
return (min(c_7, vec3(0.82)) + (0.18 * (vec3(1.0) - exp((-(m_1) / vec3(0.18))))));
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
float d_5 = (_e16 - _e7);
float _e19 = q.x;
float _e21 = q.x;
float _e25 = q.y;
float _e30 = _group_0_binding_0_fs.time;
float _e33 = noise(vec2((_e21 * 9.0), ((_e25 * 70.0) - _e30)));
q = vec2((_e19 + (((_e33 - 0.5) * 0.1) * d_5)), (_e7 - (d_5 * 1.15)));
k = (0.42 * exp((-(d_5) * 6.5)));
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
