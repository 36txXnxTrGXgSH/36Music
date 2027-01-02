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
vec2 i_4 = floor(p_1);
vec2 f = fract(p_1);
vec2 s = ((f * f) * (vec2(3.0) - (2.0 * f)));
float _e10 = hash(i_4);
float _e15 = hash((i_4 + vec2(1.0, 0.0)));
float _e22 = hash((i_4 + vec2(0.0, 1.0)));
float _e27 = hash((i_4 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s.x), mix(_e22, _e27, s.x), s.y);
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
float hit() {
float _e3 = _group_1_binding_2_fs.low.x;
return _e3;
}
int count() {
float _e3 = _group_1_binding_2_fs.size.x;
return int(_e3);
}
float dice(float k_3) {
float _e1 = hit();
float _e5 = hash(vec2((_e1 + 0.5), k_3));
return _e5;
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
vec2 c_10 = clamp(q_2, -(g.at.zw), g.at.zw);
vec2 e = (vec2(0.5) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
vec2 t_1 = clamp((g.source.xy + ((((c_10 / g.at.zw) * 0.5) + vec2(0.5)) * g.source.zw)), (g.source.xy + e), ((g.source.xy + g.source.zw) - e));
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2(t_1), 0.0);
return (_e45.x + length((q_2 - c_10)));
}
int column(int row, float x) {
vec4 r_4 = _group_1_binding_2_fs.rows[row];
int c_11 = ((row * 64) + min(max(int(((x - r_4.z) * r_4.w)), 0), 63));
uint _e27 = _group_1_binding_2_fs.cols[(c_11 / 16)][((c_11 / 4) % 4)];
return int(((_e27 >> uint(((c_11 % 4) * 8))) & 255u));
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
vec2 q_4 = ((_e96 * ((p_3 - g_1.xy) - _e93.xy)) / vec2(_e93.w));
float _e115 = best.d;
if (((length(max((abs(q_4) - g_1.zw), vec2(0.0))) * _e93.w) >= _e115)) {
continue;
}
float _e117 = letter(i_5, q_4);
float d_5 = (_e117 * _e93.w);
float _e121 = best.d;
if ((d_5 < _e121)) {
best = Hit(d_5, i_5, q_4);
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
float gloss(vec3 n, vec3 v_1, vec3 l_1, float rough) {
vec3 h_3 = normalize((l_1 + v_1));
float a_3 = (rough * rough);
float nh = max(dot(n, h_3), 0.0);
float lh = max(dot(l_1, h_3), 0.1);
float q_5 = (((nh * nh) * ((a_3 * a_3) - 1.0)) + 1.0);
return min((((((a_3 * a_3) / (q_5 * q_5)) * max(dot(n, l_1), 0.0)) * 0.25) / ((lh * lh) * (rough + 0.5))), 6.0);
}
float ground() {
return 0.8;
}
float pool(vec2 uv_2) {
vec2 q_6 = ((uv_2 - vec2(0.5, 0.48)) * vec2(1.0, 1.25));
return exp((-(dot(q_6, q_6)) * 5.0));
}
float motes(vec2 uv_3) {
float c_3 = 0.0;
int l_2 = 0;
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e97 = l_2;
l_2 = (_e97 + 1);
}
loop_init_4 = false;
int _e5 = l_2;
if ((_e5 < 2)) {
} else {
break;
}
{
int _e8 = l_2;
float n_3 = (9.0 + (8.0 * float(_e8)));
float _e14 = ratio();
float _e21 = _group_0_binding_0_fs.time;
int _e24 = l_2;
float _e32 = _group_0_binding_0_fs.time;
int _e33 = l_2;
vec2 q_7 = (((uv_3 * vec2(_e14, 1.0)) * n_3) + vec2((sin(((_e21 * 0.11) + float(_e24))) * 0.7), (_e32 * (0.1 + (0.06 * float(_e33))))));
vec2 id = floor(q_7);
int _e43 = l_2;
float _e49 = hash((id + vec2((31.0 * float(_e43)))));
if ((_e49 > 0.7)) {
float _e55 = hash((id + vec2(3.0)));
float _e59 = hash((id + vec2(9.0)));
vec2 o = ((vec2(_e55, _e59) - vec2(0.5)) * 0.6);
float d_6 = (length(((fract(q_7) - vec2(0.5)) - o)) / n_3);
float _e73 = c_3;
float _e82 = _group_0_binding_0_fs.time;
c_3 = (_e73 + ((lisse(0.0034, 0.0, d_6) * (_e49 - 0.68)) * (1.2 + (0.8 * sin(((_e82 * (0.5 + _e49)) + (_e49 * 40.0)))))));
}
}
}
float _e99 = c_3;
return _e99;
}
vec3 room(vec2 uv_4) {
float _e2 = kick(3.0);
float _e3 = ground();
vec4 _e6 = _group_0_binding_0_fs.back;
vec3 c_12 = ((_e6.xyz * 0.5) + vec3(0.012));
if ((uv_4.y > _e3)) {
float d_7 = ((uv_4.y - _e3) / max((1.0 - _e3), 0.01));
float _e35 = noise(vec2((((uv_4.x - 0.5) * 9.0) / (0.25 + d_7)), (3.0 / (0.08 + d_7))));
float worn = (0.75 + (0.5 * _e35));
vec3 _e46 = two();
vec3 _e47 = one();
float _e64 = pool(vec2(uv_4.x, 0.48));
return (((c_12 * (0.55 - (0.3 * d_7))) * worn) + (((((mix(_e46, _e47, uv_4.x) * 0.055) * exp((-(d_7) * 3.6))) * (0.5 + _e2)) * worn) * (0.4 + (0.6 * _e64))));
}
float _e71 = ratio();
float _e79 = _group_0_binding_0_fs.time;
float _e85 = fbm((((uv_4 * vec2(_e71, 1.0)) * 2.2) + vec2((_e79 * 0.03), 0.0)));
float foot = exp((-((_e3 - uv_4.y)) * 7.0));
vec3 _e109 = two();
vec3 _e110 = one();
float _e113 = pool(uv_4);
float _e118 = level();
float _e131 = pool(uv_4);
vec3 _e140 = one();
float _e143 = motes(uv_4);
float _e145 = pool(uv_4);
return ((((c_12 * (0.8 + (0.5 * uv_4.y))) * (1.0 - (0.35 * exp((-((_e3 - uv_4.y)) * 40.0))))) + (mix(_e109, _e110, uv_4.x) * (((_e113 * ((0.045 + (0.09 * _e2)) + (0.05 * _e118))) * (0.5 + _e85)) + (((0.035 * foot) * (0.6 + _e2)) * (0.5 + _e131))))) + (((mix(vec3(1.0), _e140, 0.5) * _e143) * _e145) * (0.5 + _e2)));
}
vec3 wall(vec2 uv_5) {
vec2 side = vec2(0.0);
float _e1 = ground();
if ((uv_5.y > _e1)) {
vec3 _e4 = room(uv_5);
return _e4;
}
float _e5 = ratio();
vec2 p_6 = ((uv_5 * vec2(_e5, 1.0)) * 11.0);
float row_2 = floor((p_6.y * 2.0));
vec2 q_8 = vec2((p_6.x + (0.5 * (row_2 - 2.0 * trunc(row_2 / 2.0)))), (p_6.y * 2.0));
vec2 id_1 = floor(q_8);
vec2 s_1 = (fract(q_8) - vec2(0.5));
float _e34 = fbm((p_6 * vec2(5.0, 7.0)));
float _e38 = _group_0_binding_0_fs.size.y;
float e_2 = max((17.6 / _e38), 0.02);
vec2 f_1 = ((vec2(0.5, 0.5) - abs(s_1)) - vec2((0.014 * (_e34 - 0.5))));
float gap = min(f_1.x, (f_1.y * 0.5));
float brick = lisse(0.022, (0.022 + e_2), gap);
float soft = (exp((-(max((gap - 0.022), 0.0)) / 0.035)) * brick);
if ((f_1.x < (f_1.y * 0.5))) {
side.x = sign(s_1.x);
} else {
side.y = sign(s_1.y);
}
vec2 _e86 = side;
float _e93 = hash((id_1 + vec2(5.0)));
vec3 n_4 = normalize(vec3((((_e86 * soft) * 0.9) + ((vec2(_e34, _e93) - vec2(0.5)) * 0.3)), 1.0));
float _e108 = ratio();
vec2 from = ((vec2(0.5, 0.48) - uv_5) * vec2(_e108, 1.0));
vec3 l_3 = normalize(vec3(from, 0.3));
float _e115 = pool(uv_5);
float _e116 = hash(id_1);
float tone = ((0.6 + (0.4 * _e116)) + (0.45 * (_e34 - 0.5)));
vec4 _e136 = _group_0_binding_0_fs.back;
vec3 base = (mix(vec3(0.028, 0.026, 0.03), (mix(vec3(0.16, 0.075, 0.06), _e136.xyz, 0.25) * tone), brick) * mix(0.45, 1.0, lisse(0.0, 0.05, gap)));
float shade = (max(dot(n_4, l_3), 0.0) * 1.5);
vec3 _e154 = two();
vec3 _e155 = one();
vec3 col = mix(_e154, _e155, uv_5.x);
float _e159 = kick(3.0);
float _e164 = level();
float power_2 = ((1.2 + (7.0 * _e159)) + (2.0 * _e164));
float _e175 = hash((id_1 + vec2(2.0)));
float _e180 = gloss(n_4, vec3(0.0, 0.0, 1.0), l_3, (0.42 + (0.3 * _e175)));
float wet = (_e180 * brick);
return ((((base * (0.35 + ((1.5 * _e115) * shade))) + ((((base * col) * _e115) * power_2) * shade)) + ((((col * wet) * _e115) * 0.012) * power_2)) * (1.0 - (0.55 * exp((-((_e1 - uv_5.y)) * 26.0)))));
}
vec3 decor(vec2 uv_6) {
vec3 _e1 = wall(uv_6);
return _e1;
}
float ink(float d) {
float _e1 = px();
return clamp((0.5 - (d / _e1)), 0.0, 1.0);
}
vec4 paint(vec3 c_4, float a_2) {
return vec4((c_4 * a_2), a_2);
}
vec4 light(vec3 c_5) {
return vec4(c_5, 0.0);
}
vec4 upon(vec4 top, vec4 under) {
return (top + (under * (1.0 - top.w)));
}
vec4 dusk(float d_1, float r_1, float k_4) {
return vec4(0.0, 0.0, 0.0, (k_4 * exp((-(max(d_1, 0.0)) / r_1))));
}
vec4 tube(float d_2, float r_2, vec3 c_6, float power) {
float a_4 = abs(d_2);
float core = lisse(r_2, (r_2 * 0.2), a_4);
float glass = lisse((r_2 * 1.7), (r_2 * 0.8), a_4);
float glow = (0.55 * exp((-(a_4) / (r_2 * 2.6))));
return vec4((((c_6 * ((glass * 0.9) + glow)) + ((vec3(0.85) * core) * min(power, 1.0))) * power), (glass * min((power * 1.4), 1.0)));
}
vec3 halo(float d_3, vec3 c_7, float power_1) {
float a_5 = abs(d_3);
return ((c_7 * ((0.2 * exp((-(a_5) / 0.16))) + (0.08 * exp((-(a_5) / 0.5))))) * power_1);
}
vec4 dead(float d_4, float r_3) {
float a_6 = abs(d_4);
float _e18 = ink((a_6 - (r_3 * 1.2)));
vec4 _e21 = paint((vec3(0.16, 0.16, 0.2) + vec3((0.18 * lisse((r_3 * 0.7), 0.0, a_6)))), (0.75 * _e18));
return _e21;
}
vec2 place(vec2 uv_7) {
vec4 _e3 = _group_1_binding_2_fs.place;
float _e6 = ratio();
float _e13 = _group_1_binding_2_fs.place.z;
return (((uv_7 - _e3.xy) * vec2(_e6, 1.0)) / vec2(_e13));
}
vec4 effect(vec2 p_5, vec2 uv_8) {
float _e3 = kick(5.0);
Hit _e4 = word(p_5);
float id_2 = float(_e4.i);
float _e7 = dice(id_2);
float weak = step(0.74, _e7);
float _e12 = _group_0_binding_0_fs.time;
float _e19 = hash(vec2(floor((_e12 * 19.0)), (id_2 * 3.0)));
float buzz = step(0.45, _e19);
float on = mix(1.0, (0.12 + (0.6 * buzz)), (weak * (1.0 - (0.7 * _e3))));
float _e37 = dice((id_2 + 40.0));
float part = (1.0 - (weak * lisse(0.1, 0.35, abs((_e4.q.y - ((_e37 - 0.5) * 0.7))))));
vec3 _e50 = one();
vec3 _e51 = two();
float _e59 = hit();
vec3 c_13 = mix(_e50, _e51, (0.5 + (0.5 * sin((((p_5.x * 0.8) + (p_5.y * 1.3)) + (_e59 * 1.9))))));
vec2 s_2 = ((0.03 + (0.13 * _e3)) * vec2(1.0, 0.25));
Hit _e78 = word((p_5 + s_2));
float a_7 = abs(_e78.d);
Hit _e82 = word((p_5 - s_2));
float b = abs(_e82.d);
vec3 _e86 = hue(0.74);
vec3 _e88 = hue(0.6);
vec3 ghost = (((_e86 * (exp((-(a_7) / 0.012)) + (0.18 * exp((-(a_7) / 0.09))))) + (_e88 * (exp((-(b) / 0.012)) + (0.18 * exp((-(b) / 0.09)))))) * (0.12 + (0.95 * _e3)));
float power_3 = (0.62 + (1.1 * _e3));
float mid = max((_e4.d + 0.028), 0.0);
vec4 _e133 = tube(mid, 0.02, c_13, ((power_3 * on) * mix(1.0, part, weak)));
vec3 _e136 = halo(mid, c_13, (power_3 * 0.85));
vec4 _e137 = light(_e136);
vec4 lit = (_e133 + _e137);
vec3 _e143 = two();
vec4 _e148 = tube((_e4.d - 0.1), 0.0085, _e143, (0.5 + (0.7 * _e3)));
Hit _e154 = within((p_5 - vec2(0.045, 0.065)), 0.1);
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
vec4 shown(vec2 uv_9) {
vec4 c_8 = vec4(0.0);
if (PAINTED) {
vec4 _e4 = effect(vec2(0.0), uv_9);
return _e4;
}
float t_2 = _group_1_binding_2_fs.life.x;
float _e20 = _group_1_binding_2_fs.place.w;
float pop = ((1.0 + (0.16 * exp((-(t_2) * 10.0)))) + (0.06 * (1.0 - _e20)));
vec2 _e26 = place(uv_9);
vec4 _e29 = effect((_e26 / vec2(pop)), uv_9);
float _e33 = _group_1_binding_2_fs.place.w;
float _e38 = _group_1_binding_2_fs.place.w;
c_8 = ((_e29 * _e33) * _e38);
vec4 _e41 = c_8;
float _e53 = c_8.w;
c_8 = vec4((_e41.xyz * (1.0 + (0.9 * exp((-(t_2) * 7.0))))), min(_e53, 1.0));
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
vec3 shoulder(vec3 c_9) {
vec3 m_1 = max((c_9 - vec3(0.82)), vec3(0.0));
return (min(c_9, vec3(0.82)) + (0.18 * (vec3(1.0) - exp((-(m_1) / vec3(0.18))))));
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
float d_8 = (_e16 - _e7);
float _e19 = q.x;
float _e21 = q.x;
float _e25 = q.y;
float _e30 = _group_0_binding_0_fs.time;
float _e33 = noise(vec2((_e21 * 9.0), ((_e25 * 70.0) - _e30)));
q = vec2((_e19 + (((_e33 - 0.5) * 0.1) * d_8)), (_e7 - (d_8 * 1.15)));
k = (0.42 * exp((-(d_8) * 6.5)));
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
