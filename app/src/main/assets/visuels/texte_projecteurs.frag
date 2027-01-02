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
uvec2 q_4 = uvec2(ivec2(floor((p * 16.0))));
h = ((q_4.x * 1597334677u) ^ (q_4.y * 3812015801u));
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
float fbm(vec2 q_1) {
vec2 p_2 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i_1 = 0;
p_2 = q_1;
float _e9 = _group_0_binding_0_fs.shape.z;
int n_1 = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i_1;
i_1 = (_e36 + 1);
}
loop_init = false;
int _e17 = i_1;
if ((_e17 < n_1)) {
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
float vignette(vec2 uv_1, float k_1) {
return (1.0 - (k_1 * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
float kick(float k_2) {
float _e4 = _group_1_binding_2_fs.low.y;
float _e11 = _group_1_binding_2_fs.low.z;
float _e20 = _group_1_binding_2_fs.mode.z;
return ((exp((-(_e4) * k_2)) * (0.5 + (0.5 * _e11))) * _e20);
}
float level() {
float _e3 = _group_1_binding_2_fs.low.w;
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
float letter(int i_2, vec2 q_2) {
Glyph g = _group_1_binding_2_fs.glyphs[i_2];
vec2 c_9 = clamp(q_2, -(g.at.zw), g.at.zw);
vec2 e = (vec2(0.5) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
vec2 t_1 = clamp((g.source.xy + ((((c_9 / g.at.zw) * 0.5) + vec2(0.5)) * g.source.zw)), (g.source.xy + e), ((g.source.xy + g.source.zw) - e));
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2(t_1), 0.0);
return (_e45.x + length((q_2 - c_9)));
}
int column(int row, float x) {
vec4 r_4 = _group_1_binding_2_fs.rows[row];
int c_10 = ((row * 64) + min(max(int(((x - r_4.z) * r_4.w)), 0), 63));
uint _e27 = _group_1_binding_2_fs.cols[(c_10 / 16)][((c_10 / 4) % 4)];
return int(((_e27 >> uint(((c_10 % 4) * 8))) & 255u));
}
vec4 pose(int i_3) {
return vec4(0.0, 0.0, 0.0, 1.0);
}
Hit within(vec2 p_3, float far) {
Hit best = Hit(0.0, 0, vec2(0.0));
int first = 0;
int r = 1;
int l = 0;
int t = 0;
bool local = false;
best = Hit(far, 0, vec2(9.0));
float _e10 = _group_1_binding_2_fs.life.w;
int n_2 = int(_e10);
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e39 = r;
r = (_e39 + 1);
}
loop_init_1 = false;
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
if ((_e43 < n_2)) {
} else {
break;
}
{
int _e45 = first;
int _e46 = l;
int row_1 = ((_e45 + _e46) % n_2);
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
vec2 q_5 = ((_e96 * ((p_3 - g_1.xy) - _e93.xy)) / vec2(_e93.w));
float _e115 = best.d;
if (((length(max((abs(q_5) - g_1.zw), vec2(0.0))) * _e93.w) >= _e115)) {
continue;
}
float _e117 = letter(i_5, q_5);
float d_2 = (_e117 * _e93.w);
float _e121 = best.d;
if ((d_2 < _e121)) {
best = Hit(d_2, i_5, q_5);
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
vec3 eye(vec2 p_5) {
return normalize(vec3((-(p_5) * 0.22), 1.0));
}
float gloss(vec3 n, vec3 v_1, vec3 l_1, float rough) {
vec3 h_3 = normalize((l_1 + v_1));
float a_3 = (rough * rough);
float nh = max(dot(n, h_3), 0.0);
float lh = max(dot(l_1, h_3), 0.1);
float q_6 = (((nh * nh) * ((a_3 * a_3) - 1.0)) + 1.0);
return min((((((a_3 * a_3) / (q_6 * q_6)) * max(dot(n, l_1), 0.0)) * 0.25) / ((lh * lh) * (rough + 0.5))), 6.0);
}
vec3 lamp() {
float _e2 = _group_0_binding_0_fs.time;
float _e6 = steps(3.0);
float a_4 = (0.55 * sin(((_e2 * 0.45) + (_e6 * 0.55))));
return normalize(vec3((-0.45 + a_4), -0.75, 0.75));
}
vec3 studio(vec3 r_2) {
vec3 c_3 = vec3(0.0);
float _e4 = _group_0_binding_0_fs.time;
float _e8 = steps(3.0);
float x_1 = (r_2.x + (0.25 * sin(((_e4 * 0.45) + (_e8 * 0.55)))));
vec3 _e16 = two();
vec3 _e22 = one();
c_3 = mix(((_e16 * 0.13) + vec3(0.015)), ((_e22 * 0.07) + vec3(0.1, 0.11, 0.14)), lisse(0.25, -0.5, r_2.y));
vec3 _e36 = c_3;
c_3 = (_e36 + (((vec3(1.35, 1.3095001, 1.2420001) * lisse(-0.22, -0.36, r_2.y)) * lisse(-0.92, -0.72, r_2.y)) * lisse(0.8, 0.55, abs(x_1))));
vec3 _e57 = c_3;
vec3 _e58 = one();
vec3 _e66 = two();
c_3 = (_e57 + ((((_e58 * lisse(0.16, 0.05, abs((x_1 - 0.7)))) + (_e66 * lisse(0.16, 0.05, abs((x_1 + 0.74))))) * 0.95) * lisse(0.75, 0.35, abs(r_2.y))));
vec3 _e84 = c_3;
vec3 _e85 = two();
return (_e84 + ((_e85 * 0.3) * lisse(0.35, 0.85, r_2.y)));
}
vec3 stars(vec2 uv_2) {
vec3 c_4 = vec3(0.0);
int l_2 = 0;
vec4 _e3 = _group_0_binding_0_fs.back;
vec3 _e7 = two();
float _e10 = ratio();
float _e19 = fbm((((uv_2 * vec2(_e10, 1.0)) * 3.0) + vec2(4.0)));
float _e21 = level();
c_4 = ((_e3.xyz * 0.1) + (((_e7 * 0.05) * _e19) * (0.6 + (0.8 * _e21))));
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e95 = l_2;
l_2 = (_e95 + 1);
}
loop_init_4 = false;
int _e31 = l_2;
if ((_e31 < 3)) {
} else {
break;
}
{
int _e34 = l_2;
float n_3 = (14.0 + (16.0 * float(_e34)));
float _e43 = ratio();
int _e48 = l_2;
vec2 q_7 = ((((uv_2 - vec2(0.5)) * vec2(_e43, 1.0)) * n_3) + vec2((float(_e48) * 7.3)));
vec2 id = floor(q_7);
float _e55 = hash(id);
if ((_e55 > 0.55)) {
float _e61 = hash((id + vec2(3.0)));
float _e65 = hash((id + vec2(9.0)));
vec2 o_1 = ((vec2(_e61, _e65) - vec2(0.5)) * 0.7);
float d_3 = (length(((fract(q_7) - vec2(0.5)) - o_1)) / n_3);
vec3 _e79 = c_4;
c_4 = (_e79 + ((vec3(0.8, 0.9, 1.0) * lisse(0.0022, 0.0, d_3)) * (0.3 + (0.7 * _e55))));
}
}
}
vec3 _e97 = c_4;
return _e97;
}
vec3 decor(vec2 uv_3) {
vec3 _e1 = stars(uv_3);
vec3 _e2 = two();
return mix(_e1, (mix(_e2, vec3(0.9, 0.45, 0.2), 0.5) * 0.25), (lisse(0.45, 1.0, uv_3.y) * 0.8));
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
vec4 dusk(float d_1, float r_3, float k_4) {
return vec4(0.0, 0.0, 0.0, (k_4 * exp((-(max(d_1, 0.0)) / r_3))));
}
float ground() {
return 0.8;
}
vec2 place(vec2 uv_4) {
vec4 _e3 = _group_1_binding_2_fs.place;
float _e6 = ratio();
float _e13 = _group_1_binding_2_fs.place.z;
return (((uv_4 - _e3.xy) * vec2(_e6, 1.0)) / vec2(_e13));
}
float beams(vec2 q_3) {
float l_3 = 0.0;
int j = 0;
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e65 = j;
j = (_e65 + 1);
}
loop_init_5 = false;
int _e5 = j;
if ((_e5 < 5)) {
} else {
break;
}
{
int _e8 = j;
float x_2 = ((float(_e8) - 2.0) * 0.36);
float _e15 = steps(2.5);
float _e20 = _group_0_binding_0_fs.time;
int _e24 = j;
float a_5 = (0.55 * sin((((_e15 * 1.1) + (_e20 * 0.35)) + (float(_e24) * 2.1))));
vec2 d_4 = (q_3 - vec2(x_2, 0.62));
vec2 dir = vec2(sin(a_5), -(cos(a_5)));
float along = dot(d_4, dir);
float off = abs(dot(d_4, vec2(-(dir.y), dir.x)));
if ((along > 0.0)) {
float wide = (0.012 + (0.085 * along));
float _e52 = l_3;
l_3 = (_e52 + (exp(((-(off) * off) / (wide * wide))) * exp((-(along) * 0.9))));
}
}
}
float _e67 = l_3;
return _e67;
}
vec4 effect(vec2 p_6, vec2 uv_5) {
vec4 o = vec4(0.0);
bool local_2 = false;
float s = 0.0;
bool got = false;
Hit side = Hit(0.0, 0, vec2(0.0));
int j_1 = 0;
bool local_3 = false;
float _e3 = kick(3.0);
float _e7 = ratio();
vec2 q_8 = ((uv_5 - vec2(0.5)) * vec2(_e7, 1.0));
float _e11 = beams(q_8);
Hit _e12 = word(p_6);
float front = _e12.d;
vec2 v_2 = normalize(vec2((p_6.x * 0.1), 1.0));
vec3 _e25 = one();
vec3 gold = mix(vec3(1.0, 0.78, 0.34), _e25, 0.12);
float _e32 = _group_0_binding_0_fs.time;
float _e38 = fbm(((q_8 * 3.2) + vec2((_e32 * 0.05), 0.0)));
float smoke = (0.55 + (0.9 * _e38));
vec4 _e45 = dusk(front, 0.4, 0.4);
vec3 _e50 = one();
vec4 _e60 = light((((mix(vec3(1.0, 0.95, 0.85), _e50, 0.25) * _e11) * smoke) * (0.16 + (0.42 * _e3))));
o = (_e45 + _e60);
float _e68 = _group_1_binding_2_fs.size.z;
if ((abs(p_6.x) < ((_e68 * 0.5) + 0.2))) {
float _e81 = _group_1_binding_2_fs.size.w;
local_2 = (abs(p_6.y) < (((_e81 * 0.5) + 0.34) + 0.2));
} else {
local_2 = false;
}
bool _e89 = local_2;
if (_e89) {
side = _e12;
bool loop_init_6 = true;
while(true) {
if (!loop_init_6) {
int _e122 = j_1;
j_1 = (_e122 + 1);
}
loop_init_6 = false;
int _e97 = j_1;
if ((_e97 < 12)) {
float _e102 = s;
local_3 = (_e102 < 0.34);
} else {
local_3 = false;
}
bool _e105 = local_3;
if (_e105) {
} else {
break;
}
{
float _e106 = s;
Hit _e109 = word((p_6 - (v_2 * _e106)));
side = _e109;
float _e111 = side.d;
float _e112 = px();
if ((_e111 < _e112)) {
got = true;
break;
}
float _e115 = s;
float _e117 = side.d;
s = (_e115 + max(_e117, 0.006));
}
}
vec3 _e124 = eye(p_6);
float lit = (min(_e11, 1.3) * (0.6 + (0.6 * _e3)));
bool _e132 = got;
if (_e132) {
Hit _e133 = side;
vec2 _e134 = slope(_e133);
float _e135 = s;
float ribs = (0.8 + (0.2 * lisse(0.35, 0.5, abs((fract(((_e135 / 0.34) * 6.0)) - 0.5)))));
float _e155 = s;
vec4 _e173 = paint(((((gold * vec3(0.8, 0.55, 0.38)) * mix(0.34, 0.05, (_e155 / 0.34))) * ribs) * ((0.6 + (0.8 * lit)) + (0.5 * abs(_e134.x)))), 1.0);
vec4 _e174 = o;
vec4 _e175 = upon(_e173, _e174);
o = _e175;
}
float _e176 = px();
if ((front < _e176)) {
vec3 _e179 = bevel(_e12, 0.055);
float _e184 = _group_1_binding_2_fs.size.w;
float y = clamp(((p_6.y / max(_e184, 0.5)) + 0.5), 0.0, 1.0);
vec3 r_6 = reflect(-(_e124), _e179);
vec3 _e195 = studio(r_6);
vec3 env = ((_e195 * 0.75) + ((vec3(1.0, 0.93, 0.8) * lit) * (0.3 + (0.9 * lisse(0.2, -0.7, _e179.y)))));
vec3 _e224 = lamp();
float _e226 = gloss(_e179, _e124, _e224, 0.18);
float _e231 = ink(front);
vec4 _e232 = paint(((gold * (vec3((0.22 + (0.34 * y))) + env)) + ((vec3(1.0, 0.95, 0.85) * _e226) * 0.9)), _e231);
vec4 _e233 = o;
vec4 _e234 = upon(_e232, _e233);
o = _e234;
}
}
vec4 _e235 = o;
return _e235;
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
float d_5 = (_e16 - _e7);
float _e19 = q.x;
float _e21 = q.x;
float _e25 = q.y;
float _e30 = _group_0_binding_0_fs.time;
float _e33 = noise(vec2((_e21 * 9.0), ((_e25 * 70.0) - _e30)));
q = vec2((_e19 + (((_e33 - 0.5) * 0.1) * d_5)), (_e7 - (d_5 * 1.15)));
k = (0.42 * exp((-(d_5) * 6.5)));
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
