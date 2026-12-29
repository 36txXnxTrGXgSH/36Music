#version 300 es
precision highp float;
precision highp int;
float lisse(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
vec2 lisse(vec2 a, vec2 b, vec2 x) { vec2 t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
vec3 lisse(vec3 a, vec3 b, vec3 x) { vec3 t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
vec4 lisse(vec4 a, vec4 b, vec4 x) { vec4 t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
uniform uint naga_vs_first_instance;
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
struct Point {
vec4 clip;
vec3 at;
vec3 n;
vec2 uv;
vec4 tone;
vec4 mix_;
};
const float TAU = 6.2831855;
const float NEAR = 0.1;
const float FAR = 400.0;
const int PAST = 128;
const float LOW = -1.45;
layout(std140) uniform Uniforms_block_0Vertex { Uniforms _group_0_binding_0_vs; };
uniform highp sampler2D _group_1_binding_1_vs;
smooth out vec3 _vs2fs_location0;
smooth out vec3 _vs2fs_location1;
smooth out vec2 _vs2fs_location2;
flat out vec4 _vs2fs_location3;
smooth out vec4 _vs2fs_location4;
float band(float x) {
float f = (clamp(x, 0.0, 1.0) * 63.0);
uint i_3 = uint(f);
uint j = min((i_3 + 1u), 63u);
float _e19 = _group_0_binding_0_vs.bands[(i_3 / 4u)][(i_3 % 4u)];
float _e28 = _group_0_binding_0_vs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f));
}
float hash(vec2 p) {
uint h = 0u;
uvec2 q_1 = uvec2(ivec2(floor((p * 16.0))));
h = ((q_1.x * 1597334677u) ^ (q_1.y * 3812015801u));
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
vec2 f_1 = fract(p_1);
vec2 s_2 = ((f_1 * f_1) * (vec2(3.0) - (2.0 * f_1)));
float _e10 = hash(i_4);
float _e15 = hash((i_4 + vec2(1.0, 0.0)));
float _e22 = hash((i_4 + vec2(0.0, 1.0)));
float _e27 = hash((i_4 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_2.x), mix(_e22, _e27, s_2.x), s_2.y);
}
int variant() {
float _e3 = _group_0_binding_0_vs.look.x;
return int((_e3 + 0.5));
}
mat2x2 rot(float a) {
return mat2x2(vec2(cos(a), sin(a)), vec2(-(sin(a)), cos(a)));
}
float loopband(float s) {
float _e9 = band((1.0 - abs(((fract(s) * 2.0) - 1.0))));
return _e9;
}
float luck(float k_1) {
float _e4 = _group_0_binding_0_vs.track.x;
float _e13 = hash(vec2(((_e4 * 61.0) + k_1), ((k_1 * 3.0) + 1.0)));
return _e13;
}
vec4 cell(uint i_1) {
uint w = uvec2(textureSize(_group_1_binding_1_vs, 0).xy).x;
vec4 _e9 = texelFetch(_group_1_binding_1_vs, ivec2(uvec2((i_1 % w), (i_1 / w))), 0);
return _e9;
}
Point point(vec3 at_1, vec3 n_1, vec2 uv, vec4 tone, vec4 m) {
mat4x4 _e7 = _group_0_binding_0_vs.view;
return Point((_e7 * vec4(at_1, 1.0)), at_1, n_1, uv, tone, m);
}
Point nothing() {
return Point(vec4(0.0, 0.0, -9.0, 1.0), vec3(0.0), vec3(0.0, 1.0, 0.0), vec2(0.0), vec4(0.0), vec4(0.0));
}
vec2 corner(uint i_2) {
vec2 c[6] = vec2[6](vec2(0.0, 0.0), vec2(1.0, 0.0), vec2(0.0, 1.0), vec2(0.0, 1.0), vec2(1.0, 0.0), vec2(1.0, 1.0));
vec2 _e24 = c[(i_2 % 6u)];
return _e24;
}
float told(int age, int b) {
float _e5 = _group_0_binding_0_vs.ground.x;
int row = (int(_e5) - min(max(age, 0), 126));
int at_2 = (((row % PAST) + PAST) % PAST);
int k_2 = min(max(b, 0), 63);
vec4 _e26 = cell(uint(((at_2 * 16) + (k_2 / 4))));
return _e26[uint((k_2 % 4))];
}
float past(float age_1, float x_1) {
float _e5 = _group_0_binding_0_vs.ground.y;
float a_2 = max((age_1 + _e5), 0.0);
int i_5 = int(floor(a_2));
float b_1 = (clamp(x_1, 0.0, 1.0) * 63.0);
int k_3 = int(floor(b_1));
float _e18 = told(i_5, k_3);
float _e21 = told(i_5, (k_3 + 1));
float _e26 = told((i_5 + 1), k_3);
float _e31 = told((i_5 + 1), (k_3 + 1));
return mix(mix(_e18, _e21, fract(b_1)), mix(_e26, _e31, fract(b_1)), fract(a_2));
}
float noise3_(vec3 p_2) {
float i_6 = floor(p_2.z);
float f_2 = lisse(0.0, 1.0, (p_2.z - i_6));
float _e14 = noise((p_2.xy + (i_6 * vec2(37.0, 17.0))));
float _e23 = noise((p_2.xy + ((i_6 + 1.0) * vec2(37.0, 17.0))));
return mix(_e14, _e23, f_2);
}
ivec2 mesh() {
float _e9 = _group_0_binding_0_vs.shape.z;
return ((_e9 < 0.7) ? ivec2(160, 80) : ivec2(288, 144));
}
vec3 knot(float a_1, float p_3, float q) {
float r = (1.02 + (0.4 * cos((q * a_1))));
return vec3((r * cos((p_3 * a_1))), (0.52 * sin((q * a_1))), (r * sin((p_3 * a_1))));
}
vec3 form(vec2 s_1) {
int _e1 = variant();
float t = _group_0_binding_0_vs.time;
if ((_e1 == 1)) {
float r_1 = (0.06 + (1.62 * s_1.y));
float groove = (lisse(0.5, 0.56, r_1) * lisse(1.66, 1.6, r_1));
float e = abs(((fract((s_1.x * 2.0)) * 2.0) - 1.0));
float _e36 = past(((1.62 - r_1) * 70.0), (0.02 + (0.9 * e)));
float a_3 = (s_1.x * TAU);
float edge = (0.03 * lisse(1.68, 1.64, r_1));
return vec3((cos(a_3) * r_1), ((0.05 + edge) + (((groove * 0.2) * _e36) * _e36)), (sin(a_3) * r_1));
}
if ((_e1 == 2)) {
float _e60 = luck(20.0);
int k_4 = int((_e60 * 3.99));
float p_5 = ((k_4 > 1) ? 3.0 : 2.0);
float q_2 = ((((k_4 == 1) ? 5.0 : 3.0) + ((k_4 > 1) ? 1.0 : 0.0)) + ((k_4 == 3) ? 1.0 : 0.0));
float a_4 = (s_1.x * TAU);
vec3 _e89 = knot(a_4, p_5, q_2);
vec3 _e92 = knot((a_4 + 0.01), p_5, q_2);
vec3 along = normalize((_e92 - _e89));
vec3 n0_ = normalize(cross(along, vec3(0.31, 0.92, 0.21)));
vec3 b0_ = cross(along, n0_);
float _e105 = loopband((s_1.x * 3.0));
float _e113 = _group_0_binding_0_vs.beat;
float fat = ((0.115 + ((0.2 * _e105) * _e105)) + (0.02 * _e113));
float w_1 = (s_1.y * TAU);
float _e123 = _group_0_binding_0_vs.onset.w;
float ridge = (1.0 + ((0.12 * _e123) * sin((((w_1 * 6.0) + (a_4 * 24.0)) - (t * 2.0)))));
return (_e89 + ((((n0_ * cos(w_1)) + (b0_ * sin(w_1))) * fat) * ridge));
}
float a_5 = (s_1.x * TAU);
float b_2 = (s_1.y * 3.14159);
vec3 d = vec3((sin(b_2) * cos(a_5)), cos(b_2), (sin(b_2) * sin(a_5)));
float e_1 = abs(d.y);
float _e166 = band((0.04 + (0.85 * e_1)));
float bright = _group_0_binding_0_vs.onset.w;
float freq = (1.6 + (4.2 * bright));
float _e183 = luck(2.0);
float _e188 = noise3_((((d * freq) + vec3(0.0, 0.0, (t * 0.55))) + vec3((_e183 * 50.0))));
float lump = (_e188 - 0.5);
float _e200 = noise3_((((d * freq) * 2.6) + vec3((t * 0.4), 3.0, 0.0)));
float spike = pow(_e200, 3.0);
float _e205 = _group_0_binding_0_vs.bass;
float _e213 = _group_0_binding_0_vs.level1_.x;
return (d * (((0.92 + (0.1 * _e205)) + (lump * (0.28 + (0.75 * _e213)))) + ((spike * (0.2 + (1.3 * _e166))) * (0.3 + bright))));
}
vec3 pose(vec3 p_4) {
int _e1 = variant();
float t_1 = _group_0_binding_0_vs.time;
if ((_e1 == 1)) {
mat2x2 _e10 = rot((-(t_1) * 1.6));
vec2 q_3 = (_e10 * p_4.xz);
mat2x2 _e18 = rot((0.1 * sin((t_1 * 0.3))));
vec2 y = (_e18 * vec2(q_3.x, (p_4.y - 0.35)));
return vec3(y.x, y.y, q_3.y);
}
mat2x2 _e31 = rot((t_1 * 0.23));
vec2 q_4 = (_e31 * p_4.xz);
mat2x2 _e39 = rot((0.25 * sin((t_1 * 0.21))));
vec2 y_1 = (_e39 * vec2(p_4.y, q_4.y));
return vec3(q_4.x, ((y_1.x + (0.06 * sin((t_1 * 0.8)))) + 0.1), y_1.y);
}
void main() {
uint i = uint(gl_VertexID);
uint k = (uint(gl_InstanceID) + naga_vs_first_instance);
vec3 n = vec3(0.0);
bool local = false;
vec3 at = vec3(0.0);
ivec2 _e2 = mesh();
if ((i >= uint(((_e2.x * _e2.y) * 6)))) {
Point _e10 = nothing();
gl_Position = _e10.clip;
_vs2fs_location0 = _e10.at;
_vs2fs_location1 = _e10.n;
_vs2fs_location2 = _e10.uv;
_vs2fs_location3 = _e10.tone;
_vs2fs_location4 = _e10.mix_;
gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
return;
}
int c_1 = int((i / 6u));
vec2 _e14 = corner(i);
vec2 g = (vec2(float((c_1 % _e2.x)), float((c_1 / _e2.x))) + _e14);
vec2 s_3 = (g / vec2(_e2));
vec3 _e26 = form(s_3);
vec3 _e27 = pose(_e26);
float y0_ = clamp(s_3.y, (0.0022 * 2.0), (1.0 - (0.0022 * 2.0)));
vec3 _e38 = form(vec2(s_3.x, y0_));
vec3 _e39 = pose(_e38);
vec3 _e43 = form(vec2((s_3.x + 0.0022), y0_));
vec3 _e44 = pose(_e43);
vec3 du = (_e44 - _e39);
vec3 _e49 = form(vec2(s_3.x, (y0_ + 0.0022)));
vec3 _e50 = pose(_e49);
vec3 dv = (_e50 - _e39);
n = normalize((cross(dv, du) + vec3(1e-9)));
int _e58 = variant();
if ((_e58 == 1)) {
float _e64 = n.y;
local = (_e64 < 0.0);
} else {
local = false;
}
bool _e68 = local;
if (_e68) {
vec3 _e69 = n;
n = -(_e69);
}
at = _e27;
if ((k == 1u)) {
float _e77 = at.y;
at.y = (-2.9 - _e77);
float _e81 = n.y;
n.y = -(_e81);
}
vec3 _e83 = at;
vec3 _e84 = n;
vec3 _e90 = form(s_3);
Point _e96 = point(_e83, _e84, s_3, vec4(float(k), 0.0, 0.0, 0.0), vec4(length(_e90), _e27.y, 0.0, 0.0));
gl_Position = _e96.clip;
_vs2fs_location0 = _e96.at;
_vs2fs_location1 = _e96.n;
_vs2fs_location2 = _e96.uv;
_vs2fs_location3 = _e96.tone;
_vs2fs_location4 = _e96.mix_;
gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
return;
}
