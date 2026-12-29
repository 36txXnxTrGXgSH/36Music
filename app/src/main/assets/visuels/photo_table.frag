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
float f_3 = (clamp(x, 0.0, 1.0) * 63.0);
uint i_6 = uint(f_3);
uint j = min((i_6 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_6 / 4u)][(i_6 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f_3));
}
float hash(vec2 p) {
uint h = 0u;
uvec2 q_8 = uvec2(ivec2(floor((p * 16.0))));
h = ((q_8.x * 1597334677u) ^ (q_8.y * 3812015801u));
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
vec2 f_4 = fract(p_1);
vec2 s_3 = ((f_4 * f_4) * (vec2(3.0) - (2.0 * f_4)));
float _e10 = hash(i_7);
float _e15 = hash((i_7 + vec2(1.0, 0.0)));
float _e22 = hash((i_7 + vec2(0.0, 1.0)));
float _e27 = hash((i_7 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_3.x), mix(_e22, _e27, s_3.x), s_3.y);
}
float fbm(vec2 q_1) {
vec2 p_2 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i = 0;
p_2 = q_1;
float _e9 = _group_0_binding_0_fs.shape.z;
int n_4 = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i;
i = (_e36 + 1);
}
loop_init = false;
int _e17 = i;
if ((_e17 < n_4)) {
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
vec2 q_9 = ((abs(p_3) - half_) + vec2(r));
return ((length(max(q_9, vec2(0.0))) + min(max(q_9.x, q_9.y), 0.0)) - r);
}
vec2 hash2_(vec2 p_4) {
uint h_1 = 0u;
uvec2 q_10 = uvec2(ivec2(floor(((p_4 + vec2(0.5)) * 16.0))));
h_1 = ((q_10.x * 1597334677u) ^ (q_10.y * 3812015801u));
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
float t_3 = clamp(((x_1 - a_2) / (b - a_2)), 0.0, 1.0);
return ((t_3 * t_3) * (3.0 - (2.0 * t_3)));
}
Place place(vec2 uv_3, float aspect, float zoom, vec2 shift) {
bool local_2 = false;
vec2 p_5 = (((uv_3 - vec2(0.5)) / vec2(zoom)) + shift);
float _e10 = ratio();
if (!((aspect > _e10))) {
local_2 = (aspect < (_e10 * 0.62));
} else {
local_2 = true;
}
bool _e19 = local_2;
if (_e19) {
return Place((vec2(((p_5.x * _e10) / aspect), p_5.y) + vec2(0.5)), (1.0 / zoom));
}
return Place((vec2(p_5.x, ((p_5.y * aspect) / _e10)) + vec2(0.5)), ((aspect / _e10) / zoom));
}
float lod(vec2 size, float k_1) {
float _e7 = _group_0_binding_0_fs.size.y;
return max(log2(((size.y * k_1) / _e7)), 0.0);
}
vec3 soft(highp sampler2D t_1, float a_3, vec2 uv_4, float level) {
vec3 c_2 = vec3(0.0);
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
float k_3 = (float(_e23) * 0.785);
vec2 o = (((vec2(cos(k_3), sin(k_3)) * exp2(level)) * 0.9) / vec2(uvec2(textureSize(t_1, 0).xy)));
vec3 _e37 = c_2;
vec4 _e47 = textureLod(t_1, vec2(((((uv_4 - vec2(0.5)) * s_4) + vec2(0.5)) + o)), level);
c_2 = (_e37 + _e47.xyz);
}
}
vec3 _e53 = c_2;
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
vec2 q_11 = clamp(at.q, vec2(0.0), vec2(1.0));
vec4 _e10 = textureLod(_group_1_binding_2_fs, vec2(q_11), 0.0);
f = _e10;
float _e13 = f.x;
float _e19 = _group_0_binding_0_fs.photo.x;
f.x = (_e13 + length(((at.q - q_11) * vec2(_e19, 1.0))));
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
vec3 c_3 = vec3(0.0);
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
vec2 p_6 = (uv_6 * vec2(_e12, 1.0));
float _e21 = _group_0_binding_0_fs.bass;
float push = (1.0 + (0.6 * _e21));
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e304 = l;
l = (_e304 + 1);
}
loop_init_2 = false;
int _e28 = l;
if ((_e28 < 5)) {
} else {
break;
}
{
int _e31 = l;
float k_4 = float(_e31);
float z = (0.5 + (0.28 * k_4));
n = (5.0 + (3.0 * k_4));
move = vec2(0.0);
s_1 = 0.0;
if ((kind == 1)) {
float _e51 = _group_0_binding_0_fs.time;
float _e62 = _group_0_binding_0_fs.time;
move = ((vec2((0.012 * sin(((_e51 * 0.2) + k_4))), 0.012) * _e62) * z);
s_1 = 0.0016;
}
if ((kind == 2)) {
float _e70 = _group_0_binding_0_fs.time;
float _e84 = _group_0_binding_0_fs.time;
move = (vec2((0.02 * sin(((_e70 * 0.3) + (k_4 * 2.0)))), (-0.1 * z)) * _e84);
s_1 = 0.003;
n = (6.0 + (4.0 * k_4));
}
if ((kind == 4)) {
float _e95 = _group_0_binding_0_fs.time;
float _e107 = _group_0_binding_0_fs.time;
move = (vec2((0.03 * sin(((_e95 * 0.5) + k_4))), (0.12 * z)) * _e107);
s_1 = 0.002;
}
if ((kind == 5)) {
float _e117 = _group_0_binding_0_fs.time;
move = ((vec2(0.01, 0.006) * _e117) * z);
s_1 = 0.0022;
}
if ((kind == 3)) {
float _e143 = _group_0_binding_0_fs.time;
vec2 q_12 = (((p_6 + vec2((uv_6.y * 0.1), 0.0)) * vec2((38.0 + (14.0 * k_4)), (1.3 + (0.2 * k_4)))) + vec2((k_4 * 7.0), (-(_e143) * (1.9 + (0.5 * k_4)))));
float _e153 = hash(floor(q_12));
vec2 f_5 = (fract(q_12) - vec2(0.5));
vec3 _e158 = c_3;
c_3 = (_e158 + ((((vec3(0.75, 0.85, 1.0) * step(0.72, _e153)) * lisse(0.1, 0.0, abs(f_5.x))) * lisse(0.32, 0.0, abs(f_5.y))) * 0.16));
continue;
}
vec2 _e181 = move;
float _e183 = n;
vec2 q_13 = (((p_6 + _e181) * _e183) + vec2((k_4 * 17.3)));
vec2 id_1 = floor(q_13);
float _e190 = hash(id_1);
if ((_e190 < 0.35)) {
continue;
}
float _e196 = hash((id_1 + vec2(4.0)));
vec2 o_1 = ((vec2(_e190, _e196) - vec2(0.5)) * 0.6);
float _e209 = n;
float d = (length(((fract(q_13) - vec2(0.5)) - o_1)) / _e209);
float _e211 = s_1;
float r_1 = (((_e211 * (0.5 + _e196)) * z) * push);
if ((d > (r_1 * 9.0))) {
continue;
}
float v_2 = (lisse((r_1 * 1.3), (r_1 * 0.3), d) + (0.35 * exp(((-(d) / r_1) * 0.55))));
if ((kind == 4)) {
vec3 _e235 = c_3;
vec4 _e242 = _group_0_binding_0_fs.accent;
float _e247 = band(_e196);
c_3 = (_e235 + (((mix(vec3(1.0, 0.45, 0.12), _e242.xyz, 0.25) * v_2) * (0.5 + (1.2 * _e247))) * (0.3 + uv_6.y)));
} else {
if ((kind == 5)) {
vec3 _e260 = c_3;
vec4 _e263 = _group_0_binding_0_fs.accent;
float _e268 = _group_0_binding_0_fs.time;
float _e285 = band(_e196);
c_3 = (_e260 + (((_e263.xyz * v_2) * pow((0.5 + (0.5 * sin(((_e268 * (1.0 + (2.0 * _e196))) + (_e190 * 40.0))))), 3.0)) * (0.6 + (1.6 * _e285))));
} else {
vec3 _e292 = c_3;
c_3 = (_e292 + ((vec3(1.0) * v_2) * ((kind == 2) ? 0.75 : 0.34)));
}
}
}
}
vec3 _e306 = c_3;
return _e306;
}
vec2 glitch(vec2 uv_7, float force) {
float _e4 = _group_0_binding_0_fs.time;
float t_4 = floor((_e4 * 14.0));
float _e11 = hash(vec2(t_4, 1.0));
float y = floor((uv_7.y * (8.0 + (30.0 * _e11))));
float _e19 = hash(vec2(y, t_4));
float _e29 = hash(vec2(y, (t_4 + 5.0)));
return (uv_7 + vec2(((((_e19 - 0.5) * step((1.0 - (0.5 * force)), _e29)) * 0.22) * force), 0.0));
}
vec3 far(vec2 uv_8) {
vec3 _e2 = blurry(uv_8, 5.0);
return _e2;
}
vec3 tile(float i_2, vec2 q_2, float tall) {
int k_5 = (int((abs(i_2) + 0.5)) % 16);
float _e9 = px();
float l_1 = max((log2((_e9 / max(tall, 0.001))) + 10.0), 0.0);
float _e22 = _group_0_binding_0_fs.ground.y;
if ((float(k_5) >= _e22)) {
float a_6 = _group_0_binding_0_fs.photo.x;
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2((((q_2 - vec2(0.5)) * min(vec2((1.0 / a_6), a_6), vec2(1.0))) + vec2(0.5))), (l_1 + 1.0));
return _e45.xyz;
}
vec4 _e49 = textureLod(_group_1_binding_5_fs, vec3(q_2, k_5), l_1);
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
float d_1 = ((((_e5 * 1.3) - 0.15) - (q_4.x + 0.5)) - (0.1 * q_4.y));
float _e30 = _group_0_binding_0_fs.photo.y;
vec3 _e31 = cut(_group_1_binding_1_fs, _e30, q_4, shape_1, mid_1, span_1, tall_2);
vec4 _e38 = _group_0_binding_0_fs.accent;
return (mix(_e31, _e11, lisse(-0.02, 0.02, d_1)) + ((mix(_e38.xyz, vec3(1.0), 0.5) * exp((-(abs(d_1)) * 34.0))) * 0.7));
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
vec3 n_5 = cross(m.t, m.r);
float k_6 = dot(rd, n_5);
float s_5 = (dot((m.c - ro), n_5) / ((abs(k_6) < 0.0001) ? 0.0001 : k_6));
vec3 h_2 = ((ro + (rd * s_5)) - m.c);
return Hit(((s_5 < 0.02) ? 1000.0 : s_5), vec2(dot(h_2, m.r), -(dot(h_2, m.t))), step(k_6, 0.0));
}
float burnt(vec2 q_5, float n_2, float part) {
float _e5 = hash(vec2(n_2, 1.0));
float _e8 = hash(vec2(n_2, 2.0));
vec2 from = ((vec2(_e5, _e8) - vec2(0.5)) * vec2(0.5, 0.7));
float _e23 = fbm(((q_5 * 7.0) + vec2((n_2 * 3.7))));
return ((((_e23 * 0.42) + (length((q_5 - from)) * 1.05)) - (part * 1.12)) + 0.05);
}
vec3 print(vec2 q_6, float id, bool main_, float tall_3) {
vec3 pic = vec3(0.0);
float _e6 = box(q_6, HALF, 0.022);
if (main_) {
vec2 _e13 = heart();
vec3 _e15 = crop((q_6 / vec2(0.5529, 0.776)), 0.7125, _e13, 1.0, tall_3);
pic = _e15;
} else {
float _e18 = hash(vec2(id, 3.0));
vec3 _e28 = tile(floor((_e18 * 16.0)), ((q_6 / vec2(0.776)) + vec2(0.5)), tall_3);
pic = _e28;
}
float _e29 = px();
float fine = ((_e29 / max(tall_3, 0.05)) * 0.8);
vec3 _e35 = pic;
return mix(_e35, vec3(0.93, 0.92, 0.88), lisse((-0.0125 - fine), (-0.0125 + fine), _e6));
}
float drawn(float s_2, float n_3) {
float turn_1 = float((((int(s_2) + 3) * 3) % 5));
return ((floor((((n_3 + 5.0) - turn_1) / 5.0)) * 5.0) + s_2);
}
vec3 back(vec2 q_7) {
float _e3 = box(q_7, HALF, 0.022);
vec2 g = abs((fract((vec2((q_7.x + q_7.y), (q_7.x - q_7.y)) * 13.0)) - vec2(0.5)));
float net = lisse(0.1, 0.04, min(g.x, g.y));
vec4 _e26 = _group_0_binding_0_fs.back;
vec3 _e31 = tint(0.2);
vec3 _e36 = tint(0.8);
return mix(mix(((_e26.xyz * 0.4) + (_e31 * 0.3)), (_e36 * 0.85), net), vec3(0.93, 0.92, 0.88), lisse(-0.026, -0.022, _e3));
}
Pose between(Pose a_5, Pose b_1, float k_2) {
vec3 r_2 = normalize(mix(a_5.r, b_1.r, k_2));
vec3 t0_ = mix(a_5.t, b_1.t, k_2);
return Pose(mix(a_5.c, b_1.c, k_2), r_2, normalize((t0_ - (r_2 * dot(t0_, r_2)))));
}
vec3 effect(View v_1) {
bool local_4 = false;
vec3 ro_1 = vec3(0.0);
float shade = 1.0;
float dim = 1.0;
float top = -1.0;
vec2 tq = vec2(0.0);
float td = 9.0;
float low = -1.0;
vec2 lq = vec2(0.0);
int i_3 = 4;
bool local_5 = false;
bool local_6 = false;
bool local_7 = false;
bool local_8 = false;
bool local_9 = false;
vec3 c_4 = vec3(0.0);
bool local_10 = false;
bool local_11 = false;
int i_4 = 1;
bool local_12 = false;
bool local_13 = false;
bool local_14 = false;
bool local_15 = false;
Pose m_1 = Pose(vec3(0.0), vec3(0.0), vec3(0.0));
Pose m_2 = Pose(vec3(0.0), vec3(0.0), vec3(0.0));
bool local_16 = false;
bool local_17 = false;
bool local_18 = false;
int i_5 = 0;
bool local_19 = false;
vec2 _e2 = centre(v_1.uv);
float n_6 = _group_0_binding_0_fs.eye.x;
float _e7 = since();
float _e8 = until();
float _e12 = _group_0_binding_0_fs.eye.w;
if ((_e12 < 0.5)) {
local_4 = (_e7 < 0.4);
} else {
local_4 = false;
}
bool _e20 = local_4;
float left = (_e20 ? 9.0 : _e8);
bool fly = (left < 1.3);
float _e27 = slip(1.3, 0.8, left);
float fall = pow(clamp((1.0 - (left / 0.74)), 0.0, 1.0), 1.7);
float _e40 = _group_0_binding_0_fs.eye.w;
bool landed = (_e40 > 0.5);
float _e45 = slip(1.75, 2.45, _e7);
float look = ((left < 0.74) ? fall : (landed ? (1.0 - _e45) : 0.0));
float _e55 = _group_0_binding_0_fs.time;
float _e63 = _group_0_binding_0_fs.time;
vec3 hand0_ = vec3((0.1 * sin((_e55 * 0.21))), (1.12 + (0.03 * sin((_e63 * 0.34)))), -1.95);
float hit = (landed ? exp((-(_e7) * 8.0)) : 0.0);
float _e81 = _group_0_binding_0_fs.time;
ro_1 = mix(hand0_, vec3((0.05 * sin((_e81 * 0.3))), (1.13 - ((0.05 * min(_e7, 2.0)) * look)), -0.26), look);
vec3 fw0_ = normalize((vec3(0.0, 0.17, 0.1) - hand0_));
vec3 aim = mix(mix(vec3(0.0, 0.17, 0.1), vec3(0.0, 0.0, 0.015), look), mix((hand0_ + (fw0_ * 0.66)), vec3(0.0), fall), ((left < 0.74) ? sin((3.14159 * look)) : 0.0));
vec3 _e127 = ro_1;
ro_1 = (_e127 + (((vec3(sin((_e7 * 71.0)), cos((_e7 * 83.0)), 0.0) * 0.012) * hit) * v_1.force));
vec3 _e142 = ro_1;
vec3 fw = normalize((aim - _e142));
vec3 ri = normalize(cross(vec3(0.0, 1.0, 0.0), fw));
vec3 up = cross(fw, ri);
float _e154 = _group_0_binding_0_fs.beat;
float lens = (1.25 + ((0.03 * _e154) * v_1.force));
vec3 rd_1 = normalize((((fw * lens) + (ri * _e2.x)) - (up * _e2.y)));
vec3 ri0_ = normalize(cross(vec3(0.0, 1.0, 0.0), fw0_));
vec3 up0_ = cross(fw0_, ri0_);
vec3 hc = ((hand0_ + (fw0_ * 1.02)) - (up0_ * (0.33 + (1.1 * look))));
float part_1 = (landed ? clamp(((_e7 - 0.45) / 1.35), 0.0, 1.0) : 0.0);
float _e196 = slip(0.3, 0.55, _e7);
float _e199 = slip(1.55, 2.0, _e7);
float fire = (landed ? (_e196 * (1.0 - _e199)) : 0.0);
float _e207 = slot((n_6 + 1.0));
float _e208 = slot(n_6);
Pose hp = Pose(hc, ri0_, up0_);
vec2 pivot = vec2(0.0, 0.95);
float _e215 = slip(2.15, 2.85, _e7);
float pick = (landed ? _e215 : 1.0);
float _e220 = _group_0_binding_0_fs.energy;
float _e225 = _group_0_binding_0_fs.beat;
float open = (0.21 + (((0.03 * _e220) + (0.02 * _e225)) * v_1.force));
vec3 _e233 = ro_1;
Hit _e234 = meet(_e233, rd_1, hp);
vec2 _e248 = tq;
lq = _e248;
float _e250 = px();
float fine_1 = ((_e250 * _e234.s) / lens);
if ((look < 0.98)) {
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e343 = i_3;
i_3 = (_e343 - 1);
}
loop_init_3 = false;
int _e258 = i_3;
if ((_e258 >= 0)) {
} else {
break;
}
{
int _e261 = i_3;
float k_7 = float(_e261);
if ((k_7 == _e207)) {
local_5 = fly;
} else {
local_5 = false;
}
bool _e267 = local_5;
if (!(_e267)) {
if ((k_7 == _e208)) {
local_7 = (pick < 1.0);
} else {
local_7 = false;
}
bool _e277 = local_7;
local_6 = _e277;
} else {
local_6 = true;
}
bool _e279 = local_6;
if (_e279) {
continue;
}
mat2x2 _e284 = rot((-((k_7 - 2.0)) * open));
float _e293 = band(((k_7 + 0.5) / 5.0));
vec2 o_2 = (((_e284 * (_e234.q - pivot)) + pivot) + vec2(0.0, ((0.05 * _e293) * v_1.force)));
float _e305 = box(o_2, vec2(0.228, 0.32000002), 0.018);
bool on = (_e305 < (0.75 * fine_1));
if (on) {
float _e311 = top;
local_8 = (_e311 >= 0.0);
} else {
local_8 = false;
}
bool _e315 = local_8;
if (_e315) {
low = k_7;
lq = o_2;
break;
}
if (on) {
top = k_7;
tq = o_2;
td = _e305;
float _e316 = dim;
shade = _e316;
dim = 1.0;
if ((_e305 < (-0.5 * fine_1))) {
break;
}
}
float _e321 = dim;
float _e330 = box((o_2 - vec2(0.0, 0.01)), vec2(0.228, 0.32000002), 0.018);
dim = (_e321 * (1.0 - (0.45 * exp((-(max(_e330, 0.0)) * 26.0)))));
}
}
}
float _e345 = td;
float edge = clamp((0.5 - (_e345 / fine_1)), 0.0, 1.0);
float _e352 = top;
if (!((_e352 < 0.0))) {
local_9 = (edge < 1.0);
} else {
local_9 = true;
}
bool bare = local_9;
float _e363 = ro_1.y;
float ground = (-(_e363) / min(rd_1.y, -0.001));
vec3 _e369 = ro_1;
vec2 at_2 = (_e369 + (rd_1 * ground)).xz;
float l_2 = length(at_2);
Pose deck = Pose(vec3(1.02, 0.07, 0.1), vec3(0.97, 0.0, 0.24), vec3(-0.24, 0.0, 0.97));
if (bare) {
float _e392 = noise((at_2 * 170.0));
float _e397 = noise((at_2 * 61.0));
float grain = ((_e392 * 0.5) + (_e397 * 0.5));
vec4 _e407 = _group_0_binding_0_fs.back;
vec3 _e412 = tint(0.35);
vec3 cloth = mix(vec3(0.015, 0.115, 0.075), ((_e407.xyz * 0.5) + (_e412 * 0.1)), 0.4);
float _e425 = _group_0_binding_0_fs.bass;
float lamp = ((exp(((-(l_2) * l_2) * 0.42)) * (1.0 + (0.25 * _e425))) + 0.1);
c_4 = (((cloth * (0.72 + (0.5 * grain))) * lamp) * 1.9);
float ang = fract(((atan(at_2.x, at_2.y) / TAU) + 1.0));
float _e449 = px();
float line = (((_e449 * ground) * 0.9) + 0.0015);
float _e455 = loopband(ang);
float ray = ((_e455 * 0.2) * v_1.force);
float teeth = lisse(0.34, 0.26, abs((fract((ang * 72.0)) - 0.5)));
vec3 _e469 = c_4;
vec3 _e470 = tint(ang);
c_4 = (_e469 + ((_e470 * ((lisse(line, 0.0, abs((l_2 - 0.6))) * 0.8) + ((teeth * lisse(0.004, -0.004, (abs(((l_2 - 0.63) - (ray * 0.5))) - (ray * 0.5)))) * 0.42))) * lamp));
vec3 _e497 = c_4;
c_4 = (_e497 + (((vec3(1.0, 0.82, 0.45) * lisse(line, 0.0, abs((l_2 - 1.28)))) * 0.3) * lamp));
if ((l_2 > 1.6)) {
vec3 _e515 = far(v_1.uv);
vec3 _e519 = tint(0.5);
vec3 _e523 = c_4;
c_4 = mix(((_e515 * 0.34) + (_e519 * 0.015)), _e523, exp((-((l_2 - 1.6)) * 0.62)));
}
if (landed) {
float _e537 = box((at_2 * vec2(1.0, -1.0)), HALF, 0.02);
vec3 _e538 = c_4;
float _e543 = slip(3.2, 4.6, _e7);
c_4 = (_e538 * (1.0 - (((0.6 * part_1) * (1.0 - _e543)) * lisse(0.1, -0.16, (_e537 + (0.16 * (grain - 0.5)))))));
vec3 _e559 = c_4;
float _e572 = _group_0_binding_0_fs.time;
float _e577 = noise(vec2((_e572 * 9.0), 1.0));
c_4 = (_e559 + (((vec3(1.0, 0.42, 0.1) * exp((-(l_2) * 2.2))) * fire) * (0.34 + (0.12 * _e577))));
float wave = abs(((l_2 - 0.42) - (_e7 * 1.7)));
vec3 _e590 = c_4;
vec3 _e592 = tint(0.7);
c_4 = (_e590 + (((_e592 * exp((-(wave) * 16.0))) * hit) * 0.55));
}
float _e604 = hash(vec2(n_6, 9.0));
float spin = (0.16 * (_e604 - 0.5));
Pose rest = Pose(vec3(0.0, 0.004, 0.0), vec3(cos(spin), 0.0, sin(spin)), vec3(-(sin(spin)), 0.0, cos(spin)));
if (landed) {
local_10 = (_e7 < 2.1);
} else {
local_10 = false;
}
bool _e628 = local_10;
if (_e628) {
vec3 _e629 = ro_1;
Hit _e630 = meet(_e629, rd_1, rest);
float _e634 = box(_e630.q, HALF, 0.022);
float tall_4 = ((0.8 * lens) / _e630.s);
if ((_e634 < 0.3)) {
float _e642 = burnt(_e630.q, n_6, part_1);
float b_2 = (_e642 + step(part_1, 0.0));
float _e646 = px();
float on_1 = (clamp((0.5 - (_e634 / ((_e646 * _e630.s) / lens))), 0.0, 1.0) * lisse(-0.004, 0.004, b_2));
vec3 _e660 = c_4;
c_4 = (_e660 * (1.0 - ((0.45 * exp((-(max(_e634, 0.0)) * 40.0))) * (1.0 - part_1))));
if ((on_1 > 0.0)) {
float _e678 = slot(n_6);
float _e681 = drawn(_e678, (n_6 - 1.0));
vec3 _e687 = print(_e630.q, _e681, ((int(n_6) % 2) == 0), tall_4);
float char = lisse(0.17, 0.02, b_2);
float ember = exp((-(b_2) * 42.0));
vec3 _e695 = c_4;
c_4 = mix(_e695, (((_e687 * (1.0 - ((0.94 * char) * fire))) * (1.0 + (0.5 * hit))) + ((((vec3(1.0, 0.36, 0.05) * ember) * 2.2) + (vec3(1.0, 0.85, 0.4) * exp((-(b_2) * 150.0)))) * fire)), on_1);
}
}
if ((fire > 0.01)) {
local_11 = (_e634 < 0.35);
} else {
local_11 = false;
}
bool _e734 = local_11;
if (_e734) {
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e816 = i_4;
i_4 = (_e816 + 1);
}
loop_init_4 = false;
int _e737 = i_4;
if ((_e737 < 4)) {
} else {
break;
}
{
int _e740 = i_4;
float h_3 = (float(_e740) * 0.055);
vec3 _e744 = ro_1;
float _e746 = ro_1.y;
vec2 w = ((_e744 + (rd_1 * ((h_3 - _e746) / rd_1.y))).xz * vec2(1.0, -1.0));
float _e757 = burnt(w, n_6, part_1);
float _e760 = box(w, HALF, 0.02);
float inside_1 = lisse(0.05, -0.09, _e760);
float _e772 = _group_0_binding_0_fs.time;
int _e777 = i_4;
float _e783 = noise((vec2((w.x * 15.0), ((w.y * 11.0) + (_e772 * 6.5))) + vec2((float(_e777) * 5.0))));
vec3 _e784 = c_4;
int _e793 = i_4;
c_4 = (_e784 + (((((mix(vec3(1.0, 0.62, 0.16), vec3(0.9, 0.16, 0.03), (float(_e793) / 3.0)) * exp((-(abs((_e757 - 0.02))) * 15.0))) * lisse(0.36, 0.86, _e783)) * inside_1) * fire) * 0.85));
}
}
}
}
vec3 _e818 = ro_1;
Hit _e819 = meet(_e818, rd_1, deck);
float _e823 = box(_e819.q, HALF, 0.022);
vec3 _e824 = ro_1;
Hit _e832 = meet(_e824, rd_1, Pose(vec3(1.02, 0.002, 0.1), deck.r, deck.t));
float _e836 = box(_e832.q, HALF, 0.022);
vec3 _e838 = c_4;
c_4 = (_e838 * (1.0 - (0.5 * exp((-(max(_e836, 0.0)) * 18.0)))));
float _e850 = px();
float fd = ((_e850 * _e819.s) / lens);
vec3 _e854 = c_4;
c_4 = mix(_e854, ((vec3(0.8, 0.78, 0.72) * (0.35 + (0.3 * step(0.5, fract((_e836 * 160.0)))))) * 0.89610064), clamp((0.5 - (_e836 / fd)), 0.0, 1.0));
if ((_e823 < fd)) {
vec3 _e878 = c_4;
vec3 _e880 = back(_e819.q);
c_4 = mix(_e878, (_e880 * 0.89610064), clamp((0.5 - (_e823 / fd)), 0.0, 1.0));
}
}
if ((look < 0.98)) {
float _e891 = top;
if ((_e891 < 0.0)) {
vec3 _e894 = c_4;
float _e895 = dim;
c_4 = (_e894 * mix(1.0, _e895, step(_e234.s, 50.0)));
} else {
float tall_5 = ((0.64 * lens) / _e234.s);
float _e906 = low;
if ((_e906 >= 0.0)) {
vec2 _e909 = lq;
float _e913 = low;
float _e914 = drawn(_e913, n_6);
float _e915 = low;
if ((_e915 == _e207)) {
local_12 = ((int(n_6) % 2) != 0);
} else {
local_12 = false;
}
bool _e925 = local_12;
vec3 _e926 = print((_e909 / vec2(0.8)), _e914, _e925, tall_5);
c_4 = (_e926 * 0.8);
}
vec3 _e929 = c_4;
float _e930 = dim;
c_4 = (_e929 * _e930);
vec3 _e932 = c_4;
vec2 _e933 = tq;
float _e937 = top;
float _e938 = drawn(_e937, n_6);
float _e939 = top;
if ((_e939 == _e207)) {
local_13 = ((int(n_6) % 2) != 0);
} else {
local_13 = false;
}
bool _e949 = local_13;
vec3 _e950 = print((_e933 / vec2(0.8)), _e938, _e949, tall_5);
float _e951 = top;
float _e956 = band(((_e951 + 0.5) / 5.0));
float _e962 = shade;
c_4 = mix(_e932, ((_e950 * (0.8 + (0.25 * _e956))) * _e962), edge);
}
}
float sl = (fly ? _e207 : _e208);
float ta = ((sl - 2.0) * open);
mat2x2 _e969 = rot(ta);
vec2 hc2_ = ((_e969 * vec2(0.0, -0.95)) + pivot);
Pose held = Pose(((hc + (ri0_ * hc2_.x)) - (up0_ * hc2_.y)), ((ri0_ * cos(ta)) - (up0_ * sin(ta))), ((up0_ * cos(ta)) + (ri0_ * sin(ta))));
if (landed) {
local_14 = (_e7 > 1.95);
} else {
local_14 = false;
}
bool _e997 = local_14;
if (_e997) {
local_15 = (pick < 1.0);
} else {
local_15 = false;
}
bool _e1003 = local_15;
if (_e1003) {
float _e1006 = slip(2.05, 2.85, _e7);
Pose _e1016 = between(Pose((deck.c + vec3(0.0, 0.01, 0.0)), deck.r, deck.t), held, _e1006);
m_1 = _e1016;
vec3 _e1019 = m_1.c;
m_1.c = (_e1019 + vec3(0.0, (0.25 * sin((_e1006 * 3.14159))), 0.0));
float _e1031 = slip(0.25, 0.85, _e1006);
float f_6 = (3.14159 * (1.0 - _e1031));
vec3 _e1037 = m_1.t;
vec3 _e1039 = m_1.r;
vec3 nn = cross(_e1037, _e1039);
vec3 _e1043 = m_1.r;
m_1.r = normalize(((_e1043 * cos(f_6)) + (nn * sin(f_6))));
vec3 _e1050 = ro_1;
Pose _e1051 = m_1;
Hit _e1052 = meet(_e1050, rd_1, _e1051);
vec2 o_3 = (_e1052.q / vec2(mix(1.0, 0.8, _e1006)));
float _e1061 = box(o_3, HALF, 0.022);
if ((_e1052.s < 50.0)) {
vec3 _e1065 = c_4;
vec3 _e1066 = back(o_3);
float _e1067 = drawn(_e208, n_6);
vec3 _e1073 = print(o_3, _e1067, false, ((0.72 * lens) / _e1052.s));
float _e1079 = px();
c_4 = mix(_e1065, ((_e1052.face > 0.5) ? _e1073 : _e1066), clamp((0.5 - ((_e1061 * lens) / (_e1079 * _e1052.s))), 0.0, 1.0));
}
}
if (fly) {
Pose front = Pose(((hand0_ + (fw0_ * 0.66)) + (up0_ * 0.01)), normalize((ri0_ + (up0_ * 0.05))), up0_);
float _e1104 = hash(vec2((n_6 + 1.0), 9.0));
float spin2_ = (0.16 * (_e1104 - 0.5));
Pose flat_ = Pose(vec3(0.0, 0.004, 0.0), vec3(cos(spin2_), 0.0, sin(spin2_)), vec3(-(sin(spin2_)), 0.0, cos(spin2_)));
Pose _e1123 = between(held, front, _e27);
m_2 = _e1123;
if ((left < 0.74)) {
Pose _e1127 = between(front, flat_, fall);
m_2 = _e1127;
}
vec3 _e1128 = ro_1;
Pose _e1129 = m_2;
Hit _e1130 = meet(_e1128, rd_1, _e1129);
vec2 o_4 = (_e1130.q / vec2(mix(0.8, 1.0, _e27)));
float _e1139 = box(o_4, HALF, 0.022);
float _e1142 = m_2.c.y;
float high = max(_e1142, 0.0);
if ((rd_1.y < 0.0)) {
vec3 _e1149 = m_2.c;
float _e1158 = box(((at_2 - _e1149.xz) * vec2(1.0, -1.0)), HALF, 0.05);
vec3 _e1159 = c_4;
c_4 = (_e1159 * (1.0 - ((0.5 * fall) * exp((-(max(_e1158, 0.0)) / (0.03 + (high * 0.5)))))));
}
if ((_e1130.s < 50.0)) {
float glare = (exp(-(pow(((((o_4.x + (o_4.y * 0.5)) + 0.7) - (_e27 * 1.4)) * 6.0), 2.0))) * 0.25);
vec3 _e1196 = c_4;
float _e1197 = drawn(_e207, n_6);
vec3 _e1207 = print(o_4, _e1197, ((int(n_6) % 2) != 0), ((0.8 * lens) / _e1130.s));
float _e1213 = px();
c_4 = mix(_e1196, ((_e1207 * 1.03) + vec3(glare)), clamp((0.5 - ((_e1139 * lens) / (_e1213 * _e1130.s))), 0.0, 1.0));
}
}
if (landed) {
local_16 = (_e7 > 0.4);
} else {
local_16 = false;
}
bool _e1228 = local_16;
if (_e1228) {
local_17 = (_e7 < 2.9);
} else {
local_17 = false;
}
bool _e1234 = local_17;
if (_e1234) {
vec3 _e1241 = ro_1;
local_18 = (length(cross((vec3(0.0, 0.43, 0.0) - _e1241), rd_1)) < 0.95);
} else {
local_18 = false;
}
bool _e1248 = local_18;
if (_e1248) {
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e1342 = i_5;
i_5 = (_e1342 + 1);
}
loop_init_5 = false;
int _e1251 = i_5;
if ((_e1251 < 14)) {
} else {
break;
}
{
int _e1254 = i_5;
vec2 _e1257 = hash2_(vec2(float(_e1254), n_6));
int _e1258 = i_5;
vec2 _e1263 = hash2_(vec2((float(_e1258) + 40.0), n_6));
float t_5 = ((_e7 - 0.45) - (_e1263.x * 1.3));
if (!((t_5 < 0.0))) {
local_19 = (t_5 > 1.3);
} else {
local_19 = true;
}
bool _e1278 = local_19;
if (_e1278) {
continue;
}
vec3 e = vec3((((_e1257.x - 0.5) * 0.55) + (0.1 * sin(((t_5 * 5.0) + (_e1263.y * 9.0))))), (0.02 + (t_5 * (0.35 + (0.3 * _e1263.y)))), ((_e1257.y - 0.5) * 0.75));
vec3 _e1308 = ro_1;
vec3 w_1 = (e - _e1308);
float d_2 = (length(cross(w_1, rd_1)) / max(dot(w_1, rd_1), 0.05));
vec3 _e1316 = c_4;
c_4 = (_e1316 + ((vec3(1.0, 0.5, 0.12) * ((exp((-(d_2) * 420.0)) * 1.6) + (exp((-(d_2) * 90.0)) * 0.16))) * (1.0 - (t_5 / 1.3))));
}
}
}
vec3 _e1344 = c_4;
return _e1344;
}
vec3 scene(vec2 uv_10) {
View _e1 = view(uv_10, uv_10);
vec3 _e2 = effect(_e1);
return _e2;
}
vec3 earlier(vec2 uv_11, float zoom_1) {
float _e5 = _group_0_binding_0_fs.ground.w;
if ((_e5 > 0.5)) {
vec2 q_14 = ((((uv_11 - vec2(0.5)) * 1.12) / vec2(zoom_1)) + vec2(0.5));
vec4 _e21 = textureLod(_group_1_binding_1_fs, vec2(q_14), 0.0);
float _e24 = vignette(q_14, 0.35);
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
float t_6 = _group_0_binding_0_fs.look.w;
float e_1 = ((t_6 * t_6) * (3.0 - (2.0 * t_6)));
float k_8 = sin((t_6 * 3.14159));
vec2 uv_12 = in_.uv;
float _e18 = _group_0_binding_0_fs.drift.w;
int kind_1 = ((t_6 < 1.0) ? int((_e18 + 0.5)) : -1);
q = uv_12;
if ((kind_1 == 1)) {
q = (((uv_12 - vec2(0.5)) * (1.0 + (0.5 * (1.0 - e_1)))) + vec2(0.5));
}
if ((kind_1 == 2)) {
vec2 _e44 = glitch(uv_12, k_8);
q = _e44;
}
vec2 _e45 = q;
vec3 _e46 = scene(_e45);
c = _e46;
if ((kind_1 >= 0)) {
vec2 _e50 = q;
vec3 _e62 = earlier(((kind_1 == 2) ? _e50 : uv_12), ((kind_1 == 1) ? (1.12 + (e_1 * 0.9)) : 1.12));
switch(kind_1) {
case 1: {
vec3 _e63 = c;
c = mix(_e62, _e63, lisse(0.35, 0.75, e_1));
break;
}
case 2: {
vec3 _e68 = c;
float _e70 = q.y;
float _e76 = _group_0_binding_0_fs.time;
float _e81 = hash(vec2(floor((_e70 * 18.0)), floor((_e76 * 16.0))));
vec4 _e86 = _group_0_binding_0_fs.accent;
c = (((_e81 < e_1) ? _e68 : _e62) + ((_e86.xyz * k_8) * 0.12));
break;
}
case 3: {
float _e92 = ratio();
float _e101 = _group_0_binding_0_fs.photo.w;
float _e104 = fbm((((uv_12 * vec2(_e92, 1.0)) * 5.0) + vec2(_e101)));
float n_7 = (_e104 * 1.15);
float d_3 = (((e_1 * 1.2) - 0.1) - n_7);
vec3 _e112 = c;
vec4 _e119 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e112, lisse(-0.01, 0.01, d_3)) + ((_e119.xyz * exp((-(abs(d_3)) * 45.0))) * 1.2));
break;
}
case 5: {
float x_2 = ((floor((uv_12.x * 56.0)) + 0.5) / 56.0);
float _e144 = band((abs(((x_2 * 2.0) - 1.0)) * 0.9));
float _e163 = hash(vec2((x_2 * 90.0), 2.0));
float d_4 = ((((uv_12.y - 1.06) + (e_1 * 1.16)) + (k_8 * ((0.5 * _e144) - 0.12))) + ((0.03 * k_8) * _e163));
vec3 _e166 = c;
float _e170 = _group_0_binding_0_fs.size.y;
vec3 _e176 = tint(x_2);
c = (mix(_e62, _e166, clamp((d_4 * _e170), 0.0, 1.0)) + (((_e176 * exp((-(abs(d_4)) * 70.0))) * k_8) * 0.9));
break;
}
case 4: {
float d_5 = ((((e_1 * 1.2) - 0.1) - (uv_12.x * 0.8)) - (uv_12.y * 0.2));
vec3 _e199 = c;
vec4 _e206 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e199, lisse(-0.02, 0.02, d_5)) + ((mix(_e206.xyz, vec3(1.0), 0.4) * exp((-(abs(d_5)) * 30.0))) * 0.8));
break;
}
case 6: {
break;
}
default: {
vec3 _e221 = c;
c = mix(_e62, _e221, e_1);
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
c = (_e223 + (_e224 * (_e242 ? e_1 : 1.0)));
vec3 _e247 = c;
float _e249 = vignette(uv_12, 0.35);
vec4 _e251 = dither((_e247 * _e249), uv_12);
_fs2p_location0 = _e251;
return;
}
