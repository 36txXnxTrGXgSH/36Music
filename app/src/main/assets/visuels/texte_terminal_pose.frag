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
float band(float x) {
float f = (clamp(x, 0.0, 1.0) * 63.0);
uint i_4 = uint(f);
uint j = min((i_4 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_4 / 4u)][(i_4 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f));
}
float peak(float x_1) {
uint i_5 = uint((clamp(x_1, 0.0, 1.0) * 63.0));
float _e15 = _group_0_binding_0_fs.peaks[(i_5 / 4u)][(i_5 % 4u)];
return _e15;
}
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
vec2 i_6 = floor(p_1);
vec2 f_1 = fract(p_1);
vec2 s = ((f_1 * f_1) * (vec2(3.0) - (2.0 * f_1)));
float _e10 = hash(i_6);
float _e15 = hash((i_6 + vec2(1.0, 0.0)));
float _e22 = hash((i_6 + vec2(0.0, 1.0)));
float _e27 = hash((i_6 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s.x), mix(_e22, _e27, s.x), s.y);
}
vec3 hue(float h_1) {
return clamp((abs(((fract(vec3(h_1, (h_1 + 0.6667), (h_1 + 0.3333))) * 6.0) - vec3(3.0))) - vec3(1.0)), vec3(0.0), vec3(1.0));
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
float hit() {
float _e3 = _group_1_binding_2_fs.low.x;
return _e3;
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
float px() {
float _e3 = _group_0_binding_0_fs.size.y;
float _e7 = _group_1_binding_2_fs.place.z;
return (1.0 / (_e3 * _e7));
}
float letter(int i, vec2 q) {
Glyph g = _group_1_binding_2_fs.glyphs[i];
vec2 c_5 = clamp(q, -(g.at.zw), g.at.zw);
vec2 e = (vec2(0.5) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
vec2 t_1 = clamp((g.source.xy + ((((c_5 / g.at.zw) * 0.5) + vec2(0.5)) * g.source.zw)), (g.source.xy + e), ((g.source.xy + g.source.zw) - e));
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2(t_1), 0.0);
return (_e45.x + length((q - c_5)));
}
int column(int row, float x_2) {
vec4 r_1 = _group_1_binding_2_fs.rows[row];
int c_6 = ((row * 64) + min(max(int(((x_2 - r_1.z) * r_1.w)), 0), 63));
uint _e27 = _group_1_binding_2_fs.cols[(c_6 / 16)][((c_6 / 4) % 4)];
return int(((_e27 >> uint(((c_6 % 4) * 8))) & 255u));
}
vec4 pose(int i_1) {
return vec4(0.0, 0.0, 0.0, 1.0);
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
int n_1 = int(_e10);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e39 = r;
r = (_e39 + 1);
}
loop_init = false;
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
if ((_e43 < n_1)) {
} else {
break;
}
{
int _e45 = first;
int _e46 = l;
int row_1 = ((_e45 + _e46) % n_1);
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
int i_7 = ((_e65 + (_e71 & 1)) - (_e75 >> 1u));
if (!((i_7 < 0))) {
int _e84 = count();
local = (i_7 >= _e84);
} else {
local = true;
}
bool _e87 = local;
if (_e87) {
continue;
}
vec4 g_1 = _group_1_binding_2_fs.glyphs[i_7].at;
vec4 _e93 = pose(i_7);
mat2x2 _e96 = rot(-(_e93.z));
vec2 q_3 = ((_e96 * ((p_2 - g_1.xy) - _e93.xy)) / vec2(_e93.w));
float _e115 = best.d;
if (((length(max((abs(q_3) - g_1.zw), vec2(0.0))) * _e93.w) >= _e115)) {
continue;
}
float _e117 = letter(i_7, q_3);
float d_1 = (_e117 * _e93.w);
float _e121 = best.d;
if ((d_1 < _e121)) {
best = Hit(d_1, i_7, q_3);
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
float hears(float x_3) {
float _e7 = _group_0_binding_0_fs.time;
float _e11 = noise(vec2(((x_3 * 9.0) + 3.0), (_e7 * 1.7)));
float _e16 = _group_0_binding_0_fs.time;
float _e20 = noise(vec2((x_3 * 31.0), (_e16 * 3.1)));
float drift = (_e11 * (0.55 + (0.45 * _e20)));
float _e31 = band(clamp(x_3, 0.0, 1.0));
float _e34 = _group_0_binding_0_fs.energy;
return mix((drift * 0.75), _e31, lisse(0.004, 0.03, _e34));
}
vec3 phosphor(float x_4, float v) {
float _e11 = _group_0_binding_0_fs.time;
vec3 _e16 = hue(fract((((0.36 + (0.56 * x_4)) + (0.1 * v)) + (0.012 * _e11))));
vec3 _e17 = one();
return mix(mix(_e16, _e17, 0.22), vec3(1.0), (0.1 + ((0.25 * v) * v)));
}
vec3 meter(vec2 q_1, float n, float rows) {
bool local_1 = false;
bool local_2 = false;
bool local_3 = false;
if (!((q_1.x < 0.0))) {
local_1 = (q_1.x > 1.0);
} else {
local_1 = true;
}
bool _e13 = local_1;
if (!(_e13)) {
local_2 = (q_1.y < -0.25);
} else {
local_2 = true;
}
bool _e21 = local_2;
if (!(_e21)) {
local_3 = (q_1.y > 1.25);
} else {
local_3 = true;
}
bool _e29 = local_3;
if (_e29) {
return vec3(0.0);
}
float id = floor((q_1.x * n));
float x_5 = ((id + 0.5) / n);
float _e38 = hears(x_5);
float v_1 = clamp((_e38 * 1.05), 0.03, 1.0);
vec2 f_2 = fract(vec2((q_1.x * n), (q_1.y * rows)));
float cell = ((floor((q_1.y * rows)) + 0.5) / rows);
float tile = (((((lisse(0.08, 0.16, f_2.x) * lisse(0.92, 0.84, f_2.x)) * lisse(0.1, 0.24, f_2.y)) * lisse(0.9, 0.76, f_2.y)) * step(0.0, q_1.y)) * step(q_1.y, 1.0));
vec3 _e83 = phosphor(x_5, v_1);
float _e84 = peak(x_5);
float _e87 = _group_0_binding_0_fs.energy;
float top = max((_e84 * lisse(0.004, 0.03, _e87)), v_1);
float cap = step(abs((cell - min((top + (0.5 / rows)), (1.0 - (0.5 / rows))))), (0.5 / rows));
float on = step(cell, v_1);
return (_e83 * (((tile * (((on * (0.42 + (0.85 * v_1))) + 0.03) + (cap * 0.75))) + ((exp((-(abs((q_1.y - v_1))) * 5.0)) * 0.1) * v_1)) + (0.05 * v_1)));
}
float ink(float d) {
float _e1 = px();
return clamp((0.5 - (d / _e1)), 0.0, 1.0);
}
vec2 place(vec2 uv) {
vec4 _e3 = _group_1_binding_2_fs.place;
float _e6 = ratio();
float _e13 = _group_1_binding_2_fs.place.z;
return (((uv - _e3.xy) * vec2(_e6, 1.0)) / vec2(_e13));
}
vec4 effect(vec2 p_4, vec2 uv_1) {
vec4 o = vec4(0.0);
float _e3 = kick(6.0);
float _e7 = _group_1_binding_2_fs.life.x;
float _e13 = _group_1_binding_2_fs.size.x;
float typed = min((_e7 * 14.0), _e13);
float line = floor((p_4.y * 30.0));
float _e19 = hit();
float _e21 = hash(vec2(line, _e19));
float _e24 = hit();
float _e28 = hash(vec2(line, (_e24 + 2.0)));
float jump = ((((_e21 - 0.5) * step(0.82, _e28)) * 0.34) * _e3);
vec2 q_4 = (p_4 + vec2(jump, 0.0));
Hit _e38 = word(q_4);
float on_1 = step(float(_e38.i), (typed - 1.0));
float _e48 = _group_1_binding_2_fs.size.z;
float x_6 = clamp(((q_4.x / max(_e48, 0.5)) + 0.5), 0.0, 1.0);
float _e61 = hears((0.04 + (0.9 * x_6)));
vec3 _e62 = phosphor(x_6, _e61);
float _e69 = _group_0_binding_0_fs.beat;
float _e75 = _group_1_binding_2_fs.mode.z;
float power = ((0.62 + (0.75 * _e61)) + ((0.45 * _e69) * _e75));
float _e78 = px();
float pitch = max(0.034, (3.2 * _e78));
float scan = (0.66 + (0.34 * cos(((p_4.y / pitch) * TAU))));
vec4 last = _group_1_binding_2_fs.glyphs[min(max((int(typed) - 1), 0), 39)].at;
vec2 at = (q_4 - vec2(((last.x + last.z) + 0.13), last.y));
float _e125 = _group_1_binding_2_fs.size.x;
float fresh = (exp((-(max(((typed - 1.0) - float(_e38.i)), 0.0)) * 0.9)) * step(typed, (_e125 - 0.01)));
float _e143 = _group_0_binding_0_fs.time;
float cursor = (step(max((abs(at.x) - 0.17), (abs(at.y) - 0.34)), 0.0) * step(0.5, fract(((_e143 * 1.6) + 0.25))));
float d_2 = mix(5.0, _e38.d, on_1);
float _e155 = ink(d_2);
float core = lisse(0.0, -0.05, d_2);
Hit _e164 = within((q_4 - vec2(0.045, 0.0)), 0.2);
float smear = (exp((-(max(mix(5.0, _e164.d, on_1), 0.0)) / 0.02)) * (1.0 - _e155));
vec3 hotter = mix(_e62, vec3(1.0), (((0.3 * core) + (0.35 * fresh)) + (0.25 * _e61)));
o = vec4(((((hotter * _e155) * scan) * ((power + (0.5 * _e3)) + (0.6 * fresh))) + (_e62 * (((((cursor * 0.95) * scan) + (smear * 0.16)) + ((exp((-(max(d_2, 0.0)) / 0.05)) * 0.3) * power)) + (exp((-(max(d_2, 0.0)) / 0.3)) * ((0.06 + (0.34 * _e61)) + (0.25 * _e3)))))), max((_e155 * 0.85), (0.45 * exp((-(max(_e38.d, 0.0)) / 0.35)))));
float _e247 = _group_1_binding_2_fs.mode.x;
if ((_e247 > 0.5)) {
float _e253 = _group_1_binding_2_fs.size.z;
float wide = max(_e253, 1.6);
float _e263 = _group_1_binding_2_fs.size.w;
vec2 m = vec2(((p_4.x / wide) + 0.5), ((((_e263 * 0.5) + 0.46) - p_4.y) / 0.34));
vec3 _e280 = meter(m, clamp(roundEven((wide * 7.0)), 12.0, 72.0), 7.0);
vec4 _e281 = o;
float _e285 = _group_0_binding_0_fs.beat;
float _e293 = o.w;
o = vec4((_e281.xyz + (_e280 * (1.0 + (0.4 * _e285)))), max(_e293, ((0.4 * step(abs((m.x - 0.5)), 0.5)) * step(abs((m.y - 0.5)), 0.62))));
}
vec4 _e311 = o;
return _e311;
}
vec4 shown(vec2 uv_2) {
vec4 c_3 = vec4(0.0);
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
c_3 = ((_e29 * _e33) * _e38);
vec4 _e41 = c_3;
float _e53 = c_3.w;
c_3 = vec4((_e41.xyz * (1.0 + (0.9 * exp((-(t_2) * 7.0))))), min(_e53, 1.0));
float _e58 = c_3.x;
float _e60 = c_3.y;
float _e62 = c_3.z;
float m_1 = max(_e58, max(_e60, _e62));
if ((m_1 > 1.0)) {
vec4 _e67 = c_3;
float _e83 = c_3.w;
c_3 = vec4(mix((_e67.xyz / vec3(m_1)), vec3(1.0), (1.0 - exp((-((m_1 - 1.0)) * 0.45)))), _e83);
}
vec4 _e85 = c_3;
return _e85;
}
float nearby(vec2 uv_3) {
float y = 0.0;
int i_2 = 0;
float n_2 = min(floor(log2(float(max(uvec2(textureSize(_group_1_binding_4_fs, 0).xy).x, uvec2(textureSize(_group_1_binding_4_fs, 0).xy).y)))), 5.0);
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e53 = i_2;
i_2 = (_e53 + 1);
}
loop_init_3 = false;
int _e17 = i_2;
if ((_e17 < 9)) {
} else {
break;
}
{
int _e20 = i_2;
int _e26 = i_2;
vec2 e_1 = (vec2((float((_e20 % 3)) - 1.0), (float((_e26 / 3)) - 1.0)) * 0.07);
float _e35 = y;
float _e38 = ratio();
vec4 _e45 = textureLod(_group_1_binding_4_fs, vec2((uv_3 + (e_1 * vec2((1.0 / _e38), 1.0)))), n_2);
float _e50 = luma(min(_e45.xyz, vec3(1.0)));
y = (_e35 + _e50);
}
}
float _e55 = y;
return (_e55 / 9.0);
}
vec4 inverse_(vec2 uv_4, vec4 c_4) {
vec3 i_3 = vec3(0.0);
vec4 _e5 = textureLod(_group_1_binding_4_fs, vec2(uv_4), 0.0);
vec3 s_1 = min(_e5.xyz, vec3(1.0));
float _e10 = luma(s_1);
i_3 = (vec3(1.0) - s_1);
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
float m_2 = clamp(max(c_4.x, max(c_4.y, c_4.z)), 0.0, 1.0);
float a_1 = max(clamp(c_4.w, 0.0, 1.0), m_2);
vec3 edge = mix(vec3(0.96), vec3(0.02), up);
return vec4((mix(edge, mix(dark, light, up), lisse(0.08, 0.4, (m_2 / max(a_1, 0.001)))) * a_1), a_1);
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
float k_1 = lisse(-0.0015, 0.0025, d_3);
vec4 _e41 = c;
float _e56 = c.w;
c = vec4((_e41.xyz * (k_1 + (((1.0 - k_1) * 0.2) * exp((min(d_3, 0.0) * 45.0))))), (_e56 * k_1));
}
vec4 _e59 = c;
vec2 _e64 = _group_0_binding_0_fs.size;
float _e68 = _group_0_binding_0_fs.time;
float _e71 = hash(((in_.uv * _e64) + vec2(_e68)));
float _e82 = c.w;
_fs2p_location0 = vec4(max((_e59.xyz + vec3(((_e71 - 0.5) / 255.0))), vec3(0.0)), _e82);
return;
}
