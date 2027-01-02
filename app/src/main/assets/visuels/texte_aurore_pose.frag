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
vec2 s = ((f * f) * (vec2(3.0) - (2.0 * f)));
float _e10 = hash(i_4);
float _e15 = hash((i_4 + vec2(1.0, 0.0)));
float _e22 = hash((i_4 + vec2(0.0, 1.0)));
float _e27 = hash((i_4 + vec2(1.0, 1.0)));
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
vec2 e_1 = (vec2(0.5) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
vec2 t_1 = clamp((g.source.xy + ((((c_8 / g.at.zw) * 0.5) + vec2(0.5)) * g.source.zw)), (g.source.xy + e_1), ((g.source.xy + g.source.zw) - e_1));
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2(t_1), 0.0);
return (_e45.x + length((q - c_8)));
}
int column(int row, float x) {
vec4 r_4 = _group_1_binding_2_fs.rows[row];
int c_9 = ((row * 64) + min(max(int(((x - r_4.z) * r_4.w)), 0), 63));
uint _e27 = _group_1_binding_2_fs.cols[(c_9 / 16)][((c_9 / 4) % 4)];
return int(((_e27 >> uint(((c_9 % 4) * 8))) & 255u));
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
vec4 r_5 = _group_1_binding_2_fs.rows[row_1];
float _e62 = best.d;
if ((((abs((p_2.y - r_5.x)) - r_5.y) - 0.2) >= _e62)) {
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
float d_5 = (_e117 * _e93.w);
float _e121 = best.d;
if ((d_5 < _e121)) {
best = Hit(d_5, i_5, q_2);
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
vec2 slope(Hit h_2) {
vec2 e_2 = vec2(0.016, 0.0);
float _e8 = letter(h_2.i, (h_2.q + e_2.xy));
float _e13 = letter(h_2.i, (h_2.q - e_2.xy));
float _e19 = letter(h_2.i, (h_2.q + e_2.yx));
float _e24 = letter(h_2.i, (h_2.q - e_2.yx));
vec2 g_2 = (vec2((_e8 - _e13), (_e19 - _e24)) / vec2((2.0 * e_2.x)));
vec4 _e33 = pose(h_2.i);
mat2x2 _e35 = rot(_e33.z);
return (_e35 * g_2);
}
vec3 bevel(Hit h_3, float r_1) {
bool local_1 = false;
float t_2 = clamp((1.0 + (h_3.d / r_1)), 0.0, 1.0);
if (!((t_2 <= 0.0))) {
local_1 = (h_3.d > r_1);
} else {
local_1 = true;
}
bool _e17 = local_1;
if (_e17) {
return vec3(0.0, 0.0, 1.0);
}
vec2 _e22 = slope(h_3);
return normalize(vec3(((_e22 * t_2) * 1.5), 1.0));
}
vec3 eye(vec2 p_4) {
return normalize(vec3((-(p_4) * 0.22), 1.0));
}
float gloss(vec3 n, vec3 v, vec3 l_1, float rough) {
vec3 h_4 = normalize((l_1 + v));
float a_1 = (rough * rough);
float nh = max(dot(n, h_4), 0.0);
float lh = max(dot(l_1, h_4), 0.1);
float q_3 = (((nh * nh) * ((a_1 * a_1) - 1.0)) + 1.0);
return min((((((a_1 * a_1) / (q_3 * q_3)) * max(dot(n, l_1), 0.0)) * 0.25) / ((lh * lh) * (rough + 0.5))), 6.0);
}
vec3 lamp() {
float _e2 = _group_0_binding_0_fs.time;
float _e6 = steps(3.0);
float a_2 = (0.55 * sin(((_e2 * 0.45) + (_e6 * 0.55))));
return normalize(vec3((-0.45 + a_2), -0.75, 0.75));
}
float soft(float d, float e) {
float _e2 = px();
return clamp((0.5 - (d / max(e, _e2))), 0.0, 1.0);
}
float ink(float d_1) {
float _e1 = px();
return clamp((0.5 - (d_1 / _e1)), 0.0, 1.0);
}
vec4 light(vec3 c_3) {
return vec4(c_3, 0.0);
}
vec4 upon(vec4 top, vec4 under) {
return (top + (under * (1.0 - top.w)));
}
vec4 dusk(float d_2, float r_2, float k_2) {
return vec4(0.0, 0.0, 0.0, (k_2 * exp((-(max(d_2, 0.0)) / r_2))));
}
vec4 tube(float d_3, float r_3, vec3 c_4, float power) {
float a_3 = abs(d_3);
float core = lisse(r_3, (r_3 * 0.2), a_3);
float glass = lisse((r_3 * 1.7), (r_3 * 0.8), a_3);
float glow = (0.55 * exp((-(a_3) / (r_3 * 2.6))));
return vec4((((c_4 * ((glass * 0.9) + glow)) + ((vec3(0.85) * core) * min(power, 1.0))) * power), (glass * min((power * 1.4), 1.0)));
}
vec3 halo(float d_4, vec3 c_5, float power_1) {
float a_4 = abs(d_4);
return ((c_5 * ((0.2 * exp((-(a_4) / 0.16))) + (0.08 * exp((-(a_4) / 0.5))))) * power_1);
}
vec2 place(vec2 uv) {
vec4 _e3 = _group_1_binding_2_fs.place;
float _e6 = ratio();
float _e13 = _group_1_binding_2_fs.place.z;
return (((uv - _e3.xy) * vec2(_e6, 1.0)) / vec2(_e13));
}
vec4 effect(vec2 p_5, vec2 uv_1) {
vec3 curtain = vec3(0.0);
bool local_2 = false;
int j = 0;
vec4 ice = vec4(0.0);
float _e5 = _group_1_binding_2_fs.life.w;
int n_2 = ((_e5 > 1.5) ? 6 : 9);
float _e12 = kick(1.7);
Hit _e13 = word(p_5);
float tall = (0.25 + (2.1 * _e12));
vec2 _e23 = _group_0_binding_0_fs.size;
float _e27 = _group_0_binding_0_fs.time;
float _e30 = hash(((uv_1 * _e23) + vec2(_e27)));
float _e36 = _group_1_binding_2_fs.size.w;
if ((abs(p_5.y) < (((_e36 * 0.5) + tall) + 0.1))) {
float _e50 = _group_1_binding_2_fs.size.z;
local_2 = (abs(p_5.x) < ((_e50 * 0.5) + 0.4));
} else {
local_2 = false;
}
bool _e57 = local_2;
if (_e57) {
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e150 = j;
j = (_e150 + 1);
}
loop_init_3 = false;
int _e60 = j;
if ((_e60 < n_2)) {
} else {
break;
}
{
int _e62 = j;
float s_1 = (((float(_e62) + _e30) / float(n_2)) * tall);
float _e74 = _group_1_binding_2_fs.size.w;
if ((abs((p_5.y + s_1)) > ((_e74 * 0.5) + 0.1))) {
continue;
}
float _e87 = _group_0_binding_0_fs.time;
vec2 sway = vec2(((0.1 * s_1) * sin((((p_5.x * 2.6) + (_e87 * 1.3)) + (s_1 * 2.0)))), 0.0);
float fade = exp(((-(s_1) / tall) * 2.6));
Hit _e108 = within(((p_5 + sway) + vec2(0.0, s_1)), 0.03);
float _e111 = soft(_e108.d, 0.05);
vec3 _e112 = two();
vec3 _e113 = one();
vec3 c_10 = mix(_e112, _e113, fract((((p_5.x * 0.17) + 0.5) + (s_1 * 0.15))));
vec3 _e124 = curtain;
float _e130 = _group_0_binding_0_fs.time;
vec3 _e143 = hue(((0.38 + (0.12 * sin(((p_5.x * 0.9) + (_e130 * 0.4))))) + ((0.3 * s_1) / tall)));
curtain = (_e124 + ((mix(c_10, _e143, 0.55) * _e111) * fade));
}
}
}
float _e160 = _group_0_binding_0_fs.time;
float _e164 = noise(vec2((p_5.x * 3.0), (_e160 * 0.7)));
float folds = (0.55 + (0.45 * sin(((p_5.x * 23.0) + (3.0 * _e164)))));
vec3 _e173 = one();
vec3 c_11 = mix(_e173, vec3(1.0), 0.3);
float _e182 = px();
if ((_e13.d < _e182)) {
vec3 _e185 = bevel(_e13, 0.06);
vec3 _e186 = eye(p_5);
vec3 r_6 = reflect(-(_e186), _e185);
vec3 _e190 = hue(0.4);
vec3 _e191 = one();
float _e213 = _group_0_binding_0_fs.time;
float _e217 = noise(vec2(((p_5.x * 2.0) + (r_6.x * 2.0)), (_e213 * 0.4)));
vec3 aurora = (((mix(_e190, _e191, 0.4) * lisse(0.2, -0.8, r_6.y)) * (0.35 + (0.8 * _e12))) * (0.6 + (0.8 * _e217)));
vec3 _e235 = lamp();
float _e237 = gloss(_e185, _e186, _e235, 0.25);
float _e245 = ink(_e13.d);
ice = (vec4(((aurora + (c_11 * (0.1 + (0.2 * lisse(-0.03, 0.0, _e13.d))))) + ((vec3(1.0) * _e237) * 0.35)), 0.62) * _e245);
}
vec4 _e253 = tube(_e13.d, 0.011, c_11, (0.85 - (0.3 * _e12)));
vec4 _e254 = ice;
vec4 _e258 = dusk(_e13.d, 0.6, 0.42);
vec4 _e259 = upon(_e254, _e258);
vec4 _e260 = upon(_e253, _e259);
vec3 _e263 = halo(_e13.d, c_11, 0.7);
vec3 _e264 = curtain;
vec4 _e275 = light((_e263 + (((_e264 / vec3(float(n_2))) * folds) * (0.9 + (2.6 * _e12)))));
return (_e260 + _e275);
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
int i_2 = 0;
float n_3 = min(floor(log2(float(max(uvec2(textureSize(_group_1_binding_4_fs, 0).xy).x, uvec2(textureSize(_group_1_binding_4_fs, 0).xy).y)))), 5.0);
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
vec3 light_1 = min((_e30 + vec3(max(((_e10 + 0.56) - _e34), 0.0))), vec3(1.0));
vec3 _e43 = i_3;
vec3 _e48 = i_3;
float _e49 = luma(_e48);
vec3 dark = (_e43 * clamp((max((_e10 - 0.44), 0.05) / max(_e49, 0.05)), 0.0, 1.0));
float m_1 = clamp(max(c_7.x, max(c_7.y, c_7.z)), 0.0, 1.0);
float a_5 = max(clamp(c_7.w, 0.0, 1.0), m_1);
vec3 edge = mix(vec3(0.96), vec3(0.02), up);
return vec4((mix(edge, mix(dark, light_1, up), lisse(0.08, 0.4, (m_1 / max(a_5, 0.001)))) * a_5), a_5);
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
float k_3 = lisse(-0.0015, 0.0025, d_6);
vec4 _e41 = c;
float _e56 = c.w;
c = vec4((_e41.xyz * (k_3 + (((1.0 - k_3) * 0.2) * exp((min(d_6, 0.0) * 45.0))))), (_e56 * k_3));
}
vec4 _e59 = c;
vec2 _e64 = _group_0_binding_0_fs.size;
float _e68 = _group_0_binding_0_fs.time;
float _e71 = hash(((in_.uv * _e64) + vec2(_e68)));
float _e82 = c.w;
_fs2p_location0 = vec4(max((_e59.xyz + vec3(((_e71 - 0.5) / 255.0))), vec3(0.0)), _e82);
return;
}
