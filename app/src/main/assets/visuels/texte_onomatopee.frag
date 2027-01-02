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
vec2 i_3 = floor(p_1);
vec2 f = fract(p_1);
vec2 s = ((f * f) * (vec2(3.0) - (2.0 * f)));
float _e10 = hash(i_3);
float _e15 = hash((i_3 + vec2(1.0, 0.0)));
float _e22 = hash((i_3 + vec2(0.0, 1.0)));
float _e27 = hash((i_3 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s.x), mix(_e22, _e27, s.x), s.y);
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
float vignette(vec2 uv_1, float k_1) {
return (1.0 - (k_1 * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
float kick(float k_2) {
float _e4 = _group_1_binding_2_fs.low.y;
float _e11 = _group_1_binding_2_fs.low.z;
float _e20 = _group_1_binding_2_fs.mode.z;
return ((exp((-(_e4) * k_2)) * (0.5 + (0.5 * _e11))) * _e20);
}
float hit() {
float _e3 = _group_1_binding_2_fs.low.x;
return _e3;
}
int count() {
float _e3 = _group_1_binding_2_fs.size.x;
return int(_e3);
}
float fate(float k_3) {
float _e4 = _group_1_binding_2_fs.life.y;
float _e11 = _group_1_binding_2_fs.life.z;
float _e13 = hash(vec2(((_e4 * 911.0) + k_3), _e11));
return _e13;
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
vec2 c_6 = clamp(q_1, -(g.at.zw), g.at.zw);
vec2 e = (vec2(0.5) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
vec2 t_1 = clamp((g.source.xy + ((((c_6 / g.at.zw) * 0.5) + vec2(0.5)) * g.source.zw)), (g.source.xy + e), ((g.source.xy + g.source.zw) - e));
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2(t_1), 0.0);
return (_e45.x + length((q_1 - c_6)));
}
int column(int row, float x) {
vec4 r_1 = _group_1_binding_2_fs.rows[row];
int c_7 = ((row * 64) + min(max(int(((x - r_1.z) * r_1.w)), 0), 63));
uint _e27 = _group_1_binding_2_fs.cols[(c_7 / 16)][((c_7 / 4) % 4)];
return int(((_e27 >> uint(((c_7 % 4) * 8))) & 255u));
}
vec4 pose(int i_2) {
float _e4 = fate((float(i_2) * 3.0));
float h_2 = (_e4 - 0.5);
float _e8 = kick(6.0);
float _e15 = _group_1_binding_2_fs.size.x;
float x_1 = (((float(i_2) + 0.5) / _e15) - 0.5);
return vec4(0.0, ((0.1 * h_2) - (0.1 * (1.0 - ((4.0 * x_1) * x_1)))), (((0.2 * h_2) + (0.2 * x_1)) + ((0.1 * _e8) * h_2)), ((1.02 + (0.16 * abs(h_2))) + (0.12 * _e8)));
}
Hit within(vec2 p_2, float far) {
Hit best = Hit(0.0, 0, vec2(0.0));
int first = 0;
int r = 1;
int l = 0;
int t = 0;
bool local = false;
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
if ((abs((p_2.y - _e24)) < abs((p_2.y - _e33)))) {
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
vec4 r_2 = _group_1_binding_2_fs.rows[row_1];
float _e62 = best.d;
if ((((abs((p_2.y - r_2.x)) - r_2.y) - 0.2) >= _e62)) {
continue;
}
int _e65 = column(row_1, p_2.x);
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
int i_4 = ((_e65 + (_e71 & 1)) - (_e75 >> 1u));
if (!((i_4 < 0))) {
int _e84 = count();
local = (i_4 >= _e84);
} else {
local = true;
}
bool _e87 = local;
if (_e87) {
continue;
}
vec4 g_1 = _group_1_binding_2_fs.glyphs[i_4].at;
vec4 _e93 = pose(i_4);
mat2x2 _e96 = rot(-(_e93.z));
vec2 q_3 = ((_e96 * ((p_2 - g_1.xy) - _e93.xy)) / vec2(_e93.w));
float _e115 = best.d;
if (((length(max((abs(q_3) - g_1.zw), vec2(0.0))) * _e93.w) >= _e115)) {
continue;
}
float _e117 = letter(i_4, q_3);
float d_1 = (_e117 * _e93.w);
float _e121 = best.d;
if ((d_1 < _e121)) {
best = Hit(d_1, i_4, q_3);
}
}
}
}
}
Hit _e130 = best;
return _e130;
}
Hit word(vec2 p_3) {
Hit _e2 = within(p_3, 100.0);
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
vec3 paper(vec2 uv_2) {
vec4 _e3 = _group_0_binding_0_fs.back;
vec3 _e5 = two();
vec3 _e8 = lively(mix(_e3.xyz, _e5, 0.35));
vec3 c_8 = (mix(_e8, vec3(1.0), 0.1) * 0.62);
mat2x2 _e16 = rot(0.5);
float _e20 = ratio();
vec2 q_4 = ((_e16 * ((uv_2 - vec2(0.5)) * vec2(_e20, 1.0))) * 46.0);
float _e38 = kick(4.0);
float r_3 = ((0.12 + (0.34 * lisse(0.1, 0.8, distance(uv_2, vec2(0.5))))) + (0.05 * _e38));
float d_2 = length((fract(q_4) - vec2(0.5)));
return mix(c_8, (c_8 * 0.72), lisse((r_3 + 0.06), (r_3 - 0.06), d_2));
}
vec3 decor(vec2 uv_3) {
vec4 _e3 = _group_1_binding_2_fs.place;
float _e6 = ratio();
vec2 q_5 = ((uv_3 - _e3.xy) * vec2(_e6, 1.0));
float a_2 = (((atan(q_5.y, q_5.x) / TAU) + 0.5) * 48.0);
float _e22 = hash(vec2(floor(a_2), 6.0));
float ray = (step(0.45, _e22) * lisse(0.0, 0.1, ((0.5 - abs((fract(a_2) - 0.5))) - (0.28 * (1.0 - lisse(0.25, 0.95, length(q_5)))))));
vec3 _e44 = paper(uv_3);
return (_e44 * mix(1.0, 0.7, ray));
}
float ink(float d) {
float _e1 = px();
return clamp((0.5 - (d / _e1)), 0.0, 1.0);
}
vec4 paint(vec3 c_3, float a_1) {
return vec4((c_3 * a_1), a_1);
}
vec4 upon(vec4 top, vec4 under) {
return (top + (under * (1.0 - top.w)));
}
float ground() {
return 9.0;
}
vec2 place(vec2 uv_4) {
vec4 _e3 = _group_1_binding_2_fs.place;
float _e6 = ratio();
float _e13 = _group_1_binding_2_fs.place.z;
return (((uv_4 - _e3.xy) * vec2(_e6, 1.0)) / vec2(_e13));
}
vec4 effect(vec2 p_4, vec2 uv_5) {
vec4 o = vec4(0.0);
float deep = 0.0;
int j = 1;
float _e3 = kick(5.0);
float _e7 = _group_1_binding_2_fs.size.z;
float _e15 = _group_1_binding_2_fs.size.w;
vec2 half_ = (vec2(((_e7 * 0.5) + 0.55), ((_e15 * 0.5) + 0.5)) * (1.0 + (0.1 * _e3)));
vec2 e_2 = (p_4 / half_);
float a_3 = (atan(e_2.y, e_2.x) / TAU);
float id = floor(((a_3 * 17.0) + 0.5));
float saw = (abs((fract(((a_3 * 17.0) + 0.5)) - 0.5)) * 2.0);
float _e51 = _group_1_binding_2_fs.life.z;
float _e53 = hash(vec2((id + 40.0), _e51));
float _e60 = hit();
float _e62 = hash(vec2(id, _e60));
float tip = ((0.92 + (0.34 * _e53)) + ((0.1 * _e3) * _e62));
float edge = mix(tip, 0.8, saw);
float r_4 = length(e_2);
float s_1 = min(half_.x, half_.y);
float b = (((r_4 - edge) * s_1) * 0.75);
mat2x2 _e76 = rot(0.6);
vec2 q_6 = ((_e76 * p_4) * 13.0);
float cell = length((fract(q_6) - vec2(0.5)));
float dots = lisse(0.08, -0.08, (cell - (0.42 * lisse(0.35, 1.0, r_4))));
vec3 _e98 = one();
vec3 sun = mix(vec3(1.0, 0.9, 0.16), _e98, 0.1);
float _e113 = ink(((((length(((p_4 - vec2(0.1, 0.13)) / half_)) - edge) * s_1) * 0.75) - 0.06));
o = vec4(0.0, 0.0, 0.0, (0.42 * _e113));
float _e125 = ink((b - 0.08));
vec4 _e126 = paint(vec3(0.02), _e125);
vec4 _e127 = o;
vec4 _e128 = upon(_e126, _e127);
o = _e128;
float _e133 = ink((b - 0.045));
vec4 _e134 = paint(vec3(1.0), _e133);
vec4 _e135 = o;
vec4 _e136 = upon(_e134, _e135);
o = _e136;
vec3 _e141 = two();
float _e145 = ink(b);
vec4 _e146 = paint(mix(sun, mix(vec3(1.0, 0.45, 0.05), _e141, 0.35), dots), _e145);
vec4 _e147 = o;
vec4 _e148 = upon(_e146, _e147);
o = _e148;
Hit _e149 = word(p_4);
deep = _e149.d;
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e170 = j;
j = (_e170 + 1);
}
loop_init_3 = false;
int _e154 = j;
if ((_e154 < 5)) {
} else {
break;
}
{
float _e157 = deep;
int _e161 = j;
Hit _e166 = within((p_4 - (vec2(0.026, 0.034) * float(_e161))), 0.3);
deep = min(_e157, _e166.d);
}
}
vec3 _e172 = two();
vec3 _e179 = lively(mix(_e172, vec3(1.0, 0.1, 0.15), 0.5));
float _e182 = deep;
float _e185 = ink((_e182 - 0.05));
vec4 _e186 = paint(vec3(0.02), _e185);
vec4 _e187 = o;
vec4 _e188 = upon(_e186, _e187);
o = _e188;
float _e191 = deep;
float _e194 = ink((_e191 - 0.004));
vec4 _e195 = paint((_e179 * 0.34), _e194);
vec4 _e196 = o;
vec4 _e197 = upon(_e195, _e196);
o = _e197;
float _e203 = ink((_e149.d - 0.046));
vec4 _e204 = paint(vec3(0.02), _e203);
vec4 _e205 = o;
vec4 _e206 = upon(_e204, _e205);
o = _e206;
float tone = lisse(-0.3, 0.42, _e149.q.y);
mat2x2 _e213 = rot(0.6);
vec2 small = ((_e213 * p_4) * 24.0);
float shade = lisse(0.1, -0.1, ((length((fract(small) - vec2(0.5))) - (0.62 * tone)) + 0.06));
vec3 col = mix(mix(_e179, vec3(1.0), (0.1 + (0.4 * _e3))), (_e179 * vec3(0.62, 0.45, 0.55)), (shade * 0.85));
float _e251 = ink((abs((_e149.d + 0.04)) - 0.013));
vec2 _e258 = slope(_e149);
vec2 _e260 = slope(_e149);
float gleam = (((_e251 * lisse(0.02, -0.1, _e149.q.y)) * lisse(-0.1, -0.8, (_e258.y - (0.4 * _e260.x)))) * step(0.16, abs((_e149.q.x + 0.02))));
float _e281 = ink(_e149.d);
vec4 _e282 = paint(mix(col, vec3(1.0), gleam), _e281);
vec4 _e283 = o;
vec4 _e284 = upon(_e282, _e283);
return _e284;
}
vec4 shown(vec2 uv_6) {
vec4 c_4 = vec4(0.0);
if (PAINTED) {
vec4 _e4 = effect(vec2(0.0), uv_6);
return _e4;
}
float t_2 = _group_1_binding_2_fs.life.x;
float _e20 = _group_1_binding_2_fs.place.w;
float pop = ((1.0 + (0.16 * exp((-(t_2) * 10.0)))) + (0.06 * (1.0 - _e20)));
vec2 _e26 = place(uv_6);
vec4 _e29 = effect((_e26 / vec2(pop)), uv_6);
float _e33 = _group_1_binding_2_fs.place.w;
float _e38 = _group_1_binding_2_fs.place.w;
c_4 = ((_e29 * _e33) * _e38);
vec4 _e41 = c_4;
float _e53 = c_4.w;
c_4 = vec4((_e41.xyz * (1.0 + (0.9 * exp((-(t_2) * 7.0))))), min(_e53, 1.0));
float _e58 = c_4.x;
float _e60 = c_4.y;
float _e62 = c_4.z;
float m = max(_e58, max(_e60, _e62));
if ((m > 1.0)) {
vec4 _e67 = c_4;
float _e83 = c_4.w;
c_4 = vec4(mix((_e67.xyz / vec3(m)), vec3(1.0), (1.0 - exp((-((m - 1.0)) * 0.45)))), _e83);
}
vec4 _e85 = c_4;
return _e85;
}
vec3 shoulder(vec3 c_5) {
vec3 m_1 = max((c_5 - vec3(0.82)), vec3(0.0));
return (min(c_5, vec3(0.82)) + (0.18 * (vec3(1.0) - exp((-(m_1) / vec3(0.18))))));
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
float d_3 = (_e16 - _e7);
float _e19 = q.x;
float _e21 = q.x;
float _e25 = q.y;
float _e30 = _group_0_binding_0_fs.time;
float _e33 = noise(vec2((_e21 * 9.0), ((_e25 * 70.0) - _e30)));
q = vec2((_e19 + (((_e33 - 0.5) * 0.1) * d_3)), (_e7 - (d_3 * 1.15)));
k = (0.42 * exp((-(d_3) * 6.5)));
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
