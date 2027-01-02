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
struct Wet {
vec2 off;
float cover;
float shine;
float trail;
};
struct Wipe {
float clear;
float rim;
};
const float TAU = 6.2831855;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f = (clamp(x, 0.0, 1.0) * 63.0);
uint i_5 = uint(f);
uint j = min((i_5 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_5 / 4u)][(i_5 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f));
}
float wave(float x_1) {
float f_1 = (clamp(x_1, 0.0, 1.0) * 255.0);
uint i_6 = uint(f_1);
uint j_1 = min((i_6 + 1u), 255u);
float _e19 = _group_0_binding_0_fs.wave[(i_6 / 4u)][(i_6 % 4u)];
float _e28 = _group_0_binding_0_fs.wave[(j_1 / 4u)][(j_1 % 4u)];
return mix(_e19, _e28, fract(f_1));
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
vec2 i_7 = floor(p_1);
vec2 f_2 = fract(p_1);
vec2 s_3 = ((f_2 * f_2) * (vec2(3.0) - (2.0 * f_2)));
float _e10 = hash(i_7);
float _e15 = hash((i_7 + vec2(1.0, 0.0)));
float _e22 = hash((i_7 + vec2(0.0, 1.0)));
float _e27 = hash((i_7 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_3.x), mix(_e22, _e27, s_3.x), s_3.y);
}
float fbm(vec2 q) {
vec2 p_2 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i_1 = 0;
p_2 = q;
float _e9 = _group_0_binding_0_fs.shape.z;
int n_2 = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i_1;
i_1 = (_e36 + 1);
}
loop_init = false;
int _e17 = i_1;
if ((_e17 < n_2)) {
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
int variant() {
float _e3 = _group_0_binding_0_fs.look.x;
return int((_e3 + 0.5));
}
mat2x2 rot(float a_1) {
return mat2x2(vec2(cos(a_1), sin(a_1)), vec2(-(sin(a_1)), cos(a_1)));
}
float ratio() {
float _e3 = _group_0_binding_0_fs.size.x;
float _e7 = _group_0_binding_0_fs.size.y;
return (_e3 / _e7);
}
vec3 tint(float t) {
vec4 _e3 = _group_0_binding_0_fs.second;
vec4 _e7 = _group_0_binding_0_fs.accent;
return mix(_e3.xyz, _e7.xyz, clamp(t, 0.0, 1.0));
}
vec3 film(vec3 c_2) {
return (vec3(1.0) - exp((-(max(c_2, vec3(0.0))) * 1.3)));
}
float vignette(vec2 uv_1, float k) {
return (1.0 - (k * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
float px() {
float _e3 = _group_0_binding_0_fs.size.y;
return (1.0 / _e3);
}
vec2 hash2_(vec2 p_3) {
uint h_2 = 0u;
uvec2 q_3 = uvec2(ivec2(floor(((p_3 + vec2(0.5)) * 16.0))));
h_2 = ((q_3.x * 1597334677u) ^ (q_3.y * 3812015801u));
uint _e17 = h_2;
uint _e18 = h_2;
h_2 = ((_e17 ^ (_e18 >> 16u)) * 2246822519u);
uint _e24 = h_2;
uint _e25 = h_2;
h_2 = ((_e24 ^ (_e25 >> 13u)) * 3266489917u);
uint _e31 = h_2;
uint _e32 = h_2;
h_2 = (_e31 ^ (_e32 >> 16u));
uint _e36 = h_2;
uint _e40 = h_2;
return (vec2(float((_e36 & 65535u)), float((_e40 >> 16u))) / vec2(65535.0));
}
float since() {
float _e3 = _group_0_binding_0_fs.eye.y;
return _e3;
}
void lens(vec2 e, float r, inout Wet w_1) {
vec2 d_2 = (e / vec2(r));
float far = length(d_2);
if ((far > 1.45)) {
return;
}
vec2 n_3 = (d_2 / vec2(max(far, 0.0001)));
float odd = ((fract((r * 7919.0)) * 2.0) - 1.0);
float l = (far * (((1.0 + ((0.085 * odd) * ((n_3.x * n_3.x) - (n_3.y * n_3.y)))) + ((0.07 * n_3.x) * n_3.y)) + (((0.045 * odd) * n_3.y) * (3.0 - ((4.0 * n_3.y) * n_3.y)))));
if ((l > 1.0)) {
float _e54 = w_1.cover;
if ((_e54 <= 0.0)) {
float _e59 = w_1.shine;
w_1.shine = min(_e59, ((-0.34 * lisse(1.42, 1.0, l)) * lisse(-0.25, 0.9, n_3.y)));
}
return;
}
float _e71 = px();
float k_1 = lisse(1.0, (1.0 - ((2.5 * _e71) / r)), l);
float dome = sqrt(max((1.0 - (l * l)), 0.0));
vec2 slope = (d_2 / vec2((dome + 0.42)));
w_1.off = ((-(slope) * (0.045 + (2.2 * r))) - (e * 0.8));
float _e101 = w_1.cover;
w_1.cover = max(_e101, k_1);
float edge = (1.0 - dome);
float lamp = (lisse(0.34, 0.12, length(((d_2 - vec2(-0.34, -0.44)) * vec2(1.0, 1.25)))) + (0.45 * lisse(0.15, 0.06, length((d_2 - vec2(-0.02, -0.62))))));
float pooled = ((lisse(0.35, 0.86, l) * lisse(1.0, 0.9, l)) * lisse(0.15, 0.95, n_3.y));
float rim_1 = (pow(edge, 2.2) * (0.95 - (0.55 * n_3.y)));
w_1.shine = (k_1 * (((1.15 * lamp) + (0.6 * pooled)) - (0.62 * rim_1)));
return;
}
void beads(vec2 p_4, float n, float some, float s, inout Wet w_2) {
vec2 q_4 = (p_4 * n);
vec2 id = floor(q_4);
vec2 _e9 = hash2_((id + vec2(s)));
if ((_e9.x > some)) {
return;
}
vec2 _e17 = hash2_(((id + vec2(s)) + vec2(37.0)));
float _e28 = _group_0_binding_0_fs.time;
float r_1 = (((0.1 + ((0.26 * _e17.y) * _e17.y)) / n) * (0.88 + (0.12 * sin(((_e28 * 0.4) + (_e9.y * 40.0))))));
vec2 m = (((id + vec2(0.5)) + ((_e17 - vec2(0.5)) * 0.44)) / vec2(n));
lens(((p_4 - m) * vec2(1.0, (0.9 + (0.2 * _e9.y)))), r_1, w_2);
return;
}
void runs(vec2 p_5, float n_1, float s_1, float some_1, inout Wet w_3) {
float x_2 = (p_5.x * n_1);
float id_1 = floor(x_2);
vec2 _e9 = hash2_(vec2(id_1, s_1));
vec2 _e13 = hash2_(vec2(id_1, (s_1 + 11.0)));
float pace = (0.045 + (0.075 * _e9.y));
float _e21 = _group_0_binding_0_fs.time;
float t_3 = ((_e21 * pace) + (_e9.x * 9.0));
float turn_1 = floor(t_3);
float _e32 = hash(vec2((id_1 + 0.5), (turn_1 + s_1)));
if ((_e32 > some_1)) {
return;
}
float k_2 = fract(t_3);
float y = (-0.1 + (1.32 * (k_2 + ((0.055 * sin(((k_2 * 31.0) + (_e13.x * 6.0)))) * (1.0 - k_2)))));
float r_2 = ((0.13 + (0.09 * _e13.y)) / n_1);
float sway = ((((_e13.x - 0.5) * 0.42) + (0.1 * sin(((p_5.y * 13.0) + (_e13.y * 20.0))))) + (0.05 * sin(((p_5.y * 37.0) + (_e13.x * 9.0)))));
float mid_1 = (((id_1 + 0.5) + sway) / n_1);
vec2 e_1 = vec2((p_5.x - mid_1), (p_5.y - y));
if ((e_1.y < 0.0)) {
float old = (-(e_1.y) / 0.62);
float wide = (r_2 * mix(0.85, 0.35, clamp(old, 0.0, 1.0)));
float line = (lisse(wide, (wide * 0.45), abs(e_1.x)) * clamp((1.0 - old), 0.0, 1.0));
float _e121 = w_3.trail;
w_3.trail = max(_e121, line);
float _e124 = w_3.cover;
if ((_e124 <= 0.0)) {
w_3.off = (vec2((-(e_1.x) * 3.0), 0.0) * line);
}
float c_4 = floor((p_5.y * 46.0));
vec2 _e143 = hash2_(vec2(c_4, (id_1 + (turn_1 * 7.0))));
if ((_e143.x < (0.55 * (1.0 - old)))) {
lens(vec2((e_1.x - (((_e143.y - 0.5) * r_2) * 0.6)), ((fract((p_5.y * 46.0)) - 0.5) / 46.0)), (r_2 * (0.22 + (0.25 * _e143.y))), w_3);
}
}
lens((e_1 * vec2(1.0, ((e_1.y > 0.0) ? 1.0 : 0.62))), r_2, w_3);
return;
}
float veil(vec2 p_6) {
float _e3 = _group_0_binding_0_fs.time;
float _e11 = _group_0_binding_0_fs.time;
vec2 drift = vec2((0.05 * sin((_e3 * 0.11))), (_e11 * 0.022));
float _e18 = fbm(((p_6 * 2.1) + drift));
float _e27 = noise((((p_6 * 7.0) + (drift * 2.6)) + vec2(9.0)));
float _e28 = ratio();
float r_3 = length((p_6 - vec2((_e28 * 0.5), 0.55)));
float _e38 = _group_0_binding_0_fs.shape.w;
float _e51 = _group_0_binding_0_fs.shape.w;
float puff = (exp(-(pow(((r_3 - (_e38 * 1.5)) * 6.0), 2.0))) * exp((-(_e51) * 3.0)));
float _e77 = _group_0_binding_0_fs.level1_.x;
float _e86 = _group_0_binding_0_fs.look.y;
return clamp((((((0.7 + (0.62 * (_e18 - 0.47))) + (0.16 * (_e27 - 0.5))) + (0.16 * (0.45 - p_6.y))) - (0.07 * _e77)) + ((0.2 * puff) * _e86)), 0.45, 1.0);
}
float dew(vec2 p_7) {
vec2 q_5 = (p_7 * 210.0);
vec2 id_2 = floor(q_5);
vec2 _e4 = hash2_(id_2);
return (_e4.y * lisse(0.46, 0.18, length(((fract(q_5) - vec2(0.5)) - ((_e4 - vec2(0.5)) * 0.4)))));
}
void passed(float ago, float d, float along, float across, vec2 p_8, inout Wipe w_4) {
bool local = false;
bool local_1 = false;
if (!((ago < 0.0))) {
local = (d > 0.07);
} else {
local = true;
}
bool _e14 = local;
if (!(_e14)) {
local_1 = (ago > 8.05);
} else {
local_1 = true;
}
bool _e21 = local_1;
if (_e21) {
return;
}
float _e27 = noise(vec2((across * 85.0), (along * 2.2)));
float _e38 = noise(vec2((across * 210.0), (along * 5.0)));
float film_1 = ((0.3 * lisse(0.45, 0.85, _e27)) + (0.12 * lisse(0.55, 0.9, _e38)));
float _e47 = noise((p_8 * 26.0));
float _e58 = noise(vec2((across * 60.0), (along * 3.0)));
float ragged = ((d + (0.02 * (_e47 - 0.5))) + (0.012 * (_e58 - 0.5)));
float k_3 = lisse(0.004, -0.01, ragged);
float _e69 = noise((p_8 * 5.0));
float back = lisse(3.1, 7.2, ((ago + (1.7 * (_e69 - 0.5))) + (1.3 * lisse(-0.1, 0.0, d))));
float on = ((k_3 * (1.0 - back)) * lisse(0.0, 0.05, ago));
float _e93 = w_4.clear;
w_4.clear = max(_e93, (on * (1.0 - film_1)));
float _e100 = w_4.rim;
w_4.rim = max(_e100, ((exp((-(abs(ragged)) * 120.0)) * (1.0 - back)) * lisse(0.02, 0.1, ago)));
return;
}
Wipe wiped(vec2 p_9, float t_1, float turn, vec2 mid) {
Wipe w_5 = Wipe(0.0, 0.0);
int i_2 = 0;
bool local_2 = false;
if ((t_1 > 10.6)) {
Wipe _e10 = w_5;
return _e10;
}
float _e11 = ratio();
vec2 _e14 = hash2_(vec2(turn, 5.0));
int what_1 = (int(turn) % 3);
if ((what_1 == 0)) {
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e82 = i_2;
i_2 = (_e82 + 1);
}
loop_init_1 = false;
int _e23 = i_2;
if ((_e23 < 4)) {
} else {
break;
}
{
int _e26 = i_2;
float k_4 = float(_e26);
float x_3 = (p_9.x / _e11);
int _e32 = i_2;
float go = (((_e32 % 2) == 0) ? x_3 : (1.0 - x_3));
float y_1 = (((0.125 + (0.25 * k_4)) + (0.03 * sin((((x_3 * 3.1) + (k_4 * 2.0)) + (_e14.x * 6.0))))) + (0.03 * (x_3 - 0.5)));
float s_4 = ((go * go) * (3.0 - (2.0 * go)));
passed((t_1 - (((k_4 + mix(go, s_4, -0.35)) * 2.7) / 4.0)), (abs((p_9.y - y_1)) - 0.142), (x_3 * _e11), (p_9.y - y_1), p_9, w_5);
}
}
} else {
if ((what_1 == 1)) {
vec2 c_5 = vec2((_e11 * (0.4 + (0.2 * _e14.x))), 1.16);
vec2 e_2 = (p_9 - c_5);
float l_1 = length(e_2);
float a_3 = atan(e_2.x, -(e_2.y));
float k_5 = (((a_3 / 0.95) + 1.0) * 0.5);
if (!((k_5 < -0.02))) {
local_2 = (k_5 > 1.02);
} else {
local_2 = true;
}
bool _e114 = local_2;
if (_e114) {
Wipe _e115 = w_5;
return _e115;
}
passed((t_1 - (0.95 * k_5)), max((abs((l_1 - 0.9)) - 0.125), ((abs(a_3) * l_1) - (0.95 * l_1))), (a_3 * l_1), l_1, p_9, w_5);
passed(((t_1 - 0.95) - (0.95 * (1.0 - k_5))), max((abs((l_1 - 0.67)) - 0.125), ((abs(a_3) * l_1) - (0.95 * l_1))), (a_3 * l_1), l_1, p_9, w_5);
} else {
vec2 e_3 = ((p_9 - mid) * vec2(0.78, 1.0));
float l_2 = length(e_3);
float a_4 = atan(e_3.y, e_3.x);
float k_6 = (l_2 / 0.34);
float ago_1 = ((t_1 - 0.25) - ((1.7 * k_6) * k_6));
vec2 u_1 = (e_3 + (0.045 * vec2(sin(((e_3.y * 9.0) + (_e14.x * 6.0))), cos(((e_3.x * 8.0) + (_e14.y * 6.0))))));
passed(ago_1, (l_2 - 0.34), (length((u_1 - vec2(0.05))) * 3.0), (length(u_1) + ((0.05 * sin(((a_4 * 2.0) + (_e14.x * 6.0)))) * k_6)), p_9, w_5);
}
}
Wipe _e204 = w_5;
return _e204;
}
void drip(vec2 p_10, float y0_, float t_2, float s_2, inout Wet w_6) {
bool local_3 = false;
if (!((t_2 < 0.0))) {
local_3 = (p_10.y < (y0_ - 0.02));
} else {
local_3 = true;
}
bool _e15 = local_3;
if (_e15) {
return;
}
float id_3 = floor((p_10.x * 9.0));
vec2 _e23 = hash2_(vec2(id_3, (s_2 + 3.0)));
if ((_e23.x > 0.42)) {
return;
}
float long_ = ((0.1 + (0.55 * _e23.y)) * (1.0 - exp((-(max((t_2 - (_e23.x * 1.4)), 0.0)) * (0.35 + (0.5 * _e23.y))))));
vec2 e_4 = vec2(((p_10.x - (((id_3 + 0.3) + (0.4 * _e23.y)) / 9.0)) - (0.004 * sin(((p_10.y * 40.0) + (_e23.x * 9.0))))), ((p_10.y - y0_) - long_));
float r_4 = (0.0085 + (0.005 * _e23.y));
if ((e_4.y < 0.0)) {
float _e83 = w_6.trail;
w_6.trail = max(_e83, (lisse((r_4 * 0.75), (r_4 * 0.3), abs(e_4.x)) * lisse(9.0, 5.0, t_2)));
}
if ((long_ > 0.012)) {
lens((e_4 * vec2(1.0, ((e_4.y > 0.0) ? 1.0 : 0.6))), (r_4 * lisse(9.0, 7.0, t_2)), w_6);
return;
} else {
return;
}
}
vec3 room(vec2 p_11, float blur) {
vec3 c_3 = vec3(0.0);
int i_3 = -2;
int i_4 = 0;
float far_1 = (0.5 - p_11.y);
vec2 wall = (p_11 * vec2(1.0, 1.0));
vec4 _e11 = _group_0_binding_0_fs.back;
vec4 _e22 = _group_0_binding_0_fs.second;
c_3 = mix(((_e11.xyz * 0.55) + vec3(0.01, 0.012, 0.018)), (_e22.xyz * 0.16), clamp((0.35 + (0.8 * p_11.y)), 0.0, 1.0));
vec2 g = abs((fract(((wall * vec2(5.0, 10.0)) + vec2(((0.5 * floor(((wall.y * 10.0) + 100.0))) - 1.0 * trunc((0.5 * floor(((wall.y * 10.0) + 100.0))) / 1.0)), 0.0))) - vec2(0.5)));
float joint = lisse(0.47, 0.5, max((g.x * 1.02), g.y));
vec3 _e66 = c_3;
c_3 = (_e66 * (1.0 - ((0.35 * joint) * (1.0 - blur))));
float soft = mix(0.0022, 0.06, blur);
float _e78 = ratio();
float half_ = (_e78 * 0.5);
float gap = ((half_ * 1.72) / 15.0);
float near = roundEven((p_11.x / gap));
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e191 = i_3;
i_3 = (_e191 + 1);
}
loop_init_2 = false;
int _e90 = i_3;
if ((_e90 <= 2)) {
} else {
break;
}
{
int _e93 = i_3;
float k_7 = (near + float(_e93));
if ((abs(k_7) > 7.0)) {
continue;
}
float _e102 = band((abs(k_7) / 7.6));
float _e108 = _group_0_binding_0_fs.look.y;
float tall = (0.045 + ((0.3 * _e102) * _e108));
vec2 e_5 = vec2((p_11.x - (k_7 * gap)), max((abs((p_11.y + 0.02)) - tall), 0.0));
float d_3 = (length(e_5) - 0.0075);
vec3 _e130 = tint((0.5 + (k_7 / 15.0)));
float _e137 = _group_0_binding_0_fs.time;
vec3 _e142 = hue(fract(((0.5 + (k_7 * 0.045)) + (_e137 * 0.01))));
vec3 col = mix(_e130, _e142, 0.25);
float core = (lisse(soft, -(soft), d_3) * mix(1.15, 0.42, blur));
vec3 _e151 = c_3;
c_3 = (_e151 + ((((col * core) * (0.55 + (0.75 * _e102))) + (((col * exp((-(max(d_3, 0.0)) / (0.03 + (0.05 * blur))))) * 0.26) * (0.35 + _e102))) + (((vec3(0.9) * lisse(0.0, -0.0055, d_3)) * (1.0 - blur)) * (0.35 + (0.65 * _e102)))));
}
}
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e296 = i_4;
i_4 = (_e296 + 1);
}
loop_init_3 = false;
int _e195 = i_4;
if ((_e195 < 9)) {
} else {
break;
}
{
int _e198 = i_4;
float k_8 = float(_e198);
vec2 _e202 = hash2_(vec2(k_8, 3.0));
vec2 _e205 = hash2_(vec2(k_8, 9.0));
float _e209 = ratio();
float _e215 = _group_0_binding_0_fs.time;
float _e230 = _group_0_binding_0_fs.time;
vec2 at = vec2(((((_e202.x - 0.5) * _e209) * 1.05) + (0.05 * sin(((_e215 * 0.13) + k_8)))), ((-0.34 + (0.72 * _e202.y)) + (0.03 * cos(((_e230 * 0.17) + (k_8 * 2.0))))));
float _e243 = band((k_8 / 10.0));
float r_5 = ((0.012 + (0.03 * _e205.x)) * (0.9 + (0.25 * _e243)));
float l_3 = ((length((p_11 - at)) - r_5) - (blur * 0.03));
vec3 _e260 = c_3;
vec3 _e262 = tint(_e205.y);
vec3 _e280 = tint(_e205.y);
c_3 = (_e260 + ((((_e262 * lisse((soft * 0.7), (-(soft) * 0.7), l_3)) * mix(0.95, 0.24, blur)) * (0.35 + (0.9 * _e243))) + (((_e280 * exp((-(max(l_3, 0.0)) * mix(26.0, 13.0, blur)))) * 0.1) * _e243)));
}
}
float bar = (length(vec2(max((abs(p_11.x) - (half_ * 0.62)), 0.0), (p_11.y + 0.455))) - 0.006);
vec3 _e312 = c_3;
float _e337 = _group_0_binding_0_fs.beat;
c_3 = (_e312 + ((vec3(1.0, 0.9, 0.76) * ((lisse(soft, -(soft), bar) * mix(1.0, 0.3, blur)) + (exp((-(max(bar, 0.0)) * mix(16.0, 7.0, blur))) * 0.16))) * (0.55 + (0.65 * _e337))));
vec3 _e344 = c_3;
return _e344;
}
float seg(vec2 p_12, vec2 a_2, vec2 b) {
vec2 e_6 = (b - a_2);
return length(((p_12 - a_2) - (e_6 * clamp((dot((p_12 - a_2), e_6) / dot(e_6, e_6)), 0.0, 1.0))));
}
vec2 doodle(vec2 q_1, int what) {
float d_1 = 0.0;
bool local_4 = false;
float a_5 = fract(((atan(q_1.x, -(q_1.y)) / TAU) + 1.0));
switch(what) {
case 0: {
float x_4 = abs(q_1.x);
float y_2 = (0.62 - q_1.y);
if (((x_4 + y_2) > 1.0)) {
d_1 = (sqrt(dot(vec2((x_4 - 0.25), (y_2 - 0.75)), vec2((x_4 - 0.25), (y_2 - 0.75)))) - 0.3535);
} else {
float k_9 = (0.5 * max((x_4 + y_2), 0.0));
d_1 = (sqrt(min(dot(vec2(x_4, (y_2 - 1.0)), vec2(x_4, (y_2 - 1.0))), dot(vec2((x_4 - k_9), (y_2 - k_9)), vec2((x_4 - k_9), (y_2 - k_9))))) * sign((x_4 - y_2)));
}
float _e58 = d_1;
return vec2(abs(_e58), a_5);
}
case 1: {
float head = abs((length(((q_1 - vec2(-0.3, 0.42)) * vec2(1.0, 1.25))) - 0.12));
float head2_ = abs((length(((q_1 - vec2(0.34, 0.3)) * vec2(1.0, 1.25))) - 0.12));
float _e91 = seg(q_1, vec2(-0.19, 0.4), vec2(-0.19, -0.42));
float _e98 = seg(q_1, vec2(0.45, 0.28), vec2(0.45, -0.54));
float stem = min(_e91, _e98);
float _e106 = seg(q_1, vec2(-0.19, -0.42), vec2(0.45, -0.54));
float _e113 = seg(q_1, vec2(-0.19, -0.29), vec2(0.45, -0.41));
float beam = min(_e106, _e113);
return vec2(min(min(head, head2_), min(stem, beam)), clamp((((q_1.x * 0.75) + 0.45) - (q_1.y * 0.15)), 0.0, 1.0));
}
case 2: {
float ring = abs((length(q_1) - 0.52));
float eye = min(abs((length(((q_1 - vec2(-0.18, -0.14)) * vec2(1.3, 0.8))) - 0.035)), abs((length(((q_1 - vec2(0.18, -0.14)) * vec2(1.3, 0.8))) - 0.035)));
vec2 e_7 = (q_1 - vec2(0.0, 0.02));
float smile = ((e_7.y > 0.08) ? abs((length(e_7) - 0.3)) : 9.0);
if ((ring < min(eye, smile))) {
return vec2(ring, (a_5 * 0.6));
}
return vec2(min(eye, smile), (0.66 + (0.3 * clamp((q_1.x + 0.5), 0.0, 1.0))));
}
case 3: {
float f_3 = (abs((fract((a_5 * 5.0)) - 0.5)) * 1.2566371);
float l_4 = length(q_1);
vec2 v_1 = (l_4 * vec2(cos(f_3), sin(f_3)));
float _e215 = seg(v_1, (0.56 * vec2(cos((1.2566371 * 0.5)), sin((1.2566371 * 0.5)))), vec2(0.235, 0.0));
return vec2(_e215, a_5);
}
case 4: {
float l_5 = length(q_1);
float turn_2 = ((l_5 / 0.17) - fract(a_5));
float k_10 = roundEven(turn_2);
if ((l_5 < 0.6)) {
local_4 = (k_10 >= 0.0);
} else {
local_4 = false;
}
bool _e234 = local_4;
return vec2((_e234 ? (abs((turn_2 - k_10)) * 0.17) : 9.0), clamp((l_5 / 0.6), 0.0, 1.0));
}
default: {
float x_5 = clamp(q_1.x, -0.95, 0.95);
float _e251 = wave((0.5 + (x_5 * 0.3)));
float y_3 = (0.42 * _e251);
return vec2(length(vec2((q_1.x - x_5), ((q_1.y - y_3) * 0.72))), ((x_5 * 0.5) + 0.5));
}
}
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
Wet w = Wet(vec2(0.0), 0.0, 0.0, 0.0);
float clear = 0.0;
float rim = 0.0;
int i = 0;
vec3 c = vec3(0.0);
int _e1 = variant();
float _e2 = ratio();
vec2 p_13 = (in_.uv * vec2(_e2, 1.0));
float _e7 = since();
float turn_3 = _group_0_binding_0_fs.eye.x;
float _e23 = veil(p_13);
if ((_e1 == 0)) {
beads(p_13, 15.0, 0.42, 1.0, w);
float _e30 = w.cover;
if ((_e30 <= 0.0)) {
beads(p_13, 34.0, 0.5, 2.0, w);
}
float _e37 = w.cover;
if ((_e37 <= 0.0)) {
beads(p_13, 72.0, 0.45, 3.0, w);
}
runs(p_13, 8.0, 4.0, 0.45, w);
float _e47 = w.trail;
w.trail = (_e47 * 0.3);
} else {
beads(p_13, 24.0, 0.3, 1.0, w);
float _e54 = w.cover;
if ((_e54 <= 0.0)) {
beads(p_13, 60.0, 0.42, 2.0, w);
}
runs(p_13, 7.0, 4.0, 0.62, w);
if ((_e1 == 1)) {
Wipe _e69 = wiped(p_13, _e7, turn_3, vec2((_e2 * 0.5), 0.5));
clear = _e69.clear;
rim = _e69.rim;
if (((int(turn_3) % 3) == 2)) {
float x_6 = ((p_13.x - (_e2 * 0.5)) * 0.78);
if ((abs(x_6) < 0.32)) {
drip(p_13, (0.5 + sqrt((0.1156 - (x_6 * x_6)))), (_e7 - 2.0), turn_3, w);
}
}
} else {
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e239 = i;
i = (_e239 + 1);
}
loop_init_4 = false;
int _e96 = i;
if ((_e96 < 3)) {
} else {
break;
}
{
int _e99 = i;
float k_11 = float(_e99);
vec2 _e106 = hash2_(vec2(((turn_3 * 3.0) + k_11), 7.0));
float size = (0.34 + (0.1 * _e106.y));
vec2 at_1 = vec2(((_e2 * (0.2 + (0.3 * k_11))) + (0.1 * (_e106.x - 0.5))), (0.46 + (0.18 * (_e106.y - 0.5))));
mat2x2 _e136 = rot(((_e106.x - 0.5) * 0.4));
vec2 q_6 = ((_e136 * (p_13 - at_1)) / vec2(size));
int _e142 = i;
float _e148 = hash(vec2(turn_3, 1.0));
int what_2 = (((int(turn_3) + (_e142 * 2)) + int((_e148 * 3.0))) % 6);
if ((max(abs(q_6.x), abs(q_6.y)) > 1.15)) {
continue;
}
vec2 _e162 = doodle(q_6, what_2);
float ago_2 = ((_e7 - (k_11 * 1.15)) - (_e162.y * 1.0));
float d_4 = ((_e162.x * size) - 0.0135);
if ((ago_2 < 0.0)) {
continue;
}
float _e178 = noise((p_13 * 60.0));
float ragged_1 = (d_4 + (0.004 * (_e178 - 0.5)));
float _e186 = noise((p_13 * 6.0));
float gone = lisse(4.5, 8.2, (ago_2 + (1.2 * (_e186 - 0.5))));
float _e195 = clear;
clear = max(_e195, (lisse(0.003, -0.004, ragged_1) * (1.0 - gone)));
float _e203 = rim;
rim = max(_e203, (exp((-(abs(ragged_1)) * 170.0)) * (1.0 - gone)));
if ((_e106.y > 0.25)) {
drip(p_13, (at_1.y + (size * ((what_2 == 0) ? 0.62 : 0.5))), (ago_2 - 0.6), (turn_3 + k_11), w);
if ((abs((p_13.x - at_1.x)) > (size * 0.45))) {
float _e235 = w.trail;
w.trail = (_e235 * 0.0);
}
}
}
}
}
}
float _e241 = clear;
float _e243 = w.trail;
clear = max(_e241, (_e243 * 0.85));
float _e247 = dew(p_13);
float _e248 = clear;
float _e253 = w.cover;
float blur_1 = ((_e23 * (1.0 - _e248)) * (1.0 - _e253));
vec2 _e263 = w.off;
float _e265 = w.cover;
vec2 _e270 = hash2_((p_13 * 700.0));
vec2 q_7 = (((p_13 - vec2((_e2 * 0.5), 0.5)) + (_e263 * _e265)) + (((_e270 - vec2(0.5)) * 0.01) * blur_1));
vec3 _e281 = room(q_7, clamp(blur_1, 0.0, 1.0));
c = _e281;
float thick = (blur_1 * mix(0.5, 0.62, ((_e1 == 0) ? 0.0 : 1.0)));
vec3 _e294 = tint(in_.uv.x);
float _e304 = band((abs(((in_.uv.x * 2.0) - 1.0)) * 0.8));
vec3 glow = ((_e294 * (0.1 + (0.16 * _e304))) * lisse(-0.2, 1.1, in_.uv.y));
vec4 _e322 = _group_0_binding_0_fs.second;
float _e330 = _group_0_binding_0_fs.energy;
vec3 _e339 = c;
vec3 steam = (((mix(vec3(0.27, 0.3, 0.34), (_e322.xyz * 0.42), 0.22) * (0.65 + (0.35 * _e330))) + (glow * 1.3)) + (_e339 * 0.75));
vec3 _e343 = c;
c = mix(_e343, steam, thick);
vec3 _e345 = c;
c = (_e345 * (1.0 + (((_e247 - 0.12) * 0.2) * blur_1)));
vec3 _e354 = c;
float _e359 = rim;
float _e365 = _group_0_binding_0_fs.beat;
c = (_e354 + (((vec3(0.85, 0.92, 1.0) * _e359) * 0.13) * (0.6 + (0.8 * _e365))));
vec3 _e372 = c;
float _e374 = w.shine;
float _e385 = _group_0_binding_0_fs.level1_.z;
c = (_e372 + (((_e374 * vec3(0.9, 0.95, 1.0)) * 0.42) * (0.55 + (0.9 * _e385))));
vec3 _e392 = c;
vec3 _e395 = film((_e392 * 1.35));
float _e398 = vignette(in_.uv, 0.4);
vec4 _e401 = dither((_e395 * _e398), in_.uv);
_fs2p_location0 = _e401;
return;
}
