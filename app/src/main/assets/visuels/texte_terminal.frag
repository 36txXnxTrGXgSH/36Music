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
float band(float x) {
float f = (clamp(x, 0.0, 1.0) * 63.0);
uint i_3 = uint(f);
uint j = min((i_3 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_3 / 4u)][(i_3 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f));
}
float peak(float x_1) {
uint i_4 = uint((clamp(x_1, 0.0, 1.0) * 63.0));
float _e15 = _group_0_binding_0_fs.peaks[(i_4 / 4u)][(i_4 % 4u)];
return _e15;
}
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
vec2 f_1 = fract(p_1);
vec2 s = ((f_1 * f_1) * (vec2(3.0) - (2.0 * f_1)));
float _e10 = hash(i_5);
float _e15 = hash((i_5 + vec2(1.0, 0.0)));
float _e22 = hash((i_5 + vec2(0.0, 1.0)));
float _e27 = hash((i_5 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s.x), mix(_e22, _e27, s.x), s.y);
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
float steps(float k_3) {
float _e4 = _group_1_binding_2_fs.low.x;
float _e10 = _group_1_binding_2_fs.low.y;
return ((_e4 + 1.0) - exp((-(_e10) * k_3)));
}
int count() {
float _e3 = _group_1_binding_2_fs.size.x;
return int(_e3);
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
float letter(int i_1, vec2 q_1) {
Glyph g = _group_1_binding_2_fs.glyphs[i_1];
vec2 c_5 = clamp(q_1, -(g.at.zw), g.at.zw);
vec2 e = (vec2(0.5) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
vec2 t_1 = clamp((g.source.xy + ((((c_5 / g.at.zw) * 0.5) + vec2(0.5)) * g.source.zw)), (g.source.xy + e), ((g.source.xy + g.source.zw) - e));
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2(t_1), 0.0);
return (_e45.x + length((q_1 - c_5)));
}
int column(int row, float x_2) {
vec4 r_1 = _group_1_binding_2_fs.rows[row];
int c_6 = ((row * 64) + min(max(int(((x_2 - r_1.z) * r_1.w)), 0), 63));
uint _e27 = _group_1_binding_2_fs.cols[(c_6 / 16)][((c_6 / 4) % 4)];
return int(((_e27 >> uint(((c_6 % 4) * 8))) & 255u));
}
vec4 pose(int i_2) {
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
vec2 q_4 = ((_e96 * ((p_2 - g_1.xy) - _e93.xy)) / vec2(_e93.w));
float _e115 = best.d;
if (((length(max((abs(q_4) - g_1.zw), vec2(0.0))) * _e93.w) >= _e115)) {
continue;
}
float _e117 = letter(i_6, q_4);
float d_1 = (_e117 * _e93.w);
float _e121 = best.d;
if ((d_1 < _e121)) {
best = Hit(d_1, i_6, q_4);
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
vec3 meter(vec2 q_2, float n, float rows) {
bool local_1 = false;
bool local_2 = false;
bool local_3 = false;
if (!((q_2.x < 0.0))) {
local_1 = (q_2.x > 1.0);
} else {
local_1 = true;
}
bool _e13 = local_1;
if (!(_e13)) {
local_2 = (q_2.y < -0.25);
} else {
local_2 = true;
}
bool _e21 = local_2;
if (!(_e21)) {
local_3 = (q_2.y > 1.25);
} else {
local_3 = true;
}
bool _e29 = local_3;
if (_e29) {
return vec3(0.0);
}
float id = floor((q_2.x * n));
float x_5 = ((id + 0.5) / n);
float _e38 = hears(x_5);
float v_1 = clamp((_e38 * 1.05), 0.03, 1.0);
vec2 f_2 = fract(vec2((q_2.x * n), (q_2.y * rows)));
float cell = ((floor((q_2.y * rows)) + 0.5) / rows);
float tile = (((((lisse(0.08, 0.16, f_2.x) * lisse(0.92, 0.84, f_2.x)) * lisse(0.1, 0.24, f_2.y)) * lisse(0.9, 0.76, f_2.y)) * step(0.0, q_2.y)) * step(q_2.y, 1.0));
vec3 _e83 = phosphor(x_5, v_1);
float _e84 = peak(x_5);
float _e87 = _group_0_binding_0_fs.energy;
float top = max((_e84 * lisse(0.004, 0.03, _e87)), v_1);
float cap = step(abs((cell - min((top + (0.5 / rows)), (1.0 - (0.5 / rows))))), (0.5 / rows));
float on = step(cell, v_1);
return (_e83 * (((tile * (((on * (0.42 + (0.85 * v_1))) + 0.03) + (cap * 0.75))) + ((exp((-(abs((q_2.y - v_1))) * 5.0)) * 0.1) * v_1)) + (0.05 * v_1)));
}
float pool(vec2 uv_2) {
vec2 q_5 = ((uv_2 - vec2(0.5, 0.48)) * vec2(1.0, 1.25));
return exp((-(dot(q_5, q_5)) * 5.0));
}
vec3 tube(vec2 uv_3) {
float _e5 = _group_0_binding_0_fs.size.y;
float lines = (0.72 + (0.28 * sin(((uv_3.y * _e5) * 0.9))));
float _e17 = _group_0_binding_0_fs.time;
float roll = exp((-(abs((fract((uv_3.y - (_e17 * 0.08))) - 0.5))) * 9.0));
vec4 _e31 = _group_0_binding_0_fs.back;
vec3 _e35 = one();
float _e36 = pool(uv_3);
float _e45 = kick(5.0);
float _e48 = pool(uv_3);
return (((_e31.xyz * 0.2) + (_e35 * (((0.012 + (0.03 * _e36)) + (0.012 * roll)) + ((0.05 * _e45) * _e48)))) * lines);
}
vec3 decor(vec2 uv0_) {
vec2 c0_ = (uv0_ - vec2(0.5));
vec2 uv_7 = (uv0_ + ((c0_ * dot(c0_, c0_)) * 0.1));
float _e9 = ratio();
vec2 q_6 = (uv_7 * vec2((_e9 * 60.0), 34.0));
float _e17 = steps(9.0);
float row_2 = floor((q_6.y + _e17));
float _e22 = hash(vec2(row_2, 2.0));
float long_ = (6.0 + (26.0 * _e22));
float _e32 = hash(vec2(floor(q_6.x), (row_2 + 9.0)));
float gap = step(0.18, _e32);
float _e38 = steps(9.0);
vec2 f_3 = fract(vec2(q_6.x, (q_6.y + _e38)));
float mark = ((((step(q_6.x, long_) * gap) * step(0.15, f_3.x)) * step(0.3, f_3.y)) * step(f_3.y, 0.72));
mat2x2 _e58 = rot(-0.16);
float _e59 = ratio();
vec2 g_2 = (_e58 * ((c0_ * vec2(_e59, 1.0)) - vec2(-0.46, -0.24)));
float pane = ((lisse(0.012, 0.0, max((abs(g_2.x) - 0.17), (abs(g_2.y) - 0.1))) * lisse(0.0, 0.006, abs(g_2.x))) * lisse(0.0, 0.006, abs(g_2.y)));
float _e92 = ratio();
float n_2 = roundEven((_e92 * 22.0));
vec3 _e108 = meter(vec2(((uv_7.x - 0.05) / 0.9), ((0.955 - uv_7.y) / 0.285)), n_2, 16.0);
float _e113 = _group_0_binding_0_fs.size.y;
float scan = (0.72 + (0.28 * sin(((uv_7.y * _e113) * 0.9))));
float _e124 = _group_0_binding_0_fs.beat;
float pulse = (1.0 + (0.55 * _e124));
vec3 _e131 = phosphor(uv_7.x, 0.3);
float _e143 = hears(uv_7.x);
vec3 wash = (((_e131 * exp((-(max((0.67 - uv_7.y), 0.0)) * 6.0))) * (0.02 + (0.1 * _e143))) * pulse);
vec3 _e150 = tube(uv_7);
vec3 _e157 = one();
return ((((_e150 * 1.2) + (((_e108 * scan) + wash) * pulse)) + (((_e157 * mark) * 0.05) * lisse(0.7, 0.6, uv_7.y))) + ((vec3(0.55, 0.7, 0.8) * pane) * 0.022));
}
float ink(float d) {
float _e1 = px();
return clamp((0.5 - (d / _e1)), 0.0, 1.0);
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
vec2 q_7 = (p_4 + vec2(jump, 0.0));
Hit _e38 = word(q_7);
float on_1 = step(float(_e38.i), (typed - 1.0));
float _e48 = _group_1_binding_2_fs.size.z;
float x_6 = clamp(((q_7.x / max(_e48, 0.5)) + 0.5), 0.0, 1.0);
float _e61 = hears((0.04 + (0.9 * x_6)));
vec3 _e62 = phosphor(x_6, _e61);
float _e69 = _group_0_binding_0_fs.beat;
float _e75 = _group_1_binding_2_fs.mode.z;
float power = ((0.62 + (0.75 * _e61)) + ((0.45 * _e69) * _e75));
float _e78 = px();
float pitch = max(0.034, (3.2 * _e78));
float scan_1 = (0.66 + (0.34 * cos(((p_4.y / pitch) * TAU))));
vec4 last = _group_1_binding_2_fs.glyphs[min(max((int(typed) - 1), 0), 39)].at;
vec2 at = (q_7 - vec2(((last.x + last.z) + 0.13), last.y));
float _e125 = _group_1_binding_2_fs.size.x;
float fresh = (exp((-(max(((typed - 1.0) - float(_e38.i)), 0.0)) * 0.9)) * step(typed, (_e125 - 0.01)));
float _e143 = _group_0_binding_0_fs.time;
float cursor = (step(max((abs(at.x) - 0.17), (abs(at.y) - 0.34)), 0.0) * step(0.5, fract(((_e143 * 1.6) + 0.25))));
float d_2 = mix(5.0, _e38.d, on_1);
float _e155 = ink(d_2);
float core = lisse(0.0, -0.05, d_2);
Hit _e164 = within((q_7 - vec2(0.045, 0.0)), 0.2);
float smear = (exp((-(max(mix(5.0, _e164.d, on_1), 0.0)) / 0.02)) * (1.0 - _e155));
vec3 hotter = mix(_e62, vec3(1.0), (((0.3 * core) + (0.35 * fresh)) + (0.25 * _e61)));
o = vec4(((((hotter * _e155) * scan_1) * ((power + (0.5 * _e3)) + (0.6 * fresh))) + (_e62 * (((((cursor * 0.95) * scan_1) + (smear * 0.16)) + ((exp((-(max(d_2, 0.0)) / 0.05)) * 0.3) * power)) + (exp((-(max(d_2, 0.0)) / 0.3)) * ((0.06 + (0.34 * _e61)) + (0.25 * _e3)))))), max((_e155 * 0.85), (0.45 * exp((-(max(_e38.d, 0.0)) / 0.35)))));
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
vec4 shown(vec2 uv_6) {
vec4 c_3 = vec4(0.0);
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
vec3 shoulder(vec3 c_4) {
vec3 m_2 = max((c_4 - vec3(0.82)), vec3(0.0));
return (min(c_4, vec3(0.82)) + (0.18 * (vec3(1.0) - exp((-(m_2) / vec3(0.18))))));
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
