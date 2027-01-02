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
float steps(float k_1) {
float _e4 = _group_1_binding_2_fs.low.x;
float _e10 = _group_1_binding_2_fs.low.y;
return ((_e4 + 1.0) - exp((-(_e10) * k_1)));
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
vec2 c_10 = clamp(q, -(g.at.zw), g.at.zw);
vec2 e = (vec2(0.5) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
vec2 t_1 = clamp((g.source.xy + ((((c_10 / g.at.zw) * 0.5) + vec2(0.5)) * g.source.zw)), (g.source.xy + e), ((g.source.xy + g.source.zw) - e));
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2(t_1), 0.0);
return (_e45.x + length((q - c_10)));
}
int column(int row, float x) {
vec4 r_5 = _group_1_binding_2_fs.rows[row];
int c_11 = ((row * 64) + min(max(int(((x - r_5.z) * r_5.w)), 0), 63));
uint _e27 = _group_1_binding_2_fs.cols[(c_11 / 16)][((c_11 / 4) % 4)];
return int(((_e27 >> uint(((c_11 % 4) * 8))) & 255u));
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
if ((_e43 < n_1)) {
} else {
break;
}
{
int _e45 = first;
int _e46 = l;
int row_1 = ((_e45 + _e46) % n_1);
vec4 r_6 = _group_1_binding_2_fs.rows[row_1];
float _e62 = best.d;
if ((((abs((p_1.y - r_6.x)) - r_6.y) - 0.2) >= _e62)) {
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
float d_5 = (_e117 * _e93.w);
float _e121 = best.d;
if ((d_5 < _e121)) {
best = Hit(d_5, i_4, q_2);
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
vec3 bevel(Hit h_2, float r_1) {
bool local_1 = false;
float t_2 = clamp((1.0 + (h_2.d / r_1)), 0.0, 1.0);
if (!((t_2 <= 0.0))) {
local_1 = (h_2.d > r_1);
} else {
local_1 = true;
}
bool _e17 = local_1;
if (_e17) {
return vec3(0.0, 0.0, 1.0);
}
vec2 _e22 = slope(h_2);
return normalize(vec3(((_e22 * t_2) * 1.5), 1.0));
}
vec3 eye(vec2 p_3) {
return normalize(vec3((-(p_3) * 0.22), 1.0));
}
float gloss(vec3 n, vec3 v, vec3 l_1, float rough) {
vec3 h_3 = normalize((l_1 + v));
float a_2 = (rough * rough);
float nh = max(dot(n, h_3), 0.0);
float lh = max(dot(l_1, h_3), 0.1);
float q_3 = (((nh * nh) * ((a_2 * a_2) - 1.0)) + 1.0);
return min((((((a_2 * a_2) / (q_3 * q_3)) * max(dot(n, l_1), 0.0)) * 0.25) / ((lh * lh) * (rough + 0.5))), 6.0);
}
vec3 lamp() {
float _e2 = _group_0_binding_0_fs.time;
float _e6 = steps(3.0);
float a_3 = (0.55 * sin(((_e2 * 0.45) + (_e6 * 0.55))));
return normalize(vec3((-0.45 + a_3), -0.75, 0.75));
}
float ink(float d) {
float _e1 = px();
return clamp((0.5 - (d / _e1)), 0.0, 1.0);
}
vec4 paint(vec3 c_3, float a_1) {
return vec4((c_3 * a_1), a_1);
}
vec4 light(vec3 c_4) {
return vec4(c_4, 0.0);
}
vec4 upon(vec4 top, vec4 under) {
return (top + (under * (1.0 - top.w)));
}
vec4 dusk(float d_1, float r_2, float k_3) {
return vec4(0.0, 0.0, 0.0, (k_3 * exp((-(max(d_1, 0.0)) / r_2))));
}
vec4 tube(float d_2, float r_3, vec3 c_5, float power) {
float a_4 = abs(d_2);
float core = lisse(r_3, (r_3 * 0.2), a_4);
float glass = lisse((r_3 * 1.7), (r_3 * 0.8), a_4);
float glow = (0.55 * exp((-(a_4) / (r_3 * 2.6))));
return vec4((((c_5 * ((glass * 0.9) + glow)) + ((vec3(0.85) * core) * min(power, 1.0))) * power), (glass * min((power * 1.4), 1.0)));
}
vec3 halo(float d_3, vec3 c_6, float power_1) {
float a_5 = abs(d_3);
return ((c_6 * ((0.2 * exp((-(a_5) / 0.16))) + (0.08 * exp((-(a_5) / 0.5))))) * power_1);
}
vec4 neon(float d_4, float r_4, vec3 c_7, float power_2) {
vec4 _e4 = tube(d_4, r_4, c_7, power_2);
vec3 _e5 = halo(d_4, c_7, power_2);
vec4 _e6 = light(_e5);
return (_e4 + _e6);
}
vec2 place(vec2 uv) {
vec4 _e3 = _group_1_binding_2_fs.place;
float _e6 = ratio();
float _e13 = _group_1_binding_2_fs.place.z;
return (((uv - _e3.xy) * vec2(_e6, 1.0)) / vec2(_e13));
}
vec3 mirror(float y, float x_1, float line) {
float _e7 = _group_0_binding_0_fs.time;
float t_3 = ((y + (0.018 * sin(((x_1 * 4.0) + (_e7 * 0.7))))) + (0.012 * sin(((x_1 * 9.0) - 1.0))));
vec3 up = mix(vec3(0.03, 0.08, 0.36), vec3(0.92, 0.98, 1.0), pow(lisse((line - 0.62), line, t_3), 1.5));
vec3 down = mix(vec3(0.07, 0.02, 0.05), vec3(1.0, 0.74, 0.42), lisse(line, (line + 0.55), t_3));
vec3 _e49 = one();
vec3 _e52 = two();
return mix(mix(up, _e49, 0.14), mix(down, _e52, 0.18), lisse(line, (line + 0.012), t_3));
}
vec4 effect(vec2 p_4, vec2 uv_1) {
vec4 o = vec4(0.0);
float glint = 0.0;
int j = 0;
float _e3 = kick(4.0);
Hit _e4 = word(p_4);
float _e9 = _group_1_binding_2_fs.size.w;
float y_2 = ((p_4.y / max(_e9, 0.5)) + 0.5);
float line_1 = (0.54 - (0.2 * _e3));
vec4 _e22 = dusk(_e4.d, 0.35, 0.4);
o = _e22;
float _e31 = ink((_e4.d - 0.05));
vec4 _e32 = paint(vec3(0.02, 0.01, 0.06), _e31);
vec4 _e33 = o;
vec4 _e34 = upon(_e32, _e33);
o = _e34;
if ((_e4.d < 0.03)) {
vec3 _e39 = bevel(_e4, 0.05);
vec3 _e40 = eye(p_4);
vec3 r_7 = reflect(-(_e40), _e39);
vec3 _e48 = mirror((y_2 + (r_7.x * 0.05)), p_4.x, line_1);
float tilt = clamp((0.5 + (0.62 * r_7.y)), 0.0, 1.0);
vec3 _e61 = mirror(tilt, (p_4.x + r_7.x), 0.5);
float at = lisse(-0.052, -0.044, _e4.d);
vec3 _e83 = lamp();
float _e85 = gloss(_e39, _e40, _e83, 0.16);
vec3 metal = ((mix(_e48, (_e61 * (0.75 + (0.45 * max(-(_e39.y), 0.0)))), at) * (0.88 + (0.45 * _e3))) + ((vec3(1.0) * _e85) * 0.8));
float _e106 = ink((_e4.d - 0.014));
vec4 _e107 = paint((vec3(0.85, 0.92, 1.0) * (0.55 + (0.45 * lisse(0.4, -0.6, _e39.y)))), _e106);
vec4 _e108 = o;
vec4 _e109 = upon(_e107, _e108);
o = _e109;
float _e111 = ink(_e4.d);
vec4 _e112 = paint(metal, _e111);
vec4 _e113 = o;
vec4 _e114 = upon(_e112, _e113);
o = _e114;
}
vec3 _e119 = two();
vec4 _e124 = neon((_e4.d - 0.064), 0.009, _e119, (0.55 + (0.9 * _e3)));
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e207 = j;
j = (_e207 + 1);
}
loop_init_3 = false;
int _e129 = j;
if ((_e129 < 3)) {
} else {
break;
}
{
int _e132 = j;
float _e138 = dice(((float(_e132) * 5.0) + 1.0));
float _e142 = _group_1_binding_2_fs.size.x;
int i_5 = int((_e138 * _e142));
int _e147 = count();
vec4 g_3 = _group_1_binding_2_fs.glyphs[min(i_5, max((_e147 - 1), 0))].at;
vec2 c_12 = ((p_4 - g_3.xy) - vec2((g_3.z - 0.16), -((g_3.w - 0.16))));
float s = ((0.45 * _e3) + 0.05);
float _e171 = glint;
glint = (_e171 + (max(exp(((-(abs(c_12.x)) / 0.006) - ((abs(c_12.y) / s) * 3.0))), exp(((-(abs(c_12.y)) / 0.006) - ((abs(c_12.x) / s) * 3.0)))) + (0.6 * exp((-(length(c_12)) / 0.03)))));
}
}
vec4 _e209 = o;
vec4 _e210 = upon(_e124, _e209);
float _e213 = glint;
vec4 _e218 = light((((vec3(1.0) * _e213) * _e3) * 1.3));
return (_e210 + _e218);
}
vec4 shown(vec2 uv_2) {
vec4 c_8 = vec4(0.0);
if (PAINTED) {
vec4 _e4 = effect(vec2(0.0), uv_2);
return _e4;
}
float t_4 = _group_1_binding_2_fs.life.x;
float _e20 = _group_1_binding_2_fs.place.w;
float pop = ((1.0 + (0.16 * exp((-(t_4) * 10.0)))) + (0.06 * (1.0 - _e20)));
vec2 _e26 = place(uv_2);
vec4 _e29 = effect((_e26 / vec2(pop)), uv_2);
float _e33 = _group_1_binding_2_fs.place.w;
float _e38 = _group_1_binding_2_fs.place.w;
c_8 = ((_e29 * _e33) * _e38);
vec4 _e41 = c_8;
float _e53 = c_8.w;
c_8 = vec4((_e41.xyz * (1.0 + (0.9 * exp((-(t_4) * 7.0))))), min(_e53, 1.0));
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
float nearby(vec2 uv_3) {
float y_1 = 0.0;
int i_2 = 0;
float n_2 = min(floor(log2(float(max(uvec2(textureSize(_group_1_binding_4_fs, 0).xy).x, uvec2(textureSize(_group_1_binding_4_fs, 0).xy).y)))), 5.0);
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e53 = i_2;
i_2 = (_e53 + 1);
}
loop_init_4 = false;
int _e17 = i_2;
if ((_e17 < 9)) {
} else {
break;
}
{
int _e20 = i_2;
int _e26 = i_2;
vec2 e_2 = (vec2((float((_e20 % 3)) - 1.0), (float((_e26 / 3)) - 1.0)) * 0.07);
float _e35 = y_1;
float _e38 = ratio();
vec4 _e45 = textureLod(_group_1_binding_4_fs, vec2((uv_3 + (e_2 * vec2((1.0 / _e38), 1.0)))), n_2);
float _e50 = luma(min(_e45.xyz, vec3(1.0)));
y_1 = (_e35 + _e50);
}
}
float _e55 = y_1;
return (_e55 / 9.0);
}
vec4 inverse_(vec2 uv_4, vec4 c_9) {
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
float up_1 = lisse(0.52, 0.42, mix(_e10, _e24, 0.88));
vec3 _e30 = i_3;
vec3 _e33 = i_3;
float _e34 = luma(_e33);
vec3 light_1 = min((_e30 + vec3(max(((_e10 + 0.56) - _e34), 0.0))), vec3(1.0));
vec3 _e43 = i_3;
vec3 _e48 = i_3;
float _e49 = luma(_e48);
vec3 dark = (_e43 * clamp((max((_e10 - 0.44), 0.05) / max(_e49, 0.05)), 0.0, 1.0));
float m_1 = clamp(max(c_9.x, max(c_9.y, c_9.z)), 0.0, 1.0);
float a_6 = max(clamp(c_9.w, 0.0, 1.0), m_1);
vec3 edge = mix(vec3(0.96), vec3(0.02), up_1);
return vec4((mix(edge, mix(dark, light_1, up_1), lisse(0.08, 0.4, (m_1 / max(a_6, 0.001)))) * a_6), a_6);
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
float d_6 = _e36.x;
float k_4 = lisse(-0.0015, 0.0025, d_6);
vec4 _e41 = c;
float _e56 = c.w;
c = vec4((_e41.xyz * (k_4 + (((1.0 - k_4) * 0.2) * exp((min(d_6, 0.0) * 45.0))))), (_e56 * k_4));
}
vec4 _e59 = c;
vec2 _e64 = _group_0_binding_0_fs.size;
float _e68 = _group_0_binding_0_fs.time;
float _e71 = hash(((in_.uv * _e64) + vec2(_e68)));
float _e82 = c.w;
_fs2p_location0 = vec4(max((_e59.xyz + vec3(((_e71 - 0.5) / 255.0))), vec3(0.0)), _e82);
return;
}
