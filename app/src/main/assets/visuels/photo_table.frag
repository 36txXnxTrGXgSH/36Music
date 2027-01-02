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
struct Pose {
vec3 c;
vec3 r;
vec3 t;
};
struct Hit {
float s;
vec2 q;
float face;
};
struct Eye {
vec3 ro;
vec3 rd;
mat2x2 m;
float f;
};
const float TAU = 6.2831855;
const vec2 HALF = vec2(0.285, 0.4);
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
uniform highp sampler2D _group_1_binding_0_fs;
uniform highp sampler2D _group_1_binding_1_fs;
uniform highp sampler2D _group_1_binding_2_fs;
uniform highp sampler2DArray _group_1_binding_5_fs;
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f_5 = (clamp(x, 0.0, 1.0) * 63.0);
uint i_6 = uint(f_5);
uint j_3 = min((i_6 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_6 / 4u)][(i_6 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j_3 / 4u)][(j_3 % 4u)];
return mix(_e19, _e28, fract(f_5));
}
float hash(vec2 p) {
uint h = 0u;
uvec2 q_13 = uvec2(ivec2(floor((p * 16.0))));
h = ((q_13.x * 1597334677u) ^ (q_13.y * 3812015801u));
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
vec2 f_6 = fract(p_1);
vec2 s_13 = ((f_6 * f_6) * (vec2(3.0) - (2.0 * f_6)));
float _e10 = hash(i_7);
float _e15 = hash((i_7 + vec2(1.0, 0.0)));
float _e22 = hash((i_7 + vec2(0.0, 1.0)));
float _e27 = hash((i_7 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_13.x), mix(_e22, _e27, s_13.x), s_13.y);
}
float fbm(vec2 q_1) {
vec2 p_2 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i = 0;
p_2 = q_1;
float _e9 = _group_0_binding_0_fs.shape.z;
int n_9 = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i;
i = (_e36 + 1);
}
loop_init = false;
int _e17 = i;
if ((_e17 < n_9)) {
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
vec2 q_14 = ((abs(p_3) - half_) + vec2(r));
return ((length(max(q_14, vec2(0.0))) + min(max(q_14.x, q_14.y), 0.0)) - r);
}
vec2 hash2_(vec2 p_4) {
uint h_1 = 0u;
uvec2 q_15 = uvec2(ivec2(floor(((p_4 + vec2(0.5)) * 16.0))));
h_1 = ((q_15.x * 1597334677u) ^ (q_15.y * 3812015801u));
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
float until() {
float _e3 = _group_0_binding_0_fs.eye.z;
return _e3;
}
float slip(float a_2, float b, float x_1) {
float t_4 = clamp(((x_1 - a_2) / (b - a_2)), 0.0, 1.0);
return ((t_4 * t_4) * (3.0 - (2.0 * t_4)));
}
float zigzag(float x_2, float s_1) {
float i_8 = floor(x_2);
float _e4 = hash(vec2(i_8, s_1));
float _e8 = hash(vec2((i_8 + 1.0), s_1));
return (mix(_e4, _e8, (x_2 - i_8)) - 0.5);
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
vec2 s_14 = (((a_3 > _e4) ? vec2((_e4 / a_3), 1.0) : vec2(1.0, (a_3 / _e4))) * 0.9);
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
float k_9 = (float(_e23) * 0.785);
vec2 o = (((vec2(cos(k_9), sin(k_9)) * exp2(level)) * 0.9) / vec2(uvec2(textureSize(t_1, 0).xy)));
vec3 _e37 = c_3;
vec4 _e47 = textureLod(t_1, vec2(((((uv_4 - vec2(0.5)) * s_14) + vec2(0.5)) + o)), level);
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
vec2 q_16 = clamp(at.q, vec2(0.0), vec2(1.0));
vec4 _e10 = textureLod(_group_1_binding_2_fs, vec2(q_16), 0.0);
f = _e10;
float _e13 = f.x;
float _e19 = _group_0_binding_0_fs.photo.x;
f.x = (_e13 + length(((at.q - q_16) * vec2(_e19, 1.0))));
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
float k_10 = float(_e31);
float z = (0.5 + (0.28 * k_10));
n = (5.0 + (3.0 * k_10));
move = vec2(0.0);
s_2 = 0.0;
if ((kind == 1)) {
float _e51 = _group_0_binding_0_fs.time;
float _e62 = _group_0_binding_0_fs.time;
move = ((vec2((0.012 * sin(((_e51 * 0.2) + k_10))), 0.012) * _e62) * z);
s_2 = 0.0016;
}
if ((kind == 2)) {
float _e70 = _group_0_binding_0_fs.time;
float _e84 = _group_0_binding_0_fs.time;
move = (vec2((0.02 * sin(((_e70 * 0.3) + (k_10 * 2.0)))), (-0.1 * z)) * _e84);
s_2 = 0.003;
n = (6.0 + (4.0 * k_10));
}
if ((kind == 4)) {
float _e95 = _group_0_binding_0_fs.time;
float _e107 = _group_0_binding_0_fs.time;
move = (vec2((0.03 * sin(((_e95 * 0.5) + k_10))), (0.12 * z)) * _e107);
s_2 = 0.002;
}
if ((kind == 5)) {
float _e117 = _group_0_binding_0_fs.time;
move = ((vec2(0.01, 0.006) * _e117) * z);
s_2 = 0.0022;
}
if ((kind == 3)) {
float _e143 = _group_0_binding_0_fs.time;
vec2 q_17 = (((p_8 + vec2((uv_6.y * 0.1), 0.0)) * vec2((38.0 + (14.0 * k_10)), (1.3 + (0.2 * k_10)))) + vec2((k_10 * 7.0), (-(_e143) * (1.9 + (0.5 * k_10)))));
float _e153 = hash(floor(q_17));
vec2 f_7 = (fract(q_17) - vec2(0.5));
vec3 _e158 = c_4;
float _e184 = band(((_e153 - 0.72) / 0.28));
float _e191 = _group_0_binding_0_fs.beat;
c_4 = (_e158 + (((((vec3(0.75, 0.85, 1.0) * step(0.72, _e153)) * lisse(0.1, 0.0, abs(f_7.x))) * lisse(0.32, 0.0, abs(f_7.y))) * 0.16) * ((0.45 + (1.3 * _e184)) + (0.35 * _e191))));
continue;
}
vec2 _e197 = move;
float _e199 = n;
vec2 q_18 = (((p_8 + _e197) * _e199) + vec2((k_10 * 17.3)));
vec2 id_2 = floor(q_18);
float _e206 = hash(id_2);
if ((_e206 < ((kind == 2) ? 0.6 : 0.35))) {
continue;
}
float _e216 = hash((id_2 + vec2(4.0)));
vec2 o_1 = ((vec2(_e206, _e216) - vec2(0.5)) * 0.6);
float _e229 = n;
float d_4 = (length(((fract(q_18) - vec2(0.5)) - o_1)) / _e229);
float _e231 = s_2;
float r_1 = (((_e231 * (0.5 + _e216)) * z) * push);
if ((d_4 > (r_1 * 9.0))) {
continue;
}
float v_2 = (lisse((r_1 * 1.3), (r_1 * 0.3), d_4) + (0.35 * exp(((-(d_4) / r_1) * 0.55))));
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
float t_5 = floor((_e4 * 14.0));
float _e11 = hash(vec2(t_5, 1.0));
float y_1 = floor((uv_7.y * (8.0 + (30.0 * _e11))));
float _e19 = hash(vec2(y_1, t_5));
float _e29 = hash(vec2(y_1, (t_5 + 5.0)));
return (uv_7 + vec2(((((_e19 - 0.5) * step((1.0 - (0.5 * force)), _e29)) * 0.22) * force), 0.0));
}
vec3 far(vec2 uv_8) {
vec3 _e2 = blurry(uv_8, 5.0);
return _e2;
}
vec3 tile(float i_2, vec2 q_2, float tall) {
int k_11 = (int((abs(i_2) + 0.5)) % 16);
float _e9 = px();
float l_1 = max((log2((_e9 / max(tall, 0.001))) + 10.0), 0.0);
float _e22 = _group_0_binding_0_fs.ground.y;
if ((float(k_11) >= _e22)) {
float a_10 = _group_0_binding_0_fs.photo.x;
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2((((q_2 - vec2(0.5)) * min(vec2((1.0 / a_10), a_10), vec2(1.0))) + vec2(0.5))), (l_1 + 1.0));
return _e45.xyz;
}
vec4 _e49 = textureLod(_group_1_binding_5_fs, vec3(q_2, k_11), l_1);
return _e49.xyz;
}
vec2 heart() {
vec4 _e5 = _group_0_binding_0_fs.subject;
float _e10 = _group_0_binding_0_fs.photo.x;
float _e17 = _group_0_binding_0_fs.subject.z;
return ((_e17 > 0.5) ? (_e5.xy / vec2(_e10, 1.0)) : vec2(0.5, 0.44));
}
vec3 cut(highp sampler2D t_2, float a_4, vec2 q_3, float shape, vec2 mid, float span, float tall_1) {
vec2 cut_1 = (vec2(min((shape / a_4), 1.0), min((a_4 / shape), 1.0)) * span);
vec2 at_1 = (clamp(mid, (cut_1 * 0.5), (vec2(1.0) - (cut_1 * 0.5))) + (q_3 * cut_1));
float _e32 = lod(vec2(uvec2(textureSize(t_2, 0).xy)), (cut_1.y / max(tall_1, 0.001)));
vec4 _e33 = textureLod(t_2, vec2(at_1), _e32);
return _e33.xyz;
}
vec3 crop(vec2 q_4, float shape_1, vec2 mid_1, float span_1, float tall_2) {
float _e5 = relay();
float _e10 = _group_0_binding_0_fs.photo.x;
vec3 _e11 = cut(_group_1_binding_0_fs, _e10, q_4, shape_1, mid_1, span_1, tall_2);
if ((_e5 >= 1.0)) {
return _e11;
}
float d_5 = ((((_e5 * 1.3) - 0.15) - (q_4.x + 0.5)) - (0.1 * q_4.y));
float _e30 = _group_0_binding_0_fs.photo.y;
vec3 _e31 = cut(_group_1_binding_1_fs, _e30, q_4, shape_1, mid_1, span_1, tall_2);
vec4 _e38 = _group_0_binding_0_fs.accent;
return (mix(_e31, _e11, lisse(-0.02, 0.02, d_5)) + ((mix(_e38.xyz, vec3(1.0), 0.5) * exp((-(abs(d_5)) * 34.0))) * 0.7));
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
float slot(float n_1) {
return float((int(((n_1 * 2.0) + 2.0)) % 5));
}
Hit meet(vec3 ro, vec3 rd, Pose m) {
vec3 n_10 = cross(m.t, m.r);
float k_12 = dot(rd, n_10);
float s_15 = (dot((m.c - ro), n_10) / ((abs(k_12) < 0.0001) ? 0.0001 : k_12));
vec3 h_3 = ((ro + (rd * s_15)) - m.c);
return Hit(((s_15 < 0.02) ? 1000.0 : s_15), vec2(dot(h_3, m.r), -(dot(h_3, m.t))), step(k_12, 0.0));
}
float alive(float s_3) {
float _e3 = slip(0.1, 0.8, s_3);
float _e6 = slip(4.6, 5.3, s_3);
return (_e3 * (1.0 - _e6));
}
float grown(float s_4) {
float _e3 = slip(0.1, 2.1, s_4);
return _e3;
}
vec3 tone(int k_2) {
switch(k_2) {
case 0: {
return vec3(1.0, 0.42, 0.1);
}
case 1: {
return vec3(1.0, 0.16, 0.42);
}
case 2: {
return vec3(0.42, 1.0, 0.12);
}
case 3: {
return vec3(0.35, 0.68, 1.0);
}
case 4: {
return vec3(1.0, 0.76, 0.34);
}
case 5: {
return vec3(1.0, 0.66, 0.16);
}
case 6: {
return vec3(1.0, 0.88, 0.58);
}
case 7: {
return vec3(1.0, 0.17, 0.03);
}
case 8: {
return vec3(0.46, 0.16, 0.95);
}
case 9: {
return vec3(0.38, 0.86, 0.26);
}
case 10: {
return vec3(0.58, 0.87, 1.0);
}
case 11: {
return vec3(0.15, 1.0, 0.85);
}
default: {
return vec3(0.6, 0.42, 1.0);
}
}
}
float burning(float s_5) {
return clamp(((s_5 - 2.0) / 3.5), 0.0, 1.0);
}
float love(vec2 p0_) {
vec2 p_9 = vec2(abs(p0_.x), (0.55 - p0_.y));
if (((p_9.x + p_9.y) > 1.0)) {
return (length((p_9 - vec2(0.25, 0.75))) - 0.3536);
}
vec2 a_11 = (p_9 - vec2(0.0, 1.0));
vec2 b_3 = (p_9 - vec2((0.5 * max((p_9.x + p_9.y), 0.0))));
return (sqrt(min(dot(a_11, a_11), dot(b_3, b_3))) * sign((p_9.x - p_9.y)));
}
vec2 fizz(vec2 w, float size_1, float s_6) {
vec2 i_9 = floor(w);
vec2 _e4 = hash2_(i_9);
float r_2 = (0.16 + (0.26 * _e4.x));
vec2 o_2 = ((vec2(_e4.y, fract((_e4.x * 7.0))) - vec2(0.5)) * (0.9 - (2.0 * r_2)));
vec2 e_3 = ((fract(w) - vec2(0.5)) - o_2);
float l_2 = length(e_3);
float live = sin((3.14159 * fract(((s_6 * (0.25 + (0.3 * _e4.y))) + (_e4.x * 5.0)))));
float r1_ = (r_2 * lisse(0.0, 0.4, live));
if ((r1_ < 0.04)) {
return vec2(0.0);
}
float ring = lisse(r1_, (r1_ - size_1), l_2);
return vec2(ring, ((ring * (0.25 + (0.75 * lisse((r1_ * 0.55), r1_, l_2)))) + (lisse((r1_ * 0.28), 0.0, length((e_3 + (r1_ * vec2(0.34, 0.38))))) * 1.3)));
}
float polar(vec2 q_5) {
return ((atan(q_5.y, q_5.x) / TAU) + 0.5);
}
vec3 cell(vec2 p_5) {
float a_5 = 9.0;
float b_1 = 9.0;
vec2 id = vec2(0.0);
int y = -1;
int x_3 = 0;
vec2 i_10 = floor(p_5);
vec2 g = (p_5 - i_10);
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e44 = y;
y = (_e44 + 1);
}
loop_init_3 = false;
int _e12 = y;
if ((_e12 < 2)) {
} else {
break;
}
{
x_3 = -1;
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e41 = x_3;
x_3 = (_e41 + 1);
}
loop_init_4 = false;
int _e17 = x_3;
if ((_e17 < 2)) {
} else {
break;
}
{
int _e20 = x_3;
int _e22 = y;
vec2 o_3 = vec2(float(_e20), float(_e22));
vec2 _e26 = hash2_((i_10 + o_3));
vec2 e_4 = (((o_3 + vec2(0.12)) + (0.76 * _e26)) - g);
float l_3 = dot(e_4, e_4);
float _e35 = a_5;
if ((l_3 < _e35)) {
float _e37 = a_5;
b_1 = _e37;
a_5 = l_3;
id = _e26;
} else {
float _e38 = b_1;
b_1 = min(_e38, l_3);
}
}
}
}
}
float _e46 = b_1;
float _e48 = a_5;
vec2 _e51 = id;
return vec3((sqrt(_e46) - sqrt(_e48)), _e51);
}
vec3 under(int k_3, vec2 q_6, float d, float s_7, float n_2, vec3 c0_, float f_3) {
vec3 c_5 = vec3(0.0);
bool local_4 = false;
vec3 a_6 = vec3(0.0);
vec3 a_7 = vec3(0.0);
vec3 a_8 = vec3(0.0);
c_5 = c0_;
float _e8 = alive(s_7);
float _e9 = grown(s_7);
vec3 _e10 = tone(k_3);
float l_4 = length(q_6);
if (!((l_4 > 1.25))) {
local_4 = (_e8 <= 0.0);
} else {
local_4 = true;
}
bool _e20 = local_4;
if (_e20) {
vec3 _e21 = c_5;
return _e21;
}
float near = (exp((-(max(d, 0.0)) * 5.0)) * _e8);
float rim = lisse(1.25, 0.85, l_4);
switch(k_3) {
case 0: {
float _e32 = burning(s_7);
vec3 _e33 = c_5;
float _e38 = fbm((q_6 * 15.0));
float _e50 = slip(5.3, 6.5, s_7);
c_5 = (_e33 * (1.0 - (((0.62 * _e32) * lisse(0.1, -0.16, (d + (0.24 * (_e38 - 0.45))))) * (1.0 - _e50))));
vec3 _e57 = c_5;
float _e66 = _group_0_binding_0_fs.time;
float _e71 = noise(vec2((_e66 * 9.0), 1.0));
return (_e57 + (((_e10 * exp((-(l_4) * 2.2))) * _e8) * (0.34 + (0.12 * _e71))));
}
case 1: {
float _e81 = love((q_6 / vec2(0.7)));
float w_1 = fract(((_e81 * 2.6) - (s_7 * 0.34)));
float line = (lisse(0.09, 0.0, abs((w_1 - 0.5))) + (0.35 * lisse(0.3, 0.0, abs((w_1 - 0.5)))));
vec3 _e103 = c_5;
return ((_e103 * (1.0 - (0.25 * _e8))) + ((_e10 * (((((line * 0.55) * lisse(-0.05, 0.1, _e81)) * exp((-(max(_e81, 0.0)) * 1.9))) * _e8) + (near * 0.35))) * rim));
}
case 2: {
float _e133 = fbm(((q_6 * 3.4) + vec2(n_2)));
float e_5 = ((d - (_e9 * (0.05 + (0.26 * _e133)))) + 0.02);
float in_1 = (lisse(f_3, -(f_3), e_5) * _e8);
if ((in_1 > 0.0)) {
float _e156 = fbm(((q_6 * 6.0) + vec2((s_7 * 0.1), (-(s_7) * 0.07))));
float vein = pow(clamp((1.0 - (abs((_e156 - 0.46)) * 9.0)), 0.0, 1.0), 2.0);
vec2 _e175 = fizz((q_6 * 15.0), ((f_3 * 15.0) * 1.6), s_7);
float _e201 = noise(((q_6 * 5.0) - vec2((s_7 * 0.1))));
a_6 = ((mix(vec3(0.02, 0.1, 0.015), vec3(0.12, 0.42, 0.03), (_e156 * 1.5)) + ((_e10 * vein) * 0.4)) + ((vec3(0.35, 0.06, 0.45) * lisse(0.52, 0.72, _e201)) * 0.5));
vec3 _e210 = a_6;
float _e231 = noise(((q_6 * 7.0) + vec2(3.0)));
a_6 = (_e210 + ((_e10 * (_e175.y * 0.45)) + ((vec3(0.9, 1.0, 0.7) * lisse(0.018, 0.004, abs((e_5 + 0.016)))) * (0.25 + (0.5 * lisse(0.3, 0.8, _e231))))));
vec3 _e242 = c_5;
vec3 _e243 = a_6;
c_5 = mix(_e242, _e243, in_1);
}
vec3 _e245 = c_5;
return (_e245 + ((((_e10 * exp((-(max(e_5, 0.0)) * 9.0))) * 0.16) * _e8) * (1.0 - in_1)));
}
case 3: {
vec3 _e260 = c_5;
return ((_e260 * (1.0 - ((0.55 * _e8) * rim))) + ((_e10 * near) * 0.3));
}
case 4: {
float y_2 = (q_6.y - (0.1 * sin(((q_6.x * 3.2) - (s_7 * 0.9)))));
float wide = lisse(0.0, 0.12, ((_e9 * 1.25) - abs(q_6.x)));
float m_3 = clamp(roundEven((y_2 / 0.075)), -2.0, 2.0);
vec3 _e296 = c_5;
return (((_e296 * (1.0 - ((0.3 * _e8) * rim))) + ((((_e10 * ((lisse(((f_3 * 1.5) + 0.0016), 0.0, abs((y_2 - (m_3 * 0.075)))) * 0.85) + (exp((-(abs((y_2 - (m_3 * 0.075)))) * 60.0)) * 0.14))) * wide) * _e8) * rim)) + ((_e10 * near) * 0.18));
}
case 5: {
float _e339 = noise(((q_6 * 4.0) + vec2(n_2)));
float e_6 = ((d - (_e9 * (0.05 + (0.13 * _e339)))) + 0.01);
float in_2 = (lisse(f_3, -(f_3), e_6) * _e8);
vec2 _e362 = fizz(((q_6 * 19.0) + vec2(0.0, (s_7 * 0.3))), ((f_3 * 19.0) * 1.6), s_7);
vec2 _e374 = fizz(((q_6 * 41.0) + vec2(7.0)), ((f_3 * 41.0) * 1.6), (s_7 * 1.4));
float _e383 = noise((q_6 * 70.0));
float foam = (lisse(0.055, 0.0, abs((e_6 + 0.03))) * (0.55 + (0.45 * _e383)));
float _e403 = noise(((q_6 * 5.0) + vec2((s_7 * 0.2))));
a_7 = (mix(vec3(0.42, 0.18, 0.02), vec3(0.85, 0.46, 0.06), _e403) + (((_e362.y * 0.55) + (_e374.y * 0.35)) * vec3(1.0, 0.86, 0.55)));
vec3 _e419 = a_7;
a_7 = mix(_e419, vec3(1.0, 0.94, 0.8), (foam * 0.8));
vec3 _e427 = c_5;
vec3 _e428 = a_7;
return (mix(_e427, _e428, (in_2 * 0.92)) + ((_e10 * near) * 0.12));
}
case 6: {
float _e436 = polar(q_6);
float _e442 = noise(vec2((_e436 * 22.0), (s_7 * 0.35)));
float _e454 = noise(vec2(((_e436 * 47.0) + 9.0), (5.0 - (s_7 * 0.28))));
float ray = lisse(0.34, 0.8, ((_e442 * 0.6) + (_e454 * 0.5)));
float seam = lisse(0.0, 0.06, min(_e436, (1.0 - _e436)));
vec3 _e467 = c_5;
return (_e467 + ((_e10 * ((exp(((-(l_4) * l_4) * 2.4)) * 0.75) + ((((ray * seam) * exp((-(l_4) * 1.7))) * lisse(0.1, 0.5, l_4)) * 1.1))) * _e8));
}
case 7: {
float _e498 = noise(((q_6 * 5.0) + vec2(n_2)));
float r_3 = (((_e9 * 1.1) - l_4) + (0.2 * (_e498 - 0.5)));
if ((r_3 <= 0.0)) {
vec3 _e506 = c_5;
return (_e506 + ((_e10 * near) * 0.2));
}
vec3 _e515 = cell(((q_6 * 5.2) + vec2(n_2)));
vec3 _e522 = cell(((q_6 * 13.0) + vec2((n_2 * 2.0))));
float hot = exp((-(max(d, 0.0)) * 2.4));
float deep = lisse((0.1 + (0.08 * hot)), 0.0, _e515.x);
float thin = (lisse(0.07, 0.0, _e522.x) * 0.45);
float _e549 = noise(((q_6 * 3.0) + vec2((s_7 * 0.5), 0.0)));
float live_1 = (0.7 + (0.5 * _e549));
float _e560 = noise((q_6 * 60.0));
vec3 rock = ((vec3(0.045, 0.028, 0.026) * (0.5 + (1.1 * _e560))) * (0.6 + (0.8 * _e515.y)));
vec3 lava = ((vec3(1.0, 0.24, 0.03) * ((deep + (thin * deep)) + (thin * hot))) + (((vec3(1.0, 0.75, 0.25) * deep) * deep) * 0.8));
vec3 _e590 = c_5;
return (mix(_e590, (rock + ((lava * live_1) * (0.35 + (1.1 * hot)))), (lisse(0.0, 0.05, r_3) * _e8)) + (((_e10 * hot) * 0.1) * _e8));
}
case 8: {
float _e620 = fbm(((q_6 * 4.0) + vec2((s_7 * 0.12), n_2)));
float v_3 = (lisse(((1.35 * _e9) + 0.02), (0.35 * _e9), (l_4 + (0.25 * (_e620 - 0.5)))) * _e8);
vec3 _e628 = c_5;
float _e637 = noise(((q_6 * 5.0) + vec2((s_7 * 0.2))));
return mix(_e628, ((_e10 * 0.035) * _e637), (v_3 * 0.97));
}
case 9: {
float _e646 = noise(((q_6 * 6.0) + vec2(n_2)));
float e_7 = (d - (_e9 * (0.06 + (0.15 * _e646))));
float _e655 = noise((q_6 * 95.0));
float _e662 = noise((q_6 * vec2(210.0, 60.0)));
float grain = ((_e655 * 0.6) + (_e662 * 0.4));
float in_3 = (lisse(0.012, -0.012, (e_7 + (0.03 * (grain - 0.5)))) * _e8);
vec3 _e675 = c_5;
float _e698 = noise((q_6 * 14.0));
return mix((_e675 * (1.0 - ((0.35 * exp((-(max(e_7, 0.0)) * 22.0))) * _e8))), mix(vec3(0.02, 0.1, 0.02), vec3(0.24, 0.5, 0.1), (grain * (0.6 + (0.6 * _e698)))), in_3);
}
case 10: {
float _e710 = fbm(((q_6 * 5.0) + vec2(n_2)));
float e_8 = (d - (_e9 * (0.1 + (0.34 * _e710))));
vec3 _e721 = cell(((q_6 * 8.0) + vec2(n_2)));
mat2x2 _e723 = rot(0.6);
vec3 _e731 = cell((((_e723 * q_6) * 23.0) + (_e721.yz * 3.0)));
float in_4 = (lisse(0.05, -0.1, e_8) * _e8);
float fern = lisse(0.1, 0.0, _e731.x);
vec3 _e740 = c_5;
return (mix(_e740, ((vec3(0.42, 0.62, 0.76) * (0.45 + (0.55 * _e721.y))) + (vec3(0.85, 0.96, 1.0) * (((lisse(0.05, 0.0, _e721.x) * 0.6) + (fern * 0.22)) + ((0.16 * _e731.y) * _e731.y)))), (in_4 * 0.88)) + (((_e10 * lisse(0.03, 0.0, abs(e_8))) * 0.35) * _e8));
}
case 11: {
vec2 i_11 = floor((q_6 * 26.0));
vec2 w_2 = abs((fract((q_6 * 26.0)) - vec2(0.5)));
vec2 m_4 = ((i_11 + vec2(0.5)) / vec2(26.0));
float _e802 = box(m_4, vec2(0.285, 0.4), 0.0);
float _e805 = hash((i_11 + vec2(n_2)));
float far_1 = (_e9 * 0.55);
float _e825 = hash((i_11 + vec2((floor(((s_7 * 1.5) + (_e805 * 4.0))) * 3.0))));
float lit = ((step(0.0, _e802) * step(_e802, ((far_1 * _e805) * 1.6))) * step(0.45, _e825));
float tile_1 = lisse(0.42, 0.4, max(w_2.x, w_2.y));
float grid = ((lisse(0.47, 0.49, max(w_2.x, w_2.y)) * exp((-(max(d, 0.0)) * 3.2))) * 0.25);
vec3 _e850 = c_5;
return ((_e850 * (1.0 - ((0.5 * _e8) * rim))) + ((((((mix(_e10, vec3(1.0, 0.15, 0.75), step(0.6, _e805)) * lit) * tile_1) * exp((-(_e802) * 3.4))) * 0.9) + (_e10 * grid)) * _e8));
}
default: {
float _e880 = polar(q_6);
float e_9 = ((l_4 - (_e9 * 0.98)) + (0.05 * sin((((_e880 * TAU) * 5.0) + (s_7 * 0.4)))));
float in_5 = (lisse(0.03, -0.05, e_9) * _e8);
if ((in_5 <= 0.0)) {
vec3 _e898 = c_5;
return (_e898 + (((_e10 * exp((-(max(e_9, 0.0)) * 14.0))) * 0.5) * _e8));
}
mat2x2 _e919 = rot(((-(s_7) * 0.35) - (2.2 * log((l_4 + 0.12)))));
vec2 w_3 = (((_e919 * q_6) / vec2(max(l_4, 0.02))) * (l_4 + 0.2));
float _e932 = fbm(((w_3 * 4.5) + vec2(n_2)));
float arm = pow((0.5 + (0.5 * cos(((2.0 * (atan(q_6.y, q_6.x) - (s_7 * 0.35))) - (5.5 * log((l_4 + 0.08))))))), 2.5);
mat2x2 _e957 = rot((-(s_7) * 0.12));
vec2 t_6 = ((_e957 * q_6) * 24.0);
vec2 _e962 = hash2_(floor(t_6));
float star = ((lisse(((0.1 * _e962.y) + (f_3 * 24.0)), 0.0, length(((fract(t_6) - vec2(0.5)) - ((_e962 - vec2(0.5)) * 0.7)))) * step(0.62, _e962.x)) * (0.5 + (0.5 * sin(((s_7 * 2.0) + (_e962.y * 30.0))))));
a_8 = ((vec3(0.008, 0.006, 0.025) + ((((mix(vec3(0.16, 0.3, 0.95), vec3(0.95, 0.28, 0.75), (_e932 * 1.3)) * arm) * _e932) * exp((-(l_4) * 1.1))) * 2.6)) + ((vec3(1.0, 0.86, 0.66) * exp((-(l_4) * 5.0))) * 0.6));
vec3 _e1036 = a_8;
a_8 = (_e1036 + (vec3(0.9, 0.95, 1.0) * star));
vec3 _e1043 = c_5;
vec3 _e1044 = a_8;
return (mix(_e1043, _e1044, in_5) + (((_e10 * exp((-(abs(e_9)) * 24.0))) * 0.55) * _e8));
}
}
}
float burnt(vec2 q_7, float n_3, float part) {
float _e5 = hash(vec2(n_3, 1.0));
float _e8 = hash(vec2(n_3, 2.0));
vec2 from = ((vec2(_e5, _e8) - vec2(0.5)) * vec2(0.5, 0.7));
float _e23 = fbm(((q_7 * 7.0) + vec2((n_3 * 3.7))));
return ((((_e23 * 0.42) + (length((q_7 - from)) * 1.05)) - (part * 1.12)) + 0.05);
}
float leave(int k_4, vec2 q_8, float d_1, float n_4) {
switch(k_4) {
case 1: {
float _e7 = love((q_8 / vec2(0.6)));
return clamp((0.52 - (_e7 * 1.3)), 0.0, 1.0);
}
case 2: {
float _e28 = noise(vec2((q_8.x * 24.0), ((q_8.y * 3.0) + n_4)));
return clamp(((0.46 - (q_8.y * 0.9)) + (0.3 * (_e28 - 0.4))), 0.0, 1.0);
}
case 3: {
float _e42 = hash(vec2(floor((q_8.x * 34.0)), n_4));
float _e47 = noise((q_8 * 30.0));
return clamp(((0.75 * _e42) + (0.25 * _e47)), 0.0, 1.0);
}
case 4: {
return clamp(((0.5 + (q_8.x * 1.5)) + (0.07 * sin((q_8.y * 26.0)))), 0.0, 1.0);
}
case 5: {
float _e76 = noise((q_8 * 26.0));
return clamp(((0.52 - (q_8.y * 1.0)) + (0.22 * (_e76 - 0.5))), 0.0, 1.0);
}
case 6: {
float _e94 = noise((q_8 * vec2(30.0, 5.0)));
return clamp(((0.5 - (q_8.y * 0.7)) + (0.5 * (_e94 - 0.5))), 0.0, 1.0);
}
case 7: {
float _e112 = fbm(((q_8 * 9.0) + vec2(n_4)));
return clamp(((1.05 - (length(q_8) * 1.9)) + (0.35 * (_e112 - 0.4))), 0.0, 1.0);
}
case 8: {
float _e128 = noise(((q_8 * 9.0) + vec2(n_4)));
return clamp(((-(d_1) / 0.3) + (0.45 * (_e128 - 0.3))), 0.0, 1.0);
}
case 9: {
float _e141 = noise(((q_8 * 10.0) + vec2(n_4)));
float _e146 = noise((q_8 * 31.0));
return clamp(((0.65 * _e141) + (0.35 * _e146)), 0.0, 1.0);
}
case 10: {
vec3 _e155 = cell((q_8 * 8.0));
return _e155.y;
}
case 11: {
float _e162 = hash((floor((q_8 * 26.0)) + vec2(n_4)));
return _e162;
}
default: {
float _e168 = polar(q_8);
return clamp(((1.02 - (length(q_8) * 1.75)) + (0.12 * sin((((_e168 * TAU) * 3.0) + (length(q_8) * 22.0))))), 0.0, 1.0);
}
}
}
vec3 print(vec2 q_9, float id_1, bool main_, float tall_3) {
vec3 pic = vec3(0.0);
float _e6 = box(q_9, HALF, 0.022);
if (main_) {
vec2 _e13 = heart();
vec3 _e15 = crop((q_9 / vec2(0.5529, 0.776)), 0.7125, _e13, 1.0, tall_3);
pic = _e15;
} else {
float _e18 = hash(vec2(id_1, 3.0));
vec3 _e28 = tile(floor((_e18 * 16.0)), ((q_9 / vec2(0.776)) + vec2(0.5)), tall_3);
pic = _e28;
}
float _e29 = px();
float fine = ((_e29 / max(tall_3, 0.05)) * 0.8);
vec3 _e35 = pic;
return mix(_e35, vec3(0.93, 0.92, 0.88), lisse((-0.0125 - fine), (-0.0125 + fine), _e6));
}
vec2 bend(int k_5, vec2 q_10, float s_8) {
if ((k_5 == 5)) {
float _e24 = alive(s_8);
return (q_10 + ((vec2(sin(((q_10.y * 11.0) + (s_8 * 1.5))), (0.6 * cos(((q_10.x * 13.0) - (s_8 * 1.2))))) * 0.01) * _e24));
}
if ((k_5 == 10)) {
vec3 _e31 = cell((q_10 * 8.0));
float _e38 = grown(s_8);
return (q_10 + (((_e31.yz - vec2(0.5)) * 0.02) * _e38));
}
if ((k_5 == 11)) {
float _e45 = slip(0.3, 1.8, s_8);
float n_11 = mix(110.0, 26.0, _e45);
return mix(q_10, ((floor((q_10 * n_11)) + vec2(0.5)) / vec2(n_11)), step(0.3, s_8));
}
if ((k_5 == 12)) {
float l_5 = length(q_10);
float _e64 = slip(3.6, 5.3, s_8);
mat2x2 _e70 = rot(((2.6 * _e64) * (0.6 - l_5)));
return (_e70 * q_10);
}
return q_10;
}
float drawn(float s_9, float n_5) {
float turn_1 = float((((int(s_9) + 3) * 3) % 5));
return ((floor((((n_5 + 5.0) - turn_1) / 5.0)) * 5.0) + s_9);
}
vec3 worn(int k_6, vec2 q_11, float d_2, float s_10, float n_6, vec3 pic_1, float f_4) {
float _e7 = alive(s_10);
float _e8 = grown(s_10);
vec3 _e9 = tone(k_6);
float rim_1 = (exp((d_2 * 26.0)) * _e7);
float _e14 = luma(pic_1);
float _e17 = slip(3.7, 5.3, s_10);
switch(k_6) {
case 1: {
float gloss = exp(-(pow(((((q_11.x + (q_11.y * 0.6)) + 0.9) - (fract((s_10 * 0.22)) * 2.2)) * 7.0), 2.0)));
return (((pic_1 * mix(vec3(1.0), vec3(1.08, 0.86, 0.94), _e7)) + ((_e9 * rim_1) * 0.6)) + (((vec3(1.0, 0.8, 0.88) * gloss) * 0.22) * _e7));
}
case 2: {
float x_4 = ((q_11.x * 13.0) + (0.12 * sin((q_11.y * 15.0))));
float i_12 = floor(x_4);
vec2 _e70 = hash2_(vec2(i_12, n_6));
float r_4 = ((0.17 + (0.2 * _e70.y)) / 13.0);
float w_4 = ((fract(x_4) - 0.5) / 13.0);
float end = (-0.4 + (_e8 * (0.09 + ((0.5 * _e70.x) * _e70.x))));
float y_3 = (q_11.y - end);
float thin_1 = (r_4 * (0.72 + (0.28 * lisse(-0.1, 0.0, y_3))));
float drip = ((y_3 > 0.0) ? (length(vec2(w_4, (y_3 * 0.85))) - r_4) : (abs(w_4) - thin_1));
float lip = ((q_11.y + 0.365) - (0.022 * cos(((w_4 * 13.0) * TAU))));
float e_10 = min(drip, lip);
vec3 sick = mix(pic_1, vec3((_e14 * 0.55), (_e14 * 0.95), (_e14 * 0.35)), (0.45 * _e7));
float in_6 = lisse(f_4, -(f_4), e_10);
float shine = (lisse(0.3, 0.0, abs(((w_4 / r_4) + 0.42))) * lisse(0.0, -0.012, e_10));
return (mix((sick * (1.0 - ((0.4 * exp((-(max(e_10, 0.0)) * 90.0))) * _e7))), ((vec3(0.07, 0.3, 0.02) + (_e9 * ((0.34 * lisse(-0.012, 0.0, e_10)) + 0.1))) + ((vec3(0.8, 1.0, 0.55) * shine) * 0.45)), (in_6 * _e7)) + ((_e9 * rim_1) * 0.35));
}
case 3: {
float _e195 = noise(((q_11 * 26.0) + vec2((s_10 * 5.0))));
float run = exp((-(abs(((d_2 + 0.012) + (0.014 * (_e195 - 0.5))))) * 190.0));
return ((((pic_1 * (1.0 - (0.3 * _e7))) + ((vec3(0.1, 0.2, 0.42) * _e14) * _e7)) + ((((_e9 * 0.9) + vec3(0.35)) * run) * _e7)) + ((_e9 * rim_1) * 0.5));
}
case 4: {
return ((pic_1 * mix(vec3(1.0), vec3(1.08, 1.0, 0.82), _e7)) + ((_e9 * rim_1) * 0.35));
}
case 5: {
float _e244 = slip(0.2, 2.8, s_10);
float top_1 = ((0.42 - (0.68 * _e244)) + (0.014 * sin(((q_11.x * 9.0) + (s_10 * 1.6)))));
float e_11 = (q_11.y - top_1);
if ((e_11 < -0.05)) {
return (pic_1 + ((_e9 * rim_1) * 0.12));
}
vec2 _e281 = fizz(vec2((q_11.x * 24.0), ((q_11.y * 24.0) + (s_10 * 3.2))), ((f_4 * 24.0) * 1.6), s_10);
vec2 _e298 = fizz(vec2(((q_11.x * 52.0) + 3.0), ((q_11.y * 52.0) + (s_10 * 8.0))), ((f_4 * 52.0) * 1.6), s_10);
float _e311 = noise(((q_11 * 60.0) + vec2(0.0, s_10)));
float foam_1 = ((lisse(-0.05, -0.02, e_11) * lisse(0.045, 0.012, e_11)) * (0.75 + (0.35 * _e311)));
vec3 wine = (((pic_1 * vec3(1.05, 0.72, 0.28)) + vec3(0.26, 0.12, 0.01)) + (((_e281.y * 0.42) + (_e298.y * 0.3)) * vec3(1.0, 0.88, 0.6)));
return (mix(mix(pic_1, wine, lisse(0.0, (f_4 * 2.0), e_11)), vec3(1.0, 0.95, 0.84), clamp(foam_1, 0.0, 1.0)) + ((_e9 * rim_1) * 0.15));
}
case 6: {
float _e369 = noise(vec2((((q_11.x * 9.0) + (q_11.y * 2.0)) + (s_10 * 0.25)), 2.0));
float shaft = pow(_e369, 3.0);
return (((pic_1 * (1.0 + (0.25 * _e7))) + (_e9 * (((0.1 * _e7) + ((shaft * 0.55) * _e7)) + (rim_1 * 0.5)))) + ((vec3(1.0, 0.94, 0.78) * _e17) * 0.85));
}
case 7: {
vec3 _e400 = cell(((q_11 * 9.0) + vec2(n_6)));
float _e403 = slip(0.6, 4.4, s_10);
float hot_1 = lisse(0.35, 1.0, (((_e403 * 1.05) + (d_2 * 2.6)) + (0.2 * _e400.y)));
return ((((pic_1 * mix(vec3(1.0), vec3(0.86, 0.5, 0.42), (_e7 * 0.8))) * (1.0 - (0.7 * hot_1))) + (((((vec3(1.0, 0.28, 0.04) * lisse(0.1, 0.0, _e400.x)) * 1.5) + ((vec3(1.0, 0.8, 0.3) * lisse(0.03, 0.0, _e400.x)) * 0.7)) * hot_1) * _e7)) + ((_e9 * rim_1) * 0.5));
}
case 8: {
float _e470 = fbm(((q_11 * 5.0) + vec2((s_10 * 0.16), (-(s_10) * 0.1))));
float veil = lisse(0.25, 0.75, (_e470 + (0.35 * exp((d_2 * 9.0)))));
return ((mix(pic_1, (vec3(_e14) * vec3(0.62, 0.5, 0.92)), (0.62 * _e7)) * (1.0 - ((0.62 * veil) * _e7))) + ((_e9 * rim_1) * 0.22));
}
case 9: {
return ((pic_1 * mix(vec3(1.0), vec3(0.88, 1.04, 0.84), _e7)) * (1.0 - (0.35 * rim_1)));
}
case 10: {
vec3 _e514 = cell((q_11 * 8.0));
float _e522 = fbm((q_11 * 13.0));
float frost = (lisse(0.02, 0.16, (((_e8 * 0.11) + (d_2 * 0.9)) + (0.13 * (_e522 - 0.35)))) * _e7);
float _e539 = slip(0.4, 1.6, s_10);
float line_1 = ((lisse(0.035, 0.0, _e514.x) * _e7) * _e539);
float _e559 = fbm((q_11 * 40.0));
return ((mix(mix(pic_1, ((vec3(_e14) * vec3(0.8, 0.98, 1.12)) + vec3(0.05)), (0.38 * _e7)), (vec3(0.8, 0.93, 1.0) * (0.7 + (0.3 * _e559))), (frost * 0.8)) * (0.9 + ((0.22 * _e514.z) * _e7))) + ((vec3(0.8, 0.95, 1.0) * line_1) * 0.38));
}
case 11: {
vec2 w_5 = abs((fract((q_11 * 26.0)) - vec2(0.5)));
float scan = lisse(0.03, 0.0, abs(((q_11.y + 0.45) - (fract((s_10 * 0.32)) * 0.95))));
float _e613 = slip(0.8, 1.8, s_10);
return ((pic_1 * (1.0 - (((0.3 * lisse(0.42, 0.49, max(w_5.x, w_5.y))) * _e613) * _e7))) + ((_e9 * ((scan * 0.7) + (rim_1 * 0.45))) * _e7));
}
default: {
return (mix(pic_1, ((pic_1 * vec3(0.8, 0.78, 1.15)) + vec3(0.03)), _e7) + ((_e9 * rim_1) * 0.65));
}
}
}
vec3 back(vec2 q_12) {
float _e3 = box(q_12, HALF, 0.022);
vec2 g_1 = abs((fract((vec2((q_12.x + q_12.y), (q_12.x - q_12.y)) * 13.0)) - vec2(0.5)));
float net = lisse(0.1, 0.04, min(g_1.x, g_1.y));
vec4 _e26 = _group_0_binding_0_fs.back;
vec3 _e31 = tint(0.2);
vec3 _e36 = tint(0.8);
return mix(mix(((_e26.xyz * 0.4) + (_e31 * 0.3)), (_e36 * 0.85), net), vec3(0.93, 0.92, 0.88), lisse(-0.026, -0.022, _e3));
}
Pose between(Pose a_9, Pose b_2, float k_7) {
vec3 r_5 = normalize(mix(a_9.r, b_2.r, k_7));
vec3 t0_ = mix(a_9.t, b_2.t, k_7);
return Pose(mix(a_9.c, b_2.c, k_7), r_5, normalize((t0_ - (r_5 * dot(t0_, r_5)))));
}
vec2 plane(Eye e, float h_2) {
return (e.m * ((e.ro + (e.rd * ((h_2 - e.ro.y) / e.rd.y))).xz * vec2(1.0, -1.0)));
}
vec3 flames(Eye e_1, float s_11, float n_7, vec3 c0_1, bool hell) {
vec3 c_6 = vec3(0.0);
int i_3 = 1;
float edge = 0.0;
c_6 = c0_1;
float _e6 = alive(s_11);
float _e7 = burning(s_11);
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e127 = i_3;
i_3 = (_e127 + 1);
}
loop_init_5 = false;
int _e10 = i_3;
if ((_e10 < 5)) {
} else {
break;
}
{
int _e13 = i_3;
vec2 _e17 = plane(e_1, (float(_e13) * 0.05));
float _e22 = box(_e17, vec2(0.285, 0.4), 0.02);
if ((_e22 > 0.22)) {
continue;
}
edge = 0.0;
if (hell) {
edge = (exp((-(abs((_e22 - 0.02))) * 17.0)) * 1.15);
} else {
float _e36 = burnt(_e17, n_7, _e7);
edge = (exp((-(abs((_e36 - 0.02))) * 15.0)) * lisse(0.05, -0.09, _e22));
}
float _e48 = edge;
if ((_e48 < 0.02)) {
continue;
}
float _e59 = _group_0_binding_0_fs.time;
int _e64 = i_3;
float _e70 = noise((vec2((_e17.x * 15.0), ((_e17.y * 11.0) + (_e59 * 5.5))) + vec2((float(_e64) * 5.0))));
float _e81 = _group_0_binding_0_fs.time;
float _e86 = noise(vec2((_e17.x * 34.0), ((_e17.y * 26.0) + (_e81 * 9.0))));
float lick = ((_e70 * 0.72) + (_e86 * 0.28));
vec3 _e90 = c_6;
int _e99 = i_3;
float _e104 = edge;
vec3 _e111 = c_6;
float _e112 = luma(_e111);
c_6 = (_e90 + (((((mix(vec3(1.0, 0.66, 0.18), vec3(0.9, 0.14, 0.02), (float(_e99) / 4.0)) * _e104) * lisse(0.34, 0.82, lick)) * _e6) * (1.0 - clamp(((_e112 * 0.9) - 0.25), 0.0, 0.9))) * 0.8));
}
}
vec3 _e129 = c_6;
return _e129;
}
float quaver(vec2 p_6, bool two) {
float d_3 = 0.0;
mat2x2 _e3 = rot(0.45);
d_3 = ((length(((_e3 * (p_6 - vec2(-0.02, 0.0))) * vec2(1.0, 1.45))) - 0.2) * 0.75);
float _e19 = d_3;
float _e28 = box((p_6 - vec2(0.155, -0.4)), vec2(0.026, 0.4), 0.01);
d_3 = min(_e19, _e28);
if (two) {
vec2 e_12 = (p_6 - vec2(0.56, -0.08));
float _e34 = d_3;
mat2x2 _e36 = rot(0.45);
d_3 = min(_e34, ((length(((_e36 * (e_12 - vec2(-0.02, 0.0))) * vec2(1.0, 1.45))) - 0.2) * 0.75));
float _e52 = d_3;
float _e61 = box((e_12 - vec2(0.155, -0.38)), vec2(0.026, 0.38), 0.01);
d_3 = min(_e52, _e61);
float y_4 = ((p_6.y + 0.74) + ((p_6.x - 0.155) * 0.14));
float _e72 = d_3;
return min(_e72, max((abs(y_4) - 0.065), (abs((p_6.x - 0.435)) - 0.306)));
}
vec2 g_2 = (p_6 - vec2(0.17, -0.52));
float bow = ((abs((length((g_2 - vec2(-0.02, 0.0))) - 0.27)) - 0.035) - (0.05 * clamp((-(g_2.y) * 3.0), 0.0, 1.0)));
float _e108 = d_3;
return min(_e108, max(bow, max(-(g_2.x), (g_2.y - 0.12))));
}
vec3 above(int k_8, Eye e_2, float s_12, float n_8, vec3 c0_2) {
vec3 c_7 = vec3(0.0);
bool local_5 = false;
int j = 0;
int j_1 = 0;
bool local_6 = false;
float t_3 = 0.0;
int j_2 = 0;
bool local_7 = false;
bool local_8 = false;
bool local_9 = false;
bool local_10 = false;
bool local_11 = false;
bool local_12 = false;
int i_4 = 0;
bool local_13 = false;
bool local_14 = false;
bool local_15 = false;
c_7 = c0_2;
float _e6 = alive(s_12);
if ((_e6 <= 0.0)) {
vec3 _e9 = c_7;
return _e9;
}
vec2 _e11 = plane(e_2, 0.02);
float l_6 = length(_e11);
if ((l_6 > 1.45)) {
vec3 _e15 = c_7;
return _e15;
}
vec3 _e16 = tone(k_8);
float _e17 = grown(s_12);
float f_8 = e_2.f;
if (!((k_8 == 0))) {
local_5 = (k_8 == 7);
} else {
local_5 = true;
}
bool _e27 = local_5;
if (_e27) {
vec3 _e28 = c_7;
vec3 _e31 = flames(e_2, s_12, n_8, _e28, (k_8 == 7));
c_7 = _e31;
}
if ((k_8 == 3)) {
bool loop_init_6 = true;
while(true) {
if (!loop_init_6) {
int _e168 = j;
j = (_e168 + 1);
}
loop_init_6 = false;
int _e36 = j;
if ((_e36 < 2)) {
} else {
break;
}
{
int _e39 = j;
float m_5 = (7.0 + (4.0 * float(_e39)));
float _e45 = polar(_e11);
int _e47 = j;
float a_12 = ((_e45 * m_5) + (float(_e47) * 0.37));
float i_13 = floor(a_12);
int _e53 = j;
vec2 _e59 = hash2_(vec2(i_13, (n_8 + (float(_e53) * 9.0))));
float t_7 = ((s_12 * (1.5 + (0.9 * _e59.x))) + (_e59.y * 5.0));
float turn_2 = floor(t_7);
vec2 _e76 = hash2_(vec2(((i_13 * 3.0) + turn_2), (turn_2 + n_8)));
if ((_e76.x < 0.35)) {
continue;
}
float end_1 = (0.55 + (0.55 * _e76.y));
float _e90 = zigzag((l_6 * 13.0), (i_13 + (turn_2 * 7.0)));
float _e98 = zigzag((l_6 * 41.0), ((i_13 * 2.0) + turn_2));
float sway = ((_e90 * 0.55) + (_e98 * 0.2));
float off = (((abs(((fract(a_12) - 0.5) + (sway * clamp(((l_6 - 0.25) * 3.0), 0.0, 1.0)))) * l_6) * TAU) / m_5);
float _e132 = box(_e11, vec2(0.285, 0.4), 0.02);
float live_2 = ((exp((-(fract(t_7)) * 3.2)) * lisse(end_1, (end_1 - 0.25), l_6)) * lisse(-0.04, 0.01, _e132));
vec3 _e137 = c_7;
c_7 = (_e137 + (((((vec3(0.85, 0.94, 1.0) * lisse((0.004 + f_8), 0.0, off)) * 1.4) + (_e16 * ((exp((-(off) * 75.0)) * 0.6) + (exp((-(off) * 18.0)) * 0.12)))) * live_2) * _e6));
}
}
}
if ((k_8 == 6)) {
vec2 _e173 = plane(e_2, 0.1);
vec2 w_6 = (_e173 - vec2(0.0, -0.52));
float r_6 = abs((length((w_6 * vec2(1.0, 2.7))) - 0.21));
vec3 _e186 = c_7;
c_7 = (_e186 + ((vec3(1.0, 0.9, 0.6) * ((lisse(0.022, 0.006, r_6) * 0.95) + (exp((-(r_6) * 22.0)) * 0.45))) * _e6));
}
if ((k_8 == 8)) {
float _e209 = polar(_e11);
float a_13 = (_e209 * 9.0);
float i_14 = floor(a_13);
vec2 _e215 = hash2_(vec2(i_14, (n_8 + 3.0)));
float reach = (_e17 * (0.55 + (0.35 * _e215.x)));
float sway_1 = ((0.3 * sin((((l_6 * (7.0 + (4.0 * _e215.y))) - (s_12 * (0.9 + (0.5 * _e215.x)))) + (_e215.y * 9.0)))) * clamp(((l_6 - 0.2) * 2.2), 0.0, 1.0));
float w_7 = (0.075 * (1.0 - (l_6 / max(reach, 0.01))));
float off_1 = (((abs(((fract(a_13) - 0.5) + sway_1)) * l_6) * TAU) / 9.0);
float _e270 = box(_e11, vec2(0.285, 0.4), 0.02);
float _e271 = polar(_e11);
float out_ = lisse(-0.075, -0.045, (_e270 + (0.03 * sin((_e271 * 57.0)))));
float arm_1 = ((lisse(f_8, -(f_8), (off_1 - w_7)) * step(l_6, reach)) * out_);
float coil = lisse(0.35, 0.1, abs(((off_1 / max(w_7, 0.001)) - 0.55)));
vec3 _e296 = c_7;
c_7 = mix(_e296, (vec3(0.012, 0.006, 0.024) + (((_e16 * 0.16) * coil) * coil)), (arm_1 * _e6));
vec3 _e308 = c_7;
c_7 = (_e308 + (((((_e16 * exp((-(abs((off_1 - w_7))) * 130.0))) * step(l_6, reach)) * out_) * 0.42) * _e6));
bool loop_init_7 = true;
while(true) {
if (!loop_init_7) {
int _e498 = j_1;
j_1 = (_e498 + 1);
}
loop_init_7 = false;
int _e325 = j_1;
if ((_e325 < 7)) {
} else {
break;
}
{
int _e328 = j_1;
vec2 _e333 = hash2_(vec2((float(_e328) + 60.0), n_8));
int _e334 = j_1;
float ang = (((float(_e334) + (0.6 * _e333.x)) / 7.0) * TAU);
vec2 o_4 = (_e11 - vec2((cos(ang) * (0.62 + (0.22 * _e333.y))), (sin(ang) * (0.56 + (0.1 * _e333.y)))));
float r_7 = (0.03 + (0.022 * _e333.y));
if (!((abs(o_4.x) > (r_7 * 3.0)))) {
local_6 = (abs(o_4.y) > (r_7 * 2.0));
} else {
local_6 = true;
}
bool _e379 = local_6;
if (_e379) {
continue;
}
float _e390 = slip((0.8 + (_e333.x * 1.4)), (1.1 + (_e333.x * 1.4)), s_12);
float blink = (_e390 * lisse(0.02, 0.09, abs((fract(((s_12 * 0.27) + _e333.y)) - 0.5))));
t_3 = -1.0;
bool loop_init_8 = true;
while(true) {
if (!loop_init_8) {
float _e494 = t_3;
t_3 = (_e494 + 2.0);
}
loop_init_8 = false;
float _e405 = t_3;
if ((_e405 < 2.0)) {
} else {
break;
}
{
float _e408 = t_3;
mat2x2 _e412 = rot((-(_e408) * 0.42));
float _e413 = t_3;
vec2 v_4 = ((_e412 * (o_4 - vec2(((_e413 * r_7) * 1.12), 0.0))) / vec2(r_7));
float lid = (abs(v_4.y) - ((0.46 * blink) * (1.0 - ((v_4.x * v_4.x) * 1.35))));
float slit = ((abs(v_4.x) + ((0.35 * v_4.y) * v_4.y)) - 0.12);
vec3 iris = mix(vec3(1.0, 0.92, 0.62), vec3(0.8, 0.18, 1.0), lisse(0.1, 0.75, length(v_4)));
vec3 _e459 = c_7;
c_7 = mix(_e459, ((iris * 1.1) * lisse((-(f_8) / r_7), ((f_8 / r_7) + 0.03), slit)), ((lisse((f_8 / r_7), (-(f_8) / r_7), lid) * blink) * _e6));
vec3 _e476 = c_7;
c_7 = (_e476 + (((((_e16 * exp((-(max(lid, 0.0)) * 3.6))) * lisse(2.2, 1.0, length(v_4))) * 0.4) * blink) * _e6));
}
}
}
}
}
if ((k_8 == 9)) {
bool loop_init_9 = true;
while(true) {
if (!loop_init_9) {
int _e875 = j_2;
j_2 = (_e875 + 1);
}
loop_init_9 = false;
int _e504 = j_2;
if ((_e504 < 9)) {
} else {
break;
}
{
int _e507 = j_2;
vec2 _e512 = hash2_(vec2((float(_e507) + 20.0), n_8));
int _e513 = j_2;
float a0_ = (((float(_e513) + (0.7 * _e512.x)) / 9.0) * TAU);
vec2 from_1 = vec2((cos(a0_) * 0.25), (sin(a0_) * 0.36));
mat2x2 _e537 = rot((-(a0_) - ((_e512.y - 0.5) * 1.1)));
vec2 v_5 = (_e537 * (_e11 - from_1));
float _e555 = slip((0.15 + (_e512.x * 0.6)), (2.3 + (_e512.x * 0.6)), s_12);
float long_ = ((0.34 + (0.3 * _e512.y)) * _e555);
if (!((v_5.x < -0.08))) {
local_7 = (v_5.x > (long_ + 0.09));
} else {
local_7 = true;
}
bool _e568 = local_7;
if (!(_e568)) {
local_8 = (abs(v_5.y) > 0.22);
} else {
local_8 = true;
}
bool _e577 = local_8;
if (_e577) {
continue;
}
float bow_1 = (((0.075 * sin(((v_5.x * 9.0) + (_e512.x * 6.0)))) * lisse(0.0, 0.25, v_5.x)) + ((((_e512.x - 0.5) * v_5.x) * v_5.x) * 0.9));
float y_5 = (v_5.y - bow_1);
float w_8 = (0.0085 * (1.0 - ((0.75 * v_5.x) / max(long_, 0.01))));
float i_15 = floor(((v_5.x / 0.062) + 0.5));
float side = (((int(i_15) % 2) == 0) ? 1.0 : -1.0);
float _e633 = slip(0.0, 0.1, (long_ - (i_15 * 0.062)));
float open = (_e633 * step(-0.5, i_15));
mat2x2 _e640 = rot((-(side) * 0.85));
vec2 o_5 = (_e640 * vec2((v_5.x - (i_15 * 0.062)), y_5));
int _e648 = j_2;
float _e652 = hash(vec2(i_15, (float(_e648) + n_8)));
float size_2 = ((0.06 * open) * (0.7 + (0.5 * _e652)));
float lx = (o_5.x / max(size_2, 0.001));
float leaf = (abs(o_5.y) - (((size_2 * 0.36) * sin((3.14159 * clamp(lx, 0.0, 1.0)))) * (1.0 - (0.35 * lx))));
float on_leaf = (((lisse(f_8, -(f_8), leaf) * step(0.0, lx)) * step(lx, 1.0)) * step(0.01, open));
if (!((lx < 0.0))) {
local_9 = (lx > 1.0);
} else {
local_9 = true;
}
bool _e700 = local_9;
float shadow = ((exp((-(max(min((abs(y_5) - w_8), (_e700 ? 9.0 : leaf)), 0.0)) * 55.0)) * step(0.0, v_5.x)) * step(v_5.x, long_));
vec3 _e717 = c_7;
c_7 = (_e717 * (1.0 - ((0.38 * shadow) * _e6)));
vec3 _e724 = c_7;
c_7 = mix(_e724, (vec3(0.13, 0.26, 0.06) * (1.25 - ((abs(y_5) / max(w_8, 0.001)) * 0.7))), (((lisse(f_8, -(f_8), (abs(y_5) - w_8)) * step(0.0, v_5.x)) * step(v_5.x, long_)) * _e6));
vec3 _e751 = c_7;
c_7 = mix(_e751, (mix(vec3(0.08, 0.34, 0.07), vec3(0.44, 0.78, 0.2), ((0.3 + (0.5 * lx)) + (0.25 * sign(o_5.y)))) * (0.75 + (0.45 * lisse(0.0, 0.004, abs(o_5.y))))), (on_leaf * _e6));
vec2 b_4 = (v_5 - vec2(long_, (((0.075 * sin(((long_ * 9.0) + (_e512.x * 6.0)))) * lisse(0.0, 0.25, long_)) + ((((_e512.x - 0.5) * long_) * long_) * 0.9))));
float _e811 = slip((1.9 + _e512.x), (2.8 + _e512.x), s_12);
float r_8 = (0.052 * _e811);
float bl = length(b_4);
if ((r_8 > 0.002)) {
local_10 = (bl < (r_8 * 1.2));
} else {
local_10 = false;
}
bool _e823 = local_10;
if (_e823) {
float petal = (r_8 * (0.62 + (0.38 * abs(cos(((atan(b_4.y, b_4.x) * 2.5) + (_e512.y * 5.0)))))));
vec3 hue = mix(vec3(1.0, 0.45, 0.7), vec3(1.0, 0.86, 0.35), step(0.5, _e512.y));
vec3 _e852 = c_7;
c_7 = mix(_e852, mix((hue * (0.55 + ((0.6 * bl) / r_8))), vec3(1.0, 0.8, 0.18), lisse((r_8 * 0.3), (r_8 * 0.24), bl)), (lisse(f_8, -(f_8), (bl - petal)) * _e6));
}
}
}
}
if (!((k_8 == 0))) {
local_11 = (k_8 == 7);
} else {
local_11 = true;
}
bool _e885 = local_11;
if (!(_e885)) {
local_12 = (k_8 == 12);
} else {
local_12 = true;
}
bool _e892 = local_12;
int many = (_e892 ? 22 : 16);
bool loop_init_10 = true;
while(true) {
if (!loop_init_10) {
int _e1431 = i_4;
i_4 = (_e1431 + 1);
}
loop_init_10 = false;
int _e898 = i_4;
if ((_e898 < many)) {
} else {
break;
}
{
if (!((k_8 == 8))) {
local_13 = (k_8 == 9);
} else {
local_13 = true;
}
bool _e908 = local_13;
if (_e908) {
break;
}
int _e909 = i_4;
vec2 _e912 = hash2_(vec2(float(_e909), n_8));
int _e913 = i_4;
vec2 _e918 = hash2_(vec2((float(_e913) + 40.0), n_8));
float span_2 = (1.5 + (0.9 * _e918.y));
int _e926 = i_4;
float t_8 = (((s_12 - 0.25) - ((float(_e926) * 3.6) / float(many))) / span_2);
if (!((t_8 < 0.0))) {
local_14 = (t_8 > 1.0);
} else {
local_14 = true;
}
bool _e942 = local_14;
if (_e942) {
continue;
}
float ang_1 = (_e912.x * TAU);
vec2 way = vec2(cos(ang_1), sin(ang_1));
vec2 start = ((way * vec2(0.24, 0.34)) * (0.5 + (0.5 * _e912.y)));
vec2 o0_ = ((start + ((way * t_8) * (0.18 + (0.42 * _e918.x)))) + vec2((0.035 * sin(((t_8 * 5.0) + (_e918.y * 9.0)))), (-0.1 * t_8)));
vec2 _e988 = plane(e_2, (0.04 + (t_8 * (0.12 + (0.28 * _e918.y)))));
vec2 w_9 = (_e988 - o0_);
float show = ((lisse(0.0, 0.1, t_8) * (1.0 - lisse(0.62, 1.0, t_8))) * _e6);
float r_9 = (0.045 + (0.035 * _e918.x));
float far_2 = length(w_9);
if ((far_2 > (r_9 * 2.2))) {
continue;
}
mat2x2 _e1018 = rot((-0.35 * sin(((t_8 * 4.0) + (_e918.x * 9.0)))));
vec2 v_6 = ((_e1018 * w_9) / vec2(r_9));
float ff = (f_8 / r_9);
switch(k_8) {
case 1: {
float _e1025 = love((v_6 * 0.62));
float lit_1 = ((0.62 + (0.42 * lisse(0.5, -0.6, v_6.y))) + (0.9 * lisse(0.17, 0.0, length((v_6 - vec2(-0.42, -0.42))))));
vec3 _e1045 = c_7;
c_7 = (_e1045 + (((_e16 * exp((-(max(_e1025, 0.0)) * 6.0))) * 0.22) * show));
vec3 _e1057 = c_7;
c_7 = mix(_e1057, (mix(vec3(0.8, 0.03, 0.22), vec3(1.0, 0.36, 0.55), _e918.y) * lit_1), (lisse(ff, -(ff), _e1025) * show));
break;
}
case 4: {
float _e1088 = quaver(((v_6 * 0.62) - vec2((-0.1 - (0.18 * step(0.5, _e918.x))), 0.32)), (_e918.x > 0.5));
vec3 _e1089 = c_7;
c_7 = (_e1089 + (((_e16 * exp((-(max(_e1088, 0.0)) * 7.0))) * 0.26) * show));
vec3 _e1101 = c_7;
c_7 = mix(_e1101, mix(vec3(1.0, 0.82, 0.42), vec3(1.0, 0.96, 0.85), _e918.y), (lisse(ff, -(ff), _e1088) * show));
break;
}
case 5: {
float m_6 = (length(v_6) - 0.8);
float in_7 = lisse(ff, -(ff), m_6);
vec3 _e1121 = c_7;
vec3 _e1122 = c_7;
c_7 = mix(_e1121, (((_e1122 * 1.12) + (vec3(1.0, 0.82, 0.48) * (0.1 + (0.75 * lisse(-0.35, 0.0, m_6))))) + vec3((lisse(0.24, 0.1, length((v_6 - vec2(-0.3, -0.34)))) * 0.9))), (in_7 * show));
break;
}
case 6: {
float x_5 = clamp((v_6.x * 0.75), -1.0, 1.0);
float m_7 = (abs((v_6.y - ((0.22 * x_5) * x_5))) - ((0.24 * sqrt(max((1.0 - (x_5 * x_5)), 0.0))) * (0.55 + (0.45 * lisse(-1.0, 0.2, x_5)))));
float barb = (0.94 + (0.06 * sin(((v_6.x + (abs(v_6.y) * 1.4)) * 34.0))));
vec3 _e1194 = c_7;
c_7 = mix(_e1194, ((vec3(1.0, 0.97, 0.88) * barb) * (1.0 - (0.25 * lisse(0.05, 0.0, abs((v_6.y - ((0.22 * x_5) * x_5))))))), ((lisse(ff, -(ff), m_7) * step(abs(v_6.x), 1.33)) * show));
break;
}
case 2: {
float m_8 = (length((v_6 * (1.25 + (0.5 * _e918.x)))) - 0.7);
vec3 _e1232 = c_7;
c_7 = mix(_e1232, ((vec3(0.14, 0.44, 0.04) + ((_e16 * 0.75) * lisse(-0.3, 0.0, m_8))) + vec3((lisse(0.24, 0.08, length((v_6 - vec2(-0.22, -0.26)))) * 0.7))), ((lisse(ff, -(ff), m_8) * show) * 0.92));
break;
}
case 10: {
float _e1262 = polar(v_6);
float a_14 = (_e1262 * 6.0);
float arm_2 = (((abs((fract(a_14) - 0.5)) * TAU) / 6.0) * length(v_6));
float along = length(v_6);
float twig = abs((fract(((along * 3.2) - (arm_2 * 2.6))) - 0.5));
float m_9 = min((arm_2 - 0.045), max(((twig * 0.3) - 0.035), (arm_2 - (0.32 * (1.0 - along)))));
vec3 _e1298 = c_7;
c_7 = (_e1298 + ((((vec3(0.85, 0.96, 1.0) * lisse((ff + 0.02), -0.02, m_9)) * lisse(1.0, 0.92, along)) * show) * 0.95));
break;
}
case 11: {
float m_10 = (max(abs(w_9.x), abs(w_9.y)) - (r_9 * 0.55));
float top_2 = ((step(w_9.y, (-(r_9) * 0.12)) * 0.35) + 0.65);
vec3 _e1333 = c_7;
c_7 = mix(_e1333, ((mix(vec3(0.1, 0.95, 0.85), vec3(1.0, 0.18, 0.72), step(0.5, _e918.y)) * top_2) + vec3((0.25 * lisse((r_9 * 0.1), 0.0, abs((m_10 + (r_9 * 0.07))))))), (lisse(f_8, -(f_8), m_10) * show));
break;
}
case 12: {
float star_1 = (0.035 / (((abs((v_6.x * v_6.y)) * 14.0) + (dot(v_6, v_6) * 0.5)) + 0.035));
vec3 _e1377 = c_7;
c_7 = (_e1377 + (((((mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.75, 0.95), _e918.x) * star_1) * star_1) * lisse(1.6, 0.3, length(v_6))) * show) * 1.5));
break;
}
default: {
if (!((k_8 == 0))) {
local_15 = (k_8 == 7);
} else {
local_15 = true;
}
bool _e1411 = local_15;
vec3 b_5 = (_e1411 ? vec3(1.0, 0.6, 0.18) : _e16);
vec3 _e1413 = c_7;
c_7 = (_e1413 + ((b_5 * ((exp((-(far_2) * 330.0)) * 1.8) + (exp((-(far_2) * 70.0)) * 0.16))) * show));
break;
}
}
}
}
vec3 _e1433 = c_7;
return _e1433;
}
vec3 effect(View v_1) {
bool local_16 = false;
vec3 ro_1 = vec3(0.0);
bool local_17 = false;
float shade = 1.0;
float dim = 1.0;
float top = -1.0;
vec2 tq = vec2(0.0);
float td = 9.0;
float low = -1.0;
vec2 lq = vec2(0.0);
int i_5 = 4;
bool local_18 = false;
bool local_19 = false;
bool local_20 = false;
bool local_21 = false;
bool local_22 = false;
vec3 c_8 = vec3(0.0);
bool local_23 = false;
float left = 1.0;
float glow = 0.0;
vec3 pic_2 = vec3(0.0);
bool local_24 = false;
bool local_25 = false;
bool local_26 = false;
bool local_27 = false;
Pose m_1 = Pose(vec3(0.0), vec3(0.0), vec3(0.0));
Pose m_2 = Pose(vec3(0.0), vec3(0.0), vec3(0.0));
bool local_28 = false;
bool local_29 = false;
vec2 _e2 = centre(v_1.uv);
float n_12 = _group_0_binding_0_fs.eye.x;
float _e7 = since();
float _e8 = until();
float _e12 = _group_0_binding_0_fs.eye.w;
if ((_e12 < 0.5)) {
local_16 = (_e7 < 0.4);
} else {
local_16 = false;
}
bool _e20 = local_16;
float left_1 = (_e20 ? 9.0 : _e8);
bool fly = (left_1 < 1.3);
float _e27 = slip(1.3, 0.8, left_1);
float fall = pow(clamp((1.0 - (left_1 / 0.74)), 0.0, 1.0), 1.7);
float _e40 = _group_0_binding_0_fs.eye.w;
bool landed = (_e40 > 0.5);
float _e46 = _group_0_binding_0_fs.eye.w;
bool main_1 = ((int(_e46) % 2) == 1);
float _e54 = slip(4.8, 5.8, _e7);
float look = ((left_1 < 0.74) ? fall : (landed ? (1.0 - _e54) : 0.0));
float _e64 = _group_0_binding_0_fs.time;
float _e72 = _group_0_binding_0_fs.time;
vec3 hand0_ = vec3((0.1 * sin((_e64 * 0.21))), (1.12 + (0.03 * sin((_e72 * 0.34)))), -1.95);
float hit = (landed ? exp((-(_e7) * 8.0)) : 0.0);
ro_1 = mix(hand0_, vec3(0.0, (1.36 - ((0.016 * min(_e7, 6.0)) * look)), -0.3), look);
vec3 fw0_ = normalize((vec3(0.0, 0.17, 0.1) - hand0_));
vec3 aim = mix(mix(vec3(0.0, 0.17, 0.1), vec3(0.0, 0.0, 0.015), look), mix((hand0_ + (fw0_ * 0.66)), vec3(0.0), fall), ((left_1 < 0.74) ? sin((3.14159 * look)) : 0.0));
vec3 _e129 = ro_1;
vec3 fw = normalize((aim - _e129));
vec3 ri = normalize(cross(vec3(0.0, 1.0, 0.0), fw));
vec3 up = cross(fw, ri);
vec3 rd_1 = normalize((((fw * 1.25) + (ri * _e2.x)) - (up * _e2.y)));
vec3 ri0_ = normalize(cross(vec3(0.0, 1.0, 0.0), fw0_));
vec3 up0_ = cross(fw0_, ri0_);
vec3 hc = ((hand0_ + (fw0_ * 1.02)) - (up0_ * (0.33 + (1.1 * look))));
float _e167 = _group_0_binding_0_fs.side.w;
int kind_1 = int((_e167 + 0.5));
if (landed) {
local_17 = (_e7 < 6.5);
} else {
local_17 = false;
}
bool show_1 = local_17;
float _e179 = slot((n_12 + 1.0));
float _e180 = slot(n_12);
Pose hp = Pose(hc, ri0_, up0_);
vec2 pivot = vec2(0.0, 0.95);
float _e187 = slip(5.85, 6.6, _e7);
float pick = (landed ? _e187 : 1.0);
vec3 _e191 = ro_1;
Hit _e192 = meet(_e191, rd_1, hp);
vec2 _e206 = tq;
lq = _e206;
float _e208 = px();
float fine_1 = ((_e208 * _e192.s) / 1.25);
if ((look < 0.98)) {
bool loop_init_11 = true;
while(true) {
if (!loop_init_11) {
int _e289 = i_5;
i_5 = (_e289 - 1);
}
loop_init_11 = false;
int _e216 = i_5;
if ((_e216 >= 0)) {
} else {
break;
}
{
int _e219 = i_5;
float k_13 = float(_e219);
if ((k_13 == _e179)) {
local_18 = fly;
} else {
local_18 = false;
}
bool _e225 = local_18;
if (!(_e225)) {
if ((k_13 == _e180)) {
local_20 = (pick < 1.0);
} else {
local_20 = false;
}
bool _e235 = local_20;
local_19 = _e235;
} else {
local_19 = true;
}
bool _e237 = local_19;
if (_e237) {
continue;
}
mat2x2 _e242 = rot((-((k_13 - 2.0)) * 0.22));
vec2 o_6 = ((_e242 * (_e192.q - pivot)) + pivot);
float _e251 = box(o_6, vec2(0.228, 0.32000002), 0.018);
bool on = (_e251 < (0.75 * fine_1));
if (on) {
float _e257 = top;
local_21 = (_e257 >= 0.0);
} else {
local_21 = false;
}
bool _e261 = local_21;
if (_e261) {
low = k_13;
lq = o_6;
break;
}
if (on) {
top = k_13;
tq = o_6;
td = _e251;
float _e262 = dim;
shade = _e262;
dim = 1.0;
if ((_e251 < (-0.5 * fine_1))) {
break;
}
}
float _e267 = dim;
float _e276 = box((o_6 - vec2(0.0, 0.01)), vec2(0.228, 0.32000002), 0.018);
dim = (_e267 * (1.0 - (0.45 * exp((-(max(_e276, 0.0)) * 26.0)))));
}
}
}
float _e291 = td;
float edge_1 = clamp((0.5 - (_e291 / fine_1)), 0.0, 1.0);
float _e298 = top;
if (!((_e298 < 0.0))) {
local_22 = (edge_1 < 1.0);
} else {
local_22 = true;
}
bool bare = local_22;
float _e310 = hash(vec2(n_12, 9.0));
float spin = (0.16 * (_e310 - 0.5));
mat2x2 turned = mat2x2(vec2(cos(spin), -(sin(spin))), vec2(sin(spin), cos(spin)));
float _e324 = ro_1.y;
float ground = (-(_e324) / min(rd_1.y, -0.001));
vec3 _e330 = ro_1;
vec2 at_2 = (_e330 + (rd_1 * ground)).xz;
float l_7 = length(at_2);
Pose deck = Pose(vec3(1.02, 0.07, 0.1), vec3(0.97, 0.0, 0.24), vec3(-0.24, 0.0, 0.97));
if (bare) {
float _e353 = noise((at_2 * 170.0));
float _e358 = noise((at_2 * 61.0));
float grain_1 = ((_e353 * 0.5) + (_e358 * 0.5));
vec4 _e368 = _group_0_binding_0_fs.back;
vec3 _e373 = tint(0.35);
vec3 cloth = mix(vec3(0.015, 0.115, 0.075), ((_e368.xyz * 0.5) + (_e373 * 0.1)), 0.4);
float lamp = ((exp(((-(l_7) * l_7) * 0.42)) * 1.1) + 0.1);
c_8 = (((cloth * (0.72 + (0.5 * grain_1))) * lamp) * 1.9);
float ang_2 = fract(((atan(at_2.x, at_2.y) / TAU) + 1.0));
float _e404 = px();
float line_2 = (((_e404 * ground) * 0.9) + 0.0015);
float _e410 = loopband(ang_2);
float ray_1 = ((_e410 * 0.2) * v_1.force);
float teeth = lisse(0.34, 0.26, abs((fract((ang_2 * 72.0)) - 0.5)));
vec3 _e424 = c_8;
vec3 _e425 = tint(ang_2);
c_8 = (_e424 + ((_e425 * ((lisse(line_2, 0.0, abs((l_7 - 0.6))) * 0.8) + ((teeth * lisse(0.004, -0.004, (abs(((l_7 - 0.63) - (ray_1 * 0.5))) - (ray_1 * 0.5)))) * 0.42))) * lamp));
vec3 _e452 = c_8;
c_8 = (_e452 + (((vec3(1.0, 0.82, 0.45) * lisse(line_2, 0.0, abs((l_7 - 1.28)))) * 0.3) * lamp));
if ((l_7 > 1.6)) {
vec3 _e470 = far(v_1.uv);
vec3 _e474 = tint(0.5);
vec3 _e478 = c_8;
c_8 = mix(((_e470 * 0.34) + (_e474 * 0.015)), _e478, exp((-((l_7 - 1.6)) * 0.62)));
}
if (show_1) {
vec2 q_19 = (turned * (at_2 * vec2(1.0, -1.0)));
float _e493 = box(q_19, HALF, 0.022);
float _e494 = px();
float f_9 = ((_e494 * ground) / 1.25);
vec3 _e497 = c_8;
vec3 _e498 = under(kind_1, q_19, _e493, _e7, n_12, _e497, f_9);
c_8 = _e498;
float wave = abs(((l_7 - 0.42) - (_e7 * 1.5)));
vec3 _e505 = c_8;
vec3 _e506 = tone(kind_1);
c_8 = (_e505 + (((_e506 * exp((-(wave) * 16.0))) * hit) * 0.55));
if ((_e7 < 5.3)) {
local_23 = (_e493 < 0.3);
} else {
local_23 = false;
}
bool _e523 = local_23;
if (_e523) {
if ((kind_1 == 0)) {
float _e530 = burning(_e7);
float _e531 = burnt(q_19, n_12, _e530);
float b_6 = (_e531 + step(_e7, 2.0));
left = lisse(-0.004, 0.004, b_6);
float _e543 = alive(_e7);
glow = (exp((-(abs(b_6)) * 42.0)) * _e543);
} else {
float t_9 = clamp(((_e7 - 4.2) / 1.1), 0.0, 1.0);
if ((t_9 > 0.0)) {
float _e554 = leave(kind_1, q_19, _e493, n_12);
float b_7 = ((_e554 - (t_9 * 1.04)) + 0.02);
left = lisse(-0.008, 0.008, b_7);
glow = (exp((-(abs(b_7)) * 26.0)) * lisse(0.0, 0.1, t_9));
}
}
vec3 _e572 = c_8;
float _e581 = left;
float _e590 = slip(4.2, 5.3, _e7);
c_8 = (_e572 * (1.0 - ((((0.5 * exp((-(max(_e493, 0.0)) * 34.0))) * _e581) * (1.0 - step(_e493, 0.0))) * (1.0 - _e590))));
float on_1 = clamp((0.5 - (_e493 / f_9)), 0.0, 1.0);
if ((on_1 > 0.0)) {
float tall_4 = ((0.8 * 1.25) / ground);
vec2 _e608 = bend(kind_1, q_19, _e7);
float _e609 = slot(n_12);
float _e612 = drawn(_e609, (n_12 - 1.0));
vec3 _e613 = print(_e608, _e612, main_1, tall_4);
pic_2 = _e613;
if ((kind_1 != 0)) {
vec3 _e617 = pic_2;
vec3 _e618 = worn(kind_1, q_19, _e493, _e7, n_12, _e617, f_9);
pic_2 = _e618;
} else {
float _e619 = burning(_e7);
float _e620 = burnt(q_19, n_12, _e619);
vec3 _e621 = pic_2;
float _e627 = alive(_e7);
pic_2 = (_e621 * (1.0 - (((0.94 * lisse(0.17, 0.02, _e620)) * _e627) * step(2.0, _e7))));
}
vec3 _e635 = c_8;
vec3 _e636 = pic_2;
vec3 _e642 = tone(kind_1);
float _e643 = glow;
float _e652 = glow;
float _e654 = glow;
float _e659 = left;
c_8 = mix(_e635, (((_e636 * (1.0 + (0.35 * hit))) + ((_e642 * _e643) * 1.6)) + (((vec3(1.0, 0.92, 0.75) * _e652) * _e654) * 0.5)), (on_1 * _e659));
vec3 _e662 = c_8;
vec3 _e663 = tone(kind_1);
float _e664 = glow;
float _e667 = left;
c_8 = (_e662 + ((((_e663 * _e664) * on_1) * (1.0 - _e667)) * 0.7));
}
}
}
vec3 _e674 = ro_1;
Hit _e675 = meet(_e674, rd_1, deck);
float _e679 = box(_e675.q, HALF, 0.022);
vec3 _e680 = ro_1;
Hit _e688 = meet(_e680, rd_1, Pose(vec3(1.02, 0.002, 0.1), deck.r, deck.t));
float _e692 = box(_e688.q, HALF, 0.022);
vec3 _e694 = c_8;
c_8 = (_e694 * (1.0 - (0.5 * exp((-(max(_e692, 0.0)) * 18.0)))));
float _e706 = px();
float fd = ((_e706 * _e675.s) / 1.25);
vec3 _e710 = c_8;
c_8 = mix(_e710, ((vec3(0.8, 0.78, 0.72) * (0.35 + (0.3 * step(0.5, fract((_e692 * 160.0)))))) * 0.89610064), clamp((0.5 - (_e692 / fd)), 0.0, 1.0));
if ((_e679 < fd)) {
vec3 _e734 = c_8;
vec3 _e736 = back(_e675.q);
c_8 = mix(_e734, (_e736 * 0.89610064), clamp((0.5 - (_e679 / fd)), 0.0, 1.0));
}
}
if ((look < 0.98)) {
float _e747 = top;
if ((_e747 < 0.0)) {
vec3 _e750 = c_8;
float _e751 = dim;
c_8 = (_e750 * mix(1.0, _e751, step(_e192.s, 50.0)));
} else {
float tall_5 = ((0.64 * 1.25) / _e192.s);
float _e762 = low;
if ((_e762 >= 0.0)) {
vec2 _e765 = lq;
float _e769 = low;
float _e770 = drawn(_e769, n_12);
float _e771 = low;
if ((_e771 == _e179)) {
local_24 = !(main_1);
} else {
local_24 = false;
}
bool _e777 = local_24;
vec3 _e778 = print((_e765 / vec2(0.8)), _e770, _e777, tall_5);
c_8 = (_e778 * 0.8);
}
vec3 _e781 = c_8;
float _e782 = dim;
c_8 = (_e781 * _e782);
vec3 _e784 = c_8;
vec2 _e785 = tq;
float _e789 = top;
float _e790 = drawn(_e789, n_12);
float _e791 = top;
if ((_e791 == _e179)) {
local_25 = !(main_1);
} else {
local_25 = false;
}
bool _e797 = local_25;
vec3 _e798 = print((_e785 / vec2(0.8)), _e790, _e797, tall_5);
float _e801 = shade;
c_8 = mix(_e784, ((_e798 * 0.92) * _e801), edge_1);
}
}
float sl = (fly ? _e179 : _e180);
float ta = ((sl - 2.0) * 0.22);
mat2x2 _e808 = rot(ta);
vec2 hc2_ = ((_e808 * vec2(0.0, -0.95)) + pivot);
Pose held = Pose(((hc + (ri0_ * hc2_.x)) - (up0_ * hc2_.y)), ((ri0_ * cos(ta)) - (up0_ * sin(ta))), ((up0_ * cos(ta)) + (ri0_ * sin(ta))));
if (landed) {
local_26 = (_e7 > 5.65);
} else {
local_26 = false;
}
bool _e836 = local_26;
if (_e836) {
local_27 = (pick < 1.0);
} else {
local_27 = false;
}
bool _e842 = local_27;
if (_e842) {
float _e845 = slip(5.75, 6.6, _e7);
Pose _e855 = between(Pose((deck.c + vec3(0.0, 0.01, 0.0)), deck.r, deck.t), held, _e845);
m_1 = _e855;
vec3 _e858 = m_1.c;
m_1.c = (_e858 + vec3(0.0, (0.25 * sin((_e845 * 3.14159))), 0.0));
float _e870 = slip(0.25, 0.85, _e845);
float f_10 = (3.14159 * (1.0 - _e870));
vec3 _e876 = m_1.t;
vec3 _e878 = m_1.r;
vec3 nn = cross(_e876, _e878);
vec3 _e882 = m_1.r;
m_1.r = normalize(((_e882 * cos(f_10)) + (nn * sin(f_10))));
vec3 _e889 = ro_1;
Pose _e890 = m_1;
Hit _e891 = meet(_e889, rd_1, _e890);
vec2 o_7 = (_e891.q / vec2(mix(1.0, 0.8, _e845)));
float _e900 = box(o_7, HALF, 0.022);
if ((_e891.s < 50.0)) {
vec3 _e904 = c_8;
vec3 _e905 = back(o_7);
float _e906 = drawn(_e180, n_12);
vec3 _e912 = print(o_7, _e906, false, ((0.72 * 1.25) / _e891.s));
float _e918 = px();
c_8 = mix(_e904, ((_e891.face > 0.5) ? _e912 : _e905), clamp((0.5 - ((_e900 * 1.25) / (_e918 * _e891.s))), 0.0, 1.0));
}
}
if (fly) {
Pose front = Pose(((hand0_ + (fw0_ * 0.66)) + (up0_ * 0.01)), normalize((ri0_ + (up0_ * 0.05))), up0_);
float _e943 = hash(vec2((n_12 + 1.0), 9.0));
float spin2_ = (0.16 * (_e943 - 0.5));
Pose flat_ = Pose(vec3(0.0, 0.004, 0.0), vec3(cos(spin2_), 0.0, sin(spin2_)), vec3(-(sin(spin2_)), 0.0, cos(spin2_)));
Pose _e962 = between(held, front, _e27);
m_2 = _e962;
if ((left_1 < 0.74)) {
Pose _e966 = between(front, flat_, fall);
m_2 = _e966;
}
vec3 _e967 = ro_1;
Pose _e968 = m_2;
Hit _e969 = meet(_e967, rd_1, _e968);
vec2 o_8 = (_e969.q / vec2(mix(0.8, 1.0, _e27)));
float _e978 = box(o_8, HALF, 0.022);
float _e981 = m_2.c.y;
float high = max(_e981, 0.0);
if ((rd_1.y < 0.0)) {
vec3 _e988 = m_2.c;
float _e997 = box(((at_2 - _e988.xz) * vec2(1.0, -1.0)), HALF, 0.05);
vec3 _e998 = c_8;
c_8 = (_e998 * (1.0 - ((0.5 * fall) * exp((-(max(_e997, 0.0)) / (0.03 + (high * 0.5)))))));
}
if ((_e969.s < 50.0)) {
float glare = (exp(-(pow(((((o_8.x + (o_8.y * 0.5)) + 0.7) - (_e27 * 1.4)) * 6.0), 2.0))) * 0.25);
vec3 _e1035 = c_8;
float _e1036 = drawn(_e179, n_12);
vec3 _e1042 = print(o_8, _e1036, !(main_1), ((0.8 * 1.25) / _e969.s));
float _e1048 = px();
c_8 = mix(_e1035, ((_e1042 * 1.03) + vec3(glare)), clamp((0.5 - ((_e978 * 1.25) / (_e1048 * _e969.s))), 0.0, 1.0));
}
}
if (show_1) {
local_28 = (_e7 < 5.3);
} else {
local_28 = false;
}
bool _e1063 = local_28;
if (_e1063) {
local_29 = (rd_1.y < -0.05);
} else {
local_29 = false;
}
bool _e1070 = local_29;
if (_e1070) {
vec3 _e1071 = ro_1;
float _e1072 = px();
vec3 _e1076 = c_8;
vec3 _e1077 = above(kind_1, Eye(_e1071, rd_1, turned, ((_e1072 * ground) / 1.25)), _e7, n_12, _e1076);
c_8 = _e1077;
}
vec3 _e1078 = c_8;
return _e1078;
}
vec3 scene(vec2 uv_10) {
View _e1 = view(uv_10, uv_10);
vec3 _e2 = effect(_e1);
return _e2;
}
vec3 earlier(vec2 uv_11, float zoom_1) {
float _e5 = _group_0_binding_0_fs.ground.w;
if ((_e5 > 0.5)) {
vec2 q_20 = ((((uv_11 - vec2(0.5)) * 1.12) / vec2(zoom_1)) + vec2(0.5));
vec4 _e21 = textureLod(_group_1_binding_1_fs, vec2(q_20), 0.0);
float _e24 = vignette(q_20, 0.35);
return (_e21.xyz / vec3(_e24));
}
float _e30 = _group_0_binding_0_fs.photo.y;
Place _e33 = place(uv_11, _e30, zoom_1, vec2(0.0));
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
float e_13 = ((t_10 * t_10) * (3.0 - (2.0 * t_10)));
float k_14 = sin((t_10 * 3.14159));
vec2 uv_12 = in_.uv;
float _e18 = _group_0_binding_0_fs.drift.w;
int kind_2 = ((t_10 < 1.0) ? int((_e18 + 0.5)) : -1);
q = uv_12;
if ((kind_2 == 1)) {
q = (((uv_12 - vec2(0.5)) * (1.0 + (0.5 * (1.0 - e_13)))) + vec2(0.5));
}
if ((kind_2 == 2)) {
vec2 _e44 = glitch(uv_12, k_14);
q = _e44;
}
vec2 _e45 = q;
vec3 _e46 = scene(_e45);
c = _e46;
if ((kind_2 >= 0)) {
vec2 _e50 = q;
vec3 _e62 = earlier(((kind_2 == 2) ? _e50 : uv_12), ((kind_2 == 1) ? (1.12 + (e_13 * 0.9)) : 1.12));
switch(kind_2) {
case 1: {
vec3 _e63 = c;
c = mix(_e62, _e63, lisse(0.35, 0.75, e_13));
break;
}
case 2: {
vec3 _e68 = c;
float _e70 = q.y;
float _e76 = _group_0_binding_0_fs.time;
float _e81 = hash(vec2(floor((_e70 * 18.0)), floor((_e76 * 16.0))));
vec4 _e86 = _group_0_binding_0_fs.accent;
c = (((_e81 < e_13) ? _e68 : _e62) + ((_e86.xyz * k_14) * 0.12));
break;
}
case 3: {
float _e92 = ratio();
float _e101 = _group_0_binding_0_fs.photo.w;
float _e104 = fbm((((uv_12 * vec2(_e92, 1.0)) * 5.0) + vec2(_e101)));
float n_13 = (_e104 * 1.15);
float d_6 = (((e_13 * 1.2) - 0.1) - n_13);
vec3 _e112 = c;
vec4 _e119 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e112, lisse(-0.01, 0.01, d_6)) + ((_e119.xyz * exp((-(abs(d_6)) * 45.0))) * 1.2));
break;
}
case 5: {
float x_6 = ((floor((uv_12.x * 56.0)) + 0.5) / 56.0);
float _e144 = band((abs(((x_6 * 2.0) - 1.0)) * 0.9));
float _e163 = hash(vec2((x_6 * 90.0), 2.0));
float d_7 = ((((uv_12.y - 1.06) + (e_13 * 1.16)) + (k_14 * ((0.5 * _e144) - 0.12))) + ((0.03 * k_14) * _e163));
vec3 _e166 = c;
float _e170 = _group_0_binding_0_fs.size.y;
vec3 _e176 = tint(x_6);
c = (mix(_e62, _e166, clamp((d_7 * _e170), 0.0, 1.0)) + (((_e176 * exp((-(abs(d_7)) * 70.0))) * k_14) * 0.9));
break;
}
case 4: {
float d_8 = ((((e_13 * 1.2) - 0.1) - (uv_12.x * 0.8)) - (uv_12.y * 0.2));
vec3 _e199 = c;
vec4 _e206 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e199, lisse(-0.02, 0.02, d_8)) + ((mix(_e206.xyz, vec3(1.0), 0.4) * exp((-(abs(d_8)) * 30.0))) * 0.8));
break;
}
case 6: {
break;
}
default: {
vec3 _e221 = c;
c = mix(_e62, _e221, e_13);
break;
}
}
}
vec3 _e223 = c;
vec3 _e224 = sparkle(uv_12);
float _e228 = _group_0_binding_0_fs.ground.w;
if ((_e228 > 0.5)) {
local = (kind_2 >= 0);
} else {
local = false;
}
bool _e236 = local;
if (_e236) {
local_1 = (kind_2 != 6);
} else {
local_1 = false;
}
bool _e242 = local_1;
c = (_e223 + (_e224 * (_e242 ? e_13 : 1.0)));
vec3 _e247 = c;
float _e249 = vignette(uv_12, 0.35);
vec4 _e251 = dither((_e247 * _e249), uv_12);
_fs2p_location0 = _e251;
return;
}
