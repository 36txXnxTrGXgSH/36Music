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
mat2x2 rot(float a) {
return mat2x2(vec2(cos(a), sin(a)), vec2(-(sin(a)), cos(a)));
}
float ratio() {
float _e3 = _group_0_binding_0_fs.size.x;
float _e7 = _group_0_binding_0_fs.size.y;
return (_e3 / _e7);
}
float hit() {
float _e3 = _group_1_binding_2_fs.low.x;
return _e3;
}
float steps(float k) {
float _e4 = _group_1_binding_2_fs.low.x;
float _e10 = _group_1_binding_2_fs.low.y;
return ((_e4 + 1.0) - exp((-(_e10) * k)));
}
int count() {
float _e3 = _group_1_binding_2_fs.size.x;
return int(_e3);
}
float dice(float k_1) {
float _e1 = hit();
float _e5 = hash(vec2((_e1 + 0.5), k_1));
return _e5;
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
vec2 t_1 = clamp((g.source.xy + ((((c_8 / g.at.zw) * 0.5) + vec2(0.5)) * g.source.zw)), (g.source.xy + e), ((g.source.xy + g.source.zw) - e));
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2(t_1), 0.0);
return (_e45.x + length((q - c_8)));
}
int column(int row, float x) {
vec4 r_3 = _group_1_binding_2_fs.rows[row];
int c_9 = ((row * 64) + min(max(int(((x - r_3.z) * r_3.w)), 0), 63));
uint _e27 = _group_1_binding_2_fs.cols[(c_9 / 16)][((c_9 / 4) % 4)];
return int(((_e27 >> uint(((c_9 % 4) * 8))) & 255u));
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
bool local = false;
best = Hit(far, 0, vec2(9.0));
float _e10 = _group_1_binding_2_fs.life.w;
int n_2 = int(_e10);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e39 = r;
r = (_e39 + 1);
}
loop_init = false;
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
if ((((abs((p_1.y - r_4.x)) - r_4.y) - 0.2) >= _e62)) {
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
vec2 q_2 = ((_e96 * ((p_1 - g_1.xy) - _e93.xy)) / vec2(_e93.w));
float _e115 = best.d;
if (((length(max((abs(q_2) - g_1.zw), vec2(0.0))) * _e93.w) >= _e115)) {
continue;
}
float _e117 = letter(i_4, q_2);
float d_2 = (_e117 * _e93.w);
float _e121 = best.d;
if ((d_2 < _e121)) {
best = Hit(d_2, i_4, q_2);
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
vec3 eye(vec2 p_3) {
return normalize(vec3((-(p_3) * 0.22), 1.0));
}
float gloss(vec3 n, vec3 v, vec3 l_1, float rough) {
vec3 h_2 = normalize((l_1 + v));
float a_2 = (rough * rough);
float nh = max(dot(n, h_2), 0.0);
float lh = max(dot(l_1, h_2), 0.1);
float q_3 = (((nh * nh) * ((a_2 * a_2) - 1.0)) + 1.0);
return min((((((a_2 * a_2) / (q_3 * q_3)) * max(dot(n, l_1), 0.0)) * 0.25) / ((lh * lh) * (rough + 0.5))), 6.0);
}
vec3 lamp() {
float _e2 = _group_0_binding_0_fs.time;
float _e6 = steps(3.0);
float a_3 = (0.55 * sin(((_e2 * 0.45) + (_e6 * 0.55))));
return normalize(vec3((-0.45 + a_3), -0.75, 0.75));
}
vec3 studio(vec3 r_1) {
vec3 c_3 = vec3(0.0);
float _e4 = _group_0_binding_0_fs.time;
float _e8 = steps(3.0);
float x_1 = (r_1.x + (0.25 * sin(((_e4 * 0.45) + (_e8 * 0.55)))));
vec3 _e16 = two();
vec3 _e22 = one();
c_3 = mix(((_e16 * 0.13) + vec3(0.015)), ((_e22 * 0.07) + vec3(0.1, 0.11, 0.14)), lisse(0.25, -0.5, r_1.y));
vec3 _e36 = c_3;
c_3 = (_e36 + (((vec3(1.35, 1.3095001, 1.2420001) * lisse(-0.22, -0.36, r_1.y)) * lisse(-0.92, -0.72, r_1.y)) * lisse(0.8, 0.55, abs(x_1))));
vec3 _e57 = c_3;
vec3 _e58 = one();
vec3 _e66 = two();
c_3 = (_e57 + ((((_e58 * lisse(0.16, 0.05, abs((x_1 - 0.7)))) + (_e66 * lisse(0.16, 0.05, abs((x_1 + 0.74))))) * 0.95) * lisse(0.75, 0.35, abs(r_1.y))));
vec3 _e84 = c_3;
vec3 _e85 = two();
return (_e84 + ((_e85 * 0.3) * lisse(0.35, 0.85, r_1.y)));
}
float ink(float d) {
float _e1 = px();
return clamp((0.5 - (d / _e1)), 0.0, 1.0);
}
vec4 paint(vec3 c_4, float a_1) {
return vec4((c_4 * a_1), a_1);
}
vec4 light(vec3 c_5) {
return vec4(c_5, 0.0);
}
vec4 upon(vec4 top, vec4 under) {
return (top + (under * (1.0 - top.w)));
}
vec4 dusk(float d_1, float r_2, float k_2) {
return vec4(0.0, 0.0, 0.0, (k_2 * exp((-(max(d_1, 0.0)) / r_2))));
}
vec2 place(vec2 uv) {
vec4 _e3 = _group_1_binding_2_fs.place;
float _e6 = ratio();
float _e13 = _group_1_binding_2_fs.place.z;
return (((uv - _e3.xy) * vec2(_e6, 1.0)) / vec2(_e13));
}
vec3 cut(vec2 p_4, float n_1) {
float _e6 = _group_1_binding_2_fs.size.w;
float y_1 = (((p_4.y / _e6) + 0.5) * n_1);
float row_2 = clamp(floor(y_1), 0.0, (n_1 - 1.0));
float _e19 = _group_1_binding_2_fs.low.y;
float late = (_e19 - (0.028 * abs((row_2 - 4.0))));
float _e38 = _group_1_binding_2_fs.low.z;
float _e47 = _group_1_binding_2_fs.mode.z;
float k_3 = (((exp((-(max(late, 0.0)) * 7.5)) * step(0.0, late)) * (0.4 + (0.6 * _e38))) * _e47);
float _e58 = dice(row_2);
return vec3(row_2, k_3, (((((int(row_2) % 2) == 0) ? 1.0 : -1.0) * k_3) * (0.1 + (0.48 * _e58))));
}
vec4 effect(vec2 p_5, vec2 uv_1) {
vec4 face = vec4(0.0);
vec3 _e3 = cut(p_5, 9.0);
float row_3 = _e3.x;
float k_4 = _e3.y;
float _e10 = _group_1_binding_2_fs.size.w;
float f = fract((((p_5.y / _e10) + 0.5) * 9.0));
Hit _e21 = word(vec2((p_5.x - _e3.z), p_5.y));
vec3 _e22 = one();
vec3 _e23 = two();
vec3 c_10 = mix(_e22, _e23, ((row_3 + 0.5) / 9.0));
float _e28 = px();
float _e32 = _group_1_binding_2_fs.size.w;
float e_2 = ((_e28 / _e32) * 9.0);
float open = (0.05 + (0.07 * min((k_4 * 4.0), 1.0)));
float gap = (lisse(0.0, e_2, (f - open)) * lisse(0.0, e_2, ((1.0 - open) - f)));
float _e57 = _group_1_binding_2_fs.size.w;
float inside = step(abs(p_5.y), ((_e57 * 0.5) + 0.02));
Hit _e70 = word(vec2((p_5.x - (_e3.z * 0.45)), p_5.y));
float trail = (exp((-(max(_e70.d, 0.0)) / 0.012)) * min((k_4 * 2.0), 1.0));
float low = float(((int(row_3) % 2) == 1));
float _e92 = _group_1_binding_2_fs.size.w;
vec3 _e97 = cut((p_5 - vec2(0.0, (_e92 / 9.0))), 9.0);
Hit _e108 = within(vec2(((p_5.x - _e97.z) - 0.02), (p_5.y - 0.02)), 0.2);
float _e110 = ink(_e108.d);
float shade = (1.0 - (((low * 0.55) * _e110) * exp((-(f) * 3.2))));
float _e125 = px();
if ((_e21.d < _e125)) {
vec2 _e127 = slope(_e21);
float t_2 = clamp((1.0 + (_e21.d / 0.03)), 0.0, 1.0);
float edge = (lisse((open + 0.16), open, f) - lisse(((1.0 - open) - 0.16), (1.0 - open), f));
vec3 m = normalize(vec3(((_e127.x * t_2) * 1.2), (((_e127.y * t_2) * 0.6) - (edge * 0.9)), 1.0));
vec3 _e161 = eye(p_5);
vec3 _e162 = lamp();
vec3 _e185 = studio(reflect(-(_e161), m));
float _e192 = gloss(m, _e161, _e162, 0.24);
vec3 col = ((((mix(c_10, vec3(1.0), (0.08 + (0.4 * k_4))) * (0.5 + (0.62 * max(dot(m, _e162), 0.0)))) * (1.0 - (0.16 * low))) + (_e185 * 0.16)) + ((vec3(1.0) * _e192) * 0.65));
float _e199 = ink(_e21.d);
vec4 _e202 = paint((col * shade), ((_e199 * gap) * inside));
face = _e202;
}
Hit _e213 = within(vec2(((p_5.x - _e3.z) - 0.03), (p_5.y - 0.07)), 0.2);
float drop = ((0.55 * lisse(0.09, -0.04, _e213.d)) * inside);
vec4 _e221 = face;
vec4 _e229 = dusk(_e21.d, 0.28, 0.35);
vec4 _e230 = upon(vec4(0.0, 0.0, 0.0, drop), _e229);
vec4 _e231 = upon(_e221, _e230);
float _e249 = face.w;
vec4 _e253 = light((((((c_10 * trail) * 0.35) + (((c_10 * exp((-(max(_e21.d, 0.0)) / 0.1))) * 0.45) * k_4)) * inside) * (1.0 - _e249)));
return (_e231 + _e253);
}
vec4 shown(vec2 uv_2) {
vec4 c_6 = vec4(0.0);
if (PAINTED) {
vec4 _e4 = effect(vec2(0.0), uv_2);
return _e4;
}
float t_3 = _group_1_binding_2_fs.life.x;
float _e20 = _group_1_binding_2_fs.place.w;
float pop = ((1.0 + (0.16 * exp((-(t_3) * 10.0)))) + (0.06 * (1.0 - _e20)));
vec2 _e26 = place(uv_2);
vec4 _e29 = effect((_e26 / vec2(pop)), uv_2);
float _e33 = _group_1_binding_2_fs.place.w;
float _e38 = _group_1_binding_2_fs.place.w;
c_6 = ((_e29 * _e33) * _e38);
vec4 _e41 = c_6;
float _e53 = c_6.w;
c_6 = vec4((_e41.xyz * (1.0 + (0.9 * exp((-(t_3) * 7.0))))), min(_e53, 1.0));
float _e58 = c_6.x;
float _e60 = c_6.y;
float _e62 = c_6.z;
float m_1 = max(_e58, max(_e60, _e62));
if ((m_1 > 1.0)) {
vec4 _e67 = c_6;
float _e83 = c_6.w;
c_6 = vec4(mix((_e67.xyz / vec3(m_1)), vec3(1.0), (1.0 - exp((-((m_1 - 1.0)) * 0.45)))), _e83);
}
vec4 _e85 = c_6;
return _e85;
}
float nearby(vec2 uv_3) {
float y = 0.0;
int i_2 = 0;
float n_3 = min(floor(log2(float(max(uvec2(textureSize(_group_1_binding_4_fs, 0).xy).x, uvec2(textureSize(_group_1_binding_4_fs, 0).xy).y)))), 5.0);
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
vec2 e_3 = (vec2((float((_e20 % 3)) - 1.0), (float((_e26 / 3)) - 1.0)) * 0.07);
float _e35 = y;
float _e38 = ratio();
vec4 _e45 = textureLod(_group_1_binding_4_fs, vec2((uv_3 + (e_3 * vec2((1.0 / _e38), 1.0)))), n_3);
float _e50 = luma(min(_e45.xyz, vec3(1.0)));
y = (_e35 + _e50);
}
}
float _e55 = y;
return (_e55 / 9.0);
}
vec4 inverse_(vec2 uv_4, vec4 c_7) {
vec3 i_3 = vec3(0.0);
vec4 _e5 = textureLod(_group_1_binding_4_fs, vec2(uv_4), 0.0);
vec3 s = min(_e5.xyz, vec3(1.0));
float _e10 = luma(s);
i_3 = (vec3(1.0) - s);
vec3 _e15 = i_3;
float _e16 = luma(_e15);
vec3 _e18 = i_3;
i_3 = max(mix(vec3(_e16), _e18, 1.9), vec3(0.0));
float _e24 = nearby(uv_4);
float up = lisse(0.52, 0.42, mix(_e10, _e24, 0.88));
vec3 _e30 = i_3;
vec3 _e33 = i_3;
float _e34 = luma(_e33);
vec3 light_1 = min((_e30 + vec3(max(((_e10 + 0.56) - _e34), 0.0))), vec3(1.0));
vec3 _e43 = i_3;
vec3 _e48 = i_3;
float _e49 = luma(_e48);
vec3 dark = (_e43 * clamp((max((_e10 - 0.44), 0.05) / max(_e49, 0.05)), 0.0, 1.0));
float m_2 = clamp(max(c_7.x, max(c_7.y, c_7.z)), 0.0, 1.0);
float a_4 = max(clamp(c_7.w, 0.0, 1.0), m_2);
vec3 edge_1 = mix(vec3(0.96), vec3(0.02), up);
return vec4((mix(edge_1, mix(dark, light_1, up), lisse(0.08, 0.4, (m_2 / max(a_4, 0.001)))) * a_4), a_4);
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
float k_5 = lisse(-0.0015, 0.0025, d_3);
vec4 _e41 = c;
float _e56 = c.w;
c = vec4((_e41.xyz * (k_5 + (((1.0 - k_5) * 0.2) * exp((min(d_3, 0.0) * 45.0))))), (_e56 * k_5));
}
vec4 _e59 = c;
vec2 _e64 = _group_0_binding_0_fs.size;
float _e68 = _group_0_binding_0_fs.time;
float _e71 = hash(((in_.uv * _e64) + vec2(_e68)));
float _e82 = c.w;
_fs2p_location0 = vec4(max((_e59.xyz + vec3(((_e71 - 0.5) / 255.0))), vec3(0.0)), _e82);
return;
}
