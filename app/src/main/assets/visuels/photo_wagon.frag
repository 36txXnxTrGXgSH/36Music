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
struct Air {
vec3 sun;
vec3 haze;
float night;
float f;
};
const float TAU = 6.2831855;
const vec2 PANE = vec2(0.0, 0.085);
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
uniform highp sampler2D _group_1_binding_0_fs;
uniform highp sampler2D _group_1_binding_1_fs;
uniform highp sampler2D _group_1_binding_2_fs;
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f_10 = (clamp(x, 0.0, 1.0) * 63.0);
uint i_3 = uint(f_10);
uint j = min((i_3 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_3 / 4u)][(i_3 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f_10));
}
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
vec2 f_11 = fract(p_1);
vec2 s_4 = ((f_11 * f_11) * (vec2(3.0) - (2.0 * f_11)));
float _e10 = hash(i_4);
float _e15 = hash((i_4 + vec2(1.0, 0.0)));
float _e22 = hash((i_4 + vec2(0.0, 1.0)));
float _e27 = hash((i_4 + vec2(1.0, 1.0)));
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
float loopband(float s) {
float _e9 = band((1.0 - abs(((fract(s) * 2.0) - 1.0))));
return _e9;
}
vec3 film(vec3 c_2) {
return (vec3(1.0) - exp((-(max(c_2, vec3(0.0))) * 1.3)));
}
float vignette(vec2 uv_1, float k) {
return (1.0 - (k * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
float luck(float k_1) {
float _e4 = _group_0_binding_0_fs.track.x;
float _e13 = hash(vec2(((_e4 * 61.0) + k_1), ((k_1 * 3.0) + 1.0)));
return _e13;
}
float px() {
float _e3 = _group_0_binding_0_fs.size.y;
return (1.0 / _e3);
}
float box(vec2 p_3, vec2 half_, float r) {
vec2 q_5 = ((abs(p_3) - half_) + vec2(r));
return ((length(max(q_5, vec2(0.0))) + min(max(q_5.x, q_5.y), 0.0)) - r);
}
vec2 hash2_(vec2 p_4) {
uint h_2 = 0u;
uvec2 q_6 = uvec2(ivec2(floor(((p_4 + vec2(0.5)) * 16.0))));
h_2 = ((q_6.x * 1597334677u) ^ (q_6.y * 3812015801u));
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
float zigzag(float x_1, float s_1) {
float i_5 = floor(x_1);
float _e4 = hash(vec2(i_5, s_1));
float _e8 = hash(vec2((i_5 + 1.0), s_1));
return (mix(_e4, _e8, (x_1 - i_5)) - 0.5);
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
float lod(vec2 size, float k_2) {
float _e7 = _group_0_binding_0_fs.size.y;
return max(log2(((size.y * k_2) / _e7)), 0.0);
}
vec4 contour(Place at) {
vec4 f = vec4(0.0);
vec2 q_7 = clamp(at.q, vec2(0.0), vec2(1.0));
vec4 _e10 = textureLod(_group_1_binding_2_fs, vec2(q_7), 0.0);
f = _e10;
float _e13 = f.x;
float _e19 = _group_0_binding_0_fs.photo.x;
f.x = (_e13 + length(((at.q - q_7) * vec2(_e19, 1.0))));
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
vec3 sparkle(vec2 uv_3) {
vec3 c_3 = vec3(0.0);
int l = 0;
float n = 0.0;
vec2 move = vec2(0.0);
float s_2 = 0.0;
float _e4 = _group_0_binding_0_fs.drift.z;
int kind = int((_e4 + 0.5));
if ((kind == 0)) {
return vec3(0.0);
}
float _e12 = ratio();
vec2 p_13 = (uv_3 * vec2(_e12, 1.0));
float _e21 = _group_0_binding_0_fs.bass;
float push = (1.0 + (0.6 * _e21));
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e334 = l;
l = (_e334 + 1);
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
float z_1 = (0.5 + (0.28 * k_6));
n = (5.0 + (3.0 * k_6));
move = vec2(0.0);
s_2 = 0.0;
if ((kind == 1)) {
float _e51 = _group_0_binding_0_fs.time;
float _e62 = _group_0_binding_0_fs.time;
move = ((vec2((0.012 * sin(((_e51 * 0.2) + k_6))), 0.012) * _e62) * z_1);
s_2 = 0.0016;
}
if ((kind == 2)) {
float _e70 = _group_0_binding_0_fs.time;
float _e84 = _group_0_binding_0_fs.time;
move = (vec2((0.02 * sin(((_e70 * 0.3) + (k_6 * 2.0)))), (-0.1 * z_1)) * _e84);
s_2 = 0.003;
n = (6.0 + (4.0 * k_6));
}
if ((kind == 4)) {
float _e95 = _group_0_binding_0_fs.time;
float _e107 = _group_0_binding_0_fs.time;
move = (vec2((0.03 * sin(((_e95 * 0.5) + k_6))), (0.12 * z_1)) * _e107);
s_2 = 0.002;
}
if ((kind == 5)) {
float _e117 = _group_0_binding_0_fs.time;
move = ((vec2(0.01, 0.006) * _e117) * z_1);
s_2 = 0.0022;
}
if ((kind == 3)) {
float _e143 = _group_0_binding_0_fs.time;
vec2 q_8 = (((p_13 + vec2((uv_3.y * 0.1), 0.0)) * vec2((38.0 + (14.0 * k_6)), (1.3 + (0.2 * k_6)))) + vec2((k_6 * 7.0), (-(_e143) * (1.9 + (0.5 * k_6)))));
float _e153 = hash(floor(q_8));
vec2 f_12 = (fract(q_8) - vec2(0.5));
vec3 _e158 = c_3;
float _e184 = band(((_e153 - 0.72) / 0.28));
float _e191 = _group_0_binding_0_fs.beat;
c_3 = (_e158 + (((((vec3(0.75, 0.85, 1.0) * step(0.72, _e153)) * lisse(0.1, 0.0, abs(f_12.x))) * lisse(0.32, 0.0, abs(f_12.y))) * 0.16) * ((0.45 + (1.3 * _e184)) + (0.35 * _e191))));
continue;
}
vec2 _e197 = move;
float _e199 = n;
vec2 q_9 = (((p_13 + _e197) * _e199) + vec2((k_6 * 17.3)));
vec2 id_2 = floor(q_9);
float _e206 = hash(id_2);
if ((_e206 < ((kind == 2) ? 0.6 : 0.35))) {
continue;
}
float _e216 = hash((id_2 + vec2(4.0)));
vec2 o_9 = ((vec2(_e206, _e216) - vec2(0.5)) * 0.6);
float _e229 = n;
float d_8 = (length(((fract(q_9) - vec2(0.5)) - o_9)) / _e229);
float _e231 = s_2;
float r_1 = (((_e231 * (0.5 + _e216)) * z_1) * push);
if ((d_8 > (r_1 * 9.0))) {
continue;
}
float v_2 = (lisse((r_1 * 1.3), (r_1 * 0.3), d_8) + (0.35 * exp(((-(d_8) / r_1) * 0.55))));
if ((kind == 4)) {
vec3 _e255 = c_3;
vec4 _e262 = _group_0_binding_0_fs.accent;
float _e267 = band(_e216);
c_3 = (_e255 + (((mix(vec3(1.0, 0.45, 0.12), _e262.xyz, 0.25) * v_2) * (0.5 + (1.2 * _e267))) * (0.3 + uv_3.y)));
} else {
if ((kind == 5)) {
vec3 _e280 = c_3;
vec4 _e283 = _group_0_binding_0_fs.accent;
float _e288 = _group_0_binding_0_fs.time;
float _e305 = band(_e216);
c_3 = (_e280 + (((_e283.xyz * v_2) * pow((0.5 + (0.5 * sin(((_e288 * (1.0 + (2.0 * _e216))) + (_e206 * 40.0))))), 3.0)) * (0.6 + (1.6 * _e305))));
} else {
vec3 _e312 = c_3;
float _e327 = band(_e216);
c_3 = (_e312 + (((vec3(1.0) * v_2) * ((kind == 2) ? 0.6 : 0.34)) * (0.5 + (((kind == 2) ? 0.8 : 1.3) * _e327))));
}
}
}
}
vec3 _e336 = c_3;
return _e336;
}
vec2 glitch(vec2 uv_4, float force) {
float _e4 = _group_0_binding_0_fs.time;
float t_1 = floor((_e4 * 14.0));
float _e11 = hash(vec2(t_1, 1.0));
float y_1 = floor((uv_4.y * (8.0 + (30.0 * _e11))));
float _e19 = hash(vec2(y_1, t_1));
float _e29 = hash(vec2(y_1, (t_1 + 5.0)));
return (uv_4 + vec2(((((_e19 - 0.5) * step((1.0 - (0.5 * force)), _e29)) * 0.22) * force), 0.0));
}
View view(vec2 uv0_, vec2 uv_5) {
float age = _group_0_binding_0_fs.look.z;
float force_1 = _group_0_binding_0_fs.look.y;
float _e20 = _group_0_binding_0_fs.bass;
float _e25 = _group_0_binding_0_fs.beat;
float zoom_2 = ((1.07 + (0.05 * min((age * 0.06), 1.0))) + (((0.02 * _e20) + (0.014 * _e25)) * force_1));
vec4 _e33 = _group_0_binding_0_fs.drift;
vec2 shift_1 = ((_e33.xy * 0.028) * (min((age * 0.05), 1.5) - 0.5));
float _e47 = _group_0_binding_0_fs.photo.x;
Place _e48 = place(uv_5, _e47, zoom_2, shift_1);
vec4 _e49 = contour(_e48);
vec4 _e52 = _group_0_binding_0_fs.accent;
vec4 _e56 = _group_0_binding_0_fs.second;
float _e58 = turn(_e49);
vec3 col_1 = mix(_e52.xyz, _e56.xyz, (1.0 - abs(((_e58 * 2.0) - 1.0))));
float _e67 = inside(_e49);
return View(uv0_, uv_5, _e48, _e49, _e67, col_1, zoom_2, shift_1, force_1);
}
vec2 pane() {
float _e0 = ratio();
return vec2(max(((_e0 * 0.5) - 0.15), 0.26), 0.33);
}
vec2 jolt() {
float _e2 = _group_0_binding_0_fs.time;
float t_2 = (_e2 * 2.1);
float k_7 = (exp((-(fract(t_2)) * 9.0)) + (0.7 * exp((-(fract((t_2 - 0.16))) * 9.0))));
float _e22 = _group_0_binding_0_fs.time;
float _e33 = _group_0_binding_0_fs.up.x;
float _e39 = _group_0_binding_0_fs.shape.w;
return vec2((0.0012 * sin((_e22 * 3.1))), ((0.0016 * k_7) + ((0.0035 * _e33) * exp((-(_e39) * 8.0)))));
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
float h_10 = (_e0 - 0.04);
float _e11 = _group_0_binding_0_fs.sky.y;
return (exp(((-(h_10) * h_10) * 8.0)) * (1.0 - (0.8 * _e11)));
}
float bolt_age() {
float _e3 = _group_0_binding_0_fs.sky.w;
return (fract(_e3) * 64.0);
}
float flash() {
bool local_3 = false;
float _e0 = bolt_age();
if ((_e0 > 0.7)) {
return 0.0;
}
if ((_e0 > 0.08)) {
local_3 = (_e0 < 0.13);
} else {
local_3 = false;
}
bool _e15 = local_3;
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
vec3 sunlight() {
float _e0 = high();
float warm = exp((-(max(_e0, 0.0)) * 3.4));
float _e16 = high();
float _e24 = _group_0_binding_0_fs.sky.y;
return ((mix(vec3(1.0, 0.95, 0.86), vec3(1.0, 0.56, 0.28), warm) * lisse(-0.1, 0.22, _e16)) * (1.0 - (0.88 * _e24)));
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
vec3 mid = mix(vec3(0.55, 0.24, 0.42), vec3(0.66, 0.48, 0.62), morning);
vec3 _e55 = c_5;
vec3 _e56 = c_5;
c_5 = mix(_e55, mix(mix(_e56, mid, 0.55), low, ((k_8 * k_8) * (0.45 + (0.55 * side)))), (_e10 * lisse(1.25, 0.1, y)));
vec3 _e71 = c_5;
float g_5 = dot(_e71, vec3(0.3, 0.59, 0.11));
vec3 _e77 = c_5;
float _e90 = _group_0_binding_0_fs.sky.y;
return mix(_e77, (vec3(0.9, 0.97, 1.06) * ((g_5 * 0.62) + 0.012)), (_e90 * 0.92));
}
vec2 gaze() {
float _e2 = _group_0_binding_0_fs.time;
float _e10 = _group_0_binding_0_fs.time;
float _e19 = _group_0_binding_0_fs.time;
return vec2(((0.017 * sin((_e2 * 0.19))) + (0.006 * sin((_e10 * 0.43)))), (0.0045 * sin((_e19 * 0.27))));
}
vec3 drops(vec2 p_5) {
vec3 o = vec3(0.0);
int i_1 = 0;
float _e7 = _group_0_binding_0_fs.sky.z;
if ((_e7 < 0.02)) {
vec3 _e10 = o;
return _e10;
}
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e201 = i_1;
i_1 = (_e201 + 1);
}
loop_init_2 = false;
int _e13 = i_1;
if ((_e13 < 2)) {
} else {
break;
}
{
int _e16 = i_1;
float n_2 = float(_e16);
float _e26 = _group_0_binding_0_fs.time;
vec2 q_10 = vec2(((p_5.x * (7.0 + (5.0 * n_2))) + (_e26 * (0.5 + (0.7 * n_2)))), (((p_5.y + (0.12 * p_5.x)) + (0.01 * sin(((p_5.x * 30.0) + n_2)))) * (24.0 + (13.0 * n_2))));
float row_1 = floor(q_10.y);
float _e58 = hash(vec2(row_1, (n_2 + 3.0)));
float x_4 = (q_10.x + (_e58 * 17.0));
vec2 id_3 = vec2(floor(x_4), (row_1 + (50.0 * n_2)));
vec2 _e67 = hash2_(id_3);
float _e72 = _group_0_binding_0_fs.sky.z;
if ((_e67.x > (_e72 * 0.85))) {
continue;
}
vec2 e_7 = vec2(((fract(x_4) - 0.25) - (0.4 * _e67.y)), (fract(q_10.y) - 0.5));
float r_2 = (0.24 + (0.14 * _e67.y));
vec2 d_9 = ((e_7 * vec2(2.4, 1.0)) / vec2(r_2));
float l_2 = length(d_9);
vec2 size_1 = vec2((1.0 / (7.0 + (5.0 * n_2))), (1.0 / (24.0 + (13.0 * n_2))));
if ((l_2 < 1.0)) {
float dome = sqrt((1.0 - (l_2 * l_2)));
float k_9 = lisse(1.0, 0.82, l_2);
float lamp_1 = lisse(0.36, 0.1, length((d_9 - vec2(-0.3, 0.45))));
float pooled = (lisse(0.4, 0.85, l_2) * lisse(0.0, 0.9, (-(d_9.y) / max(l_2, 0.001))));
o = ((vec3(((-(d_9) / vec2((dome + 0.4))) * 0.055), 0.0) * k_9) + vec3(0.0, 0.0, (k_9 * (((1.5 * lamp_1) + (0.55 * pooled)) - (0.75 * pow((1.0 - dome), 2.0))))));
} else {
float long_ = (lisse(0.72, 0.05, e_7.x) * step(0.0, e_7.x));
float wide_5 = (0.11 * long_);
float k_10 = (lisse((wide_5 + 0.03), (wide_5 * 0.3), abs(e_7.y)) * long_);
vec3 _e187 = o;
o = (_e187 + vec3(0.0, (((-(e_7.y) * size_1.y) * 5.0) * k_10), (k_10 * 0.16)));
}
}
}
vec3 _e203 = o;
return _e203;
}
int country(float x_2) {
float _e8 = luck(5.0);
return (((int(floor((x_2 / 128.0))) + 64) + int((_e8 * 7.99))) % 8);
}
float far_top(float x_3, int k_3) {
switch(k_3) {
case 0: {
float _e6 = fbm(vec2((x_3 * 0.034), 3.0));
return (0.055 + (0.075 * _e6));
}
case 1: {
float _e15 = fbm(vec2((x_3 * 0.04), 9.0));
return (0.05 + (0.06 * _e15));
}
case 2: {
float i_6 = floor((x_3 * 0.28));
vec2 _e25 = hash2_(vec2(i_6, 5.0));
return ((0.06 + ((0.235 * _e25.x) * _e25.x)) + (0.012 * step(0.5, _e25.y)));
}
case 3: {
return -0.01;
}
case 4: {
float _e44 = fbm(vec2((x_3 * 0.045), 21.0));
float _e53 = noise(vec2((x_3 * 1.4), 2.0));
return ((0.075 + (0.09 * _e44)) + (0.01 * _e53));
}
case 5: {
float _e61 = fbm(vec2((x_3 * 0.03), 31.0));
float _e71 = noise(vec2((x_3 * 0.24), 7.0));
return ((0.03 + ((0.88 * _e61) * _e61)) + (0.045 * abs((_e71 - 0.5))));
}
case 6: {
float _e82 = fbm(vec2((x_3 * 0.025), 41.0));
return (0.022 + (0.03 * _e82));
}
default: {
float _e91 = noise(vec2((x_3 * 0.05), 51.0));
float _e109 = noise(vec2((x_3 * 0.8), 3.0));
return (((0.02 + (0.15 * lisse(0.52, 0.6, _e91))) + (0.05 * lisse(0.66, 0.7, _e91))) + (0.01 * _e109));
}
}
}
vec2 sun_at(float wide) {
float _e4 = _group_0_binding_0_fs.sky.x;
float _e10 = high();
return vec2((((_e4 - 0.5) * 3.2) * wide), ((_e10 * 0.56) + 0.03));
}
vec2 moon_at(float wide_1) {
float _e4 = _group_0_binding_0_fs.sky.x;
float h_11 = (fract((_e4 + 0.5)) - 0.5);
float _e13 = high();
return vec2(((h_11 * 2.6) * wide_1), ((-(_e13) * 0.42) + 0.03));
}
float bolt(vec2 d, float wide_2) {
bool local_4 = false;
float e = 0.0;
float _e2 = bolt_age();
if (!((_e2 > 0.55))) {
local_4 = (d.y < 0.0);
} else {
local_4 = true;
}
bool _e12 = local_4;
if (_e12) {
return 0.0;
}
float _e17 = _group_0_binding_0_fs.sky.w;
float n_3 = floor(_e17);
vec2 _e21 = hash2_(vec2(n_3, 3.0));
float x_5 = (((_e21.x - 0.5) * 1.7) * wide_2);
float _e31 = zigzag((d.y * 6.0), n_3);
float _e40 = zigzag((d.y * 23.0), (n_3 + 1.0));
float a_16 = ((x_5 + (0.16 * _e31)) + (0.05 * _e40));
e = abs((d.x - a_16));
float y_2 = (0.3 + (0.25 * _e21.y));
if ((d.y < y_2)) {
float _e55 = e;
float _e72 = zigzag((d.y * 19.0), (n_3 + 2.0));
e = min(_e55, (abs((((d.x - a_16) - (((y_2 - d.y) * (_e21.x - 0.35)) * 1.5)) - (0.06 * _e72))) * 1.7));
}
float _e80 = e;
float _e84 = e;
float _e92 = e;
float _e100 = flash();
return (((lisse(0.0042, 0.0008, _e80) + (0.35 * exp((-(_e84) * 55.0)))) + (0.1 * exp((-(_e92) * 9.0)))) * _e100);
}
vec3 heaven(vec2 d_1, float wide_3, float run) {
vec3 c_6 = vec3(0.0);
bool local_5 = false;
float y_3 = max(d_1.y, 0.0);
vec2 _e6 = sun_at(wide_3);
float to_sun = length((d_1 - _e6));
float side_1 = exp(((-(abs((d_1.x - _e6.x))) * 1.1) / max(wide_3, 0.3)));
vec3 _e20 = air(y_3, side_1);
c_6 = _e20;
float _e22 = day();
float night_2 = (1.0 - _e22);
float _e28 = _group_0_binding_0_fs.sky.y;
float clear = (1.0 - _e28);
if ((night_2 > 0.05)) {
local_5 = (clear > 0.05);
} else {
local_5 = false;
}
bool _e38 = local_5;
if (_e38) {
vec2 q_11 = ((d_1 * 46.0) + vec2((run * 0.15), 0.0));
vec2 id_4 = floor(q_11);
vec2 _e47 = hash2_(id_4);
if ((_e47.x > 0.8)) {
vec2 _e54 = hash2_((id_4 + vec2(5.0)));
vec2 o_10 = ((_e54 - vec2(0.5)) * 0.6);
vec3 _e60 = c_6;
float _e81 = _group_0_binding_0_fs.time;
float _e99 = band(_e47.y);
c_6 = (_e60 + (((((((vec3(0.8, 0.88, 1.0) * lisse((0.02 + (0.09 * _e47.y)), 0.0, length(((fract(q_11) - vec2(0.5)) - o_10)))) * (0.45 + (0.55 * sin(((_e81 * (1.0 + (2.0 * _e47.y))) + (_e47.x * 90.0)))))) * (0.35 + (0.75 * _e99))) * night_2) * night_2) * clear) * lisse(0.02, 0.35, y_3)));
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
vec2 m = (d_1 - _e166);
float l_3 = length(m);
if ((l_3 < 0.6)) {
float bite = length((m - vec2(0.02, 0.012)));
float face = (lisse(0.044, 0.041, l_3) * lisse(0.03, 0.04, (bite + 0.004)));
vec3 _e185 = c_6;
float _e192 = noise((m * 70.0));
float _e210 = _group_0_binding_0_fs.sky.y;
c_6 = (_e185 + (((vec3(0.95, 0.93, 0.84) * ((face * (0.8 + (0.2 * _e192))) + (0.13 * exp((-(l_3) * 9.0))))) * night_2) * (1.0 - (0.85 * _e210))));
}
float _e230 = _group_0_binding_0_fs.time;
vec2 q_12 = (((vec2(d_1.x, 0.0) / vec2((0.42 + y_3))) * 1.05) + vec2(((run * 0.35) + (_e230 * 0.014)), (y_3 * 3.4)));
float _e243 = fbm(((q_12 * 1.35) + vec2(5.0)));
float _e247 = _group_0_binding_0_fs.sky.y;
float cover = mix(0.66, 0.3, _e247);
float _e259 = _group_0_binding_0_fs.sky.y;
float k_11 = (lisse(cover, (cover + 0.22), _e243) * lisse(0.0, 0.1, ((y_3 + 0.02) + (0.1 * _e259))));
if ((k_11 > 0.0)) {
float _e282 = noise((((q_12 * 2.7) + (normalize(((_e6 - d_1) + vec2(0.001))) * 0.22)) + vec2(5.0)));
float lit = clamp((0.62 + ((_e243 - _e282) * 0.9)), 0.0, 1.3);
float _e299 = day();
vec3 g_6 = mix(vec3(0.045, 0.054, 0.09), vec3(0.93, 0.95, 0.99), _e299);
float _e305 = day();
float _e314 = _group_0_binding_0_fs.sky.y;
float _e318 = _group_0_binding_0_fs.sky.z;
vec3 body = mix(g_6, (vec3(0.42, 0.46, 0.53) * (0.1 + (0.9 * _e305))), (_e314 * (0.55 + (0.45 * _e318))));
vec3 _e325 = c_6;
float _e334 = dusk();
vec3 _e338 = air(0.0, side_1);
float _e339 = dusk();
c_6 = mix(_e325, (((body * (0.62 + (0.46 * lit))) + (((_e113 * 0.35) * lit) * _e334)) + ((_e338 * _e339) * 0.35)), (k_11 * 0.94));
}
float _e347 = bolt(d_1, wide_3);
vec3 _e348 = c_6;
float _e361 = flash();
float _e369 = _group_0_binding_0_fs.sky.w;
vec2 _e373 = hash2_(vec2(floor(_e369), 3.0));
return ((_e348 + ((vec3(0.8, 0.86, 1.0) * _e347) * 1.3)) + ((vec3(0.42, 0.48, 0.7) * _e361) * (0.22 + ((0.45 * k_11) * exp((-(abs((d_1.x - (((_e373.x - 0.5) * 1.7) * wide_3)))) * 1.4))))));
}
vec3 rainbow(vec2 d_2) {
bool local_6 = false;
float _e4 = _group_0_binding_0_fs.land.w;
float _e8 = _group_0_binding_0_fs.sky.z;
float _e12 = day();
float _e17 = _group_0_binding_0_fs.sky.y;
float _e25 = _group_0_binding_0_fs.land.w;
float k_12 = ((((_e4 * (1.0 - _e8)) * _e12) * lisse(0.95, 0.55, _e17)) * lisse(0.02, 0.35, _e25));
if ((k_12 < 0.01)) {
return vec3(0.0);
}
float r_3 = ((length((d_2 - vec2(-0.35, -0.35))) - 0.92) / 0.1);
if (!((r_3 < 0.0))) {
local_6 = (r_3 > 1.0);
} else {
local_6 = true;
}
bool _e51 = local_6;
if (_e51) {
return vec3(0.0);
}
vec3 _e58 = hue((0.8 * (1.0 - r_3)));
return (((_e58 * sin((r_3 * 3.1416))) * 0.26) * k_12);
}
vec3 far_tone(int k_4, vec2 q_2, float top) {
switch(k_4) {
case 1: {
return vec3(0.26, 0.38, 0.22);
}
case 2: {
return vec3(0.38, 0.38, 0.44);
}
case 4: {
return vec3(0.12, 0.26, 0.15);
}
case 5: {
float _e19 = noise((q_2 * vec2(0.35, 26.0)));
float n_4 = (_e19 - 0.5);
float _e30 = noise((q_2 * vec2(1.1, 70.0)));
float snow = lisse(0.15, 0.19, ((q_2.y + (0.07 * n_4)) + (0.03 * (_e30 - 0.5))));
float _e54 = noise(vec2(((q_2.x * 0.3) + (q_2.y * 9.0)), (q_2.y * 34.0)));
float _e73 = noise(vec2(((q_2.x * 0.35) + (q_2.y * 14.0)), 3.0));
return mix((vec3(0.3, 0.31, 0.36) * (0.75 + (0.7 * _e54))), (vec3(0.92, 0.95, 1.0) * (0.72 + (0.45 * _e73))), snow);
}
case 6: {
return vec3(0.46, 0.42, 0.2);
}
case 7: {
float _e99 = noise(vec2((q_2.x * 0.05), (q_2.y * 90.0)));
return mix(vec3(0.66, 0.32, 0.18), vec3(0.8, 0.46, 0.26), _e99);
}
default: {
return vec3(0.22, 0.38, 0.17);
}
}
}
float ink(float d_3, float w) {
return lisse(w, -(w), d_3);
}
vec3 soil(vec2 p_6, float x0_, Air a_2) {
vec3 g = vec3(0.0);
vec3 c_7 = vec3(0.0);
float z_2 = (0.9 / max((-0.02 - p_6.y), 0.004));
float x_6 = (x0_ + (p_6.x * z_2));
float _e18 = noise(vec2((x_6 * 0.16), (z_2 * 0.5)));
int _e24 = country((x_6 + ((_e18 - 0.5) * 34.0)));
vec2 q_13 = vec2(x_6, z_2);
float _e31 = noise(vec2((x_6 * 2.2), (z_2 * 3.0)));
float far = lisse(4.0, 60.0, z_2);
switch(_e24) {
case 0: {
vec2 id_5 = floor(vec2((x_6 / 13.0), (log2(z_2) * 1.6)));
vec2 _e43 = hash2_(id_5);
g = mix(vec3(0.26, 0.42, 0.14), vec3(0.4, 0.5, 0.18), _e43.x);
vec3 _e54 = g;
g = mix(_e54, vec3(0.66, 0.58, 0.24), step(0.72, _e43.y));
vec3 _e63 = g;
g = (_e63 * (0.82 + (0.25 * step(0.5, fract((((x_6 * 0.5) * step(0.5, _e43.x)) + (z_2 * 0.9)))))));
break;
}
case 1: {
g = mix(vec3(0.28, 0.42, 0.18), vec3(0.4, 0.39, 0.37), step(0.5, fract((z_2 * 0.21))));
break;
}
case 2: {
g = (vec3(0.27, 0.27, 0.29) * (0.9 + (0.2 * _e31)));
vec3 _e104 = g;
g = mix(_e104, vec3(0.85, 0.82, 0.7), (step(0.92, fract((z_2 * 0.35))) * step(0.5, fract((x_6 * 0.5)))));
break;
}
case 3: {
float t_3 = _group_0_binding_0_fs.time;
float _e135 = noise(vec2(((x_6 * 0.55) + (t_3 * 0.4)), ((z_2 * 1.5) - (t_3 * 0.7))));
float _e147 = noise(vec2(((x_6 * 1.5) - (t_3 * 0.6)), ((z_2 * 3.4) + t_3)));
float w_3 = ((_e135 * 0.6) + (_e147 * 0.4));
float _e151 = ratio();
vec2 _e154 = moon_at((_e151 * 0.5));
float _e156 = ratio();
vec2 _e159 = sun_at((_e156 * 0.5));
float _e161 = day();
float sx = ((_e161 > 0.5) ? _e159.x : _e154.x);
g = mix(vec3(0.05, 0.27, 0.36), vec3(0.1, 0.42, 0.5), w_3);
vec3 _e174 = g;
c_7 = mix((_e174 * a_2.sun), a_2.haze, (0.16 + (0.42 * far)));
vec3 _e184 = c_7;
vec3 _e185 = sunlight();
float _e195 = _group_0_binding_0_fs.sky.y;
float _e204 = _group_0_binding_0_fs.bass;
c_7 = (_e184 + (((_e185 + (((vec3(0.4, 0.5, 0.7) * a_2.night) * (1.0 - _e195)) * 0.7)) * lisse(0.56, 0.8, (w_3 + (0.1 * _e204)))) * (0.1 + (0.9 * exp((-(abs((p_6.x - sx))) * 5.0))))));
vec3 _e225 = c_7;
float _e234 = _group_0_binding_0_fs.bass;
c_7 = (_e225 + ((((vec3(0.9, 0.95, 1.0) * a_2.sun) * lisse((0.8 - (0.1 * _e234)), 0.9, w_3)) * 0.45) * (1.0 - far)));
vec3 _e248 = c_7;
return _e248;
}
case 4: {
g = mix(vec3(0.13, 0.24, 0.09), vec3(0.28, 0.27, 0.13), _e31);
break;
}
case 5: {
g = mix(vec3(0.25, 0.36, 0.17), vec3(0.45, 0.45, 0.44), lisse(0.45, 0.7, _e31));
break;
}
case 6: {
float _e278 = _group_0_binding_0_fs.time;
float _e285 = noise(vec2(((x_6 * 0.4) - (_e278 * 0.9)), (z_2 * 0.9)));
g = (vec3(0.78, 0.6, 0.24) * (0.78 + (0.35 * _e285)));
vec3 _e291 = g;
float _e301 = noise(vec2((x_6 * 0.9), (z_2 * 0.45)));
float _e310 = noise(vec2((x_6 * 6.0), (z_2 * 5.0)));
g = mix(_e291, vec3(0.85, 0.18, 0.12), ((lisse(0.7, 0.78, _e301) * lisse(0.4, 0.75, _e310)) * (1.0 - far)));
break;
}
default: {
float _e332 = noise(vec2((x_6 * 0.5), (z_2 * 1.7)));
g = mix(vec3(0.76, 0.48, 0.28), vec3(0.88, 0.62, 0.38), _e332);
break;
}
}
vec3 _e334 = g;
float _e350 = _group_0_binding_0_fs.land.w;
return (mix(((_e334 * (0.8 + (0.3 * _e31))) * a_2.sun), a_2.haze, (0.62 * far)) + ((a_2.haze * _e350) * 0.15));
}
vec4 over(vec4 a_3, vec3 col, float k_5) {
return vec4(mix(a_3.xyz, col, k_5), max(a_3.w, k_5));
}
vec4 tree(vec4 o_1, vec2 e_1, vec2 h_3, int s_3, Air a_4, float f_3) {
bool local_7 = false;
bool local_8 = false;
vec4 c_8 = vec4(0.0);
float d_4 = 0.0;
vec3 g_1 = vec3(0.0);
float tall = (0.75 + (0.75 * h_3.x));
float _e13 = _group_0_binding_0_fs.time;
float _e26 = _group_0_binding_0_fs.sky.y;
float _e31 = _group_0_binding_0_fs.bass;
float bend = (((0.03 * sin(((_e13 * 1.3) + (h_3.y * 9.0)))) * ((0.4 + _e26) + (0.8 * _e31))) * e_1.y);
vec2 q_14 = vec2((e_1.x - bend), e_1.y);
if (!((abs(q_14.x) > 0.75))) {
local_7 = (q_14.y > (tall * 1.35));
} else {
local_7 = true;
}
bool _e54 = local_7;
if (!(_e54)) {
local_8 = (q_14.y < 0.0);
} else {
local_8 = true;
}
bool _e62 = local_8;
if (_e62) {
return o_1;
}
float _e79 = box((q_14 - vec2(0.0, (tall * 0.25))), vec2(0.045, (tall * 0.3)), 0.01);
float _e80 = ink(_e79, f_3);
vec4 _e81 = over(o_1, (vec3(0.24, 0.16, 0.11) * a_4.sun), _e80);
c_8 = _e81;
float _e88 = noise(((q_14 * 9.0) + (h_3 * 40.0)));
float _e94 = noise(((q_14 * 24.0) + (h_3 * 90.0)));
if ((s_3 == 1)) {
float y_4 = (q_14.y / (tall * 1.3));
float st = fract((y_4 * 5.0));
d_4 = ((abs(q_14.x) - (((1.0 - y_4) * 0.36) * (0.62 + (0.38 * (1.0 - st))))) - (0.02 * _e94));
float _e123 = d_4;
d_4 = max(_e123, (0.16 - y_4));
g_1 = (mix(vec3(0.07, 0.19, 0.11), vec3(0.17, 0.32, 0.16), _e94) * (0.75 + (0.45 * st)));
} else {
if ((s_3 == 2)) {
d_4 = ((length(((q_14 - vec2(0.0, (tall * 0.98))) * vec2(0.72, 1.7))) - 0.4) - (0.06 * _e88));
g_1 = mix(vec3(0.11, 0.24, 0.1), vec3(0.28, 0.42, 0.15), _e94);
} else {
d_4 = ((min((length((q_14 - vec2(0.0, (tall * 0.82)))) - (0.33 * (0.75 + (0.4 * h_3.y)))), min((length((q_14 - vec2(-0.2, (tall * 0.62)))) - 0.23), (length((q_14 - vec2(0.21, (tall * 0.64)))) - 0.24))) - (0.14 * (_e88 - 0.5))) - (0.05 * (_e94 - 0.5)));
g_1 = mix(vec3(0.14, 0.3, 0.08), vec3(0.42, 0.5, 0.14), ((_e94 * 0.8) + (0.2 * h_3.y)));
vec3 _e224 = g_1;
g_1 = mix(_e224, vec3(0.72, 0.36, 0.1), (step(0.9, h_3.y) * 0.8));
}
}
vec4 _e235 = c_8;
vec3 _e236 = g_1;
float _e251 = d_4;
float _e254 = ink(_e251, (f_3 * 1.3));
vec4 _e255 = over(_e235, (((_e236 * a_4.sun) * (0.7 + (0.55 * lisse(0.1, (tall * 1.2), q_14.y)))) * 1.1), _e254);
return _e255;
}
vec3 windows(vec2 g_2, vec2 id, Air a_5, vec3 wall) {
vec2 _e6 = hash2_((floor(g_2) + id));
float _e15 = box((fract(g_2) - vec2(0.5)), vec2(0.27, 0.32), 0.02);
float _e17 = ink(_e15, 0.08);
float on = (step(0.35, _e6.x) * lisse(0.25, 0.7, a_5.night));
float _e45 = band(_e6.y);
return mix(wall, mix(((a_5.haze * 0.35) + (wall * 0.25)), (mix(vec3(1.0, 0.74, 0.4), vec3(0.72, 0.85, 1.0), step(0.86, _e6.y)) * (0.35 + (1.25 * _e45))), on), _e17);
}
vec4 house(vec4 o_2, vec2 e_2, vec2 h_4, Air a_6, float f_4) {
bool local_9 = false;
vec4 c_9 = vec4(0.0);
float w_4 = (0.52 + (0.3 * h_4.x));
float t_4 = (0.46 + (0.36 * step(0.55, h_4.y)));
if (!((abs(e_2.x) > (w_4 + 0.15)))) {
local_9 = (e_2.y > (t_4 + 0.75));
} else {
local_9 = true;
}
bool _e30 = local_9;
if (_e30) {
return o_2;
}
float _e55 = noise((e_2 * 40.0));
vec3 wall_2 = ((mix(vec3(0.86, 0.8, 0.68), mix(vec3(0.78, 0.5, 0.38), vec3(0.62, 0.72, 0.76), step(0.6, h_4.x)), step(0.35, h_4.y)) * a_6.sun) * (0.92 + (0.1 * _e55)));
float _e70 = box((e_2 - vec2(0.0, (t_4 * 0.5))), vec2(w_4, (t_4 * 0.5)), 0.005);
vec2 g_7 = vec2(((((e_2.x / w_4) * 0.5) + 0.5) * 4.0), (((t_4 - e_2.y) * 2.4) + 0.15));
vec3 _e88 = windows(g_7, (h_4 * 90.0), a_6, wall_2);
float _e89 = ink(_e70, f_4);
vec4 _e90 = over(o_2, _e88, _e89);
c_9 = _e90;
vec4 _e92 = c_9;
float _e108 = box((e_2 - vec2((w_4 * 0.25), 0.14)), vec2(0.075, 0.14), 0.01);
float _e109 = ink(_e108, f_4);
vec4 _e110 = over(_e92, (vec3(0.34, 0.2, 0.13) * a_6.sun), _e109);
c_9 = _e110;
float _e122 = box((e_2 - vec2((-(w_4) * 0.45), (t_4 + 0.32))), vec2(0.055, 0.16), 0.01);
vec4 _e123 = c_9;
float _e130 = ink(_e122, f_4);
vec4 _e131 = over(_e123, (vec3(0.55, 0.32, 0.25) * a_6.sun), _e130);
c_9 = _e131;
float y_5 = (e_2.y - t_4);
float rf = max(((abs(e_2.x) - (w_4 + 0.07)) + (y_5 * 1.15)), max(-(y_5), (y_5 - 0.4)));
vec4 _e147 = c_9;
float _e172 = ink(rf, f_4);
vec4 _e173 = over(_e147, ((mix(vec3(0.62, 0.28, 0.19), vec3(0.3, 0.3, 0.36), step(0.5, h_4.x)) * a_6.sun) * (0.72 + (0.35 * step(0.18, fract((y_5 * 13.0)))))), _e172);
return _e173;
}
float limb(vec2 p_7, vec2 a_7, vec2 b, float r0_, float r1_) {
vec2 e_8 = (b - a_7);
float t_5 = clamp((dot((p_7 - a_7), e_8) / max(dot(e_8, e_8), 1e-6)), 0.0, 1.0);
return (length(((p_7 - a_7) - (e_8 * t_5))) - mix(r0_, r1_, t_5));
}
vec4 cow(vec4 o_3, vec2 e_3, vec2 h_5, Air a_8, float f_5) {
bool local_10 = false;
float d_5 = 0.0;
if (!((abs(e_3.x) > 0.4))) {
local_10 = (e_3.y > 0.42);
} else {
local_10 = true;
}
bool _e16 = local_10;
if (_e16) {
return o_3;
}
vec2 q_15 = vec2((e_3.x * ((h_5.y > 0.5) ? 1.0 : -1.0)), e_3.y);
float _e35 = box((q_15 - vec2(0.0, 0.215)), vec2(0.165, 0.08), 0.05);
d_5 = _e35;
float _e37 = d_5;
float _e52 = limb(q_15, vec2(0.16, 0.25), vec2(0.255, (0.1 + (0.14 * step(0.5, h_5.x)))), 0.04, 0.034);
d_5 = min(_e37, _e52);
float _e54 = d_5;
d_5 = min(_e54, max((min(abs((abs(q_15.x) - 0.125)), abs((abs(q_15.x) - 0.095))) - 0.016), max((q_15.y - 0.18), -(q_15.y))));
float _e89 = noise(((q_15 * 11.0) + (h_5 * 50.0)));
float _e95 = d_5;
float _e96 = ink(_e95, f_5);
vec4 _e97 = over(o_3, (mix(vec3(0.94, 0.92, 0.88), vec3(0.2, 0.13, 0.1), step(0.52, _e89)) * a_8.sun), _e96);
return _e97;
}
vec4 tower(vec4 o_4, vec2 e_4, vec2 h_6, float id_1, float half_1, Air a_9, float f_6) {
vec3 wall_1 = vec3(0.52, 0.44, 0.4);
float d_6 = 0.0;
vec3 b_1 = vec3(0.0);
bool local_11 = false;
vec4 c_10 = vec4(0.0);
float t_6 = ((1.4 + ((3.6 * h_6.x) * h_6.x)) + (0.5 * h_6.y));
float w_5 = (half_1 * (0.8 + (0.18 * h_6.y)));
if ((e_4.y > (t_6 + 0.7))) {
return o_4;
}
int style = int((h_6.y * 3.99));
switch(style) {
case 0: {
wall_1 = vec3(0.6, 0.36, 0.28);
break;
}
case 1: {
wall_1 = vec3(0.7, 0.66, 0.58);
break;
}
case 2: {
wall_1 = vec3(0.3, 0.4, 0.48);
break;
}
default: {
break;
}
}
vec3 _e49 = wall_1;
wall_1 = (_e49 * (a_9.sun * (0.86 + (0.18 * step(e_4.x, (w_5 * 0.4))))));
d_6 = max((abs(e_4.x) - w_5), (e_4.y - t_6));
float cols = (4.0 + floor((h_6.x * 4.0)));
vec2 g_8 = vec2(((((e_4.x / w_5) * 0.5) + 0.5) * cols), (((t_6 - 0.16) - e_4.y) * 3.1));
vec3 _e88 = wall_1;
b_1 = _e88;
if ((e_4.y < (t_6 - 0.16))) {
local_11 = (e_4.y > 0.55);
} else {
local_11 = false;
}
bool _e100 = local_11;
if (_e100) {
vec3 _e105 = wall_1;
vec3 _e106 = windows(g_8, vec2((id_1 * 13.0), 7.0), a_9, _e105);
b_1 = _e106;
}
if ((e_4.y < 0.5)) {
float s_5 = ((((e_4.x / w_5) * 0.5) + 0.5) * 3.0);
vec2 _e124 = hash2_(vec2((floor(s_5) + (id_1 * 5.0)), 71.0));
float _e126 = band(_e124.x);
float _e138 = box(vec2((fract(s_5) - 0.5), (e_4.y - 0.19)), vec2(0.4, 0.16), 0.02);
float _e140 = ink(_e138, 0.04);
vec3 _e141 = b_1;
b_1 = mix(_e141, mix((vec3(0.16, 0.18, 0.2) * a_9.sun), (vec3(1.0, 0.8, 0.5) * (0.5 + (0.7 * _e126))), (0.25 + (0.6 * a_9.night))), _e140);
float _e175 = box(vec2((fract(s_5) - 0.5), (e_4.y - 0.42)), vec2(0.4, 0.055), 0.02);
float _e177 = ink(_e175, 0.03);
vec3 _e178 = b_1;
vec3 _e180 = tint(_e124.y);
vec3 _e182 = hue(_e124.x);
b_1 = mix(_e178, (mix(_e180, _e182, 0.4) * ((0.35 * a_9.sun) + vec3(((0.15 + (1.4 * _e126)) * (0.3 + a_9.night))))), _e177);
}
vec3 _e200 = b_1;
vec3 _e201 = wall_1;
float _e211 = ink((abs(((e_4.y - t_6) + 0.05)) - 0.035), f_6);
b_1 = mix(_e200, (_e201 * 1.15), _e211);
vec3 _e213 = b_1;
float _e214 = d_6;
float _e215 = ink(_e214, f_6);
vec4 _e216 = over(o_4, _e213, _e215);
c_10 = _e216;
float _e228 = box((e_4 - vec2((w_5 * 0.35), (t_6 + 0.16))), vec2(0.13, 0.16), 0.03);
float an = max((abs((e_4.x + (w_5 * 0.4))) - 0.016), max((t_6 - e_4.y), ((e_4.y - t_6) - 0.55)));
vec4 _e244 = c_10;
float _e251 = ink(_e228, f_6);
float _e252 = ink(an, f_6);
vec4 _e254 = over(_e244, (vec3(0.3, 0.26, 0.25) * a_9.sun), max(_e251, _e252));
c_10 = _e254;
vec4 _e255 = c_10;
float _e278 = _group_0_binding_0_fs.beat;
float _e286 = c_10.w;
c_10 = vec4((_e255.xyz + ((((vec3(1.0, 0.15, 0.1) * exp((-(length((e_4 - vec2((-(w_5) * 0.4), (t_6 + 0.55))))) * 14.0))) * a_9.night) * (0.3 + _e278)) * 1.4)), max(_e286, ((exp((-(length((e_4 - vec2((-(w_5) * 0.4), (t_6 + 0.55))))) * 14.0)) * a_9.night) * 0.5)));
vec4 _e305 = c_10;
return _e305;
}
vec4 sail(vec4 o_5, vec2 e0_, vec2 h_7, Air a_10, float f_7) {
bool local_12 = false;
bool local_13 = false;
vec4 c_11 = vec4(0.0);
float _e7 = _group_0_binding_0_fs.time;
mat2x2 _e17 = rot((0.06 * sin(((_e7 * 0.9) + (h_7.x * 9.0)))));
float _e20 = _group_0_binding_0_fs.time;
vec2 e_9 = (_e17 * (e0_ - vec2(0.0, (0.04 * sin(((_e20 * 1.1) + (h_7.y * 9.0)))))));
if (!((abs(e_9.x) > 0.9))) {
local_12 = (e_9.y > 1.7);
} else {
local_12 = true;
}
bool _e45 = local_12;
if (!(_e45)) {
local_13 = (e_9.y < -0.2);
} else {
local_13 = true;
}
bool _e53 = local_13;
if (_e53) {
return o_5;
}
float hull = max(((e_9.y - 0.12) - ((0.1 * e_9.x) * e_9.x)), max(((-0.1 - e_9.y) + ((0.5 * e_9.x) * e_9.x)), (abs(e_9.x) - 0.52)));
float main_ = max(max((-(e_9.x) + 0.03), (0.2 - e_9.y)), ((e_9.x * 1.0) + ((e_9.y - 1.45) * 0.42)));
float jib = max(max((e_9.x + 0.03), (0.22 - e_9.y)), (-(e_9.x) + ((e_9.y - 1.3) * 0.42)));
float _e124 = ink(main_, f_7);
vec4 _e125 = over(o_5, ((vec3(0.96, 0.95, 0.9) * a_10.sun) * (0.85 + (0.3 * e_9.y))), _e124);
c_11 = _e125;
vec4 _e127 = c_11;
vec3 _e133 = tint(h_7.x);
float _e138 = ink(jib, f_7);
vec4 _e139 = over(_e127, (mix(vec3(0.9, 0.3, 0.2), _e133, 0.4) * a_10.sun), _e138);
c_11 = _e139;
vec4 _e140 = c_11;
float _e155 = ink(hull, f_7);
vec4 _e156 = over(_e140, ((mix(vec3(0.92), vec3(0.18, 0.28, 0.45), step(0.5, h_7.y)) * a_10.sun) * 0.9), _e155);
return _e156;
}
vec4 turbine(vec4 o_6, vec2 e_5, vec2 h_8, Air a_11, float f_8) {
bool local_14 = false;
vec4 c_12 = vec4(0.0);
float t_7 = (3.0 + h_8.x);
if (!((abs(e_5.x) > 1.7))) {
local_14 = (e_5.y > (t_7 + 1.7));
} else {
local_14 = true;
}
bool _e20 = local_14;
if (_e20) {
return o_6;
}
vec3 white = (vec3(0.92, 0.94, 0.96) * a_11.sun);
float _e44 = ink(max(((abs(e_5.x) - 0.07) + (0.012 * e_5.y)), (e_5.y - t_7)), f_8);
vec4 _e45 = over(o_6, (white * (1.0 - (1.5 * e_5.x))), _e44);
c_12 = _e45;
float _e49 = _group_0_binding_0_fs.time;
float _e59 = _group_0_binding_0_fs.subject.w;
mat2x2 _e67 = rot((((_e49 * (0.9 + (0.5 * h_8.y))) + (_e59 * 0.35)) + (h_8.x * 9.0)));
vec2 q_16 = (_e67 * (e_5 - vec2(0.0, t_7)));
float k_13 = (floor(((atan(q_16.y, q_16.x) / 2.0944) + 0.5)) * 2.0944);
mat2x2 _e83 = rot(-(k_13));
vec2 b_2 = (_e83 * q_16);
vec4 _e85 = c_12;
float _e94 = limb(b_2, vec2(0.05, 0.0), vec2(1.5, 0.0), 0.062, 0.014);
float _e95 = ink(_e94, f_8);
vec4 _e96 = over(_e85, white, _e95);
c_12 = _e96;
vec4 _e97 = c_12;
float _e103 = ink((length(q_16) - 0.085), f_8);
vec4 _e104 = over(_e97, (white * 0.85), _e103);
c_12 = _e104;
vec4 _e105 = c_12;
float _e126 = _group_0_binding_0_fs.beat;
float _e130 = c_12.w;
return vec4((_e105.xyz + (((vec3(1.0, 0.1, 0.05) * exp((-(length((e_5 - vec2(0.0, (t_7 + 0.08))))) * 12.0))) * a_11.night) * _e126)), _e130);
}
vec4 cactus(vec4 o_7, vec2 e_6, vec2 h_9, Air a_12, float f_9) {
bool local_15 = false;
float d_7 = 0.0;
float t_8 = (0.55 + (0.55 * h_9.x));
if (!((abs(e_6.x) > 0.5))) {
local_15 = (e_6.y > (t_8 + 0.2));
} else {
local_15 = true;
}
bool _e22 = local_15;
if (_e22) {
return o_7;
}
float _e30 = limb(e_6, vec2(0.0, 0.0), vec2(0.0, t_8), 0.075, 0.07);
d_7 = _e30;
float _e32 = d_7;
float _e43 = limb(e_6, vec2(0.0, (t_8 * 0.4)), vec2(0.22, (t_8 * 0.44)), 0.045, 0.05);
float _e54 = limb(e_6, vec2(0.22, (t_8 * 0.44)), vec2(0.23, (t_8 * 0.8)), 0.05, 0.045);
d_7 = min(_e32, min(_e43, _e54));
float _e57 = d_7;
float _e68 = limb(e_6, vec2(0.0, (t_8 * 0.55)), vec2(-0.2, (t_8 * 0.58)), 0.042, 0.045);
float _e79 = limb(e_6, vec2(-0.2, (t_8 * 0.58)), vec2(-0.2, (t_8 * 0.86)), 0.045, 0.04);
d_7 = min(_e57, min(_e68, _e79));
float _e99 = d_7;
float _e100 = ink(_e99, f_9);
vec4 _e101 = over(o_7, ((vec3(0.24, 0.42, 0.22) * a_12.sun) * (0.8 + (0.3 * step(0.5, fract((e_6.x * 26.0)))))), _e100);
return _e101;
}
vec3 row(vec3 c0_, vec2 p_8, float x0_1, float z, float w_1, float seed, Air a_13) {
bool local_16 = false;
vec4 o_8 = vec4(0.0);
bool local_17 = false;
bool local_18 = false;
bool local_19 = false;
float ground = (-0.02 - (0.9 / z));
float y_6 = ((p_8.y - ground) * z);
if (!((y_6 < -0.12))) {
local_16 = (y_6 > 5.6);
} else {
local_16 = true;
}
bool _e22 = local_16;
if (_e22) {
return c0_;
}
float x_7 = ((x0_1 + (p_8.x * z)) / w_1);
float id_6 = floor(x_7);
vec2 _e29 = hash2_(vec2(id_6, seed));
vec2 _e33 = hash2_(vec2(id_6, (seed + 40.0)));
float mid_1 = ((id_6 + 0.5) * w_1);
float _e42 = noise(vec2((mid_1 * 0.16), (z * 0.5)));
int _e48 = country((mid_1 + ((_e42 - 0.5) * 34.0)));
float half_2 = (w_1 * 0.5);
vec2 e_10 = vec2((((fract(x_7) - 0.5) * w_1) - (((_e33.y - 0.5) * w_1) * 0.3)), y_6);
float _e63 = px();
float f_13 = ((_e63 * z) * 1.2);
bool near = (z < 15.0);
switch(_e48) {
case 0: {
if ((_e29.x < 0.52)) {
vec4 _e75 = o_8;
vec4 _e77 = tree(_e75, e_10, _e33, 0, a_13, f_13);
o_8 = _e77;
} else {
if ((_e29.x < 0.68)) {
local_17 = !(near);
} else {
local_17 = false;
}
bool _e85 = local_17;
if (_e85) {
vec4 _e86 = o_8;
vec4 _e87 = house(_e86, e_10, _e33, a_13, f_13);
o_8 = _e87;
} else {
if ((_e29.x < 0.9)) {
local_18 = near;
} else {
local_18 = false;
}
bool _e94 = local_18;
if (_e94) {
vec4 _e95 = o_8;
vec4 _e96 = cow(_e95, e_10, _e33, a_13, f_13);
o_8 = _e96;
}
}
}
break;
}
case 1: {
if ((_e29.x < 0.7)) {
vec4 _e100 = o_8;
vec4 _e101 = house(_e100, e_10, _e33, a_13, f_13);
o_8 = _e101;
} else {
vec4 _e102 = o_8;
vec4 _e104 = tree(_e102, e_10, _e33, 0, a_13, f_13);
o_8 = _e104;
}
break;
}
case 2: {
vec4 _e105 = o_8;
vec4 _e111 = tower(_e105, vec2(((fract(x_7) - 0.5) * w_1), y_6), _e29, id_6, half_2, a_13, f_13);
o_8 = _e111;
break;
}
case 3: {
if (!(near)) {
if ((_e29.x < 0.3)) {
vec4 _e116 = o_8;
vec4 _e117 = sail(_e116, e_10, _e33, a_13, f_13);
o_8 = _e117;
}
} else {
if ((_e29.x < 0.14)) {
vec4 _e121 = o_8;
vec4 _e122 = sail(_e121, e_10, _e33, a_13, f_13);
o_8 = _e122;
}
}
break;
}
case 4: {
vec4 _e123 = o_8;
vec4 _e141 = tree(_e123, vec2((((fract(x_7) - 0.5) * w_1) - ((_e33.y - 0.5) * 0.4)), y_6), _e33, ((_e29.x > 0.35) ? 1 : 0), a_13, f_13);
o_8 = _e141;
break;
}
case 5: {
if ((_e29.x < 0.7)) {
vec4 _e145 = o_8;
vec4 _e147 = tree(_e145, e_10, _e33, 1, a_13, f_13);
o_8 = _e147;
} else {
if ((_e29.x < 0.78)) {
vec4 _e151 = o_8;
vec4 _e152 = house(_e151, e_10, _e33, a_13, f_13);
o_8 = _e152;
}
}
break;
}
case 6: {
if ((_e29.x < 0.3)) {
local_19 = !(near);
} else {
local_19 = false;
}
bool _e160 = local_19;
if (_e160) {
vec4 _e161 = o_8;
vec4 _e162 = turbine(_e161, e_10, _e33, a_13, f_13);
o_8 = _e162;
} else {
if ((_e29.x > 0.86)) {
vec4 _e166 = o_8;
vec4 _e168 = tree(_e166, e_10, _e33, 0, a_13, f_13);
o_8 = _e168;
}
}
break;
}
default: {
if ((_e29.x < 0.42)) {
vec4 _e172 = o_8;
vec4 _e173 = cactus(_e172, e_10, _e33, a_13, f_13);
o_8 = _e173;
}
break;
}
}
float _e175 = o_8.w;
if ((_e175 <= 0.0)) {
return c0_;
}
vec4 _e178 = o_8;
float _e196 = o_8.w;
return mix(c0_, mix(_e178.xyz, a_13.haze, (clamp(((z - 6.0) / 60.0), 0.0, 0.7) * (1.0 - (0.45 * a_13.night)))), _e196);
}
vec3 scenery(vec2 p_9, float x0_2, Air a_14, float wide_4) {
vec3 c_13 = vec3(0.0);
vec3 g_3 = vec3(0.0);
vec2 d_10 = vec2(p_9.x, (p_9.y - -0.02));
if ((d_10.y > 0.0)) {
float x_8 = (x0_2 + (p_9.x * 60.0));
float r_4 = fract((x_8 / 128.0));
int _e20 = country(x_8);
float near_1 = lisse(0.9, 1.0, r_4);
float _e24 = far_top(x_8, _e20);
float _e29 = far_top(x_8, ((_e20 + 1) % 8));
float top_1 = mix(_e24, _e29, near_1);
int k_14 = ((near_1 > 0.5) ? ((_e20 + 1) % 8) : _e20);
float _e39 = px();
if ((d_10.y > (top_1 - _e39))) {
vec3 _e44 = heaven(d_10, wide_4, (x0_2 * 0.004));
vec3 _e45 = rainbow(d_10);
c_13 = (_e44 + _e45);
vec2 _e47 = sun_at(wide_4);
float e_11 = length((d_10 - _e47));
vec3 _e50 = c_13;
vec3 _e51 = sunlight();
float _e68 = _group_0_binding_0_fs.sky.y;
c_13 = (_e50 + ((_e51 * ((lisse(0.041, 0.036, e_11) * 1.4) + (0.3 * exp((-(e_11) * 16.0))))) * (1.0 - _e68)));
}
float _e74 = px();
if ((d_10.y < (top_1 + _e74))) {
vec3 _e79 = far_tone(_e20, vec2(x_8, d_10.y), top_1);
g_3 = _e79;
if ((near_1 > 0.0)) {
vec3 _e83 = g_3;
vec3 _e90 = far_tone(((_e20 + 1) % 8), vec2(x_8, d_10.y), top_1);
g_3 = mix(_e83, _e90, near_1);
}
vec3 _e92 = g_3;
float _e100 = noise(vec2((x_8 * 0.6), (d_10.y * 60.0)));
g_3 = (_e92 * (a_14.sun * (0.88 + (0.2 * _e100))));
if ((k_14 == 2)) {
vec2 q_17 = vec2((x_8 * 0.28), (d_10.y * 60.0));
vec3 _e115 = g_3;
float _e121 = hash(floor(q_17));
float _e122 = band(_e121);
float _e140 = box((fract((q_17 * vec2(5.0, 1.0))) - vec2(0.5)), vec2(0.24, 0.25), 0.02);
float _e142 = ink(_e140, 0.12);
float _e148 = hash(floor((q_17 * vec2(5.0, 1.0))));
g_3 = mix(_e115, (vec3(1.0, 0.76, 0.42) * (0.3 + (1.2 * _e122))), ((_e142 * step(0.45, _e148)) * lisse(0.3, 0.8, a_14.night)));
}
vec3 _e158 = g_3;
g_3 = mix(_e158, a_14.haze, (mix(((_e20 == 5) ? 0.26 : 0.52), ((_e20 == 4) ? 0.26 : 0.52), near_1) * (1.0 - (0.35 * a_14.night))));
vec3 _e178 = c_13;
vec3 _e179 = g_3;
float _e185 = _group_0_binding_0_fs.size.y;
c_13 = mix(_e178, _e179, clamp((((top_1 - d_10.y) * _e185) + 0.5), 0.0, 1.0));
}
} else {
vec3 _e193 = soil(p_9, x0_2, a_14);
c_13 = _e193;
}
vec3 _e194 = c_13;
vec3 _e198 = row(_e194, p_9, x0_2, 32.0, 3.4, 11.0, a_14);
c_13 = _e198;
vec3 _e199 = c_13;
vec3 _e205 = row(_e199, p_9, (x0_2 + 1.3), 20.0, 2.9, 12.0, a_14);
c_13 = _e205;
vec3 _e206 = c_13;
vec3 _e212 = row(_e206, p_9, (x0_2 + 0.6), 12.5, 2.5, 13.0, a_14);
c_13 = _e212;
vec3 _e213 = c_13;
vec3 _e219 = row(_e213, p_9, (x0_2 + 1.9), 8.0, 3.1, 14.0, a_14);
return _e219;
}
vec3 hedge(vec3 c0_1, vec2 q_3, float x0_3, Air a_15) {
vec3 g_4 = vec3(0.16, 0.27, 0.1);
float x_9 = (x0_3 + (q_3.x * 1.15));
int _e8 = country(x_9);
float _e13 = noise(vec2((x_9 * 0.55), 4.0));
float _e22 = noise(vec2((x_9 * 1.7), 8.0));
float top_2 = ((-0.205 + (0.045 * _e13)) + (0.02 * _e22));
if ((_e8 == 2)) {
g_4 = vec3(0.26, 0.25, 0.26);
}
if ((_e8 == 3)) {
g_4 = vec3(0.42, 0.36, 0.26);
}
if ((_e8 == 5)) {
g_4 = vec3(0.22, 0.26, 0.2);
}
if ((_e8 == 6)) {
g_4 = vec3(0.48, 0.42, 0.18);
}
if ((_e8 == 7)) {
g_4 = vec3(0.58, 0.36, 0.2);
}
float _e67 = noise(vec2((x_9 * 0.9), (q_3.y * 120.0)));
float _e76 = noise(vec2((x_9 * 2.1), (q_3.y * 46.0)));
float streak = ((_e67 * 0.6) + (_e76 * 0.4));
vec3 _e80 = g_4;
return mix(c0_1, (((_e80 * a_15.sun) * (0.45 + (0.85 * streak))) * (0.75 + (1.2 * lisse(-0.34, -0.18, q_3.y)))), lisse(0.022, -0.018, (q_3.y - top_2)));
}
vec3 raw(vec3 c_14) {
return (-(log((vec3(1.0) - min(c_14, vec3(0.988))))) / vec3(2.145));
}
float fresnel(vec2 p_10) {
float c_18 = (1.0 / sqrt((1.0 + (dot(p_10, p_10) * 3.2))));
return (0.04 + (0.96 * pow((1.0 - c_18), 2.6)));
}
vec3 table(vec2 p_11, vec3 c0_2, vec3 sun, float night, vec3 lamp, vec3 room) {
vec3 c_15 = vec3(0.0);
bool local_20 = false;
bool local_21 = false;
float _e6 = px();
vec2 _e7 = pane();
float _e8 = ratio();
float wide_6 = (_e8 * 0.5);
c_15 = c0_2;
float y_7 = (p_11.y - -0.352);
float shelf = max(((abs(p_11.x) - _e7.x) - 0.02), max(y_7, (-0.04 - y_7)));
float deep = (-(y_7) / 0.1);
if ((y_7 < 0.0)) {
float _e39 = noise(vec2((p_11.x * 3.0), (y_7 * 30.0)));
float _e46 = noise(vec2(((p_11.x * 5.0) + (0.8 * _e39)), (y_7 * 70.0)));
vec3 wood = mix(vec3(0.36, 0.2, 0.1), vec3(0.56, 0.34, 0.18), _e46);
vec3 gl = (((sun * 0.3) * exp((-(abs(p_11.x)) * 1.2))) + ((lamp * 0.75) * exp((-(length(((p_11 - vec2((-(_e7.x) + 0.235), -0.352)) * vec2(1.0, 2.0)))) * 5.0))));
c_15 = (((wood * ((room * 1.05) + gl)) * (1.0 - (0.3 * deep))) + (((sun * 0.05) + (lamp * 0.04)) * lisse(0.01, 0.0, -(y_7))));
}
vec2 cup = (p_11 - vec2(0.215, (-0.352 - 0.02)));
{
float sh = (length(((cup - vec2(0.0, -0.004)) * vec2(1.0, 4.0))) - 0.078);
vec3 _e120 = c_15;
float _e128 = ink(sh, _e6);
c_15 = mix(_e120, ((vec3(0.9, 0.88, 0.82) * room) * 1.25), _e128);
vec3 _e130 = c_15;
float _e143 = ink((length(((cup - vec2(0.0, 0.002)) * vec2(1.0, 4.0))) - 0.046), 0.006);
c_15 = (_e130 * (1.0 - (0.35 * _e143)));
float side_2 = (0.046 - ((0.01 * lisse(0.06, 0.0, cup.y)) * lisse(0.06, 0.0, cup.y)));
float body_1 = max((abs(cup.x) - side_2), max((-(cup.y) + ((0.1 * cup.x) * cup.x)), (cup.y - 0.076)));
float handle = (abs((length(((cup - vec2(0.052, 0.042)) * vec2(1.0, 0.9))) - 0.017)) - 0.0045);
float tone = ((0.7 + (0.45 * sqrt(max((1.0 - pow((cup.x / 0.05), 2.0)), 0.0)))) - (3.0 * cup.x));
vec3 _e210 = c_15;
float _e218 = ink(handle, _e6);
c_15 = mix(_e210, ((vec3(0.92, 0.9, 0.85) * room) * 1.15), _e218);
vec3 _e220 = c_15;
float _e229 = ink(body_1, _e6);
c_15 = mix(_e220, (((vec3(0.94, 0.92, 0.87) * room) * tone) * 1.15), _e229);
vec3 _e231 = c_15;
vec4 _e234 = _group_0_binding_0_fs.accent;
float _e250 = ink(max((abs((cup.y - 0.05)) - 0.005), (abs(cup.x) - side_2)), _e6);
c_15 = mix(_e231, (((_e234.xyz * room) * tone) * 1.3), _e250);
vec2 sur = ((cup - vec2(0.0, 0.076)) * vec2(1.0, 3.6));
float r_5 = length(sur);
vec3 _e261 = c_15;
float _e273 = ink((r_5 - 0.046), (_e6 * 2.0));
c_15 = mix(_e261, ((vec3(0.96, 0.94, 0.9) * room) * 1.3), _e273);
float _e279 = _group_0_binding_0_fs.time;
float _e286 = _group_0_binding_0_fs.bass;
float ring = ((sin(((r_5 * 520.0) - (_e279 * 14.0))) * _e286) * exp((-(r_5) * 14.0)));
vec3 _e293 = c_15;
float _e318 = ink((r_5 - 0.041), (_e6 * 2.0));
c_15 = mix(_e293, (((vec3(0.22, 0.11, 0.05) * room) * 1.6) + (((sun * 0.25) + (lamp * 0.35)) * (0.1 + (0.9 * max(ring, 0.0))))), _e318);
vec2 st_1 = (cup - vec2(0.0, 0.08));
if ((st_1.y > 0.0)) {
local_20 = (st_1.y < 0.2);
} else {
local_20 = false;
}
bool _e333 = local_20;
if (_e333) {
float _e340 = _group_0_binding_0_fs.time;
float v_3 = ((exp(-(pow(((st_1.x - ((0.018 * sin(((st_1.y * 34.0) - (_e340 * 1.6)))) * (st_1.y * 9.0))) / (0.007 + (0.1 * st_1.y))), 2.0))) * lisse(0.0, 0.02, st_1.y)) * lisse(0.2, 0.04, st_1.y));
vec3 _e372 = c_15;
float _e382 = _group_0_binding_0_fs.level1_.y;
c_15 = (_e372 + ((((sun * 0.35) + (lamp * 0.5)) * v_3) * (0.16 + (0.22 * _e382))));
}
}
{
mat2x2 _e390 = rot(-0.06);
vec2 q_18 = (_e390 * (p_11 - vec2(-0.055, (-0.352 - 0.022))));
float _e401 = box(q_18, vec2(0.098, 0.0135), 0.003);
vec3 _e402 = c_15;
float _e411 = box((q_18 + vec2(0.0, 0.01)), vec2(0.1, 0.012), 0.004);
float _e413 = ink(_e411, 0.006);
c_15 = (_e402 * (1.0 - (0.35 * _e413)));
vec3 _e419 = c_15;
float _e436 = ink(_e401, _e6);
c_15 = mix(_e419, ((vec3(0.9, 0.86, 0.76) * room) * (0.8 + (0.3 * step(0.5, fract((q_18.y * 300.0)))))), _e436);
vec3 _e438 = c_15;
vec4 _e445 = _group_0_binding_0_fs.second;
float _e464 = ink(max((abs((abs(q_18.y) - 0.0125)) - 0.0022), (abs(q_18.x) - 0.101)), _e6);
c_15 = mix(_e438, ((mix(vec3(0.12, 0.3, 0.36), _e445.xyz, 0.3) * room) * 1.3), _e464);
}
{
vec2 q_19 = (p_11 - vec2((-(_e7.x) + 0.235), (-0.352 - 0.018)));
float _e482 = box((q_19 - vec2(0.0, 0.058)), vec2(0.0042, 0.06), 0.002);
float _e487 = box(q_19, vec2(0.04, 0.0065), 0.005);
float stem = min(_e482, _e487);
vec3 _e489 = c_15;
float _e504 = ink(stem, _e6);
c_15 = mix(_e489, ((vec3(0.85, 0.66, 0.34) * (room + vec3(0.1))) * (1.0 + (18.0 * q_19.x))), _e504);
float sh_1 = max(((abs(q_19.x) - 0.036) - (0.36 * (0.175 - q_19.y))), max((q_19.y - 0.175), (0.108 - q_19.y)));
float _e532 = _group_0_binding_0_fs.beat;
float on_1 = (0.25 + ((1.5 * (0.25 + (0.75 * night))) * (0.8 + (0.35 * _e532))));
vec3 _e540 = c_15;
float _e561 = ink(sh_1, _e6);
c_15 = mix(_e540, ((vec3(0.98, 0.76, 0.46) * ((room * 0.6) + vec3((on_1 * 0.55)))) * (0.78 + (0.35 * lisse(0.17, 0.11, q_19.y)))), _e561);
vec3 _e563 = c_15;
c_15 = (_e563 + ((lamp * exp((-(length(((q_19 - vec2(0.0, 0.105)) * vec2(1.0, 1.3)))) * 9.0))) * 0.5));
}
float sx_1 = (abs(p_11.x) - wide_6);
float bend_1 = ((0.105 + (0.022 * lisse(0.1, 0.25, p_11.y))) - (0.018 * p_11.y));
float seat = max((-(sx_1) - bend_1), ((p_11.y - 0.255) - (0.05 * lisse(-0.1, 0.0, sx_1))));
if ((seat < 0.012)) {
float _e612 = ratio();
local_21 = (_e612 > 1.3);
} else {
local_21 = false;
}
bool _e616 = local_21;
if (_e616) {
float z_3 = clamp(((sx_1 + bend_1) / 0.12), 0.0, 1.0);
float round_ = sin(((z_3 * 2.6) + 0.15));
float seam = (exp(-(pow(((p_11.y - 0.085) * 60.0), 2.0))) + exp(-(pow(((p_11.y + 0.235) * 60.0), 2.0))));
vec4 _e653 = _group_0_binding_0_fs.second;
float _e671 = noise((p_11 * 90.0));
vec3 v_4 = (((mix(vec3(0.07, 0.24, 0.31), (_e653.xyz * 0.45), 0.25) * (0.45 + (0.75 * round_))) * (1.0 - (0.55 * seam))) * (0.94 + (0.06 * _e671)));
float rim = exp(-(pow(((seat + 0.01) * 190.0), 2.0)));
vec3 _e685 = c_15;
c_15 = mix(_e685, ((v_4 * ((room * 1.35) + ((lamp * 0.45) * step(p_11.x, 0.0)))) + (rim * (((room * 0.1) + (sun * 0.1)) + (lamp * 0.1)))), lisse(0.006, -0.005, seat));
}
vec3 _e710 = c_15;
return _e710;
}
vec3 carriage(vec2 p0_, vec3 c0_3, vec3 sun_1, float night_1) {
vec3 c_16 = vec3(0.0);
vec3 w_2 = vec3(0.0);
vec3 l_1 = vec3(0.0);
bool local_22 = false;
bool local_23 = false;
bool local_24 = false;
bool local_25 = false;
bool local_26 = false;
bool local_27 = false;
float _e4 = px();
vec2 _e5 = jolt();
vec2 p_14 = (p0_ + _e5);
vec2 _e7 = pane();
vec2 e_12 = (p_14 - PANE);
float _e11 = box(e_12, _e7, 0.125);
float _e23 = _group_0_binding_0_fs.beat;
vec3 lamp_2 = ((vec3(1.0, 0.7, 0.4) * (0.1 + (0.55 * night_1))) * (0.85 + (0.2 * _e23)));
vec3 room_1 = (((sun_1 * 0.56) + (lamp_2 * 0.8)) + vec3(0.03));
c_16 = c0_3;
float _e38 = ratio();
float wide_7 = (_e38 * 0.5);
float shine = (exp(-(pow(((((e_12.x * 0.8) + (e_12.y * 0.6)) - 0.35) * 6.0), 2.0))) + (0.6 * exp(-(pow(((((e_12.x * 0.8) + (e_12.y * 0.6)) - 0.1) * 16.0), 2.0)))));
vec3 _e74 = c_16;
c_16 = (_e74 + (((sun_1 * 0.035) + (lamp_2 * 0.03)) * shine));
vec2 bulb = (e_12 - vec2((-(_e7.x) + 0.235), -0.115));
vec3 _e89 = c_16;
c_16 = (_e89 + ((lamp_2 * night_1) * ((exp((-(length((bulb * vec2(1.0, 0.8)))) * 26.0)) * 0.4) + (0.05 * exp((-(length(bulb)) * 5.0))))));
float _e112 = fresnel(p_14);
float back = (_e112 * (0.35 + (0.65 * night_1)));
float seats = lisse(0.02, -0.02, ((abs((abs((e_12.x + 0.03)) - (_e7.x * 0.62))) - 0.085) + (0.25 * max((e_12.y + 0.02), 0.0))));
vec3 _e140 = c_16;
c_16 = ((_e140 * (1.0 - (back * 0.55))) + ((((((room_1 * vec3(0.6, 0.5, 0.4)) * (0.35 + (0.45 * lisse(-0.3, 0.3, e_12.y)))) * (1.0 - (0.45 * seats))) + (lamp_2 * 0.25)) * back) * 0.75));
vec2 _e172 = gaze();
float _e181 = box((e_12 + (_e172 * 0.55)), (_e7 - vec2(0.017, 0.018)), 0.111);
vec3 _e182 = c_16;
c_16 = (_e182 * (1.0 - (0.6 * lisse(-0.045, 0.0, _e181))));
if ((_e181 > -(_e4))) {
vec2 n_5 = normalize(((sign(e_12) * max((((abs(e_12) - _e7) + vec2(0.125)) + vec2(0.005)), vec2(0.0))) + vec2(0.0001)));
float k_15 = clamp((_e181 / 0.018), 0.0, 1.0);
vec3 jamb = (vec3(0.56, 0.5, 0.42) * ((((sun_1 * ((0.1 + (0.55 * max(-(n_5.y), 0.0))) + (0.16 * abs(n_5.x)))) * (1.0 - (0.55 * k_15))) + (room_1 * 0.2)) + ((lamp_2 * 0.3) * max(-(n_5.y), 0.0))));
vec3 _e250 = c_16;
float _e252 = ink(-(_e181), _e4);
c_16 = mix(_e250, jamb, _e252);
vec3 _e254 = c_16;
float _e260 = ink((abs(_e181) - 0.0016), _e4);
c_16 = mix(_e254, vec3(0.018), (_e260 * 0.8));
}
if ((_e11 > -(_e4))) {
bool low_1 = (p_14.y < -0.245);
float _e285 = noise((p_14 * 170.0));
w_2 = (vec3(0.42, 0.35, 0.28) * ((0.88 + (0.1 * step(0.5, fract((p_14.x * 26.0))))) + (0.06 * _e285)));
if (low_1) {
float _e302 = noise((p_14 * vec2(5.0, 40.0)));
float _e310 = noise(vec2(((p_14.x * 6.0) + (_e302 * 0.8)), (p_14.y * 90.0)));
w_2 = (vec3(0.34, 0.18, 0.09) * (0.72 + (0.5 * _e310)));
}
l_1 = ((room_1 * (0.62 + (0.5 * lisse(-0.5, 0.4, p_14.y)))) + ((lamp_2 * 0.9) * exp((-(length((p_14 - vec2((-(_e7.x) + 0.235), -0.05)))) * 4.5))));
vec3 _e342 = c_16;
vec3 _e343 = w_2;
vec3 _e344 = l_1;
float _e349 = ink(-(_e11), _e4);
c_16 = mix(_e342, ((_e343 * _e344) * 1.35), _e349);
vec3 _e351 = c_16;
c_16 = (_e351 * (1.0 - ((0.45 * exp((-(max((_e11 - 0.026), 0.0)) * 40.0))) * step(0.026, _e11))));
float frame = max(-(_e11), (_e11 - 0.026));
float k_16 = clamp((_e11 / 0.026), 0.0, 1.0);
vec2 n_6 = normalize(((sign(e_12) * max(((abs(e_12) - _e7) + vec2(0.125)), vec2(0.0))) + vec2(0.0001)));
float slope = ((k_16 < 0.32) ? -1.0 : ((k_16 > 0.68) ? 1.0 : 0.0));
float bevel = ((0.62 + (0.55 * dot((n_6 * slope), vec2(-0.4472136, 0.8944272)))) + (0.1 * k_16));
vec3 _e412 = c_16;
float _e436 = ink(frame, _e4);
c_16 = mix(_e412, ((((vec3(0.74, 0.69, 0.6) * room_1) * 1.35) * bevel) + (((sun_1 * 0.1) + (lamp_2 * 0.1)) * exp(-(pow(((k_16 - 0.32) * 14.0), 2.0))))), _e436);
float run_1 = (abs((_e11 - 0.034)) - 0.0016);
float _e450 = loopband((atan((e_12.y * 2.0), e_12.x) / TAU));
vec3 _e451 = c_16;
vec3 _e452 = tint(_e450);
float _e458 = ink(run_1, _e4);
c_16 = mix(_e451, (_e452 * (0.1 + (1.5 * _e450))), _e458);
vec3 _e460 = c_16;
vec3 _e461 = tint(_e450);
c_16 = (_e460 + (((_e461 * exp((-(abs((_e11 - 0.034))) * 60.0))) * 0.16) * _e450));
}
vec2 _e474 = gaze();
vec2 pc = (p_14 + (_e474 * 0.8));
float _e480 = _group_0_binding_0_fs.time;
float _e488 = _group_0_binding_0_fs.bass;
float _e493 = _group_0_binding_0_fs.time;
float sway = ((0.01 * sin((_e480 * 0.9))) + ((0.012 * _e488) * sin((_e493 * 2.3))));
float x_10 = abs(pc.x);
float edge = ((((_e7.x - 0.08) + ((0.024 * lisse(-0.25, 0.4, pc.y)) * -1.0)) + ((sway * sign(pc.x)) * lisse(0.4, -0.2, pc.y))) + (0.03 * exp(-(pow(((pc.y + 0.02) * 9.0), 2.0)))));
if ((x_10 > (edge - 0.05))) {
local_22 = (x_10 < (_e7.x + 0.05));
} else {
local_22 = false;
}
bool _e544 = local_22;
if (_e544) {
local_23 = (pc.y < 0.43);
} else {
local_23 = false;
}
bool _e551 = local_23;
if (_e551) {
local_24 = (pc.y > -0.26);
} else {
local_24 = false;
}
bool _e558 = local_24;
if (_e558) {
vec3 _e559 = c_16;
c_16 = (_e559 * (1.0 - (0.42 * lisse((edge - 0.045), (edge + 0.01), x_10))));
}
if ((x_10 > (edge - 0.01))) {
local_25 = (x_10 < (_e7.x + 0.045));
} else {
local_25 = false;
}
bool _e580 = local_25;
if (_e580) {
local_26 = (pc.y < 0.435);
} else {
local_26 = false;
}
bool _e587 = local_26;
if (_e587) {
local_27 = (pc.y > -0.255);
} else {
local_27 = false;
}
bool _e594 = local_27;
if (_e594) {
float z_4 = ((x_10 - edge) / 0.13);
float fold = (0.62 + (0.38 * sin((((z_4 * 24.0) + (1.5 * sin((pc.y * 5.0)))) + (sway * 60.0)))));
vec4 _e621 = _group_0_binding_0_fs.accent;
vec3 cl = ((mix(vec3(0.55, 0.12, 0.13), (_e621.xyz * 0.7), 0.25) * fold) * ((room_1 * 1.25) + ((sun_1 * 0.35) * lisse(1.0, 0.0, z_4))));
float d_11 = max((edge - x_10), max(((x_10 - _e7.x) - 0.035), (pc.y - 0.43)));
vec3 _e648 = c_16;
float _e649 = ink(d_11, _e4);
c_16 = mix(_e648, cl, _e649);
vec3 _e651 = c_16;
float _e666 = ink(max((abs((pc.y + 0.02)) - 0.0055), d_11), _e4);
c_16 = mix(_e651, ((vec3(0.9, 0.72, 0.36) * room_1) * 1.3), _e666);
}
float rod = (abs((pc.y - 0.436)) - 0.005);
vec3 _e674 = c_16;
float _e694 = ink(max(rod, ((x_10 - _e7.x) - 0.055)), _e4);
c_16 = mix(_e674, ((vec3(0.86, 0.68, 0.36) * room_1) * (1.3 - (130.0 * abs((pc.y - 0.438))))), _e694);
vec2 _e696 = gaze();
vec3 _e700 = c_16;
vec3 _e701 = table((p_14 + (_e696 * 1.6)), _e700, sun_1, night_1, lamp_2, room_1);
return _e701;
}
vec3 effect(View v_1) {
bool local_28 = false;
vec3 c_17 = vec3(0.0);
bool local_29 = false;
bool local_30 = false;
int i_2 = 0;
vec3 pic = vec3(0.0);
float _e10 = ratio();
vec2 p_15 = (vec2((v_1.uv0_.x - 0.5), (0.5 - v_1.uv0_.y)) * vec2(_e10, 1.0));
vec2 _e14 = pane();
vec2 _e15 = jolt();
vec2 e_13 = ((p_15 + _e15) - PANE);
float _e22 = _group_0_binding_0_fs.look.w;
float _e26 = _group_0_binding_0_fs.look.w;
if ((_e26 < 1.0)) {
float _e34 = _group_0_binding_0_fs.drift.w;
local_28 = (_e34 > 5.5);
} else {
local_28 = false;
}
bool _e38 = local_28;
float t_9 = (_e38 ? _e22 : 9.0);
float dark = ((t_9 < 1.0) ? (lisse(0.02, 0.26, t_9) * lisse(0.98, 0.74, t_9)) : 0.0);
float _e52 = day();
float out_ = (1.0 - _e52);
vec3 _e55 = ambient();
vec3 _e58 = sunlight();
vec3 _e64 = air(0.03, 0.4);
float _e65 = px();
Air a_17 = Air(((_e55 * 1.1) + (_e58 * 0.85)), _e64, out_, _e65);
float _e67 = ratio();
float wide_8 = max((_e67 * 0.5), 0.5);
float x0_4 = _group_0_binding_0_fs.go.x;
float _e80 = box(e_13, _e14, 0.125);
if ((_e80 < 0.004)) {
bool old = (t_9 < 0.5);
float _e88 = _group_0_binding_0_fs.photo.x;
float _e92 = _group_0_binding_0_fs.photo.y;
float shape = (old ? _e92 : _e88);
float tall_1 = min(0.545, (((_e14.x * 2.0) - 0.46) / shape));
vec2 half2_ = (vec2((tall_1 * shape), tall_1) * 0.5);
vec2 _e106 = gaze();
vec2 g_9 = ((e_13 + (_e106 * 0.22)) - vec2(0.0, 0.004));
float _e115 = box(g_9, half2_, 0.016);
float _e117 = px();
if ((_e115 > (0.0055 - _e117))) {
vec3 _e120 = drops(p_15);
vec2 _e130 = gaze();
vec2 q_20 = ((vec2((p_15.x + _e120.x), ((p_15.y + _e120.y) - 0.03)) - (_e130 * 0.5)) * 0.92);
float front = ((q_20.x / (_e14.x * 2.0)) + 0.5);
float enter = (1.35 - ((t_9 / 0.3) * 1.6));
float leave = (1.35 - (((t_9 - 0.68) / 0.3) * 1.6));
if ((t_9 < 1.0)) {
local_29 = (front > enter);
} else {
local_29 = false;
}
bool _e163 = local_29;
if (_e163) {
local_30 = (front < leave);
} else {
local_30 = false;
}
bool _e168 = local_30;
if (_e168) {
float x_11 = ((q_20.x * 6.0) + (x0_4 * 1.6));
float l_4 = (fract((x_11 / 5.0)) - 0.5);
float _e185 = hash(vec2(floor((x_11 / 5.0)), 2.0));
float _e186 = band(_e185);
vec3 _e191 = tint(_e186);
vec3 lamp_3 = (mix(vec3(1.0, 0.68, 0.34), _e191, 0.3) * (0.5 + (0.9 * _e186)));
float _e209 = noise(vec2((x_11 * 0.5), (q_20.y * 40.0)));
float _e238 = box(vec2(l_4, (q_20.y - 0.14)), vec2(0.19, 0.006), 0.006);
c_17 = ((vec3(0.02, 0.018, 0.021) * (0.7 + (0.6 * _e209))) + (lamp_3 * ((exp((-(length(vec2((l_4 * 1.1), ((q_20.y - 0.14) * 3.4)))) * 5.0)) * 0.3) + (0.8 * lisse(0.03, 0.0, _e238)))));
} else {
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e266 = i_2;
i_2 = (_e266 + 1);
}
loop_init_3 = false;
int _e249 = i_2;
if ((_e249 < 3)) {
} else {
break;
}
{
vec3 _e252 = c_17;
int _e253 = i_2;
vec3 _e260 = scenery(q_20, (x0_4 + ((float(_e253) - 1.0) * 0.042)), a_17, wide_8);
c_17 = (_e252 + (_e260 / vec3(3.0)));
}
}
vec3 _e268 = c_17;
vec3 _e269 = hedge(_e268, q_20, x0_4, a_17);
c_17 = _e269;
float gap = (((fract(((x0_4 + (q_20.x * 2.2)) / 7.0)) - 0.5) * 7.0) / 2.2);
vec3 _e283 = c_17;
c_17 = mix(_e283, (vec3(0.1, 0.095, 0.1) * (vec3(0.3) + a_17.sun)), (lisse(0.046, 0.006, abs(gap)) * 0.62));
float wire = min(abs(((q_20.y - 0.25) - (0.03 * abs(gap)))), abs(((q_20.y - 0.283) - (0.034 * abs(gap)))));
vec3 _e317 = c_17;
float _e322 = px();
float _e323 = ink((wire - 0.001), _e322);
c_17 = mix(_e317, vec3(0.05), (0.6 * _e323));
if ((t_9 < 1.0)) {
vec3 _e329 = c_17;
c_17 = (_e329 * lisse(0.0, 0.1, min(abs((front - enter)), abs((front - leave)))));
}
}
vec3 _e339 = c_17;
float _e354 = flash();
c_17 = (_e339 + (((((a_17.haze * 0.5) + vec3(0.1)) * _e120.z) * 0.3) + ((vec3(0.5, 0.56, 0.78) * _e354) * 0.1)));
vec3 _e360 = c_17;
c_17 = (_e360 * (1.0 - (0.42 * exp((-(max((_e115 - 0.0055), 0.0)) * 46.0)))));
}
float _e373 = px();
if ((_e115 < (0.0055 + _e373))) {
vec2 at_1 = clamp(((vec2(g_9.x, -(g_9.y)) / (half2_ * 2.0)) + vec2(0.5)), vec2(0.0), vec2(1.0));
if (old) {
float _e399 = lod(vec2(uvec2(textureSize(_group_1_binding_1_fs, 0).xy)), (1.0 / tall_1));
vec4 _e400 = textureLod(_group_1_binding_1_fs, vec2(at_1), _e399);
pic = _e400.xyz;
} else {
float _e409 = lod(vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)), (1.0 / tall_1));
vec4 _e410 = textureLod(_group_1_binding_0_fs, vec2(at_1), _e409);
pic = _e410.xyz;
}
float _e416 = day();
vec3 _e422 = pic;
float _e423 = px();
float _e424 = ink(_e115, _e423);
pic = mix((vec3(0.84, 0.82, 0.78) * (0.55 + (0.35 * _e416))), _e422, _e424);
vec3 _e426 = c_17;
vec3 _e427 = pic;
vec3 _e438 = raw(clamp((_e427 * (1.0 - (0.72 * dark))), vec3(0.0), vec3(1.0)));
float _e440 = px();
float _e441 = ink((_e115 - 0.0055), _e440);
c_17 = mix(_e426, _e438, _e441);
}
}
float night_3 = max(out_, dark);
vec3 _e444 = c_17;
vec3 _e451 = carriage(p_15, _e444, (a_17.sun * (1.0 - (0.9 * dark))), night_3);
vec3 _e454 = film((_e451 * 1.65));
return _e454;
}
vec3 scene(vec2 uv_6) {
View _e1 = view(uv_6, uv_6);
vec3 _e2 = effect(_e1);
return _e2;
}
vec3 earlier(vec2 uv_7, float zoom_1) {
float _e5 = _group_0_binding_0_fs.ground.w;
if ((_e5 > 0.5)) {
vec2 q_21 = ((((uv_7 - vec2(0.5)) * 1.12) / vec2(zoom_1)) + vec2(0.5));
vec4 _e21 = textureLod(_group_1_binding_1_fs, vec2(q_21), 0.0);
float _e24 = vignette(q_21, 0.35);
return (_e21.xyz / vec3(_e24));
}
float _e30 = _group_0_binding_0_fs.photo.y;
Place _e33 = place(uv_7, _e30, zoom_1, vec2(0.0));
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
float t_10 = _group_0_binding_0_fs.look.w;
float e_14 = ((t_10 * t_10) * (3.0 - (2.0 * t_10)));
float k_17 = sin((t_10 * 3.14159));
vec2 uv_8 = in_.uv;
float _e18 = _group_0_binding_0_fs.drift.w;
int kind_1 = ((t_10 < 1.0) ? int((_e18 + 0.5)) : -1);
q = uv_8;
if ((kind_1 == 1)) {
q = (((uv_8 - vec2(0.5)) * (1.0 + (0.5 * (1.0 - e_14)))) + vec2(0.5));
}
if ((kind_1 == 2)) {
vec2 _e44 = glitch(uv_8, k_17);
q = _e44;
}
vec2 _e45 = q;
vec3 _e46 = scene(_e45);
c = _e46;
if ((kind_1 >= 0)) {
vec2 _e50 = q;
vec3 _e62 = earlier(((kind_1 == 2) ? _e50 : uv_8), ((kind_1 == 1) ? (1.12 + (e_14 * 0.9)) : 1.12));
switch(kind_1) {
case 1: {
vec3 _e63 = c;
c = mix(_e62, _e63, lisse(0.35, 0.75, e_14));
break;
}
case 2: {
vec3 _e68 = c;
float _e70 = q.y;
float _e76 = _group_0_binding_0_fs.time;
float _e81 = hash(vec2(floor((_e70 * 18.0)), floor((_e76 * 16.0))));
vec4 _e86 = _group_0_binding_0_fs.accent;
c = (((_e81 < e_14) ? _e68 : _e62) + ((_e86.xyz * k_17) * 0.12));
break;
}
case 3: {
float _e92 = ratio();
float _e101 = _group_0_binding_0_fs.photo.w;
float _e104 = fbm((((uv_8 * vec2(_e92, 1.0)) * 5.0) + vec2(_e101)));
float n_7 = (_e104 * 1.15);
float d_12 = (((e_14 * 1.2) - 0.1) - n_7);
vec3 _e112 = c;
vec4 _e119 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e112, lisse(-0.01, 0.01, d_12)) + ((_e119.xyz * exp((-(abs(d_12)) * 45.0))) * 1.2));
break;
}
case 5: {
float x_12 = ((floor((uv_8.x * 56.0)) + 0.5) / 56.0);
float _e144 = band((abs(((x_12 * 2.0) - 1.0)) * 0.9));
float _e163 = hash(vec2((x_12 * 90.0), 2.0));
float d_13 = ((((uv_8.y - 1.06) + (e_14 * 1.16)) + (k_17 * ((0.5 * _e144) - 0.12))) + ((0.03 * k_17) * _e163));
vec3 _e166 = c;
float _e170 = _group_0_binding_0_fs.size.y;
vec3 _e176 = tint(x_12);
c = (mix(_e62, _e166, clamp((d_13 * _e170), 0.0, 1.0)) + (((_e176 * exp((-(abs(d_13)) * 70.0))) * k_17) * 0.9));
break;
}
case 4: {
float d_14 = ((((e_14 * 1.2) - 0.1) - (uv_8.x * 0.8)) - (uv_8.y * 0.2));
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
c = mix(_e62, _e221, e_14);
break;
}
}
}
vec3 _e223 = c;
vec3 _e224 = sparkle(uv_8);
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
c = (_e223 + (_e224 * (_e242 ? e_14 : 1.0)));
vec3 _e247 = c;
float _e249 = vignette(uv_8, 0.35);
vec4 _e251 = dither((_e247 * _e249), uv_8);
_fs2p_location0 = _e251;
return;
}
