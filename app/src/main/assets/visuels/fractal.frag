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
uint i_4 = uint(f);
uint j = min((i_4 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_4 / 4u)][(i_4 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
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
vec3 film(vec3 c_2) {
return (vec3(1.0) - exp((-(max(c_2, vec3(0.0))) * 1.3)));
}
vec3 mandala(vec2 p0_) {
vec2 p_1 = vec2(0.0);
vec3 c_3 = vec3(0.0);
int i = 0;
p_1 = (p0_ * 1.7);
float r0_ = length(p0_);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e121 = i;
i = (_e121 + 1);
}
loop_init = false;
int _e10 = i;
if ((_e10 < 5)) {
} else {
break;
}
{
int _e13 = i;
float k = float(_e13);
float _e17 = _group_0_binding_0_fs.time;
float _e23 = hash(vec2(floor((_e17 / 45.0)), 1.0));
float n_2 = (5.0 + floor((3.0 * _e23)));
float s_1 = (TAU / n_2);
float _e32 = p_1.y;
float _e34 = p_1.x;
float a_1 = (abs((fract(((atan(_e32, _e34) / s_1) + 0.5)) - 0.5)) * s_1);
vec2 _e44 = p_1;
p_1 = (length(_e44) * vec2(cos(a_1), sin(a_1)));
float _e52 = _group_0_binding_0_fs.time;
mat2x2 _e59 = rot((0.35 * sin(((_e52 * 0.07) + k))));
vec2 _e60 = p_1;
float _e63 = _group_0_binding_0_fs.bass;
p_1 = ((_e59 * (_e60 - vec2((0.46 + (0.08 * _e63)), 0.1))) * 1.42);
vec2 _e74 = p_1;
float _e80 = _group_0_binding_0_fs.time;
float d_1 = (abs(sin((((length(_e74) * 7.0) - (_e80 * 0.6)) + k))) / 7.0);
float _e95 = band(fract(((k * 0.17) + (r0_ * 0.6))));
vec3 _e96 = c_3;
vec3 _e101 = tint(fract(((k * 0.31) + r0_)));
c_3 = (_e96 + (((_e101 * pow((0.013 / max(d_1, 0.002)), 1.25)) * (0.25 + (1.2 * _e95))) * exp((-(k) * 0.25))));
}
}
vec3 _e123 = c_3;
return (_e123 * lisse(1.2, 0.2, r0_));
}
vec3 julia(vec2 p0_1) {
vec2 z = vec2(0.0);
float trap = 9.0;
float n = 0.0;
int i_1 = 0;
float _e3 = _group_0_binding_0_fs.time;
mat2x2 _e6 = rot((_e3 * 0.05));
float _e10 = _group_0_binding_0_fs.bass;
z = ((_e6 * p0_1) * (2.5 - (0.25 * _e10)));
float _e19 = _group_0_binding_0_fs.time;
float a_2 = (_e19 * 0.11);
float _e31 = _group_0_binding_0_fs.beat;
vec2 k_1 = (vec2((0.7885 * cos(a_2)), (0.7885 * sin(a_2))) + vec2((0.02 * _e31)));
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e87 = i_1;
i_1 = (_e87 + 1);
}
loop_init_1 = false;
int _e42 = i_1;
if ((_e42 < 80)) {
} else {
break;
}
{
float _e46 = z.x;
float _e48 = z.x;
float _e51 = z.y;
float _e53 = z.y;
float _e57 = z.x;
float _e61 = z.y;
z = (vec2(((_e46 * _e48) - (_e51 * _e53)), ((2.0 * _e57) * _e61)) + k_1);
float _e65 = trap;
vec2 _e66 = z;
float _e72 = _group_0_binding_0_fs.energy;
trap = min(_e65, abs(((length(_e66) - 0.5) - (0.3 * _e72))));
vec2 _e78 = z;
vec2 _e79 = z;
if ((dot(_e78, _e79) > 60.0)) {
break;
}
float _e83 = n;
n = (_e83 + 1.0);
}
}
float _e89 = n;
vec2 _e92 = z;
vec2 _e93 = z;
float m = ((_e89 + 1.0) - log2(max(log2(max(dot(_e92, _e93), 1.01)), 0.01)));
float e = clamp((m / 42.0), 0.0, 1.0);
float _e111 = _group_0_binding_0_fs.time;
vec3 _e120 = tint((0.5 + (0.5 * sin(((m * 0.22) + (_e111 * 0.3))))));
float _e127 = band(fract((m * 0.03)));
vec4 _e135 = _group_0_binding_0_fs.accent;
float _e137 = trap;
return (((_e120 * pow(e, 0.8)) * (0.6 + (1.2 * _e127))) + ((_e135.xyz * exp((-(_e137) * 14.0))) * 0.6));
}
vec2 nave(vec3 q) {
vec3 p_2 = vec3(0.0);
float d = -9.0;
float s = 1.0;
float level = 0.0;
int i_2 = 0;
p_2 = q;
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e60 = i_2;
i_2 = (_e60 + 1);
}
loop_init_2 = false;
int _e10 = i_2;
if ((_e10 < 4)) {
} else {
break;
}
{
vec3 _e13 = p_2;
float _e14 = s;
vec3 a_3 = ((fract(((_e13 * _e14) * 0.5)) * 2.0) - vec3(1.0));
float _e24 = s;
s = (_e24 * 3.0);
vec3 r = abs((vec3(1.0) - (3.0 * abs(a_3))));
float _e49 = _group_0_binding_0_fs.bass;
float _e53 = s;
float c_5 = (((min(max(r.x, r.y), min(max(r.y, r.z), max(r.z, r.x))) - 1.0) - (0.1 * _e49)) / _e53);
float _e55 = d;
if ((c_5 > _e55)) {
d = c_5;
int _e57 = i_2;
level = float(_e57);
}
}
}
float _e62 = d;
float _e63 = level;
return vec2(_e62, _e63);
}
vec3 cathedral(vec2 p_3) {
vec3 rd = vec3(0.0);
float t_1 = 0.02;
int n_1 = 0;
vec2 h_1 = vec2(0.0);
int i_3 = 0;
bool local = false;
vec3 c_4 = vec3(0.0);
float _e3 = _group_0_binding_0_fs.time;
float _e11 = _group_0_binding_0_fs.time;
float _e19 = _group_0_binding_0_fs.time;
vec3 ro = vec3((0.1 * sin((_e3 * 0.3))), (0.08 * cos((_e11 * 0.23))), (_e19 * 0.32));
rd = normalize(vec3(p_3.x, -(p_3.y), 0.8));
float _e32 = _group_0_binding_0_fs.time;
mat2x2 _e35 = rot((_e32 * 0.06));
vec3 _e36 = rd;
vec2 w = (_e35 * _e36.xy);
float _e40 = rd.z;
rd = vec3(w, _e40);
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e83 = i_3;
i_3 = (_e83 + 1);
}
loop_init_3 = false;
int _e51 = i_3;
if ((_e51 < 80)) {
} else {
break;
}
{
vec3 _e54 = rd;
float _e55 = t_1;
vec2 _e58 = nave((ro + (_e54 * _e55)));
h_1 = _e58;
int _e59 = i_3;
n_1 = _e59;
float _e61 = h_1.x;
float _e62 = t_1;
if (!((_e61 < (0.0007 * (1.0 + (_e62 * 2.0)))))) {
float _e73 = t_1;
local = (_e73 > 9.0);
} else {
local = true;
}
bool _e77 = local;
if (_e77) {
break;
}
float _e78 = t_1;
float _e80 = h_1.x;
t_1 = (_e78 + _e80);
}
}
vec4 _e87 = _group_0_binding_0_fs.back;
vec3 _e92 = tint(0.5);
float _e95 = _group_0_binding_0_fs.bass;
vec3 far = ((_e87.xyz * 0.35) + (_e92 * (0.1 + (0.3 * _e95))));
float _e102 = t_1;
if ((_e102 > 9.0)) {
return far;
}
vec3 _e105 = rd;
float _e106 = t_1;
vec3 q_2 = (ro + (_e105 * _e106));
vec2 e_1 = vec2(0.001, -0.001);
vec2 _e115 = nave((q_2 + e_1.xyy));
vec2 _e121 = nave((q_2 + e_1.yyx));
vec2 _e128 = nave((q_2 + e_1.yxy));
vec2 _e135 = nave((q_2 + e_1.xxx));
vec3 nn = normalize(((((e_1.xyy * _e115.x) + (e_1.yyx * _e121.x)) + (e_1.yxy * _e128.x)) + (e_1.xxx * _e135.x)));
int _e140 = n_1;
float ao = pow((1.0 - (float(_e140) / 80.0)), 1.6);
float face = ((0.25 + (0.55 * abs(nn.y))) + (0.3 * abs(nn.x)));
float _e160 = h_1.y;
vec3 _e163 = tint((_e160 / 3.0));
float _e168 = t_1;
c_4 = ((((_e163 * face) * ao) * 0.75) * exp((-(_e168) * 0.25)));
vec3 g = abs((fract((q_2 * 4.5)) - vec3(0.5)));
float vein = lisse(0.03, 0.0, min(min((g.x + abs(nn.x)), (g.y + abs(nn.y))), (g.z + abs(nn.z))));
vec3 _e199 = c_4;
float _e201 = h_1.y;
vec3 _e206 = tint((1.0 - (_e201 / 3.0)));
float _e212 = band(fract((q_2.z * 0.25)));
float _e218 = t_1;
c_4 = (_e199 + (((_e206 * vein) * (0.1 + (1.4 * _e212))) * exp((-(_e218) * 0.35))));
vec3 _e225 = c_4;
vec4 _e228 = _group_0_binding_0_fs.accent;
float _e230 = t_1;
float _e233 = _group_0_binding_0_fs.beat;
float _e247 = _group_0_binding_0_fs.beat;
c_4 = (_e225 + (((_e228.xyz * exp((-(abs((_e230 - ((1.0 - _e233) * 6.0)))) * 2.5))) * _e247) * 0.8));
vec3 _e252 = c_4;
float _e253 = t_1;
return mix(far, _e252, exp((-(_e253) * 0.3)));
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec3 c = vec3(0.0);
float _e5 = ratio();
float _e9 = ratio();
vec2 p_4 = (((in_.uv - vec2(0.5)) * vec2(_e5, 1.0)) / vec2(min(_e9, 1.0)));
int _e17 = variant();
switch(_e17) {
case 1: {
vec3 _e18 = cathedral(p_4);
c = _e18;
break;
}
case 2: {
vec3 _e19 = julia(p_4);
c = _e19;
break;
}
default: {
vec3 _e20 = mandala(p_4);
c = _e20;
break;
}
}
vec3 _e21 = c;
float _e25 = _group_0_binding_0_fs.look.y;
vec4 _e29 = _group_0_binding_0_fs.back;
vec3 _e34 = film(((_e21 * _e25) + (_e29.xyz * 0.15)));
vec4 _e36 = dither(_e34, in_.uv);
_fs2p_location0 = _e36;
return;
}
