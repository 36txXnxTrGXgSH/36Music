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
uniform highp sampler2D _group_1_binding_3_fs;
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
float letter(int i, vec2 q) {
Glyph g = _group_1_binding_2_fs.glyphs[i];
vec2 c_8 = clamp(q, -(g.at.zw), g.at.zw);
vec2 e = (vec2(0.5) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
vec2 t = clamp((g.source.xy + ((((c_8 / g.at.zw) * 0.5) + vec2(0.5)) * g.source.zw)), (g.source.xy + e), ((g.source.xy + g.source.zw) - e));
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2(t), 0.0);
return (_e45.x + length((q - c_8)));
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
float ink(float d) {
float _e1 = px();
return clamp((0.5 - (d / _e1)), 0.0, 1.0);
}
vec4 paint(vec3 c_4, float a) {
return vec4((c_4 * a), a);
}
vec4 light(vec3 c_5) {
return vec4(c_5, 0.0);
}
vec4 upon(vec4 top, vec4 under) {
return (top + (under * (1.0 - top.w)));
}
vec2 place(vec2 uv) {
vec4 _e3 = _group_1_binding_2_fs.place;
float _e6 = ratio();
float _e13 = _group_1_binding_2_fs.place.z;
return (((uv - _e3.xy) * vec2(_e6, 1.0)) / vec2(_e13));
}
vec4 effect(vec2 p_2, vec2 uv_1) {
float best = -9.0;
vec4 o = vec4(0.0);
float halo = 0.0;
int j = 0;
bool local = false;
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
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e261 = j;
j = (_e261 + 1);
}
loop_init = false;
int _e57 = j;
if ((_e57 < all_)) {
} else {
break;
}
{
int _e59 = j;
int i_3 = (_e59 % (_e2 + 1));
if ((i_3 == _e2)) {
continue;
}
int _e64 = j;
float a_3 = (((float(_e64) - (float((_e2 - 1)) * 0.5)) * gap) - go);
float z = cos(a_3);
float s = ((e_1 * (1.0 + (0.24 * z))) * 1.02);
float thin = max(abs(z), 0.06);
vec2 at = vec2(((sin(a_3) * r_1) * s), ((((z * 0.2) * e_1) * min(r_1, 2.4)) - ((0.05 * _e34) * (1.0 + z))));
vec4 g_1 = _group_1_binding_2_fs.glyphs[i_3].at;
vec2 q_3 = (((p_2 - at) / vec2(s)) / vec2((thin * sign((z + 0.0001))), 1.0));
if (!(((abs(q_3.x) * thin) > (g_1.z + 0.3)))) {
local = (abs(q_3.y) > (g_1.w + 0.3));
} else {
local = true;
}
bool _e133 = local;
if (_e133) {
continue;
}
float _e134 = letter(i_3, q_3);
float d_1 = ((_e134 * s) * mix(thin, 1.0, 0.35));
vec3 _e140 = two();
vec3 _e141 = one();
vec3 c_9 = (mix(_e140, _e141, lisse(-0.6, 0.8, z)) * (0.16 + (0.95 * lisse(-1.0, 0.9, z))));
float _e154 = halo;
halo = (_e154 + (((exp((-(max(d_1, 0.0)) / (0.06 * s))) * lisse(-0.8, 1.0, z)) * lisse(0.3, 0.1, (max(d_1, 0.0) / s))) * (0.12 + (0.7 * _e34))));
float _e179 = ink(d_1);
if ((_e179 <= 0.0)) {
continue;
}
vec4 _e184 = paint((c_9 * 0.72), _e179);
body = _e184;
if ((z > -0.2)) {
float t_1 = clamp((1.0 + (_e134 / 0.11)), 0.0, 1.0);
float _e199 = letter(i_3, (q_3 + vec2(0.016, 0.0)));
float _e204 = letter(i_3, (q_3 + vec2(0.0, 0.016)));
vec2 g2_ = (vec2((_e199 - _e134), (_e204 - _e134)) / vec2(0.016));
vec3 turned = vec3((sin(a_3) * 0.75), 0.0, max(z, 0.1));
vec3 n3_ = normalize((vec3(((g2_ * t_1) * 1.6), 0.0) + turned));
vec3 _e225 = studio(reflect(-(_e54), n3_));
float _e239 = gloss(n3_, _e54, _e53, 0.25);
vec4 _e249 = paint(((c_9 * (0.42 + (0.62 * max(dot(n3_, _e53), 0.0)))) + (((_e225 * 0.22) + ((vec3(1.0) * _e239) * 0.9)) * lisse(-0.2, 0.5, z))), _e179);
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
vec4 shown(vec2 uv_2) {
vec4 c_6 = vec4(0.0);
if (PAINTED) {
vec4 _e4 = effect(vec2(0.0), uv_2);
return _e4;
}
float t_2 = _group_1_binding_2_fs.life.x;
float _e20 = _group_1_binding_2_fs.place.w;
float pop = ((1.0 + (0.16 * exp((-(t_2) * 10.0)))) + (0.06 * (1.0 - _e20)));
vec2 _e26 = place(uv_2);
vec4 _e29 = effect((_e26 / vec2(pop)), uv_2);
float _e33 = _group_1_binding_2_fs.place.w;
float _e38 = _group_1_binding_2_fs.place.w;
c_6 = ((_e29 * _e33) * _e38);
vec4 _e41 = c_6;
float _e53 = c_6.w;
c_6 = vec4((_e41.xyz * (1.0 + (0.9 * exp((-(t_2) * 7.0))))), min(_e53, 1.0));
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
float nearby(vec2 uv_3) {
float y = 0.0;
int i_1 = 0;
float n_1 = min(floor(log2(float(max(uvec2(textureSize(_group_1_binding_4_fs, 0).xy).x, uvec2(textureSize(_group_1_binding_4_fs, 0).xy).y)))), 5.0);
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e53 = i_1;
i_1 = (_e53 + 1);
}
loop_init_1 = false;
int _e17 = i_1;
if ((_e17 < 9)) {
} else {
break;
}
{
int _e20 = i_1;
int _e26 = i_1;
vec2 e_2 = (vec2((float((_e20 % 3)) - 1.0), (float((_e26 / 3)) - 1.0)) * 0.07);
float _e35 = y;
float _e38 = ratio();
vec4 _e45 = textureLod(_group_1_binding_4_fs, vec2((uv_3 + (e_2 * vec2((1.0 / _e38), 1.0)))), n_1);
float _e50 = luma(min(_e45.xyz, vec3(1.0)));
y = (_e35 + _e50);
}
}
float _e55 = y;
return (_e55 / 9.0);
}
vec4 inverse_(vec2 uv_4, vec4 c_7) {
vec3 i_2 = vec3(0.0);
vec4 _e5 = textureLod(_group_1_binding_4_fs, vec2(uv_4), 0.0);
vec3 s_1 = min(_e5.xyz, vec3(1.0));
float _e10 = luma(s_1);
i_2 = (vec3(1.0) - s_1);
vec3 _e15 = i_2;
float _e16 = luma(_e15);
vec3 _e18 = i_2;
i_2 = max(mix(vec3(_e16), _e18, 1.9), vec3(0.0));
float _e24 = nearby(uv_4);
float up = lisse(0.52, 0.42, mix(_e10, _e24, 0.88));
vec3 _e30 = i_2;
vec3 _e33 = i_2;
float _e34 = luma(_e33);
vec3 light_1 = min((_e30 + vec3(max(((_e10 + 0.56) - _e34), 0.0))), vec3(1.0));
vec3 _e43 = i_2;
vec3 _e48 = i_2;
float _e49 = luma(_e48);
vec3 dark = (_e43 * clamp((max((_e10 - 0.44), 0.05) / max(_e49, 0.05)), 0.0, 1.0));
float m_1 = clamp(max(c_7.x, max(c_7.y, c_7.z)), 0.0, 1.0);
float a_4 = max(clamp(c_7.w, 0.0, 1.0), m_1);
vec3 edge = mix(vec3(0.96), vec3(0.02), up);
return vec4((mix(edge, mix(dark, light_1, up), lisse(0.08, 0.4, (m_1 / max(a_4, 0.001)))) * a_4), a_4);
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
float d_2 = _e36.x;
float k_2 = lisse(-0.0015, 0.0025, d_2);
vec4 _e41 = c;
float _e56 = c.w;
c = vec4((_e41.xyz * (k_2 + (((1.0 - k_2) * 0.2) * exp((min(d_2, 0.0) * 45.0))))), (_e56 * k_2));
}
vec4 _e59 = c;
vec2 _e64 = _group_0_binding_0_fs.size;
float _e68 = _group_0_binding_0_fs.time;
float _e71 = hash(((in_.uv * _e64) + vec2(_e68)));
float _e82 = c.w;
_fs2p_location0 = vec4(max((_e59.xyz + vec3(((_e71 - 0.5) / 255.0))), vec3(0.0)), _e82);
return;
}
