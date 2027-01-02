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
vec2 i_6 = floor(p_1);
vec2 f = fract(p_1);
vec2 s = ((f * f) * (vec2(3.0) - (2.0 * f)));
float _e10 = hash(i_6);
float _e15 = hash((i_6 + vec2(1.0, 0.0)));
float _e22 = hash((i_6 + vec2(0.0, 1.0)));
float _e27 = hash((i_6 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s.x), mix(_e22, _e27, s.x), s.y);
}
float fbm(vec2 q) {
vec2 p_2 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i = 0;
p_2 = q;
float _e9 = _group_0_binding_0_fs.shape.z;
int n = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i;
i = (_e36 + 1);
}
loop_init = false;
int _e17 = i;
if ((_e17 < n)) {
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
float hit() {
float _e3 = _group_1_binding_2_fs.low.x;
return _e3;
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
vec3 two() {
vec4 _e2 = _group_0_binding_0_fs.second;
vec3 _e4 = lively(_e2.xyz);
return _e4;
}
vec3 bright(float k_2) {
vec3 _e4 = hue(fract((k_2 * 0.381966)));
return mix(_e4, vec3(1.0), ((0.3 * _e4.z) * (1.0 - _e4.y)));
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
vec4 r_4 = _group_1_binding_2_fs.rows[row];
int c_8 = ((row * 64) + min(max(int(((x - r_4.z) * r_4.w)), 0), 63));
uint _e27 = _group_1_binding_2_fs.cols[(c_8 / 16)][((c_8 / 4) % 4)];
return int(((_e27 >> uint(((c_8 % 4) * 8))) & 255u));
}
vec4 pose(int i_2) {
float _e1 = hit();
int _e3 = count();
float mine = float(((int(_e1) % max(_e3, 1)) == i_2));
float _e10 = kick(5.5);
float _e14 = hash(vec2(float(i_2), 4.0));
float h_3 = (_e14 - 0.5);
float _e33 = hash(vec2(float(i_2), 7.0));
return vec4(0.0, ((0.05 * h_3) - ((0.16 * mine) * _e10)), ((0.1 * h_3) + (((0.16 * mine) * _e10) * h_3)), ((0.94 + (0.1 * _e33)) + ((0.1 * mine) * _e10)));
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
int n_1 = int(_e10);
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e39 = r;
r = (_e39 + 1);
}
loop_init_1 = false;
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
vec2 q_3 = ((_e96 * ((p_3 - g_1.xy) - _e93.xy)) / vec2(_e93.w));
float _e115 = best.d;
if (((length(max((abs(q_3) - g_1.zw), vec2(0.0))) * _e93.w) >= _e115)) {
continue;
}
float _e117 = letter(i_7, q_3);
float d_3 = (_e117 * _e93.w);
float _e121 = best.d;
if ((d_3 < _e121)) {
best = Hit(d_3, i_7, q_3);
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
float near(vec2 p_5, int i_3, float r_1) {
vec4 g_2 = _group_1_binding_2_fs.glyphs[i_3].at;
return exp((-(length(max(((abs((p_5 - g_2.xy)) - g_2.zw) + vec2(0.16)), vec2(0.0)))) / r_1));
}
vec2 slope(Hit h_2) {
vec2 e_1 = vec2(0.016, 0.0);
float _e8 = letter(h_2.i, (h_2.q + e_1.xy));
float _e13 = letter(h_2.i, (h_2.q - e_1.xy));
float _e19 = letter(h_2.i, (h_2.q + e_1.yx));
float _e24 = letter(h_2.i, (h_2.q - e_1.yx));
vec2 g_3 = (vec2((_e8 - _e13), (_e19 - _e24)) / vec2((2.0 * e_1.x)));
vec4 _e33 = pose(h_2.i);
mat2x2 _e35 = rot(_e33.z);
return (_e35 * g_3);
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
vec4 dusk(float d_1, float r_2, float k_3) {
return vec4(0.0, 0.0, 0.0, (k_3 * exp((-(max(d_1, 0.0)) / r_2))));
}
vec4 dead(float d_2, float r_3) {
float a_3 = abs(d_2);
float _e18 = ink((a_3 - (r_3 * 1.2)));
vec4 _e21 = paint((vec3(0.16, 0.16, 0.2) + vec3((0.18 * lisse((r_3 * 0.7), 0.0, a_3)))), (0.75 * _e18));
return _e21;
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
float wide = 0.0;
int j = 0;
bool local_1 = false;
vec4 box = vec4(0.0);
vec3 tin = vec3(0.0);
float _e3 = kick(3.0);
Hit _e4 = word(p_6);
float id = float(_e4.i);
float _e10 = _group_1_binding_2_fs.low.z;
float loud = lisse(0.55, 0.9, _e10);
float _e14 = dice(id);
float late = (0.05 + (0.32 * _e14));
float _e24 = _group_1_binding_2_fs.low.y;
float _e29 = _group_1_binding_2_fs.low.y;
float on = (lisse(late, (late + 0.03), _e24) + (loud * exp((-(_e29) * 6.0))));
float _e40 = hit();
vec3 _e41 = bright(_e40);
vec3 c_9 = mix(vec3(1.0, 0.8, 0.52), _e41, clamp((_e3 * 1.3), 0.0, 1.0));
float _e51 = _group_1_binding_2_fs.size.z;
float _e55 = _group_1_binding_2_fs.size.w;
vec2 half_ = ((vec2(_e51, _e55) * 0.5) + vec2(0.42, 0.34));
vec2 b = ((abs(p_6) - half_) + vec2(0.22));
float frame = ((length(max(b, vec2(0.0))) + min(max(b.x, b.y), 0.0)) - 0.22);
bool side = (b.x > b.y);
float a_4 = (side ? (p_6.y + 50.0) : (p_6.x + ((p_6.y > 0.0) ? 100.0 : 0.0)));
float bulb = fract((a_4 / 0.2));
float _e101 = hit();
float run = step(0.5, fract(((floor((a_4 / 0.2)) + _e101) * 0.5)));
vec2 at = vec2(((bulb - 0.5) * 0.2), frame);
float dot_ = length(at);
float _e125 = ink((dot_ - 0.03));
float glow = ((exp((-(dot_) / 0.035)) * (0.25 + (0.95 * run))) + (_e125 * (0.3 + (0.7 * run))));
float power = (min(on, 1.4) * (0.85 + (0.6 * _e3)));
float ad = abs(_e4.d);
float glass = lisse(0.044, 0.021, ad);
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e206 = j;
j = (_e206 + 1);
}
loop_init_4 = false;
int _e148 = j;
float _e152 = _group_1_binding_2_fs.life.w;
if ((_e148 < (5 * int(_e152)))) {
} else {
break;
}
{
int _e157 = j;
int _e161 = column((_e157 / 5), p_6.x);
int _e162 = j;
int i_8 = ((_e161 + (_e162 % 5)) - 2);
if (!((i_8 < 0))) {
int _e173 = count();
local_1 = (i_8 >= _e173);
} else {
local_1 = true;
}
bool _e176 = local_1;
if (_e176) {
continue;
}
float _e178 = dice(float(i_8));
float l_1 = (0.05 + (0.32 * _e178));
float _e183 = wide;
float _e185 = near(p_6, i_8, 0.16);
float _e191 = _group_1_binding_2_fs.low.y;
float _e196 = _group_1_binding_2_fs.low.y;
wide = max(_e183, (_e185 * (lisse(l_1, (l_1 + 0.03), _e191) + (loud * exp((-(_e196) * 6.0))))));
}
}
if ((frame < 0.09)) {
float _e220 = fbm(((p_6 * vec2(2.6, 3.4)) + vec2(7.0)));
vec3 _e221 = two();
vec3 enamel = (mix((_e221 * 0.16), vec3(0.035, 0.03, 0.045), 0.55) * (0.75 + (0.5 * _e220)));
float rust = lisse(0.62, 0.74, (_e220 + (0.16 * exp((frame / 0.1)))));
tin = mix(enamel, vec3(0.1, 0.045, 0.025), (rust * 0.7));
vec3 _e252 = tin;
vec3 _e253 = tin;
float _e255 = wide;
tin = (_e252 + ((((_e253 * c_9) * _e255) * (5.0 + (4.0 * _e3))) + ((vec3(1.0, 0.72, 0.36) * exp((-(abs(frame)) / 0.09))) * (0.035 + (0.05 * run)))));
vec3 _e279 = tin;
tin = (_e279 * (1.0 - ((0.45 * exp((-(max((frame + 0.0), -0.4)) * -14.0))) * step(frame, -0.05))));
float round_ = clamp((abs(frame) / 0.05), 0.0, 1.0);
float lit = sqrt(max((1.0 - (round_ * round_)), 0.0));
vec3 brass = mix(vec3(0.1, 0.065, 0.03), vec3(0.62, 0.45, 0.22), (lit * (0.55 + (0.45 * lisse(0.02, -0.02, p_6.y)))));
float _e329 = ink((abs(frame) - 0.05));
vec4 _e330 = paint(brass, _e329);
vec3 _e331 = tin;
float _e332 = ink(frame);
vec4 _e335 = paint(_e331, (0.94 * _e332));
vec4 _e336 = upon(_e330, _e335);
box = _e336;
}
bool _e337 = inverted();
if (_e337) {
float _e341 = ink(_e4.d);
vec4 _e342 = paint(vec3(1.0), _e341);
float _e348 = ink((_e4.d - 0.05));
vec4 _e351 = paint(vec3(0.0), (0.9 * _e348));
float _e356 = ink((dot_ - 0.045));
vec4 _e362 = paint(vec3(1.0), (_e356 * (0.4 + (0.6 * run))));
vec4 _e363 = upon(_e351, _e362);
vec4 _e364 = upon(_e342, _e363);
return _e364;
}
float _e381 = ink((_e4.d - 0.05));
vec4 _e384 = paint(((c_9 * (0.05 + ((0.2 * power) * exp((-(ad) / 0.05))))) + vec3(0.012)), (0.85 * _e381));
vec2 _e389 = slope(_e4);
float _e405 = ink((abs((_e4.d - 0.058)) - 0.008));
vec4 _e406 = paint((vec3(0.3, 0.24, 0.17) * (0.5 + (0.7 * lisse(0.3, -0.6, _e389.y)))), _e405);
float _e428 = wide;
vec4 tube = vec4(((((c_9 * ((glass * 0.9) + (0.55 * exp((-(ad) / 0.068))))) * power) + ((vec3(0.85) * lisse(0.026, 0.005, ad)) * min(power, 1.0))) + (((c_9 * _e428) * 0.16) * (0.8 + _e3))), (glass * min((power * 1.4), 1.0)));
vec4 _e444 = dead(_e4.d, 0.02);
vec4 _e445 = box;
vec4 _e450 = dusk((frame - 0.03), 0.1, 0.62);
vec4 _e451 = upon(_e445, _e450);
vec4 _e452 = upon(_e384, _e451);
vec4 _e453 = upon(_e406, _e452);
vec4 _e454 = upon(_e444, _e453);
vec4 _e455 = upon(tube, _e454);
vec4 _e461 = light((vec3(1.0, 0.72, 0.36) * glow));
return (_e455 + _e461);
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
int i_4 = 0;
float n_2 = min(floor(log2(float(max(uvec2(textureSize(_group_1_binding_4_fs, 0).xy).x, uvec2(textureSize(_group_1_binding_4_fs, 0).xy).y)))), 5.0);
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e53 = i_4;
i_4 = (_e53 + 1);
}
loop_init_5 = false;
int _e17 = i_4;
if ((_e17 < 9)) {
} else {
break;
}
{
int _e20 = i_4;
int _e26 = i_4;
vec2 e_2 = (vec2((float((_e20 % 3)) - 1.0), (float((_e26 / 3)) - 1.0)) * 0.07);
float _e35 = y;
float _e38 = ratio();
vec4 _e45 = textureLod(_group_1_binding_4_fs, vec2((uv_3 + (e_2 * vec2((1.0 / _e38), 1.0)))), n_2);
float _e50 = luma(min(_e45.xyz, vec3(1.0)));
y = (_e35 + _e50);
}
}
float _e55 = y;
return (_e55 / 9.0);
}
vec4 inverse_(vec2 uv_4, vec4 c_6) {
vec3 i_5 = vec3(0.0);
vec4 _e5 = textureLod(_group_1_binding_4_fs, vec2(uv_4), 0.0);
vec3 s_1 = min(_e5.xyz, vec3(1.0));
float _e10 = luma(s_1);
i_5 = (vec3(1.0) - s_1);
vec3 _e15 = i_5;
float _e16 = luma(_e15);
vec3 _e18 = i_5;
i_5 = max(mix(vec3(_e16), _e18, 1.9), vec3(0.0));
float _e24 = nearby(uv_4);
float up = lisse(0.52, 0.42, mix(_e10, _e24, 0.88));
vec3 _e30 = i_5;
vec3 _e33 = i_5;
float _e34 = luma(_e33);
vec3 light_1 = min((_e30 + vec3(max(((_e10 + 0.56) - _e34), 0.0))), vec3(1.0));
vec3 _e43 = i_5;
vec3 _e48 = i_5;
float _e49 = luma(_e48);
vec3 dark = (_e43 * clamp((max((_e10 - 0.44), 0.05) / max(_e49, 0.05)), 0.0, 1.0));
float m_1 = clamp(max(c_6.x, max(c_6.y, c_6.z)), 0.0, 1.0);
float a_5 = max(clamp(c_6.w, 0.0, 1.0), m_1);
vec3 edge = mix(vec3(0.96), vec3(0.02), up);
return vec4((mix(edge, mix(dark, light_1, up), lisse(0.08, 0.4, (m_1 / max(a_5, 0.001)))) * a_5), a_5);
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
float d_4 = _e36.x;
float k_4 = lisse(-0.0015, 0.0025, d_4);
vec4 _e41 = c;
float _e56 = c.w;
c = vec4((_e41.xyz * (k_4 + (((1.0 - k_4) * 0.2) * exp((min(d_4, 0.0) * 45.0))))), (_e56 * k_4));
}
vec4 _e59 = c;
vec2 _e64 = _group_0_binding_0_fs.size;
float _e68 = _group_0_binding_0_fs.time;
float _e71 = hash(((in_.uv * _e64) + vec2(_e68)));
float _e82 = c.w;
_fs2p_location0 = vec4(max((_e59.xyz + vec3(((_e71 - 0.5) / 255.0))), vec3(0.0)), _e82);
return;
}
