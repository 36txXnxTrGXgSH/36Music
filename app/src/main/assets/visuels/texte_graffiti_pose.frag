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
float noise(vec2 p_1) {
vec2 i_4 = floor(p_1);
vec2 f = fract(p_1);
vec2 s_1 = ((f * f) * (vec2(3.0) - (2.0 * f)));
float _e10 = hash(i_4);
float _e15 = hash((i_4 + vec2(1.0, 0.0)));
float _e22 = hash((i_4 + vec2(0.0, 1.0)));
float _e27 = hash((i_4 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_1.x), mix(_e22, _e27, s_1.x), s_1.y);
}
mat2x2 rot(float a) {
return mat2x2(vec2(cos(a), sin(a)), vec2(-(sin(a)), cos(a)));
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
int count() {
float _e3 = _group_1_binding_2_fs.size.x;
return int(_e3);
}
float fate(float k_1) {
float _e4 = _group_1_binding_2_fs.life.y;
float _e11 = _group_1_binding_2_fs.life.z;
float _e13 = hash(vec2(((_e4 * 911.0) + k_1), _e11));
return _e13;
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
vec2 c_7 = clamp(q, -(g.at.zw), g.at.zw);
vec2 e = (vec2(0.5) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
vec2 t_1 = clamp((g.source.xy + ((((c_7 / g.at.zw) * 0.5) + vec2(0.5)) * g.source.zw)), (g.source.xy + e), ((g.source.xy + g.source.zw) - e));
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2(t_1), 0.0);
return (_e45.x + length((q - c_7)));
}
int column(int row, float x) {
vec4 r_1 = _group_1_binding_2_fs.rows[row];
int c_8 = ((row * 64) + min(max(int(((x - r_1.z) * r_1.w)), 0), 63));
uint _e27 = _group_1_binding_2_fs.cols[(c_8 / 16)][((c_8 / 4) % 4)];
return int(((_e27 >> uint(((c_8 % 4) * 8))) & 255u));
}
vec4 pose(int i_1) {
float _e2 = fate(float(i_1));
float h_2 = (_e2 - 0.5);
return vec4(0.0, (0.08 * h_2), (0.12 * h_2), (1.05 + (0.08 * h_2)));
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
vec2 q_2 = ((_e96 * ((p_2 - g_1.xy) - _e93.xy)) / vec2(_e93.w));
float _e115 = best.d;
if (((length(max((abs(q_2) - g_1.zw), vec2(0.0))) * _e93.w) >= _e115)) {
continue;
}
float _e117 = letter(i_5, q_2);
float d_1 = (_e117 * _e93.w);
float _e121 = best.d;
if ((d_1 < _e121)) {
best = Hit(d_1, i_5, q_2);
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
vec2 place(vec2 uv) {
vec4 _e3 = _group_1_binding_2_fs.place;
float _e6 = ratio();
float _e13 = _group_1_binding_2_fs.place.z;
return (((uv - _e3.xy) * vec2(_e6, 1.0)) / vec2(_e13));
}
vec4 effect(vec2 p_4, vec2 uv_1) {
vec4 o = vec4(0.0);
float deep = 0.0;
int j = 1;
bool local_1 = false;
bool local_2 = false;
vec3 c_4 = vec3(0.0);
bool local_3 = false;
bool local_4 = false;
bool local_5 = false;
float s = 0.0;
bool got = false;
int j_1 = 0;
bool local_6 = false;
float _e3 = kick(4.0);
Hit _e4 = word(p_4);
if ((_e4.d > 0.7)) {
return vec4(0.0);
}
float _e13 = hash(floor((p_4 * 210.0)));
float _e16 = noise((p_4 * 8.0));
float spray = (_e16 - 0.5);
vec3 _e19 = two();
vec3 _e20 = one();
vec4 _e47 = paint((mix(_e19, _e20, 0.25) * 0.8), ((0.62 * lisse((0.36 + (0.1 * _e3)), 0.0, (_e4.d + (0.16 * spray)))) * step((0.25 + (0.6 * lisse(0.0, 0.36, _e4.d))), _e13)));
o = _e47;
deep = _e4.d;
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e83 = j;
j = (_e83 + 1);
}
loop_init_3 = false;
int _e53 = j;
if ((_e53 < 5)) {
local_1 = (_e4.d > -0.01);
} else {
local_1 = false;
}
bool _e62 = local_1;
if (_e62) {
local_2 = (_e4.d < 0.3);
} else {
local_2 = false;
}
bool _e69 = local_2;
if (_e69) {
} else {
break;
}
{
float _e70 = deep;
int _e74 = j;
Hit _e79 = within((p_4 - (vec2(-0.03, 0.036) * float(_e74))), 0.3);
deep = min(_e70, _e79.d);
}
}
float _e87 = deep;
float _e92 = ink((min(_e87, _e4.d) - 0.11));
vec4 _e93 = paint(vec3(0.97), _e92);
vec4 _e94 = o;
vec4 _e95 = upon(_e93, _e94);
o = _e95;
float _e100 = deep;
float _e103 = ink((_e100 - 0.07));
vec4 _e104 = paint(vec3(0.03, 0.02, 0.05), _e103);
vec4 _e105 = o;
vec4 _e106 = upon(_e104, _e105);
o = _e106;
vec3 _e107 = two();
float _e113 = deep;
float _e116 = ink((_e113 - 0.022));
vec4 _e117 = paint((_e107 * (0.2 + (0.1 * _e13))), _e116);
vec4 _e118 = o;
vec4 _e119 = upon(_e117, _e118);
o = _e119;
float _e127 = ink((_e4.d - 0.042));
vec4 _e128 = paint(vec3(0.03, 0.02, 0.05), _e127);
vec4 _e129 = o;
vec4 _e130 = upon(_e128, _e129);
o = _e130;
float _e135 = _group_1_binding_2_fs.size.w;
float y_1 = clamp((((p_4.y / max(_e135, 0.5)) + 0.5) + (0.35 * spray)), 0.0, 1.0);
vec3 _e147 = one();
vec3 _e155 = two();
c_4 = (mix(mix(_e147, vec3(1.0), (0.3 * (1.0 - y_1))), _e155, lisse(0.3, 0.85, y_1)) * (0.86 + (0.18 * _e13)));
vec2 bub = (p_4 * vec2(5.0, 5.0));
vec2 id = floor(bub);
float _e175 = hash(id);
float _e179 = hash((id + vec2(4.0)));
float o_1 = length(((fract(bub) - vec2(0.5)) - (0.3 * (vec2(_e175, _e179) - vec2(0.5)))));
float _e193 = hash((id + vec2(8.0)));
float _e206 = hash((id + vec2(2.0)));
float ring = ((lisse(0.02, 0.0, (abs(((o_1 - 0.1) - (0.14 * _e193))) - 0.022)) * step(0.62, _e206)) * lisse(0.35, 0.7, y_1));
vec3 _e214 = c_4;
vec3 _e215 = one();
c_4 = mix(_e214, mix(_e215, vec3(1.0), 0.6), (ring * 0.75));
if ((_e4.d < 0.0)) {
vec2 _e226 = slope(_e4);
vec3 _e227 = c_4;
c_4 = (_e227 + ((vec3(0.95) * lisse(0.012, 0.004, abs(((_e4.d + 0.045) - (0.012 * spray))))) * lisse(0.25, 0.85, (-(_e226.y) - (0.35 * _e226.x)))));
}
vec3 _e252 = c_4;
float _e258 = ink(_e4.d);
vec4 _e259 = paint((_e252 + vec3((0.22 * _e3))), _e258);
vec4 _e260 = o;
vec4 _e261 = upon(_e259, _e260);
o = _e261;
float col = floor((p_4.x * 4.2));
float _e268 = fate(col);
float x_1 = (((col + 0.25) + (0.5 * _e268)) / 4.2);
float _e276 = fate((col + 50.0));
float _e284 = _group_1_binding_2_fs.life.x;
float _e291 = _group_1_binding_2_fs.mode.w;
float long_ = ((0.12 + (0.55 * _e276)) * (1.0 - exp(((-(_e284) * 0.5) - (0.1 * _e291)))));
float _e301 = fate((col + 9.0));
float thin = (0.016 + (0.01 * _e301));
if ((abs((p_4.x - x_1)) < 0.06)) {
local_3 = (_e4.d > 0.0);
} else {
local_3 = false;
}
bool _e317 = local_3;
if (_e317) {
local_4 = (_e4.d < long_);
} else {
local_4 = false;
}
bool _e323 = local_4;
if (_e323) {
float _e328 = fate((col + 20.0));
local_5 = (_e328 > 0.35);
} else {
local_5 = false;
}
bool _e332 = local_5;
if (_e332) {
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e365 = j_1;
j_1 = (_e365 + 1);
}
loop_init_4 = false;
int _e339 = j_1;
if ((_e339 < 8)) {
float _e344 = s;
local_6 = (_e344 < long_);
} else {
local_6 = false;
}
bool _e347 = local_6;
if (_e347) {
} else {
break;
}
{
float _e349 = s;
Hit _e353 = within(vec2(x_1, (p_4.y - _e349)), 0.4);
float d_2 = _e353.d;
if ((d_2 < 0.01)) {
got = true;
break;
}
float _e358 = s;
s = (_e358 + max((d_2 * 0.8), 0.02));
}
}
bool _e367 = got;
if (_e367) {
float _e370 = s;
float tip = lisse(long_, (long_ - 0.05), _e370);
float _e376 = s;
float drop = (thin * ((0.6 + (0.4 * tip)) + (0.7 * exp(-(pow((((_e376 - long_) + 0.06) / 0.035), 2.0))))));
float across = ((p_4.x - x_1) / drop);
vec3 _e393 = two();
vec3 _e394 = one();
float _e424 = ink((abs((p_4.x - x_1)) - drop));
vec4 _e426 = paint(((mix(_e393, _e394, 0.3) * (0.7 + (0.3 * sqrt(max((1.0 - (across * across)), 0.0))))) + vec3((0.5 * exp(-(pow(((across + 0.35) * 5.0), 2.0)))))), (_e424 * tip));
vec4 _e427 = o;
vec4 _e428 = upon(_e426, _e427);
o = _e428;
}
}
vec4 _e429 = o;
return _e429;
}
vec4 shown(vec2 uv_2) {
vec4 c_5 = vec4(0.0);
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
c_5 = ((_e29 * _e33) * _e38);
vec4 _e41 = c_5;
float _e53 = c_5.w;
c_5 = vec4((_e41.xyz * (1.0 + (0.9 * exp((-(t_2) * 7.0))))), min(_e53, 1.0));
float _e58 = c_5.x;
float _e60 = c_5.y;
float _e62 = c_5.z;
float m = max(_e58, max(_e60, _e62));
if ((m > 1.0)) {
vec4 _e67 = c_5;
float _e83 = c_5.w;
c_5 = vec4(mix((_e67.xyz / vec3(m)), vec3(1.0), (1.0 - exp((-((m - 1.0)) * 0.45)))), _e83);
}
vec4 _e85 = c_5;
return _e85;
}
float nearby(vec2 uv_3) {
float y = 0.0;
int i_2 = 0;
float n_1 = min(floor(log2(float(max(uvec2(textureSize(_group_1_binding_4_fs, 0).xy).x, uvec2(textureSize(_group_1_binding_4_fs, 0).xy).y)))), 5.0);
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e53 = i_2;
i_2 = (_e53 + 1);
}
loop_init_5 = false;
int _e17 = i_2;
if ((_e17 < 9)) {
} else {
break;
}
{
int _e20 = i_2;
int _e26 = i_2;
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
vec4 inverse_(vec2 uv_4, vec4 c_6) {
vec3 i_3 = vec3(0.0);
vec4 _e5 = textureLod(_group_1_binding_4_fs, vec2(uv_4), 0.0);
vec3 s_2 = min(_e5.xyz, vec3(1.0));
float _e10 = luma(s_2);
i_3 = (vec3(1.0) - s_2);
vec3 _e15 = i_3;
float _e16 = luma(_e15);
vec3 _e18 = i_3;
i_3 = max(mix(vec3(_e16), _e18, 1.9), vec3(0.0));
float _e24 = nearby(uv_4);
float up = lisse(0.52, 0.42, mix(_e10, _e24, 0.88));
vec3 _e30 = i_3;
vec3 _e33 = i_3;
float _e34 = luma(_e33);
vec3 light = min((_e30 + vec3(max(((_e10 + 0.56) - _e34), 0.0))), vec3(1.0));
vec3 _e43 = i_3;
vec3 _e48 = i_3;
float _e49 = luma(_e48);
vec3 dark = (_e43 * clamp((max((_e10 - 0.44), 0.05) / max(_e49, 0.05)), 0.0, 1.0));
float m_1 = clamp(max(c_6.x, max(c_6.y, c_6.z)), 0.0, 1.0);
float a_2 = max(clamp(c_6.w, 0.0, 1.0), m_1);
vec3 edge = mix(vec3(0.96), vec3(0.02), up);
return vec4((mix(edge, mix(dark, light, up), lisse(0.08, 0.4, (m_1 / max(a_2, 0.001)))) * a_2), a_2);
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
float d_3 = _e36.x;
float k_2 = lisse(-0.0015, 0.0025, d_3);
vec4 _e41 = c;
float _e56 = c.w;
c = vec4((_e41.xyz * (k_2 + (((1.0 - k_2) * 0.2) * exp((min(d_3, 0.0) * 45.0))))), (_e56 * k_2));
}
vec4 _e59 = c;
vec2 _e64 = _group_0_binding_0_fs.size;
float _e68 = _group_0_binding_0_fs.time;
float _e71 = hash(((in_.uv * _e64) + vec2(_e68)));
float _e82 = c.w;
_fs2p_location0 = vec4(max((_e59.xyz + vec3(((_e71 - 0.5) / 255.0))), vec3(0.0)), _e82);
return;
}
