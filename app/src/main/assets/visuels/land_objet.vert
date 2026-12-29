#version 300 es
precision highp float;
precision highp int;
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
struct Side {
vec3 p;
vec3 n;
vec2 uv;
};
const float TAU = 6.2831855;
const float NEAR = 0.1;
const float FAR = 400.0;
const int PAST = 128;
const int W = 192;
const int D = 256;
const float CELL = 0.55;
const int BLOCK = 5;
layout(std140) uniform Uniforms_block_0Vertex { Uniforms _group_0_binding_0_vs; };
uniform highp sampler2D _group_1_binding_1_vs;
smooth out vec3 _vs2fs_location0;
smooth out vec3 _vs2fs_location1;
smooth out vec2 _vs2fs_location2;
flat out vec4 _vs2fs_location3;
smooth out vec4 _vs2fs_location4;
float band(float x) {
float f = (clamp(x, 0.0, 1.0) * 63.0);
uint i_5 = uint(f);
uint j_2 = min((i_5 + 1u), 63u);
float _e19 = _group_0_binding_0_vs.bands[(i_5 / 4u)][(i_5 % 4u)];
float _e28 = _group_0_binding_0_vs.bands[(j_2 / 4u)][(j_2 % 4u)];
return mix(_e19, _e28, fract(f));
}
int variant() {
float _e3 = _group_0_binding_0_vs.look.x;
return int((_e3 + 0.5));
}
float sub(int i_1) {
uint k_1 = uint(min(max(i_1, 0), 6));
float _e13 = _group_0_binding_0_vs.level2_[(k_1 / 4u)][(k_1 % 4u)];
return _e13;
}
vec4 cell(uint i_2) {
uint w = uvec2(textureSize(_group_1_binding_1_vs, 0).xy).x;
vec4 _e9 = texelFetch(_group_1_binding_1_vs, ivec2(uvec2((i_2 % w), (i_2 / w))), 0);
return _e9;
}
Point point(vec3 at, vec3 n, vec2 uv, vec4 tone, vec4 m) {
mat4x4 _e7 = _group_0_binding_0_vs.view;
return Point((_e7 * vec4(at, 1.0)), at, n, uv, tone, m);
}
Point nothing() {
return Point(vec4(0.0, 0.0, -9.0, 1.0), vec3(0.0), vec3(0.0, 1.0, 0.0), vec2(0.0), vec4(0.0), vec4(0.0));
}
vec2 corner(uint i_3) {
vec2 c[6] = vec2[6](vec2(0.0, 0.0), vec2(1.0, 0.0), vec2(0.0, 1.0), vec2(0.0, 1.0), vec2(1.0, 0.0), vec2(1.0, 1.0));
vec2 _e24 = c[(i_3 % 6u)];
return _e24;
}
Side box(uint i_4) {
vec3 p = vec3(0.0);
vec3 n_1 = vec3(0.0);
vec2 _e1 = corner(i_4);
vec2 c_1 = (_e1 - vec2(0.5));
uint f_1 = ((i_4 / 6u) % 6u);
float s = (((f_1 % 2u) == 0u) ? 1.0 : -1.0);
if ((f_1 < 2u)) {
n_1 = vec3(0.0, s, 0.0);
p = vec3(c_1.x, (0.5 * s), c_1.y);
} else {
if ((f_1 < 4u)) {
n_1 = vec3(s, 0.0, 0.0);
p = vec3((0.5 * s), c_1.y, c_1.x);
} else {
n_1 = vec3(0.0, 0.0, s);
p = vec3(c_1.x, c_1.y, (0.5 * s));
}
}
vec3 _e46 = p;
vec3 _e52 = n_1;
return Side((_e46 + vec3(0.0, 0.5, 0.0)), _e52, c_1);
}
uint place(int x_1, int r) {
return uint((((((r % D) + D) % D) * W) + min(max(x_1, 0), 191)));
}
float depth(float j) {
float _e4 = _group_0_binding_0_vs.ground.y;
return (_e4 - (j * CELL));
}
float swell(vec2 p_1) {
float t = _group_0_binding_0_vs.time;
float _e5 = sub(0);
float _e23 = sub(1);
float _e42 = sub(2);
float _e61 = sub(3);
return (((((0.1 + (0.42 * _e5)) * sin((((p_1.x * 0.16) + (p_1.y * 0.23)) + (t * 0.9)))) + ((0.08 + (0.34 * _e23)) * sin((((p_1.x * -0.34) + (p_1.y * 0.41)) + (t * 1.3))))) + ((0.05 + (0.2 * _e42)) * sin((((p_1.x * 0.75) + (p_1.y * 0.62)) - (t * 1.7))))) + ((0.03 + (0.12 * _e61)) * sin((((p_1.x * -1.3) + (p_1.y * 1.1)) + (t * 2.3)))));
}
float ground(int x_2, int j_1) {
float _e5 = _group_0_binding_0_vs.ground.x;
int r0_ = int(_e5);
uint _e8 = place(x_2, (r0_ + j_1));
vec4 _e9 = cell(_e8);
int _e10 = variant();
if ((_e10 == 1)) {
vec2 p_2 = (vec2(float((x_2 - 96)), float((r0_ + j_1))) * CELL);
float _e22 = swell(p_2);
return max(_e9.x, (_e22 - 0.35));
}
float _e29 = _group_0_binding_0_vs.bass;
float _e37 = _group_0_binding_0_vs.time;
float _e52 = _group_0_binding_0_vs.level1_.x;
return ((_e9.x * (1.0 + ((0.07 * _e29) * sin(((float(j_1) * 0.09) - (_e37 * 2.4)))))) + ((0.25 * _e9.y) * _e52));
}
void main() {
uint i = uint(gl_VertexID);
uint k = (uint(gl_InstanceID) + naga_vs_first_instance);
bool local = false;
float _e5 = _group_0_binding_0_vs.ground.x;
int r0_1 = int(_e5);
int _e7 = variant();
if ((_e7 == 2)) {
int bx = (int(k) % 38);
int first = ((((r0_1 + BLOCK) - 1) / BLOCK) * BLOCK);
int row = (first + ((int(k) / 38) * BLOCK));
Side _e27 = box(i);
float _e42 = depth((float((row - r0_1)) + 2.5));
vec2 at_1 = vec2(((float(((bx * BLOCK) - 96)) + 2.5) * CELL), _e42);
uint _e50 = place(((bx * BLOCK) + 2), (row + 2));
vec4 _e51 = cell(_e50);
if (((row + 2) >= (r0_1 + D))) {
Point _e57 = nothing();
gl_Position = _e57.clip;
_vs2fs_location0 = _e57.at;
_vs2fs_location1 = _e57.n;
_vs2fs_location2 = _e57.uv;
_vs2fs_location3 = _e57.tone;
_vs2fs_location4 = _e57.mix_;
gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
return;
}
if ((i >= 36u)) {
vec2 _e60 = corner(i);
vec2 q = (_e60 - vec2(0.5));
Point _e86 = point(vec3((at_1.x + (q.x * 2.75)), 0.0, (at_1.y + (q.y * 2.75))), vec3(0.0, 1.0, 0.0), (q * 2.75), vec4(0.0, 0.0, 0.0, 1.0), vec4(0.0));
gl_Position = _e86.clip;
_vs2fs_location0 = _e86.at;
_vs2fs_location1 = _e86.n;
_vs2fs_location2 = _e86.uv;
_vs2fs_location3 = _e86.tone;
_vs2fs_location4 = _e86.mix_;
gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
return;
}
if ((abs(at_1.x) < 2.4)) {
Point _e91 = nothing();
gl_Position = _e91.clip;
_vs2fs_location0 = _e91.at;
_vs2fs_location1 = _e91.n;
_vs2fs_location2 = _e91.uv;
_vs2fs_location3 = _e91.tone;
_vs2fs_location4 = _e91.mix_;
gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
return;
}
float _e96 = band(fract((_e51.z * 5.0)));
float h = (_e51.x * (0.72 + (0.55 * _e96)));
float w_1 = (2.75 * (0.62 + (0.12 * _e51.w)));
Point _e140 = point(vec3((at_1.x + (_e27.p.x * w_1)), (_e27.p.y * h), (at_1.y + (_e27.p.z * w_1))), _e27.n, vec2(_e27.uv.x, (_e27.uv.y + 0.5)), vec4(h, _e96, _e51.z, 0.0), vec4((_e27.p.y * h), w_1, 0.0, 0.0));
gl_Position = _e140.clip;
_vs2fs_location0 = _e140.at;
_vs2fs_location1 = _e140.n;
_vs2fs_location2 = _e140.uv;
_vs2fs_location3 = _e140.tone;
_vs2fs_location4 = _e140.mix_;
gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
return;
}
if (!((k > 0u))) {
local = (i >= 292230u);
} else {
local = true;
}
bool _e149 = local;
if (_e149) {
Point _e150 = nothing();
gl_Position = _e150.clip;
_vs2fs_location0 = _e150.at;
_vs2fs_location1 = _e150.n;
_vs2fs_location2 = _e150.uv;
_vs2fs_location3 = _e150.tone;
_vs2fs_location4 = _e150.mix_;
gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
return;
}
int q_1 = int((i / 6u));
vec2 _e154 = corner(i);
ivec2 o = ivec2(_e154);
int x_3 = ((q_1 % 191) + o.x);
int j_3 = ((q_1 / 191) + o.y);
float _e164 = ground(x_3, j_3);
uint _e166 = place(x_3, (r0_1 + j_3));
vec4 _e167 = cell(_e166);
float _e170 = ground((x_3 - 1), j_3);
float _e173 = ground((x_3 + 1), j_3);
float _e178 = ground(x_3, (j_3 + 1));
float _e181 = ground(x_3, (j_3 - 1));
vec3 n_2 = normalize(vec3((_e170 - _e173), 1.1, (_e178 - _e181)));
float _e187 = ground((x_3 - 2), j_3);
float _e190 = ground((x_3 + 2), j_3);
float _e196 = ground(x_3, max((j_3 - 2), 0));
float _e200 = ground(x_3, (j_3 + 2));
float hollow = (((((_e187 + _e190) + _e196) + _e200) * 0.25) - _e164);
float _e211 = depth(float(j_3));
Point _e227 = point(vec3((float((x_3 - 96)) * CELL), _e164, _e211), n_2, (vec2(float((x_3 - 96)), float((r0_1 + j_3))) * CELL), vec4(0.0), vec4(_e167.x, _e167.y, _e167.z, hollow));
gl_Position = _e227.clip;
_vs2fs_location0 = _e227.at;
_vs2fs_location1 = _e227.n;
_vs2fs_location2 = _e227.uv;
_vs2fs_location3 = _e227.tone;
_vs2fs_location4 = _e227.mix_;
gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
return;
}
