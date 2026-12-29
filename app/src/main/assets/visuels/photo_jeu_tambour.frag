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
const float TAU = 6.2831855;
const vec3 RED = vec3(0.95, 0.3, 0.22);
const vec3 BLUE = vec3(0.28, 0.66, 0.92);
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
uniform highp sampler2D _group_1_binding_0_fs;
uniform highp sampler2D _group_1_binding_1_fs;
uniform highp sampler2D _group_1_binding_2_fs;
uniform highp sampler2DArray _group_1_binding_5_fs;
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f_5 = (clamp(x, 0.0, 1.0) * 63.0);
uint i_9 = uint(f_5);
uint j = min((i_9 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_9 / 4u)][(i_9 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f_5));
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
vec2 i_10 = floor(p_1);
vec2 f_6 = fract(p_1);
vec2 s_4 = ((f_6 * f_6) * (vec2(3.0) - (2.0 * f_6)));
float _e10 = hash(i_10);
float _e15 = hash((i_10 + vec2(1.0, 0.0)));
float _e22 = hash((i_10 + vec2(0.0, 1.0)));
float _e27 = hash((i_10 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_4.x), mix(_e22, _e27, s_4.x), s_4.y);
}
float fbm(vec2 q_1) {
vec2 p_2 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i = 0;
p_2 = q_1;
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
vec3 tint(float t) {
vec4 _e3 = _group_0_binding_0_fs.second;
vec4 _e7 = _group_0_binding_0_fs.accent;
return mix(_e3.xyz, _e7.xyz, clamp(t, 0.0, 1.0));
}
float vignette(vec2 uv_1, float k) {
return (1.0 - (k * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
vec2 centre(vec2 uv_2) {
float _e4 = ratio();
return ((uv_2 - vec2(0.5)) * vec2(_e4, 1.0));
}
float px() {
float _e3 = _group_0_binding_0_fs.size.y;
return (1.0 / _e3);
}
float box(vec2 p_3, vec2 half_, float r) {
vec2 q_8 = ((abs(p_3) - half_) + vec2(r));
return ((length(max(q_8, vec2(0.0))) + min(max(q_8.x, q_8.y), 0.0)) - r);
}
float covered(float d) {
float _e4 = _group_0_binding_0_fs.size.y;
return clamp((0.5 - (d * _e4)), 0.0, 1.0);
}
vec2 hash2_(vec2 p_4) {
uint h_2 = 0u;
uvec2 q_9 = uvec2(ivec2(floor(((p_4 + vec2(0.5)) * 16.0))));
h_2 = ((q_9.x * 1597334677u) ^ (q_9.y * 3812015801u));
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
float slip(float a_2, float b, float x_1) {
float t_3 = clamp(((x_1 - a_2) / (b - a_2)), 0.0, 1.0);
return ((t_3 * t_3) * (3.0 - (2.0 * t_3)));
}
float zigzag(float x_2, float s) {
float i_11 = floor(x_2);
float _e4 = hash(vec2(i_11, s));
float _e8 = hash(vec2((i_11 + 1.0), s));
return (mix(_e4, _e8, (x_2 - i_11)) - 0.5);
}
Place place(vec2 uv_3, float aspect, float zoom, vec2 shift) {
bool local_2 = false;
vec2 p_8 = (((uv_3 - vec2(0.5)) / vec2(zoom)) + shift);
float _e10 = ratio();
if (!((aspect > _e10))) {
local_2 = (aspect < (_e10 * 0.62));
} else {
local_2 = true;
}
bool _e19 = local_2;
if (_e19) {
return Place((vec2(((p_8.x * _e10) / aspect), p_8.y) + vec2(0.5)), (1.0 / zoom));
}
return Place((vec2(p_8.x, ((p_8.y * aspect) / _e10)) + vec2(0.5)), ((aspect / _e10) / zoom));
}
float lod(vec2 size, float k_1) {
float _e7 = _group_0_binding_0_fs.size.y;
return max(log2(((size.y * k_1) / _e7)), 0.0);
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
float aspect_1() {
float _e3 = _group_0_binding_0_fs.photo.y;
float _e7 = _group_0_binding_0_fs.photo.x;
float _e8 = relay();
return mix(_e3, _e7, _e8);
}
vec4 contour(Place at) {
vec4 f = vec4(0.0);
vec2 q_10 = clamp(at.q, vec2(0.0), vec2(1.0));
vec4 _e10 = textureLod(_group_1_binding_2_fs, vec2(q_10), 0.0);
f = _e10;
float _e13 = f.x;
float _e19 = _group_0_binding_0_fs.photo.x;
f.x = (_e13 + length(((at.q - q_10) * vec2(_e19, 1.0))));
float _e27 = f.x;
f.x = (_e27 / at.k);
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
vec3 sparkle(vec2 uv_4) {
vec3 c_2 = vec3(0.0);
int l = 0;
float n = 0.0;
vec2 move = vec2(0.0);
float s_1 = 0.0;
float _e4 = _group_0_binding_0_fs.drift.z;
int kind = int((_e4 + 0.5));
if ((kind == 0)) {
return vec3(0.0);
}
float _e12 = ratio();
vec2 p_9 = (uv_4 * vec2(_e12, 1.0));
float _e21 = _group_0_binding_0_fs.bass;
float push = (1.0 + (0.6 * _e21));
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e304 = l;
l = (_e304 + 1);
}
loop_init_1 = false;
int _e28 = l;
if ((_e28 < 5)) {
} else {
break;
}
{
int _e31 = l;
float k_6 = float(_e31);
float z = (0.5 + (0.28 * k_6));
n = (5.0 + (3.0 * k_6));
move = vec2(0.0);
s_1 = 0.0;
if ((kind == 1)) {
float _e51 = _group_0_binding_0_fs.time;
float _e62 = _group_0_binding_0_fs.time;
move = ((vec2((0.012 * sin(((_e51 * 0.2) + k_6))), 0.012) * _e62) * z);
s_1 = 0.0016;
}
if ((kind == 2)) {
float _e70 = _group_0_binding_0_fs.time;
float _e84 = _group_0_binding_0_fs.time;
move = (vec2((0.02 * sin(((_e70 * 0.3) + (k_6 * 2.0)))), (-0.1 * z)) * _e84);
s_1 = 0.003;
n = (6.0 + (4.0 * k_6));
}
if ((kind == 4)) {
float _e95 = _group_0_binding_0_fs.time;
float _e107 = _group_0_binding_0_fs.time;
move = (vec2((0.03 * sin(((_e95 * 0.5) + k_6))), (0.12 * z)) * _e107);
s_1 = 0.002;
}
if ((kind == 5)) {
float _e117 = _group_0_binding_0_fs.time;
move = ((vec2(0.01, 0.006) * _e117) * z);
s_1 = 0.0022;
}
if ((kind == 3)) {
float _e143 = _group_0_binding_0_fs.time;
vec2 q_11 = (((p_9 + vec2((uv_4.y * 0.1), 0.0)) * vec2((38.0 + (14.0 * k_6)), (1.3 + (0.2 * k_6)))) + vec2((k_6 * 7.0), (-(_e143) * (1.9 + (0.5 * k_6)))));
float _e153 = hash(floor(q_11));
vec2 f_7 = (fract(q_11) - vec2(0.5));
vec3 _e158 = c_2;
c_2 = (_e158 + ((((vec3(0.75, 0.85, 1.0) * step(0.72, _e153)) * lisse(0.1, 0.0, abs(f_7.x))) * lisse(0.32, 0.0, abs(f_7.y))) * 0.16));
continue;
}
vec2 _e181 = move;
float _e183 = n;
vec2 q_12 = (((p_9 + _e181) * _e183) + vec2((k_6 * 17.3)));
vec2 id = floor(q_12);
float _e190 = hash(id);
if ((_e190 < 0.35)) {
continue;
}
float _e196 = hash((id + vec2(4.0)));
vec2 o_1 = ((vec2(_e190, _e196) - vec2(0.5)) * 0.6);
float _e209 = n;
float d_8 = (length(((fract(q_12) - vec2(0.5)) - o_1)) / _e209);
float _e211 = s_1;
float r_2 = (((_e211 * (0.5 + _e196)) * z) * push);
if ((d_8 > (r_2 * 9.0))) {
continue;
}
float v_3 = (lisse((r_2 * 1.3), (r_2 * 0.3), d_8) + (0.35 * exp(((-(d_8) / r_2) * 0.55))));
if ((kind == 4)) {
vec3 _e235 = c_2;
vec4 _e242 = _group_0_binding_0_fs.accent;
float _e247 = band(_e196);
c_2 = (_e235 + (((mix(vec3(1.0, 0.45, 0.12), _e242.xyz, 0.25) * v_3) * (0.5 + (1.2 * _e247))) * (0.3 + uv_4.y)));
} else {
if ((kind == 5)) {
vec3 _e260 = c_2;
vec4 _e263 = _group_0_binding_0_fs.accent;
float _e268 = _group_0_binding_0_fs.time;
float _e285 = band(_e196);
c_2 = (_e260 + (((_e263.xyz * v_3) * pow((0.5 + (0.5 * sin(((_e268 * (1.0 + (2.0 * _e196))) + (_e190 * 40.0))))), 3.0)) * (0.6 + (1.6 * _e285))));
} else {
vec3 _e292 = c_2;
c_2 = (_e292 + ((vec3(1.0) * v_3) * ((kind == 2) ? 0.75 : 0.34)));
}
}
}
}
vec3 _e306 = c_2;
return _e306;
}
vec2 glitch(vec2 uv_5, float force) {
float _e4 = _group_0_binding_0_fs.time;
float t_4 = floor((_e4 * 14.0));
float _e11 = hash(vec2(t_4, 1.0));
float y_1 = floor((uv_5.y * (8.0 + (30.0 * _e11))));
float _e19 = hash(vec2(y_1, t_4));
float _e29 = hash(vec2(y_1, (t_4 + 5.0)));
return (uv_5 + vec2(((((_e19 - 0.5) * step((1.0 - (0.5 * force)), _e29)) * 0.22) * force), 0.0));
}
vec3 tile(float i_1, vec2 q_2, float tall) {
int k_7 = (int((abs(i_1) + 0.5)) % 16);
float _e9 = px();
float l_1 = max((log2((_e9 / max(tall, 0.001))) + 10.0), 0.0);
float _e22 = _group_0_binding_0_fs.ground.y;
if ((float(k_7) >= _e22)) {
float a_7 = _group_0_binding_0_fs.photo.x;
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2((((q_2 - vec2(0.5)) * min(vec2((1.0 / a_7), a_7), vec2(1.0))) + vec2(0.5))), (l_1 + 1.0));
return _e45.xyz;
}
vec4 _e49 = textureLod(_group_1_binding_5_fs, vec3(q_2, k_7), l_1);
return _e49.xyz;
}
vec2 gem(int i_2) {
vec4 v_1 = vec4(0.0);
int c_13 = (i_2 / 2);
vec4 _e8 = _group_0_binding_0_fs.view[(c_13 % 4)];
v_1 = _e8;
if ((c_13 > 3)) {
vec4 _e17 = _group_0_binding_0_fs.before[(c_13 - 4)];
v_1 = _e17;
}
vec4 _e18 = v_1;
vec4 _e20 = v_1;
return (((i_2 % 2) == 0) ? _e20.xy : _e18.zw);
}
vec3 cut(highp sampler2D t_1, float a_3, vec2 q_3, float shape, vec2 mid, float span, float tall_1) {
vec2 cut_1 = (vec2(min((shape / a_3), 1.0), min((a_3 / shape), 1.0)) * span);
vec2 at_1 = (clamp(mid, (cut_1 * 0.5), (vec2(1.0) - (cut_1 * 0.5))) + (q_3 * cut_1));
float _e32 = lod(vec2(uvec2(textureSize(t_1, 0).xy)), (cut_1.y / max(tall_1, 0.001)));
vec4 _e33 = textureLod(t_1, vec2(at_1), _e32);
return _e33.xyz;
}
vec3 crop(vec2 q_4, float shape_1, vec2 mid_1, float span_1, float tall_2) {
float _e5 = relay();
float _e10 = _group_0_binding_0_fs.photo.x;
vec3 _e11 = cut(_group_1_binding_0_fs, _e10, q_4, shape_1, mid_1, span_1, tall_2);
if ((_e5 >= 1.0)) {
return _e11;
}
float d_9 = ((((_e5 * 1.3) - 0.15) - (q_4.x + 0.5)) - (0.1 * q_4.y));
float _e30 = _group_0_binding_0_fs.photo.y;
vec3 _e31 = cut(_group_1_binding_1_fs, _e30, q_4, shape_1, mid_1, span_1, tall_2);
vec4 _e38 = _group_0_binding_0_fs.accent;
return (mix(_e31, _e11, lisse(-0.02, 0.02, d_9)) + ((mix(_e38.xyz, vec3(1.0), 0.5) * exp((-(abs(d_9)) * 34.0))) * 0.7));
}
View view(vec2 uv0_, vec2 uv_6) {
float age = _group_0_binding_0_fs.look.z;
float force_1 = _group_0_binding_0_fs.look.y;
float _e20 = _group_0_binding_0_fs.bass;
float _e25 = _group_0_binding_0_fs.beat;
float zoom_2 = ((1.07 + (0.05 * min((age * 0.06), 1.0))) + (((0.02 * _e20) + (0.014 * _e25)) * force_1));
vec4 _e33 = _group_0_binding_0_fs.drift;
vec2 shift_1 = ((_e33.xy * 0.028) * (min((age * 0.05), 1.5) - 0.5));
float _e47 = _group_0_binding_0_fs.photo.x;
Place _e48 = place(uv_6, _e47, zoom_2, shift_1);
vec4 _e49 = contour(_e48);
vec4 _e52 = _group_0_binding_0_fs.accent;
vec4 _e56 = _group_0_binding_0_fs.second;
float _e58 = turn(_e49);
vec3 col_1 = mix(_e52.xyz, _e56.xyz, (1.0 - abs(((_e58 * 2.0) - 1.0))));
float _e67 = inside(_e49);
return View(uv0_, uv_6, _e48, _e49, _e67, col_1, zoom_2, shift_1, force_1);
}
int country(float s_2) {
float _e4 = _group_0_binding_0_fs.land.x;
float _e8 = _group_0_binding_0_fs.land.y;
float _e12 = _group_0_binding_0_fs.land.z;
return int((((s_2 > _e12) ? _e8 : _e4) + 0.5));
}
vec4 land(int k_2, float x_3, float s_3, float fine) {
vec3 c_3 = vec3(0.0);
float far = lisse(0.5, 0.08, fine);
vec2 g_1 = vec2(x_3, s_3);
switch(k_2) {
case 0: {
float _e15 = noise(((g_1 * vec2(0.16, 0.09)) + vec2(3.0)));
c_3 = mix(vec3(0.2, 0.36, 0.1), vec3(0.62, 0.52, 0.18), lisse(0.52, 0.6, _e15));
vec3 _e29 = c_3;
float _e42 = noise((g_1 * 7.0));
c_3 = (_e29 * ((0.86 + ((0.2 * step(0.5, fract((x_3 * 0.9)))) * far)) + ((0.22 * (_e42 - 0.5)) * far)));
vec2 _e53 = hash2_(floor((g_1 * 2.6)));
float bud = length(((fract((g_1 * 2.6)) - vec2(0.5)) - ((_e53 - vec2(0.5)) * 0.6)));
vec3 _e67 = c_3;
vec3 _e69 = hue(_e53.y);
return vec4(mix(_e67, mix(_e69, vec3(1.0), 0.35), ((lisse(0.16, 0.08, bud) * step(0.72, _e53.x)) * far)), 0.0);
}
case 1: {
float _e96 = _group_0_binding_0_fs.time;
float shore = (((abs(x_3) - 3.5) - (0.7 * sin((s_3 * 0.21)))) - (0.25 * sin(((_e96 * 0.9) + (s_3 * 0.5)))));
float _e112 = noise((g_1 * 9.0));
vec3 sand = (vec3(0.86, 0.74, 0.5) * (0.94 + ((0.12 * (_e112 - 0.5)) * far)));
float _e139 = _group_0_binding_0_fs.time;
float _e145 = noise(((g_1 * vec2(1.1, 2.3)) + (_e139 * vec2(0.4, 0.2))));
vec3 sea = (mix(vec3(0.16, 0.66, 0.66), vec3(0.03, 0.3, 0.5), lisse(0.0, 9.0, shore)) * (0.9 + ((0.35 * lisse(0.62, 0.86, _e145)) * far)));
float w = lisse(-0.05, 0.12, shore);
return vec4(mix(mix(sand, sea, w), vec3(0.92, 0.96, 0.95), (lisse(0.22, 0.0, abs((shore - 0.1))) * 0.75)), (0.55 * w));
}
case 2: {
vec2 e_3 = abs((fract((g_1 * vec2(0.9, 0.9))) - vec2(0.5)));
float slab = (lisse(0.47, 0.49, max(e_3.x, e_3.y)) * far);
float _e202 = noise((g_1 * 5.0));
return vec4(((vec3(0.27, 0.27, 0.29) * (1.0 - (0.35 * slab))) * (0.94 + (0.1 * _e202))), 0.16);
}
case 3: {
float _e214 = noise((g_1 * vec2(0.7, 0.5)));
vec2 _e221 = hash2_(floor(((g_1 * 1.7) + vec2(7.0))));
float spot = length(((fract(((g_1 * 1.7) + vec2(7.0))) - vec2(0.5)) - ((_e221 - vec2(0.5)) * 0.6)));
float _e249 = noise((g_1 * 6.0));
float _e269 = band(_e221.y);
return vec4(((mix(vec3(0.105, 0.145, 0.095), vec3(0.19, 0.16, 0.12), _e214) * (0.75 + ((0.5 * _e249) * far))) + (((((vec3(0.1, 0.85, 0.7) * lisse(0.13, 0.03, spot)) * step(0.8, _e221.x)) * _e269) * 1.6) * far)), 0.06);
}
default: {
vec2 v_4 = (g_1 * vec2(1.5, 1.2));
float row = floor(v_4.y);
vec2 q_13 = vec2((v_4.x + (0.5 * (row - 2.0 * trunc(row / 2.0)))), v_4.y);
vec2 e_4 = abs((fract(q_13) - vec2(0.5)));
float joint = (lisse(0.38, 0.47, max(e_4.x, e_4.y)) * far);
float _e308 = hash(floor(q_13));
return vec4(((vec3(0.22, 0.2, 0.25) * (0.8 + ((0.35 * _e308) * far))) * (1.0 - (0.45 * joint))), 0.12);
}
}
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
float h_4 = (_e0 - 0.04);
float _e11 = _group_0_binding_0_fs.sky.y;
return (exp(((-(h_4) * h_4) * 8.0)) * (1.0 - (0.8 * _e11)));
}
float bolt_age() {
float _e3 = _group_0_binding_0_fs.sky.w;
return (fract(_e3) * 64.0);
}
float flash() {
bool local_4 = false;
float _e0 = bolt_age();
if ((_e0 > 0.7)) {
return 0.0;
}
if ((_e0 > 0.08)) {
local_4 = (_e0 < 0.13);
} else {
local_4 = false;
}
bool _e15 = local_4;
return (exp((-(_e0) * 7.0)) * (_e15 ? 0.35 : 1.0));
}
vec3 ambient() {
vec3 c_4 = vec3(0.0);
float _e0 = day();
c_4 = mix(vec3(0.092, 0.118, 0.215), vec3(0.42, 0.5, 0.6), _e0);
vec3 _e11 = c_4;
float _e16 = dusk();
c_4 = mix(_e11, vec3(0.4, 0.27, 0.3), (0.45 * _e16));
vec3 _e20 = c_4;
float _e24 = _group_0_binding_0_fs.sky.y;
float _e35 = flash();
return ((_e20 * (1.0 - ((0.3 * _e24) * _e0))) + ((vec3(0.5, 0.56, 0.78) * _e35) * 0.9));
}
float is_night() {
float _e0 = day();
return (1.0 - _e0);
}
vec3 sunlight() {
float _e0 = high();
float warm = exp((-(max(_e0, 0.0)) * 3.4));
float _e16 = high();
float _e24 = _group_0_binding_0_fs.sky.y;
return ((mix(vec3(1.0, 0.95, 0.86), vec3(1.0, 0.56, 0.28), warm) * lisse(-0.1, 0.22, _e16)) * (1.0 - (0.88 * _e24)));
}
vec3 bright() {
vec3 _e0 = ambient();
float _e1 = is_night();
vec3 _e7 = sunlight();
return ((_e0 * (1.15 + (1.15 * _e1))) + (_e7 * 0.75));
}
vec3 air(float y, float side) {
vec3 c_5 = vec3(0.0);
float k_8 = pow(clamp((1.0 - y), 0.0, 1.0), 2.2);
float _e9 = day();
float _e10 = dusk();
c_5 = mix(mix(vec3(0.013, 0.024, 0.075), vec3(0.07, 0.092, 0.2), k_8), mix(vec3(0.12, 0.35, 0.78), vec3(0.6, 0.81, 0.96), k_8), _e9);
float _e34 = _group_0_binding_0_fs.sky.x;
float morning = step(_e34, 0.5);
vec3 low = mix(vec3(0.98, 0.45, 0.2), vec3(1.0, 0.62, 0.42), morning);
vec3 mid_2 = mix(vec3(0.55, 0.24, 0.42), vec3(0.66, 0.48, 0.62), morning);
vec3 _e55 = c_5;
vec3 _e56 = c_5;
c_5 = mix(_e55, mix(mix(_e56, mid_2, 0.55), low, ((k_8 * k_8) * (0.45 + (0.55 * side)))), (_e10 * lisse(1.25, 0.1, y)));
vec3 _e71 = c_5;
float g_2 = dot(_e71, vec3(0.3, 0.59, 0.11));
vec3 _e77 = c_5;
float _e90 = _group_0_binding_0_fs.sky.y;
return mix(_e77, (vec3(0.9, 0.97, 1.06) * ((g_2 * 0.62) + 0.012)), (_e90 * 0.92));
}
vec2 sun_at(float wide) {
float _e4 = _group_0_binding_0_fs.sky.x;
float _e10 = high();
return vec2((((_e4 - 0.5) * 3.2) * wide), ((_e10 * 0.56) + 0.03));
}
vec2 moon_at(float wide_1) {
float _e4 = _group_0_binding_0_fs.sky.x;
float h_5 = (fract((_e4 + 0.5)) - 0.5);
float _e13 = high();
return vec2(((h_5 * 2.6) * wide_1), ((-(_e13) * 0.42) + 0.03));
}
float bolt(vec2 d_1, float wide_2) {
bool local_5 = false;
float e = 0.0;
float _e2 = bolt_age();
if (!((_e2 > 0.55))) {
local_5 = (d_1.y < 0.0);
} else {
local_5 = true;
}
bool _e12 = local_5;
if (_e12) {
return 0.0;
}
float _e17 = _group_0_binding_0_fs.sky.w;
float n_2 = floor(_e17);
vec2 _e21 = hash2_(vec2(n_2, 3.0));
float x_5 = (((_e21.x - 0.5) * 1.7) * wide_2);
float _e31 = zigzag((d_1.y * 6.0), n_2);
float _e40 = zigzag((d_1.y * 23.0), (n_2 + 1.0));
float a_8 = ((x_5 + (0.16 * _e31)) + (0.05 * _e40));
e = abs((d_1.x - a_8));
float y_2 = (0.3 + (0.25 * _e21.y));
if ((d_1.y < y_2)) {
float _e55 = e;
float _e72 = zigzag((d_1.y * 19.0), (n_2 + 2.0));
e = min(_e55, (abs((((d_1.x - a_8) - (((y_2 - d_1.y) * (_e21.x - 0.35)) * 1.5)) - (0.06 * _e72))) * 1.7));
}
float _e80 = e;
float _e84 = e;
float _e92 = e;
float _e100 = flash();
return (((lisse(0.0042, 0.0008, _e80) + (0.35 * exp((-(_e84) * 55.0)))) + (0.1 * exp((-(_e92) * 9.0)))) * _e100);
}
vec3 heaven(vec2 d_2, float wide_3, float run) {
vec3 c_6 = vec3(0.0);
bool local_6 = false;
float y_3 = max(d_2.y, 0.0);
vec2 _e6 = sun_at(wide_3);
float to_sun = length((d_2 - _e6));
float side_1 = exp(((-(abs((d_2.x - _e6.x))) * 1.1) / max(wide_3, 0.3)));
vec3 _e20 = air(y_3, side_1);
c_6 = _e20;
float _e22 = day();
float night = (1.0 - _e22);
float _e28 = _group_0_binding_0_fs.sky.y;
float clear = (1.0 - _e28);
if ((night > 0.05)) {
local_6 = (clear > 0.05);
} else {
local_6 = false;
}
bool _e38 = local_6;
if (_e38) {
vec2 q_14 = ((d_2 * 46.0) + vec2((run * 0.15), 0.0));
vec2 id_1 = floor(q_14);
vec2 _e47 = hash2_(id_1);
if ((_e47.x > 0.8)) {
vec2 _e54 = hash2_((id_1 + vec2(5.0)));
vec2 o_2 = ((_e54 - vec2(0.5)) * 0.6);
vec3 _e60 = c_6;
float _e81 = _group_0_binding_0_fs.time;
float _e99 = band(_e47.y);
c_6 = (_e60 + (((((((vec3(0.8, 0.88, 1.0) * lisse((0.02 + (0.09 * _e47.y)), 0.0, length(((fract(q_14) - vec2(0.5)) - o_2)))) * (0.45 + (0.55 * sin(((_e81 * (1.0 + (2.0 * _e47.y))) + (_e47.x * 90.0)))))) * (0.35 + (0.75 * _e99))) * night) * night) * clear) * lisse(0.02, 0.35, y_3)));
}
}
vec3 _e113 = sunlight();
vec3 _e114 = c_6;
float _e123 = high();
float _e135 = high();
c_6 = mix(_e114, mix(vec3(1.12, 1.04, 0.74), vec3(1.15, 0.58, 0.26), exp((-(max(_e123, 0.0)) * 3.4))), ((lisse(0.041, 0.036, to_sun) * clear) * lisse(-0.1, 0.05, _e135)));
vec3 _e141 = c_6;
float _e158 = _group_0_binding_0_fs.beat;
c_6 = (_e141 + (((_e113 * ((0.3 * exp((-(to_sun) * 5.0))) + (0.16 * exp((-(to_sun) * 1.6))))) * (1.0 + (0.08 * _e158))) * clear));
vec2 _e166 = moon_at(wide_3);
vec2 m = (d_2 - _e166);
float l_2 = length(m);
if ((l_2 < 0.6)) {
float bite = length((m - vec2(0.02, 0.012)));
float face = (lisse(0.044, 0.041, l_2) * lisse(0.03, 0.04, (bite + 0.004)));
vec3 _e185 = c_6;
float _e192 = noise((m * 70.0));
float _e210 = _group_0_binding_0_fs.sky.y;
c_6 = (_e185 + (((vec3(0.95, 0.93, 0.84) * ((face * (0.8 + (0.2 * _e192))) + (0.13 * exp((-(l_2) * 9.0))))) * night) * (1.0 - (0.85 * _e210))));
}
float _e230 = _group_0_binding_0_fs.time;
vec2 q_15 = (((vec2(d_2.x, 0.0) / vec2((0.42 + y_3))) * 1.05) + vec2(((run * 0.35) + (_e230 * 0.014)), (y_3 * 3.4)));
float _e243 = fbm(((q_15 * 1.35) + vec2(5.0)));
float _e247 = _group_0_binding_0_fs.sky.y;
float cover = mix(0.66, 0.3, _e247);
float _e259 = _group_0_binding_0_fs.sky.y;
float k_9 = (lisse(cover, (cover + 0.22), _e243) * lisse(0.0, 0.1, ((y_3 + 0.02) + (0.1 * _e259))));
if ((k_9 > 0.0)) {
float _e282 = noise((((q_15 * 2.7) + (normalize(((_e6 - d_2) + vec2(0.001))) * 0.22)) + vec2(5.0)));
float lit = clamp((0.62 + ((_e243 - _e282) * 0.9)), 0.0, 1.3);
float _e299 = day();
vec3 g_3 = mix(vec3(0.045, 0.054, 0.09), vec3(0.93, 0.95, 0.99), _e299);
float _e305 = day();
float _e314 = _group_0_binding_0_fs.sky.y;
float _e318 = _group_0_binding_0_fs.sky.z;
vec3 body = mix(g_3, (vec3(0.42, 0.46, 0.53) * (0.1 + (0.9 * _e305))), (_e314 * (0.55 + (0.45 * _e318))));
vec3 _e325 = c_6;
float _e334 = dusk();
vec3 _e338 = air(0.0, side_1);
float _e339 = dusk();
c_6 = mix(_e325, (((body * (0.62 + (0.46 * lit))) + (((_e113 * 0.35) * lit) * _e334)) + ((_e338 * _e339) * 0.35)), (k_9 * 0.94));
}
float _e347 = bolt(d_2, wide_3);
vec3 _e348 = c_6;
float _e361 = flash();
float _e369 = _group_0_binding_0_fs.sky.w;
vec2 _e373 = hash2_(vec2(floor(_e369), 3.0));
return ((_e348 + ((vec3(0.8, 0.86, 1.0) * _e347) * 1.3)) + ((vec3(0.42, 0.48, 0.7) * _e361) * (0.22 + ((0.45 * k_9) * exp((-(abs((d_2.x - (((_e373.x - 0.5) * 1.7) * wide_3)))) * 1.4))))));
}
vec3 rainbow(vec2 d_3) {
bool local_7 = false;
float _e4 = _group_0_binding_0_fs.land.w;
float _e8 = _group_0_binding_0_fs.sky.z;
float _e12 = day();
float _e17 = _group_0_binding_0_fs.sky.y;
float _e25 = _group_0_binding_0_fs.land.w;
float k_10 = ((((_e4 * (1.0 - _e8)) * _e12) * lisse(0.95, 0.55, _e17)) * lisse(0.02, 0.35, _e25));
if ((k_10 < 0.01)) {
return vec3(0.0);
}
float r_3 = ((length((d_3 - vec2(-0.35, -0.35))) - 0.92) / 0.1);
if (!((r_3 < 0.0))) {
local_7 = (r_3 > 1.0);
} else {
local_7 = true;
}
bool _e51 = local_7;
if (_e51) {
return vec3(0.0);
}
vec3 _e58 = hue((0.8 * (1.0 - r_3)));
return (((_e58 * sin((r_3 * 3.1416))) * 0.26) * k_10);
}
float relief(int k_3, float x_4) {
bool local_8 = false;
switch(k_3) {
case 0: {
float i_12 = floor((x_4 * 11.0));
float _e7 = hash(vec2(i_12, 3.0));
float e_5 = (fract((x_4 * 11.0)) - 0.5);
float _e17 = noise(vec2((x_4 * 1.3), 1.0));
return ((0.03 + (0.07 * _e17)) + (((0.016 * step(0.45, _e7)) * sqrt(max((1.0 - ((4.0 * e_5) * e_5)), 0.0))) * _e7));
}
case 1: {
float c_14 = ((x_4 * 0.42) + 0.3);
float i_13 = floor(c_14);
float _e44 = hash(vec2(i_13, 5.0));
float e_6 = (((fract(c_14) - 0.3) - (0.4 * _e44)) / 0.42);
float _e67 = noise(vec2((x_4 * 14.0), 2.0));
return max(0.004, ((((0.1 + (0.11 * _e44)) * exp((-(abs(e_6)) * 5.5))) + (0.012 * _e67)) - 0.024));
}
case 2: {
float i_14 = floor((x_4 * 7.0));
vec2 _e80 = hash2_(vec2(i_14, 7.0));
float e_7 = abs((fract((x_4 * 7.0)) - 0.5));
return (((0.045 + ((0.17 * _e80.x) * _e80.x)) + ((0.03 * step(0.75, _e80.y)) * step(e_7, 0.03))) + ((0.018 * step(0.6, _e80.y)) * step(e_7, 0.22)));
}
case 3: {
float i_15 = floor((x_4 * 13.0));
float _e117 = hash(vec2(i_15, 9.0));
float e_8 = (1.0 - (2.0 * abs((fract((x_4 * 13.0)) - 0.5))));
float _e132 = noise(vec2((x_4 * 1.9), 4.0));
return ((0.04 + (0.055 * _e132)) + (((0.022 + (0.04 * _e117)) * e_8) * (0.8 + (0.2 * step(0.5, fract((e_8 * 4.0)))))));
}
default: {
float i_16 = floor((x_4 * 4.2));
vec2 _e158 = hash2_(vec2(i_16, 13.0));
float e_9 = abs((fract((x_4 * 4.2)) - 0.5));
float wall = ((0.05 + (0.03 * _e158.y)) + (0.008 * step(0.5, fract((x_4 * 46.0)))));
if (!((_e158.x < 0.45))) {
local_8 = (e_9 > 0.17);
} else {
local_8 = true;
}
bool _e187 = local_8;
if (_e187) {
return wall;
}
float t_5 = (0.075 + (0.085 * _e158.y));
return max(wall, ((t_5 + ((0.17 - e_9) * 0.52)) + (0.01 * step(e_9, 0.012))));
}
}
}
vec3 foliage(int k_4) {
switch(k_4) {
case 0: {
return vec3(0.18, 0.34, 0.13);
}
case 1: {
return vec3(0.12, 0.36, 0.25);
}
case 2: {
return vec3(0.24, 0.27, 0.34);
}
case 3: {
return vec3(0.06, 0.095, 0.085);
}
default: {
return vec3(0.16, 0.13, 0.2);
}
}
}
vec3 fog() {
vec3 _e2 = air(0.03, 0.5);
float _e3 = is_night();
return (_e2 * (1.0 + (1.1 * _e3)));
}
vec3 faraway(vec2 d_4, float wide_4, float run_1) {
vec3 c_7 = vec3(0.0);
vec3 g = vec3(0.0);
bool local_9 = false;
vec3 _e5 = heaven(d_4, wide_4, (run_1 * 0.12));
float _e6 = is_night();
vec3 _e12 = rainbow(d_4);
c_7 = ((_e5 * (1.0 + (1.1 * _e6))) + _e12);
if ((d_4.y > 0.33)) {
vec3 _e18 = c_7;
return _e18;
}
float _e24 = _group_0_binding_0_fs.land.z;
float _e25 = slip(13.0, 5.0, _e24);
float x_6 = (d_4.x + (run_1 * 0.22));
float _e33 = _group_0_binding_0_fs.land.x;
int a_9 = int((_e33 + 0.5));
float _e40 = _group_0_binding_0_fs.land.y;
int b_3 = int((_e40 + 0.5));
float _e54 = band((abs(((fract((x_6 * 0.31)) * 2.0) - 1.0)) * 0.8));
float _e60 = _group_0_binding_0_fs.look.y;
float breath = (1.0 + ((0.22 * _e54) * _e60));
float _e64 = relief(a_9, x_6);
float ha = ((_e64 * (1.0 - _e25)) * breath);
float _e71 = relief(b_3, (x_6 + 40.0));
float hb = ((_e71 * _e25) * breath);
int k_11 = ((hb >= ha) ? b_3 : a_9);
float h_6 = max(ha, hb);
float s_5 = lisse(0.0012, -0.0012, (d_4.y - h_6));
if ((s_5 > 0.0)) {
vec3 _e84 = foliage(k_11);
vec3 _e85 = bright();
g = ((_e84 * _e85) * (0.75 + ((0.45 * d_4.y) / h_6)));
vec3 _e95 = g;
vec3 _e96 = fog();
g = mix(_e95, _e96, (0.36 + (0.3 * lisse(h_6, 0.0, d_4.y))));
if (!((k_11 == 2))) {
local_9 = (k_11 == 4);
} else {
local_9 = true;
}
bool _e113 = local_9;
if (_e113) {
vec2 w_1 = vec2((x_6 * ((k_11 == 2) ? 84.0 : 54.0)), (d_4.y * 92.0));
vec2 i_17 = floor(w_1);
vec2 _e128 = hash2_((i_17 + vec2(3.0)));
vec2 e_10 = abs((fract(w_1) - vec2(0.5)));
float on = ((step(((k_11 == 2) ? 0.62 : 0.9), _e128.x) * lisse(0.36, 0.26, max(e_10.x, e_10.y))) * step(d_4.y, (h_6 - 0.012)));
vec3 _e153 = g;
vec3 _e159 = tint(_e128.y);
float _e163 = is_night();
float _e170 = band(_e128.y);
g = (_e153 + ((((mix(vec3(1.0, 0.72, 0.38), _e159, 0.45) * on) * (0.15 + (0.85 * _e163))) * (0.15 + (0.9 * _e170))) * 0.7));
}
if ((k_11 >= 3)) {
vec3 _e181 = g;
vec3 _e182 = fog();
g = mix(_e181, (_e182 + vec3(0.02, 0.03, 0.03)), (0.55 * exp((-(d_4.y) * 34.0))));
}
vec3 _e196 = c_7;
vec3 _e197 = g;
c_7 = mix(_e196, _e197, s_5);
}
vec3 _e199 = c_7;
return _e199;
}
float cutout(float d_5, float f_3) {
return clamp((0.5 - ((d_5 / f_3) * 0.5)), 0.0, 1.0);
}
float limb(vec2 p_5, vec2 a_4, vec2 b_1, float r0_, float r1_) {
vec2 e_11 = (b_1 - a_4);
float t_6 = clamp((dot((p_5 - a_4), e_11) / dot(e_11, e_11)), 0.0, 1.0);
return (length(((p_5 - a_4) - (e_11 * t_6))) - mix(r0_, r1_, t_6));
}
vec4 landmark(int k_5, vec2 q_5, vec2 h_3, float f_4) {
bool local_10 = false;
bool local_11 = false;
vec3 c_8 = vec3(0.0);
float a_5 = 0.0;
vec2 e_1 = vec2(0.0);
float d_6 = 0.0;
if (!((abs(q_5.x) > 0.5))) {
local_10 = (q_5.y < -(f_4));
} else {
local_10 = true;
}
bool _e15 = local_10;
if (!(_e15)) {
local_11 = (q_5.y > 1.02);
} else {
local_11 = true;
}
bool _e23 = local_11;
if (_e23) {
return vec4(0.0);
}
vec3 _e26 = bright();
float _e27 = is_night();
switch(k_5) {
case 0: {
if ((h_3.x < 0.66)) {
float _e38 = _group_0_binding_0_fs.time;
float _e50 = _group_0_binding_0_fs.bass;
float sway = ((0.012 * sin(((_e38 * 1.4) + (h_3.y * 30.0)))) * (0.4 + _e50));
vec2 e_12 = (q_5 - vec2(sway, 0.6));
float _e62 = noise(((e_12 * 8.0) + (h_3 * 40.0)));
float _e68 = noise(((e_12 * 30.0) + (h_3 * 9.0)));
float crown = (((length((e_12 * vec2(1.0, 0.86))) - 0.27) - (0.14 * (_e62 - 0.5))) - (0.06 * (_e68 - 0.5)));
float _e93 = limb(q_5, vec2(0.0), vec2(0.0, 0.45), 0.034, 0.02);
float _e94 = cutout(_e93, f_4);
a_5 = _e94;
c_8 = (vec3(0.24, 0.16, 0.1) * _e26);
float _e100 = cutout(crown, f_4);
vec3 season = mix(vec3(0.34, 0.5, 0.14), vec3(0.7, 0.46, 0.12), step(0.82, h_3.y));
vec3 _e113 = c_8;
c_8 = mix(_e113, (mix((season * 0.28), season, clamp(((0.5 + (1.1 * e_12.y)) + (0.8 * (_e68 - 0.5))), 0.0, 1.0)) * _e26), _e100);
float _e132 = a_5;
a_5 = max(_e132, _e100);
} else {
if ((h_3.x < 0.83)) {
float _e149 = cutout(max(((abs(q_5.x) - 0.105) + (0.1 * q_5.y)), (q_5.y - 0.56)), f_4);
a_5 = _e149;
c_8 = ((vec3(0.78, 0.74, 0.66) * (0.8 + (0.9 * q_5.x))) * _e26);
float _e169 = box((q_5 - vec2(0.0, 0.07)), vec2(0.026, 0.07), 0.01);
float _e170 = cutout(_e169, f_4);
vec3 _e171 = c_8;
c_8 = mix(_e171, (vec3(0.3, 0.18, 0.1) * _e26), _e170);
float _e181 = _group_0_binding_0_fs.go.x;
mat2x2 _e188 = rot(((_e181 * 0.12) + (h_3.y * 6.0)));
vec2 e_13 = (_e188 * (q_5 - vec2(0.0, 0.56)));
vec2 g_4 = abs(e_13);
float blade = max(((min(g_4.x, g_4.y) - 0.016) - ((0.03 * step(0.1, max(g_4.x, g_4.y))) * step(0.0, ((e_13.x * e_13.y) * (g_4.x - g_4.y))))), (max(g_4.x, g_4.y) - 0.4));
float _e224 = cutout(blade, f_4);
vec3 _e225 = c_8;
c_8 = mix(_e225, (vec3(0.88, 0.83, 0.74) * _e26), _e224);
float _e232 = a_5;
a_5 = max(_e232, _e224);
} else {
float _e242 = box((q_5 - vec2(0.0, 0.13)), vec2(0.25, 0.14), 0.002);
float roof = max((((abs(q_5.x) * 0.62) + q_5.y) - 0.465), (0.255 - q_5.y));
float _e255 = cutout(_e242, f_4);
float _e256 = cutout(roof, f_4);
a_5 = max(_e255, _e256);
c_8 = (mix((vec3(0.6, 0.17, 0.12) * (0.86 + (0.18 * step(0.5, fract((q_5.x * 26.0)))))), vec3(0.3, 0.26, 0.26), step(0.255, q_5.y)) * _e26);
float _e290 = box((q_5 - vec2(0.0, 0.09)), vec2(0.08, 0.09), 0.0);
vec3 _e291 = c_8;
float _e314 = cutout(min((abs(_e290) - 0.007), max((abs((abs(q_5.x) - (abs((q_5.y - 0.09)) * 0.89))) - 0.006), _e290)), f_4);
c_8 = mix(_e291, (vec3(0.92, 0.88, 0.8) * _e26), _e314);
float hole = (length((q_5 - vec2(0.0, 0.32))) - 0.03);
vec3 _e323 = c_8;
float _e334 = _group_0_binding_0_fs.beat;
float _e341 = cutout(hole, f_4);
c_8 = mix(_e323, ((vec3(0.12) * _e26) + ((vec3(1.0, 0.75, 0.4) * _e27) * (0.4 + (0.6 * _e334)))), _e341);
}
}
break;
}
case 1: {
if ((h_3.x < 0.78)) {
float bow = ((h_3.y - 0.5) * 0.36);
float x_7 = (((bow * q_5.y) * q_5.y) / 0.47);
float _e370 = cutout(max(((abs((q_5.x - x_7)) - 0.024) + (0.01 * q_5.y)), (q_5.y - 0.69)), f_4);
a_5 = _e370;
c_8 = (((vec3(0.52, 0.38, 0.24) * (0.8 + (0.25 * step(0.4, fract((q_5.y * 26.0)))))) * (1.0 + (6.0 * (q_5.x - x_7)))) * _e26);
e_1 = (q_5 - vec2(bow, 0.69));
float _e400 = _group_0_binding_0_fs.time;
float _e412 = _group_0_binding_0_fs.bass;
mat2x2 _e416 = rot(((0.1 * sin(((_e400 * 1.1) + (h_3.y * 20.0)))) * (0.5 + _e412)));
vec2 _e417 = e_1;
e_1 = (_e416 * _e417);
float _e420 = e_1.y;
float _e422 = e_1.x;
float _e426 = e_1.x;
e_1.y = (_e420 + ((1.15 * _e422) * _e426));
vec2 _e429 = e_1;
float l_3 = length(_e429);
float _e432 = e_1.y;
float _e434 = e_1.x;
float t_7 = atan(_e432, _e434);
float leaf = ((l_3 - (0.37 * pow(abs(cos(((t_7 * 3.5) + h_3.y))), 0.55))) - (0.03 * (fract((l_3 * 34.0)) - 0.5)));
float _e455 = cutout(leaf, f_4);
float _e457 = e_1.y;
float b_4 = (_e455 * step(-0.24, _e457));
vec3 _e461 = c_8;
float _e471 = e_1.y;
c_8 = mix(_e461, (mix(vec3(0.08, 0.27, 0.12), vec3(0.38, 0.62, 0.2), clamp(((0.55 + (1.5 * _e471)) + (0.5 * (l_3 - 0.2))), 0.0, 1.0)) * _e26), b_4);
float _e487 = a_5;
a_5 = max(_e487, b_4);
float _e501 = cutout((length(vec2((abs((q_5.x - bow)) - 0.022), (q_5.y - 0.665))) - 0.021), f_4);
vec3 _e502 = c_8;
c_8 = mix(_e502, (vec3(0.36, 0.22, 0.12) * _e26), _e501);
float _e509 = a_5;
a_5 = max(_e509, _e501);
} else {
vec2 e_14 = (q_5 - vec2(0.0, 0.36));
float _e523 = cutout(max((abs(q_5.x) - 0.01), (q_5.y - 0.52)), f_4);
a_5 = _e523;
c_8 = (vec3(0.85) * _e26);
float dome = max((length((e_14 * vec2(1.0, 1.35))) - 0.26), -(e_14.y));
float _e537 = cutout(dome, f_4);
vec3 _e538 = c_8;
vec3 _e544 = hue(h_3.y);
c_8 = mix(_e538, (((fract(((atan(e_14.x, (e_14.y + 0.16)) * 2.6) + 0.25)) < 0.5) ? mix(_e544, vec3(1.0), 0.15) : vec3(0.95, 0.93, 0.88)) * _e26), _e537);
float _e564 = a_5;
a_5 = max(_e564, _e537);
float _e574 = box((q_5 - vec2(0.16, 0.022)), vec2(0.15, 0.02), 0.008);
float _e575 = cutout(_e574, f_4);
vec3 _e576 = c_8;
vec3 _e578 = tint(h_3.y);
c_8 = mix(_e576, (_e578 * _e26), _e575);
float _e581 = a_5;
a_5 = max(_e581, _e575);
}
break;
}
case 2: {
float wide_6 = (0.33 + (0.15 * h_3.x));
float tall_3 = (0.42 + (0.54 * h_3.y));
float d_10 = max((abs(q_5.x) - wide_6), (q_5.y - tall_3));
float _e599 = cutout(d_10, f_4);
float _e611 = cutout(max((abs((q_5.x - 0.1)) - 0.006), ((q_5.y - tall_3) - 0.05)), f_4);
a_5 = max(_e599, _e611);
vec2 g_5 = vec2((((q_5.x + wide_6) / wide_6) * 3.5), (q_5.y * 19.0));
vec2 i_18 = floor(g_5);
vec2 e_15 = abs((fract(g_5) - vec2(0.5)));
vec2 _e632 = hash2_((i_18 + floor((h_3 * 90.0))));
float glass = (((lisse((0.37 + (f_4 * 9.0)), 0.31, e_15.x) * lisse((0.36 + (f_4 * 12.0)), 0.28, e_15.y)) * step(0.055, q_5.y)) * step(q_5.y, (tall_3 - 0.03)));
vec3 _e664 = hue((h_3.x * 3.0));
vec3 wall_1 = (mix(vec3(0.44, 0.4, 0.4), _e664, 0.18) * _e26);
float _e672 = band(_e632.y);
float on_1 = ((step(0.42, _e632.x) * (0.18 + (0.95 * _e672))) * (0.1 + (0.95 * _e27)));
vec3 _e689 = air((0.35 + (0.4 * q_5.y)), 0.5);
vec3 _e697 = tint(_e632.y);
c_8 = mix(wall_1, ((_e689 * 0.65) + (mix(vec3(1.0, 0.76, 0.44), _e697, (0.35 * step(0.6, _e632.y))) * on_1)), glass);
float _e719 = box((q_5 - vec2(((h_3.y - 0.5) * wide_6), (tall_3 * 0.62))), vec2(0.03, 0.13), 0.01);
if ((h_3.x > 0.35)) {
float _e737 = hash(floor(vec2((q_5.x * 60.0), (q_5.y * 78.0))));
float glyph = (step(0.35, fract((q_5.y * 26.0))) * step(0.3, _e737));
vec3 _e741 = c_8;
vec3 _e745 = hue(h_3.x);
float _e750 = _group_0_binding_0_fs.beat;
float _e759 = cutout(_e719, f_4);
c_8 = mix(_e741, mix(vec3(0.05), _e745, (0.2 + ((0.8 * glyph) * (0.3 + (0.7 * _e750))))), (_e759 * step(q_5.y, tall_3)));
vec3 _e764 = c_8;
vec3 _e766 = hue(h_3.x);
c_8 = (_e764 + (((_e766 * exp((-(max(_e719, 0.0)) * 26.0))) * 0.3) * _e27));
}
vec3 _e778 = c_8;
vec3 _e782 = tint(h_3.x);
float _e786 = _group_0_binding_0_fs.level1_.y;
c_8 = mix(_e778, mix(vec3(0.06), (_e782 * (0.4 + (0.6 * _e786))), (0.25 + (0.6 * _e27))), (step(q_5.y, 0.045) * step(0.1, fract((q_5.x * 9.0)))));
break;
}
case 3: {
float s_6 = ((h_3.x > 0.5) ? 1.0 : -1.0);
vec2 p_10 = vec2((q_5.x * s_6), q_5.y);
float w_2 = (0.02 * sin(((q_5.y * 14.0) + (h_3.y * 20.0))));
vec2 e_16 = (p_10 - vec2(w_2, 0.0));
float _e838 = limb(e_16, vec2(0.0), vec2(0.03, 0.52), 0.052, 0.026);
d_6 = _e838;
float _e840 = d_6;
float _e849 = limb(e_16, vec2(0.03, 0.5), vec2(-0.1, 0.93), 0.026, 0.004);
d_6 = min(_e840, _e849);
float _e851 = d_6;
float _e860 = limb(e_16, vec2(0.03, 0.5), vec2(0.27, 0.82), 0.024, 0.004);
d_6 = min(_e851, _e860);
float _e862 = d_6;
float _e871 = limb(e_16, vec2(0.02, 0.36), vec2(-0.3, 0.62), 0.022, 0.004);
d_6 = min(_e862, _e871);
float _e873 = d_6;
float _e882 = limb(e_16, vec2(-0.17, 0.52), vec2(-0.2, 0.76), 0.012, 0.003);
d_6 = min(_e873, _e882);
float _e884 = d_6;
float _e893 = limb(e_16, vec2(0.16, 0.67), vec2(0.36, 0.66), 0.012, 0.003);
d_6 = min(_e884, _e893);
float _e895 = d_6;
float _e904 = limb(e_16, vec2(-0.03, 0.71), vec2(0.1, 0.9), 0.012, 0.003);
d_6 = min(_e895, _e904);
float _e906 = d_6;
float _e915 = limb(e_16, vec2(0.0, 0.03), vec2(0.15, -0.01), 0.03, 0.008);
d_6 = min(_e906, _e915);
float _e917 = d_6;
float _e926 = limb(e_16, vec2(0.0, 0.03), vec2(-0.15, -0.01), 0.03, 0.008);
d_6 = min(_e917, _e926);
float _e928 = d_6;
float _e929 = cutout(_e928, f_4);
a_5 = _e929;
float _e938 = noise((q_5 * vec2(60.0, 9.0)));
float _e952 = d_6;
c_8 = (((vec3(0.19, 0.16, 0.15) * (0.6 + (0.8 * _e938))) * (vec3(0.35) + _e26)) + (vec3(0.04, 0.05, 0.08) * lisse(-0.012, 0.0, _e952)));
vec2 o_3 = vec2((abs((e_16.x - 0.012)) - 0.017), (e_16.y - 0.27));
float _e970 = _group_0_binding_0_fs.beat;
float eye = (length((o_3 * vec2(1.0, (1.0 / max((0.25 + (0.9 * _e970)), 0.1))))) - 0.0095);
vec3 _e985 = c_8;
vec3 _e991 = hue(h_3.y);
float _e996 = _group_0_binding_0_fs.beat;
float _e1002 = cutout(eye, f_4);
c_8 = mix(_e985, (mix(vec3(0.55, 1.0, 0.35), _e991, 0.4) * (0.6 + (0.6 * _e996))), (_e1002 * step(0.25, h_3.y)));
float cap = length(((q_5 - vec2((0.24 * s_6), 0.045)) * vec2(1.0, 1.5)));
float _e1024 = cutout(max((cap - 0.04), (0.03 - q_5.y)), f_4);
vec3 _e1025 = c_8;
float _e1033 = _group_0_binding_0_fs.level1_.y;
c_8 = mix(_e1025, (vec3(0.25, 0.95, 0.85) * (0.35 + (0.65 * _e1033))), _e1024);
float _e1040 = a_5;
a_5 = max(_e1040, _e1024);
float _e1051 = box((q_5 - vec2((0.24 * s_6), 0.015)), vec2(0.009, 0.018), 0.0);
float _e1052 = cutout(_e1051, f_4);
vec3 _e1053 = c_8;
c_8 = mix(_e1053, (vec3(0.55, 0.6, 0.55) * (vec3(0.3) + _e26)), (_e1052 * (1.0 - _e1024)));
float _e1066 = a_5;
a_5 = max(_e1066, _e1052);
break;
}
default: {
if ((h_3.x < 0.62)) {
float tall_4 = (0.5 + (0.12 * h_3.y));
float body_1 = max((abs(q_5.x) - 0.135), (q_5.y - tall_4));
float roof_1 = max(((abs(q_5.x) - (((0.98 - q_5.y) * 0.165) / (0.98 - tall_4))) * 0.93), (tall_4 - q_5.y));
vec2 side_2 = vec2((abs(q_5.x) - 0.155), q_5.y);
float pin = min(max((abs(side_2.x) - 0.022), ((side_2.y - tall_4) - 0.02)), max(((abs(side_2.x) - (((tall_4 + 0.17) - side_2.y) * 0.17)) * 0.95), ((tall_4 + 0.02) - side_2.y)));
float d_11 = min(min(body_1, roof_1), pin);
float _e1133 = cutout(d_11, f_4);
float _e1154 = cutout(max(min((abs(q_5.x) - 0.005), max((abs(q_5.x) - 0.018), (abs((q_5.y - 1.0)) - 0.004))), (q_5.y - 1.015)), f_4);
a_5 = max(_e1133, _e1154);
float row_1 = floor((q_5.y * 34.0));
vec2 brick = abs((fract(vec2(((q_5.x * 17.0) + (0.5 * (row_1 - 2.0 * trunc(row_1 / 2.0)))), (q_5.y * 34.0))) - vec2(0.5)));
c_8 = (((mix(vec3(0.34, 0.31, 0.38), vec3(0.17, 0.16, 0.24), step(tall_4, q_5.y)) * (0.86 + (0.14 * step(max(brick.x, brick.y), 0.44)))) * (1.0 + (0.8 * q_5.x))) * _e26);
vec2 g_6 = vec2(abs(q_5.x), (q_5.y - 0.27));
float ogive = ((g_6.y > 0.0) ? (length((g_6 - vec2(-0.052, 0.0))) - 0.104) : max((g_6.x - 0.052), (-(g_6.y) - 0.12)));
vec2 t_8 = floor(vec2((q_5.x * 44.0), (q_5.y * 30.0)));
vec2 _e1242 = hash2_((t_8 + floor((h_3 * 50.0))));
float lead = max(abs((fract((q_5.x * 44.0)) - 0.5)), abs((fract((q_5.y * 30.0)) - 0.5)));
vec3 _e1259 = hue(_e1242.x);
vec3 _e1261 = tint(_e1242.y);
float _e1265 = band(_e1242.y);
vec3 glass_1 = ((mix(_e1259, _e1261, 0.4) * (0.22 + (0.95 * _e1265))) * (0.45 + (0.55 * _e27)));
vec3 _e1276 = c_8;
float _e1281 = cutout((ogive - 0.01), f_4);
c_8 = mix(_e1276, vec3(0.05), _e1281);
vec3 _e1283 = c_8;
float _e1287 = cutout(ogive, f_4);
c_8 = mix(_e1283, (glass_1 * step(lead, 0.42)), _e1287);
vec3 _e1289 = c_8;
c_8 = (_e1289 + (((glass_1 * exp((-(max(ogive, 0.0)) * 30.0))) * 0.22) * _e27));
} else {
float stone = ((q_5.y > 0.17) ? (length((q_5 - vec2(0.0, 0.17))) - 0.085) : max((abs(q_5.x) - 0.085), -(q_5.y)));
float bars = max(min(max(((abs((fract((q_5.x * 13.0)) - 0.5)) / 13.0) - 0.007), ((q_5.y - 0.25) - (0.012 * step(abs((fract((q_5.x * 13.0)) - 0.5)), 0.2)))), (min(abs((q_5.y - 0.2)), abs((q_5.y - 0.06))) - 0.007)), (0.1 - abs(q_5.x)));
float cross_ = min(max((abs((q_5.x - 0.3)) - 0.016), (q_5.y - 0.44)), max((abs((q_5.x - 0.3)) - 0.075), (abs((q_5.y - 0.34)) - 0.016)));
float _e1387 = cutout(stone, f_4);
float _e1388 = cutout(bars, f_4);
float _e1389 = cutout(cross_, f_4);
a_5 = max(_e1387, max(_e1388, _e1389));
float _e1402 = noise((q_5 * 60.0));
float _e1408 = cutout(stone, f_4);
float _e1409 = cutout(cross_, f_4);
c_8 = (mix(vec3(0.08, 0.08, 0.1), (vec3(0.44, 0.44, 0.48) * (0.8 + (0.3 * _e1402))), max(_e1408, _e1409)) * _e26);
float _e1415 = _group_0_binding_0_fs.time;
float flame = (length(((q_5 - vec2(0.0, (0.045 + (0.006 * sin((_e1415 * 9.0)))))) * vec2(1.0, 0.55))) - 0.012);
vec3 _e1433 = c_8;
float _e1438 = cutout(flame, f_4);
c_8 = (_e1433 + ((vec3(1.0, 0.62, 0.22) * ((_e1438 * 1.1) + (0.35 * exp((-(max(flame, 0.0)) * 26.0))))) * (0.4 + (0.6 * _e27))));
}
break;
}
}
vec3 _e1457 = c_8;
float _e1458 = a_5;
return vec4(_e1457, _e1458);
}
vec3 vista(vec2 d_7, float wide_5, float run_2, float grown) {
vec3 c_9 = vec3(0.0);
if ((d_7.y < 0.0)) {
float z_1 = (0.16 / (0.02 - d_7.y));
float _e19 = noise(vec2(((d_7.x * 3.0) + run_2), z_1));
int _e25 = country((((z_1 * 0.8) + (1.6 * _e19)) - 0.8));
vec4 _e39 = land(_e25, ((((d_7.x * z_1) * 1.4) + (run_2 * 1.4)) + 6.0), (z_1 * 3.0), (z_1 * 0.02));
vec3 _e41 = bright();
vec3 _e45 = air(0.1, 0.5);
float _e52 = _group_0_binding_0_fs.land.w;
float _e61 = _group_0_binding_0_fs.land.w;
return (mix((_e39.xyz * _e41), _e45, clamp((((_e39.w * 0.5) + ((0.5 * _e52) * _e39.w)) + (0.16 * _e61)), 0.0, 0.6)) * (0.8 + (0.2 * exp((d_7.y * 9.0)))));
}
vec3 _e78 = faraway(d_7, wide_5, run_2);
c_9 = _e78;
float cell = (0.3 * grown);
if ((d_7.y < (cell * 1.02))) {
float x_8 = ((d_7.x + run_2) / cell);
float id_2 = floor(x_8);
vec2 _e92 = hash2_(vec2(id_2, 71.0));
int _e99 = country((3.0 + (2.6 * (d_7.x / wide_5))));
float size_1 = ((_e99 == 2) ? 1.0 : (0.72 + (0.26 * _e92.y)));
float _e117 = px();
vec4 _e120 = landmark(_e99, vec2(((fract(x_8) - 0.5) / size_1), ((d_7.y / cell) / size_1)), _e92, ((_e117 / cell) / size_1));
vec3 _e121 = c_9;
vec3 _e123 = fog();
c_9 = mix(_e121, mix(_e120.xyz, _e123, 0.12), _e120.w);
}
vec3 _e128 = c_9;
return _e128;
}
float rainfall(vec2 p_6) {
float a_6 = 0.0;
int i_3 = 0;
float _e4 = _group_0_binding_0_fs.sky.z;
if ((_e4 < 0.02)) {
return 0.0;
}
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e102 = i_3;
i_3 = (_e102 + 1);
}
loop_init_2 = false;
int _e12 = i_3;
if ((_e12 < 3)) {
} else {
break;
}
{
int _e15 = i_3;
float k_12 = float(_e15);
float z_2 = (1.0 + (0.75 * k_12));
float _e26 = _group_0_binding_0_fs.level1_.x;
float _e44 = _group_0_binding_0_fs.time;
vec2 q_16 = (((vec2((p_6.x + (p_6.y * (0.1 + (0.05 * _e26)))), p_6.y) * vec2(30.0, 1.9)) * z_2) + vec2((k_12 * 17.0), (-(_e44) * (5.2 + (1.3 * k_12)))));
float id_3 = floor(q_16.x);
float _e56 = hash(vec2(id_3, k_12));
float y_4 = (q_16.y + (_e56 * 13.0));
float _e66 = hash(vec2(id_3, (floor(y_4) + (k_12 * 9.0))));
float _e70 = _group_0_binding_0_fs.sky.z;
if ((_e66 < (1.0 - (0.75 * _e70)))) {
continue;
}
float f_8 = fract(y_4);
float _e77 = a_6;
a_6 = (_e77 + (((lisse(0.5, 0.36, (abs((fract(q_16.x) - 0.5)) * (1.9 + z_2))) * lisse(0.0, 0.35, f_8)) * lisse(0.62, 0.4, f_8)) * (0.34 / z_2)));
}
}
float _e104 = a_6;
float _e108 = _group_0_binding_0_fs.sky.z;
return (_e104 * _e108);
}
vec3 rained(vec3 c_10, vec2 p_7) {
float _e2 = rainfall(p_7);
float k_13 = min(_e2, 0.55);
float _e10 = day();
float _e15 = flash();
return (c_10 + (((vec3(0.62, 0.7, 0.82) * k_13) * ((0.3 + (0.55 * _e10)) + (0.9 * _e15))) * (1.0 - clamp(dot(c_10, vec3(0.3, 0.59, 0.11)), 0.0, 0.92))));
}
vec3 disc(vec2 e_2, float r_1, vec3 col, vec3 c_11, float glow) {
vec3 o = vec3(0.0);
float l_4 = length(e_2);
float _e6 = px();
if ((l_4 > (r_1 + _e6))) {
return c_11;
}
o = mix(c_11, vec3(0.03), lisse((r_1 + _e6), (r_1 - _e6), l_4));
vec3 _e16 = o;
o = mix(_e16, vec3(0.97, 0.95, 0.9), lisse(((r_1 * 0.93) + _e6), ((r_1 * 0.93) - _e6), l_4));
vec3 body_2 = ((col * (1.1 - (0.45 * (((e_2.y / r_1) * 0.5) + 0.5)))) + (vec3(0.3) * exp(((-(length((e_2 + vec2((r_1 * 0.28), (r_1 * 0.36))))) / r_1) * 5.0))));
vec3 _e56 = o;
return mix(_e56, (body_2 * (1.0 + (0.4 * glow))), lisse(((r_1 * 0.76) + _e6), ((r_1 * 0.76) - _e6), l_4));
}
vec3 effect(View v_2) {
float red = 0.0;
float blue = 0.0;
float roll = 0.0;
int i_4 = 0;
bool local_12 = false;
vec3 c_12 = vec3(0.0);
int i_5 = 2;
vec2 q_6 = vec2(0.0);
bool local_13 = false;
vec3 b_2 = vec3(0.0);
int i_6 = 15;
bool local_14 = false;
int i_7 = 0;
int i_8 = 0;
bool local_15 = false;
vec3 t_2 = vec3(0.0);
float f_9 = v_2.force;
vec2 _e3 = centre(v_2.uv);
float _e4 = ratio();
float left = (-(_e4) * 0.5);
float goal = (left + (0.4 * min((_e4 / 1.6), 1.0)));
float speed = (((_e4 * 0.5) - goal) / 2.1);
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e69 = i_4;
i_4 = (_e69 + 1);
}
loop_init_3 = false;
int _e28 = i_4;
if ((_e28 < 16)) {
} else {
break;
}
{
int _e31 = i_4;
vec2 _e32 = gem(_e31);
if ((_e32.x > 0.0)) {
break;
}
int k_14 = (int(_e32.y) % 64);
float e_17 = exp((_e32.x * 9.0));
float long_ = (floor((_e32.y / 64.0)) * 0.02);
if ((long_ > 0.0)) {
local_12 = (-(_e32.x) < long_);
} else {
local_12 = false;
}
bool _e58 = local_12;
if (_e58) {
roll = 1.0;
}
if (((k_14 % 2) == 0)) {
float _e64 = red;
red = max(_e64, e_17);
} else {
float _e66 = blue;
blue = max(_e66, e_17);
}
}
}
float _e80 = _group_0_binding_0_fs.time;
vec3 _e84 = vista(vec2(_e3.x, (0.145 - _e3.y)), (_e4 * 0.5), (_e80 * 0.075), 1.0);
float _e88 = _group_0_binding_0_fs.level1_.x;
c_12 = (_e84 * (0.86 + (0.1 * _e88)));
vec2 sun = (_e3 - vec2(0.0, -0.1));
float a_10 = (atan(sun.y, sun.x) / TAU);
vec3 _e104 = c_12;
vec3 _e106 = tint(0.6);
float _e113 = _group_0_binding_0_fs.time;
float _e129 = _group_0_binding_0_fs.beat;
c_12 = (_e104 + (((((_e106 * 0.055) * step(0.5, fract(((a_10 * 16.0) + (_e113 * 0.025))))) * exp((-(length(sun)) * 1.4))) * (0.3 + (0.7 * _e129))) * step(_e3.y, 0.145)));
vec3 _e140 = c_12;
vec3 _e141 = rained(_e140, _e3);
c_12 = _e141;
float _e142 = aspect_1();
float _e150 = aspect_1();
vec2 half_1 = ((vec2(clamp(_e142, 0.75, 1.9), 1.0) * 0.268) * min(1.0, (1.72 / max(_e150, 1.0))));
float _e161 = _group_0_binding_0_fs.up.x;
vec2 mid_3 = vec2(0.0, (-0.17 - ((0.01 * _e161) * f_9)));
float side_3 = ((_e3.x > 0.0) ? 1.0 : -1.0);
float _e175 = red;
float _e176 = blue;
float hop = ((side_3 > 0.0) ? _e176 : _e175);
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e371 = i_5;
i_5 = (_e371 - 1);
}
loop_init_4 = false;
int _e183 = i_5;
if ((_e183 >= 0)) {
} else {
break;
}
{
int _e186 = i_5;
float k_15 = float(_e186);
float jump = ((((4.0 * hop) * (1.0 - hop)) * (0.055 + (0.02 * k_15))) * f_9);
vec2 at_2 = vec2((side_3 * ((half_1.x + 0.035) + (0.235 * (0.42 + (k_15 * 0.8))))), ((-0.03 - ((0.055 * k_15) * 0.4)) - jump));
if (((at_2.x * side_3) > ((_e4 * 0.5) + (0.235 * 0.5)))) {
continue;
}
float lean = ((side_3 * (0.07 + (0.05 * k_15))) + (((0.1 * side_3) * (hop - 0.3)) * hop));
mat2x2 _e237 = rot(lean);
q_6 = ((_e237 * (_e3 - at_2)) / vec2((1.0 + (0.1 * hop))));
float _e256 = _group_0_binding_0_fs.look.w;
float _e257 = slip((0.16 * k_15), ((0.16 * k_15) + 0.55), _e256);
float _e261 = _group_0_binding_0_fs.look.w;
if ((_e261 < 1.0)) {
float _e269 = _group_0_binding_0_fs.drift.w;
local_13 = (_e269 > 5.5);
} else {
local_13 = false;
}
bool _e273 = local_13;
float e_18 = (_e273 ? _e257 : 1.0);
float _e277 = q_6.x;
q_6.x = (_e277 / max(abs(cos((e_18 * 3.14159))), 0.03));
vec2 _e285 = q_6;
float _e290 = box(_e285, vec2((0.235 * 0.5)), 0.012);
float _e301 = _group_0_binding_0_fs.photo.w;
float h_7 = fract((((((k_15 * 0.3125) + (side_3 * 0.22)) + 0.5) + ((_e301 - ((e_18 < 0.5) ? 1.0 : 0.0)) * 0.0625)) + 1.0));
vec3 _e314 = c_12;
vec2 _e315 = q_6;
float _e324 = box((_e315 - vec2(0.0, 0.01)), vec2((0.235 * 0.5)), 0.012);
c_12 = (_e314 * (1.0 - (0.45 * exp((-(max(_e324, 0.0)) * 34.0)))));
float _e336 = px();
if ((_e290 < _e336)) {
vec2 _e341 = q_6;
vec3 _e349 = tile(floor((h_7 * 16.0)), ((_e341 / vec2((0.235 * 0.955))) + vec2(0.5)), 0.235);
vec3 _e350 = c_12;
float _e360 = px();
float _e363 = px();
float _e368 = covered(_e290);
c_12 = mix(_e350, mix((_e349 * (0.78 + (0.35 * hop))), vec3(0.96, 0.94, 0.89), lisse((-0.0075 - _e360), (-0.0075 + _e363), _e290)), _e368);
}
}
}
vec2 o_4 = (_e3 - mid_3);
float _e376 = _group_0_binding_0_fs.beat;
float _e384 = box(o_4, (half_1 * (1.0 + ((0.02 * _e376) * f_9))), 0.012);
vec3 _e385 = c_12;
float _e391 = box((o_4 - vec2(0.0, 0.012)), half_1, 0.012);
c_12 = (_e385 * (1.0 - (0.55 * exp((-(max(_e391, 0.0)) * 24.0)))));
vec3 _e403 = c_12;
vec3 _e416 = crop(((o_4 / half_1) * 0.5), (half_1.x / half_1.y), vec2(0.5), 1.0, (half_1.y * 2.0));
float _e417 = covered(_e384);
c_12 = mix(_e403, _e416, _e417);
vec3 _e419 = c_12;
vec3 _e422 = tint(v_2.uv.x);
float _e432 = _group_0_binding_0_fs.size.y;
float _e440 = _group_0_binding_0_fs.beat;
c_12 = (_e419 + ((mix(_e422, vec3(1.0), 0.35) * exp(((-(abs(_e384)) * _e432) * 0.28))) * (0.45 + (0.8 * _e440))));
float y_5 = (_e3.y - 0.255);
float in_1 = (abs(y_5) - 0.105);
float _e453 = px();
float _e454 = px();
float deep = lisse(_e453, -(_e454), in_1);
if ((in_1 < 0.03)) {
b_2 = (vec3(0.075, 0.07, 0.085) + vec3((0.05 * exp((-(abs(y_5)) * 26.0)))));
float _e476 = _group_0_binding_0_fs.go.z;
float beat = (60.0 / _e476);
float ahead = ((_e3.x - goal) / speed);
float _e485 = _group_0_binding_0_fs.shape.w;
float bar = ((abs((fract((((ahead + _e485) / beat) + 0.5)) - 0.5)) * beat) * speed);
vec3 _e496 = b_2;
b_2 = (_e496 + ((vec3(0.22) * lisse(0.0022, 0.0006, bar)) * step(0.0, ahead)));
vec3 _e507 = b_2;
float _e509 = red;
float _e512 = blue;
b_2 = (_e507 + (((((RED * _e509) + (BLUE * _e512)) * exp((-(abs((_e3.x - goal))) * 3.4))) * 0.55) * f_9));
vec3 _e527 = c_12;
vec3 _e528 = b_2;
c_12 = mix(_e527, _e528, (deep * 0.94));
vec3 _e532 = c_12;
c_12 = mix(_e532, vec3(0.02), lisse(0.01, 0.006, abs(in_1)));
vec2 g_7 = (_e3 - vec2(goal, 0.255));
float l_5 = length(g_7);
vec3 _e544 = c_12;
float _e547 = px();
c_12 = mix(_e544, vec3(0.42), (lisse((0.0035 + _e547), 0.0035, abs((l_5 - 0.066))) * 0.9));
vec3 _e558 = c_12;
float _e561 = px();
c_12 = mix(_e558, vec3(0.3), (lisse((0.0025 + _e561), 0.0025, abs((l_5 - 0.092))) * 0.7));
if ((in_1 < 0.0)) {
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e684 = i_6;
i_6 = (_e684 - 1);
}
loop_init_5 = false;
int _e576 = i_6;
if ((_e576 >= 0)) {
} else {
break;
}
{
int _e579 = i_6;
vec2 _e580 = gem(_e579);
if ((_e580.x > 2.4)) {
continue;
}
int k_16 = (int(_e580.y) % 64);
float long_1 = (floor((_e580.y / 64.0)) * 0.02);
vec3 col_2 = (((k_16 % 2) == 0) ? RED : BLUE);
float big = ((k_16 >= 2) ? 0.08 : 0.054);
float x0_ = (goal + (_e580.x * speed));
if ((long_1 > 0.0)) {
local_14 = ((_e580.x + long_1) > 0.0);
} else {
local_14 = false;
}
bool _e618 = local_14;
if (_e618) {
float from = max(x0_, goal);
float to = (goal + ((_e580.x + long_1) * speed));
vec2 q_17 = vec2((_e3.x - clamp(_e3.x, from, to)), y_5);
vec3 gold = vec3(1.0, 0.78, 0.16);
float e_19 = length(q_17);
vec3 _e634 = c_12;
float _e639 = px();
float _e641 = px();
c_12 = mix(_e634, vec3(0.97, 0.95, 0.9), lisse((big + _e639), (big - _e641), e_19));
vec3 _e645 = c_12;
float _e653 = px();
float _e657 = px();
c_12 = mix(_e645, (gold * (1.0 - (1.8 * y_5))), lisse(((big * 0.82) + _e653), ((big * 0.82) - _e657), e_19));
if ((_e580.x > 0.0)) {
vec3 _e667 = c_12;
float _e670 = _group_0_binding_0_fs.beat;
vec3 _e671 = disc((_e3 - vec2(x0_, 0.255)), big, gold, _e667, _e670);
c_12 = _e671;
}
} else {
if ((_e580.x > 0.0)) {
vec3 _e678 = c_12;
float _e681 = _group_0_binding_0_fs.beat;
vec3 _e682 = disc((_e3 - vec2(x0_, 0.255)), big, col_2, _e678, _e681);
c_12 = _e682;
}
}
}
}
}
bool loop_init_6 = true;
while(true) {
if (!loop_init_6) {
int _e743 = i_7;
i_7 = (_e743 + 1);
}
loop_init_6 = false;
int _e688 = i_7;
if ((_e688 < 16)) {
} else {
break;
}
{
int _e691 = i_7;
vec2 _e692 = gem(_e691);
if ((_e692.x > 0.0)) {
break;
}
float t_9 = -(_e692.x);
vec3 col_3 = (((int(_e692.y) % 2) == 0) ? RED : BLUE);
vec3 _e707 = c_12;
c_12 = (_e707 + ((mix(col_3, vec3(1.0, 0.9, 0.6), 0.4) * ((exp((-(abs(((l_5 - 0.066) - (t_9 * 0.42)))) * 85.0)) * exp((-(t_9) * 7.0))) + (exp((-(l_5) * 17.0)) * exp((-(t_9) * 12.0))))) * f_9));
}
}
}
bool loop_init_7 = true;
while(true) {
if (!loop_init_7) {
int _e809 = i_8;
i_8 = (_e809 + 1);
}
loop_init_7 = false;
int _e747 = i_8;
if ((_e747 < 16)) {
} else {
break;
}
{
int _e750 = i_8;
vec2 _e751 = gem(_e750);
if ((_e751.x > 0.0)) {
break;
}
if (!((floor((_e751.y / 64.0)) > 0.0))) {
local_15 = (_e751.x < -0.55);
} else {
local_15 = true;
}
bool _e768 = local_15;
if (_e768) {
continue;
}
float t_10 = -(_e751.x);
int k_17 = (int(_e751.y) % 64);
vec3 _e805 = c_12;
vec3 _e807 = disc((_e3 - vec2((goal + (t_10 * 1.9)), ((0.255 - (t_10 * 1.75)) + ((t_10 * t_10) * 2.1)))), (((k_17 >= 2) ? 0.08 : 0.054) * (1.0 - (t_10 * 0.9))), (((k_17 % 2) == 0) ? RED : BLUE), _e805, 1.0);
c_12 = _e807;
}
}
vec2 g_8 = (_e3 - vec2((left + (0.145 * min((_e4 / 1.6), 1.0))), 0.255));
float l_6 = length(g_8);
float _e822 = red;
float _e823 = blue;
float _e824 = roll;
float _e827 = _group_0_binding_0_fs.beat;
float big_1 = (0.118 * (1.0 + ((0.045 * max(_e822, max(_e823, (_e824 * _e827)))) * f_9)));
vec3 _e838 = c_12;
c_12 = (_e838 * (1.0 - ((0.5 * exp((-(max((l_6 - big_1), 0.0)) * 40.0))) * step(big_1, l_6))));
float _e853 = px();
if ((l_6 < (big_1 + _e853))) {
vec3 skin = (vec3(0.95, 0.91, 0.82) * (1.0 - (0.9 * g_8.y)));
float _e872 = px();
float _e876 = px();
t_2 = mix(vec3(0.33, 0.13, 0.08), skin, lisse(((big_1 * 0.9) + _e872), ((big_1 * 0.9) - _e876), l_6));
vec3 _e881 = t_2;
vec3 _e882 = t_2;
float _e886 = blue;
t_2 = mix(_e881, mix(_e882, BLUE, 0.88), ((_e886 * lisse((big_1 * 0.66), (big_1 * 0.68), l_6)) * lisse((big_1 * 0.91), (big_1 * 0.89), l_6)));
vec3 _e900 = t_2;
vec3 _e901 = t_2;
float _e905 = red;
t_2 = mix(_e900, mix(_e901, RED, 0.88), (_e905 * lisse((big_1 * 0.64), (big_1 * 0.62), l_6)));
vec3 _e913 = t_2;
t_2 = (_e913 * (1.0 - (0.28 * lisse(0.003, 0.001, abs((l_6 - (big_1 * 0.65)))))));
vec3 _e926 = c_12;
vec3 _e927 = t_2;
float _e928 = px();
float _e930 = px();
c_12 = mix(_e926, _e927, lisse((big_1 + _e928), (big_1 - _e930), l_6));
}
vec3 _e934 = c_12;
return _e934;
}
vec3 scene(vec2 uv_7) {
View _e1 = view(uv_7, uv_7);
vec3 _e2 = effect(_e1);
return _e2;
}
vec3 earlier(vec2 uv_8, float zoom_1) {
float _e5 = _group_0_binding_0_fs.ground.w;
if ((_e5 > 0.5)) {
vec2 q_18 = ((((uv_8 - vec2(0.5)) * 1.12) / vec2(zoom_1)) + vec2(0.5));
vec4 _e21 = textureLod(_group_1_binding_1_fs, vec2(q_18), 0.0);
float _e24 = vignette(q_18, 0.35);
return (_e21.xyz / vec3(_e24));
}
float _e30 = _group_0_binding_0_fs.photo.y;
Place _e33 = place(uv_8, _e30, zoom_1, vec2(0.0));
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
float t_11 = _group_0_binding_0_fs.look.w;
float e_20 = ((t_11 * t_11) * (3.0 - (2.0 * t_11)));
float k_18 = sin((t_11 * 3.14159));
vec2 uv_9 = in_.uv;
float _e18 = _group_0_binding_0_fs.drift.w;
int kind_1 = ((t_11 < 1.0) ? int((_e18 + 0.5)) : -1);
q = uv_9;
if ((kind_1 == 1)) {
q = (((uv_9 - vec2(0.5)) * (1.0 + (0.5 * (1.0 - e_20)))) + vec2(0.5));
}
if ((kind_1 == 2)) {
vec2 _e44 = glitch(uv_9, k_18);
q = _e44;
}
vec2 _e45 = q;
vec3 _e46 = scene(_e45);
c = _e46;
if ((kind_1 >= 0)) {
vec2 _e50 = q;
vec3 _e62 = earlier(((kind_1 == 2) ? _e50 : uv_9), ((kind_1 == 1) ? (1.12 + (e_20 * 0.9)) : 1.12));
switch(kind_1) {
case 1: {
vec3 _e63 = c;
c = mix(_e62, _e63, lisse(0.35, 0.75, e_20));
break;
}
case 2: {
vec3 _e68 = c;
float _e70 = q.y;
float _e76 = _group_0_binding_0_fs.time;
float _e81 = hash(vec2(floor((_e70 * 18.0)), floor((_e76 * 16.0))));
vec4 _e86 = _group_0_binding_0_fs.accent;
c = (((_e81 < e_20) ? _e68 : _e62) + ((_e86.xyz * k_18) * 0.12));
break;
}
case 3: {
float _e92 = ratio();
float _e101 = _group_0_binding_0_fs.photo.w;
float _e104 = fbm((((uv_9 * vec2(_e92, 1.0)) * 5.0) + vec2(_e101)));
float n_3 = (_e104 * 1.15);
float d_12 = (((e_20 * 1.2) - 0.1) - n_3);
vec3 _e112 = c;
vec4 _e119 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e112, lisse(-0.01, 0.01, d_12)) + ((_e119.xyz * exp((-(abs(d_12)) * 45.0))) * 1.2));
break;
}
case 5: {
float x_9 = ((floor((uv_9.x * 56.0)) + 0.5) / 56.0);
float _e144 = band((abs(((x_9 * 2.0) - 1.0)) * 0.9));
float _e163 = hash(vec2((x_9 * 90.0), 2.0));
float d_13 = ((((uv_9.y - 1.06) + (e_20 * 1.16)) + (k_18 * ((0.5 * _e144) - 0.12))) + ((0.03 * k_18) * _e163));
vec3 _e166 = c;
float _e170 = _group_0_binding_0_fs.size.y;
vec3 _e176 = tint(x_9);
c = (mix(_e62, _e166, clamp((d_13 * _e170), 0.0, 1.0)) + (((_e176 * exp((-(abs(d_13)) * 70.0))) * k_18) * 0.9));
break;
}
case 4: {
float d_14 = ((((e_20 * 1.2) - 0.1) - (uv_9.x * 0.8)) - (uv_9.y * 0.2));
vec3 _e199 = c;
vec4 _e206 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e199, lisse(-0.02, 0.02, d_14)) + ((mix(_e206.xyz, vec3(1.0), 0.4) * exp((-(abs(d_14)) * 30.0))) * 0.8));
break;
}
case 6: {
break;
}
default: {
vec3 _e221 = c;
c = mix(_e62, _e221, e_20);
break;
}
}
}
vec3 _e223 = c;
vec3 _e224 = sparkle(uv_9);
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
c = (_e223 + (_e224 * (_e242 ? e_20 : 1.0)));
vec3 _e247 = c;
float _e249 = vignette(uv_9, 0.35);
vec4 _e251 = dither((_e247 * _e249), uv_9);
_fs2p_location0 = _e251;
return;
}
