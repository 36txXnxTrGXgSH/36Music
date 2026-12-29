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
uint i_5 = uint(f);
uint j_1 = min((i_5 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_5 / 4u)][(i_5 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j_1 / 4u)][(j_1 % 4u)];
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
vec2 i_6 = floor(p_1);
vec2 f_1 = fract(p_1);
vec2 s = ((f_1 * f_1) * (vec2(3.0) - (2.0 * f_1)));
float _e10 = hash(i_6);
float _e15 = hash((i_6 + vec2(1.0, 0.0)));
float _e22 = hash((i_6 + vec2(0.0, 1.0)));
float _e27 = hash((i_6 + vec2(1.0, 1.0)));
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
vec3 film(vec3 c_2) {
return (vec3(1.0) - exp((-(max(c_2, vec3(0.0))) * 1.3)));
}
float vignette(vec2 uv_1, float k) {
return (1.0 - (k * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
vec3 fire(vec2 uv_2) {
vec2 q_1 = vec2(0.0);
vec3 c_3 = vec3(0.0);
int i_1 = 0;
float y = (1.0 - uv_2.y);
float _e5 = ratio();
float x_1 = (uv_2.x * _e5);
float _e15 = band((abs(((uv_2.x * 2.0) - 1.0)) * 0.8));
float _e22 = _group_0_binding_0_fs.beat;
float push = ((0.26 + (0.42 * _e15)) + (0.25 * _e22));
float _e32 = _group_0_binding_0_fs.time;
q_1 = vec2((x_1 * 2.6), ((y * 1.9) - (_e32 * 1.1)));
vec2 _e38 = q_1;
vec2 _e39 = q_1;
float _e44 = _group_0_binding_0_fs.time;
float _e49 = fbm(((_e39 * 1.3) + vec2((_e44 * 0.2))));
vec2 _e50 = q_1;
float _e56 = fbm(((_e50 * 1.1) + vec2(8.0)));
q_1 = (_e38 + (0.55 * vec2(_e49, _e56)));
vec2 _e61 = q_1;
float _e64 = fbm((_e61 * 1.5));
float f_2 = clamp((((_e64 * 1.7) - ((y / push) * 0.62)) - 0.12), 0.0, 1.0);
vec4 _e78 = _group_0_binding_0_fs.second;
vec4 _e88 = _group_0_binding_0_fs.accent;
c_3 = ((((_e78.xyz * lisse(0.02, 0.35, f_2)) * 0.75) + ((_e88.xyz * lisse(0.22, 0.62, f_2)) * 0.8)) + ((vec3(1.0, 0.95, 0.8) * lisse(0.62, 1.0, f_2)) * 0.7));
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e179 = i_1;
i_1 = (_e179 + 1);
}
loop_init_1 = false;
int _e111 = i_1;
float _e115 = _group_0_binding_0_fs.shape.z;
if ((_e111 < int((26.0 * _e115)))) {
} else {
break;
}
{
int _e120 = i_1;
float _e124 = hash(vec2(float(_e120), 2.0));
int _e125 = i_1;
float _e129 = hash(vec2(float(_e125), 6.0));
float _e132 = _group_0_binding_0_fs.time;
float t = fract((_e124 + (_e132 * (0.1 + (0.18 * _e129)))));
float _e140 = ratio();
float _e144 = _group_0_binding_0_fs.time;
vec2 s_1 = vec2(((_e129 * _e140) + ((0.06 * sin(((_e144 * 2.0) + (_e124 * 40.0)))) * t)), t);
float d = distance(vec2(x_1, y), s_1);
vec3 _e158 = c_3;
vec4 _e161 = _group_0_binding_0_fs.accent;
c_3 = (_e158 + (((mix(_e161.xyz, vec3(1.0), 0.4) * (1.0 - t)) * 3e-5) / vec3(((d * d) + 1e-5))));
}
}
vec3 _e181 = c_3;
return _e181;
}
vec3 bolts(vec2 uv_3) {
vec3 c_4 = vec3(0.0);
int i_2 = 0;
float off = 0.0;
float amp = 0.0;
float fr = 0.0;
int j = 0;
float _e4 = ratio();
vec2 p_4 = ((uv_3 - vec2(0.5)) * vec2(_e4, 1.0));
vec4 _e10 = _group_0_binding_0_fs.second;
float _e18 = _group_0_binding_0_fs.time;
float _e24 = fbm(((p_4 * 3.0) + vec2((_e18 * 0.12), 0.0)));
float _e28 = _group_0_binding_0_fs.beat;
c_4 = (((_e10.xyz * 0.22) * _e24) * (0.4 + (1.2 * _e28)));
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e191 = i_2;
i_2 = (_e191 + 1);
}
loop_init_2 = false;
int _e37 = i_2;
if ((_e37 < 5)) {
} else {
break;
}
{
int _e40 = i_2;
float k_1 = float(_e40);
float _e44 = _group_0_binding_0_fs.time;
float _e57 = _group_0_binding_0_fs.subject.w;
float seed = (floor(((_e44 * (2.2 + (k_1 * 0.6))) + (k_1 * 3.0))) + (_e57 * 7.0));
float _e63 = _group_0_binding_0_fs.time;
float _e79 = band((k_1 * 0.16));
float _e86 = _group_0_binding_0_fs.beat;
float live = (pow((1.0 - fract(((_e63 * (2.2 + (k_1 * 0.6))) + (k_1 * 3.0)))), 1.6) * ((0.15 + (1.6 * _e79)) + (0.6 * _e86)));
float _e92 = hash(vec2(seed, k_1));
int _e97 = i_2;
float a_2 = (((_e92 - 0.5) * 1.1) + (((_e97 % 2) == 1) ? 1.5708 : 0.0));
mat2x2 _e106 = rot(a_2);
vec2 q_3 = (_e106 * p_4);
off = 0.0;
amp = 0.2;
fr = 2.2;
j = 0;
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e147 = j;
j = (_e147 + 1);
}
loop_init_3 = false;
int _e116 = j;
if ((_e116 < 5)) {
} else {
break;
}
{
float _e119 = off;
float _e120 = amp;
float _e122 = fr;
int _e127 = j;
float _e133 = noise(vec2(((q_3.y * _e122) + (seed * 3.7)), ((float(_e127) * 9.0) + k_1)));
off = (_e119 + ((_e120 * (_e133 - 0.5)) * 2.0));
float _e140 = amp;
amp = (_e140 * 0.52);
float _e143 = fr;
fr = (_e143 * 2.1);
}
}
float _e150 = off;
float _e156 = _group_0_binding_0_fs.size.y;
float d_1 = (abs((q_3.x - _e150)) * _e156);
vec3 _e158 = c_4;
vec4 _e161 = _group_0_binding_0_fs.accent;
vec4 _e178 = _group_0_binding_0_fs.accent;
c_4 = (_e158 + ((((mix(_e161.xyz, vec3(1.0), 0.65) * 2.2) / vec3((1.0 + ((d_1 * d_1) * 0.35)))) + ((_e178.xyz * exp((-(d_1) * 0.035))) * 0.45)) * live));
}
}
vec3 _e193 = c_4;
return _e193;
}
vec3 ink(vec2 uv_4) {
vec2 p_3 = vec2(0.0);
int i_3 = 0;
vec3 c_5 = vec3(0.0);
float _e1 = ratio();
p_3 = ((uv_4 * vec2(_e1, 1.0)) * 1.6);
float _e10 = _group_0_binding_0_fs.time;
float t_1 = (_e10 * 0.1);
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e59 = i_3;
i_3 = (_e59 + 1);
}
loop_init_4 = false;
int _e15 = i_3;
if ((_e15 < 5)) {
} else {
break;
}
{
int _e18 = i_3;
float k_2 = (float(_e18) + 1.0);
vec2 _e22 = p_3;
float _e24 = p_3.y;
float _e36 = p_3.x;
float _e49 = _group_0_binding_0_fs.bass;
p_3 = (_e22 + ((vec2(sin((((((_e24 * 1.7) * k_2) * 0.6) + (t_1 * 3.0)) + k_2)), cos(((((_e36 * 1.5) * k_2) * 0.6) - (t_1 * 2.6)))) * (0.42 + (0.2 * _e49))) / vec2(k_2)));
}
}
float _e62 = p_3.x;
float _e66 = p_3.y;
float a_3 = (0.5 + (0.5 * sin(((_e62 * 2.4) + _e66))));
float _e74 = p_3.y;
float _e78 = p_3.x;
float b = (0.5 + (0.5 * sin((((_e74 * 3.1) - (_e78 * 0.7)) + 1.0))));
vec4 _e91 = _group_0_binding_0_fs.back;
vec4 _e97 = _group_0_binding_0_fs.second;
c_5 = mix((_e91.xyz * 0.5), _e97.xyz, (a_3 * a_3));
vec3 _e102 = c_5;
vec4 _e105 = _group_0_binding_0_fs.accent;
c_5 = mix(_e102, _e105.xyz, pow(b, 2.5));
float _e111 = p_3.x;
float _e115 = p_3.y;
float gloss = pow((0.5 + (0.5 * sin(((_e111 * 7.0) + (_e115 * 6.0))))), 14.0);
vec3 _e126 = c_5;
float _e129 = _group_0_binding_0_fs.energy;
return ((_e126 * (0.75 + (0.5 * _e129))) + vec3((gloss * 0.3)));
}
vec3 plasma(vec2 uv_5) {
vec3 c_6 = vec3(0.0);
int i_4 = 0;
float _e4 = ratio();
vec2 p_5 = ((uv_5 - vec2(0.5)) * vec2(_e4, 1.0));
float r = length(p_5);
float _e14 = _group_0_binding_0_fs.beat;
float R = (0.36 + (0.015 * _e14));
if ((r < R)) {
float z = sqrt(((R * R) - (r * r)));
float a_4 = atan(p_5.y, p_5.x);
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e130 = i_4;
i_4 = (_e130 + 1);
}
loop_init_5 = false;
int _e29 = i_4;
if ((_e29 < 9)) {
} else {
break;
}
{
int _e32 = i_4;
float k_3 = float(_e32);
float _e36 = band((k_3 / 9.0));
float _e41 = _group_0_binding_0_fs.time;
float _e53 = _group_0_binding_0_fs.time;
float to = (((k_3 * 0.698) + (0.9 * sin(((_e41 * 0.23) + (k_3 * 1.9))))) + (_e53 * 0.12));
float _e61 = _group_0_binding_0_fs.time;
float _e68 = noise(vec2(((r * 9.0) - (_e61 * 2.2)), (k_3 * 11.0)));
float bend = ((((_e68 - 0.5) * 1.1) * r) / R);
float _e91 = _group_0_binding_0_fs.size.y;
float da = (((abs((fract(((((a_4 - to) - bend) / TAU) + 0.5)) - 0.5)) * TAU) * r) * _e91);
vec3 _e93 = c_6;
vec4 _e96 = _group_0_binding_0_fs.accent;
vec4 _e113 = _group_0_binding_0_fs.second;
c_6 = (_e93 + ((((mix(_e96.xyz, vec3(1.0), 0.6) * 1.3) / vec3((1.0 + ((da * da) * 0.25)))) + ((_e113.xyz * exp((-(da) * 0.06))) * 0.45)) * (0.12 + (1.3 * _e36))));
}
}
vec3 _e132 = c_6;
vec4 _e135 = _group_0_binding_0_fs.accent;
vec4 _e150 = _group_0_binding_0_fs.second;
c_6 = (_e132 + (((mix(_e135.xyz, vec3(1.0), 0.5) * exp((-(r) * 26.0))) * 1.6) + ((_e150.xyz * 0.1) * (1.0 - (z / R)))));
}
vec3 _e160 = c_6;
vec4 _e163 = _group_0_binding_0_fs.accent;
vec4 _e176 = _group_0_binding_0_fs.accent;
float _e190 = _group_0_binding_0_fs.bass;
c_6 = (_e160 + (((_e163.xyz * exp((-(abs((r - R))) * 60.0))) * 0.45) + (((_e176.xyz * exp((-(max((r - R), 0.0)) * 8.0))) * 0.12) * (0.5 + _e190))));
vec3 _e196 = c_6;
return _e196;
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec3 c = vec3(0.0);
vec4 _e3 = _group_0_binding_0_fs.back;
vec3 b_1 = (_e3.xyz * 0.18);
int _e10 = variant();
switch(_e10) {
case 1: {
vec3 _e12 = bolts(in_.uv);
c = _e12;
break;
}
case 2: {
vec3 _e14 = ink(in_.uv);
float _e18 = _group_0_binding_0_fs.look.y;
float _e22 = vignette(in_.uv, 0.35);
vec4 _e25 = dither(((_e14 * _e18) * _e22), in_.uv);
_fs2p_location0 = _e25;
return;
}
case 3: {
vec3 _e27 = plasma(in_.uv);
c = _e27;
break;
}
default: {
vec3 _e29 = fire(in_.uv);
c = _e29;
break;
}
}
vec3 _e30 = c;
float _e34 = _group_0_binding_0_fs.look.y;
vec3 _e37 = film((b_1 + (_e30 * _e34)));
vec4 _e39 = dither(_e37, in_.uv);
_fs2p_location0 = _e39;
return;
}
