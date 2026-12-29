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
const float TAU = 6.2831855;
const float NEAR = 0.1;
const float FAR = 400.0;
const int PAST = 128;
const int W = 192;
const int D = 256;
const float CELL = 0.55;
const int BLOCK = 5;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f = (clamp(x, 0.0, 1.0) * 63.0);
uint i_3 = uint(f);
uint j = min((i_3 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_3 / 4u)][(i_3 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f));
}
float hash(vec2 p) {
uint h = 0u;
uvec2 q_2 = uvec2(ivec2(floor((p * 16.0))));
h = ((q_2.x * 1597334677u) ^ (q_2.y * 3812015801u));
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
vec2 s = ((f_1 * f_1) * (vec2(3.0) - (2.0 * f_1)));
float _e10 = hash(i_4);
float _e15 = hash((i_4 + vec2(1.0, 0.0)));
float _e22 = hash((i_4 + vec2(0.0, 1.0)));
float _e27 = hash((i_4 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s.x), mix(_e22, _e27, s.x), s.y);
}
int variant() {
float _e3 = _group_0_binding_0_fs.look.x;
return int((_e3 + 0.5));
}
mat2x2 rot(float a) {
return mat2x2(vec2(cos(a), sin(a)), vec2(-(sin(a)), cos(a)));
}
float sub(int i) {
uint k_2 = uint(min(max(i, 0), 6));
float _e13 = _group_0_binding_0_fs.level2_[(k_2 / 4u)][(k_2 % 4u)];
return _e13;
}
float luck(float k) {
float _e4 = _group_0_binding_0_fs.track.x;
float _e13 = hash(vec2(((_e4 * 61.0) + k), ((k * 3.0) + 1.0)));
return _e13;
}
vec2 seeded(float k_1) {
float _e1 = luck(k_1);
float _e4 = luck((k_1 + 9.0));
return (vec2(_e1, _e4) * 400.0);
}
vec4 raise(int x_1, int r) {
float h_1 = 0.0;
float a_1 = 1.0;
vec2 q = vec2(0.0);
int i_1 = 0;
float h_2 = 0.0;
float a_2 = 0.55;
vec2 q_1 = vec2(0.0);
float prev = 1.0;
int i_2 = 0;
float n = 0.0;
vec2 p_2 = (vec2(float((x_1 - 96)), float(r)) * CELL);
float part = _group_0_binding_0_fs.walk.z;
float _e20 = _group_0_binding_0_fs.track.x;
float _e24 = hash(vec2(((part * 3.0) + 1.0), (_e20 * 40.0)));
float rough = (0.8 + (0.5 * _e24));
vec2 _e30 = seeded(1.0);
float _e38 = band(clamp((abs(p_2.x) / 34.0), 0.0, 1.0));
int _e39 = variant();
if ((_e39 == 1)) {
q = ((p_2 * 0.045) + _e30);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e73 = i_1;
i_1 = (_e73 + 1);
}
loop_init = false;
int _e52 = i_1;
if ((_e52 < 5)) {
} else {
break;
}
{
float _e55 = h_1;
float _e56 = a_1;
vec2 _e57 = q;
float _e58 = noise(_e57);
h_1 = (_e55 + (_e56 * (_e58 - 0.5)));
mat2x2 _e64 = rot(0.6);
vec2 _e65 = q;
q = ((_e64 * _e65) * 2.1);
float _e69 = a_1;
a_1 = (_e69 * 0.48);
}
}
float calm = lisse(3.0, 13.0, abs(p_2.x));
float _e80 = h_1;
float _e86 = _group_0_binding_0_fs.level1_.x;
float _e97 = noise(((p_2 * 0.4) + _e30));
return vec4(mix(-2.4, ((_e80 - 0.1) * (13.0 + (8.0 * _e86))), calm), _e38, _e97, 0.0);
}
if ((_e39 == 2)) {
vec2 k_3 = vec2(floor((float(x_1) / 5.0)), floor((float(r) / 5.0)));
float _e112 = hash((k_3 + _e30));
float near = lisse(5.0, 20.0, abs(p_2.x));
float _e131 = hash((k_3 * 3.1));
float _e132 = band(_e131);
float _e145 = hash(((k_3 * 1.7) + vec2(3.0)));
return vec4((0.6 + (((1.5 + (((13.0 * _e112) * _e112) * _e112)) * (0.35 + (0.65 * near))) * (0.6 + (0.8 * _e132)))), _e38, _e145, _e112);
}
q_1 = (((p_2 * 0.052) * rough) + _e30);
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e201 = i_2;
i_2 = (_e201 + 1);
}
loop_init_1 = false;
int _e160 = i_2;
if ((_e160 < 6)) {
} else {
break;
}
{
vec2 _e163 = q_1;
float _e164 = noise(_e163);
n = (1.0 - abs(((_e164 * 2.0) - 1.0)));
float _e173 = n;
float _e174 = n;
n = (_e173 * _e174);
float _e176 = h_2;
float _e177 = n;
float _e178 = a_2;
float _e180 = prev;
int _e182 = i_2;
float _e183 = sub(_e182);
h_2 = (_e176 + (((_e177 * _e178) * _e180) * (0.6 + (0.7 * _e183))));
float _e190 = n;
prev = _e190;
mat2x2 _e192 = rot(0.5);
vec2 _e193 = q_1;
q_1 = ((_e192 * _e193) * 2.07);
float _e197 = a_2;
a_2 = (_e197 * 0.52);
}
}
float valley = lisse(2.5, 24.0, abs((p_2.x + (5.0 * sin((p_2.y * 0.035))))));
float _e215 = h_2;
float _e224 = noise((p_2 * 0.7));
float _e231 = noise(((p_2 * 0.11) + _e30));
return vec4((((_e215 * valley) * (13.0 + (7.0 * _e38))) + (0.35 * _e224)), _e38, _e231, 0.0);
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
bool local = false;
ivec2 g = ivec2(in_.pos.xy);
float _e7 = _group_0_binding_0_fs.ground.x;
int r0_ = int(_e7);
int r_1 = (r0_ + ((((g.y - r0_) % D) + D) % D));
float _e21 = _group_0_binding_0_fs.ground.z;
if ((r_1 < int(_e21))) {
float _e29 = _group_0_binding_0_fs.ground.w;
local = (_e29 < 0.5);
} else {
local = false;
}
bool _e33 = local;
if (_e33) {
discard;
}
vec4 _e35 = raise(g.x, r_1);
_fs2p_location0 = _e35;
return;
}
