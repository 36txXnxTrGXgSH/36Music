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
const uint GRAINS = 160000u;
layout(std140) uniform Uniforms_block_0Vertex { Uniforms _group_0_binding_0_vs; };
uniform highp sampler2D _group_1_binding_0_vs;
uniform highp sampler2D _group_1_binding_1_vs;
smooth out vec3 _vs2fs_location0;
smooth out vec3 _vs2fs_location1;
smooth out vec2 _vs2fs_location2;
flat out vec4 _vs2fs_location3;
smooth out vec4 _vs2fs_location4;
float band(float x) {
float f = (clamp(x, 0.0, 1.0) * 63.0);
uint i_6 = uint(f);
uint j = min((i_6 + 1u), 63u);
float _e19 = _group_0_binding_0_vs.bands[(i_6 / 4u)][(i_6 % 4u)];
float _e28 = _group_0_binding_0_vs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f));
}
vec3 hue(float h) {
return clamp((abs(((fract(vec3(h, (h + 0.6667), (h + 0.3333))) * 6.0) - vec3(3.0))) - vec3(1.0)), vec3(0.0), vec3(1.0));
}
int variant() {
float _e3 = _group_0_binding_0_vs.look.x;
return int((_e3 + 0.5));
}
float ratio() {
float _e3 = _group_0_binding_0_vs.size.x;
float _e7 = _group_0_binding_0_vs.size.y;
return (_e3 / _e7);
}
float note(int i_1) {
uint k_2 = uint((((i_1 % 12) + 12) % 12));
float _e16 = _group_0_binding_0_vs.notes[(k_2 / 4u)][(k_2 % 4u)];
return _e16;
}
float keyhue() {
float k_3 = _group_0_binding_0_vs.track.y;
if ((k_3 < 0.0)) {
float _e9 = _group_0_binding_0_vs.track.x;
return fract(_e9);
}
return fract(((k_3 * 7.0) / 12.0));
}
vec4 cell(uint i_2) {
uint k_4 = (i_2 / 2u);
uint w = uvec2(textureSize(_group_1_binding_1_vs, 0).xy).x;
uvec2 at_1 = uvec2((k_4 % w), (k_4 / w));
if (((i_2 % 2u) == 0u)) {
vec4 _e15 = texelFetch(_group_1_binding_1_vs, ivec2(at_1), 0);
return _e15;
}
vec4 _e18 = texelFetch(_group_1_binding_0_vs, ivec2(at_1), 0);
return _e18;
}
Point point(vec3 at, vec3 n, vec2 uv, vec4 tone, vec4 m_1) {
mat4x4 _e7 = _group_0_binding_0_vs.view;
return Point((_e7 * vec4(at, 1.0)), at, n, uv, tone, m_1);
}
Point nothing() {
return Point(vec4(0.0, 0.0, -9.0, 1.0), vec3(0.0), vec3(0.0, 1.0, 0.0), vec2(0.0), vec4(0.0), vec4(0.0));
}
vec2 corner(uint i_3) {
vec2 c[6] = vec2[6](vec2(0.0, 0.0), vec2(1.0, 0.0), vec2(0.0, 1.0), vec2(0.0, 1.0), vec2(1.0, 0.0), vec2(1.0, 1.0));
vec2 _e24 = c[(i_3 % 6u)];
return _e24;
}
vec3 vivid(float t) {
float k_5 = clamp(t, 0.0, 1.0);
vec4 _e6 = _group_0_binding_0_vs.second;
vec4 _e10 = _group_0_binding_0_vs.accent;
vec3 c_1 = mix(_e6.xyz, _e10.xyz, k_5);
float l = dot(c_1, vec3(0.3, 0.59, 0.11));
return max(mix(vec3(l), c_1, (1.0 + ((3.2 * k_5) * (1.0 - k_5)))), vec3(0.0));
}
float rnd(uint i_4, uint k_1) {
uint h_1 = 0u;
h_1 = ((i_4 * 1597334677u) ^ ((k_1 + 1u) * 3812015801u));
uint _e10 = h_1;
uint _e11 = h_1;
h_1 = ((_e10 ^ (_e11 >> 16u)) * 2246822519u);
uint _e17 = h_1;
uint _e18 = h_1;
h_1 = ((_e17 ^ (_e18 >> 13u)) * 3266489917u);
uint _e24 = h_1;
uint _e25 = h_1;
return (float((_e24 ^ (_e25 >> 16u))) / 4294967300.0);
}
Point streak(uint i_5, vec3 a, vec3 b, float wide, vec4 tone_1) {
bool local = false;
vec2 along = vec2(0.0);
Point o = Point(vec4(0.0), vec3(0.0), vec3(0.0), vec2(0.0), vec4(0.0), vec4(0.0));
vec2 _e5 = corner(i_5);
mat4x4 _e8 = _group_0_binding_0_vs.view;
vec4 ca = (_e8 * vec4(a, 1.0));
mat4x4 _e14 = _group_0_binding_0_vs.view;
vec4 cb = (_e14 * vec4(b, 1.0));
if (!((ca.w < 0.15))) {
local = (cb.w < 0.15);
} else {
local = true;
}
bool _e28 = local;
if (_e28) {
Point _e29 = nothing();
return _e29;
}
float _e34 = ratio();
vec2 sa = ((ca.xy / vec2(ca.w)) * vec2(_e34, 1.0));
float _e42 = ratio();
vec2 sb = ((cb.xy / vec2(cb.w)) * vec2(_e42, 1.0));
along = (sb - sa);
vec2 _e48 = along;
float l_1 = length(_e48);
vec2 _e53 = along;
along = ((l_1 > 1e-5) ? (_e53 / vec2(max(l_1, 1e-6))) : vec2(1.0, 0.0));
float _e62 = along.y;
float _e65 = along.x;
vec2 side = vec2(-(_e62), _e65);
float _e70 = _group_0_binding_0_vs.size.y;
float least = (1.5 / _e70);
float true_ = (wide / ca.w);
float w_1 = max(true_, least);
float dim = min((true_ / least), 1.0);
vec2 _e81 = along;
vec2 base = ((mix(sa, sb, _e5.x) + ((_e81 * ((_e5.x * 2.0) - 1.0)) * w_1)) + ((side * ((_e5.y * 2.0) - 1.0)) * w_1));
vec4 clip = ((_e5.x > 0.5) ? cb : ca);
Point _e128 = point(a, vec3(0.0, 1.0, 0.0), vec2(((((_e5.x * 2.0) - 1.0) * ((l_1 * 0.5) + w_1)) / w_1), ((_e5.y * 2.0) - 1.0)), tone_1, vec4(((l_1 * 0.5) / w_1), dim, 0.0, 0.0));
o = _e128;
float _e131 = ratio();
o.clip = vec4(((base / vec2(_e131, 1.0)) * clip.w), clip.zw);
Point _e139 = o;
return _e139;
}
void main() {
uint i = uint(gl_VertexID);
uint k = (uint(gl_InstanceID) + naga_vs_first_instance);
float best = 1000000000.0;
vec3 to = vec3(0.0);
uint m = 0u;
vec4 _e4 = cell((k * 2u));
vec4 _e9 = cell(((k * 2u) + 1u));
int _e10 = variant();
if ((_e10 == 0)) {
vec3 _e14 = vivid(_e9.w);
float _e23 = band(_e4.w);
Point _e31 = streak(i, _e4.xyz, (_e4.xyz - (_e9.xyz * 0.03)), 0.005, vec4(_e14, (0.2 + (0.8 * pow(_e23, 2.0)))));
gl_Position = _e31.clip;
_vs2fs_location0 = _e31.at;
_vs2fs_location1 = _e31.n;
_vs2fs_location2 = _e31.uv;
_vs2fs_location3 = _e31.tone;
_vs2fs_location4 = _e31.mix_;
gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
return;
}
if ((_e10 == 1)) {
if ((_e4.w <= 0.0)) {
Point _e37 = nothing();
gl_Position = _e37.clip;
_vs2fs_location0 = _e37.at;
_vs2fs_location1 = _e37.n;
_vs2fs_location2 = _e37.uv;
_vs2fs_location3 = _e37.tone;
_vs2fs_location4 = _e37.mix_;
gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
return;
}
float _e46 = _group_0_binding_0_vs.subject.w;
float _e52 = rnd(((k % 2u) + (uint(_e46) / 2u)), 40u);
vec3 _e57 = vivid(fract(((_e9.w * 0.5) + (0.5 * _e52))));
vec3 c_2 = mix(_e57, vec3(1.0), (0.45 * lisse(1.5, 2.3, _e4.w)));
float glitter = (0.55 + (0.45 * sin(((_e4.w * 40.0) + (_e9.w * 90.0)))));
float _e86 = band(_e9.w);
Point _e105 = streak(i, _e4.xyz, (_e4.xyz - (_e9.xyz * 0.045)), (0.007 + (0.006 * _e86)), vec4(c_2, ((lisse(0.0, 0.9, _e4.w) * 0.72) * mix(1.0, glitter, lisse(1.2, 0.5, _e4.w)))));
gl_Position = _e105.clip;
_vs2fs_location0 = _e105.at;
_vs2fs_location1 = _e105.n;
_vs2fs_location2 = _e105.uv;
_vs2fs_location3 = _e105.tone;
_vs2fs_location4 = _e105.mix_;
gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
return;
}
if ((_e10 == 2)) {
if ((k < 288u)) {
float _e113 = note(int((k % 12u)));
float _e114 = keyhue();
vec3 _e122 = hue(fract((_e114 + (float((k % 12u)) / 12.0))));
vec4 _e125 = _group_0_binding_0_vs.accent;
vec3 c_3 = mix(_e122, _e125.xyz, 0.55);
Point _e144 = streak(i, _e4.xyz, _e4.xyz, (0.055 + (0.075 * _e113)), vec4(mix(c_3, vec3(1.0), 0.4), (0.9 + (3.0 * _e113))));
gl_Position = _e144.clip;
_vs2fs_location0 = _e144.at;
_vs2fs_location1 = _e144.n;
_vs2fs_location2 = _e144.uv;
_vs2fs_location3 = _e144.tone;
_vs2fs_location4 = _e144.mix_;
gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
return;
}
if ((k < (288u * 2u))) {
uint j_1 = (k - 288u);
uint n_1 = (j_1 / 12u);
vec4 _e153 = cell((j_1 * 2u));
to = _e153.xyz;
bool loop_init = true;
while(true) {
if (!loop_init) {
uint _e180 = m;
m = (_e180 + 1u);
}
loop_init = false;
uint _e160 = m;
if ((_e160 < 24u)) {
} else {
break;
}
{
uint _e163 = m;
if ((_e163 <= n_1)) {
continue;
}
uint _e165 = m;
vec4 _e173 = cell((((_e165 * 12u) + (j_1 % 12u)) * 2u));
vec3 q = _e173.xyz;
float d = distance(q, _e153.xyz);
float _e177 = best;
if ((d < _e177)) {
best = d;
to = q;
}
}
}
float _e185 = note(int((j_1 % 12u)));
vec3 _e187 = to;
vec3 _e197 = vivid((float((j_1 % 12u)) / 11.0));
Point _e204 = streak(i, _e153.xyz, _e187, (0.01 + (0.012 * _e185)), vec4(_e197, (0.16 + ((1.5 * _e185) * _e185))));
gl_Position = _e204.clip;
_vs2fs_location0 = _e204.at;
_vs2fs_location1 = _e204.n;
_vs2fs_location2 = _e204.uv;
_vs2fs_location3 = _e204.tone;
_vs2fs_location4 = _e204.mix_;
gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
return;
}
float _e207 = _group_0_binding_0_vs.time;
float blink = (0.35 + (0.65 * pow((0.5 + (0.5 * sin(((_e207 * (0.8 + (2.0 * _e9.w))) + (_e4.w * 60.0))))), 3.0)));
vec3 _e239 = vivid(_e9.w);
float _e245 = band(_e9.w);
Point _e252 = streak(i, _e4.xyz, _e4.xyz, (0.01 + (0.028 * pow(_e4.w, 6.0))), vec4(mix(_e239, vec3(1.0), 0.45), (blink * (0.45 + (1.6 * _e245)))));
gl_Position = _e252.clip;
_vs2fs_location0 = _e252.at;
_vs2fs_location1 = _e252.n;
_vs2fs_location2 = _e252.uv;
_vs2fs_location3 = _e252.tone;
_vs2fs_location4 = _e252.mix_;
gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
return;
}
float speed = length(_e9.xyz);
vec3 _e258 = vivid(lisse(0.7, 3.6, speed));
float _e267 = band(_e9.w);
Point _e278 = streak(i, _e4.xyz, (_e4.xyz - (_e9.xyz * 0.07)), 0.007, vec4(_e258, ((0.16 + (0.5 * _e267)) * lisse(0.0, 1.0, _e4.w))));
gl_Position = _e278.clip;
_vs2fs_location0 = _e278.at;
_vs2fs_location1 = _e278.n;
_vs2fs_location2 = _e278.uv;
_vs2fs_location3 = _e278.tone;
_vs2fs_location4 = _e278.mix_;
gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
return;
}
