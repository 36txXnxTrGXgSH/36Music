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
vec2 i_4 = floor(p_1);
vec2 f = fract(p_1);
vec2 s = ((f * f) * (vec2(3.0) - (2.0 * f)));
float _e10 = hash(i_4);
float _e15 = hash((i_4 + vec2(1.0, 0.0)));
float _e22 = hash((i_4 + vec2(0.0, 1.0)));
float _e27 = hash((i_4 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s.x), mix(_e22, _e27, s.x), s.y);
}
float fbm(vec2 q) {
vec2 p_2 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i = 0;
p_2 = q;
float _e9 = _group_0_binding_0_fs.shape.z;
int n = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i;
i = (_e36 + 1);
}
loop_init = false;
int _e17 = i;
if ((_e17 < n)) {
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
vec3 bright(float k_3) {
vec3 _e4 = hue(fract((k_3 * 0.381966)));
return mix(_e4, vec3(1.0), ((0.3 * _e4.z) * (1.0 - _e4.y)));
}
float px() {
float _e3 = _group_0_binding_0_fs.size.y;
float _e7 = _group_1_binding_2_fs.place.z;
return (1.0 / (_e3 * _e7));
}
float letter(int i_1, vec2 q_1) {
Glyph g = _group_1_binding_2_fs.glyphs[i_1];
vec2 c_9 = clamp(q_1, -(g.at.zw), g.at.zw);
vec2 e = (vec2(0.5) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
vec2 t_1 = clamp((g.source.xy + ((((c_9 / g.at.zw) * 0.5) + vec2(0.5)) * g.source.zw)), (g.source.xy + e), ((g.source.xy + g.source.zw) - e));
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2(t_1), 0.0);
return (_e45.x + length((q_1 - c_9)));
}
int column(int row, float x) {
vec4 r_4 = _group_1_binding_2_fs.rows[row];
int c_10 = ((row * 64) + min(max(int(((x - r_4.z) * r_4.w)), 0), 63));
uint _e27 = _group_1_binding_2_fs.cols[(c_10 / 16)][((c_10 / 4) % 4)];
return int(((_e27 >> uint(((c_10 % 4) * 8))) & 255u));
}
vec4 pose(int i_2) {
float _e1 = hit();
int _e3 = count();
float mine = float(((int(_e1) % max(_e3, 1)) == i_2));
float _e10 = kick(5.5);
float _e14 = hash(vec2(float(i_2), 4.0));
float h_3 = (_e14 - 0.5);
float _e33 = hash(vec2(float(i_2), 7.0));
return vec4(0.0, ((0.05 * h_3) - ((0.16 * mine) * _e10)), ((0.1 * h_3) + (((0.16 * mine) * _e10) * h_3)), ((0.94 + (0.1 * _e33)) + ((0.1 * mine) * _e10)));
}
Hit within(vec2 p_3, float far) {
Hit best = Hit(0.0, 0, vec2(0.0));
int first = 0;
int r = 1;
int l = 0;
int t = 0;
bool local_1 = false;
best = Hit(far, 0, vec2(9.0));
float _e10 = _group_1_binding_2_fs.life.w;
int n_1 = int(_e10);
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e39 = r;
r = (_e39 + 1);
}
loop_init_1 = false;
int _e16 = r;
if ((_e16 < n_1)) {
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
if ((_e43 < n_1)) {
} else {
break;
}
{
int _e45 = first;
int _e46 = l;
int row_1 = ((_e45 + _e46) % n_1);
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
local_1 = (i_5 >= _e84);
} else {
local_1 = true;
}
bool _e87 = local_1;
if (_e87) {
continue;
}
vec4 g_1 = _group_1_binding_2_fs.glyphs[i_5].at;
vec4 _e93 = pose(i_5);
mat2x2 _e96 = rot(-(_e93.z));
vec2 q_3 = ((_e96 * ((p_3 - g_1.xy) - _e93.xy)) / vec2(_e93.w));
float _e115 = best.d;
if (((length(max((abs(q_3) - g_1.zw), vec2(0.0))) * _e93.w) >= _e115)) {
continue;
}
float _e117 = letter(i_5, q_3);
float d_3 = (_e117 * _e93.w);
float _e121 = best.d;
if ((d_3 < _e121)) {
best = Hit(d_3, i_5, q_3);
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
float near(vec2 p_5, int i_3, float r_1) {
vec4 g_2 = _group_1_binding_2_fs.glyphs[i_3].at;
return exp((-(length(max(((abs((p_5 - g_2.xy)) - g_2.zw) + vec2(0.16)), vec2(0.0)))) / r_1));
}
vec2 slope(Hit h_2) {
vec2 e_1 = vec2(0.016, 0.0);
float _e8 = letter(h_2.i, (h_2.q + e_1.xy));
float _e13 = letter(h_2.i, (h_2.q - e_1.xy));
float _e19 = letter(h_2.i, (h_2.q + e_1.yx));
float _e24 = letter(h_2.i, (h_2.q - e_1.yx));
vec2 g_3 = (vec2((_e8 - _e13), (_e19 - _e24)) / vec2((2.0 * e_1.x)));
vec4 _e33 = pose(h_2.i);
mat2x2 _e35 = rot(_e33.z);
return (_e35 * g_3);
}
vec3 backdrop(vec2 uv_2) {
vec2 s_1 = vec2(uvec2(textureSize(_group_1_binding_4_fs, 0).xy));
float a_3 = (s_1.x / s_1.y);
float _e7 = ratio();
float _e11 = ratio();
float _e15 = ratio();
vec2 fit = ((a_3 > _e15) ? vec2((_e11 / a_3), 1.0) : vec2(1.0, (a_3 / _e7)));
float l_2 = max(log2((s_1.y / 20.0)), 0.0);
vec2 t_2 = (s_1 / vec2(exp2(floor(l_2))));
vec2 x_1 = ((((((uv_2 - vec2(0.5)) * fit) * 0.88) + vec2(0.5)) * t_2) - vec2(0.5));
vec2 i_6 = floor(x_1);
vec2 f_1 = (x_1 - i_6);
vec2 v_1 = (vec2(1.0) - f_1);
vec2 a0_ = ((((v_1 * v_1) * v_1) / vec2(6.0)) + (((vec2(4.0) - ((6.0 * f_1) * f_1)) + (((3.0 * f_1) * f_1) * f_1)) / vec2(6.0)));
vec2 h0_ = ((i_6 + ((((vec2(4.0) - ((6.0 * f_1) * f_1)) + (((3.0 * f_1) * f_1) * f_1)) / vec2(6.0)) / a0_)) - vec2(0.5));
vec2 h1_ = ((i_6 + ((((f_1 * f_1) * f_1) / vec2(6.0)) / (vec2(1.0) - a0_))) + vec2(1.5));
vec4 _e105 = textureLod(_group_1_binding_4_fs, vec2((vec2(h0_.x, h0_.y) / t_2)), floor(l_2));
vec4 _e118 = textureLod(_group_1_binding_4_fs, vec2((vec2(h1_.x, h0_.y) / t_2)), floor(l_2));
vec4 _e134 = textureLod(_group_1_binding_4_fs, vec2((vec2(h0_.x, h1_.y) / t_2)), floor(l_2));
vec4 _e147 = textureLod(_group_1_binding_4_fs, vec2((h1_ / t_2)), floor(l_2));
vec3 c_11 = (((((_e105.xyz * a0_.x) * a0_.y) + ((_e118.xyz * (1.0 - a0_.x)) * a0_.y)) + ((_e134.xyz * a0_.x) * (1.0 - a0_.y))) + ((_e147.xyz * (1.0 - a0_.x)) * (1.0 - a0_.y)));
float _e158 = luma(c_11);
vec3 _e163 = two();
vec3 _e164 = one();
float _e170 = kick(3.0);
return ((c_11 * mix(0.62, 0.3, _e158)) + ((mix(_e163, _e164, uv_2.x) * 0.018) * (1.0 + (2.0 * _e170))));
}
float motes(vec2 uv_3) {
float c_4 = 0.0;
int l_1 = 0;
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e97 = l_1;
l_1 = (_e97 + 1);
}
loop_init_4 = false;
int _e5 = l_1;
if ((_e5 < 2)) {
} else {
break;
}
{
int _e8 = l_1;
float n_2 = (9.0 + (8.0 * float(_e8)));
float _e14 = ratio();
float _e21 = _group_0_binding_0_fs.time;
int _e24 = l_1;
float _e32 = _group_0_binding_0_fs.time;
int _e33 = l_1;
vec2 q_4 = (((uv_3 * vec2(_e14, 1.0)) * n_2) + vec2((sin(((_e21 * 0.11) + float(_e24))) * 0.7), (_e32 * (0.1 + (0.06 * float(_e33))))));
vec2 id = floor(q_4);
int _e43 = l_1;
float _e49 = hash((id + vec2((31.0 * float(_e43)))));
if ((_e49 > 0.7)) {
float _e55 = hash((id + vec2(3.0)));
float _e59 = hash((id + vec2(9.0)));
vec2 o = ((vec2(_e55, _e59) - vec2(0.5)) * 0.6);
float d_4 = (length(((fract(q_4) - vec2(0.5)) - o)) / n_2);
float _e73 = c_4;
float _e82 = _group_0_binding_0_fs.time;
c_4 = (_e73 + ((lisse(0.0034, 0.0, d_4) * (_e49 - 0.68)) * (1.2 + (0.8 * sin(((_e82 * (0.5 + _e49)) + (_e49 * 40.0)))))));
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
vec4 paint(vec3 c_5, float a_2) {
return vec4((c_5 * a_2), a_2);
}
vec4 light(vec3 c_6) {
return vec4(c_6, 0.0);
}
vec4 upon(vec4 top, vec4 under) {
return (top + (under * (1.0 - top.w)));
}
vec4 dusk(float d_1, float r_2, float k_4) {
return vec4(0.0, 0.0, 0.0, (k_4 * exp((-(max(d_1, 0.0)) / r_2))));
}
vec4 dead(float d_2, float r_3) {
float a_4 = abs(d_2);
float _e18 = ink((a_4 - (r_3 * 1.2)));
vec4 _e21 = paint((vec3(0.16, 0.16, 0.2) + vec3((0.18 * lisse((r_3 * 0.7), 0.0, a_4)))), (0.75 * _e18));
return _e21;
}
vec2 place(vec2 uv_4) {
vec4 _e3 = _group_1_binding_2_fs.place;
float _e6 = ratio();
float _e13 = _group_1_binding_2_fs.place.z;
return (((uv_4 - _e3.xy) * vec2(_e6, 1.0)) / vec2(_e13));
}
bool inverted() {
float _e3 = _group_1_binding_2_fs.mode.y;
return (_e3 > 1.5);
}
vec4 effect(vec2 p_6, vec2 uv_5) {
float wide = 0.0;
int j = 0;
bool local_2 = false;
vec4 box = vec4(0.0);
vec3 tin = vec3(0.0);
float _e3 = kick(3.0);
Hit _e4 = word(p_6);
float id_1 = float(_e4.i);
float _e10 = _group_1_binding_2_fs.low.z;
float loud = lisse(0.55, 0.9, _e10);
float _e14 = dice(id_1);
float late = (0.05 + (0.32 * _e14));
float _e24 = _group_1_binding_2_fs.low.y;
float _e29 = _group_1_binding_2_fs.low.y;
float on = (lisse(late, (late + 0.03), _e24) + (loud * exp((-(_e29) * 6.0))));
float _e40 = hit();
vec3 _e41 = bright(_e40);
vec3 c_12 = mix(vec3(1.0, 0.8, 0.52), _e41, clamp((_e3 * 1.3), 0.0, 1.0));
float _e51 = _group_1_binding_2_fs.size.z;
float _e55 = _group_1_binding_2_fs.size.w;
vec2 half_ = ((vec2(_e51, _e55) * 0.5) + vec2(0.42, 0.34));
vec2 b = ((abs(p_6) - half_) + vec2(0.22));
float frame = ((length(max(b, vec2(0.0))) + min(max(b.x, b.y), 0.0)) - 0.22);
bool side = (b.x > b.y);
float a_5 = (side ? (p_6.y + 50.0) : (p_6.x + ((p_6.y > 0.0) ? 100.0 : 0.0)));
float bulb = fract((a_5 / 0.2));
float _e101 = hit();
float run = step(0.5, fract(((floor((a_5 / 0.2)) + _e101) * 0.5)));
vec2 at = vec2(((bulb - 0.5) * 0.2), frame);
float dot_ = length(at);
float _e125 = ink((dot_ - 0.03));
float glow = ((exp((-(dot_) / 0.035)) * (0.25 + (0.95 * run))) + (_e125 * (0.3 + (0.7 * run))));
float power = (min(on, 1.4) * (0.85 + (0.6 * _e3)));
float ad = abs(_e4.d);
float glass = lisse(0.044, 0.021, ad);
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e206 = j;
j = (_e206 + 1);
}
loop_init_5 = false;
int _e148 = j;
float _e152 = _group_1_binding_2_fs.life.w;
if ((_e148 < (5 * int(_e152)))) {
} else {
break;
}
{
int _e157 = j;
int _e161 = column((_e157 / 5), p_6.x);
int _e162 = j;
int i_7 = ((_e161 + (_e162 % 5)) - 2);
if (!((i_7 < 0))) {
int _e173 = count();
local_2 = (i_7 >= _e173);
} else {
local_2 = true;
}
bool _e176 = local_2;
if (_e176) {
continue;
}
float _e178 = dice(float(i_7));
float l_3 = (0.05 + (0.32 * _e178));
float _e183 = wide;
float _e185 = near(p_6, i_7, 0.16);
float _e191 = _group_1_binding_2_fs.low.y;
float _e196 = _group_1_binding_2_fs.low.y;
wide = max(_e183, (_e185 * (lisse(l_3, (l_3 + 0.03), _e191) + (loud * exp((-(_e196) * 6.0))))));
}
}
if ((frame < 0.09)) {
float _e220 = fbm(((p_6 * vec2(2.6, 3.4)) + vec2(7.0)));
vec3 _e221 = two();
vec3 enamel = (mix((_e221 * 0.16), vec3(0.035, 0.03, 0.045), 0.55) * (0.75 + (0.5 * _e220)));
float rust = lisse(0.62, 0.74, (_e220 + (0.16 * exp((frame / 0.1)))));
tin = mix(enamel, vec3(0.1, 0.045, 0.025), (rust * 0.7));
vec3 _e252 = tin;
vec3 _e253 = tin;
float _e255 = wide;
tin = (_e252 + ((((_e253 * c_12) * _e255) * (5.0 + (4.0 * _e3))) + ((vec3(1.0, 0.72, 0.36) * exp((-(abs(frame)) / 0.09))) * (0.035 + (0.05 * run)))));
vec3 _e279 = tin;
tin = (_e279 * (1.0 - ((0.45 * exp((-(max((frame + 0.0), -0.4)) * -14.0))) * step(frame, -0.05))));
float round_ = clamp((abs(frame) / 0.05), 0.0, 1.0);
float lit = sqrt(max((1.0 - (round_ * round_)), 0.0));
vec3 brass = mix(vec3(0.1, 0.065, 0.03), vec3(0.62, 0.45, 0.22), (lit * (0.55 + (0.45 * lisse(0.02, -0.02, p_6.y)))));
float _e329 = ink((abs(frame) - 0.05));
vec4 _e330 = paint(brass, _e329);
vec3 _e331 = tin;
float _e332 = ink(frame);
vec4 _e335 = paint(_e331, (0.94 * _e332));
vec4 _e336 = upon(_e330, _e335);
box = _e336;
}
bool _e337 = inverted();
if (_e337) {
float _e341 = ink(_e4.d);
vec4 _e342 = paint(vec3(1.0), _e341);
float _e348 = ink((_e4.d - 0.05));
vec4 _e351 = paint(vec3(0.0), (0.9 * _e348));
float _e356 = ink((dot_ - 0.045));
vec4 _e362 = paint(vec3(1.0), (_e356 * (0.4 + (0.6 * run))));
vec4 _e363 = upon(_e351, _e362);
vec4 _e364 = upon(_e342, _e363);
return _e364;
}
float _e381 = ink((_e4.d - 0.05));
vec4 _e384 = paint(((c_12 * (0.05 + ((0.2 * power) * exp((-(ad) / 0.05))))) + vec3(0.012)), (0.85 * _e381));
vec2 _e389 = slope(_e4);
float _e405 = ink((abs((_e4.d - 0.058)) - 0.008));
vec4 _e406 = paint((vec3(0.3, 0.24, 0.17) * (0.5 + (0.7 * lisse(0.3, -0.6, _e389.y)))), _e405);
float _e428 = wide;
vec4 tube = vec4(((((c_12 * ((glass * 0.9) + (0.55 * exp((-(ad) / 0.068))))) * power) + ((vec3(0.85) * lisse(0.026, 0.005, ad)) * min(power, 1.0))) + (((c_12 * _e428) * 0.16) * (0.8 + _e3))), (glass * min((power * 1.4), 1.0)));
vec4 _e444 = dead(_e4.d, 0.02);
vec4 _e445 = box;
vec4 _e450 = dusk((frame - 0.03), 0.1, 0.62);
vec4 _e451 = upon(_e445, _e450);
vec4 _e452 = upon(_e384, _e451);
vec4 _e453 = upon(_e406, _e452);
vec4 _e454 = upon(_e444, _e453);
vec4 _e455 = upon(tube, _e454);
vec4 _e461 = light((vec3(1.0, 0.72, 0.36) * glow));
return (_e455 + _e461);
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
float m = max(_e58, max(_e60, _e62));
if ((m > 1.0)) {
vec4 _e67 = c_7;
float _e83 = c_7.w;
c_7 = vec4(mix((_e67.xyz / vec3(m)), vec3(1.0), (1.0 - exp((-((m - 1.0)) * 0.45)))), _e83);
}
vec4 _e85 = c_7;
return _e85;
}
vec3 shoulder(vec3 c_8) {
vec3 m_1 = max((c_8 - vec3(0.82)), vec3(0.0));
return (min(c_8, vec3(0.82)) + (0.18 * (vec3(1.0) - exp((-(m_1) / vec3(0.18))))));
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
float d_5 = (length(max(e_2, vec2(0.0))) + min(max(e_2.x, e_2.y), 0.0));
float _e40 = _group_0_binding_0_fs.size.y;
float one_1 = (1.0 / _e40);
if ((d_5 < (-3.0 * one_1))) {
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
vec2 o_1 = (abs((q_5 - vec2(0.0, 0.014))) - half_1);
float near_1 = (length(max(o_1, vec2(0.0))) + min(max(o_1.x, o_1.y), 0.0));
vec3 _e111 = c;
vec3 _e112 = shoulder(_e111);
c = (_e112 * ((1.0 - (0.72 * exp((-(max(near_1, 0.0)) / 0.022)))) - (0.24 * exp((-(max(near_1, 0.0)) / 0.1)))));
float _e136 = _group_1_binding_2_fs.card.w;
float wide_1 = (0.0055 * lisse(1.0, 0.95, _e136));
float rim = (clamp((0.5 - ((d_5 - wide_1) / one_1)), 0.0, 1.0) * step(0.0005, wide_1));
float shine = (0.8 + (0.2 * dot(normalize((q_5 + vec2(0.0001))), vec2(-0.5, -0.86))));
vec3 _e164 = c;
vec3 _e167 = one();
vec4 _e173 = dither(mix(_e164, (mix(vec3(0.95), _e167, 0.1) * shine), rim), in_.uv);
_fs2p_location0 = _e173;
return;
}
