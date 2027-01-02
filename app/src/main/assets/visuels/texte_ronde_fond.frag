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
uniform highp sampler2D _group_1_binding_4_fs;
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float hash(vec2 p) {
uint h = 0u;
uvec2 q_1 = uvec2(ivec2(floor((p * 16.0))));
h = ((q_1.x * 1597334677u) ^ (q_1.y * 3812015801u));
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
float vignette(vec2 uv_1, float k) {
return (1.0 - (k * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
float kick(float k_1) {
float _e4 = _group_1_binding_2_fs.low.y;
float _e11 = _group_1_binding_2_fs.low.z;
float _e20 = _group_1_binding_2_fs.mode.z;
return ((exp((-(_e4) * k_1)) * (0.5 + (0.5 * _e11))) * _e20);
}
float steps(float k_2) {
float _e4 = _group_1_binding_2_fs.low.x;
float _e10 = _group_1_binding_2_fs.low.y;
return ((_e4 + 1.0) - exp((-(_e10) * k_2)));
}
int count() {
float _e3 = _group_1_binding_2_fs.size.x;
return int(_e3);
}
float luma(vec3 c_2) {
return dot(c_2, vec3(0.3, 0.59, 0.11));
}
vec3 lively(vec3 c_3) {
return (c_3 / vec3(max(max(c_3.x, max(c_3.y, c_3.z)), 0.02)));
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
float letter(int i, vec2 q) {
Glyph g = _group_1_binding_2_fs.glyphs[i];
vec2 c_10 = clamp(q, -(g.at.zw), g.at.zw);
vec2 e = (vec2(0.5) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
vec2 t = clamp((g.source.xy + ((((c_10 / g.at.zw) * 0.5) + vec2(0.5)) * g.source.zw)), (g.source.xy + e), ((g.source.xy + g.source.zw) - e));
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2(t), 0.0);
return (_e45.x + length((q - c_10)));
}
vec3 eye(vec2 p_1) {
return normalize(vec3((-(p_1) * 0.22), 1.0));
}
float gloss(vec3 n, vec3 v, vec3 l, float rough) {
vec3 h_1 = normalize((l + v));
float a_1 = (rough * rough);
float nh = max(dot(n, h_1), 0.0);
float lh = max(dot(l, h_1), 0.1);
float q_2 = (((nh * nh) * ((a_1 * a_1) - 1.0)) + 1.0);
return min((((((a_1 * a_1) / (q_2 * q_2)) * max(dot(n, l), 0.0)) * 0.25) / ((lh * lh) * (rough + 0.5))), 6.0);
}
vec3 lamp() {
float _e2 = _group_0_binding_0_fs.time;
float _e6 = steps(3.0);
float a_2 = (0.55 * sin(((_e2 * 0.45) + (_e6 * 0.55))));
return normalize(vec3((-0.45 + a_2), -0.75, 0.75));
}
vec3 studio(vec3 r) {
vec3 c_4 = vec3(0.0);
float _e4 = _group_0_binding_0_fs.time;
float _e8 = steps(3.0);
float x = (r.x + (0.25 * sin(((_e4 * 0.45) + (_e8 * 0.55)))));
vec3 _e16 = two();
vec3 _e22 = one();
c_4 = mix(((_e16 * 0.13) + vec3(0.015)), ((_e22 * 0.07) + vec3(0.1, 0.11, 0.14)), lisse(0.25, -0.5, r.y));
vec3 _e36 = c_4;
c_4 = (_e36 + (((vec3(1.35, 1.3095001, 1.2420001) * lisse(-0.22, -0.36, r.y)) * lisse(-0.92, -0.72, r.y)) * lisse(0.8, 0.55, abs(x))));
vec3 _e57 = c_4;
vec3 _e58 = one();
vec3 _e66 = two();
c_4 = (_e57 + ((((_e58 * lisse(0.16, 0.05, abs((x - 0.7)))) + (_e66 * lisse(0.16, 0.05, abs((x + 0.74))))) * 0.95) * lisse(0.75, 0.35, abs(r.y))));
vec3 _e84 = c_4;
vec3 _e85 = two();
return (_e84 + ((_e85 * 0.3) * lisse(0.35, 0.85, r.y)));
}
vec3 backdrop(vec2 uv_2) {
vec2 s = vec2(uvec2(textureSize(_group_1_binding_4_fs, 0).xy));
float a_3 = (s.x / s.y);
float _e7 = ratio();
float _e11 = ratio();
float _e15 = ratio();
vec2 fit = ((a_3 > _e15) ? vec2((_e11 / a_3), 1.0) : vec2(1.0, (a_3 / _e7)));
float l_2 = max(log2((s.y / 20.0)), 0.0);
vec2 t_1 = (s / vec2(exp2(floor(l_2))));
vec2 x_1 = ((((((uv_2 - vec2(0.5)) * fit) * 0.88) + vec2(0.5)) * t_1) - vec2(0.5));
vec2 i_1 = floor(x_1);
vec2 f = (x_1 - i_1);
vec2 v_1 = (vec2(1.0) - f);
vec2 a0_ = ((((v_1 * v_1) * v_1) / vec2(6.0)) + (((vec2(4.0) - ((6.0 * f) * f)) + (((3.0 * f) * f) * f)) / vec2(6.0)));
vec2 h0_ = ((i_1 + ((((vec2(4.0) - ((6.0 * f) * f)) + (((3.0 * f) * f) * f)) / vec2(6.0)) / a0_)) - vec2(0.5));
vec2 h1_ = ((i_1 + ((((f * f) * f) / vec2(6.0)) / (vec2(1.0) - a0_))) + vec2(1.5));
vec4 _e105 = textureLod(_group_1_binding_4_fs, vec2((vec2(h0_.x, h0_.y) / t_1)), floor(l_2));
vec4 _e118 = textureLod(_group_1_binding_4_fs, vec2((vec2(h1_.x, h0_.y) / t_1)), floor(l_2));
vec4 _e134 = textureLod(_group_1_binding_4_fs, vec2((vec2(h0_.x, h1_.y) / t_1)), floor(l_2));
vec4 _e147 = textureLod(_group_1_binding_4_fs, vec2((h1_ / t_1)), floor(l_2));
vec3 c_11 = (((((_e105.xyz * a0_.x) * a0_.y) + ((_e118.xyz * (1.0 - a0_.x)) * a0_.y)) + ((_e134.xyz * a0_.x) * (1.0 - a0_.y))) + ((_e147.xyz * (1.0 - a0_.x)) * (1.0 - a0_.y)));
float _e158 = luma(c_11);
vec3 _e163 = two();
vec3 _e164 = one();
float _e170 = kick(3.0);
return ((c_11 * mix(0.62, 0.3, _e158)) + ((mix(_e163, _e164, uv_2.x) * 0.018) * (1.0 + (2.0 * _e170))));
}
float motes(vec2 uv_3) {
float c_5 = 0.0;
int l_1 = 0;
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e97 = l_1;
l_1 = (_e97 + 1);
}
loop_init = false;
int _e5 = l_1;
if ((_e5 < 2)) {
} else {
break;
}
{
int _e8 = l_1;
float n_1 = (9.0 + (8.0 * float(_e8)));
float _e14 = ratio();
float _e21 = _group_0_binding_0_fs.time;
int _e24 = l_1;
float _e32 = _group_0_binding_0_fs.time;
int _e33 = l_1;
vec2 q_3 = (((uv_3 * vec2(_e14, 1.0)) * n_1) + vec2((sin(((_e21 * 0.11) + float(_e24))) * 0.7), (_e32 * (0.1 + (0.06 * float(_e33))))));
vec2 id = floor(q_3);
int _e43 = l_1;
float _e49 = hash((id + vec2((31.0 * float(_e43)))));
if ((_e49 > 0.7)) {
float _e55 = hash((id + vec2(3.0)));
float _e59 = hash((id + vec2(9.0)));
vec2 o_1 = ((vec2(_e55, _e59) - vec2(0.5)) * 0.6);
float d_1 = (length(((fract(q_3) - vec2(0.5)) - o_1)) / n_1);
float _e73 = c_5;
float _e82 = _group_0_binding_0_fs.time;
c_5 = (_e73 + ((lisse(0.0034, 0.0, d_1) * (_e49 - 0.68)) * (1.2 + (0.8 * sin(((_e82 * (0.5 + _e49)) + (_e49 * 40.0)))))));
}
}
}
float _e99 = c_5;
return _e99;
}
float ink(float d) {
float _e1 = px();
return clamp((0.5 - (d / _e1)), 0.0, 1.0);
}
vec4 paint(vec3 c_6, float a) {
return vec4((c_6 * a), a);
}
vec4 light(vec3 c_7) {
return vec4(c_7, 0.0);
}
vec4 upon(vec4 top, vec4 under) {
return (top + (under * (1.0 - top.w)));
}
vec2 place(vec2 uv_4) {
vec4 _e3 = _group_1_binding_2_fs.place;
float _e6 = ratio();
float _e13 = _group_1_binding_2_fs.place.z;
return (((uv_4 - _e3.xy) * vec2(_e6, 1.0)) / vec2(_e13));
}
vec4 effect(vec2 p_2, vec2 uv_5) {
float best = -9.0;
vec4 o = vec4(0.0);
float halo = 0.0;
int j = 0;
bool local_1 = false;
vec4 body = vec4(0.0);
int _e2 = count();
if ((_e2 == 0)) {
return vec4(0.0);
}
int turns = max(((11 + _e2) / (_e2 + 1)), 1);
int all_ = (turns * (_e2 + 1));
float gap = (TAU / float(all_));
float r_1 = (0.86 / gap);
float _e25 = _group_1_binding_2_fs.size.z;
float half_ = ((_e25 * 0.5) + 0.25);
float e_1 = ((half_ / r_1) * 0.7);
float _e34 = kick(4.0);
float _e36 = steps(3.2);
float _e39 = _group_0_binding_0_fs.time;
float go = (((_e36 + (_e39 * 0.1)) * 0.5) * gap);
vec3 _e53 = lamp();
vec3 _e54 = eye(p_2);
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e261 = j;
j = (_e261 + 1);
}
loop_init_1 = false;
int _e57 = j;
if ((_e57 < all_)) {
} else {
break;
}
{
int _e59 = j;
int i_2 = (_e59 % (_e2 + 1));
if ((i_2 == _e2)) {
continue;
}
int _e64 = j;
float a_4 = (((float(_e64) - (float((_e2 - 1)) * 0.5)) * gap) - go);
float z = cos(a_4);
float s_1 = ((e_1 * (1.0 + (0.24 * z))) * 1.02);
float thin = max(abs(z), 0.06);
vec2 at = vec2(((sin(a_4) * r_1) * s_1), ((((z * 0.2) * e_1) * min(r_1, 2.4)) - ((0.05 * _e34) * (1.0 + z))));
vec4 g_1 = _group_1_binding_2_fs.glyphs[i_2].at;
vec2 q_4 = (((p_2 - at) / vec2(s_1)) / vec2((thin * sign((z + 0.0001))), 1.0));
if (!(((abs(q_4.x) * thin) > (g_1.z + 0.3)))) {
local_1 = (abs(q_4.y) > (g_1.w + 0.3));
} else {
local_1 = true;
}
bool _e133 = local_1;
if (_e133) {
continue;
}
float _e134 = letter(i_2, q_4);
float d_2 = ((_e134 * s_1) * mix(thin, 1.0, 0.35));
vec3 _e140 = two();
vec3 _e141 = one();
vec3 c_12 = (mix(_e140, _e141, lisse(-0.6, 0.8, z)) * (0.16 + (0.95 * lisse(-1.0, 0.9, z))));
float _e154 = halo;
halo = (_e154 + (((exp((-(max(d_2, 0.0)) / (0.06 * s_1))) * lisse(-0.8, 1.0, z)) * lisse(0.3, 0.1, (max(d_2, 0.0) / s_1))) * (0.12 + (0.7 * _e34))));
float _e179 = ink(d_2);
if ((_e179 <= 0.0)) {
continue;
}
vec4 _e184 = paint((c_12 * 0.72), _e179);
body = _e184;
if ((z > -0.2)) {
float t_2 = clamp((1.0 + (_e134 / 0.11)), 0.0, 1.0);
float _e199 = letter(i_2, (q_4 + vec2(0.016, 0.0)));
float _e204 = letter(i_2, (q_4 + vec2(0.0, 0.016)));
vec2 g2_ = (vec2((_e199 - _e134), (_e204 - _e134)) / vec2(0.016));
vec3 turned = vec3((sin(a_4) * 0.75), 0.0, max(z, 0.1));
vec3 n3_ = normalize((vec3(((g2_ * t_2) * 1.6), 0.0) + turned));
vec3 _e225 = studio(reflect(-(_e54), n3_));
float _e239 = gloss(n3_, _e54, _e53, 0.25);
vec4 _e249 = paint(((c_12 * (0.42 + (0.62 * max(dot(n3_, _e53), 0.0)))) + (((_e225 * 0.22) + ((vec3(1.0) * _e239) * 0.9)) * lisse(-0.2, 0.5, z))), _e179);
body = _e249;
}
float _e250 = best;
if ((z > _e250)) {
vec4 _e252 = body;
vec4 _e253 = o;
vec4 _e254 = upon(_e252, _e253);
o = _e254;
if ((_e179 > 0.5)) {
best = z;
}
} else {
vec4 _e257 = o;
vec4 _e258 = body;
vec4 _e259 = upon(_e257, _e258);
o = _e259;
}
}
}
vec4 _e263 = o;
vec4 _e282 = upon(_e263, vec4(0.0, 0.0, 0.0, (0.3 * exp((-(max((length((p_2 / vec2(half_, 0.9))) - 0.9), 0.0)) * 5.0)))));
vec3 _e283 = one();
float _e284 = halo;
vec4 _e288 = light(((_e283 * _e284) * 0.45));
return (_e282 + _e288);
}
vec4 shown(vec2 uv_6) {
vec4 c_8 = vec4(0.0);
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
vec3 shoulder(vec3 c_9) {
vec3 m_1 = max((c_9 - vec3(0.82)), vec3(0.0));
return (min(c_9, vec3(0.82)) + (0.18 * (vec3(1.0) - exp((-(m_1) / vec3(0.18))))));
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec3 c = vec3(0.0);
bool local = false;
float _e1 = ratio();
vec2 s_2 = vec2(_e1, 1.0);
vec4 _e6 = _group_1_binding_2_fs.card;
vec2 half_1 = ((_e6.zw * 0.5) * s_2);
vec4 _e14 = _group_1_binding_2_fs.card;
vec4 _e19 = _group_1_binding_2_fs.card;
vec2 q_5 = (((in_.uv - _e14.xy) - (_e19.zw * 0.5)) * s_2);
vec2 e_2 = (abs(q_5) - half_1);
float d_3 = (length(max(e_2, vec2(0.0))) + min(max(e_2.x, e_2.y), 0.0));
float _e40 = _group_0_binding_0_fs.size.y;
float one_1 = (1.0 / _e40);
if ((d_3 < (-3.0 * one_1))) {
_fs2p_location0 = vec4(0.0, 0.0, 0.0, 1.0);
return;
}
vec3 _e52 = backdrop(in_.uv);
float _e55 = vignette(in_.uv, 0.55);
c = (_e52 * _e55);
vec3 _e58 = c;
vec3 _e61 = one();
float _e65 = motes(in_.uv);
c = (_e58 + ((mix(vec3(1.0), _e61, 0.4) * _e65) * 0.35));
int _e70 = count();
if ((_e70 > 0)) {
float _e78 = _group_1_binding_2_fs.place.w;
local = (_e78 > 0.0);
} else {
local = false;
}
bool _e82 = local;
if (_e82) {
vec4 _e84 = shown(in_.uv);
vec3 _e85 = c;
c = ((_e85 * (1.0 - clamp(_e84.w, 0.0, 1.0))) + _e84.xyz);
}
vec2 o_2 = (abs((q_5 - vec2(0.0, 0.014))) - half_1);
float near = (length(max(o_2, vec2(0.0))) + min(max(o_2.x, o_2.y), 0.0));
vec3 _e111 = c;
vec3 _e112 = shoulder(_e111);
c = (_e112 * ((1.0 - (0.72 * exp((-(max(near, 0.0)) / 0.022)))) - (0.24 * exp((-(max(near, 0.0)) / 0.1)))));
float _e136 = _group_1_binding_2_fs.card.w;
float wide = (0.0055 * lisse(1.0, 0.95, _e136));
float rim = (clamp((0.5 - ((d_3 - wide) / one_1)), 0.0, 1.0) * step(0.0005, wide));
float shine = (0.8 + (0.2 * dot(normalize((q_5 + vec2(0.0001))), vec2(-0.5, -0.86))));
vec3 _e164 = c;
vec3 _e167 = one();
vec4 _e173 = dither(mix(_e164, (mix(vec3(0.95), _e167, 0.1) * shine), rim), in_.uv);
_fs2p_location0 = _e173;
return;
}
