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
struct Side {
vec3 p;
vec3 n;
vec2 uv;
};
const float TAU = 6.2831855;
const float NEAR = 0.1;
const float FAR = 400.0;
const int PAST = 128;
layout(std140) uniform Uniforms_block_0Vertex { Uniforms _group_0_binding_0_vs; };
uniform highp sampler2D _group_1_binding_1_vs;
smooth out vec3 _vs2fs_location0;
smooth out vec3 _vs2fs_location1;
smooth out vec2 _vs2fs_location2;
flat out vec4 _vs2fs_location3;
smooth out vec4 _vs2fs_location4;
int variant() {
float _e3 = _group_0_binding_0_vs.look.x;
return int((_e3 + 0.5));
}
mat2x2 rot(float a) {
return mat2x2(vec2(cos(a), sin(a)), vec2(-(sin(a)), cos(a)));
}
vec4 cell(uint i_1) {
uint w = uvec2(textureSize(_group_1_binding_1_vs, 0).xy).x;
vec4 _e9 = texelFetch(_group_1_binding_1_vs, ivec2(uvec2((i_1 % w), (i_1 / w))), 0);
return _e9;
}
Point point(vec3 at_1, vec3 n, vec2 uv, vec4 tone, vec4 m) {
mat4x4 _e7 = _group_0_binding_0_vs.view;
return Point((_e7 * vec4(at_1, 1.0)), at_1, n, uv, tone, m);
}
Point nothing() {
return Point(vec4(0.0, 0.0, -9.0, 1.0), vec3(0.0), vec3(0.0, 1.0, 0.0), vec2(0.0), vec4(0.0), vec4(0.0));
}
vec2 corner(uint i_2) {
vec2 c[6] = vec2[6](vec2(0.0, 0.0), vec2(1.0, 0.0), vec2(0.0, 1.0), vec2(0.0, 1.0), vec2(1.0, 0.0), vec2(1.0, 1.0));
vec2 _e24 = c[(i_2 % 6u)];
return _e24;
}
Side box(uint i_3) {
vec3 p = vec3(0.0);
vec3 n_1 = vec3(0.0);
vec2 _e1 = corner(i_3);
vec2 c_1 = (_e1 - vec2(0.5));
uint f = ((i_3 / 6u) % 6u);
float s = (((f % 2u) == 0u) ? 1.0 : -1.0);
if ((f < 2u)) {
n_1 = vec3(0.0, s, 0.0);
p = vec3(c_1.x, (0.5 * s), c_1.y);
} else {
if ((f < 4u)) {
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
Side faced(uint i_4, vec3 eye) {
uint axis = ((i_4 / 6u) % 3u);
float e = ((axis == 0u) ? eye.y : ((axis == 1u) ? eye.x : eye.z));
Side _e28 = box(((i_4 % 6u) + (6u * ((2u * axis) + ((e > 0.0) ? 0u : 1u)))));
return _e28;
}
float told(int age, int b) {
float _e5 = _group_0_binding_0_vs.ground.x;
int row = (int(_e5) - min(max(age, 0), 126));
int at_2 = (((row % PAST) + PAST) % PAST);
int k_1 = min(max(b, 0), 63);
vec4 _e26 = cell(uint(((at_2 * 16) + (k_1 / 4))));
return _e26[uint((k_1 % 4))];
}
float past(float age_1, float x) {
float _e5 = _group_0_binding_0_vs.ground.y;
float a_1 = max((age_1 + _e5), 0.0);
int i_5 = int(floor(a_1));
float b_1 = (clamp(x, 0.0, 1.0) * 63.0);
int k_2 = int(floor(b_1));
float _e18 = told(i_5, k_2);
float _e21 = told(i_5, (k_2 + 1));
float _e26 = told((i_5 + 1), k_2);
float _e31 = told((i_5 + 1), (k_2 + 1));
return mix(mix(_e18, _e21, fract(b_1)), mix(_e26, _e31, fract(b_1)), fract(a_1));
}
void main() {
uint i = uint(gl_VertexID);
uint k = (uint(gl_InstanceID) + naga_vs_first_instance);
vec3 at = vec3(0.0);
vec3 size = vec3(1.0);
float level = 0.0;
float hue = 0.0;
float turn = 0.0;
int _e2 = variant();
if ((i >= 18u)) {
Point _e18 = nothing();
gl_Position = _e18.clip;
_vs2fs_location0 = _e18.at;
_vs2fs_location1 = _e18.n;
_vs2fs_location2 = _e18.uv;
_vs2fs_location3 = _e18.tone;
_vs2fs_location4 = _e18.mix_;
gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
return;
}
if ((_e2 == 1)) {
float x_1 = (float((k % 96u)) / float((96u - 1u)));
float z = float((k / 96u));
if ((z >= 100.0)) {
Point _e31 = nothing();
gl_Position = _e31.clip;
_vs2fs_location0 = _e31.at;
_vs2fs_location1 = _e31.n;
_vs2fs_location2 = _e31.uv;
_vs2fs_location3 = _e31.tone;
_vs2fs_location4 = _e31.mix_;
gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
return;
}
float e_1 = (1.0 - abs(((x_1 * 2.0) - 1.0)));
float _e43 = past((z * 1.25), (1.0 - e_1));
level = (_e43 * exp((-(z) * 0.006)));
hue = (1.0 - e_1);
float _e59 = _group_0_binding_0_vs.time;
float _e70 = _group_0_binding_0_vs.time;
at = vec3(((x_1 - 0.5) * 44.0), ((1.2 * sin(((x_1 * 7.0) + (_e59 * 0.5)))) * sin(((z * 0.06) - (_e70 * 0.4)))), (16.0 - (z * 0.46)));
float _e81 = level;
float _e84 = level;
size = vec3(0.36, (0.12 + ((7.5 * _e81) * _e84)), 0.36);
} else {
if ((_e2 == 2)) {
float tier = float((k / 180u));
if ((tier >= 26.0)) {
Point _e98 = nothing();
gl_Position = _e98.clip;
_vs2fs_location0 = _e98.at;
_vs2fs_location1 = _e98.n;
_vs2fs_location2 = _e98.uv;
_vs2fs_location3 = _e98.tone;
_vs2fs_location4 = _e98.mix_;
gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
return;
}
float a_2 = ((float((k % 180u)) / 180.0) * TAU);
float s_1 = ((a_2 / TAU) * 2.0);
float e_2 = abs(((fract(s_1) * 2.0) - 1.0));
float _e122 = past((tier * 3.2), (0.02 + (0.9 * e_2)));
level = _e122;
hue = (tier / 26.0);
float r = (11.0 + (tier * 0.85));
at = vec3(((cos(a_2) * r) * 1.15), (((tier * tier) * 0.03) + (tier * 0.18)), (sin(a_2) * r));
turn = a_2;
float w_1 = (((r * TAU) / 180.0) * 0.78);
float _e148 = level;
float _e151 = level;
size = vec3(0.62, (0.25 + ((4.2 * _e148) * _e151)), w_1);
} else {
vec2 c_2 = (vec2(float((k % 96u)), float((k / 96u))) - vec2(47.5));
if ((k >= (96u * 96u))) {
Point _e167 = nothing();
gl_Position = _e167.clip;
_vs2fs_location0 = _e167.at;
_vs2fs_location1 = _e167.n;
_vs2fs_location2 = _e167.uv;
_vs2fs_location3 = _e167.tone;
_vs2fs_location4 = _e167.mix_;
gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
return;
}
float r_1 = length(c_2);
float a_3 = (abs(atan(c_2.y, c_2.x)) / 3.14159);
float _e181 = past((r_1 * 1.55), (0.03 + (0.85 * a_3)));
level = ((_e181 * exp((-(r_1) * 0.012))) * lisse(47.0, 40.0, r_1));
hue = clamp((r_1 / 46.0), 0.0, 1.0);
if ((r_1 > 47.0)) {
Point _e198 = nothing();
gl_Position = _e198.clip;
_vs2fs_location0 = _e198.at;
_vs2fs_location1 = _e198.n;
_vs2fs_location2 = _e198.uv;
_vs2fs_location3 = _e198.tone;
_vs2fs_location4 = _e198.mix_;
gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
return;
}
at = vec3((c_2.x * 0.5), 0.0, (c_2.y * 0.5));
float _e207 = level;
float _e210 = level;
float _e216 = _group_0_binding_0_vs.bass;
size = vec3(0.4, ((0.1 + ((6.5 * _e207) * _e210)) + ((0.8 * _e216) * exp((-(r_1) * 0.25)))), 0.4);
}
}
float _e228 = turn;
mat2x2 _e230 = rot(-(_e228));
vec4 _e233 = _group_0_binding_0_vs.eye;
vec3 _e235 = at;
vec2 to = (_e230 * (_e233.xz - _e235.xz));
float _e243 = _group_0_binding_0_vs.eye.y;
float _e245 = at.y;
float _e248 = size.y;
Side _e254 = faced(i, vec3(to.x, ((_e243 - _e245) - (_e248 * 0.5)), to.y));
float _e255 = turn;
mat2x2 _e256 = rot(_e255);
float _e260 = size.x;
float _e265 = size.z;
vec2 q = (_e256 * vec2((_e254.p.x * _e260), (_e254.p.z * _e265)));
float _e269 = turn;
mat2x2 _e270 = rot(_e269);
vec2 m_1 = (_e270 * _e254.n.xz);
vec3 _e274 = at;
float _e279 = size.y;
vec3 p_1 = (_e274 + vec3(q.x, (_e254.p.y * _e279), q.y));
float _e290 = level;
float _e291 = hue;
float _e293 = size.y;
Point _e304 = point(p_1, vec3(m_1.x, _e254.n.y, m_1.y), _e254.uv, vec4(_e290, _e291, _e293, abs(_e254.n.y)), vec4(_e254.p.y, 0.0, 0.0, 0.0));
gl_Position = _e304.clip;
_vs2fs_location0 = _e304.at;
_vs2fs_location1 = _e304.n;
_vs2fs_location2 = _e304.uv;
_vs2fs_location3 = _e304.tone;
_vs2fs_location4 = _e304.mix_;
gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
return;
}
