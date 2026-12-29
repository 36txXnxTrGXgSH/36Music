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
float fbm(vec2 q) {
vec2 p_2 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i = 0;
p_2 = q;
float _e9 = _group_0_binding_0_fs.shape.z;
int n = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i;
i = (_e36 + 1);
}
loop_init = false;
int _e17 = i;
if ((_e17 < n)) {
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
int variant() {
float _e3 = _group_0_binding_0_fs.look.x;
return int((_e3 + 0.5));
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
vec3 film(vec3 c_2) {
return (vec3(1.0) - exp((-(max(c_2, vec3(0.0))) * 1.3)));
}
vec3 field(vec2 uv_1) {
vec2 _e3 = _group_0_binding_0_fs.size;
vec2 q_3 = ((uv_1 * _e3) / vec2(5.0));
float _e9 = hash(floor(q_3));
float d = length((fract(q_3) - vec2(0.5)));
vec3 _e20 = tint(fract((_e9 * 90.0)));
float _e32 = _group_0_binding_0_fs.time;
return (((mix(vec3(1.0), _e20, 0.4) * step(0.992, _e9)) * lisse(0.35, 0.0, d)) * (0.4 + (0.6 * sin(((_e32 * 2.0) + (_e9 * 900.0))))));
}
vec3 spiral(vec2 p0_) {
vec3 c_3 = vec3(0.0);
mat2x2 _e2 = rot(0.35);
vec2 q_4 = (_e2 * p0_);
vec2 p_4 = vec2(q_4.x, (q_4.y * 2.1));
float r = (length(p_4) + 0.0001);
float a_2 = atan(p_4.y, p_4.x);
float _e23 = _group_0_binding_0_fs.time;
float arm = (((a_2 * 2.0) + (log(r) * 5.2)) - (_e23 * 0.35));
float w = pow((0.5 + (0.5 * cos(arm))), 2.2);
float _e45 = _group_0_binding_0_fs.time;
float _e50 = fbm((((vec2(cos(a_2), sin(a_2)) * r) * 9.0) + vec2((log(r) * 3.0), (_e45 * 0.04))));
float _e56 = band(clamp((r * 1.25), 0.0, 1.0));
float fall = exp((-(r) * 4.0));
vec4 _e63 = _group_0_binding_0_fs.accent;
vec4 _e67 = _group_0_binding_0_fs.second;
c_3 = ((((mix(_e63.xyz, _e67.xyz, clamp((r * 2.0), 0.0, 1.0)) * w) * _e50) * fall) * (1.6 + (4.0 * _e56)));
float _e86 = _group_0_binding_0_fs.time;
mat2x2 _e93 = rot(((-(_e86) * 0.18) / (0.3 + r)));
vec2 g = ((_e93 * p_4) * 46.0);
float _e98 = hash(floor(g));
float d_1 = length((fract(g) - vec2(0.5)));
vec3 _e104 = c_3;
vec3 _e107 = tint(_e98);
c_3 = (_e104 + (((((mix(vec3(1.0), _e107, 0.4) * step(0.8, _e98)) * lisse(0.3, 0.0, d_1)) * (0.25 + w)) * fall) * (0.7 + (2.6 * _e56))));
vec3 _e127 = c_3;
vec4 _e134 = _group_0_binding_0_fs.accent;
float _e145 = _group_0_binding_0_fs.beat;
return (_e127 + ((mix(vec3(1.0, 0.92, 0.8), _e134.xyz, 0.3) * exp((-(r) * 13.0))) * (1.3 + (0.9 * _e145))));
}
vec3 nebula(vec2 p_3) {
vec3 c_4 = vec3(0.0);
int i_1 = 0;
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e85 = i_1;
i_1 = (_e85 + 1);
}
loop_init_1 = false;
int _e6 = i_1;
if ((_e6 < 5)) {
} else {
break;
}
{
int _e9 = i_1;
float k = float(_e9);
float z = (1.0 + (k * 0.45));
float _e20 = _group_0_binding_0_fs.time;
vec2 q_5 = (((p_3 * z) * 1.5) + vec2(((_e20 * 0.025) * z), (k * 7.1)));
float _e31 = fbm((q_5 + vec2(3.0)));
float _e35 = fbm((q_5 + vec2(9.0)));
vec2 w_1 = vec2(_e31, _e35);
float _e42 = fbm(((q_5 * 1.4) + (w_1 * 1.7)));
float _e48 = band((k * 0.18));
float d_2 = (lisse(0.42, 0.85, _e42) * (0.7 + (1.3 * _e48)));
vec3 _e54 = c_4;
vec4 _e57 = _group_0_binding_0_fs.second;
vec4 _e61 = _group_0_binding_0_fs.accent;
c_4 = (_e54 + (((mix(_e57.xyz, _e61.xyz, ((w_1.x * 1.5) - 0.2)) * d_2) * (0.75 - (0.1 * k))) + ((vec3(1.0) * pow(d_2, 6.0)) * 0.2)));
}
}
vec3 _e87 = c_4;
return _e87;
}
vec3 hole(vec2 p0_1) {
vec3 ro = vec3(0.0, 0.55, -4.2);
vec3 rd = vec3(0.0);
vec3 c_5 = vec3(0.0);
float free = 1.0;
vec3 q_1 = vec3(0.0);
vec3 v_1 = vec3(0.0);
int i_2 = 0;
bool local = false;
bool local_1 = false;
rd = normalize(vec3(p0_1.x, (-(p0_1.y) - 0.13), 1.1));
vec3 _e20 = ro;
q_1 = _e20;
vec3 _e22 = rd;
v_1 = _e22;
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e176 = i_2;
i_2 = (_e176 + 1);
}
loop_init_2 = false;
int _e26 = i_2;
if ((_e26 < 90)) {
} else {
break;
}
{
vec3 _e29 = q_1;
vec3 _e30 = q_1;
float r2_ = dot(_e29, _e30);
float r_1 = sqrt(r2_);
if ((r_1 < 0.42)) {
vec3 _e35 = c_5;
return _e35;
}
if ((r_1 > 6.0)) {
int _e40 = i_2;
local = (_e40 > 20);
} else {
local = false;
}
bool _e44 = local;
if (_e44) {
break;
}
float s_1 = clamp((r_1 * 0.11), 0.03, 0.22);
vec3 _e50 = v_1;
vec3 _e51 = q_1;
v_1 = normalize((_e50 - ((_e51 * (0.62 / (r2_ * r_1))) * s_1)));
vec3 _e59 = q_1;
vec3 _e60 = v_1;
vec3 n_1 = (_e59 + (_e60 * s_1));
float _e64 = q_1.y;
if (((_e64 * n_1.y) < 0.0)) {
vec3 _e69 = q_1;
float _e71 = q_1.y;
float _e74 = q_1.y;
vec3 h_1 = mix(_e69, n_1, (abs(_e71) / (abs(_e74) + abs(n_1.y))));
float d_3 = length(h_1.xz);
if ((d_3 > 0.75)) {
local_1 = (d_3 < 2.6);
} else {
local_1 = false;
}
bool _e90 = local_1;
if (_e90) {
float _e96 = _group_0_binding_0_fs.time;
float a_3 = (atan(h_1.z, h_1.x) + ((_e96 * 1.4) / pow(d_3, 1.5)));
float k_1 = ((d_3 - 0.75) / 1.85);
float _e111 = noise(vec2((d_3 * 13.0), 3.0));
float _e123 = fbm((((vec2(cos(a_3), sin(a_3)) * d_3) * 2.2) + vec2(5.0)));
float g_1 = ((_e111 * 0.6) + (0.8 * _e123));
vec4 _e133 = _group_0_binding_0_fs.accent;
vec4 _e141 = _group_0_binding_0_fs.second;
vec3 hot = mix(mix(vec3(1.0, 0.95, 0.85), _e133.xyz, lisse(0.0, 0.35, k_1)), _e141.xyz, lisse(0.3, 1.0, k_1));
float doppler = (1.0 + ((0.55 * h_1.x) / d_3));
vec3 _e153 = c_5;
float _e154 = free;
float _e162 = band((k_1 * 0.8));
c_5 = (_e153 + ((((((_e154 * hot) * g_1) * (1.0 - k_1)) * (0.8 + (2.2 * _e162))) * doppler) * 1.25));
float _e172 = free;
free = (_e172 * 0.55);
}
}
q_1 = n_1;
}
}
vec3 _e178 = c_5;
vec3 _e179 = v_1;
vec3 _e186 = field(((_e179.xy * 0.5) + vec2(0.5)));
float _e187 = free;
return (_e178 + (_e186 * _e187));
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec3 c = vec3(0.0);
float _e5 = ratio();
float _e9 = ratio();
vec2 p_5 = (((in_.uv - vec2(0.5)) * vec2(_e5, 1.0)) / vec2(min(_e9, 1.0)));
int _e17 = variant();
switch(_e17) {
case 1: {
vec3 _e18 = nebula(p_5);
vec3 _e20 = field(in_.uv);
c = (_e18 + _e20);
break;
}
case 2: {
vec3 _e22 = hole(p_5);
c = _e22;
break;
}
default: {
vec3 _e23 = spiral(p_5);
vec3 _e25 = field(in_.uv);
c = (_e23 + (_e25 * 0.7));
break;
}
}
vec3 _e29 = c;
float _e33 = _group_0_binding_0_fs.look.y;
vec4 _e37 = _group_0_binding_0_fs.back;
vec3 _e42 = film(((_e29 * _e33) + (_e37.xyz * 0.1)));
vec4 _e44 = dither(_e42, in_.uv);
_fs2p_location0 = _e44;
return;
}
