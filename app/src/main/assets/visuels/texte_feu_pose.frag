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
vec2 i_5 = floor(p_1);
vec2 f = fract(p_1);
vec2 s = ((f * f) * (vec2(3.0) - (2.0 * f)));
float _e10 = hash(i_5);
float _e15 = hash((i_5 + vec2(1.0, 0.0)));
float _e22 = hash((i_5 + vec2(0.0, 1.0)));
float _e27 = hash((i_5 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s.x), mix(_e22, _e27, s.x), s.y);
}
float fbm(vec2 q) {
vec2 p_2 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i = 0;
p_2 = q;
float _e9 = _group_0_binding_0_fs.shape.z;
int n_1 = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i;
i = (_e36 + 1);
}
loop_init = false;
int _e17 = i;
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
mat2x2 rot(float a_1) {
return mat2x2(vec2(cos(a_1), sin(a_1)), vec2(-(sin(a_1)), cos(a_1)));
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
float level() {
float _e3 = _group_1_binding_2_fs.low.w;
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
float letter(int i_1, vec2 q_1) {
Glyph g = _group_1_binding_2_fs.glyphs[i_1];
vec2 c_7 = clamp(q_1, -(g.at.zw), g.at.zw);
vec2 e = (vec2(0.5) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
vec2 t_1 = clamp((g.source.xy + ((((c_7 / g.at.zw) * 0.5) + vec2(0.5)) * g.source.zw)), (g.source.xy + e), ((g.source.xy + g.source.zw) - e));
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2(t_1), 0.0);
return (_e45.x + length((q_1 - c_7)));
}
int column(int row, float x) {
vec4 r_2 = _group_1_binding_2_fs.rows[row];
int c_8 = ((row * 64) + min(max(int(((x - r_2.z) * r_2.w)), 0), 63));
uint _e27 = _group_1_binding_2_fs.cols[(c_8 / 16)][((c_8 / 4) % 4)];
return int(((_e27 >> uint(((c_8 % 4) * 8))) & 255u));
}
vec4 pose(int i_2) {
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
vec4 r_3 = _group_1_binding_2_fs.rows[row_1];
float _e62 = best.d;
if ((((abs((p_3.y - r_3.x)) - r_3.y) - 0.2) >= _e62)) {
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
vec2 q_3 = ((_e96 * ((p_3 - g_1.xy) - _e93.xy)) / vec2(_e93.w));
float _e115 = best.d;
if (((length(max((abs(q_3) - g_1.zw), vec2(0.0))) * _e93.w) >= _e115)) {
continue;
}
float _e117 = letter(i_6, q_3);
float d_1 = (_e117 * _e93.w);
float _e121 = best.d;
if ((d_1 < _e121)) {
best = Hit(d_1, i_6, q_3);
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
float q_4 = (((nh * nh) * ((a_3 * a_3) - 1.0)) + 1.0);
return min((((((a_3 * a_3) / (q_4 * q_4)) * max(dot(n, l_1), 0.0)) * 0.25) / ((lh * lh) * (rough + 0.5))), 6.0);
}
float ink(float d) {
float _e1 = px();
return clamp((0.5 - (d / _e1)), 0.0, 1.0);
}
vec4 paint(vec3 c_3, float a_2) {
return vec4((c_3 * a_2), a_2);
}
vec4 light(vec3 c_4) {
return vec4(c_4, 0.0);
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
bool inverted() {
float _e3 = _group_1_binding_2_fs.mode.y;
return (_e3 > 1.5);
}
vec4 effect(vec2 p_6, vec2 uv_1) {
float heat = 0.0;
bool local_2 = false;
bool local_3 = false;
bool local_4 = false;
int j = 1;
vec4 coal = vec4(0.0);
float spark = 0.0;
int l_2 = 0;
float _e3 = kick(2.6);
float _e8 = level();
float rise = ((0.3 + (0.75 * _e3)) + (0.35 * _e8));
float _e14 = _group_0_binding_0_fs.time;
float t_3 = (_e14 * 1.9);
Hit _e17 = word(p_6);
float _e21 = px();
if ((_e17.d > -(_e21))) {
float _e31 = _group_1_binding_2_fs.size.z;
local_2 = (abs(p_6.x) < ((_e31 * 0.5) + 0.7));
} else {
local_2 = false;
}
bool _e38 = local_2;
if (_e38) {
float _e45 = _group_1_binding_2_fs.size.w;
local_3 = (p_6.y < ((_e45 * 0.5) + 0.3));
} else {
local_3 = false;
}
bool _e52 = local_3;
if (_e52) {
float _e59 = _group_1_binding_2_fs.size.w;
local_4 = (p_6.y > ((-(_e59) * 0.5) - 1.5));
} else {
local_4 = false;
}
bool _e67 = local_4;
if (_e67) {
float _e78 = fbm(vec2((p_6.x * 3.2), ((p_6.y * 2.0) + (t_3 * 1.6))));
float _e91 = fbm(vec2(((p_6.x * 7.5) + 9.0), ((p_6.y * 4.2) + (t_3 * 2.6))));
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e148 = j;
j = (_e148 + 1);
}
loop_init_4 = false;
int _e94 = j;
if ((_e94 < 8)) {
} else {
break;
}
{
int _e97 = j;
float s_1 = ((float(_e97) + (0.9 * (_e91 - 0.5))) / 7.0);
float _e106 = heat;
if ((_e106 >= (1.0 - (s_1 * 0.85)))) {
break;
}
vec2 q_5 = (p_6 + vec2(((((_e78 - 0.5) * 0.75) * s_1) + ((_e91 - 0.5) * 0.2)), (s_1 * rise)));
float _e125 = heat;
Hit _e138 = within(q_5, (0.17 + (0.04 * s_1)));
heat = max(_e125, ((1.0 - (s_1 * 0.85)) * lisse((0.17 + (0.1 * s_1)), -0.09, (_e138.d + (0.06 * s_1)))));
}
}
float _e150 = heat;
heat = (_e150 * (0.45 + (1.1 * _e91)));
}
float _e156 = heat;
heat = max(_e156, (exp((-(max(_e17.d, 0.0)) / 0.06)) * 0.75));
float _e167 = heat;
float hot = clamp((_e167 * (1.0 + (0.5 * _e3))), 0.0, 1.4);
vec3 _e180 = one();
vec3 tone = mix(vec3(1.0, 0.3, 0.03), _e180, 0.1);
vec3 flame = (((tone * lisse(0.1, 0.55, hot)) + ((vec3(1.0, 0.75, 0.25) * lisse(0.45, 0.95, hot)) * 0.8)) + (vec3(0.5) * lisse(0.95, 1.35, hot)));
float _e209 = px();
if ((_e17.d < _e209)) {
float _e218 = fbm(((p_6 * 5.0) + vec2(0.0, (t_3 * 0.05))));
float _e228 = fbm((((p_6 * 6.5) + vec2((_e218 * 1.4))) + vec2(11.0)));
float vein = abs((_e228 - 0.48));
float crack = exp((-(vein) / (0.022 + (0.03 * _e3))));
vec3 _e240 = bevel(_e17, 0.07);
float _e245 = noise((p_6 * 14.0));
vec3 n_3 = normalize((_e240 + (vec3((_e218 - 0.5), (_e245 - 0.5), 0.0) * 0.9)));
vec3 _e277 = eye(p_6);
float _e283 = gloss(n_3, _e277, vec3(0.0, -0.8, 0.6), 0.4);
vec3 crust = ((vec3(0.06, 0.02, 0.014) + (((vec3(1.0, 0.42, 0.1) * max(-(n_3.y), 0.0)) * 0.3) * (0.5 + _e3))) + ((vec3(1.0, 0.7, 0.4) * _e283) * 0.12));
vec3 lava = (mix(vec3(1.0, 0.26, 0.03), vec3(1.0, 0.86, 0.45), crack) * (0.9 + (0.8 * _e3)));
float _e323 = ink(_e17.d);
coal = (vec4(mix(crust, lava, clamp(((crack + ((0.55 * _e3) * lisse(0.35, 0.6, _e218))) + (exp((_e17.d / 0.016)) * 0.75)), 0.0, 1.0)), 1.0) * _e323);
}
bool _e325 = inverted();
if (_e325) {
float _e329 = ink(_e17.d);
vec4 _e330 = paint(vec3(1.0), _e329);
vec4 _e339 = upon(_e330, vec4(vec3(0.0), (0.75 * lisse(0.2, 0.8, hot))));
return _e339;
}
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e403 = l_2;
l_2 = (_e403 + 1);
}
loop_init_5 = false;
int _e344 = l_2;
if ((_e344 < 2)) {
} else {
break;
}
{
int _e347 = l_2;
float z = (1.0 + (0.8 * float(_e347)));
int _e361 = l_2;
vec2 q_6 = vec2(((p_6.x * 5.0) * z), (((p_6.y * 3.0) * z) + (t_3 * (1.5 + float(_e361)))));
vec2 id = floor(q_6);
float _e369 = spark;
int _e390 = l_2;
float _e396 = hash((id + vec2((17.0 * float(_e390)))));
spark = (_e369 + ((lisse(0.1, 0.0, length((((fract(q_6) - vec2(0.5)) - (0.35 * vec2(sin((t_3 + id.x)), 0.0))) * vec2(1.0, 0.7)))) * step(0.9, _e396)) / z));
}
}
vec4 _e405 = coal;
vec4 _e412 = upon(_e405, vec4(flame, (lisse(0.2, 0.8, hot) * 0.75)));
float _e430 = spark;
float _e443 = coal.w;
vec4 _e448 = light(((tone * ((exp((-(max(_e17.d, 0.0)) / 0.5)) * 0.16) * (0.4 + _e3))) + ((((vec3(1.0, 0.62, 0.22) * _e430) * exp((-(max(_e17.d, 0.0)) / 0.7))) * 1.1) * (1.0 - _e443))));
return (_e412 + _e448);
}
vec4 shown(vec2 uv_2) {
vec4 c_5 = vec4(0.0);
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
c_5 = ((_e29 * _e33) * _e38);
vec4 _e41 = c_5;
float _e53 = c_5.w;
c_5 = vec4((_e41.xyz * (1.0 + (0.9 * exp((-(t_4) * 7.0))))), min(_e53, 1.0));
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
int i_3 = 0;
float n_4 = min(floor(log2(float(max(uvec2(textureSize(_group_1_binding_4_fs, 0).xy).x, uvec2(textureSize(_group_1_binding_4_fs, 0).xy).y)))), 5.0);
bool loop_init_6 = true;
while(true) {
if (!loop_init_6) {
int _e53 = i_3;
i_3 = (_e53 + 1);
}
loop_init_6 = false;
int _e17 = i_3;
if ((_e17 < 9)) {
} else {
break;
}
{
int _e20 = i_3;
int _e26 = i_3;
vec2 e_2 = (vec2((float((_e20 % 3)) - 1.0), (float((_e26 / 3)) - 1.0)) * 0.07);
float _e35 = y;
float _e38 = ratio();
vec4 _e45 = textureLod(_group_1_binding_4_fs, vec2((uv_3 + (e_2 * vec2((1.0 / _e38), 1.0)))), n_4);
float _e50 = luma(min(_e45.xyz, vec3(1.0)));
y = (_e35 + _e50);
}
}
float _e55 = y;
return (_e55 / 9.0);
}
vec4 inverse_(vec2 uv_4, vec4 c_6) {
vec3 i_4 = vec3(0.0);
vec4 _e5 = textureLod(_group_1_binding_4_fs, vec2(uv_4), 0.0);
vec3 s_2 = min(_e5.xyz, vec3(1.0));
float _e10 = luma(s_2);
i_4 = (vec3(1.0) - s_2);
vec3 _e15 = i_4;
float _e16 = luma(_e15);
vec3 _e18 = i_4;
i_4 = max(mix(vec3(_e16), _e18, 1.9), vec3(0.0));
float _e24 = nearby(uv_4);
float up = lisse(0.52, 0.42, mix(_e10, _e24, 0.88));
vec3 _e30 = i_4;
vec3 _e33 = i_4;
float _e34 = luma(_e33);
vec3 light_1 = min((_e30 + vec3(max(((_e10 + 0.56) - _e34), 0.0))), vec3(1.0));
vec3 _e43 = i_4;
vec3 _e48 = i_4;
float _e49 = luma(_e48);
vec3 dark = (_e43 * clamp((max((_e10 - 0.44), 0.05) / max(_e49, 0.05)), 0.0, 1.0));
float m_1 = clamp(max(c_6.x, max(c_6.y, c_6.z)), 0.0, 1.0);
float a_4 = max(clamp(c_6.w, 0.0, 1.0), m_1);
vec3 edge = mix(vec3(0.96), vec3(0.02), up);
return vec4((mix(edge, mix(dark, light_1, up), lisse(0.08, 0.4, (m_1 / max(a_4, 0.001)))) * a_4), a_4);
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
float d_2 = _e36.x;
float k_1 = lisse(-0.0015, 0.0025, d_2);
vec4 _e41 = c;
float _e56 = c.w;
c = vec4((_e41.xyz * (k_1 + (((1.0 - k_1) * 0.2) * exp((min(d_2, 0.0) * 45.0))))), (_e56 * k_1));
}
vec4 _e59 = c;
vec2 _e64 = _group_0_binding_0_fs.size;
float _e68 = _group_0_binding_0_fs.time;
float _e71 = hash(((in_.uv * _e64) + vec2(_e68)));
float _e82 = c.w;
_fs2p_location0 = vec4(max((_e59.xyz + vec3(((_e71 - 0.5) / 255.0))), vec3(0.0)), _e82);
return;
}
