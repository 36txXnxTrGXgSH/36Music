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
vec2 s_1 = ((f_1 * f_1) * (vec2(3.0) - (2.0 * f_1)));
float _e10 = hash(i_4);
float _e15 = hash((i_4 + vec2(1.0, 0.0)));
float _e22 = hash((i_4 + vec2(0.0, 1.0)));
float _e27 = hash((i_4 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_1.x), mix(_e22, _e27, s_1.x), s_1.y);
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
float loopband(float s) {
float _e9 = band((1.0 - abs(((fract(s) * 2.0) - 1.0))));
return _e9;
}
float vignette(vec2 uv_1, float k) {
return (1.0 - (k * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
float note(int i_1) {
uint k_1 = uint((((i_1 % 12) + 12) % 12));
float _e16 = _group_0_binding_0_fs.notes[(k_1 / 4u)][(k_1 % 4u)];
return _e16;
}
vec2 centre(vec2 uv_2) {
float _e4 = ratio();
return ((uv_2 - vec2(0.5)) * vec2(_e4, 1.0));
}
float oil(vec2 p_3) {
float _e3 = _group_0_binding_0_fs.time;
float t = (_e3 * 0.07);
float _e10 = fbm(((p_3 * 1.4) + vec2(t)));
float _e19 = fbm((((p_3 * 1.4) + vec2(5.2, 1.3)) - vec2(t)));
vec2 q_2 = vec2(_e10, _e19);
float _e34 = fbm(((((p_3 * 1.4) + (3.0 * q_2)) + vec2(1.7, 9.2)) + vec2((t * 1.4))));
float _e44 = fbm((((p_3 * 1.4) + (3.0 * q_2)) + vec2(8.3, 2.8)));
vec2 r = vec2(_e34, _e44);
float _e51 = _group_0_binding_0_fs.level1_.x;
float _e58 = fbm(((p_3 * 1.3) + ((2.2 + (1.6 * _e51)) * r)));
return _e58;
}
vec3 liquid(vec2 uv_3) {
vec2 slope = vec2(0.0);
vec3 c_2 = vec3(0.0);
vec2 _e1 = centre(uv_3);
float _e7 = _group_0_binding_0_fs.track.x;
vec2 p_4 = ((_e1 * 1.5) + vec2((_e7 * 9.0)));
float _e13 = oil(p_4);
float _e14 = dFdx(_e13);
float _e16 = dFdx(p_4.x);
float _e20 = dFdy(_e13);
float _e22 = dFdy(p_4.y);
slope = (-(vec2((_e14 / max(_e16, 1e-5)), (_e20 / max(_e22, 1e-5)))) * 0.006);
float _e33 = _group_0_binding_0_fs.shape.z;
if ((_e33 > 0.9)) {
float _e39 = oil((p_4 + vec2(0.006, 0.0)));
float _e44 = oil((p_4 + vec2(0.0, 0.006)));
slope = vec2((_e13 - _e39), (_e13 - _e44));
}
vec2 _e47 = slope;
vec3 n_1 = normalize(vec3(_e47, (0.006 * 1.5)));
float _e54 = _group_0_binding_0_fs.time;
vec3 l = normalize(vec3((0.5 * sin((_e54 * 0.3))), 0.6, 0.7));
float shade = max(dot(n_1, l), 0.0);
float shine = pow(max(dot(reflect(-(l), n_1), vec3(0.0, 0.0, 1.0)), 0.0), 40.0);
float s_2 = lisse(0.25, 0.75, _e13);
vec4 _e83 = _group_0_binding_0_fs.back;
vec4 _e87 = _group_0_binding_0_fs.second;
c_2 = mix(_e83.xyz, _e87.xyz, lisse(0.0, 0.55, s_2));
vec3 _e94 = c_2;
vec4 _e97 = _group_0_binding_0_fs.accent;
float _e102 = _group_0_binding_0_fs.level1_.y;
c_2 = mix(_e94, _e97.xyz, lisse(0.5, 0.95, (s_2 + (0.25 * (_e102 - 0.3)))));
vec3 _e112 = c_2;
vec4 _e122 = _group_0_binding_0_fs.accent;
float _e130 = _group_0_binding_0_fs.level1_.z;
float _e137 = _group_0_binding_0_fs.beat;
return ((_e112 * (0.35 + (0.85 * shade))) + ((mix(vec3(1.0), _e122.xyz, 0.3) * shine) * ((0.35 + (0.6 * _e130)) + (0.3 * _e137))));
}
vec3 organ(vec2 uv_4) {
vec3 c_3 = vec3(0.0);
bool local = false;
vec3 pipe = vec3(0.0);
bool local_1 = false;
bool local_2 = false;
bool local_3 = false;
int white[7] = int[7](0, 2, 4, 5, 7, 9, 11);
float x_2 = (((uv_4.x - 0.5) * 0.94) + 0.5);
vec4 _e11 = _group_0_binding_0_fs.back;
float _e20 = fbm(vec2((uv_4.x * 40.0), (uv_4.y * 3.0)));
vec4 _e28 = _group_0_binding_0_fs.second;
vec3 wood = ((_e11.xyz * (0.9 + (0.5 * _e20))) + (_e28.xyz * 0.05));
c_3 = (wood * 0.55);
float s_3 = (((x_2 - 0.03) / 0.94) * 24.0);
float i_5 = floor(s_3);
float f_2 = (fract(s_3) - 0.5);
if ((s_3 >= 0.0)) {
local = (s_3 < 24.0);
} else {
local = false;
}
bool _e52 = local;
if (_e52) {
float side = (abs((i_5 - ((24.0 - 1.0) * 0.5))) / (24.0 * 0.5));
float top = ((0.1 + (0.2 * (0.5 + (0.5 * cos((side * TAU)))))) + (0.1 * side));
int k_2 = int(i_5);
float _e77 = note(k_2);
float _e78 = note(k_2);
float lit = (_e77 * (0.35 + (0.65 * step(0.35, _e78))));
float body = ((step(abs(f_2), 0.4) * step(top, uv_4.y)) * step(uv_4.y, 0.8));
float round_ = sqrt(max((1.0 - pow((f_2 / 0.4), 2.0)), 0.0));
vec4 _e105 = _group_0_binding_0_fs.second;
vec3 metal = ((mix(_e105.xyz, vec3(0.85, 0.83, 0.78), 0.62) * (0.18 + (0.7 * pow(round_, 1.4)))) + (vec3(0.55, 0.55, 0.55) * pow(max((1.0 - (abs((f_2 + 0.14)) * 4.2)), 0.0), 3.0)));
float glow = (lit * exp((-(abs(((uv_4.y - 0.8) + 0.1))) * 5.0)));
vec4 _e149 = _group_0_binding_0_fs.accent;
vec3 warm = mix(_e149.xyz, vec3(1.0), 0.25);
pipe = ((metal * (0.45 + (0.4 * lit))) + (warm * ((glow * 1.1) + (lit * 0.16))));
float my = (((uv_4.y - 0.8) + 0.12) / 0.03);
float mouth = (step(abs(f_2), (0.4 * 0.62)) * lisse(1.0, 0.75, abs(my)));
vec3 _e183 = pipe;
pipe = mix(_e183, (warm * (0.05 + (1.5 * lit))), mouth);
vec3 _e190 = c_3;
vec3 _e191 = pipe;
c_3 = mix(_e190, _e191, body);
float up = (top - uv_4.y);
float _e215 = _group_0_binding_0_fs.time;
float _e220 = noise(vec2((s_3 * 3.0), ((uv_4.y * 20.0) + (_e215 * 4.0))));
float puff = ((((lisse(0.45, 0.0, abs(f_2)) * lit) * step(0.0, up)) * exp((-(up) * 9.0))) * (0.35 + (0.8 * _e220)));
vec3 _e226 = c_3;
vec4 _e229 = _group_0_binding_0_fs.accent;
c_3 = (_e226 + ((_e229.xyz * puff) * 0.9));
}
float shelf = lisse((0.8 - 0.002), (0.8 + 0.002), uv_4.y);
vec3 _e241 = c_3;
c_3 = mix(_e241, (wood * (1.25 - (1.6 * (uv_4.y - 0.8)))), shelf);
vec3 _e250 = c_3;
vec4 _e253 = _group_0_binding_0_fs.accent;
float _e267 = _group_0_binding_0_fs.bass;
c_3 = (_e250 + (((_e253.xyz * 0.5) * exp((-(abs((uv_4.y - 0.8))) * 240.0))) * (0.3 + _e267)));
int key = int(floor((((uv_4.x - 0.2) / 0.6) * 14.0)));
float fx = fract((((uv_4.x - 0.2) / 0.6) * 14.0));
if ((uv_4.x > 0.2)) {
local_1 = (uv_4.x < 0.8);
} else {
local_1 = false;
}
bool _e298 = local_1;
if (_e298) {
local_2 = (uv_4.y > 0.87);
} else {
local_2 = false;
}
bool _e305 = local_2;
if (_e305) {
local_3 = (uv_4.y < 0.965);
} else {
local_3 = false;
}
bool _e312 = local_3;
if (_e312) {
int _e326 = white[uint((key % 7))];
float _e327 = note(_e326);
vec4 _e344 = _group_0_binding_0_fs.accent;
c_3 = ((mix((vec3(0.9, 0.87, 0.8) * (1.0 - ((0.3 * (0.965 - uv_4.y)) * 4.0))), _e344.xyz, (0.75 * lisse(0.3, 0.9, _e327))) * lisse(0.0, 0.06, fx)) * lisse(1.0, 0.94, fx));
}
vec3 _e360 = c_3;
return _e360;
}
vec3 flower(vec2 uv_5) {
vec3 c_4 = vec3(0.0);
float best = 1000000000.0;
float id = 0.0;
int i_2 = 0;
bool local_4 = false;
float _e3 = _group_0_binding_0_fs.time;
mat2x2 _e6 = rot((_e3 * 0.04));
vec2 _e7 = centre(uv_5);
vec2 p_5 = (_e6 * _e7);
float r_1 = length(p_5);
float _e13 = _group_0_binding_0_fs.bass;
float size = (0.0185 * (1.0 + (0.1 * _e13)));
float n0_ = floor(pow((r_1 / size), 2.0));
vec4 _e26 = _group_0_binding_0_fs.back;
c_4 = (_e26.xyz * (0.55 + (0.5 * exp((-(r_1) * 2.0)))));
int reach = (int((1.7 * sqrt(n0_))) + 2);
i_2 = -(reach);
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e75 = i_2;
i_2 = (_e75 + 1);
}
loop_init_1 = false;
int _e50 = i_2;
if ((_e50 <= reach)) {
} else {
break;
}
{
int _e52 = i_2;
float n_2 = (n0_ + float(_e52));
if (!((n_2 < 1.0))) {
local_4 = (n_2 > 620.0);
} else {
local_4 = true;
}
bool _e63 = local_4;
if (_e63) {
continue;
}
float a_3 = (n_2 * 2.3999631);
float d = distance(p_5, ((size * sqrt(n_2)) * vec2(cos(a_3), sin(a_3))));
float _e72 = best;
if ((d < _e72)) {
best = d;
id = n_2;
}
}
}
float _e77 = best;
if ((_e77 < 1.0)) {
float _e80 = id;
float k_3 = sqrt((_e80 / 620.0));
float _e86 = band((k_3 * 0.95));
float dot_ = (size * (0.34 + (0.62 * _e86)));
vec4 _e94 = _group_0_binding_0_fs.accent;
vec4 _e102 = _group_0_binding_0_fs.second;
vec4 _e106 = _group_0_binding_0_fs.accent;
float _e112 = _group_0_binding_0_fs.time;
vec3 col = mix(mix(_e94.xyz, vec3(1.0), 0.35), mix(_e102.xyz, _e106.xyz, (0.3 + ((0.7 * sin(((k_3 * 9.0) - (_e112 * 0.8)))) * 0.5))), k_3);
float _e127 = best;
float lit_1 = lisse(dot_, (dot_ * 0.55), _e127);
vec3 _e129 = c_4;
c_4 = mix(_e129, (col * (0.4 + (1.0 * _e86))), lit_1);
vec3 _e136 = c_4;
float _e137 = best;
c_4 = (_e136 + (((col * exp(((-(_e137) / size) * 2.2))) * 0.22) * _e86));
}
float a_4 = atan(p_5.y, p_5.x);
float _e154 = _group_0_binding_0_fs.level1_.y;
float petal = (0.475 + (0.045 * _e154));
float _e167 = loopband((a_4 / TAU));
float edge = (petal + ((0.075 * abs(sin((a_4 * 10.5)))) * (0.8 + (0.8 * _e167))));
float ring = (lisse((edge + 0.004), (edge - 0.004), r_1) * lisse((petal - 0.012), petal, r_1));
vec3 _e183 = c_4;
vec4 _e186 = _group_0_binding_0_fs.accent;
vec4 _e190 = _group_0_binding_0_fs.second;
float _e199 = _group_0_binding_0_fs.level1_.y;
return mix(_e183, (mix(_e186.xyz, _e190.xyz, ((r_1 - petal) * 9.0)) * (0.7 + (0.4 * _e199))), (ring * 0.95));
}
vec3 cells(vec2 uv_6) {
float a_2 = 9.0;
float b = 9.0;
vec2 near = vec2(0.0);
vec2 way = vec2(0.0);
int y = -1;
int x_1 = 0;
vec3 c_5 = vec3(0.0);
vec2 _e1 = centre(uv_6);
float _e6 = _group_0_binding_0_fs.time;
vec2 p_6 = ((_e1 * 5.0) + vec2((_e6 * 0.07), 0.0));
vec2 g = floor(p_6);
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e75 = y;
y = (_e75 + 1);
}
loop_init_2 = false;
int _e25 = y;
if ((_e25 <= 1)) {
} else {
break;
}
{
x_1 = -1;
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e72 = x_1;
x_1 = (_e72 + 1);
}
loop_init_3 = false;
int _e30 = x_1;
if ((_e30 <= 1)) {
} else {
break;
}
{
int _e33 = x_1;
int _e35 = y;
vec2 o = (g + vec2(float(_e33), float(_e35)));
float _e39 = hash(o);
float _e43 = hash((o + vec2(57.0)));
vec2 h_1 = vec2(_e39, _e43);
float _e50 = _group_0_binding_0_fs.time;
vec2 at = ((o + vec2(0.5)) + (0.36 * sin(((_e50 * (vec2(0.3) + (0.5 * h_1))) + (h_1 * 40.0)))));
float d_1 = distance(p_6, at);
float _e65 = a_2;
if ((d_1 < _e65)) {
float _e67 = a_2;
b = _e67;
a_2 = d_1;
near = o;
way = (p_6 - at);
} else {
float _e69 = b;
if ((d_1 < _e69)) {
b = d_1;
}
}
}
}
}
}
vec2 _e77 = near;
float _e81 = hash((_e77 + vec2(13.0)));
float _e82 = band(_e81);
float _e83 = b;
float _e84 = a_2;
float wall = (_e83 - _e84);
vec4 _e88 = _group_0_binding_0_fs.second;
vec4 _e92 = _group_0_binding_0_fs.accent;
vec3 col_1 = mix(_e88.xyz, _e92.xyz, _e81);
float inside = lisse(0.03, 0.22, wall);
vec4 _e115 = _group_0_binding_0_fs.back;
c_5 = (mix((mix(col_1, vec3(1.0), 0.35) * (0.35 + (0.6 * _e82))), (col_1 * (0.1 + (0.55 * _e82))), inside) + (_e115.xyz * 0.5));
float heart = (0.13 + (0.1 * _e82));
vec2 _e125 = way;
float q_3 = length((_e125 - (0.05 * vec2(sin((_e81 * 50.0)), cos((_e81 * 50.0))))));
vec3 _e137 = c_5;
vec4 _e140 = _group_0_binding_0_fs.accent;
c_5 = mix(_e137, (mix(_e140.xyz, vec3(1.0), 0.45) * (0.35 + (1.0 * _e82))), lisse(heart, (heart * 0.55), q_3));
vec3 _e155 = c_5;
float _e164 = _group_0_binding_0_fs.onset.y;
c_5 = (_e155 + ((col_1 * exp((-(wall) * 26.0))) * (0.15 + (0.5 * _e164))));
float _e177 = noise(((p_6 * 14.0) + vec2((_e81 * 90.0))));
float grain = lisse(0.72, 0.8, _e177);
vec3 _e181 = c_5;
return (_e181 + (((col_1 * grain) * 0.1) * inside));
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec3 c = vec3(0.0);
float k_4 = _group_0_binding_0_fs.look.y;
int _e6 = variant();
switch(_e6) {
case 1: {
vec3 _e8 = organ(in_.uv);
c = _e8;
break;
}
case 2: {
vec3 _e10 = flower(in_.uv);
c = _e10;
break;
}
case 3: {
vec3 _e12 = cells(in_.uv);
c = _e12;
break;
}
default: {
vec3 _e14 = liquid(in_.uv);
c = _e14;
break;
}
}
vec3 _e15 = c;
float _e22 = vignette(in_.uv, 0.32);
vec4 _e25 = dither(((_e15 * mix(1.0, k_4, 0.6)) * _e22), in_.uv);
_fs2p_location0 = _e25;
return;
}
