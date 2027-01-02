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
struct Pose {
vec2 hip;
vec2 neck;
vec2 head;
vec2 hand;
vec2 off;
vec2 front;
vec2 back;
float blade;
};
struct Look {
vec3 coat;
vec3 rim;
vec3 cloth;
vec3 blade;
};
struct Hues {
vec3 sky;
vec3 low;
vec3 disc;
vec3 far;
vec3 near;
vec3 hot;
};
const float TAU = 6.2831855;
const vec3 BLUES = vec3(0.58, 0.8, 1.2);
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
uniform highp sampler3D _group_0_binding_1_fs;
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f = (clamp(x, 0.0, 1.0) * 63.0);
uint i_14 = uint(f);
uint j = min((i_14 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_14 / 4u)][(i_14 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f));
}
float hash(vec2 p_1) {
uint h = 0u;
uvec2 q = uvec2(ivec2(floor((p_1 * 16.0))));
h = ((q.x * 1597334677u) ^ (q.y * 3812015801u));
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
float noise(vec2 p_2) {
vec2 i_15 = floor(p_2);
vec2 f_1 = fract(p_2);
vec2 s_3 = ((f_1 * f_1) * (vec2(3.0) - (2.0 * f_1)));
float _e10 = hash(i_15);
float _e15 = hash((i_15 + vec2(1.0, 0.0)));
float _e22 = hash((i_15 + vec2(0.0, 1.0)));
float _e27 = hash((i_15 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_3.x), mix(_e22, _e27, s_3.x), s_3.y);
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
mat2x2 rot(float a) {
return mat2x2(vec2(cos(a), sin(a)), vec2(-(sin(a)), cos(a)));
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
vec2 q_1 = ((abs(p_3) - half_) + vec2(r));
return ((length(max(q_1, vec2(0.0))) + min(max(q_1.x, q_1.y), 0.0)) - r);
}
vec2 hash2_(vec2 p_4) {
uint h_1 = 0u;
uvec2 q_2 = uvec2(ivec2(floor(((p_4 + vec2(0.5)) * 16.0))));
h_1 = ((q_2.x * 1597334677u) ^ (q_2.y * 3812015801u));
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
float slip(float a_1, float b, float x_1) {
float t_5 = clamp(((x_1 - a_1) / (b - a_1)), 0.0, 1.0);
return ((t_5 * t_5) * (3.0 - (2.0 * t_5)));
}
float zigzag(float x_2, float s) {
float i_16 = floor(x_2);
float _e4 = hash(vec2(i_16, s));
float _e8 = hash(vec2((i_16 + 1.0), s));
return (mix(_e4, _e8, (x_2 - i_16)) - 0.5);
}
float ink(float d, float w) {
return lisse(w, -(w), d);
}
float posed(float n, float t_1) {
return ((floor((((t_1 * 24.0) / n) + 0.001)) * n) / 24.0);
}
float hitstop(float t_2, float frames) {
float h_5 = (frames / 60.0);
if ((t_2 < h_5)) {
return 0.0;
}
return (t_2 - (h_5 * exp((-((t_2 - h_5)) * 5.0))));
}
vec2 jolt(float t_3, float fall) {
vec2 _e7 = hash2_(vec2(floor((t_3 * 24.0)), 41.0));
return ((_e7 - vec2(0.5)) * exp((-(t_3) * fall)));
}
float needles(vec2 p_5, float n_1, float r0_, float seed) {
float l = length(p_5);
float a_6 = (((atan(p_5.y, p_5.x) / TAU) + 0.5) * n_1);
vec2 _e15 = hash2_(vec2(floor(a_6), seed));
float from = (r0_ * (0.7 + (0.95 * _e15.x)));
if ((l < from)) {
return 0.0;
}
float w_1 = ((0.08 + (0.36 * _e15.y)) * min(((l - from) / ((0.45 * r0_) + 0.12)), 1.0));
float _e47 = px();
float _e48 = ink(((((abs((fract(a_6) - 0.5)) - w_1) * TAU) * l) / n_1), _e47);
return _e48;
}
float splat(vec2 p_6, float r_1, float k_1, float seed_1) {
bool local = false;
bool local_1 = false;
float l_1 = (length(p_6) / r_1);
if (!((l_1 > 1.1))) {
local = (k_1 <= 0.0);
} else {
local = true;
}
bool _e14 = local;
if (!(_e14)) {
local_1 = (k_1 >= 1.0);
} else {
local_1 = true;
}
bool _e21 = local_1;
if (_e21) {
return 0.0;
}
float a_7 = (((atan(p_6.y, p_6.x) / TAU) + 0.5) * 19.0);
vec2 _e34 = hash2_(vec2(floor(a_7), seed_1));
float head = ((0.42 + (0.58 * _e34.x)) * (1.0 - pow((1.0 - min((k_1 * 1.5), 1.0)), 3.0)));
float tail = (head * lisse(0.1, 1.0, k_1));
float x_6 = clamp(((l_1 - tail) / max((head - tail), 0.01)), 0.0, 1.0);
float w_2 = (((0.12 + (0.3 * _e34.y)) * sin((3.14159 * pow(x_6, 1.7)))) * (1.0 - (0.5 * k_1)));
float e = max(((((abs((fract(a_7) - 0.5)) - w_2) * TAU) * l_1) / 19.0), max((l_1 - head), (tail - l_1)));
float _e93 = px();
float _e94 = ink((e * r_1), _e93);
return _e94;
}
float streaks(vec2 p_7, float rows, float seed_2, float wet) {
float out_ = 0.0;
int i = 0;
bool local_2 = false;
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e105 = i;
i = (_e105 + 1);
}
loop_init = false;
int _e8 = i;
if ((_e8 < 2)) {
} else {
break;
}
{
int _e13 = i;
int _e20 = i;
float y = (((p_7.y * rows) * (1.0 + (0.7 * float(_e13)))) + (float(_e20) * 0.37));
float id = floor(y);
int _e26 = i;
vec2 _e32 = hash2_(vec2(id, (seed_2 + (float(_e26) * 9.0))));
if ((_e32.x < 0.42)) {
continue;
}
vec2 _e39 = hash2_(vec2(id, (seed_2 + 31.0)));
float a_8 = (_e39.x * 0.45);
float x_7 = ((p_7.x - a_8) / (0.25 + (0.75 * _e32.y)));
if (!((x_7 < 0.0))) {
local_2 = (x_7 > 1.0);
} else {
local_2 = true;
}
bool _e59 = local_2;
if (_e59) {
continue;
}
float w_3 = (((0.14 + (0.3 * _e39.y)) * pow((1.0 - x_7), 0.6)) * lisse(0.0, 0.05, x_7));
float _e81 = noise(vec2(((p_7.x * 7.0) + id), (y * 9.0)));
float dry = step(_e81, (1.15 - (x_7 * (1.25 - wet))));
float _e88 = out_;
out_ = max(_e88, ((lisse(0.06, -0.02, (abs((fract(y) - 0.5)) - w_3)) * dry) * (0.85 - (0.45 * x_7))));
}
}
float _e107 = out_;
return _e107;
}
vec4 puffs(vec3 p_8) {
vec4 _e4 = textureLod(_group_0_binding_1_fs, vec3(p_8), 0.0);
return _e4;
}
float grain(vec2 pos) {
return fract((52.982918 * fract(dot(pos, vec2(0.06711056, 0.00583715)))));
}
float mie(float c_2, float g) {
float k_8 = ((1.0 + (g * g)) - ((2.0 * g) * c_2));
return ((0.0796 * (1.0 - (g * g))) / (k_8 * sqrt(k_8)));
}
float mass(vec3 p_9, float full, vec3 wind) {
vec4 _e8 = puffs(((p_9 * 0.155) + (wind * 0.155)));
float d_4 = clamp(((((0.55 * _e8.x) + (0.45 * _e8.w)) - (1.0 - full)) / max(full, 0.05)), 0.0, 1.0);
if ((d_4 <= 0.0)) {
return 0.0;
}
vec4 _e38 = puffs((((p_9 * 0.43) + (wind * 0.62)) + vec3(0.3, 0.1, 0.7)));
return clamp(((d_4 - ((1.0 - _e38.y) * 0.42)) / 0.58), 0.0, 1.0);
}
Pose blend(Pose a_2, Pose b_1, float k_2) {
return Pose(mix(a_2.hip, b_1.hip, k_2), mix(a_2.neck, b_1.neck, k_2), mix(a_2.head, b_1.head, k_2), mix(a_2.hand, b_1.hand, k_2), mix(a_2.off, b_1.off, k_2), mix(a_2.front, b_1.front, k_2), mix(a_2.back, b_1.back, k_2), mix(a_2.blade, b_1.blade, k_2));
}
float limb(vec2 p_10, vec2 a_3, vec2 b_2, float ra, float rb) {
vec2 e_1 = (b_2 - a_3);
float h_6 = clamp((dot((p_10 - a_3), e_1) / max(dot(e_1, e_1), 1e-6)), 0.0, 1.0);
return (length(((p_10 - a_3) - (e_1 * h_6))) - mix(ra, rb, h_6));
}
vec2 joint(vec2 a_4, vec2 b_3, float len, float side) {
vec2 e_2 = (b_3 - a_4);
float d_5 = min(length(e_2), (len * 1.99));
float h_7 = sqrt(max(((len * len) - ((d_5 * d_5) * 0.25)), 0.0));
return (((a_4 + b_3) * 0.5) + (((vec2(-(e_2.y), e_2.x) / vec2(max(length(e_2), 0.0001))) * h_7) * side));
}
Pose guard(float k_3) {
float _e3 = _group_0_binding_0_fs.time;
float _e12 = _group_0_binding_0_fs.bass;
float b_4 = ((0.01 * sin(((_e3 * 2.4) + k_3))) + (0.012 * _e12));
return Pose(vec2(0.0, (0.455 - b_4)), vec2(0.045, (0.775 - (b_4 * 1.4))), vec2(0.085, (0.885 - (b_4 * 1.5))), vec2(0.235, (0.6 + b_4)), vec2(0.18, (0.565 + b_4)), vec2(0.215, 0.02), vec2(-0.215, 0.02), (1.02 + (2.0 * b_4)));
}
Pose windup() {
return Pose(vec2(-0.075, 0.405), vec2(-0.105, 0.725), vec2(-0.06, 0.835), vec2(-0.16, 0.88), vec2(-0.11, 0.85), vec2(0.225, 0.02), vec2(-0.3, 0.02), 2.55);
}
Pose slash() {
return Pose(vec2(0.08, 0.345), vec2(0.285, 0.6), vec2(0.375, 0.68), vec2(0.52, 0.42), vec2(0.455, 0.4), vec2(0.42, 0.02), vec2(-0.42, 0.03), -0.55);
}
Pose stagger() {
return Pose(vec2(-0.08, 0.42), vec2(-0.205, 0.73), vec2(-0.235, 0.85), vec2(0.09, 0.76), vec2(0.04, 0.72), vec2(0.215, 0.05), vec2(-0.29, 0.02), 1.95);
}
Pose runner(float t_4) {
float a_9 = (t_4 * TAU);
float s_4 = sin(a_9);
float c_10 = cos(a_9);
float up = (0.03 * abs(s_4));
return Pose(vec2(0.0, (0.455 + up)), vec2(0.13, (0.755 + up)), vec2(0.2, (0.85 + up)), vec2((0.11 - (0.21 * c_10)), ((0.545 + (0.09 * abs(c_10))) + up)), vec2((0.11 + (0.23 * c_10)), ((0.555 + (0.1 * abs(c_10))) + up)), vec2((0.33 * c_10), ((0.03 + (0.23 * max(-(s_4), 0.0))) + (0.06 * max(-(c_10), 0.0)))), vec2((-0.33 * c_10), ((0.03 + (0.23 * max(s_4, 0.0))) + (0.06 * max(c_10, 0.0)))), 0.0);
}
float body(vec2 p_11, Pose k_4, float wind_1) {
float d_1 = 0.0;
int i_1 = 0;
vec2 shoulder = (k_4.neck - vec2(0.0, 0.045));
d_1 = (length(((p_11 - k_4.head) * vec2(1.05, 0.95))) - 0.06);
float _e18 = d_1;
float _e34 = limb(p_11, (k_4.head + vec2(-0.03, 0.02)), (k_4.head + vec2((-0.085 + (0.03 * wind_1)), 0.005)), 0.046, 0.01);
d_1 = min(_e18, _e34);
float _e36 = d_1;
float _e41 = limb(p_11, k_4.neck, k_4.head, 0.03, 0.03);
d_1 = min(_e36, _e41);
float _e43 = d_1;
float _e47 = limb(p_11, k_4.hip, shoulder, 0.068, 0.082);
d_1 = min(_e43, _e47);
vec2 _e52 = joint(shoulder, k_4.hand, 0.165, -1.0);
vec2 _e56 = joint(shoulder, k_4.off, 0.165, -1.0);
float _e57 = d_1;
float _e60 = limb(p_11, shoulder, _e52, 0.042, 0.032);
float _e64 = limb(p_11, _e52, k_4.hand, 0.036, 0.022);
d_1 = min(_e57, min(_e60, _e64));
float _e67 = d_1;
float _e70 = limb(p_11, shoulder, _e56, 0.042, 0.03);
float _e74 = limb(p_11, _e56, k_4.off, 0.034, 0.022);
d_1 = min(_e67, min(_e70, _e74));
vec2 _e81 = joint(k_4.hip, k_4.front, 0.245, 1.0);
vec2 _e86 = joint(k_4.hip, k_4.back, 0.245, 1.0);
float _e87 = d_1;
float _e91 = limb(p_11, k_4.hip, _e81, 0.066, 0.046);
float _e95 = limb(p_11, _e81, k_4.front, 0.044, 0.026);
d_1 = min(_e87, min(_e91, _e95));
float _e98 = d_1;
float _e102 = limb(p_11, k_4.hip, _e86, 0.066, 0.046);
float _e106 = limb(p_11, _e86, k_4.back, 0.044, 0.026);
d_1 = min(_e98, min(_e102, _e106));
float _e109 = d_1;
float _e118 = limb(p_11, k_4.front, (k_4.front + vec2(0.055, -0.008)), 0.026, 0.016);
float _e127 = limb(p_11, k_4.back, (k_4.back + vec2(0.055, -0.008)), 0.026, 0.016);
d_1 = min(_e109, min(_e118, _e127));
float w_4 = (min(abs(wind_1), 1.8) * sign(wind_1));
float _e138 = _group_0_binding_0_fs.time;
float _e139 = posed(2.0, _e138);
float flap = ((0.018 * sin((_e139 * 9.0))) * w_4);
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e195 = i_1;
i_1 = (_e195 + 1);
}
loop_init_1 = false;
int _e148 = i_1;
if ((_e148 < 3)) {
} else {
break;
}
{
int _e151 = i_1;
float j_1 = float(_e151);
vec2 a_10 = (k_4.hip + vec2(((0.03 * (1.0 - j_1)) - 0.01), (0.03 - (0.01 * j_1))));
float _e166 = d_1;
float _e192 = limb(p_11, a_10, (k_4.hip + vec2((((0.05 + (0.095 * j_1)) * w_4) - 0.02), ((-0.225 + ((0.035 + (0.05 * j_1)) * abs(w_4))) + (flap * j_1)))), (0.07 - (0.01 * j_1)), 0.012);
d_1 = min(_e166, _e192);
}
}
float _e197 = d_1;
return _e197;
}
float scarf(vec2 p_12, Pose k_5, float wind_2, float seed_3) {
vec2 a_5 = vec2(0.0);
float d_2 = 0.0;
int i_2 = 1;
float _e7 = _group_0_binding_0_fs.time;
float _e8 = posed(2.0, _e7);
a_5 = (k_5.neck + vec2(-0.02, 0.0));
vec2 _e15 = a_5;
float _e23 = limb(p_12, _e15, (k_5.neck + vec2(0.05, 0.005)), 0.036, 0.034);
d_2 = _e23;
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e69 = i_2;
i_2 = (_e69 + 1);
}
loop_init_2 = false;
int _e27 = i_2;
if ((_e27 < 6)) {
} else {
break;
}
{
int _e30 = i_2;
float j_2 = float(_e30);
vec2 _e32 = a_5;
vec2 b_5 = (_e32 + vec2((0.082 * wind_2), (((0.03 * sin((((_e8 * 6.0) - (j_2 * 1.2)) + seed_3))) + 0.012) - (0.03 * (1.0 - min(abs(wind_2), 1.0))))));
float _e56 = d_2;
vec2 _e57 = a_5;
float _e66 = limb(p_12, _e57, b_5, (0.03 - (0.003 * j_2)), (0.028 - (0.0035 * j_2)));
d_2 = min(_e56, _e66);
a_5 = b_5;
}
}
float _e71 = d_2;
return _e71;
}
vec3 fighter(vec3 c0_, vec2 p0_, vec2 at, float s_1, float side_1, Pose k_6, float wind_3, Look o, bool armed, vec2 light, float flat_, vec3 plain) {
bool local_3 = false;
bool local_4 = false;
vec3 c_3 = vec3(0.0);
bool local_5 = false;
vec3 coat = vec3(0.0);
bool local_6 = false;
bool local_7 = false;
vec2 p_16 = (((p0_ - at) / vec2(s_1)) * vec2(side_1, 1.0));
if (!((abs(p_16.x) > 1.25))) {
local_3 = (p_16.y < -0.12);
} else {
local_3 = true;
}
bool _e29 = local_3;
if (!(_e29)) {
local_4 = (p_16.y > 1.55);
} else {
local_4 = true;
}
bool _e37 = local_4;
if (_e37) {
return c0_;
}
float _e38 = px();
float f_2 = (_e38 / s_1);
c_3 = c0_;
if (armed) {
vec2 d_6 = vec2(cos(k_6.blade), sin(k_6.blade));
vec2 tip = (k_6.hand + (d_6 * 0.62));
float _e56 = limb(p_16, (k_6.hand + (d_6 * 0.07)), tip, 0.0105, 0.0035);
vec3 _e57 = c_3;
float _e60 = ink(_e56, f_2);
c_3 = mix(_e57, mix(o.blade, plain, flat_), _e60);
vec3 _e62 = c_3;
float _e75 = limb(p_16, (k_6.hand - (d_6 * 0.07)), (k_6.hand + (d_6 * 0.05)), 0.012, 0.012);
float _e76 = ink(_e75, f_2);
c_3 = mix(_e62, mix(o.cloth, plain, flat_), _e76);
mat2x2 _e80 = rot(-(k_6.blade));
vec2 g_1 = (_e80 * ((p_16 - k_6.hand) - (d_6 * 0.062)));
vec3 _e87 = c_3;
float _e94 = box(g_1, vec2(0.007, 0.034), 0.004);
float _e95 = ink(_e94, f_2);
c_3 = mix(_e87, mix(o.rim, plain, flat_), _e95);
}
if ((abs(p_16.x) < 0.8)) {
local_5 = (p_16.y < 1.06);
} else {
local_5 = false;
}
bool _e107 = local_5;
if (_e107) {
float _e108 = body(p_16, k_6, wind_3);
if ((_e108 < f_2)) {
float _e110 = ink(_e108, f_2);
coat = plain;
if ((flat_ < 1.0)) {
vec2 l_2 = (light * vec2(side_1, 1.0));
float _e120 = body((p_16 + (l_2 * 0.022)), k_6, wind_3);
float _e122 = ink(-(_e120), f_2);
coat = mix(mix(o.coat, o.rim, _e122), plain, flat_);
}
vec3 _e127 = c_3;
vec3 _e128 = coat;
c_3 = mix(_e127, _e128, _e110);
}
}
float y_1 = (p_16.y - k_6.neck.y);
float x_8 = ((p_16.x - k_6.neck.x) * sign(wind_3));
if ((abs(y_1) < 0.3)) {
local_6 = (x_8 > -0.12);
} else {
local_6 = false;
}
bool _e148 = local_6;
if (_e148) {
local_7 = (x_8 < ((0.44 * abs(wind_3)) + 0.12));
} else {
local_7 = false;
}
bool _e158 = local_7;
if (_e158) {
float _e159 = scarf(p_16, k_6, wind_3, side_1);
vec3 _e160 = c_3;
float _e170 = ink(-((y_1 + 0.012)), (f_2 * 3.0));
float _e173 = ink(_e159, f_2);
c_3 = mix(_e160, mix(mix(o.cloth, (o.cloth * 0.55), _e170), plain, flat_), _e173);
}
vec3 _e175 = c_3;
return _e175;
}
float ridge(float x_3, float n_2, float h_2, float seed_4) {
float _e6 = noise(vec2((x_3 * n_2), seed_4));
float _e14 = zigzag(((x_3 * n_2) * 1.7), (seed_4 + 3.0));
float _e25 = noise(vec2(((x_3 * n_2) * 5.0), (seed_4 + 9.0)));
return (h_2 * (((0.55 * _e6) + (0.3 * abs(_e14))) + (0.15 * _e25)));
}
vec3 flat_cloud(vec3 c_4, vec2 p_13, vec2 at_1, float s_2, float seed_5, vec3 col) {
bool local_8 = false;
float d_3 = 0.0;
int i_3 = 0;
vec2 q_3 = ((p_13 - at_1) / vec2(s_2));
if (!((abs(q_3.x) > 1.25))) {
local_8 = (abs((q_3.y - 0.18)) > 0.22);
} else {
local_8 = true;
}
bool _e23 = local_8;
if (_e23) {
return c_4;
}
d_3 = max((abs((q_3.y - 0.045)) - 0.045), (abs(q_3.x) - 1.0));
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e73 = i_3;
i_3 = (_e73 + 1);
}
loop_init_3 = false;
int _e38 = i_3;
if ((_e38 < 6)) {
} else {
break;
}
{
int _e41 = i_3;
float j_3 = float(_e41);
vec2 _e44 = hash2_(vec2(j_3, seed_5));
float _e45 = d_3;
d_3 = min(_e45, max(((length((q_3 - vec2((-0.75 + (0.3 * j_3)), 0.0))) - 0.17) - ((0.2 * _e44.x) * (1.0 - (abs((j_3 - 2.5)) * 0.22)))), -(q_3.y)));
}
}
float _e75 = d_3;
float _e77 = px();
float _e78 = ink((_e75 * s_2), _e77);
return mix(c_4, col, _e78);
}
vec3 vivid(vec3 c_5, vec3 other) {
float m = max(max(c_5.x, c_5.y), c_5.z);
float s_5 = ((m - min(min(c_5.x, c_5.y), c_5.z)) / max(m, 0.05));
return mix(other, (c_5 / vec3(max(m, 0.05))), lisse(0.12, 0.4, s_5));
}
Hues hues() {
vec4 _e2 = _group_0_binding_0_fs.accent;
vec3 _e8 = vivid(_e2.xyz, vec3(0.3, 0.42, 1.0));
vec4 _e11 = _group_0_binding_0_fs.second;
vec3 _e17 = vivid(_e11.xyz, vec3(1.0, 0.45, 0.25));
return Hues(((_e8 * 0.2) + vec3(0.03, 0.015, 0.06)), ((_e17 * 0.66) + vec3(0.06, 0.02, 0.05)), mix(_e17, vec3(1.0, 0.93, 0.7), 0.62), (mix((_e17 * 0.26), (_e8 * 0.24), 0.45) + vec3(0.02, 0.0, 0.03)), ((_e8 * 0.045) + vec3(0.02, 0.012, 0.03)), mix(_e17, vec3(1.0, 0.55, 0.12), 0.5));
}
vec3 sky(vec2 p_14, Hues h_3, vec2 at_2, float r_2) {
vec3 c_6 = vec3(0.0);
float _e12 = _group_0_binding_0_fs.time;
float y_2 = (floor((((p_14.y + 0.5) + (0.05 * sin(((p_14.x * 3.0) + (_e12 * 0.05))))) * 5.0)) / 5.0);
c_6 = mix(h_3.low, h_3.sky, clamp((y_2 * 1.15), 0.0, 1.0));
vec3 _e34 = c_6;
c_6 = (_e34 * (1.0 - (0.35 * sin((clamp((y_2 * 1.15), 0.0, 1.0) * 3.14159)))));
float d_7 = length((p_14 - at_2));
vec3 _e50 = c_6;
vec3 _e51 = c_6;
float _e58 = px();
float _e61 = ink((d_7 - (r_2 * 1.36)), (_e58 * 2.0));
c_6 = mix(_e50, mix(_e51, h_3.disc, 0.22), _e61);
vec3 _e63 = c_6;
vec3 _e64 = c_6;
float _e71 = px();
float _e74 = ink((d_7 - (r_2 * 1.16)), (_e71 * 2.0));
c_6 = mix(_e63, mix(_e64, h_3.disc, 0.3), _e74);
vec3 _e76 = c_6;
float _e80 = _group_0_binding_0_fs.beat;
float _e86 = _group_0_binding_0_fs.look.y;
float _e92 = px();
float _e95 = ink((d_7 - r_2), (_e92 * 1.5));
return mix(_e76, (h_3.disc * (0.92 + ((0.1 * _e80) * _e86))), _e95);
}
vec3 duel(vec2 p0_1) {
vec2 p_15 = vec2(0.0);
bool local_9 = false;
bool local_10 = false;
vec3 c_7 = vec3(0.0);
int i_4 = 0;
int i_5 = 0;
bool local_11 = false;
float xa = 0.0;
float xb = 0.0;
Pose ka = Pose(vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), 0.0);
Pose kb = Pose(vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), 0.0);
Look la = Look(vec3(0.0), vec3(0.0), vec3(0.0), vec3(0.0));
Look lb = Look(vec3(0.0), vec3(0.0), vec3(0.0), vec3(0.0));
bool local_12 = false;
float fa = 0.0;
vec3 pa = vec3(0.0);
vec3 pb = vec3(0.0);
float fb = 0.0;
bool local_13 = false;
bool local_14 = false;
int i_6 = 5;
bool local_15 = false;
int i_7 = 0;
bool local_16 = false;
float _e1 = since();
float n_4 = _group_0_binding_0_fs.eye.x;
float _e9 = _group_0_binding_0_fs.eye.w;
bool first = (_e9 < 0.5);
float f_3 = _group_0_binding_0_fs.look.y;
float _e19 = _group_0_binding_0_fs.ahead.y;
float _e23 = _group_0_binding_0_fs.ahead.z;
float hard = (0.65 + (0.35 * max(_e19, _e23)));
float _e37 = hitstop(max((_e1 - 0.041666668), 0.0), (4.0 + (5.0 * hard)));
float _e39 = posed(2.0, _e37);
Hues _e40 = hues();
float _e41 = ratio();
float wide = (_e41 * 0.5);
bool left_first = ((int(n_4) % 2) == 0);
float who = (left_first ? -1.0 : 1.0);
float on = (first ? 0.0 : 1.0);
vec2 _e56 = jolt(_e1, 6.0);
vec2 shake = ((((_e56 * 0.05) * hard) * f_3) * on);
float _e71 = until();
float _e72 = slip(0.21, 0.0, _e71);
float push = (1.0 + ((((0.16 * exp((-(_e37) * 3.5))) * on) - (0.05 * _e72)) * f_3));
p_15 = (((p0_1 / vec2(push)) + shake) + vec2(0.0, 0.015));
vec2 contact = vec2((who * 0.02), (-0.3 + 0.235));
float _e95 = _group_0_binding_0_fs.time;
float pan = (_e95 * 0.012);
float frame = floor((_e1 * 24.0));
if ((on > 0.5)) {
local_9 = (_e1 < 0.16666667);
} else {
local_9 = false;
}
bool _e108 = local_9;
if (_e108) {
local_10 = (f_3 > 0.25);
} else {
local_10 = false;
}
bool struck = local_10;
vec2 _e115 = p_15;
float _e121 = _group_0_binding_0_fs.bass;
vec3 _e127 = sky(_e115, _e40, vec2(0.0, 0.02), (0.335 + ((0.01 * _e121) * f_3)));
c_7 = _e127;
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e176 = i_4;
i_4 = (_e176 + 1);
}
loop_init_4 = false;
int _e131 = i_4;
if ((_e131 < 5)) {
} else {
break;
}
{
int _e134 = i_4;
float j_4 = float(_e134);
float _e147 = ratio();
float x_9 = ((fract(((0.21 * j_4) + (pan * (0.5 + (0.2 * j_4))))) - 0.5) * (_e147 + 1.0));
vec3 _e151 = c_7;
vec2 _e152 = p_15;
float _e160 = hash(vec2(j_4, 2.0));
vec3 _e174 = flat_cloud(_e151, _e152, vec2(x_9, (0.1 + (0.075 * j_4))), (0.15 + (0.05 * _e160)), j_4, (mix(_e40.low, _e40.disc, (0.18 + (0.08 * j_4))) * 0.85));
c_7 = _e174;
}
}
vec3 _e178 = c_7;
float _e184 = p_15.y;
float _e188 = p_15.x;
float _e193 = ridge((_e188 + pan), 3.1, 0.22, 1.0);
float _e195 = px();
float _e196 = ink(((_e184 + 0.215) - _e193), _e195);
c_7 = mix(_e178, mix(_e40.far, _e40.low, 0.45), _e196);
vec3 _e198 = c_7;
float _e201 = p_15.y;
float _e205 = p_15.x;
float _e212 = ridge((_e205 + (pan * 2.0)), 4.7, 0.16, 5.0);
float _e214 = px();
float _e215 = ink(((_e201 + 0.265) - _e212), _e214);
c_7 = mix(_e198, _e40.far, _e215);
float _e220 = p_15.x;
float mound = ((-0.3 - 0.012) + (0.02 * cos((_e220 * 2.4))));
vec3 _e227 = c_7;
float _e230 = p_15.y;
float _e232 = px();
float _e233 = ink((_e230 - mound), _e232);
c_7 = mix(_e227, _e40.near, _e233);
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e330 = i_5;
i_5 = (_e330 + 1);
}
loop_init_5 = false;
int _e237 = i_5;
if ((_e237 < 2)) {
} else {
break;
}
{
int _e240 = i_5;
float j_5 = float(_e240);
float g_2 = (95.0 - (30.0 * j_5));
float _e248 = _group_0_binding_0_fs.time;
float _e252 = p_15.x;
float gust = ((0.35 + (0.3 * sin(((_e248 * 1.6) + (_e252 * 3.0))))) + ((0.5 * exp((-(_e37) * 2.5))) * on));
float _e270 = p_15.y;
float y_3 = (_e270 - mound);
float _e273 = p_15.x;
float x_10 = ((_e273 - ((y_3 * gust) * 1.1)) - ((y_3 * y_3) * 4.0));
float id_1 = floor((x_10 * g_2));
vec2 _e285 = hash2_(vec2(id_1, j_5));
float _e297 = band(_e285.y);
float tall = (((0.022 + (0.06 * _e285.x)) * (1.0 + (0.8 * j_5))) + ((0.02 * _e297) * f_3));
if ((y_3 > -0.01)) {
local_11 = (y_3 < tall);
} else {
local_11 = false;
}
bool _e308 = local_11;
if (_e308) {
vec3 _e309 = c_7;
c_7 = mix(_e309, (_e40.near * (1.0 + (0.9 * j_5))), lisse(0.5, 0.36, (abs((fract((x_10 * g_2)) - 0.5)) + ((0.42 * y_3) / tall))));
}
}
}
float _e334 = slip(0.1, 0.95, _e39);
float _e337 = until();
float _e338 = slip(0.20833333, 0.0625, _e337);
float _e341 = _group_0_binding_0_fs.time;
float home = (0.365 + (0.018 * sin((_e341 * 0.7))));
float next = -(who);
xa = (who * mix(0.12, home, (((_e334 * on) + 1.0) - on)));
float _e362 = slip(0.0, 0.25, _e37);
xb = (-(who) * mix((0.15 + (0.16 * _e362)), home, (((_e334 * on) + 1.0) - on)));
Pose _e374 = slash();
Pose _e376 = guard(1.0);
float _e379 = slip(0.3, 0.85, _e39);
Pose _e384 = blend(_e374, _e376, (((_e379 * on) + 1.0) - on));
ka = _e384;
Pose _e386 = stagger();
Pose _e388 = guard(4.0);
float _e391 = slip(0.35, 0.95, _e39);
Pose _e396 = blend(_e386, _e388, (((_e391 * on) + 1.0) - on));
kb = _e396;
if ((_e338 > 0.0)) {
Pose _e400 = kb;
Pose _e401 = windup();
Pose _e402 = blend(_e400, _e401, _e338);
kb = _e402;
float _e403 = xb;
xb = (_e403 + ((who * 0.0) - ((who * 0.03) * _e338)));
}
float _e413 = _group_0_binding_0_fs.time;
float gale = ((0.9 + (0.2 * sin((_e413 * 1.3)))) + ((1.2 * exp((-(_e37) * 2.0))) * on));
vec2 light_1 = vec2(0.0, 0.0);
vec3 _e451 = tint(1.0);
Look blue = Look(mix(_e40.near, vec3(0.05, 0.09, 0.19), 0.7), mix(_e40.disc, vec3(0.55, 0.85, 1.0), 0.45), mix(vec3(0.16, 0.62, 0.9), _e451, 0.4), vec3(0.92, 0.97, 1.0));
vec3 _e478 = tint(0.0);
Look red = Look(mix(_e40.near, vec3(0.17, 0.03, 0.05), 0.7), mix(_e40.disc, vec3(1.0, 0.7, 0.45), 0.45), mix(vec3(0.92, 0.18, 0.16), _e478, 0.4), vec3(1.0, 0.95, 0.88));
la = red;
lb = blue;
if (left_first) {
la = blue;
lb = red;
}
if (struck) {
local_12 = (frame == 1.0);
} else {
local_12 = false;
}
bool _e493 = local_12;
float flash = (_e493 ? 1.0 : 0.0);
vec3 dark = vec3(0.03, 0.02, 0.05);
vec3 paper = (mix(_e40.disc, vec3(1.0), 0.55) * 0.92);
pa = paper;
pb = paper;
fb = flash;
if (struck) {
local_13 = (frame >= 2.0);
} else {
local_13 = false;
}
bool _e518 = local_13;
if (_e518) {
vec2 _e519 = p_15;
vec2 q_4 = (_e519 - contact);
if ((frame < 3.0)) {
float _e526 = needles(q_4, 120.0, 0.1, n_4);
c_7 = mix(dark, _e40.hot, _e526);
pa = paper;
pb = paper;
} else {
float _e532 = needles(q_4, 84.0, 0.17, (n_4 + 2.0));
c_7 = mix(paper, dark, _e532);
pa = dark;
pb = mix(dark, _e40.hot, 0.55);
}
fa = 1.0;
fb = 1.0;
} else {
if ((on > 0.5)) {
float _e542 = p_15.x;
float _e543 = xa;
float _e554 = p_15.y;
float _e566 = streaks(vec2((((((_e542 - _e543) * who) * 0.9) - 0.02) - (_e37 * 0.6)), ((_e554 * 1.15) + 0.52)), 26.0, (n_4 + floor((_e37 * 12.0))), 0.35);
vec3 _e567 = c_7;
vec3 _e569 = la.cloth;
float _e583 = p_15.y;
float _e587 = p_15.y;
c_7 = mix(_e567, mix(_e569, vec3(1.0), 0.45), ((((_e566 * lisse(0.55, 0.1, _e37)) * lisse((-0.3 - 0.02), (-0.3 + 0.06), _e583)) * lisse(0.3, 0.1, _e587)) * 0.9));
}
}
vec3 _e595 = c_7;
vec2 _e596 = p_15;
float _e597 = xb;
Pose _e599 = kb;
Look _e603 = lb;
float _e609 = fb;
vec3 _e610 = pb;
vec3 _e611 = fighter(_e595, _e596, vec2(_e597, -0.3), 0.42, who, _e599, (-(gale) * 0.8), _e603, true, vec2((who * 0.55), 0.85), _e609, _e610);
c_7 = _e611;
if (struck) {
local_14 = (frame >= 2.0);
} else {
local_14 = false;
}
bool _e622 = local_14;
float ghost = ((exp((-(_e39) * 5.0)) * on) * (_e622 ? 0.0 : 1.0));
bool loop_init_6 = true;
while(true) {
if (!loop_init_6) {
int _e675 = i_6;
i_6 = (_e675 - 1);
}
loop_init_6 = false;
int _e629 = i_6;
if ((_e629 > 0)) {
} else {
break;
}
{
int _e632 = i_6;
float j_6 = float(_e632);
float g_3 = (ghost * pow(0.72, j_6));
if ((g_3 > 0.03)) {
vec3 _e639 = c_7;
vec2 _e640 = p_15;
float _e641 = xa;
Pose _e653 = ka;
Look _e655 = la;
vec3 _e664 = la.cloth;
vec3 _e669 = fighter(_e639, _e640, vec2((_e641 + (((who * 0.085) * j_6) * (0.6 + (0.4 * ghost)))), -0.3), 0.42, -(who), _e653, -1.6, _e655, false, vec2((-(who) * 0.55), 0.85), 1.0, mix(_e664, _e40.hot, (j_6 / 5.0)));
vec3 _e670 = c_7;
c_7 = mix(_e670, _e669, (g_3 * 0.85));
}
}
}
vec3 _e677 = c_7;
vec2 _e678 = p_15;
float _e679 = xa;
Pose _e682 = ka;
Look _e684 = la;
float _e691 = fa;
vec3 _e692 = pa;
vec3 _e693 = fighter(_e677, _e678, vec2(_e679, -0.3), 0.42, -(who), _e682, -(gale), _e684, true, vec2((-(who) * 0.55), 0.85), _e691, _e692);
c_7 = _e693;
if ((on > 0.5)) {
vec2 _e696 = p_15;
float _e697 = xa;
vec2 q_5 = (((_e696 - vec2(_e697, -0.3)) - vec2((-(who) * 0.1), 0.27)) * vec2(-(who), 1.0));
if ((_e1 < 0.20833333)) {
float l_3 = length(q_5);
float a_11 = atan(q_5.y, q_5.x);
float k_9 = ((a_11 + 0.75) / 2.95);
float w_5 = ((0.09 * sin((3.14159 * clamp(k_9, 0.0, 1.0)))) * (1.0 - (0.18 * frame)));
float d_8 = max((abs((l_3 - 0.3)) - w_5), (max(-(k_9), (k_9 - 1.0)) * 0.3));
vec3 _e745 = la.cloth;
if (struck) {
local_15 = (frame >= 2.0);
} else {
local_15 = false;
}
bool _e759 = local_15;
vec3 arc = (_e759 ? ((frame >= 3.0) ? _e40.hot : paper) : mix(_e745, vec3(1.0), 0.55));
vec3 _e761 = c_7;
float _e762 = px();
float _e763 = ink(d_8, _e762);
c_7 = mix(_e761, arc, _e763);
vec3 _e765 = c_7;
float _e773 = px();
float _e774 = ink((d_8 + (w_5 * 0.9)), _e773);
c_7 = mix(_e765, vec3(0.96, 0.96, 0.96), (_e774 * step(frame, 1.5)));
}
float k_10 = ((_e1 - 0.125) / 0.25);
vec3 _e783 = c_7;
vec2 _e785 = p_15;
float _e789 = splat((_e785 - contact), (0.26 * hard), k_10, n_4);
c_7 = mix(_e783, _e40.near, _e789);
vec3 _e791 = c_7;
vec2 _e792 = p_15;
float _e798 = splat((_e792 - contact), (0.215 * hard), (k_10 * 1.04), n_4);
c_7 = mix(_e791, paper, _e798);
}
float _e803 = _group_0_binding_0_fs.time;
float _e804 = posed(3.0, _e803);
bool loop_init_7 = true;
while(true) {
if (!loop_init_7) {
int _e885 = i_7;
i_7 = (_e885 + 1);
}
loop_init_7 = false;
int _e807 = i_7;
if ((_e807 < 14)) {
float _e812 = fa;
local_16 = (_e812 < 1.0);
} else {
local_16 = false;
}
bool _e816 = local_16;
if (_e816) {
} else {
break;
}
{
int _e817 = i_7;
float j_7 = float(_e817);
vec2 a_12 = fract((vec2(0.7549, 0.5698) * (j_7 + 1.0)));
float _e837 = ratio();
float x_11 = ((fract((a_12.x + (_e804 * (0.05 + (0.05 * a_12.y))))) - 0.5) * (_e837 + 0.2));
float y_4 = ((0.42 - (fract((a_12.y + (_e804 * 0.045))) * 0.85)) + (0.03 * sin(((_e804 * 2.0) + j_7))));
vec2 _e857 = p_15;
vec2 o_1 = (_e857 - vec2(x_11, y_4));
if ((dot(o_1, o_1) > 0.00012)) {
continue;
}
mat2x2 _e866 = rot(((_e804 * 2.0) + j_7));
vec2 q_6 = (_e866 * o_1);
vec3 _e868 = c_7;
float _e877 = px();
float _e878 = ink((length((q_6 * vec2(1.0, 2.4))) - 0.0085), _e877);
float _e879 = fa;
c_7 = mix(_e868, _e40.hot, (_e878 * (1.0 - _e879)));
}
}
vec3 _e887 = c_7;
return _e887;
}
float firs(float x_4, float n_3, float seed_6) {
float h_4 = 0.0;
int i_8 = -1;
bool loop_init_8 = true;
while(true) {
if (!loop_init_8) {
int _e63 = i_8;
i_8 = (_e63 + 1);
}
loop_init_8 = false;
int _e7 = i_8;
if ((_e7 < 2)) {
} else {
break;
}
{
int _e12 = i_8;
float k_11 = (floor((x_4 * n_3)) + float(_e12));
vec2 _e16 = hash2_(vec2(k_11, seed_6));
float c_11 = (((k_11 + 0.5) + ((_e16.x - 0.5) * 0.7)) / n_3);
float tall_1 = (((0.55 + (0.75 * _e16.y)) / n_3) * 2.1);
float e_3 = abs((x_4 - c_11));
float y_5 = (1.0 - (e_3 / (tall_1 * 0.24)));
if ((y_5 > 0.0)) {
float _e43 = h_4;
h_4 = max(_e43, (tall_1 * (y_5 + ((0.085 * ((abs((fract((y_5 * 6.0)) - 0.5)) * 2.0) - 0.5)) * (1.0 - y_5)))));
}
}
}
float _e65 = h_4;
return _e65;
}
vec3 valley(vec2 p0_2, vec2 pos_1) {
vec3 c_8 = vec3(0.0);
float deep = 5.2;
int i_9 = 0;
float top = 0.0;
bool local_17 = false;
bool local_18 = false;
vec3 through = vec3(1.0);
vec3 air = vec3(0.0);
int i_10 = 0;
bool local_19 = false;
Hues _e2 = hues();
float f_4 = _group_0_binding_0_fs.look.y;
float _e7 = ratio();
float wide_1 = (_e7 * 0.5);
float _e10 = since();
float _e13 = _group_0_binding_0_fs.time;
float _e21 = _group_0_binding_0_fs.time;
vec2 p_17 = (p0_2 + vec2((0.012 * sin((_e13 * 0.11))), (0.006 * sin((_e21 * 0.17)))));
float _e31 = _group_0_binding_0_fs.time;
float pan_1 = (_e31 * 0.006);
vec2 moon = vec2((-(wide_1) * 0.42), 0.235);
vec2 foot = vec2((wide_1 * 0.4), -0.04);
vec2 lamp = (foot + vec2(0.0, 0.262));
float _e54 = _group_0_binding_0_fs.eye.w;
float hit = (exp((-(_e10) * 1.6)) * ((_e54 < 0.5) ? 0.0 : 1.0));
float _e63 = _group_0_binding_0_fs.time;
float _e69 = _group_0_binding_0_fs.eye.x;
float spin = ((_e63 * 0.42) + (0.9 * ((_e69 + 1.0) - exp((-(_e10) * 2.2)))));
c_8 = mix((_e2.low * 0.7), (_e2.sky * 0.9), lisse(-0.15, 0.5, p_17.y));
float md = length((p_17 - moon));
vec3 _e94 = c_8;
float _e98 = px();
float _e99 = ink((md - 0.062), _e98);
c_8 = (mix(_e94, _e2.disc, _e99) + ((_e2.disc * 0.2) * exp((-(md) * 7.0))));
bool loop_init_9 = true;
while(true) {
if (!loop_init_9) {
int _e319 = i_9;
i_9 = (_e319 + 1);
}
loop_init_9 = false;
int _e114 = i_9;
if ((_e114 < 5)) {
} else {
break;
}
{
int _e117 = i_9;
float j_8 = float(_e117);
float x_12 = ((p_17.x + (pan_1 * (1.0 + (1.6 * j_8)))) + (j_8 * 3.7));
float n_5 = (21.0 - (3.6 * j_8));
float _e149 = noise(vec2((x_12 * (1.5 - (0.1 * j_8))), (j_8 * 7.0)));
float base = ((0.03 - (0.108 * j_8)) + ((0.115 - (0.012 * j_8)) * (_e149 - 0.35)));
top = base;
if ((p_17.y < ((base + (2.5 / n_5)) + 0.01))) {
local_17 = (p_17.y > (base - 0.01));
} else {
local_17 = false;
}
bool _e169 = local_17;
if (_e169) {
float _e170 = top;
float _e175 = firs(x_12, n_5, ((j_8 * 11.0) + 3.0));
top = (_e170 + (_e175 * 0.82));
}
int _e179 = i_9;
if ((_e179 == 2)) {
vec2 q_7 = (p_17 - foot);
float w_6 = (0.022 - (0.03 * q_7.y));
float tower = max((abs(q_7.x) - w_6), max((q_7.y - 0.235), (-(q_7.y) - 0.16)));
float _e208 = box((q_7 - vec2(0.0, 0.24)), vec2(0.024, 0.005), 0.001);
float cap = min(_e208, max(((abs(q_7.x) - 0.02) + (0.55 * max((q_7.y - 0.285), 0.0))), max((0.283 - q_7.y), (q_7.y - 0.322))));
float _e238 = box((q_7 - vec2(0.0, 0.263)), vec2(0.012, 0.02), 0.002);
float _e240 = px();
float _e241 = ink(min(tower, cap), _e240);
if (!((_e241 > 0.0))) {
local_18 = (_e238 < 0.0);
} else {
local_18 = true;
}
bool _e250 = local_18;
if (_e250) {
vec3 _e251 = c_8;
c_8 = mix(_e251, mix((_e2.near * 1.7), vec3(0.217, 0.21000001, 0.217), (step(0.5, fract(((q_7.y * 12.0) + 0.2))) * step(q_7.y, 0.235))), _e241);
vec3 _e273 = c_8;
float _e281 = px();
float _e282 = ink(_e238, _e281);
c_8 = mix(_e273, (mix(_e2.disc, vec3(1.0), 0.6) * 1.1), (_e282 * (1.0 - _e241)));
float _e287 = deep;
deep = ((_e241 > 0.5) ? 2.7 : _e287);
}
}
float _e293 = top;
float _e295 = px();
float _e296 = ink((p_17.y - _e293), _e295);
if ((_e296 > 0.0)) {
vec3 _e299 = c_8;
c_8 = mix(_e299, mix((_e2.far * 0.75), (_e2.near * 0.75), (j_8 / 4.0)), _e296);
float _e310 = deep;
deep = mix(_e310, (4.4 - (0.62 * j_8)), step(0.5, _e296));
}
}
}
float _e323 = _group_0_binding_0_fs.time;
float _e329 = _group_0_binding_0_fs.eye.x;
float _e344 = _group_0_binding_0_fs.time;
float _e350 = _group_0_binding_0_fs.time;
vec3 wind_4 = vec3((((_e323 * 0.06) + (0.16 * _e329)) + (0.16 * (1.0 - exp((-(_e10) * 0.8))))), (-(_e344) * 0.012), (_e350 * 0.03));
vec3 ray = normalize(vec3((p_17 * 0.95), 1.0));
float long_ = ((5.0 - 0.9) / float(13));
float _e365 = grain(pos_1);
vec3 feu = vec3(((lamp.x * 0.95) * 2.75), ((lamp.y * 0.95) * 2.75), 2.75);
vec3 way = normalize(vec3(cos(spin), -0.05, (sin(spin) * 0.9)));
float _e401 = _group_0_binding_0_fs.level1_.x;
vec3 fire = (mix(_e2.disc, vec3(1.0, 0.93, 0.78), 0.5) * ((0.75 + ((0.6 * _e401) * f_4)) + ((1.1 * hit) * f_4)));
vec3 to_moon = normalize(vec3((moon * 0.95), 1.0));
float _e419 = mie(dot(ray, to_moon), 0.72);
float halo = (_e419 * 1.5);
vec3 sky_1 = ((mix(mix(_e2.low, _e2.sky, 0.45), _e2.disc, 0.16) * 0.95) + vec3(0.05));
bool loop_init_10 = true;
while(true) {
if (!loop_init_10) {
int _e576 = i_10;
i_10 = (_e576 + 1);
}
loop_init_10 = false;
int _e436 = i_10;
if ((_e436 < 13)) {
} else {
break;
}
{
int _e438 = i_10;
float z = (0.9 + ((float(_e438) + _e365) * long_));
float _e443 = deep;
if (!((z > _e443))) {
float _e449 = through.y;
local_19 = (_e449 < 0.02);
} else {
local_19 = true;
}
bool _e453 = local_19;
if (_e453) {
break;
}
vec3 q_8 = (ray * (z / ray.z));
float _e459 = _group_0_binding_0_fs.bass;
float high = lisse((0.42 + ((0.1 * _e459) * f_4)), -0.6, (q_8.y / (0.55 + (0.16 * z))));
float _e482 = mass((q_8 * vec3(0.75, 1.15, 0.9)), (0.2 + (0.62 * high)), wind_4);
float _e487 = deep;
float d_9 = ((((_e482 * 2.1) + 0.055) * lisse(0.0, 0.5, (_e487 - z))) * lisse(0.9, (0.9 + 0.6), z));
vec3 take = exp((((-(d_9) * long_) * 1.7) * mix(vec3(1.0), BLUES, 0.4)));
vec3 o_2 = (q_8 - feu);
float away = length(o_2);
float cone = (dot(o_2, way) / max(away, 0.001));
float back = -(cone);
float ray_1 = (exp((-(max((1.0 - cone), 0.0)) * 190.0)) + exp((-(max((1.0 - back), 0.0)) * 190.0)));
vec3 lit = (fire * (((ray_1 * 9.0) / (0.45 + (0.5 * away))) + (0.1 / (0.1 + (away * away)))));
vec3 _e546 = air;
vec3 _e547 = through;
float _e562 = mie(dot(ray, way), 0.5);
air = (_e546 + ((_e547 * (vec3(1.0) - take)) * (((_e2.disc * halo) + (sky_1 * vec3(0.811, 0.90999997, 1.09))) + (lit * (0.5 + ((0.5 * _e562) * 6.0))))));
vec3 _e573 = through;
through = (_e573 * take);
}
}
vec3 _e578 = c_8;
vec3 _e579 = through;
vec3 _e581 = air;
c_8 = ((_e578 * _e579) + _e581);
float d_10 = length((p_17 - lamp));
vec3 _e585 = c_8;
vec3 _e600 = through;
return (_e585 + ((fire * ((exp((-(d_10) * 30.0)) * 0.55) + (0.05 * exp((-(d_10) * 7.0))))) * _e600));
}
float notch_roof(float x_5) {
float i_17 = floor(x_5);
vec2 _e4 = hash2_(vec2(i_17, 77.0));
float e_4 = fract(x_5);
return ((_e4.x + ((_e4.y > 0.6) ? (0.5 * (1.0 - (2.0 * abs((e_4 - 0.5))))) : 0.0)) + (((step(0.72, e_4) * step(e_4, 0.82)) * step(0.5, _e4.y)) * 0.45));
}
vec3 dash(vec2 p0_3) {
vec3 c_9 = vec3(0.0);
int i_11 = 0;
int i_12 = 0;
bool local_20 = false;
Pose k_7 = Pose(vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), 0.0);
Pose leap = Pose(vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), 0.0);
int i_13 = 9;
bool local_21 = false;
float _e1 = since();
float n_6 = _group_0_binding_0_fs.eye.x;
Hues _e6 = hues();
float f_5 = _group_0_binding_0_fs.look.y;
float _e11 = ratio();
float wide_2 = (_e11 * 0.5);
float _e17 = _group_0_binding_0_fs.eye.w;
bool first_1 = (_e17 < 0.5);
float on_1 = (first_1 ? 0.0 : 1.0);
float _e26 = _group_0_binding_0_fs.ahead.y;
float _e30 = _group_0_binding_0_fs.ahead.z;
float hard_1 = (0.7 + (0.3 * max(_e26, _e30)));
float rush = ((exp((-(_e1) * 2.2)) * on_1) * f_5);
vec2 _e43 = jolt(_e1, 7.0);
vec2 p_18 = (p0_3 + ((((_e43 * 0.03) * hard_1) * f_5) * on_1));
float _e52 = _group_0_binding_0_fs.time;
float _e58 = _group_0_binding_0_fs.subject.w;
float _e77 = _group_0_binding_0_fs.eye.w;
float way_1 = ((((_e52 * 0.55) + ((0.35 * _e58) * 0.5)) + ((0.35 * (1.0 - exp((-(_e1) * 2.5)))) * on_1)) + (0.35 * _e77));
vec3 _e86 = sky(p_18, _e6, vec2((wide_2 * 0.3), 0.1), 0.235);
c_9 = _e86;
bool loop_init_11 = true;
while(true) {
if (!loop_init_11) {
int _e129 = i_11;
i_11 = (_e129 + 1);
}
loop_init_11 = false;
int _e90 = i_11;
if ((_e90 < 4)) {
} else {
break;
}
{
int _e93 = i_11;
float j_9 = float(_e93);
vec3 _e95 = c_9;
float _e109 = ratio();
vec3 _e127 = flat_cloud(_e95, p_18, vec2(((fract(((0.27 * j_9) - ((way_1 * 0.012) * (1.0 + (0.5 * j_9))))) - 0.5) * (_e109 + 0.8)), (0.12 + (0.09 * j_9))), 0.17, (j_9 + 2.0), (mix(_e6.low, _e6.disc, 0.25) * 0.9));
c_9 = _e127;
}
}
bool loop_init_12 = true;
while(true) {
if (!loop_init_12) {
int _e236 = i_12;
i_12 = (_e236 + 1);
}
loop_init_12 = false;
int _e133 = i_12;
if ((_e133 < 3)) {
} else {
break;
}
{
int _e136 = i_12;
float j_10 = float(_e136);
float x_13 = (p_18.x + (way_1 * (0.1 + (0.17 * j_10))));
float k_12 = (2.6 - (0.35 * j_10));
float _e157 = notch_roof(((x_13 * k_12) + (j_10 * 31.0)));
float y_6 = ((-0.16 - (0.085 * j_10)) + (0.13 * _e157));
vec3 col_1 = mix(mix(_e6.far, _e6.low, (0.45 - (0.2 * j_10))), _e6.near, (0.3 * j_10));
vec3 _e172 = c_9;
float _e175 = px();
float _e176 = ink((p_18.y - y_6), _e175);
c_9 = mix(_e172, col_1, _e176);
vec2 e_5 = vec2((x_13 * (30.0 - (5.0 * j_10))), (p_18.y * (34.0 - (6.0 * j_10))));
float _e195 = hash((floor(e_5) + vec2((j_10 * 40.0))));
if ((p_18.y < (y_6 - 0.015))) {
local_20 = (_e195 > 0.84);
} else {
local_20 = false;
}
bool _e205 = local_20;
if (_e205) {
vec2 z_1 = fract(e_5);
vec3 _e207 = c_9;
float _e212 = band(fract((_e195 * 7.0)));
c_9 = mix(_e207, (_e6.disc * (0.4 + ((0.75 * _e212) * f_5))), (((step(0.3, z_1.x) * step(z_1.x, 0.72)) * step(0.25, z_1.y)) * step(z_1.y, 0.78)));
}
}
}
float gx = (p_18.x + (way_1 * 0.95));
float edge = (-0.31 + (0.01 * step(0.5, fract((gx * 6.0)))));
vec3 _e251 = c_9;
float _e255 = px();
float _e256 = ink((p_18.y - edge), _e255);
c_9 = mix(_e251, _e6.near, _e256);
vec3 _e258 = c_9;
float _e270 = px();
float _e271 = ink((abs(((p_18.y - edge) + 0.004)) - 0.0026), _e270);
c_9 = mix(_e258, mix(_e6.near, _e6.low, 0.35), _e271);
vec2 tile = vec2((gx * 12.0), ((p_18.y - edge) * 26.0));
float row = floor(tile.y);
vec2 e2_ = (fract(vec2((tile.x + (0.5 * (row - 2.0 * trunc(row / 2.0)))), tile.y)) - vec2(0.5, 0.9));
if ((p_18.y < (edge - 0.012))) {
vec3 _e299 = c_9;
c_9 = mix(_e299, (_e6.near * 1.9), (lisse(0.05, 0.0, abs((length((e2_ * vec2(1.0, 0.8))) - 0.52))) * 0.5));
}
float jump = (((on_1 > 0.5) ? 1.0 : 0.0) * max(0.0, ((4.0 * clamp((_e1 / 0.7), 0.0, 1.0)) * (1.0 - clamp((_e1 / 0.7), 0.0, 1.0)))));
float _e342 = until();
float _e343 = slip(0.20833333, 0.0, _e342);
vec2 at_3 = vec2((-0.16 + (0.1 * rush)), ((-0.31 + 0.012) + ((0.165 * jump) * hard_1)));
float _e359 = _group_0_binding_0_fs.go.z;
float tempo = clamp((_e359 / 120.0), 0.7, 1.5);
float _e367 = _group_0_binding_0_fs.time;
float step_ = (floor((((_e367 * 1.55) * tempo) * 8.0)) / 8.0);
Pose _e376 = runner(step_);
k_7 = _e376;
Pose _e379 = runner(0.08);
leap = _e379;
leap.front = vec2(0.36, 0.2);
leap.back = vec2(-0.4, 0.16);
Pose _e389 = k_7;
Pose _e390 = leap;
Pose _e394 = blend(_e389, _e390, lisse(0.05, 0.35, jump));
k_7 = _e394;
float _e397 = k_7.hip.y;
k_7.hip.y = (_e397 - (0.07 * _e343));
vec2 _e402 = k_7.neck;
k_7.neck = (_e402 + (vec2(0.05, -0.08) * _e343));
vec2 _e409 = k_7.head;
k_7.head = (_e409 + (vec2(0.06, -0.1) * _e343));
vec3 _e428 = tint(0.0);
Look o_3 = Look((_e6.near * 1.5), mix(_e6.disc, vec3(1.0), 0.25), mix(vec3(0.92, 0.18, 0.16), _e428, 0.4), vec3(1.0));
vec3 hot = mix(_e6.hot, o_3.cloth, 0.4);
float _e456 = _group_0_binding_0_fs.time;
float _e461 = streaks(vec2((((at_3.x - p_18.x) * 0.75) + 0.05), (((p_18.y * 1.2) + 0.5) - at_3.y)), 24.0, floor((_e456 * 12.0)), 0.25);
vec3 _e462 = c_9;
c_9 = mix(_e462, mix(hot, vec3(1.0), 0.55), ((_e461 * (0.1 + (0.85 * rush))) * lisse(0.3, 0.18, abs(((p_18.y - at_3.y) - 0.21)))));
bool loop_init_13 = true;
while(true) {
if (!loop_init_13) {
int _e552 = i_13;
i_13 = (_e552 - 1);
}
loop_init_13 = false;
int _e485 = i_13;
if ((_e485 > 0)) {
} else {
break;
}
{
int _e488 = i_13;
float j_11 = float(_e488);
float _e492 = _group_0_binding_0_fs.bass;
float a_13 = ((((0.14 * _e492) * f_5) + (0.95 * rush)) * pow(0.8, j_11));
if ((a_13 < 0.03)) {
continue;
}
float old = max((jump - 0.0), 0.0);
vec2 back_1 = vec2(((-0.06 * j_11) * (0.5 + (0.9 * rush))), (((-0.012 * j_11) * old) * ((_e1 < 0.35) ? 1.0 : -1.0)));
vec2 q_9 = (p_18 - back_1);
if ((abs((q_9.x - at_3.x)) > (0.44 * 1.2))) {
continue;
}
vec3 _e533 = c_9;
Pose _e536 = k_7;
vec3 _e544 = tint(1.0);
vec3 _e548 = fighter(_e533, p_18, (at_3 + back_1), 0.44, 1.0, _e536, -1.5, o_3, false, vec2(0.6, 0.6), 1.0, mix(hot, _e544, (j_11 / 9.0)));
vec3 _e549 = c_9;
c_9 = mix(_e549, _e548, a_13);
}
}
if ((on_1 > 0.5)) {
local_21 = (_e1 < 0.083333336);
} else {
local_21 = false;
}
bool _e561 = local_21;
if (_e561) {
vec2 q_10 = vec2((((p_18.x - at_3.x) * ((p_18.x < at_3.x) ? 0.36 : 1.0)) + at_3.x), p_18.y);
vec3 _e576 = c_9;
Pose _e578 = k_7;
vec3 _e589 = fighter(_e576, q_10, at_3, 0.44, 1.0, _e578, -1.8, o_3, false, vec2(0.6, 0.6), 1.0, mix(hot, vec3(1.0), 0.35));
c_9 = _e589;
} else {
vec3 _e590 = c_9;
Pose _e592 = k_7;
vec3 _e604 = fighter(_e590, p_18, at_3, 0.44, 1.0, _e592, (-1.25 - (0.4 * rush)), o_3, false, vec2(0.75, 0.55), 0.0, vec3(0.0));
c_9 = _e604;
}
if ((on_1 > 0.5)) {
vec3 _e607 = c_9;
float _e622 = splat((p_18 - vec2((at_3.x - 0.05), (-0.31 + 0.01))), 0.17, (_e1 / 0.20833333), n_6);
c_9 = mix(_e607, mix(hot, vec3(1.0), 0.6), (_e622 * step((-0.31 - 0.01), p_18.y)));
}
float pole = (abs((fract(((p_18.x + (way_1 * 1.9)) * 0.36)) - 0.5)) / 0.36);
vec3 _e641 = c_9;
float _e651 = ink((pole - 0.012), (0.012 + (0.03 * rush)));
c_9 = mix(_e641, (_e6.near * 0.7), _e651);
float wire = ((0.33 + (0.1 * pow(((fract(((p_18.x + (way_1 * 1.9)) * 0.36)) * 2.0) - 1.0), 2.0))) - 0.1);
vec3 _e672 = c_9;
float _e681 = px();
float _e684 = ink((abs((p_18.y - wire)) - 0.0018), (_e681 * 1.5));
return mix(_e672, (_e6.near * 0.7), _e684);
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec2 p = vec2(0.0);
vec3 c = vec3(0.0);
vec2 _e2 = centre(in_.uv);
p = _e2;
float _e6 = p.y;
p.y = -(_e6);
int _e11 = variant();
switch(_e11) {
case 1: {
vec2 _e12 = p;
vec3 _e15 = valley(_e12, in_.pos.xy);
c = _e15;
break;
}
case 3: {
vec2 _e16 = p;
vec3 _e17 = dash(_e16);
c = _e17;
break;
}
default: {
vec2 _e18 = p;
vec3 _e19 = duel(_e18);
c = _e19;
break;
}
}
vec3 _e20 = c;
vec2 _e24 = _group_0_binding_0_fs.size;
float _e30 = _group_0_binding_0_fs.time;
float _e38 = noise((((in_.uv * _e24) * 0.3) + vec2((floor((_e30 * 8.0)) * 17.0))));
c = (_e20 * (0.975 + (0.05 * _e38)));
vec3 _e44 = c;
float _e50 = vignette(in_.uv, 0.28);
vec4 _e53 = dither((max(_e44, vec3(0.0)) * _e50), in_.uv);
_fs2p_location0 = _e53;
return;
}
