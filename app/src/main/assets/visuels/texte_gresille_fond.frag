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
vec3 hue(float h_1) {
return clamp((abs(((fract(vec3(h_1, (h_1 + 0.6667), (h_1 + 0.3333))) * 6.0) - vec3(3.0))) - vec3(1.0)), vec3(0.0), vec3(1.0));
}
vec4 dither(vec3 c_1, vec2 uv) {
vec2 _e4 = _group_0_binding_0_fs.size;
float _e8 = _group_0_binding_0_fs.time;
float _e11 = hash(((uv * _e4) + vec2(_e8)));
return vec4((c_1 + vec3(((_e11 - 0.5) / 255.0))), 1.0);
}
mat2x2 rot(float a) {
return mat2x2(vec2(cos(a), sin(a)), vec2(-(sin(a)), cos(a)));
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
float hit() {
float _e3 = _group_1_binding_2_fs.low.x;
return _e3;
}
int count() {
float _e3 = _group_1_binding_2_fs.size.x;
return int(_e3);
}
float dice(float k_2) {
float _e1 = hit();
float _e5 = hash(vec2((_e1 + 0.5), k_2));
return _e5;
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
vec2 c_11 = clamp(q, -(g.at.zw), g.at.zw);
vec2 e = (vec2(0.5) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
vec2 t_1 = clamp((g.source.xy + ((((c_11 / g.at.zw) * 0.5) + vec2(0.5)) * g.source.zw)), (g.source.xy + e), ((g.source.xy + g.source.zw) - e));
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2(t_1), 0.0);
return (_e45.x + length((q - c_11)));
}
int column(int row, float x) {
vec4 r_4 = _group_1_binding_2_fs.rows[row];
int c_12 = ((row * 64) + min(max(int(((x - r_4.z) * r_4.w)), 0), 63));
uint _e27 = _group_1_binding_2_fs.cols[(c_12 / 16)][((c_12 / 4) % 4)];
return int(((_e27 >> uint(((c_12 % 4) * 8))) & 255u));
}
vec4 pose(int i_1) {
return vec4(0.0, 0.0, 0.0, 1.0);
}
Hit within(vec2 p_1, float far) {
Hit best = Hit(0.0, 0, vec2(0.0));
int first = 0;
int r = 1;
int l = 0;
int t = 0;
bool local_1 = false;
best = Hit(far, 0, vec2(9.0));
float _e10 = _group_1_binding_2_fs.life.w;
int n = int(_e10);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e39 = r;
r = (_e39 + 1);
}
loop_init = false;
int _e16 = r;
if ((_e16 < n)) {
} else {
break;
}
{
int _e21 = r;
float _e24 = _group_1_binding_2_fs.rows[_e21].x;
int _e30 = first;
float _e33 = _group_1_binding_2_fs.rows[_e30].x;
if ((abs((p_1.y - _e24)) < abs((p_1.y - _e33)))) {
int _e37 = r;
first = _e37;
}
}
}
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e128 = l;
l = (_e128 + 1);
}
loop_init_1 = false;
int _e43 = l;
if ((_e43 < n)) {
} else {
break;
}
{
int _e45 = first;
int _e46 = l;
int row_1 = ((_e45 + _e46) % n);
vec4 r_5 = _group_1_binding_2_fs.rows[row_1];
float _e62 = best.d;
if ((((abs((p_1.y - r_5.x)) - r_5.y) - 0.2) >= _e62)) {
continue;
}
int _e65 = column(row_1, p_1.x);
t = 0;
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e125 = t;
t = (_e125 + 1);
}
loop_init_2 = false;
int _e68 = t;
if ((_e68 < 3)) {
} else {
break;
}
{
int _e71 = t;
int _e75 = t;
int i_2 = ((_e65 + (_e71 & 1)) - (_e75 >> 1u));
if (!((i_2 < 0))) {
int _e84 = count();
local_1 = (i_2 >= _e84);
} else {
local_1 = true;
}
bool _e87 = local_1;
if (_e87) {
continue;
}
vec4 g_1 = _group_1_binding_2_fs.glyphs[i_2].at;
vec4 _e93 = pose(i_2);
mat2x2 _e96 = rot(-(_e93.z));
vec2 q_2 = ((_e96 * ((p_1 - g_1.xy) - _e93.xy)) / vec2(_e93.w));
float _e115 = best.d;
if (((length(max((abs(q_2) - g_1.zw), vec2(0.0))) * _e93.w) >= _e115)) {
continue;
}
float _e117 = letter(i_2, q_2);
float d_5 = (_e117 * _e93.w);
float _e121 = best.d;
if ((d_5 < _e121)) {
best = Hit(d_5, i_2, q_2);
}
}
}
}
}
Hit _e130 = best;
return _e130;
}
Hit word(vec2 p_2) {
Hit _e2 = within(p_2, 100.0);
return _e2;
}
vec2 slope(Hit h_2) {
vec2 e_1 = vec2(0.016, 0.0);
float _e8 = letter(h_2.i, (h_2.q + e_1.xy));
float _e13 = letter(h_2.i, (h_2.q - e_1.xy));
float _e19 = letter(h_2.i, (h_2.q + e_1.yx));
float _e24 = letter(h_2.i, (h_2.q - e_1.yx));
vec2 g_2 = (vec2((_e8 - _e13), (_e19 - _e24)) / vec2((2.0 * e_1.x)));
vec4 _e33 = pose(h_2.i);
mat2x2 _e35 = rot(_e33.z);
return (_e35 * g_2);
}
vec3 backdrop(vec2 uv_2) {
vec2 s = vec2(uvec2(textureSize(_group_1_binding_4_fs, 0).xy));
float a_2 = (s.x / s.y);
float _e7 = ratio();
float _e11 = ratio();
float _e15 = ratio();
vec2 fit = ((a_2 > _e15) ? vec2((_e11 / a_2), 1.0) : vec2(1.0, (a_2 / _e7)));
float l_2 = max(log2((s.y / 20.0)), 0.0);
vec2 t_2 = (s / vec2(exp2(floor(l_2))));
vec2 x_1 = ((((((uv_2 - vec2(0.5)) * fit) * 0.88) + vec2(0.5)) * t_2) - vec2(0.5));
vec2 i_3 = floor(x_1);
vec2 f = (x_1 - i_3);
vec2 v = (vec2(1.0) - f);
vec2 a0_ = ((((v * v) * v) / vec2(6.0)) + (((vec2(4.0) - ((6.0 * f) * f)) + (((3.0 * f) * f) * f)) / vec2(6.0)));
vec2 h0_ = ((i_3 + ((((vec2(4.0) - ((6.0 * f) * f)) + (((3.0 * f) * f) * f)) / vec2(6.0)) / a0_)) - vec2(0.5));
vec2 h1_ = ((i_3 + ((((f * f) * f) / vec2(6.0)) / (vec2(1.0) - a0_))) + vec2(1.5));
vec4 _e105 = textureLod(_group_1_binding_4_fs, vec2((vec2(h0_.x, h0_.y) / t_2)), floor(l_2));
vec4 _e118 = textureLod(_group_1_binding_4_fs, vec2((vec2(h1_.x, h0_.y) / t_2)), floor(l_2));
vec4 _e134 = textureLod(_group_1_binding_4_fs, vec2((vec2(h0_.x, h1_.y) / t_2)), floor(l_2));
vec4 _e147 = textureLod(_group_1_binding_4_fs, vec2((h1_ / t_2)), floor(l_2));
vec3 c_13 = (((((_e105.xyz * a0_.x) * a0_.y) + ((_e118.xyz * (1.0 - a0_.x)) * a0_.y)) + ((_e134.xyz * a0_.x) * (1.0 - a0_.y))) + ((_e147.xyz * (1.0 - a0_.x)) * (1.0 - a0_.y)));
float _e158 = luma(c_13);
vec3 _e163 = two();
vec3 _e164 = one();
float _e170 = kick(3.0);
return ((c_13 * mix(0.62, 0.3, _e158)) + ((mix(_e163, _e164, uv_2.x) * 0.018) * (1.0 + (2.0 * _e170))));
}
float motes(vec2 uv_3) {
float c_4 = 0.0;
int l_1 = 0;
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e97 = l_1;
l_1 = (_e97 + 1);
}
loop_init_3 = false;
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
vec2 o = ((vec2(_e55, _e59) - vec2(0.5)) * 0.6);
float d_6 = (length(((fract(q_3) - vec2(0.5)) - o)) / n_1);
float _e73 = c_4;
float _e82 = _group_0_binding_0_fs.time;
c_4 = (_e73 + ((lisse(0.0034, 0.0, d_6) * (_e49 - 0.68)) * (1.2 + (0.8 * sin(((_e82 * (0.5 + _e49)) + (_e49 * 40.0)))))));
}
}
}
float _e99 = c_4;
return _e99;
}
float ink(float d) {
float _e1 = px();
return clamp((0.5 - (d / _e1)), 0.0, 1.0);
}
vec4 paint(vec3 c_5, float a_1) {
return vec4((c_5 * a_1), a_1);
}
vec4 light(vec3 c_6) {
return vec4(c_6, 0.0);
}
vec4 upon(vec4 top, vec4 under) {
return (top + (under * (1.0 - top.w)));
}
vec4 dusk(float d_1, float r_1, float k_3) {
return vec4(0.0, 0.0, 0.0, (k_3 * exp((-(max(d_1, 0.0)) / r_1))));
}
vec4 tube(float d_2, float r_2, vec3 c_7, float power) {
float a_3 = abs(d_2);
float core = lisse(r_2, (r_2 * 0.2), a_3);
float glass = lisse((r_2 * 1.7), (r_2 * 0.8), a_3);
float glow = (0.55 * exp((-(a_3) / (r_2 * 2.6))));
return vec4((((c_7 * ((glass * 0.9) + glow)) + ((vec3(0.85) * core) * min(power, 1.0))) * power), (glass * min((power * 1.4), 1.0)));
}
vec3 halo(float d_3, vec3 c_8, float power_1) {
float a_4 = abs(d_3);
return ((c_8 * ((0.2 * exp((-(a_4) / 0.16))) + (0.08 * exp((-(a_4) / 0.5))))) * power_1);
}
vec4 dead(float d_4, float r_3) {
float a_5 = abs(d_4);
float _e18 = ink((a_5 - (r_3 * 1.2)));
vec4 _e21 = paint((vec3(0.16, 0.16, 0.2) + vec3((0.18 * lisse((r_3 * 0.7), 0.0, a_5)))), (0.75 * _e18));
return _e21;
}
vec2 place(vec2 uv_4) {
vec4 _e3 = _group_1_binding_2_fs.place;
float _e6 = ratio();
float _e13 = _group_1_binding_2_fs.place.z;
return (((uv_4 - _e3.xy) * vec2(_e6, 1.0)) / vec2(_e13));
}
vec4 effect(vec2 p_3, vec2 uv_5) {
float _e3 = kick(5.0);
Hit _e4 = word(p_3);
float id_1 = float(_e4.i);
float _e7 = dice(id_1);
float weak = step(0.74, _e7);
float _e12 = _group_0_binding_0_fs.time;
float _e19 = hash(vec2(floor((_e12 * 19.0)), (id_1 * 3.0)));
float buzz = step(0.45, _e19);
float on = mix(1.0, (0.12 + (0.6 * buzz)), (weak * (1.0 - (0.7 * _e3))));
float _e37 = dice((id_1 + 40.0));
float part = (1.0 - (weak * lisse(0.1, 0.35, abs((_e4.q.y - ((_e37 - 0.5) * 0.7))))));
vec3 _e50 = one();
vec3 _e51 = two();
float _e59 = hit();
vec3 c_14 = mix(_e50, _e51, (0.5 + (0.5 * sin((((p_3.x * 0.8) + (p_3.y * 1.3)) + (_e59 * 1.9))))));
vec2 s_1 = ((0.03 + (0.13 * _e3)) * vec2(1.0, 0.25));
Hit _e78 = word((p_3 + s_1));
float a_6 = abs(_e78.d);
Hit _e82 = word((p_3 - s_1));
float b = abs(_e82.d);
vec3 _e86 = hue(0.74);
vec3 _e88 = hue(0.6);
vec3 ghost = (((_e86 * (exp((-(a_6) / 0.012)) + (0.18 * exp((-(a_6) / 0.09))))) + (_e88 * (exp((-(b) / 0.012)) + (0.18 * exp((-(b) / 0.09)))))) * (0.12 + (0.95 * _e3)));
float power_2 = (0.62 + (1.1 * _e3));
float mid = max((_e4.d + 0.028), 0.0);
vec4 _e133 = tube(mid, 0.02, c_14, ((power_2 * on) * mix(1.0, part, weak)));
vec3 _e136 = halo(mid, c_14, (power_2 * 0.85));
vec4 _e137 = light(_e136);
vec4 lit = (_e133 + _e137);
vec3 _e143 = two();
vec4 _e148 = tube((_e4.d - 0.1), 0.0085, _e143, (0.5 + (0.7 * _e3)));
Hit _e154 = within((p_3 - vec2(0.045, 0.065)), 0.1);
float cast_ = (0.42 * lisse(0.05, -0.01, _e154.d));
vec2 _e171 = slope(_e4);
vec3 glint = (((vec3(0.55) * lisse(0.006, 0.0, abs((_e4.d + 0.026)))) * lisse(-0.1, -0.9, _e171.y)) * (1.0 - on));
vec4 _e181 = dead(mid, 0.017);
vec4 _e189 = dusk(_e4.d, 0.45, 0.45);
vec4 _e190 = upon(vec4(0.0, 0.0, 0.0, cast_), _e189);
vec4 _e191 = upon(_e181, _e190);
vec4 _e192 = upon(_e148, _e191);
vec4 _e193 = upon(lit, _e192);
vec4 _e195 = light((ghost + glint));
return (_e193 + _e195);
}
vec4 shown(vec2 uv_6) {
vec4 c_9 = vec4(0.0);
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
c_9 = ((_e29 * _e33) * _e38);
vec4 _e41 = c_9;
float _e53 = c_9.w;
c_9 = vec4((_e41.xyz * (1.0 + (0.9 * exp((-(t_3) * 7.0))))), min(_e53, 1.0));
float _e58 = c_9.x;
float _e60 = c_9.y;
float _e62 = c_9.z;
float m = max(_e58, max(_e60, _e62));
if ((m > 1.0)) {
vec4 _e67 = c_9;
float _e83 = c_9.w;
c_9 = vec4(mix((_e67.xyz / vec3(m)), vec3(1.0), (1.0 - exp((-((m - 1.0)) * 0.45)))), _e83);
}
vec4 _e85 = c_9;
return _e85;
}
vec3 shoulder(vec3 c_10) {
vec3 m_1 = max((c_10 - vec3(0.82)), vec3(0.0));
return (min(c_10, vec3(0.82)) + (0.18 * (vec3(1.0) - exp((-(m_1) / vec3(0.18))))));
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec3 c = vec3(0.0);
bool local = false;
float _e1 = ratio();
vec2 s_2 = vec2(_e1, 1.0);
vec4 _e6 = _group_1_binding_2_fs.card;
vec2 half_ = ((_e6.zw * 0.5) * s_2);
vec4 _e14 = _group_1_binding_2_fs.card;
vec4 _e19 = _group_1_binding_2_fs.card;
vec2 q_4 = (((in_.uv - _e14.xy) - (_e19.zw * 0.5)) * s_2);
vec2 e_2 = (abs(q_4) - half_);
float d_7 = (length(max(e_2, vec2(0.0))) + min(max(e_2.x, e_2.y), 0.0));
float _e40 = _group_0_binding_0_fs.size.y;
float one_1 = (1.0 / _e40);
if ((d_7 < (-3.0 * one_1))) {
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
vec2 o_1 = (abs((q_4 - vec2(0.0, 0.014))) - half_);
float near = (length(max(o_1, vec2(0.0))) + min(max(o_1.x, o_1.y), 0.0));
vec3 _e111 = c;
vec3 _e112 = shoulder(_e111);
c = (_e112 * ((1.0 - (0.72 * exp((-(max(near, 0.0)) / 0.022)))) - (0.24 * exp((-(max(near, 0.0)) / 0.1)))));
float _e136 = _group_1_binding_2_fs.card.w;
float wide = (0.0055 * lisse(1.0, 0.95, _e136));
float rim = (clamp((0.5 - ((d_7 - wide) / one_1)), 0.0, 1.0) * step(0.0005, wide));
float shine = (0.8 + (0.2 * dot(normalize((q_4 + vec2(0.0001))), vec2(-0.5, -0.86))));
vec3 _e164 = c;
vec3 _e167 = one();
vec4 _e173 = dither(mix(_e164, (mix(vec3(0.95), _e167, 0.1) * shine), rim), in_.uv);
_fs2p_location0 = _e173;
return;
}
