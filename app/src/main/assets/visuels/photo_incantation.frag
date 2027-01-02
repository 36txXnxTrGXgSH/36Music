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
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
uniform highp sampler2D _group_1_binding_0_fs;
uniform highp sampler2D _group_1_binding_1_fs;
uniform highp sampler2D _group_1_binding_2_fs;
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f_5 = (clamp(x, 0.0, 1.0) * 63.0);
uint i_4 = uint(f_5);
uint j = min((i_4 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_4 / 4u)][(i_4 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f_5));
}
float hash(vec2 p) {
uint h = 0u;
uvec2 q_5 = uvec2(ivec2(floor((p * 16.0))));
h = ((q_5.x * 1597334677u) ^ (q_5.y * 3812015801u));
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
vec2 f_6 = fract(p_1);
vec2 s_3 = ((f_6 * f_6) * (vec2(3.0) - (2.0 * f_6)));
float _e10 = hash(i_5);
float _e15 = hash((i_5 + vec2(1.0, 0.0)));
float _e22 = hash((i_5 + vec2(0.0, 1.0)));
float _e27 = hash((i_5 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_3.x), mix(_e22, _e27, s_3.x), s_3.y);
}
float fbm(vec2 q_1) {
vec2 p_2 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i = 0;
p_2 = q_1;
float _e9 = _group_0_binding_0_fs.shape.z;
int n_3 = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i;
i = (_e36 + 1);
}
loop_init = false;
int _e17 = i;
if ((_e17 < n_3)) {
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
float loopband(float s) {
float _e9 = band((1.0 - abs(((fract(s) * 2.0) - 1.0))));
return _e9;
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
vec2 q_6 = ((abs(p_3) - half_) + vec2(r));
return ((length(max(q_6, vec2(0.0))) + min(max(q_6.x, q_6.y), 0.0)) - r);
}
vec2 hash2_(vec2 p_4) {
uint h_1 = 0u;
uvec2 q_7 = uvec2(ivec2(floor(((p_4 + vec2(0.5)) * 16.0))));
h_1 = ((q_7.x * 1597334677u) ^ (q_7.y * 3812015801u));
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
float since() {
float _e3 = _group_0_binding_0_fs.eye.y;
return _e3;
}
float slip(float a_2, float b, float x_1) {
float t_3 = clamp(((x_1 - a_2) / (b - a_2)), 0.0, 1.0);
return ((t_3 * t_3) * (3.0 - (2.0 * t_3)));
}
float zigzag(float x_2, float s_1) {
float i_6 = floor(x_2);
float _e4 = hash(vec2(i_6, s_1));
float _e8 = hash(vec2((i_6 + 1.0), s_1));
return (mix(_e4, _e8, (x_2 - i_6)) - 0.5);
}
float luma(vec3 c_2) {
return dot(c_2, vec3(0.3, 0.59, 0.11));
}
Place place(vec2 uv_3, float aspect, float zoom, vec2 shift) {
bool local_2 = false;
vec2 p_7 = (((uv_3 - vec2(0.5)) / vec2(zoom)) + shift);
float _e10 = ratio();
if (!((aspect > _e10))) {
local_2 = (aspect < (_e10 * 0.62));
} else {
local_2 = true;
}
bool _e19 = local_2;
if (_e19) {
return Place((vec2(((p_7.x * _e10) / aspect), p_7.y) + vec2(0.5)), (1.0 / zoom));
}
return Place((vec2(p_7.x, ((p_7.y * aspect) / _e10)) + vec2(0.5)), ((aspect / _e10) / zoom));
}
float lod(vec2 size, float k_1) {
float _e7 = _group_0_binding_0_fs.size.y;
return max(log2(((size.y * k_1) / _e7)), 0.0);
}
vec3 soft(highp sampler2D t_1, float a_3, vec2 uv_4, float level) {
vec3 c_3 = vec3(0.0);
int i_1 = 0;
float _e4 = ratio();
vec2 s_4 = (((a_3 > _e4) ? vec2((_e4 / a_3), 1.0) : vec2(1.0, (a_3 / _e4))) * 0.9);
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
vec2 o = (((vec2(cos(k_4), sin(k_4)) * exp2(level)) * 0.9) / vec2(uvec2(textureSize(t_1, 0).xy)));
vec3 _e37 = c_3;
vec4 _e47 = textureLod(t_1, vec2(((((uv_4 - vec2(0.5)) * s_4) + vec2(0.5)) + o)), level);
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
vec3 blurry(vec2 uv_5, float level_1) {
float _e2 = relay();
if ((_e2 >= 1.0)) {
float _e9 = _group_0_binding_0_fs.photo.x;
vec3 _e10 = soft(_group_1_binding_0_fs, _e9, uv_5, level_1);
return _e10;
}
float _e15 = _group_0_binding_0_fs.photo.y;
vec3 _e16 = soft(_group_1_binding_1_fs, _e15, uv_5, level_1);
float _e21 = _group_0_binding_0_fs.photo.x;
vec3 _e22 = soft(_group_1_binding_0_fs, _e21, uv_5, level_1);
return mix(_e16, _e22, _e2);
}
vec4 contour(Place at) {
vec4 f = vec4(0.0);
vec2 q_8 = clamp(at.q, vec2(0.0), vec2(1.0));
vec4 _e10 = textureLod(_group_1_binding_2_fs, vec2(q_8), 0.0);
f = _e10;
float _e13 = f.x;
float _e19 = _group_0_binding_0_fs.photo.x;
f.x = (_e13 + length(((at.q - q_8) * vec2(_e19, 1.0))));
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
vec3 sparkle(vec2 uv_6) {
vec3 c_4 = vec3(0.0);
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
vec2 p_8 = (uv_6 * vec2(_e12, 1.0));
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
s_2 = 0.0;
if ((kind == 1)) {
float _e51 = _group_0_binding_0_fs.time;
float _e62 = _group_0_binding_0_fs.time;
move = ((vec2((0.012 * sin(((_e51 * 0.2) + k_5))), 0.012) * _e62) * z);
s_2 = 0.0016;
}
if ((kind == 2)) {
float _e70 = _group_0_binding_0_fs.time;
float _e84 = _group_0_binding_0_fs.time;
move = (vec2((0.02 * sin(((_e70 * 0.3) + (k_5 * 2.0)))), (-0.1 * z)) * _e84);
s_2 = 0.003;
n = (6.0 + (4.0 * k_5));
}
if ((kind == 4)) {
float _e95 = _group_0_binding_0_fs.time;
float _e107 = _group_0_binding_0_fs.time;
move = (vec2((0.03 * sin(((_e95 * 0.5) + k_5))), (0.12 * z)) * _e107);
s_2 = 0.002;
}
if ((kind == 5)) {
float _e117 = _group_0_binding_0_fs.time;
move = ((vec2(0.01, 0.006) * _e117) * z);
s_2 = 0.0022;
}
if ((kind == 3)) {
float _e143 = _group_0_binding_0_fs.time;
vec2 q_9 = (((p_8 + vec2((uv_6.y * 0.1), 0.0)) * vec2((38.0 + (14.0 * k_5)), (1.3 + (0.2 * k_5)))) + vec2((k_5 * 7.0), (-(_e143) * (1.9 + (0.5 * k_5)))));
float _e153 = hash(floor(q_9));
vec2 f_7 = (fract(q_9) - vec2(0.5));
vec3 _e158 = c_4;
float _e184 = band(((_e153 - 0.72) / 0.28));
float _e191 = _group_0_binding_0_fs.beat;
c_4 = (_e158 + (((((vec3(0.75, 0.85, 1.0) * step(0.72, _e153)) * lisse(0.1, 0.0, abs(f_7.x))) * lisse(0.32, 0.0, abs(f_7.y))) * 0.16) * ((0.45 + (1.3 * _e184)) + (0.35 * _e191))));
continue;
}
vec2 _e197 = move;
float _e199 = n;
vec2 q_10 = (((p_8 + _e197) * _e199) + vec2((k_5 * 17.3)));
vec2 id_1 = floor(q_10);
float _e206 = hash(id_1);
if ((_e206 < ((kind == 2) ? 0.6 : 0.35))) {
continue;
}
float _e216 = hash((id_1 + vec2(4.0)));
vec2 o_1 = ((vec2(_e206, _e216) - vec2(0.5)) * 0.6);
float _e229 = n;
float d_2 = (length(((fract(q_10) - vec2(0.5)) - o_1)) / _e229);
float _e231 = s_2;
float r_4 = (((_e231 * (0.5 + _e216)) * z) * push);
if ((d_2 > (r_4 * 9.0))) {
continue;
}
float v_2 = (lisse((r_4 * 1.3), (r_4 * 0.3), d_2) + (0.35 * exp(((-(d_2) / r_4) * 0.55))));
if ((kind == 4)) {
vec3 _e255 = c_4;
vec4 _e262 = _group_0_binding_0_fs.accent;
float _e267 = band(_e216);
c_4 = (_e255 + (((mix(vec3(1.0, 0.45, 0.12), _e262.xyz, 0.25) * v_2) * (0.5 + (1.2 * _e267))) * (0.3 + uv_6.y)));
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
vec2 glitch(vec2 uv_7, float force) {
float _e4 = _group_0_binding_0_fs.time;
float t_4 = floor((_e4 * 14.0));
float _e11 = hash(vec2(t_4, 1.0));
float y_1 = floor((uv_7.y * (8.0 + (30.0 * _e11))));
float _e19 = hash(vec2(y_1, t_4));
float _e29 = hash(vec2(y_1, (t_4 + 5.0)));
return (uv_7 + vec2(((((_e19 - 0.5) * step((1.0 - (0.5 * force)), _e29)) * 0.22) * force), 0.0));
}
vec3 far(vec2 uv_8) {
vec3 _e2 = blurry(uv_8, 5.0);
return _e2;
}
View view(vec2 uv0_, vec2 uv_9) {
float age = _group_0_binding_0_fs.look.z;
float force_1 = _group_0_binding_0_fs.look.y;
float _e20 = _group_0_binding_0_fs.bass;
float _e25 = _group_0_binding_0_fs.beat;
float zoom_2 = ((1.07 + (0.05 * min((age * 0.06), 1.0))) + (((0.02 * _e20) + (0.014 * _e25)) * force_1));
vec4 _e33 = _group_0_binding_0_fs.drift;
vec2 shift_1 = ((_e33.xy * 0.028) * (min((age * 0.05), 1.5) - 0.5));
float _e47 = _group_0_binding_0_fs.photo.x;
Place _e48 = place(uv_9, _e47, zoom_2, shift_1);
vec4 _e49 = contour(_e48);
vec4 _e52 = _group_0_binding_0_fs.accent;
vec4 _e56 = _group_0_binding_0_fs.second;
float _e58 = turn(_e49);
vec3 col = mix(_e52.xyz, _e56.xyz, (1.0 - abs(((_e58 * 2.0) - 1.0))));
float _e67 = inside(_e49);
return View(uv0_, uv_9, _e48, _e49, _e67, col, zoom_2, shift_1, force_1);
}
vec3 gleam(vec3 c_5) {
return (c_5 / vec3(max(max(c_5.x, max(c_5.y, c_5.z)), 0.25)));
}
float reel(float x_3, float y, float n_1) {
float i_7 = floor(x_3);
float j_1 = floor(y);
vec2 g = vec2((x_3 - i_7), (y - j_1));
vec2 s_5 = ((g * g) * (vec2(3.0) - (2.0 * g)));
float a_7 = (i_7 - (n_1 * floor((i_7 / n_1))));
float b_2 = ((a_7 + 1.0) - (n_1 * floor(((a_7 + 1.0) / n_1))));
float _e28 = hash(vec2(a_7, j_1));
float _e30 = hash(vec2(b_2, j_1));
float _e36 = hash(vec2(a_7, (j_1 + 1.0)));
float _e40 = hash(vec2(b_2, (j_1 + 1.0)));
return mix(mix(_e28, _e30, s_5.x), mix(_e36, _e40, s_5.x), s_5.y);
}
float stroke(vec2 p_5, vec2 a_4, vec2 b_1) {
vec2 e = (b_1 - a_4);
vec2 q_11 = (p_5 - a_4);
return length((q_11 - (e * clamp((dot(q_11, e) / dot(e, e)), 0.0, 1.0))));
}
float rune(vec2 p_6, float id) {
float d = 0.0;
if ((max(abs(p_6.x), abs(p_6.y)) > 0.8)) {
return 0.3;
}
vec2 _e12 = hash2_(vec2(id, 3.0));
vec2 _e15 = hash2_(vec2(id, 8.0));
float x_4 = mix(-0.24, 0.24, step(0.5, _e12.x));
float _e28 = stroke(p_6, vec2(x_4, -0.52), vec2((x_4 * 0.6), 0.52));
d = _e28;
float _e30 = d;
float _e43 = stroke(p_6, vec2(-0.3, mix(-0.45, 0.15, _e12.y)), vec2(0.32, mix(-0.15, 0.48, _e15.x)));
d = min(_e30, _e43);
if ((_e15.y > 0.5)) {
vec2 o_2 = (p_6 - vec2((-(x_4) * 0.55), mix(-0.26, 0.24, _e12.y)));
float _e57 = d;
d = min(_e57, abs((length(o_2) - 0.18)));
} else {
float _e63 = d;
float _e75 = stroke(p_6, vec2(-(x_4), -0.5), vec2((-(x_4) * 0.2), mix(-0.1, 0.3, _e12.x)));
d = min(_e63, _e75);
float _e77 = d;
float _e86 = stroke(p_6, vec2(-(x_4), 0.5), vec2((-(x_4) * 1.4), 0.22));
d = min(_e77, _e86);
}
float _e88 = d;
return min(_e88, max((length((p_6 - vec2((-(x_4) * 1.3), (0.46 - (0.92 * step(0.5, _e15.x)))))) - 0.05), 0.0));
}
float traced(float a_5, float k_2, float draw) {
return ((fract((a_5 + (k_2 * 0.37))) <= (clamp(((draw * 2.4) - (k_2 * 0.2)), 0.0, 1.0) * 1.001)) ? 0.0 : 9.0);
}
float ring(float r_1, float at_1, float thick, float a_6, float k_3, float draw_1) {
float _e11 = traced(a_6, k_3, draw_1);
return (max((abs((r_1 - at_1)) - thick), 0.0) + _e11);
}
float band_of(vec2 q_2, float r_2, float at_2, float n_2, float size_1, float spin, float seed, float draw_2) {
if ((abs((r_2 - at_2)) > size_1)) {
return 9.0;
}
float x_5 = (fract(((atan(q_2.y, q_2.x) / TAU) + spin)) * n_2);
float i_8 = floor(x_5);
float _e22 = hash(vec2(i_8, seed));
if ((_e22 > ((draw_2 * 2.0) - 0.7))) {
return 9.0;
}
float _e41 = rune((vec2(((((fract(x_5) - 0.5) * TAU) * at_2) / n_2), (at_2 - r_2)) / vec2(size_1)), (i_8 + seed));
return (_e41 * size_1);
}
vec2 sigil(vec2 q_3, float f_3, float draw_3, float t_2) {
float d_1 = 9.0;
bool local_4 = false;
bool local_5 = false;
int i_2 = -1;
float r_5 = length(q_3);
if ((r_5 > 1.16)) {
return vec2(0.0, ((exp((-((r_5 - 1.0)) * 7.0)) * 0.3) * draw_3));
}
float a_8 = ((atan(q_3.y, q_3.x) / TAU) + 0.5);
float turn_1 = (t_2 * 0.012);
float k_6 = floor((fract((a_8 + turn_1)) * 6.0));
float ang = (((((k_6 + 0.5) / 6.0) - 0.5) - turn_1) * TAU);
mat2x2 _e44 = rot(-(ang));
vec2 e_1 = (_e44 * q_3);
float m = length((e_1 - vec2(0.862, 0.0)));
float born = step((k_6 / 6.0), ((draw_3 * 1.8) - 0.55));
if ((m < 0.098)) {
local_4 = (born > 0.5);
} else {
local_4 = false;
}
bool _e65 = local_4;
if (_e65) {
d_1 = min((abs((m - 0.092)) - 0.0035), abs((m - 0.076)));
float _e75 = d_1;
float _e87 = rune((vec2(-(e_1.y), (0.862 - e_1.x)) / vec2(0.066)), (k_6 + 90.0));
d_1 = min(_e75, ((_e87 * 0.066) - 0.0015));
} else {
float _e96 = ring(r_5, 1.0, 0.006, a_8, 0.0, draw_3);
float _e101 = ring(r_5, 0.97, 0.0012, -(a_8), 1.0, draw_3);
d_1 = min(_e96, _e101);
float _e103 = d_1;
float _e107 = ring(r_5, 0.862, 0.0025, a_8, 2.0, draw_3);
float _e112 = ring(r_5, 0.84, 0.001, -(a_8), 3.0, draw_3);
d_1 = min(_e103, min(_e107, _e112));
float _e115 = d_1;
float _e119 = ring(r_5, 0.49, 0.0035, a_8, 3.5, draw_3);
float _e124 = ring(r_5, 0.395, 0.0015, -(a_8), 4.0, draw_3);
d_1 = min(_e115, min(_e119, _e124));
float _e127 = d_1;
float _e131 = ring(r_5, 0.375, 0.001, a_8, 4.4, draw_3);
d_1 = min(_e127, _e131);
float _e133 = d_1;
float _e140 = band_of(q_3, r_5, 0.916, 46.0, 0.04, (t_2 * 0.02), 11.0, draw_3);
d_1 = min(_e133, _e140);
float _e142 = d_1;
float _e150 = band_of(q_3, r_5, 0.442, 22.0, 0.036, (-(t_2) * 0.034), 70.0, draw_3);
d_1 = min(_e142, _e150);
float tick = (fract((a_8 - (t_2 * 0.016))) * 72.0);
float long_ = step(fract((floor(tick) / 6.0)), 0.01);
if ((r_5 > (0.785 - (0.02 * long_)))) {
local_5 = (r_5 < 0.828);
} else {
local_5 = false;
}
bool _e174 = local_5;
if (_e174) {
float _e175 = d_1;
float _e186 = traced(a_8, 2.0, draw_3);
d_1 = min(_e175, ((((abs((fract(tick) - 0.5)) * TAU) * r_5) / 72.0) + _e186));
}
if ((r_5 < 0.845)) {
float s_6 = (fract((((a_8 + turn_1) * 6.0) + 0.5)) - 0.5);
float reach = clamp(((draw_3 * 2.2) - 0.6), 0.0, 1.0);
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e250 = i_2;
i_2 = (_e250 + 1);
}
loop_init_3 = false;
int _e208 = i_2;
if ((_e208 < 2)) {
} else {
break;
}
{
int _e211 = i_2;
float w = (((s_6 + float(_e211)) * TAU) / 6.0);
float u_1 = (r_5 * cos(w));
float y_2 = (r_5 * sin(w));
float far_1 = max((abs(y_2) - (0.725 * reach)), 0.0);
float _e228 = d_1;
d_1 = min(_e228, length(vec2(max((abs((u_1 - 0.42)) - 0.0025), 0.0), far_1)));
float _e239 = d_1;
d_1 = min(_e239, length(vec2((u_1 - 0.392), max(far_1, (abs(y_2) - 0.665)))));
}
}
}
if ((r_5 < 0.375)) {
mat2x2 _e256 = rot((t_2 * 0.1));
vec2 c_9 = (_e256 * q_3);
float on = (step(0.5, draw_3) * 1.0);
float o_3 = min(abs((length((c_9 - vec2(0.075, 0.0))) - 0.165)), abs((length((c_9 + vec2(0.075, 0.0))) - 0.165)));
float h_2 = (fract((((atan(c_9.y, c_9.x) / TAU) * 3.0) + 0.5)) - 0.5);
float tri = abs(((r_5 * cos(((h_2 * TAU) / 3.0))) - 0.18));
float _e300 = d_1;
d_1 = min(_e300, (min((o_3 - 0.0015), tri) + (9.0 * (1.0 - on))));
float _e310 = d_1;
mat2x2 _e314 = rot((-(t_2) * 0.1));
float _e320 = rune(((_e314 * q_3) / vec2(0.1)), 137.0);
d_1 = min(_e310, (((_e320 * 0.1) - 0.002) + (9.0 * step(draw_3, 0.8))));
}
}
float _e335 = d_1;
float _e337 = d_1;
float _e346 = d_1;
return vec2(lisse((f_3 + 0.0022), (f_3 * 0.15), _e335), (((exp((-(max(_e337, 0.0)) * 46.0)) * 0.55) + (exp((-(max(_e346, 0.0)) * 12.0)) * 0.16)) + (0.05 * draw_3)));
}
vec2 curtain(vec3 ro, vec3 rd, float r_3, float tall, float power, float bolts, float seed_1) {
vec2 c_6 = vec2(0.0);
int i_3 = 0;
bool local_6 = false;
float a_9 = dot(rd.xz, rd.xz);
float b_3 = dot(ro.xz, rd.xz);
float k_7 = ((b_3 * b_3) - (a_9 * (dot(ro.xz, ro.xz) - (r_3 * r_3))));
if ((k_7 <= 0.0)) {
return vec2(0.0);
}
float root = sqrt(k_7);
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e274 = i_3;
i_3 = (_e274 + 1);
}
loop_init_4 = false;
int _e31 = i_3;
if ((_e31 < 2)) {
} else {
break;
}
{
int _e36 = i_3;
float s_7 = ((-(b_3) + ((_e36 == 1) ? root : -(root))) / a_9);
vec3 at_3 = (ro + (rd * s_7));
if (!((at_3.y < 0.0))) {
local_6 = (at_3.y > (tall * 5.0));
} else {
local_6 = true;
}
bool _e55 = local_6;
if (_e55) {
continue;
}
float x_6 = ((atan(at_3.x, -(at_3.z)) / TAU) + 0.5);
float _e71 = _group_0_binding_0_fs.time;
float _e77 = reel((x_6 * 40.0), (((at_3.y * 0.9) - (_e71 * 2.2)) + seed_1), 40.0);
float _e87 = _group_0_binding_0_fs.time;
float _e92 = reel((x_6 * 130.0), ((at_3.y * 1.6) - (_e87 * 4.6)), 130.0);
float flow = ((_e77 * 0.6) + (_e92 * 0.4));
float _e97 = c_6.x;
c_6.x = (_e97 + (((lisse(0.3, 0.85, flow) * exp((-(at_3.y) / tall))) * power) * (0.7 + (0.6 * exp((-(at_3.y) * 9.0))))));
float _e125 = _group_0_binding_0_fs.time;
vec2 g_1 = vec2((x_6 * 60.0), ((at_3.y * 7.0) - (_e125 * (1.6 + (seed_1 * 0.2)))));
vec2 id_2 = floor(g_1);
vec2 _e147 = hash2_(vec2((id_2.x - (60.0 * floor((id_2.x / 60.0)))), (id_2.y + (seed_1 * 31.0))));
if ((_e147.x > 0.72)) {
vec2 e_2 = (((fract(g_1) - vec2(0.5)) - ((vec2(_e147.y, fract((_e147.x * 13.0))) - vec2(0.5)) * 0.6)) * vec2(((TAU * r_3) / 60.0), 0.14285715));
float l_2 = length((e_2 * vec2(1.0, 0.45)));
float _e180 = c_6.y;
c_6.y = (_e180 + (((lisse(0.011, 0.002, l_2) + (exp((-(l_2) * 60.0)) * 0.3)) * exp((-(at_3.y) / ((tall * 1.8) + 0.4)))) * power));
}
if ((bolts > 0.01)) {
float z_1 = floor((x_6 * 7.0));
float _e209 = _group_0_binding_0_fs.time;
float tick_1 = floor(((_e209 * 7.0) + (z_1 * 0.37)));
vec2 _e220 = hash2_(vec2((z_1 + (seed_1 * 9.0)), tick_1));
if ((_e220.x > 0.55)) {
float _e232 = zigzag((at_3.y * 9.0), (z_1 + tick_1));
float _e239 = zigzag((at_3.y * 31.0), tick_1);
float off = (((abs((((fract((x_6 * 7.0)) - 0.5) + (_e232 * 0.7)) + (_e239 * 0.18))) * TAU) * r_3) / 7.0);
float _e249 = c_6.y;
c_6.y = (_e249 + ((((lisse(0.017, 0.0, off) * 2.0) + (exp((-(off) * 22.0)) * 0.42)) * bolts) * lisse((0.5 + (1.8 * _e220.y)), 0.0, at_3.y)));
}
}
}
}
vec2 _e276 = c_6;
return _e276;
}
vec3 back_of(vec2 q_4, vec2 half_1, float f_4, vec3 ink) {
vec3 c_7 = vec3(0.0);
vec3 gold = vec3(1.0, 0.8, 0.44);
float _e9 = box(q_4, half_1, 0.0);
float e_3 = -(_e9);
vec3 night = mix(vec3(0.02, 0.026, 0.07), (ink * 0.14), 0.45);
vec2 g_2 = (fract((q_4 * 9.0)) - vec2(0.5));
c_7 = (night * (1.0 + (0.9 * lisse(0.1, 0.04, abs(((abs(g_2.x) + abs(g_2.y)) - 0.4))))));
float _e54 = _group_0_binding_0_fs.time;
vec2 _e57 = sigil((q_4 / vec2((min(half_1.x, half_1.y) * 0.8))), (f_4 / half_1.y), 1.0, (_e54 * 3.0));
vec3 _e58 = c_7;
c_7 = (_e58 + (((gold * _e57.x) * 0.95) + ((mix(gold, ink, 0.5) * _e57.y) * 0.5)));
float line = min((abs((e_3 - 0.105)) - 0.007), (abs((e_3 - 0.075)) - 0.002));
vec3 _e82 = c_7;
float _e85 = noise((q_4 * 30.0));
return mix(_e82, (gold * (0.75 + (0.25 * _e85))), lisse(f_4, -(f_4), line));
}
vec3 earlier(vec2 uv_10, float zoom_1) {
float _e5 = _group_0_binding_0_fs.ground.w;
if ((_e5 > 0.5)) {
vec2 q_12 = ((((uv_10 - vec2(0.5)) * 1.12) / vec2(zoom_1)) + vec2(0.5));
vec4 _e21 = textureLod(_group_1_binding_1_fs, vec2(q_12), 0.0);
float _e24 = vignette(q_12, 0.35);
return (_e21.xyz / vec3(_e24));
}
float _e30 = _group_0_binding_0_fs.photo.y;
Place _e33 = place(uv_10, _e30, zoom_1, vec2(0.0));
float _e41 = lod(vec2(uvec2(textureSize(_group_1_binding_1_fs, 0).xy)), _e33.k);
vec4 _e42 = textureLod(_group_1_binding_1_fs, vec2(_e33.q), _e41);
return (_e42.xyz * step(max(abs((_e33.q.x - 0.5)), abs((_e33.q.y - 0.5))), 0.5));
}
vec3 effect(View v_1) {
vec3 c_8 = vec3(0.0);
vec3 l_1 = vec3(0.0);
bool local_7 = false;
bool local_8 = false;
bool local_9 = false;
vec3 veil = vec3(0.0);
vec3 face = vec3(0.0);
bool local_10 = false;
bool local_11 = false;
bool local_12 = false;
bool local_13 = false;
vec2 _e2 = centre(v_1.uv);
float _e6 = _group_0_binding_0_fs.look.z;
float _e10 = _group_0_binding_0_fs.ahead.w;
float _e17 = _group_0_binding_0_fs.ahead.w;
float stay = ((_e17 > 0.001) ? (_e6 / max(_e10, 0.001)) : 8.0);
float _e25 = _group_0_binding_0_fs.look.z;
float a_10 = (_e25 * clamp((7.0 / max(stay, 1.0)), 1.0, 2.6));
float _e36 = slip(0.1, 1.45, a_10);
float _e39 = slip(0.95, 2.15, a_10);
float flash = exp(-(pow(((a_10 - 2.3) / 0.22), 2.0)));
float _e50 = slip(2.25, 2.6, a_10);
float _e53 = slip(3.55, 4.25, a_10);
float _e56 = slip(3.6, 5.0, a_10);
vec4 _e59 = _group_0_binding_0_fs.accent;
vec3 _e61 = gleam(_e59.xyz);
vec3 ink_1 = mix(_e61, vec3(1.0), 0.1);
vec3 hot = mix(ink_1, vec3(0.88, 0.95, 1.0), (0.35 + ((0.45 * _e39) * (1.0 - _e56))));
vec4 _e80 = _group_0_binding_0_fs.second;
vec3 _e82 = gleam(_e80.xyz);
vec3 beam = mix(_e82, vec3(0.8, 0.92, 1.0), 0.62);
vec3 gold_1 = vec3(1.0, 0.8, 0.44);
float _e95 = _group_0_binding_0_fs.bass;
float _e100 = _group_0_binding_0_fs.beat;
float pulse = (1.0 + ((((0.6 * _e95) + (0.3 * _e100)) * v_1.force) * _e56));
float _e111 = slip(3.4, 5.2, a_10);
float lens = mix(1.25, 1.52, _e111);
float _e117 = _group_0_binding_0_fs.time;
vec3 ro_1 = vec3(((0.3 * sin((_e117 * 0.17))) * (0.4 + (0.6 * _e111))), (1.55 - (0.12 * _e111)), -4.2);
vec3 fw = normalize((vec3(0.0, (0.95 + (0.17 * _e111)), 0.0) - ro_1));
vec3 ri = normalize(cross(vec3(0.0, 1.0, 0.0), fw));
vec3 up = cross(fw, ri);
vec3 rd_1 = normalize((((fw * lens) + (ri * _e2.x)) - (up * _e2.y)));
float s_8 = (-(ro_1.y) / min(rd_1.y, -0.001));
vec2 q_13 = (ro_1 + (rd_1 * s_8)).xz;
float r_6 = (length(q_13) / 1.55);
bool down = (rd_1.y < -0.02);
float _e176 = _group_0_binding_0_fs.photo.x;
float tall_1 = min(1.08, (1.78 / _e176));
float _e184 = _group_0_binding_0_fs.photo.x;
vec2 half_2 = vec2((tall_1 * _e184), tall_1);
float _e190 = slip(2.25, 3.65, a_10);
float whirl = (1.0 - _e190);
float _e198 = _group_0_binding_0_fs.time;
float _e209 = _group_0_binding_0_fs.subject.w;
float yaw = ((((15.70795 * whirl) * whirl) + ((0.09 * sin((_e198 * 0.45))) * _e56)) + (((0.03 * sin((_e209 * 1.5708))) * _e56) * v_1.force));
float _e223 = _group_0_binding_0_fs.time;
float _e233 = _group_0_binding_0_fs.beat;
vec3 mid = vec3(0.0, ((((tall_1 + 0.34) + ((0.035 * sin((_e223 * 0.9))) * _e56)) + (((0.02 * _e233) * _e56) * v_1.force)) + (0.3 * whirl)), 0.0);
vec3 nx = vec3(cos(yaw), 0.0, sin(yaw));
vec3 nz = vec3(-(sin(yaw)), 0.0, cos(yaw));
float grow = mix(0.3, 1.0, _e50);
float d_3 = (-(dot((ro_1 - mid), nz)) / ((abs(dot(rd_1, nz)) < 0.0001) ? 0.0001 : dot(rd_1, nz)));
vec3 hit = ((ro_1 + (rd_1 * d_3)) - mid);
vec2 at_4 = (vec2(dot(hit, nx), hit.y) / vec2(grow));
float _e277 = px();
float foot = ((_e277 * d_3) / lens);
float _e283 = box(at_4, (half_2 + vec2(0.052)), 0.012);
float edge = (_e283 * grow);
float thin = abs(dot(normalize((ro_1 - mid)), nz));
float card = ((lisse(foot, -(foot), edge) * step(2.25, a_10)) * step(0.0, d_3));
float glow = (((_e36 * 0.35) + ((_e39 * 1.3) * (1.0 - (0.55 * _e56)))) + flash);
if ((card < 1.0)) {
vec3 _e314 = far(v_1.uv);
l_1 = (_e314 * 0.05);
if (down) {
local_7 = (q_13.y < 7.0);
} else {
local_7 = false;
}
bool _e324 = local_7;
if (_e324) {
vec2 slab = (q_13 / vec2(0.82));
vec2 w_1 = abs((fract(slab) - vec2(0.5)));
float _e334 = hash(floor(slab));
float _e335 = px();
float foot_1 = ((_e335 * s_8) / lens);
float joint = lisse(((0.5 - (foot_1 * 1.5)) - 0.012), 0.5, max(w_1.x, w_1.y));
float _e351 = noise((q_13 * 26.0));
float _e356 = noise((q_13 * 71.0));
float grain = ((_e351 * 0.55) + (_e356 * 0.45));
l_1 = ((vec3(0.06, 0.066, 0.085) * ((0.45 + (0.35 * _e334)) + (0.55 * grain))) * (1.0 - (0.75 * joint)));
vec3 _e377 = l_1;
l_1 = ((_e377 * (vec3(0.55) + (((((ink_1 * 1.6) + ((beam * _e39) * 2.0)) * glow) * exp((-(max((r_6 - 0.9), 0.0)) * 1.7))) * 1.6))) * exp((-(max((s_8 - 4.0), 0.0)) * 0.16)));
if ((_e53 > 0.0)) {
vec3 o_4 = vec3(q_13.x, 0.0, q_13.y);
vec3 rr = vec3(rd_1.x, -(rd_1.y), rd_1.z);
float k_8 = (-(dot((o_4 - mid), nz)) / ((abs(dot(rr, nz)) < 0.0001) ? 0.0001 : dot(rr, nz)));
vec3 m_1 = ((o_4 + (rr * k_8)) - mid);
float _e437 = noise((q_13 * 14.0));
vec2 z_2 = (vec2((dot(m_1, nx) + (0.02 * (_e437 - 0.5))), m_1.y) / half_2);
if ((k_8 > 0.0)) {
local_8 = (max(abs(z_2.x), abs(z_2.y)) < 1.0);
} else {
local_8 = false;
}
bool _e458 = local_8;
if (_e458) {
float _e472 = lod(vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)), 0.4);
vec4 _e475 = textureLod(_group_1_binding_0_fs, vec2(((z_2 * vec2(0.5, -0.5)) + vec2(0.5))), (_e472 + 2.5));
vec3 img = _e475.xyz;
vec3 _e477 = l_1;
l_1 = (_e477 + (((((img * 0.34) * _e53) * (1.0 - (0.6 * joint))) * exp((-(k_8) * 0.55))) * (0.7 + (0.5 * grain))));
}
}
if ((_e39 > 0.01)) {
float x_7 = ((atan(q_13.x, -(q_13.y)) / TAU) + 0.5);
vec3 _e507 = l_1;
float _e514 = _group_0_binding_0_fs.time;
float _e519 = reel((x_7 * 26.0), ((r_6 * 3.2) - (_e514 * 2.6)), 26.0);
float _e528 = _group_0_binding_0_fs.time;
float _e533 = reel((x_7 * 80.0), ((r_6 * 7.0) - (_e528 * 4.4)), 80.0);
l_1 = (_e507 + ((((((beam * lisse(0.55, 0.95, ((_e519 * 0.65) + (_e533 * 0.35)))) * lisse(0.7, 1.1, r_6)) * exp((-(max((r_6 - 1.0), 0.0)) * 1.3))) * _e39) * (1.0 - (0.8 * _e56))) * 0.4));
}
} else {
float d2_ = ((7.0 - ro_1.z) / max(rd_1.z, 0.05));
vec3 w_2 = (ro_1 + (rd_1 * d2_));
float x_8 = ((fract(((w_2.x / 2.6) + 0.5)) - 0.5) * 2.6);
float pil = abs((abs(x_8) - 1.3));
float arch = (length(vec2(x_8, max((w_2.y - 2.9), 0.0))) - 0.98);
float wall = lisse(-0.02, 0.03, arch);
float round_ = sqrt(max((1.0 - pow(min((pil / 0.32), 1.0), 2.0)), 0.0));
float light = (exp(-(length(vec2((w_2.x * 0.32), ((w_2.y - 0.6) * 0.45))))) * (glow + (0.35 * _e56)));
float _e640 = fbm((w_2.xy * vec2(9.0, 5.0)));
l_1 = (((((vec3(0.05, 0.055, 0.075) * wall) * (0.35 + (round_ * 0.9))) * (0.62 + (0.38 * _e640))) * (vec3(0.55) + ((((ink_1 * 1.3) + ((beam * _e39) * 2.2)) * light) * 3.4))) + (((beam * light) * 0.018) * (1.0 - wall)));
}
vec3 _e666 = l_1;
c_8 = _e666;
if (down) {
local_9 = (r_6 < 2.2);
} else {
local_9 = false;
}
bool _e672 = local_9;
if (_e672) {
float _e673 = px();
float foot_2 = ((((_e673 * s_8) / lens) / 1.55) * (0.6 + (0.35 / max(-(rd_1.y), 0.12))));
float _e692 = _group_0_binding_0_fs.time;
vec2 _e701 = sigil((q_13 / vec2(1.55)), foot_2, _e36, (_e692 * (1.0 + ((2.0 * _e39) * (1.0 - _e56)))));
float _e702 = since();
float _e711 = since();
float wave = ((exp((-(abs((r_6 - (_e702 * 0.9)))) * 16.0)) * exp((-(_e711) * 1.6))) * _e56);
float _e723 = loopband((atan(q_13.y, q_13.x) / TAU));
float say = (1.0 + (((1.2 * _e723) * v_1.force) * _e56));
vec3 _e731 = c_8;
c_8 = (_e731 + (((((((hot * _e701.x) * (0.95 + (0.75 * _e39))) * say) + ((ink_1 * _e701.y) * (0.75 + (0.9 * _e39)))) * mix(1.0, 0.72, _e56)) * pulse) + ((ink_1 * wave) * 0.7)));
vec3 _e758 = c_8;
c_8 = (_e758 + ((((beam * _e39) * (1.0 - _e56)) * lisse(1.02, 0.8, r_6)) * (0.1 + (0.55 * flash))));
}
vec3 _e773 = c_8;
float _e792 = _group_0_binding_0_fs.bass;
c_8 = (_e773 + ((((mix(ink_1, gold_1, 0.4) * exp((-(max(edge, 0.0)) * 5.0))) * _e50) * ((0.1 + (0.55 * (1.0 - _e56))) + ((0.1 * _e792) * v_1.force))) * step(0.0, edge)));
}
float rise = (_e39 * (1.0 - (0.88 * _e56)));
if ((rise > 0.01)) {
float _e815 = slip(1.2, 1.9, a_10);
float _e818 = slip(2.6, 3.4, a_10);
float bolts_1 = (_e815 * (1.0 - _e818));
vec2 _e828 = curtain(ro_1, rd_1, 1.55, (0.35 + (1.0 * _e39)), rise, bolts_1, 1.0);
vec2 _e839 = curtain(ro_1, rd_1, 0.7595, (0.5 + (1.9 * _e39)), (rise * (1.0 - _e56)), 0.0, 4.0);
veil = ((beam * ((_e828.x * 0.42) + (_e839.x * 0.5))) + ((mix(ink_1, vec3(1.0), 0.45) * (_e828.y + _e839.y)) * 0.85));
}
if ((card > 0.0)) {
float _e862 = box(at_4, half_2, 0.0);
bool front = (dot(rd_1, nz) > 0.0);
vec3 _e875 = back_of(vec2((front ? at_4.x : -(at_4.x)), at_4.y), (half_2 + vec2(0.052)), (foot / grow), ink_1);
face = _e875;
float line_1 = (at_4.y - (((_e53 * 2.3) - 1.15) * half_2.y));
if ((_e53 > 0.0)) {
local_10 = (line_1 < 0.0);
} else {
local_10 = false;
}
bool _e892 = local_10;
if (_e892) {
float _e911 = lod(vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)), (((0.5 * d_3) / lens) / half_2.y));
vec4 _e912 = textureLod(_group_1_binding_0_fs, vec2((((at_4 / half_2) * vec2(0.5, -0.5)) + vec2(0.5))), _e911);
vec3 img_1 = _e912.xyz;
float _e935 = noise((at_4 * 26.0));
float _e950 = _group_0_binding_0_fs.beat;
vec3 bevel = ((mix(vec3(0.42, 0.28, 0.1), vec3(1.0, 0.86, 0.54), (0.5 + (0.5 * sin((((_e862 / 0.052) * 7.0) + 0.6))))) * (0.7 + (0.3 * _e935))) * ((0.75 + ((0.35 * at_4.y) / half_2.y)) + (((0.4 * _e950) * _e56) * v_1.force)));
face = ((_e862 < 0.0) ? img_1 : bevel);
float _e970 = _group_0_binding_0_fs.time;
float sh = (((at_4.x * 0.8) + (at_4.y * 0.35)) - ((fract((_e970 * 0.085)) * 7.0) - 3.0));
vec3 _e979 = face;
face = (_e979 + (((vec3(1.0, 0.97, 0.88) * exp(((-(sh) * sh) * 26.0))) * 0.09) * step(_e862, 0.0)));
}
vec3 _e996 = face;
face = (_e996 * (0.55 + (0.45 * thin)));
vec3 _e1002 = face;
float _e1018 = slip(3.95, 4.3, a_10);
face = (_e1002 + ((((mix(beam, vec3(1.0), 0.6) * exp((-(abs(line_1)) * 14.0))) * step(0.001, _e53)) * (1.0 - _e1018)) * 1.1));
vec3 _e1025 = face;
face = (_e1025 + (((gold_1 * whirl) * 0.35) + ((vec3(1.0) * flash) * 0.5)));
vec3 _e1036 = c_8;
vec3 _e1037 = face;
c_8 = mix(_e1036, _e1037, card);
}
if ((_e50 > 0.0)) {
local_11 = (whirl > 0.0);
} else {
local_11 = false;
}
bool _e1046 = local_11;
if (_e1046) {
vec3 e3_ = ((ro_1 + (rd_1 * -(dot((ro_1 - mid), rd_1)))) - mid);
float w_3 = length(e3_.xz);
vec3 _e1055 = c_8;
c_8 = (_e1055 + ((((gold_1 * exp((-(w_3) * 60.0))) * (1.0 - lisse(0.0, 0.22, thin))) * lisse(((half_2.y * grow) + 0.08), (half_2.y * grow), abs(e3_.y))) * 1.3));
}
vec3 _e1080 = c_8;
vec3 _e1081 = veil;
c_8 = (_e1080 + ((_e1081 * (1.0 - (card * _e56))) * (1.0 - (card * 0.55))));
float _e1094 = slip(0.8, 1.6, a_10);
float _e1097 = slip(2.4, 3.2, a_10);
float over = (_e1094 * (1.0 - _e1097));
if ((over > 0.0)) {
local_12 = (rd_1.y > 0.02);
} else {
local_12 = false;
}
bool _e1109 = local_12;
if (_e1109) {
float k_9 = ((2.3 - ro_1.y) / rd_1.y);
vec2 o_5 = ((ro_1 + (rd_1 * k_9)).xz / vec2(1.12));
if ((dot(o_5, o_5) < 3.0)) {
float _e1124 = px();
float _e1139 = _group_0_binding_0_fs.time;
vec2 _e1143 = sigil(o_5, ((((_e1124 * k_9) / lens) / 1.12) * (0.6 + (0.3 / max(rd_1.y, 0.1)))), over, (-(_e1139) * 2.2));
vec3 _e1144 = c_8;
c_8 = (_e1144 + ((((hot * _e1143.x) * 1.1) + ((ink_1 * _e1143.y) * 0.8)) * over));
}
}
float _e1161 = slip(1.9, 2.5, a_10);
float _e1176 = slip(1.4, 2.2, a_10);
float _e1180 = slip(2.35, 3.1, a_10);
float core = (((exp((-(abs(_e2.x)) * mix(4.0, 26.0, _e1161))) * lisse(0.62, 0.0, (_e2.y - 0.28))) * _e1176) * (1.0 - _e1180));
vec3 _e1184 = c_8;
c_8 = (_e1184 + (mix(beam, vec3(1.0), 0.5) * ((core * 0.95) + (flash * 0.26))));
float _e1198 = slip(2.4, 3.0, a_10);
float _e1201 = slip(4.2, 7.0, a_10);
float mist = (((_e1198 * (1.0 - _e1201)) * lisse(0.1, 0.48, _e2.y)) * (1.0 - card));
if ((mist > 0.01)) {
float _e1229 = _group_0_binding_0_fs.time;
float _e1234 = fbm(vec2(((_e2.x * 2.2) - ((sign(_e2.x) * a_10) * 0.1)), ((_e2.y * 4.0) + (_e1229 * 0.12))));
vec3 _e1235 = c_8;
c_8 = mix(_e1235, (mix(beam, vec3(0.85, 0.88, 0.95), 0.5) * (0.35 + (0.55 * _e1234))), ((lisse(0.35, 0.8, _e1234) * mist) * 0.6));
}
float _e1257 = _group_0_binding_0_fs.look.w;
if ((_e1257 < 1.0)) {
float _e1265 = _group_0_binding_0_fs.drift.w;
local_13 = (_e1265 > 5.5);
} else {
local_13 = false;
}
bool _e1269 = local_13;
if (_e1269) {
float _e1275 = _group_0_binding_0_fs.look.w;
float _e1276 = slip(0.0, 1.0, _e1275);
vec3 _e1279 = earlier(v_1.uv, 1.12);
vec3 _e1280 = c_8;
c_8 = mix(_e1279, _e1280, _e1276);
}
vec3 _e1282 = c_8;
vec3 _e1283 = c_8;
float _e1284 = luma(_e1283);
return (_e1282 / vec3((1.0 + (max((_e1284 - 0.85), 0.0) * 0.55))));
}
vec3 scene(vec2 uv_11) {
View _e1 = view(uv_11, uv_11);
vec3 _e2 = effect(_e1);
return _e2;
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec2 q = vec2(0.0);
vec3 c = vec3(0.0);
bool local = false;
bool local_1 = false;
float t_5 = _group_0_binding_0_fs.look.w;
float e_4 = ((t_5 * t_5) * (3.0 - (2.0 * t_5)));
float k_10 = sin((t_5 * 3.14159));
vec2 uv_12 = in_.uv;
float _e18 = _group_0_binding_0_fs.drift.w;
int kind_1 = ((t_5 < 1.0) ? int((_e18 + 0.5)) : -1);
q = uv_12;
if ((kind_1 == 1)) {
q = (((uv_12 - vec2(0.5)) * (1.0 + (0.5 * (1.0 - e_4)))) + vec2(0.5));
}
if ((kind_1 == 2)) {
vec2 _e44 = glitch(uv_12, k_10);
q = _e44;
}
vec2 _e45 = q;
vec3 _e46 = scene(_e45);
c = _e46;
if ((kind_1 >= 0)) {
vec2 _e50 = q;
vec3 _e62 = earlier(((kind_1 == 2) ? _e50 : uv_12), ((kind_1 == 1) ? (1.12 + (e_4 * 0.9)) : 1.12));
switch(kind_1) {
case 1: {
vec3 _e63 = c;
c = mix(_e62, _e63, lisse(0.35, 0.75, e_4));
break;
}
case 2: {
vec3 _e68 = c;
float _e70 = q.y;
float _e76 = _group_0_binding_0_fs.time;
float _e81 = hash(vec2(floor((_e70 * 18.0)), floor((_e76 * 16.0))));
vec4 _e86 = _group_0_binding_0_fs.accent;
c = (((_e81 < e_4) ? _e68 : _e62) + ((_e86.xyz * k_10) * 0.12));
break;
}
case 3: {
float _e92 = ratio();
float _e101 = _group_0_binding_0_fs.photo.w;
float _e104 = fbm((((uv_12 * vec2(_e92, 1.0)) * 5.0) + vec2(_e101)));
float n_4 = (_e104 * 1.15);
float d_4 = (((e_4 * 1.2) - 0.1) - n_4);
vec3 _e112 = c;
vec4 _e119 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e112, lisse(-0.01, 0.01, d_4)) + ((_e119.xyz * exp((-(abs(d_4)) * 45.0))) * 1.2));
break;
}
case 5: {
float x_9 = ((floor((uv_12.x * 56.0)) + 0.5) / 56.0);
float _e144 = band((abs(((x_9 * 2.0) - 1.0)) * 0.9));
float _e163 = hash(vec2((x_9 * 90.0), 2.0));
float d_5 = ((((uv_12.y - 1.06) + (e_4 * 1.16)) + (k_10 * ((0.5 * _e144) - 0.12))) + ((0.03 * k_10) * _e163));
vec3 _e166 = c;
float _e170 = _group_0_binding_0_fs.size.y;
vec3 _e176 = tint(x_9);
c = (mix(_e62, _e166, clamp((d_5 * _e170), 0.0, 1.0)) + (((_e176 * exp((-(abs(d_5)) * 70.0))) * k_10) * 0.9));
break;
}
case 4: {
float d_6 = ((((e_4 * 1.2) - 0.1) - (uv_12.x * 0.8)) - (uv_12.y * 0.2));
vec3 _e199 = c;
vec4 _e206 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e199, lisse(-0.02, 0.02, d_6)) + ((mix(_e206.xyz, vec3(1.0), 0.4) * exp((-(abs(d_6)) * 30.0))) * 0.8));
break;
}
case 6: {
break;
}
default: {
vec3 _e221 = c;
c = mix(_e62, _e221, e_4);
break;
}
}
}
vec3 _e223 = c;
vec3 _e224 = sparkle(uv_12);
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
c = (_e223 + (_e224 * (_e242 ? e_4 : 1.0)));
vec3 _e247 = c;
float _e249 = vignette(uv_12, 0.35);
vec4 _e251 = dither((_e247 * _e249), uv_12);
_fs2p_location0 = _e251;
return;
}
