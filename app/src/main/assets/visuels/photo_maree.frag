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
struct Place {
vec2 q;
float k;
};
struct View {
vec2 uv0_;
vec2 uv;
Place at;
vec4 f;
float m;
vec3 col;
float zoom;
vec2 shift;
float force;
};
struct Lit {
vec3 sun;
vec3 amb;
vec2 cast_;
float night;
float glow;
float f;
};
struct Soil {
vec2 off;
vec2 slope;
float dark;
};
struct Walk {
vec2 from;
vec2 way;
float long_;
float lap;
float late;
float size;
};
struct Sea {
vec3 c;
float wet;
float deep;
};
const float TAU = 6.2831855;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
uniform highp sampler2D _group_1_binding_0_fs;
uniform highp sampler2D _group_1_binding_1_fs;
uniform highp sampler2D _group_1_binding_2_fs;
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f_4 = (clamp(x, 0.0, 1.0) * 63.0);
uint i_13 = uint(f_4);
uint j_1 = min((i_13 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_13 / 4u)][(i_13 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j_1 / 4u)][(j_1 % 4u)];
return mix(_e19, _e28, fract(f_4));
}
float hash(vec2 p) {
uint h = 0u;
uvec2 q_7 = uvec2(ivec2(floor((p * 16.0))));
h = ((q_7.x * 1597334677u) ^ (q_7.y * 3812015801u));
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
vec2 i_14 = floor(p_1);
vec2 f_5 = fract(p_1);
vec2 s_5 = ((f_5 * f_5) * (vec2(3.0) - (2.0 * f_5)));
float _e10 = hash(i_14);
float _e15 = hash((i_14 + vec2(1.0, 0.0)));
float _e22 = hash((i_14 + vec2(0.0, 1.0)));
float _e27 = hash((i_14 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_5.x), mix(_e22, _e27, s_5.x), s_5.y);
}
float fbm(vec2 q_1) {
vec2 p_2 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i = 0;
p_2 = q_1;
float _e9 = _group_0_binding_0_fs.shape.z;
int n_6 = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i;
i = (_e36 + 1);
}
loop_init = false;
int _e17 = i;
if ((_e17 < n_6)) {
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
vec3 tint(float t) {
vec4 _e3 = _group_0_binding_0_fs.second;
vec4 _e7 = _group_0_binding_0_fs.accent;
return mix(_e3.xyz, _e7.xyz, clamp(t, 0.0, 1.0));
}
float vignette(vec2 uv_1, float k) {
return (1.0 - (k * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
float px() {
float _e3 = _group_0_binding_0_fs.size.y;
return (1.0 / _e3);
}
vec2 hash2_(vec2 p_3) {
uint h_1 = 0u;
uvec2 q_8 = uvec2(ivec2(floor(((p_3 + vec2(0.5)) * 16.0))));
h_1 = ((q_8.x * 1597334677u) ^ (q_8.y * 3812015801u));
uint _e17 = h_1;
uint _e18 = h_1;
h_1 = ((_e17 ^ (_e18 >> 16u)) * 2246822519u);
uint _e24 = h_1;
uint _e25 = h_1;
h_1 = ((_e24 ^ (_e25 >> 13u)) * 3266489917u);
uint _e31 = h_1;
uint _e32 = h_1;
h_1 = (_e31 ^ (_e32 >> 16u));
uint _e36 = h_1;
uint _e40 = h_1;
return (vec2(float((_e36 & 65535u)), float((_e40 >> 16u))) / vec2(65535.0));
}
float slip(float a_2, float b, float x_1) {
float t_2 = clamp(((x_1 - a_2) / (b - a_2)), 0.0, 1.0);
return ((t_2 * t_2) * (3.0 - (2.0 * t_2)));
}
float luma(vec3 c_2) {
return dot(c_2, vec3(0.3, 0.59, 0.11));
}
Place place(vec2 uv_2, float aspect, float zoom, vec2 shift) {
bool local_2 = false;
vec2 p_12 = (((uv_2 - vec2(0.5)) / vec2(zoom)) + shift);
float _e10 = ratio();
if (!((aspect > _e10))) {
local_2 = (aspect < (_e10 * 0.62));
} else {
local_2 = true;
}
bool _e19 = local_2;
if (_e19) {
return Place((vec2(((p_12.x * _e10) / aspect), p_12.y) + vec2(0.5)), (1.0 / zoom));
}
return Place((vec2(p_12.x, ((p_12.y * aspect) / _e10)) + vec2(0.5)), ((aspect / _e10) / zoom));
}
float lod(vec2 size, float k_1) {
float _e7 = _group_0_binding_0_fs.size.y;
return max(log2(((size.y * k_1) / _e7)), 0.0);
}
float frame(Place at) {
vec2 d_1 = (abs((at.q - vec2(0.5))) - vec2(0.5));
float _e13 = _group_0_binding_0_fs.photo.x;
return max((d_1.x * _e13), d_1.y);
}
vec3 soft(highp sampler2D t_1, float a_3, vec2 uv_3, float level) {
vec3 c_3 = vec3(0.0);
int i_1 = 0;
float _e4 = ratio();
vec2 s_6 = (((a_3 > _e4) ? vec2((_e4 / a_3), 1.0) : vec2(1.0, (a_3 / _e4))) * 0.9);
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e51 = i_1;
i_1 = (_e51 + 1);
}
loop_init_1 = false;
int _e20 = i_1;
if ((_e20 < 8)) {
} else {
break;
}
{
int _e23 = i_1;
float k_4 = (float(_e23) * 0.785);
vec2 o_1 = (((vec2(cos(k_4), sin(k_4)) * exp2(level)) * 0.9) / vec2(uvec2(textureSize(t_1, 0).xy)));
vec3 _e37 = c_3;
vec4 _e47 = textureLod(t_1, vec2(((((uv_3 - vec2(0.5)) * s_6) + vec2(0.5)) + o_1)), level);
c_3 = (_e37 + _e47.xyz);
}
}
vec3 _e53 = c_3;
return (_e53 / vec3(8.0));
}
float relay() {
bool local_3 = false;
float _e5 = _group_0_binding_0_fs.look.w;
float _e6 = slip(0.0, 1.0, _e5);
float _e10 = _group_0_binding_0_fs.look.w;
if ((_e10 < 1.0)) {
float _e18 = _group_0_binding_0_fs.drift.w;
local_3 = (_e18 > 5.5);
} else {
local_3 = false;
}
bool _e22 = local_3;
return (_e22 ? _e6 : 1.0);
}
vec3 blurry(vec2 uv_4, float level_1) {
float _e2 = relay();
if ((_e2 >= 1.0)) {
float _e9 = _group_0_binding_0_fs.photo.x;
vec3 _e10 = soft(_group_1_binding_0_fs, _e9, uv_4, level_1);
return _e10;
}
float _e15 = _group_0_binding_0_fs.photo.y;
vec3 _e16 = soft(_group_1_binding_1_fs, _e15, uv_4, level_1);
float _e21 = _group_0_binding_0_fs.photo.x;
vec3 _e22 = soft(_group_1_binding_0_fs, _e21, uv_4, level_1);
return mix(_e16, _e22, _e2);
}
vec4 contour(Place at_1) {
vec4 f = vec4(0.0);
vec2 q_9 = clamp(at_1.q, vec2(0.0), vec2(1.0));
vec4 _e10 = textureLod(_group_1_binding_2_fs, vec2(q_9), 0.0);
f = _e10;
float _e13 = f.x;
float _e19 = _group_0_binding_0_fs.photo.x;
f.x = (_e13 + length(((at_1.q - q_9) * vec2(_e19, 1.0))));
float _e27 = f.x;
f.x = (_e27 / at_1.k);
vec4 _e30 = f;
return _e30;
}
float inside(vec4 f_1) {
float _e4 = _group_0_binding_0_fs.subject.z;
return (_e4 * lisse(0.0025, -0.0025, f_1.x));
}
float turn(vec4 f_2) {
return fract(((atan(f_2.z, f_2.y) / TAU) + 1.0));
}
vec3 sparkle(vec2 uv_5) {
vec3 c_4 = vec3(0.0);
int l = 0;
float n = 0.0;
vec2 move = vec2(0.0);
float s = 0.0;
float _e4 = _group_0_binding_0_fs.drift.z;
int kind = int((_e4 + 0.5));
if ((kind == 0)) {
return vec3(0.0);
}
float _e12 = ratio();
vec2 p_13 = (uv_5 * vec2(_e12, 1.0));
float _e21 = _group_0_binding_0_fs.bass;
float push = (1.0 + (0.6 * _e21));
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e334 = l;
l = (_e334 + 1);
}
loop_init_2 = false;
int _e28 = l;
if ((_e28 < 5)) {
} else {
break;
}
{
int _e31 = l;
float k_5 = float(_e31);
float z = (0.5 + (0.28 * k_5));
n = (5.0 + (3.0 * k_5));
move = vec2(0.0);
s = 0.0;
if ((kind == 1)) {
float _e51 = _group_0_binding_0_fs.time;
float _e62 = _group_0_binding_0_fs.time;
move = ((vec2((0.012 * sin(((_e51 * 0.2) + k_5))), 0.012) * _e62) * z);
s = 0.0016;
}
if ((kind == 2)) {
float _e70 = _group_0_binding_0_fs.time;
float _e84 = _group_0_binding_0_fs.time;
move = (vec2((0.02 * sin(((_e70 * 0.3) + (k_5 * 2.0)))), (-0.1 * z)) * _e84);
s = 0.003;
n = (6.0 + (4.0 * k_5));
}
if ((kind == 4)) {
float _e95 = _group_0_binding_0_fs.time;
float _e107 = _group_0_binding_0_fs.time;
move = (vec2((0.03 * sin(((_e95 * 0.5) + k_5))), (0.12 * z)) * _e107);
s = 0.002;
}
if ((kind == 5)) {
float _e117 = _group_0_binding_0_fs.time;
move = ((vec2(0.01, 0.006) * _e117) * z);
s = 0.0022;
}
if ((kind == 3)) {
float _e143 = _group_0_binding_0_fs.time;
vec2 q_10 = (((p_13 + vec2((uv_5.y * 0.1), 0.0)) * vec2((38.0 + (14.0 * k_5)), (1.3 + (0.2 * k_5)))) + vec2((k_5 * 7.0), (-(_e143) * (1.9 + (0.5 * k_5)))));
float _e153 = hash(floor(q_10));
vec2 f_6 = (fract(q_10) - vec2(0.5));
vec3 _e158 = c_4;
float _e184 = band(((_e153 - 0.72) / 0.28));
float _e191 = _group_0_binding_0_fs.beat;
c_4 = (_e158 + (((((vec3(0.75, 0.85, 1.0) * step(0.72, _e153)) * lisse(0.1, 0.0, abs(f_6.x))) * lisse(0.32, 0.0, abs(f_6.y))) * 0.16) * ((0.45 + (1.3 * _e184)) + (0.35 * _e191))));
continue;
}
vec2 _e197 = move;
float _e199 = n;
vec2 q_11 = (((p_13 + _e197) * _e199) + vec2((k_5 * 17.3)));
vec2 id = floor(q_11);
float _e206 = hash(id);
if ((_e206 < ((kind == 2) ? 0.6 : 0.35))) {
continue;
}
float _e216 = hash((id + vec2(4.0)));
vec2 o_2 = ((vec2(_e206, _e216) - vec2(0.5)) * 0.6);
float _e229 = n;
float d_2 = (length(((fract(q_11) - vec2(0.5)) - o_2)) / _e229);
float _e231 = s;
float r_3 = (((_e231 * (0.5 + _e216)) * z) * push);
if ((d_2 > (r_3 * 9.0))) {
continue;
}
float v_2 = (lisse((r_3 * 1.3), (r_3 * 0.3), d_2) + (0.35 * exp(((-(d_2) / r_3) * 0.55))));
if ((kind == 4)) {
vec3 _e255 = c_4;
vec4 _e262 = _group_0_binding_0_fs.accent;
float _e267 = band(_e216);
c_4 = (_e255 + (((mix(vec3(1.0, 0.45, 0.12), _e262.xyz, 0.25) * v_2) * (0.5 + (1.2 * _e267))) * (0.3 + uv_5.y)));
} else {
if ((kind == 5)) {
vec3 _e280 = c_4;
vec4 _e283 = _group_0_binding_0_fs.accent;
float _e288 = _group_0_binding_0_fs.time;
float _e305 = band(_e216);
c_4 = (_e280 + (((_e283.xyz * v_2) * pow((0.5 + (0.5 * sin(((_e288 * (1.0 + (2.0 * _e216))) + (_e206 * 40.0))))), 3.0)) * (0.6 + (1.6 * _e305))));
} else {
vec3 _e312 = c_4;
float _e327 = band(_e216);
c_4 = (_e312 + (((vec3(1.0) * v_2) * ((kind == 2) ? 0.6 : 0.34)) * (0.5 + (((kind == 2) ? 0.8 : 1.3) * _e327))));
}
}
}
}
vec3 _e336 = c_4;
return _e336;
}
vec2 glitch(vec2 uv_6, float force) {
float _e4 = _group_0_binding_0_fs.time;
float t_3 = floor((_e4 * 14.0));
float _e11 = hash(vec2(t_3, 1.0));
float y_1 = floor((uv_6.y * (8.0 + (30.0 * _e11))));
float _e19 = hash(vec2(y_1, t_3));
float _e29 = hash(vec2(y_1, (t_3 + 5.0)));
return (uv_6 + vec2(((((_e19 - 0.5) * step((1.0 - (0.5 * force)), _e29)) * 0.22) * force), 0.0));
}
View view(vec2 uv0_, vec2 uv_7) {
float age_1 = _group_0_binding_0_fs.look.z;
float force_1 = _group_0_binding_0_fs.look.y;
float _e20 = _group_0_binding_0_fs.bass;
float _e25 = _group_0_binding_0_fs.beat;
float zoom_2 = ((1.07 + (0.05 * min((age_1 * 0.06), 1.0))) + (((0.02 * _e20) + (0.014 * _e25)) * force_1));
vec4 _e33 = _group_0_binding_0_fs.drift;
vec2 shift_1 = ((_e33.xy * 0.028) * (min((age_1 * 0.05), 1.5) - 0.5));
float _e47 = _group_0_binding_0_fs.photo.x;
Place _e48 = place(uv_7, _e47, zoom_2, shift_1);
vec4 _e49 = contour(_e48);
vec4 _e52 = _group_0_binding_0_fs.accent;
vec4 _e56 = _group_0_binding_0_fs.second;
float _e58 = turn(_e49);
vec3 col = mix(_e52.xyz, _e56.xyz, (1.0 - abs(((_e58 * 2.0) - 1.0))));
float _e67 = inside(_e49);
return View(uv0_, uv_7, _e48, _e49, _e67, col, zoom_2, shift_1, force_1);
}
Walk walk(int i_2, float wide) {
switch(i_2) {
case 0: {
return Walk(vec2((-(wide) - 0.35), -0.33), vec2(0.9874407, 0.15799052), ((2.0 * wide) + 0.9), 31.0, 0.1, 0.092);
}
case 1: {
return Walk(vec2((wide + 0.4), 0.215), vec2(-0.99503714, -0.09950372), ((2.0 * wide) + 1.0), 43.0, 0.55, 0.086);
}
default: {
return Walk(vec2((wide * 0.45), -0.75), vec2(-0.38723248, 0.9219821), 2.2, 27.0, 0.35, 0.062);
}
}
}
float sway(float x_2, int i_3) {
return ((0.028 * sin(((x_2 * 4.3) + (float(i_3) * 2.0)))) + (0.012 * sin(((x_2 * 11.0) + float(i_3)))));
}
Soil trod(Soil s0_, vec2 p_4, int i_4, float wide_1, float washed) {
bool local_4 = false;
Soil s_1 = Soil(vec2(0.0), vec2(0.0), 0.0);
int j = -1;
float age = 0.0;
bool local_5 = false;
Walk _e5 = walk(i_4, wide_1);
vec2 d_3 = (p_4 - _e5.from);
float x_6 = dot(d_3, _e5.way);
if (!((x_6 < 0.0))) {
local_4 = (x_6 > _e5.long_);
} else {
local_4 = true;
}
bool _e18 = local_4;
if (_e18) {
return s0_;
}
float _e26 = sway(x_6, i_4);
float y_2 = (dot(d_3, vec2(-(_e5.way.y), _e5.way.x)) - _e26);
if ((abs(y_2) > 0.05)) {
return s0_;
}
s_1 = s0_;
float _e34 = _group_0_binding_0_fs.time;
float turn_1 = fract(((_e34 / _e5.lap) + _e5.late));
float step_ = (_e5.size * 0.82);
float k0_ = roundEven((x_6 / step_));
float foot = (_e5.size * 0.21);
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e200 = j;
j = (_e200 + 1);
}
loop_init_3 = false;
int _e50 = j;
if ((_e50 < 2)) {
} else {
break;
}
{
int _e53 = j;
float k_6 = (k0_ + float(_e53));
float side_1 = (((int((k_6 + 200.0)) % 2) == 0) ? 1.0 : -1.0);
age = ((turn_1 - ((k_6 * step_) / _e5.long_)) * _e5.lap);
float _e73 = age;
if ((_e73 < 0.12)) {
float _e76 = age;
age = (_e76 + _e5.lap);
}
float _e79 = age;
if ((_e79 > washed)) {
continue;
}
vec2 m = vec2((x_6 - (k_6 * step_)), (y_2 - ((side_1 * _e5.size) * 0.17)));
vec2 a_7 = ((m * vec2(0.62, 1.0)) - vec2((foot * 0.2), 0.0));
vec2 b_4 = ((m + vec2((foot * 1.15), 0.0)) * vec2(0.85, 1.0));
float la = (length(a_7) - (foot * 0.6));
float lb = (length(b_4) - (foot * 0.5));
float l_8 = min(la, lb);
float _e119 = age;
float deep = lisse((_e5.lap * 0.85), 1.0, _e119);
if (!((l_8 > (foot * 1.2)))) {
local_5 = (deep <= 0.0);
} else {
local_5 = true;
}
bool _e131 = local_5;
if (_e131) {
continue;
}
vec2 out_ = normalize((((la < lb) ? a_7 : b_4) + vec2(1e-5)));
vec2 world = ((out_.x * _e5.way) + (out_.y * vec2(-(_e5.way.y), _e5.way.x)));
float wall = exp(-(pow((l_8 / (foot * 0.26)), 2.0)));
float ridge = exp(-(pow(((l_8 - (foot * 0.45)) / (foot * 0.3)), 2.0)));
vec2 _e168 = s_1.slope;
s_1.slope = (_e168 + ((world * ((wall * 1.5) - (ridge * 0.55))) * deep));
vec2 _e178 = s_1.off;
s_1.off = (_e178 - ((((world * (ridge + wall)) * foot) * 0.75) * deep));
float _e188 = s_1.dark;
s_1.dark = max(_e188, ((lisse((foot * 0.1), (-(foot) * 0.35), l_8) * 0.34) * deep));
}
}
Soil _e202 = s_1;
return _e202;
}
vec3 grain(vec2 q_2, bool new) {
vec2 g = vec2(0.0);
vec3 c_5 = vec3(0.0);
mat2x2 _e3 = rot(0.41);
g = ((_e3 * q_2) * 430.0);
float _e9 = g.y;
float row = floor(_e9);
float _e12 = g.x;
float _e15 = hash(vec2(row, 9.0));
g.x = (_e12 + (7.0 * _e15));
vec2 _e19 = g;
vec2 id_1 = floor(_e19);
vec2 _e21 = hash2_(id_1);
mat2x2 _e23 = rot(-0.41);
vec2 _e27 = g;
vec2 at_4 = (q_2 + ((_e23 * (((id_1 + vec2(0.5)) - _e27) + ((_e21 - vec2(0.5)) * 2.2))) / vec2(430.0)));
float _e41 = ratio();
vec2 uv_10 = (vec2((at_4.x / _e41), -(at_4.y)) + vec2(0.5));
if (new) {
float _e53 = _group_0_binding_0_fs.photo.x;
Place _e57 = place(uv_10, _e53, 1.03, vec2(0.0));
float _e65 = lod(vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)), _e57.k);
vec4 _e68 = textureLod(_group_1_binding_0_fs, vec2(_e57.q), (_e65 + 0.5));
c_5 = _e68.xyz;
float _e73 = _group_0_binding_0_fs.photo.x;
float _e74 = ratio();
if ((_e73 < (_e74 * 0.62))) {
vec3 _e78 = c_5;
vec3 _e80 = blurry(uv_10, 5.0);
float _e83 = frame(_e57);
float _e86 = noise((q_2 * 30.0));
c_5 = mix(_e78, (_e80 * 0.6), lisse(-0.02, 0.02, (_e83 + (0.02 * (_e86 - 0.5)))));
}
} else {
float _e99 = _group_0_binding_0_fs.photo.y;
Place _e103 = place(uv_10, _e99, 1.03, vec2(0.0));
float _e111 = lod(vec2(uvec2(textureSize(_group_1_binding_1_fs, 0).xy)), _e103.k);
vec4 _e114 = textureLod(_group_1_binding_1_fs, vec2(_e103.q), (_e111 + 0.5));
c_5 = _e114.xyz;
float _e119 = _group_0_binding_0_fs.photo.y;
float _e120 = ratio();
if ((_e119 < (_e120 * 0.62))) {
vec3 _e124 = c_5;
vec3 _e126 = blurry(uv_10, 5.0);
float _e139 = _group_0_binding_0_fs.photo.y;
c_5 = mix(_e124, (_e126 * 0.6), lisse(-0.02, 0.02, ((abs((_e103.q.x - 0.5)) - 0.5) * _e139)));
}
}
vec2 _e145 = g;
float round_ = (1.0 - (0.34 * lisse(0.26, 0.6, length(((fract(_e145) - vec2(0.5)) - ((_e21.yx - vec2(0.5)) * 0.35))))));
vec3 _e165 = c_5;
vec3 _e170 = c_5;
float _e171 = luma(_e170);
c_5 = (mix(_e165, (vec3(0.84, 0.7, 0.5) * (0.25 + (0.85 * _e171))), 0.12) + vec3(0.062, 0.05, 0.036));
vec3 _e184 = c_5;
return (((_e184 * (0.86 + (0.26 * _e21.x))) * round_) * ((_e21.y > 0.975) ? 1.45 : ((_e21.y < 0.025) ? 0.55 : 1.0)));
}
float high() {
float _e3 = _group_0_binding_0_fs.sky.x;
return -(cos((_e3 * TAU)));
}
float day() {
float _e0 = high();
return lisse(-0.22, 0.28, _e0);
}
float dusk() {
float _e0 = high();
float h_2 = (_e0 - 0.04);
float _e11 = _group_0_binding_0_fs.sky.y;
return (exp(((-(h_2) * h_2) * 8.0)) * (1.0 - (0.8 * _e11)));
}
vec3 air(float y, float side) {
vec3 c_6 = vec3(0.0);
float k_7 = pow(clamp((1.0 - y), 0.0, 1.0), 2.2);
float _e9 = day();
float _e10 = dusk();
c_6 = mix(mix(vec3(0.013, 0.024, 0.075), vec3(0.07, 0.092, 0.2), k_7), mix(vec3(0.12, 0.35, 0.78), vec3(0.6, 0.81, 0.96), k_7), _e9);
float _e34 = _group_0_binding_0_fs.sky.x;
float morning = step(_e34, 0.5);
vec3 low = mix(vec3(0.98, 0.45, 0.2), vec3(1.0, 0.62, 0.42), morning);
vec3 mid = mix(vec3(0.55, 0.24, 0.42), vec3(0.66, 0.48, 0.62), morning);
vec3 _e55 = c_6;
vec3 _e56 = c_6;
c_6 = mix(_e55, mix(mix(_e56, mid, 0.55), low, ((k_7 * k_7) * (0.45 + (0.55 * side)))), (_e10 * lisse(1.25, 0.1, y)));
vec3 _e71 = c_6;
float g_2 = dot(_e71, vec3(0.3, 0.59, 0.11));
vec3 _e77 = c_6;
float _e90 = _group_0_binding_0_fs.sky.y;
return mix(_e77, (vec3(0.9, 0.97, 1.06) * ((g_2 * 0.62) + 0.012)), (_e90 * 0.92));
}
float swell(float x_3) {
float _e3 = _group_0_binding_0_fs.time;
float _e10 = noise(vec2((x_3 * 1.7), 3.0));
float _e18 = noise(vec2((x_3 * 5.0), 9.0));
return (((_e3 / 6.4) + (0.3 * _e10)) + (0.1 * _e18));
}
float swash(float f_3) {
return sin((3.14159 * pow(f_3, 0.52)));
}
float reach(float x_4) {
float _e1 = swell(x_4);
float i_15 = floor(_e1);
float f_7 = (_e1 - i_15);
float _e6 = hash(vec2(i_15, 5.0));
float _e13 = _group_0_binding_0_fs.bass;
float a_8 = ((0.075 + (0.045 * _e6)) + (0.035 * _e13));
float _e17 = swash(f_7);
float _e24 = noise(vec2((x_4 * 14.0), (_e1 * 2.0)));
return (((a_8 * _e17) + (0.01 * _e24)) - 0.012);
}
vec3 full(Lit l_1) {
return (l_1.sun + l_1.amb);
}
float lace(vec2 q_3) {
float _e6 = noise(((q_3 * 0.7) + vec2(3.0)));
float _e12 = noise(((q_3 * 0.7) + vec2(11.0)));
vec2 w_1 = (vec2(_e6, _e12) * 1.6);
float _e17 = noise((q_3 + w_1));
float a_9 = (1.0 - abs(((2.0 * _e17) - 1.0)));
float _e33 = noise((((q_3 * 2.3) + (w_1 * 1.7)) + vec2(5.0)));
float b_5 = (1.0 - abs(((2.0 * _e33) - 1.0)));
return ((a_9 * 0.62) + (b_5 * 0.38));
}
float caustics(vec2 q_4) {
float _e3 = _group_0_binding_0_fs.time;
float t_4 = (_e3 * 0.45);
float _e10 = noise((q_4 + vec2(t_4, (t_4 * 0.6))));
float _e23 = noise((((q_4 * 1.25) + vec2((-(t_4) * 0.8), (t_4 * 0.5))) + vec2(7.0)));
float _e34 = noise((((q_4 * 0.8) + vec2((t_4 * 0.4), -(t_4))) + vec2(15.0)));
return ((pow(clamp((1.0 - (abs((_e10 - _e23)) * 2.6)), 0.0, 1.0), 5.0) * 0.6) + (pow(clamp((1.0 - (abs((_e23 - _e34)) * 2.6)), 0.0, 1.0), 5.0) * 0.5));
}
Sea sea(vec3 ground, vec2 p_5, float s_2, float x_5, Lit l_2) {
vec3 c_7 = vec3(0.0);
vec3 c_8 = vec3(0.0);
vec3 o = vec3(0.0);
bool local_6 = false;
bool local_7 = false;
float n_1 = 0.5;
bool local_8 = false;
int i_5 = 0;
float _e5 = reach(x_5);
float d_4 = (s_2 + _e5);
vec3 _e7 = full(l_2);
if ((d_4 < -0.24)) {
return Sea((ground * _e7), 0.0, d_4);
}
float glow = (l_2.glow * l_2.night);
vec3 _e18 = air(0.5, 0.3);
vec3 sheen = ((_e18 * 0.5) + vec3(0.02));
float _e24 = swell(x_5);
float f_8 = fract(_e24);
if ((d_4 < 0.0)) {
float high_1 = (0.125 - _e5);
float wet = (lisse((high_1 + 0.012), (high_1 - 0.012), -(d_4)) * lisse(-0.24, -0.02, d_4));
c_7 = ((ground * mix(vec3(1.0), vec3(0.62, 0.58, 0.55), wet)) * _e7);
float film = (lisse(0.1, 0.0, -(d_4)) * lisse(0.3, 0.9, f_8));
vec3 _e58 = c_7;
c_7 = mix(_e58, (sheen + (l_2.sun * 0.12)), (film * 0.42));
float _e68 = lace((p_5 * 26.0));
vec3 _e69 = c_7;
c_7 = mix(_e69, (vec3(0.92, 0.96, 0.97) * _e7), (((lisse(0.74, 0.9, _e68) * lisse(0.075, 0.0, -(d_4))) * lisse(0.35, 0.75, f_8)) * 0.75));
vec3 _e90 = c_7;
float _e108 = _group_0_binding_0_fs.level1_.z;
c_7 = (_e90 + ((((vec3(0.08, 0.55, 1.0) * glow) * lisse(0.8, 0.95, _e68)) * lisse(0.1, 0.0, -(d_4))) * (0.3 + (1.2 * _e108))));
vec3 _e115 = c_7;
return Sea(_e115, wet, d_4);
}
float clear = (exp((-(d_4) * 8.5)) * lisse(0.26, 0.17, s_2));
c_8 = mix(mix(vec3(0.018, 0.15, 0.33), vec3(0.03, 0.4, 0.52), lisse(0.75, 0.16, d_4)), vec3(0.25, 0.74, 0.7), lisse(0.24, 0.02, d_4));
float _e151 = noise(((p_5 * 4.3) + vec2(21.0)));
float _e159 = noise(((p_5 * 11.0) + vec2(2.0)));
float weedy = ((_e151 * 0.6) + (_e159 * 0.4));
float weed = ((lisse(0.46, 0.64, weedy) * lisse(0.1, 0.3, d_4)) * step(d_4, 0.9));
vec3 _e173 = c_8;
vec3 _e174 = c_8;
c_8 = mix(_e173, (_e174 * vec3(0.42, 0.62, 0.6)), ((weed * 0.75) * lisse(0.9, 0.3, d_4)));
vec3 _e187 = c_8;
c_8 = mix(_e187, (ground * vec3(0.62, 0.86, 0.8)), (clear * 0.72));
float roll = ((s_2 * 2.9) + _e24);
float w_2 = fract(roll);
float id_2 = floor(roll);
float from = ((1.0 - w_2) / 2.9);
float back = (w_2 / 2.9);
float _e216 = hash(vec2(id_2, 8.0));
float _e224 = _group_0_binding_0_fs.bass;
float tall = (((lisse(0.62, 0.1, s_2) * lisse(-0.02, 0.05, s_2)) * (0.7 + (0.6 * _e216))) * (0.75 + (0.7 * _e224)));
float face = (exp((-(back) * 34.0)) * tall);
float dark = (exp((-(from) * 26.0)) * tall);
float _e246 = _group_0_binding_0_fs.time;
float _e251 = _group_0_binding_0_fs.time;
float _e257 = noise(((p_5 * vec2(26.0, 40.0)) + vec2((_e246 * 0.6), (-(_e251) * 1.1))));
float chop = (_e257 - 0.5);
float _e266 = _group_0_binding_0_fs.time;
float _e271 = _group_0_binding_0_fs.time;
float _e276 = noise(((p_5 * vec2(61.0, 83.0)) - vec2((_e266 * 0.9), (_e271 * 1.5))));
float chop2_ = (_e276 - 0.5);
vec3 _e279 = c_8;
c_8 = (_e279 * ((((1.0 + (0.2 * chop)) + (0.14 * chop2_)) - (0.3 * dark)) + (0.32 * face)));
vec3 _e294 = c_8;
c_8 = (_e294 + ((vec3(0.1, 0.3, 0.26) * face) * 0.6));
vec3 _e303 = c_8;
o = (_e303 * _e7);
if ((d_4 < 0.32)) {
local_6 = (l_2.night < 0.9);
} else {
local_6 = false;
}
bool _e314 = local_6;
if (_e314) {
float _e320 = _group_0_binding_0_fs.sky.y;
local_7 = (_e320 < 0.95);
} else {
local_7 = false;
}
bool _e324 = local_7;
if (_e324) {
vec3 _e325 = o;
float _e329 = caustics((p_5 * 15.0));
float _e345 = _group_0_binding_0_fs.sky.y;
o = (_e325 + (((((l_2.sun * _e329) * exp((-(d_4) * 5.0))) * lisse(0.32, 0.2, d_4)) * 0.38) * (1.0 - _e345)));
}
vec3 _e350 = o;
o = mix(_e350, (sheen * 1.2), (0.1 + (0.1 * lisse(0.1, 0.8, d_4))));
float _e364 = _group_0_binding_0_fs.level1_.z;
if (((chop2_ + (0.1 * _e364)) > 0.05)) {
vec3 _e370 = o;
float _e383 = _group_0_binding_0_fs.sky.y;
float _e398 = _group_0_binding_0_fs.time;
float _e403 = _group_0_binding_0_fs.time;
float _e409 = noise(((p_5 * vec2(150.0, 190.0)) + vec2((_e398 * 1.6), (-(_e403) * 1.2))));
float _e414 = _group_0_binding_0_fs.level1_.z;
o = (_e370 + ((((l_2.sun * 0.9) + (((vec3(0.55, 0.62, 0.8) * l_2.night) * (1.0 - _e383)) * 0.65)) * lisse(0.68, 0.95, (((chop2_ + 0.62) * _e409) + (0.1 * _e414)))) * (0.35 + (1.1 * weedy))));
}
if (!((s_2 < 0.35))) {
local_8 = (d_4 < 0.12);
} else {
local_8 = true;
}
bool _e438 = local_8;
if (_e438) {
float _e443 = _group_0_binding_0_fs.time;
float _e449 = lace(((p_5 * 17.0) + vec2(0.0, (_e443 * 0.05))));
n_1 = _e449;
}
float broken = (lisse(0.34, 0.12, s_2) * tall);
float _e459 = n_1;
float _e480 = n_1;
float crest = ((lisse(0.03, 0.004, back) * lisse(0.35, 0.75, ((broken * 1.4) + ((_e459 - 0.5) * 0.6)))) + ((lisse(0.13, 0.0, back) * lisse((0.7 - (0.25 * broken)), (0.9 - (0.15 * broken)), _e480)) * broken));
float _e488 = n_1;
float _e497 = n_1;
float rim = ((lisse(0.02, 0.003, d_4) * (0.55 + (0.45 * _e488))) + ((lisse(0.11, 0.0, d_4) * lisse(0.62, 0.86, _e497)) * 0.85));
float foam = clamp(max((crest * 1.15), rim), 0.0, 1.0);
vec3 _e511 = o;
o = mix(_e511, (vec3(0.95, 0.98, 1.0) * ((_e7 * 0.95) + vec3(0.01))), (foam * 0.93));
if ((glow > 0.01)) {
vec2 q_12 = (p_5 * 60.0);
vec2 _e530 = hash2_(floor(q_12));
float _e550 = band(_e530.y);
float dot_ = ((lisse(0.3, 0.05, length(((fract(q_12) - vec2(0.5)) - ((_e530 - vec2(0.5)) * 0.5)))) * step(0.8, _e530.x)) * (0.3 + (0.9 * _e550)));
float _e564 = n_1;
vec3 blue = mix(vec3(0.05, 0.45, 1.0), vec3(0.15, 0.95, 0.95), _e564);
float _e569 = _group_0_binding_0_fs.shape.w;
float _e581 = _group_0_binding_0_fs.shape.w;
float _e592 = _group_0_binding_0_fs.look.y;
float shock = (((exp((-(abs((d_4 - (_e569 * 0.9)))) * 16.0)) * exp((-(_e581) * 2.2))) * 0.35) * _e592);
vec3 _e594 = o;
float _e599 = _group_0_binding_0_fs.level1_.z;
o = (_e594 + ((blue * glow) * (((((foam * (0.75 + (0.9 * _e599))) + (face * 0.75)) + (dot_ * ((0.15 + face) + (1.4 * shock)))) + (shock * 0.35)) + (lisse(0.06, 0.0, d_4) * 0.35))));
}
float _e629 = _group_0_binding_0_fs.sky.z;
if ((_e629 > 0.02)) {
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e707 = i_5;
i_5 = (_e707 + 1);
}
loop_init_4 = false;
int _e634 = i_5;
if ((_e634 < 2)) {
} else {
break;
}
{
int _e637 = i_5;
int _e644 = i_5;
vec2 q_13 = ((p_5 * (24.0 + (11.0 * float(_e637)))) + vec2((float(_e644) * 9.0)));
vec2 g_3 = floor(q_13);
float _e654 = hash((g_3 + vec2(40.0)));
float _e657 = _group_0_binding_0_fs.time;
float a_10 = ((_e657 * 1.9) + (_e654 * 7.0));
vec2 _e668 = hash2_((g_3 + vec2((floor(a_10) * 3.0))));
float _e673 = _group_0_binding_0_fs.sky.z;
if ((_e668.x > _e673)) {
continue;
}
float k_8 = length(((fract(q_13) - vec2(0.5)) - ((_e668 - vec2(0.5)) * 0.4)));
vec3 _e686 = o;
o = (_e686 + ((((sheen + (0.1 * _e7)) * 0.7) * lisse(0.05, 0.0, abs((k_8 - (fract(a_10) * 0.4))))) * (1.0 - fract(a_10))));
}
}
}
vec3 _e709 = o;
return Sea(_e709, 1.0, d_4);
}
vec3 shaded(vec3 c_9, float k_2, Lit l_3) {
return (c_9 * mix(vec3(1.0), ((l_3.amb / max((l_3.sun + l_3.amb), vec3(0.001))) * 0.92), clamp(k_2, 0.0, 1.0)));
}
float limb(vec2 p_6, vec2 a_4, vec2 b_1, float r0_, float r1_) {
vec2 e_1 = (b_1 - a_4);
float t_5 = clamp((dot((p_6 - a_4), e_1) / max(dot(e_1, e_1), 1e-6)), 0.0, 1.0);
return (length(((p_6 - a_4) - (e_1 * t_5))) - mix(r0_, r1_, t_5));
}
float ink(float d, float w) {
return lisse(w, -(w), d);
}
vec3 crab(vec3 c0_, vec2 p_7, vec2 a_5, vec2 b_2, float s_3, float n_2, Lit l_4) {
bool local_9 = false;
vec2 q_5 = vec2(0.0);
bool local_10 = false;
bool local_11 = false;
vec3 c_10 = vec3(0.0);
float legs = 9.0;
int i_6 = 0;
vec2 low_1 = ((min(a_5, b_2) - vec2((s_3 * 1.7))) - vec2(0.025));
vec2 top = ((max(a_5, b_2) + vec2((s_3 * 1.7))) + vec2(0.025));
if (!(any(lessThan(p_7, low_1)))) {
local_9 = any(greaterThan(p_7, top));
} else {
local_9 = true;
}
bool _e31 = local_9;
if (_e31) {
return c0_;
}
float _e35 = _group_0_binding_0_fs.subject.w;
float beat = (_e35 + (n_2 * 1.3));
float k_9 = floor((beat / 3.0));
float _e48 = _group_0_binding_0_fs.shape.w;
float t_6 = clamp((((beat - (k_9 * 3.0)) + min((_e48 * 2.2), 1.0)) * 0.75), 0.0, 1.0);
vec2 _e64 = hash2_(vec2((k_9 - 1.0), (n_2 + 60.0)));
vec2 _e68 = hash2_(vec2(k_9, (n_2 + 60.0)));
float e_2 = ((t_6 * t_6) * (3.0 - (2.0 * t_6)));
vec2 x_7 = mix(_e64, _e68, e_2);
vec2 at_5 = (mix(a_5, b_2, x_7.x) + vec2(0.0, (0.05 * (x_7.y - 0.5))));
q_5 = ((p_7 - at_5) / vec2(s_3));
float _e91 = q_5.x;
if (!((abs(_e91) > 1.6))) {
float _e99 = q_5.y;
local_10 = (abs(_e99) > 1.4);
} else {
local_10 = true;
}
bool _e104 = local_10;
if (_e104) {
return c0_;
}
if ((t_6 > 0.02)) {
local_11 = (t_6 < 0.98);
} else {
local_11 = false;
}
bool _e112 = local_11;
float run = (_e112 ? 1.0 : 0.12);
float f_9 = (l_4.f / s_3);
float _e120 = _group_0_binding_0_fs.time;
float way_1 = (sin(((_e120 * 0.4) + n_2)) * 0.35);
mat2x2 _e127 = rot(way_1);
vec2 _e128 = q_5;
q_5 = (_e127 * _e128);
mat2x2 _e130 = rot(way_1);
vec2 sh = ((_e130 * ((p_7 - at_5) - ((l_4.cast_ * s_3) * 0.22))) / vec2(s_3));
vec3 _e152 = shaded(c0_, (0.7 * lisse(0.08, -0.08, (length((sh * vec2(0.75, 1.0))) - 0.5))), l_4);
c_10 = _e152;
float _e155 = q_5.x;
float _e158 = q_5.y;
vec2 m_1 = vec2(abs(_e155), _e158);
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e225 = i_6;
i_6 = (_e225 + 1);
}
loop_init_5 = false;
int _e164 = i_6;
if ((_e164 < 4)) {
} else {
break;
}
{
int _e167 = i_6;
float g_4 = float(_e167);
float _e171 = _group_0_binding_0_fs.time;
float _e178 = q_5.x;
float st = ((0.1 * sin((((_e171 * 17.0) + (g_4 * 1.9)) + ((_e178 > 0.0) ? 3.1 : 0.0)))) * run);
float y_3 = (0.24 - (0.17 * g_4));
vec2 knee = vec2(0.72, (((y_3 + 0.1) - (0.05 * g_4)) + st));
float _e201 = legs;
float _e208 = limb(m_1, vec2(0.35, (y_3 * 0.8)), knee, 0.06, 0.048);
float _e221 = limb(m_1, knee, vec2(1.02, (((y_3 - 0.12) - (0.05 * g_4)) + (st * 1.5))), 0.048, 0.015);
legs = min(_e201, min(_e208, _e221));
}
}
float _e230 = _group_0_binding_0_fs.up.y;
float snap = (0.05 + (0.13 * _e230));
float _e243 = limb(m_1, vec2(0.38, 0.22), vec2(0.66, 0.46), 0.075, 0.075);
float _e252 = limb(m_1, vec2(0.66, 0.46), vec2(0.46, 0.7), 0.075, 0.1);
float arm = min(_e243, _e252);
float _e263 = limb(m_1, vec2(0.46, 0.72), vec2((0.3 - snap), 0.96), 0.115, 0.03);
float _e273 = limb(m_1, vec2(0.48, 0.74), vec2((0.42 + snap), 1.0), 0.08, 0.026);
float claw = min(_e263, _e273);
vec3 red = mix(vec3(0.9, 0.3, 0.12), vec3(0.95, 0.52, 0.16), fract((n_2 * 0.43)));
vec3 _e287 = c_10;
vec3 _e290 = full(l_4);
float _e292 = legs;
float _e293 = ink(_e292, f_9);
c_10 = mix(_e287, ((red * 0.78) * _e290), _e293);
vec3 _e295 = c_10;
vec3 _e296 = full(l_4);
float _e301 = ink(min(arm, claw), f_9);
c_10 = mix(_e295, ((red * _e296) * 1.02), _e301);
vec2 _e303 = q_5;
float _e310 = _group_0_binding_0_fs.bass;
float shell = (length(((_e303 * vec2(0.86, 1.12)) + vec2(0.0, (0.02 * _e310)))) - 0.46);
vec3 _e319 = c_10;
vec3 _e320 = full(l_4);
vec2 _e329 = q_5;
float _e334 = noise(((_e329 * 9.0) + vec2(n_2)));
float _e341 = ink(shell, f_9);
c_10 = mix(_e319, ((red * _e320) * ((0.8 + (0.4 * lisse(0.0, -0.35, shell))) + (0.12 * step(0.72, _e334)))), _e341);
float eye = length((m_1 - vec2(0.15, 0.5)));
vec3 _e348 = c_10;
vec3 _e351 = full(l_4);
float _e355 = ink((eye - 0.08), f_9);
c_10 = mix(_e348, (vec3(0.96) * _e351), _e355);
vec3 _e357 = c_10;
float _e367 = ink((length((m_1 - vec2(0.15, 0.53))) - 0.042), f_9);
return mix(_e357, vec3(0.03), _e367);
}
float limb_1(vec2 p_8, vec2 a_6, vec2 b_3, float r) {
vec2 e_3 = (b_3 - a_6);
float h_3 = clamp((dot((p_8 - a_6), e_3) / max(dot(e_3, e_3), 1e-6)), 0.0, 1.0);
return (length(((p_8 - a_6) - (e_3 * h_3))) - r);
}
vec3 stroller(vec3 c0_1, vec2 p_9, int i_7, float wide_2, Lit l_5) {
vec3 c_11 = vec3(0.0);
int k_3 = 0;
vec2 q_6 = vec2(0.0);
Walk _e5 = walk(i_7, wide_2);
float _e8 = _group_0_binding_0_fs.time;
float x_8 = (fract(((_e8 / _e5.lap) + _e5.late)) * _e5.long_);
float _e26 = sway(x_8, i_7);
vec2 at_6 = ((_e5.from + (_e5.way * x_8)) + (vec2(-(_e5.way.y), _e5.way.x) * _e26));
if ((length((p_9 - at_6)) > (_e5.size * 4.5))) {
return c0_1;
}
c_11 = c0_1;
float go = sin(((x_8 / (_e5.size * 0.82)) * 3.14159));
float s_7 = _e5.size;
vec3 top_1 = ((i_7 == 2) ? vec3(0.96, 0.78, 0.25) : ((i_7 == 1) ? vec3(0.2, 0.5, 0.78) : vec3(0.93, 0.35, 0.22)));
vec3 hair = ((i_7 == 2) ? vec3(0.3, 0.16, 0.08) : ((i_7 == 1) ? vec3(0.62, 0.36, 0.16) : vec3(0.12, 0.08, 0.06)));
bool loop_init_6 = true;
while(true) {
if (!loop_init_6) {
int _e319 = k_3;
k_3 = (_e319 + 1);
}
loop_init_6 = false;
int _e82 = k_3;
if ((_e82 < 2)) {
} else {
break;
}
{
int _e85 = k_3;
bool cast_ = (_e85 == 0);
vec2 o_3 = ((p_9 - at_6) - (cast_ ? ((l_5.cast_ * s_7) * 1.1) : vec2(0.0)));
q_6 = (vec2(dot(o_3, _e5.way), dot(o_3, vec2(-(_e5.way.y), _e5.way.x))) / vec2(s_7));
float f_10 = (l_5.f / s_7);
if (cast_) {
vec2 e_4 = normalize(l_5.cast_);
vec2 z_1 = (p_9 - at_6);
float along = clamp((dot(z_1, e_4) / (s_7 * 1.9)), 0.0, 1.0);
float off = (abs(dot(z_1, vec2(-(e_4.y), e_4.x))) / s_7);
float body = (off - (mix((0.13 + (0.05 * abs(go))), 0.17, lisse(0.1, 0.6, along)) * ((along > 0.84) ? 0.62 : 1.0)));
float len = (dot(z_1, e_4) / s_7);
vec3 _e148 = c_11;
float _e157 = ink(max(body, max((-(len) + 0.02), (len - 1.95))), 0.05);
vec3 _e160 = shaded(_e148, (_e157 * 0.95), l_5);
c_11 = _e160;
continue;
}
vec3 _e161 = full(l_5);
vec3 _e162 = c_11;
vec2 _e168 = q_6;
float _e177 = limb_1(_e168, vec2(0.0, 0.11), vec2((0.24 * go), 0.12), 0.06);
vec2 _e178 = q_6;
float _e187 = limb_1(_e178, vec2(0.0, -0.11), vec2((-0.24 * go), -0.12), 0.06);
float _e189 = ink(min(_e177, _e187), f_10);
c_11 = mix(_e162, (vec3(0.8, 0.58, 0.44) * _e161), _e189);
vec3 _e191 = c_11;
vec2 _e197 = q_6;
float _e206 = limb_1(_e197, vec2(0.0, 0.24), vec2((-0.22 * go), 0.3), 0.05);
vec2 _e207 = q_6;
float _e216 = limb_1(_e207, vec2(0.0, -0.24), vec2((0.22 * go), -0.3), 0.05);
float _e218 = ink(min(_e206, _e216), f_10);
c_11 = mix(_e191, (vec3(0.8, 0.58, 0.44) * _e161), _e218);
vec3 _e220 = c_11;
vec2 _e222 = q_6;
vec2 _e234 = q_6;
float _e242 = ink((length((_e234 * vec2(1.0, 0.46))) - 0.125), f_10);
c_11 = mix(_e220, ((top_1 * _e161) * (0.85 + (0.3 * lisse(0.1, -0.1, dot(_e222, normalize(l_5.cast_)))))), _e242);
if ((i_7 == 1)) {
vec2 _e246 = q_6;
float r_4 = length(_e246);
float _e249 = q_6.y;
float _e251 = q_6.x;
float a_11 = atan(_e249, _e251);
vec3 _e253 = c_11;
float _e279 = ink((r_4 - 0.3), f_10);
c_11 = mix(_e253, (((vec3(0.95, 0.84, 0.6) * _e161) * (0.88 + (0.12 * step(0.5, fract((r_4 * 14.0)))))) * (0.92 + (0.08 * cos((a_11 * 16.0))))), _e279);
vec3 _e281 = c_11;
float _e292 = ink((abs((r_4 - 0.135)) - 0.022), f_10);
c_11 = mix(_e281, (vec3(0.85, 0.25, 0.2) * _e161), _e292);
} else {
vec3 _e294 = c_11;
vec2 _e296 = q_6;
vec2 _e308 = q_6;
float _e316 = ink((length((_e308 - vec2(0.02, 0.0))) - 0.112), f_10);
c_11 = mix(_e294, ((hair * _e161) * (0.8 + (0.5 * lisse(0.1, -0.1, dot(_e296, normalize(l_5.cast_)))))), _e316);
}
}
}
vec3 _e321 = c_11;
return _e321;
}
vec2 frond(vec2 e, float r_1, float n_3) {
vec2 best = vec2(9.0, 0.0);
int i_8 = 0;
bool local_12 = false;
float l_9 = length(e);
if ((l_9 > (r_1 * 1.05))) {
return vec2(9.0, 0.0);
}
float a0_ = (((atan(e.y, e.x) / TAU) * 9.0) + n_3);
bool loop_init_7 = true;
while(true) {
if (!loop_init_7) {
int _e178 = i_8;
i_8 = (_e178 + 1);
}
loop_init_7 = false;
int _e24 = i_8;
if ((_e24 < 2)) {
} else {
break;
}
{
int _e28 = i_8;
float k_10 = (floor(a0_) + float(_e28));
vec2 _e40 = hash2_(vec2((k_10 - (9.0 * floor((k_10 / 9.0)))), ((n_3 * 7.0) + 2.0)));
float _e53 = _group_0_binding_0_fs.bass;
float _e61 = _group_0_binding_0_fs.sky.y;
float _e67 = _group_0_binding_0_fs.time;
float ang = (((((k_10 - n_3) + ((_e40.x - 0.5) * 0.5)) / 9.0) * TAU) + ((((0.05 + (0.1 * _e53)) + (0.08 * _e61)) * sin(((_e67 * (0.9 + (0.5 * _e40.y))) + (_e40.x * 9.0)))) * (0.4 + (l_9 / r_1))));
mat2x2 _e86 = rot(-(ang));
vec2 q_14 = (_e86 * e);
float bend = (q_14.y - (((((0.16 * (_e40.y - 0.5)) * q_14.x) * q_14.x) / r_1) * 2.0));
float t_7 = (q_14.x / (r_1 * (0.8 + (0.2 * _e40.y))));
if (!((t_7 < 0.0))) {
local_12 = (t_7 > 1.0);
} else {
local_12 = true;
}
bool _e118 = local_12;
if (_e118) {
continue;
}
float wide_3 = ((r_1 * 0.165) * pow(sin((3.14159 * pow(t_7, 0.62))), 0.8));
float cut = (0.62 + (0.38 * lisse(0.1, 0.6, (abs((fract((((q_14.x - (abs(bend) * 0.9)) / r_1) * 17.0)) - 0.5)) * 2.0))));
float d_5 = (abs(bend) - (wide_3 * cut));
float _e154 = best.x;
if ((d_5 < _e154)) {
best = vec2(d_5, (((0.55 + (0.45 * _e40.y)) + ((0.35 * lisse(0.0, wide_3, abs(bend))) * sign(bend))) - (0.3 * lisse(0.004, 0.0, abs(bend)))));
}
}
}
vec2 _e180 = best;
return _e180;
}
vec3 palm(vec3 c0_2, vec2 p_10, vec2 at_2, float r_2, float n_4, Lit l_6, bool shadow) {
vec3 c_12 = vec3(0.0);
int i_9 = 0;
if (shadow) {
vec2 e_5 = ((p_10 - at_2) - ((l_6.cast_ * r_2) * 0.55));
vec2 _e13 = frond(e_5, r_2, n_4);
vec3 _e20 = shaded(c0_2, (0.9 * lisse(0.008, -0.008, _e13.x)), l_6);
return _e20;
}
vec2 e_6 = (p_10 - at_2);
if ((length(e_6) > (r_2 * 1.1))) {
return c0_2;
}
vec2 _e26 = frond(e_6, r_2, n_4);
vec3 _e44 = full(l_6);
float _e48 = ink(_e26.x, l_6.f);
c_12 = mix(c0_2, ((mix(vec3(0.1, 0.28, 0.08), vec3(0.36, 0.54, 0.16), _e26.y) * (0.62 + ((0.55 * length(e_6)) / r_2))) * _e44), _e48);
bool loop_init_8 = true;
while(true) {
if (!loop_init_8) {
int _e89 = i_9;
i_9 = (_e89 + 1);
}
loop_init_8 = false;
int _e53 = i_9;
if ((_e53 < 3)) {
} else {
break;
}
{
int _e56 = i_9;
float a_12 = ((float(_e56) * 2.1) + n_4);
vec2 q_15 = (e_6 - ((vec2(cos(a_12), sin(a_12)) * r_2) * 0.062));
vec3 _e68 = c_12;
vec3 _e73 = full(l_6);
float _e86 = ink((length(q_15) - (r_2 * 0.052)), l_6.f);
c_12 = mix(_e68, ((vec3(0.36, 0.22, 0.12) * _e73) * (1.1 - (9.0 * q_15.y))), _e86);
}
}
vec3 _e91 = c_12;
return _e91;
}
vec3 gull(vec3 c0_3, vec2 p_11, vec2 at_3, float way, float s_4, float n_5, Lit l_7) {
vec3 c_13 = vec3(0.0);
int i_10 = 0;
bool local_13 = false;
c_13 = c0_3;
if ((length((p_11 - at_3)) > ((s_4 * 1.6) + (length(l_7.cast_) * 0.13)))) {
vec3 _e18 = c_13;
return _e18;
}
float _e21 = _group_0_binding_0_fs.time;
float _e32 = _group_0_binding_0_fs.time;
float flap = (0.5 + ((0.5 * sin(((_e21 * 5.5) + (n_5 * 2.0)))) * (0.35 + (0.65 * step(0.45, fract(((_e32 * 0.11) + (n_5 * 0.3))))))));
bool loop_init_9 = true;
while(true) {
if (!loop_init_9) {
int _e195 = i_10;
i_10 = (_e195 + 1);
}
loop_init_9 = false;
int _e50 = i_10;
if ((_e50 < 2)) {
} else {
break;
}
{
int _e57 = i_10;
vec2 at_7 = ((_e57 == 0) ? (at_3 + (l_7.cast_ * 0.13)) : at_3);
mat2x2 _e62 = rot(-(way));
vec2 q_16 = ((_e62 * (p_11 - at_7)) / vec2(s_4));
if (!((abs(q_16.x) > 0.8))) {
local_13 = (abs(q_16.y) > 1.3);
} else {
local_13 = true;
}
bool _e79 = local_13;
if (_e79) {
continue;
}
vec2 m_2 = vec2(q_16.x, abs(q_16.y));
float r_5 = (0.7 + (0.3 * flap));
float _e97 = limb(m_2, vec2(0.08, 0.0), vec2(0.16, (0.45 * r_5)), 0.115, 0.095);
float _e108 = limb(m_2, vec2(0.16, (0.45 * r_5)), vec2(-0.14, (1.05 * r_5)), 0.095, 0.018);
float wing = min(_e97, _e108);
float _e118 = limb(q_16, vec2(0.34, 0.0), vec2(-0.34, 0.0), 0.09, 0.06);
float body_1 = min(_e118, max(((abs(q_16.y) + ((q_16.x + 0.34) * 0.35)) - 0.05), (abs((q_16.x + 0.46)) - 0.12)));
float d_6 = min(wing, body_1);
float f_11 = (l_7.f / s_4);
int _e140 = i_10;
if ((_e140 == 0)) {
vec3 _e143 = c_13;
vec3 _e149 = shaded(_e143, (0.75 * lisse(0.1, -0.06, d_6)), l_7);
c_13 = _e149;
} else {
vec3 _e150 = c_13;
vec3 _e172 = full(l_7);
float _e174 = ink(d_6, f_11);
c_13 = mix(_e150, ((mix(vec3(0.97), vec3(0.62, 0.66, 0.72), lisse(0.3, 0.55, m_2.y)) * mix(1.0, 0.25, lisse((0.86 * r_5), (0.98 * r_5), m_2.y))) * _e172), _e174);
vec3 _e176 = c_13;
vec3 _e181 = full(l_7);
float _e191 = limb(q_16, vec2(0.42, 0.0), vec2(0.5, 0.0), 0.035, 0.01);
float _e192 = ink(_e191, f_11);
c_13 = mix(_e176, (vec3(0.98, 0.7, 0.15) * _e181), _e192);
}
}
}
vec3 _e197 = c_13;
return _e197;
}
vec3 effect(View v_1) {
bool local_14 = false;
bool local_15 = false;
bool local_16 = false;
float flood = 0.0;
Soil soil = Soil(vec2(0.0), vec2(0.0), 0.0);
bool local_17 = false;
int i_11 = 0;
vec3 g_1 = vec3(0.0);
vec3 c_14 = vec3(0.0);
int i_12 = 0;
bool local_18 = false;
float _e10 = ratio();
vec2 p_14 = (vec2((v_1.uv0_.x - 0.5), (0.5 - v_1.uv0_.y)) * vec2(_e10, 1.0));
float _e14 = px();
Lit l_10 = Lit(vec3(0.78, 0.73, 0.65), vec3(0.46, 0.5, 0.56), vec2(0.62, -0.42), 0.0, 0.0, _e14);
float _e29 = ratio();
float wide_4 = (_e29 * 0.5);
float _e35 = _group_0_binding_0_fs.look.w;
if ((_e35 < 1.0)) {
float _e43 = _group_0_binding_0_fs.drift.w;
local_14 = (_e43 > 5.5);
} else {
local_14 = false;
}
bool own = local_14;
float _e51 = _group_0_binding_0_fs.look.w;
float t_8 = (own ? (_e51 * 5.0) : 5.0);
float force_2 = v_1.force;
if (!(own)) {
float _e63 = _group_0_binding_0_fs.look.z;
local_15 = (_e63 < 3.0);
} else {
local_15 = false;
}
bool _e67 = local_15;
if (_e67) {
float _e73 = _group_0_binding_0_fs.eye.w;
local_16 = (_e73 < 0.5);
} else {
local_16 = false;
}
bool first = local_16;
float _e80 = slip(0.0, 2.0, t_8);
float _e85 = slip(2.25, 5.0, t_8);
flood = (((1.16 * _e80) * (1.0 - _e85)) * (own ? 1.0 : 0.0));
if (first) {
float _e94 = flood;
float _e100 = _group_0_binding_0_fs.look.z;
float _e101 = slip(0.0, 3.0, _e100);
flood = max(_e94, (1.16 * (1.0 - _e101)));
}
float _e128 = flood;
float s_8 = ((((p_14.y - 0.56) + (0.034 * sin(((p_14.x * 2.3) + 0.7)))) + (0.012 * sin(((p_14.x * 7.0) + 2.0)))) + _e128);
bool new_1 = (t_8 > 2.05);
float _e135 = _group_0_binding_0_fs.look.z;
float _e139 = _group_0_binding_0_fs.look.z;
float since_wave = (own ? max((_e139 - 2.0), 0.0) : _e135);
float _e147 = slip(0.4, 11.0, since_wave);
float wet_1 = (new_1 ? (1.0 - _e147) : 0.0);
float _e154 = _group_0_binding_0_fs.energy;
float _e161 = _group_0_binding_0_fs.bass;
float gust = ((((0.22 + (0.75 * _e154)) + (0.45 * _e161)) * force_2) * (1.0 - (0.85 * wet_1)));
float _e176 = noise(((p_14 * 2.6) + vec2(3.0)));
float _e182 = noise(((p_14 * 5.3) + vec2(13.0)));
vec2 wind = vec2(1.0, (0.22 * (_e176 - 0.5)));
float _e212 = noise(((p_14 * 15.0) + vec2(31.0)));
float _e220 = _group_0_binding_0_fs.time;
float phase = ((((((p_14.x + (0.34 * p_14.y)) + (0.055 * _e182)) + (0.1 * _e176)) + (0.012 * _e212)) * 52.0) - (_e220 * 0.22));
float crest_1 = fract(phase);
float bend_1 = ((crest_1 < 0.72) ? ((crest_1 / 0.72) - 0.4) : ((((crest_1 - 0.72) / 0.28) * -1.0) + 0.0));
float rough = ((0.12 + (0.88 * lisse(0.3, 0.66, ((_e182 * 0.5) + (_e176 * 0.5))))) * (1.0 - (0.8 * wet_1)));
vec2 _e258 = soil.slope;
soil.slope = (_e258 + ((vec2((((crest_1 < 0.72) ? -0.34 : 0.85) * lisse(0.0, 0.1, abs(bend_1))), 0.0) * 0.62) * rough));
vec2 _e277 = soil.slope;
float _e286 = noise((((p_14 + vec2(0.05, 0.0)) * 2.6) + vec2(3.0)));
float _e296 = noise((((p_14 + vec2(0.0, 0.05)) * 2.6) + vec2(3.0)));
soil.slope = (_e277 + (vec2((_e286 - _e176), (_e296 - _e176)) * 1.5));
float _e305 = _group_0_binding_0_fs.look.z;
if (new_1) {
float _e315 = _group_0_binding_0_fs.look.z;
local_17 = (_e315 < 60.0);
} else {
local_17 = false;
}
bool _e319 = local_17;
float washed_1 = (_e319 ? max((_e305 - 2.4), 0.0) : 1000.0);
bool loop_init_10 = true;
while(true) {
if (!loop_init_10) {
int _e331 = i_11;
i_11 = (_e331 + 1);
}
loop_init_10 = false;
int _e324 = i_11;
if ((_e324 < 3)) {
} else {
break;
}
{
Soil _e327 = soil;
int _e328 = i_11;
Soil _e329 = trod(_e327, p_14, _e328, wide_4, washed_1);
soil = _e329;
}
}
float _e338 = _group_0_binding_0_fs.time;
float _e349 = noise(vec2(((p_14.x * 2.4) - (_e338 * 1.15)), ((p_14.y * 21.0) + (2.0 * _e176))));
float _e357 = _group_0_binding_0_fs.time;
float _e365 = noise(vec2(((p_14.x * 6.0) - (_e357 * 2.3)), (p_14.y * 55.0)));
float flow = ((_e349 * 0.62) + (_e365 * 0.38));
float _e374 = _group_0_binding_0_fs.time;
float _e384 = noise(vec2(((p_14.x * 1.1) - (_e374 * 0.42)), ((p_14.y * 2.2) + 5.0)));
float front = lisse(0.3, 0.75, _e384);
float stream = ((lisse(0.52, 0.82, flow) * front) * clamp(gust, 0.0, 1.3));
vec2 slip_1 = (((((wind * 0.0045) * front) * gust) * (flow - 0.3)) * 2.0);
vec2 _e406 = soil.off;
vec3 _e409 = grain(((p_14 + _e406) - slip_1), new_1);
g_1 = _e409;
if ((stream > 0.01)) {
vec3 _e413 = g_1;
vec3 _e424 = grain(((p_14 - (wind * (0.03 + (0.045 * flow)))) + vec2(0.0, 0.002)), new_1);
g_1 = mix(_e413, ((_e424 * 1.1) + vec3(0.012)), (stream * 0.62));
}
vec2 _e434 = soil.slope;
float shade = (1.0 + clamp((dot(_e434, normalize(l_10.cast_)) * -0.42), -0.5, 0.55));
vec3 _e445 = g_1;
float _e447 = soil.dark;
g_1 = (_e445 * (shade * (1.0 - _e447)));
vec2 _e458 = hash2_((floor((p_14 * 400.0)) + vec2(77.0)));
vec3 _e459 = g_1;
float _e470 = _group_0_binding_0_fs.time;
float _e492 = _group_0_binding_0_fs.level1_.z;
g_1 = (_e459 + ((((vec3(1.0, 0.96, 0.88) * step(0.9965, _e458.x)) * pow((0.5 + (0.5 * sin(((_e470 * (1.0 + (2.0 * _e458.y))) + (_e458.y * 40.0))))), 6.0)) * (0.25 + (0.9 * _e492))) * 0.55));
float _e508 = noise(((p_14 * 4.0) + vec2(9.0)));
float patch_ = lisse(0.0, 0.35, (((wet_1 * 1.35) - (_e508 * 0.35)) - (0.15 * (0.5 - p_14.y))));
vec3 _e523 = air(0.5, 0.3);
vec3 sheen_1 = ((_e523 * 0.5) + vec3(0.04));
vec3 _e529 = g_1;
vec3 _e530 = g_1;
vec3 _e531 = g_1;
float _e532 = luma(_e531);
vec3 _e541 = g_1;
g_1 = mix(_e529, (((_e530 * mix(vec3(_e532), vec3(1.0), 0.0)) * 0.0) + (_e541 * vec3(0.6, 0.62, 0.66))), patch_);
vec3 _e549 = g_1;
float _e560 = noise(((p_14 * vec2(7.0, 3.0)) + vec2(2.0)));
g_1 = (_e549 + (((sheen_1 * patch_) * 0.1) * lisse(0.35, 0.8, _e560)));
vec3 _e566 = g_1;
float _e571 = _group_0_binding_0_fs.photo.w;
Sea _e576 = sea(_e566, p_14, s_8, (p_14.x + (floor(_e571) * 0.37)), l_10);
c_14 = _e576.c;
bool dry = (_e576.deep < 0.0);
if (dry) {
vec3 _e582 = c_14;
vec3 _e594 = crab(_e582, p_14, vec2((-(wide_4) + 0.25), -0.44), vec2((wide_4 - 0.4), -0.425), 0.026, 1.0, l_10);
c_14 = _e594;
bool loop_init_11 = true;
while(true) {
if (!loop_init_11) {
int _e604 = i_12;
i_12 = (_e604 + 1);
}
loop_init_11 = false;
int _e597 = i_12;
if ((_e597 < 3)) {
} else {
break;
}
{
vec3 _e600 = c_14;
int _e601 = i_12;
vec3 _e602 = stroller(_e600, p_14, _e601, wide_4, l_10);
c_14 = _e602;
}
}
if (own) {
float _e611 = lace(((p_14 * 15.0) + vec2(0.0, t_8)));
vec3 _e612 = c_14;
c_14 = mix(_e612, vec3(0.94, 0.97, 0.98), (((lisse(0.66, 0.86, _e611) * lisse(0.3, 0.0, -(_e576.deep))) * step(2.2, t_8)) * 0.75));
}
}
vec2 p1_ = vec2((-(wide_4) - 0.01), -0.52);
vec2 p2_ = vec2((wide_4 + 0.02), -0.5);
if ((p_14.y < 0.1)) {
local_18 = (abs(p_14.x) > (wide_4 - 0.62));
} else {
local_18 = false;
}
bool _e652 = local_18;
if (_e652) {
vec3 _e653 = c_14;
vec3 _e657 = palm(_e653, p_14, p1_, 0.225, 1.0, l_10, true);
c_14 = _e657;
vec3 _e658 = c_14;
vec3 _e662 = palm(_e658, p_14, p2_, 0.205, 2.0, l_10, true);
c_14 = _e662;
vec3 _e663 = c_14;
vec3 _e667 = palm(_e663, p_14, p1_, 0.225, 1.0, l_10, false);
c_14 = _e667;
vec3 _e668 = c_14;
vec3 _e672 = palm(_e668, p_14, p2_, 0.205, 2.0, l_10, false);
c_14 = _e672;
}
float _e675 = _group_0_binding_0_fs.time;
float k_11 = (_e675 * 0.038);
float way_2 = (0.35 + (3.14159 * step(0.5, fract((k_11 * 0.5)))));
vec3 _e687 = c_14;
vec3 _e706 = gull(_e687, p_14, (((vec2(cos(way_2), sin(way_2)) * ((fract(k_11) * 2.6) - 1.3)) * (wide_4 + 0.2)) + vec2(0.0, 0.18)), way_2, 0.07, 1.0, l_10);
return _e706;
}
vec3 scene(vec2 uv_8) {
View _e1 = view(uv_8, uv_8);
vec3 _e2 = effect(_e1);
return _e2;
}
vec3 earlier(vec2 uv_9, float zoom_1) {
float _e5 = _group_0_binding_0_fs.ground.w;
if ((_e5 > 0.5)) {
vec2 q_17 = ((((uv_9 - vec2(0.5)) * 1.12) / vec2(zoom_1)) + vec2(0.5));
vec4 _e21 = textureLod(_group_1_binding_1_fs, vec2(q_17), 0.0);
float _e24 = vignette(q_17, 0.35);
return (_e21.xyz / vec3(_e24));
}
float _e30 = _group_0_binding_0_fs.photo.y;
Place _e33 = place(uv_9, _e30, zoom_1, vec2(0.0));
float _e41 = lod(vec2(uvec2(textureSize(_group_1_binding_1_fs, 0).xy)), _e33.k);
vec4 _e42 = textureLod(_group_1_binding_1_fs, vec2(_e33.q), _e41);
return (_e42.xyz * step(max(abs((_e33.q.x - 0.5)), abs((_e33.q.y - 0.5))), 0.5));
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec2 q = vec2(0.0);
vec3 c = vec3(0.0);
bool local = false;
bool local_1 = false;
float t_9 = _group_0_binding_0_fs.look.w;
float e_7 = ((t_9 * t_9) * (3.0 - (2.0 * t_9)));
float k_12 = sin((t_9 * 3.14159));
vec2 uv_11 = in_.uv;
float _e18 = _group_0_binding_0_fs.drift.w;
int kind_1 = ((t_9 < 1.0) ? int((_e18 + 0.5)) : -1);
q = uv_11;
if ((kind_1 == 1)) {
q = (((uv_11 - vec2(0.5)) * (1.0 + (0.5 * (1.0 - e_7)))) + vec2(0.5));
}
if ((kind_1 == 2)) {
vec2 _e44 = glitch(uv_11, k_12);
q = _e44;
}
vec2 _e45 = q;
vec3 _e46 = scene(_e45);
c = _e46;
if ((kind_1 >= 0)) {
vec2 _e50 = q;
vec3 _e62 = earlier(((kind_1 == 2) ? _e50 : uv_11), ((kind_1 == 1) ? (1.12 + (e_7 * 0.9)) : 1.12));
switch(kind_1) {
case 1: {
vec3 _e63 = c;
c = mix(_e62, _e63, lisse(0.35, 0.75, e_7));
break;
}
case 2: {
vec3 _e68 = c;
float _e70 = q.y;
float _e76 = _group_0_binding_0_fs.time;
float _e81 = hash(vec2(floor((_e70 * 18.0)), floor((_e76 * 16.0))));
vec4 _e86 = _group_0_binding_0_fs.accent;
c = (((_e81 < e_7) ? _e68 : _e62) + ((_e86.xyz * k_12) * 0.12));
break;
}
case 3: {
float _e92 = ratio();
float _e101 = _group_0_binding_0_fs.photo.w;
float _e104 = fbm((((uv_11 * vec2(_e92, 1.0)) * 5.0) + vec2(_e101)));
float n_7 = (_e104 * 1.15);
float d_7 = (((e_7 * 1.2) - 0.1) - n_7);
vec3 _e112 = c;
vec4 _e119 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e112, lisse(-0.01, 0.01, d_7)) + ((_e119.xyz * exp((-(abs(d_7)) * 45.0))) * 1.2));
break;
}
case 5: {
float x_9 = ((floor((uv_11.x * 56.0)) + 0.5) / 56.0);
float _e144 = band((abs(((x_9 * 2.0) - 1.0)) * 0.9));
float _e163 = hash(vec2((x_9 * 90.0), 2.0));
float d_8 = ((((uv_11.y - 1.06) + (e_7 * 1.16)) + (k_12 * ((0.5 * _e144) - 0.12))) + ((0.03 * k_12) * _e163));
vec3 _e166 = c;
float _e170 = _group_0_binding_0_fs.size.y;
vec3 _e176 = tint(x_9);
c = (mix(_e62, _e166, clamp((d_8 * _e170), 0.0, 1.0)) + (((_e176 * exp((-(abs(d_8)) * 70.0))) * k_12) * 0.9));
break;
}
case 4: {
float d_9 = ((((e_7 * 1.2) - 0.1) - (uv_11.x * 0.8)) - (uv_11.y * 0.2));
vec3 _e199 = c;
vec4 _e206 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e199, lisse(-0.02, 0.02, d_9)) + ((mix(_e206.xyz, vec3(1.0), 0.4) * exp((-(abs(d_9)) * 30.0))) * 0.8));
break;
}
case 6: {
break;
}
default: {
vec3 _e221 = c;
c = mix(_e62, _e221, e_7);
break;
}
}
}
vec3 _e223 = c;
vec3 _e224 = sparkle(uv_11);
float _e228 = _group_0_binding_0_fs.ground.w;
if ((_e228 > 0.5)) {
local = (kind_1 >= 0);
} else {
local = false;
}
bool _e236 = local;
if (_e236) {
local_1 = (kind_1 != 6);
} else {
local_1 = false;
}
bool _e242 = local_1;
c = (_e223 + (_e224 * (_e242 ? e_7 : 1.0)));
vec3 _e247 = c;
float _e249 = vignette(uv_11, 0.35);
vec4 _e251 = dither((_e247 * _e249), uv_11);
_fs2p_location0 = _e251;
return;
}
