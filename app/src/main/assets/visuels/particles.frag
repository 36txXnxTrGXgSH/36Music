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
uint i_1 = uint(f);
uint j = min((i_1 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_1 / 4u)][(i_1 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f));
}
float hash(vec2 p) {
uint h = 0u;
uvec2 q = uvec2(ivec2(floor((p * 16.0))));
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
vec4 dither(vec3 c, vec2 uv) {
vec2 _e4 = _group_0_binding_0_fs.size;
float _e8 = _group_0_binding_0_fs.time;
float _e11 = hash(((uv * _e4) + vec2(_e8)));
return vec4((c + vec3(((_e11 - 0.5) / 255.0))), 1.0);
}
int variant() {
float _e3 = _group_0_binding_0_fs.look.x;
return int((_e3 + 0.5));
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
vec3 film(vec3 c_1) {
return (vec3(1.0) - exp((-(max(c_1, vec3(0.0))) * 1.3)));
}
float vignette(vec2 uv_1, float k) {
return (1.0 - (k * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
vec4 stars(Out in_1) {
vec3 c_2 = vec3(0.0);
int l = 0;
float _e8 = _group_0_binding_0_fs.size.x;
float _e12 = _group_0_binding_0_fs.size.y;
vec2 p_4 = ((in_1.uv - vec2(0.5)) * vec2((_e8 / _e12), 1.0));
float r = length(p_4);
float a = atan(p_4.y, p_4.x);
vec4 _e23 = _group_0_binding_0_fs.back;
vec4 _e29 = _group_0_binding_0_fs.second;
float _e40 = _group_0_binding_0_fs.energy;
c_2 = ((_e23.xyz * 0.5) + (((_e29.xyz * 0.1) * exp((-(r) * 3.0))) * (0.6 + _e40)));
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e153 = l;
l = (_e153 + 1);
}
loop_init = false;
int _e48 = l;
if ((_e48 < 7)) {
} else {
break;
}
{
int _e51 = l;
float _e57 = _group_0_binding_0_fs.time;
float z = fract(((float(_e51) / 7.0) + (_e57 * 0.055)));
float scale = mix(16.0, 1.2, z);
float _e67 = _group_0_binding_0_fs.time;
int _e70 = l;
float turn = ((_e67 * 0.05) + float(_e70));
int _e83 = l;
vec2 q_1 = (((mat2x2(vec2(cos(turn), sin(turn)), vec2(-(sin(turn)), cos(turn))) * p_4) * scale) + vec2((float(_e83) * 13.7)));
vec2 cell = floor(q_1);
vec2 f_1 = (fract(q_1) - vec2(0.5));
float _e94 = hash(cell);
float _e98 = hash((cell + vec2(3.1)));
float _e102 = hash((cell + vec2(7.7)));
vec2 off = ((vec2(_e98, _e102) * 0.6) - vec2(0.3));
float _e109 = band(_e94);
float size = (0.012 + ((0.075 * _e109) * _e109));
float d = length((f_1 - off));
float fade = (lisse(0.0, 0.25, z) * lisse(1.0, 0.75, z));
vec4 _e126 = _group_0_binding_0_fs.accent;
vec4 _e130 = _group_0_binding_0_fs.second;
float _e135 = hash((cell + vec2(1.9)));
vec3 tint_1 = mix(_e126.xyz, _e130.xyz, _e135);
vec3 _e137 = c_2;
c_2 = (_e137 + ((((tint_1 * fade) * step(0.35, _e94)) * ((size * size) / ((d * d) + 0.0004))) * (0.25 + _e109)));
}
}
float _e158 = band((abs(a) / 3.14159));
float _e165 = _group_0_binding_0_fs.beat;
float ring = ((0.17 + (0.1 * _e158)) + (0.03 * _e165));
float _e174 = _group_0_binding_0_fs.size.y;
float d_1 = (abs((r - ring)) * _e174);
vec3 _e176 = c_2;
vec4 _e179 = _group_0_binding_0_fs.second;
vec4 _e183 = _group_0_binding_0_fs.accent;
c_2 = (_e176 + (mix(_e179.xyz, _e183.xyz, (abs(a) / 3.14159)) * ((1.4 / (1.0 + (d_1 * 0.7))) + (exp((-(d_1) * 0.05)) * 0.22))));
vec3 _e204 = c_2;
vec4 _e213 = dither((vec3(1.0) - exp((-(_e204) * 1.25))), in_1.uv);
return _e213;
}
vec3 warp(vec2 p_1) {
vec3 c_3 = vec3(0.0);
int l_1 = 0;
float r_1 = length(p_1);
float a_1 = ((atan(p_1.y, p_1.x) / TAU) + 0.5);
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e101 = l_1;
l_1 = (_e101 + 1);
}
loop_init_1 = false;
int _e14 = l_1;
if ((_e14 < 4)) {
} else {
break;
}
{
int _e17 = l_1;
float n = (60.0 + (40.0 * float(_e17)));
float id = floor((a_1 * n));
int _e25 = l_1;
float _e30 = hash(vec2(id, (float(_e25) * 9.0)));
float _e35 = _group_0_binding_0_fs.time;
float z_1 = fract(((_e30 * 7.0) + (_e35 * (0.25 + (0.35 * _e30)))));
float at = ((z_1 * z_1) * 1.3);
float _e50 = _group_0_binding_0_fs.bass;
float len = (0.03 + ((0.35 * at) * (0.35 + _e50)));
float _e68 = _group_0_binding_0_fs.size.y;
float side = ((((abs((fract((a_1 * n)) - 0.5)) * r_1) * TAU) / n) * _e68);
float s = (lisse((at - len), at, r_1) * lisse((at + 0.004), at, r_1));
vec3 _e76 = c_3;
vec3 _e77 = tint(_e30);
float _e89 = band(_e30);
c_3 = (_e76 + ((((mix(_e77, vec3(1.0), 0.35) * s) * exp(((-(side) * side) * 0.35))) * (0.3 + (1.4 * _e89))) * lisse(0.0, 0.08, r_1)));
}
}
vec3 _e103 = c_3;
vec4 _e106 = _group_0_binding_0_fs.accent;
float _e115 = _group_0_binding_0_fs.beat;
return (_e103 + ((_e106.xyz * exp((-(r_1) * 9.0))) * (0.35 + (0.9 * _e115))));
}
vec3 fireflies(vec2 p_2) {
vec3 c_4 = vec3(0.0);
int i = 0;
vec4 _e3 = _group_0_binding_0_fs.second;
c_4 = ((_e3.xyz * 0.1) * lisse(0.9, 0.0, distance(p_2, vec2(0.0, 0.6))));
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e148 = i;
i = (_e148 + 1);
}
loop_init_2 = false;
int _e18 = i;
float _e22 = _group_0_binding_0_fs.shape.z;
if ((_e18 < int((46.0 * (0.3 + (0.7 * _e22)))))) {
} else {
break;
}
{
int _e31 = i;
float _e35 = hash(vec2(float(_e31), 1.0));
int _e36 = i;
float _e40 = hash(vec2(float(_e36), 2.0));
int _e41 = i;
float _e45 = hash(vec2(float(_e41), 3.0));
vec3 h_1 = vec3(_e35, _e40, _e45);
float _e49 = _group_0_binding_0_fs.time;
float t_1 = (_e49 * (0.1 + (0.12 * h_1.z)));
float _e59 = ratio();
vec2 q_2 = vec2(((((h_1.x - 0.5) * _e59) * 1.1) + (0.1 * sin(((t_1 * 5.0) + (h_1.y * 30.0))))), ((0.62 - (1.24 * fract((h_1.y + (t_1 * 0.45))))) + (0.05 * sin(((t_1 * 7.0) + (h_1.x * 20.0))))));
float d_2 = distance(p_2, q_2);
float z_2 = (0.4 + h_1.z);
float _e99 = _group_0_binding_0_fs.time;
float blink = (0.35 + (0.65 * pow((0.5 + (0.5 * sin(((_e99 * (1.0 + (2.0 * h_1.x))) + (h_1.y * 50.0))))), 2.0)));
float _e122 = band(h_1.x);
float v = (blink * (0.35 + (1.5 * _e122)));
vec3 _e128 = c_4;
vec3 _e130 = tint(h_1.z);
c_4 = (_e128 + (((_e130 * v) * z_2) * ((0.00012 / ((d_2 * d_2) + 6e-5)) + (0.05 * exp((-(d_2) * 26.0))))));
}
}
vec3 _e150 = c_4;
return _e150;
}
vec3 vortex(vec2 p_3) {
vec3 c_5 = vec3(0.0);
int l_2 = 0;
float r_2 = (length(p_3) + 0.001);
float _e17 = _group_0_binding_0_fs.time;
float a_2 = ((atan(p_3.y, p_3.x) + (0.9 / (r_2 + 0.12))) - (_e17 * 0.6));
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e103 = l_2;
l_2 = (_e103 + 1);
}
loop_init_3 = false;
int _e23 = l_2;
if ((_e23 < 5)) {
} else {
break;
}
{
int _e26 = l_2;
float k_1 = float(_e26);
float _e39 = _group_0_binding_0_fs.time;
vec2 q_3 = vec2(((a_2 * 3.8197) + (k_1 * 5.3)), ((log(r_2) * (5.0 + k_1)) + (_e39 * (0.5 + (0.12 * k_1)))));
vec2 id_1 = floor(q_3);
vec2 wrapped = vec2((id_1.x - (24.0 * floor((id_1.x / 24.0)))), id_1.y);
float _e62 = hash((wrapped + vec2((k_1 * 31.0))));
vec2 f_2 = (fract(q_3) - vec2(0.5));
float d_3 = length((f_2 - (vec2((_e62 - 0.5), (fract((_e62 * 9.0)) - 0.5)) * 0.6)));
vec3 _e79 = c_5;
vec3 _e80 = tint(_e62);
float _e91 = band(_e62);
c_5 = (_e79 + (((((_e80 * step(0.45, _e62)) * 0.006) / vec3(((d_3 * d_3) + 0.004))) * (0.25 + (1.3 * _e91))) * lisse(0.0, 0.12, r_2)));
}
}
vec3 _e105 = c_5;
vec4 _e110 = _group_0_binding_0_fs.accent;
float _e119 = _group_0_binding_0_fs.beat;
return ((_e105 * 0.6) + ((_e110.xyz * exp((-(r_2) * 12.0))) * (0.6 + _e119)));
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
float _e5 = ratio();
vec2 p_5 = ((in_.uv - vec2(0.5)) * vec2(_e5, 1.0));
vec4 _e11 = _group_0_binding_0_fs.back;
float _e17 = vignette(in_.uv, 0.5);
vec3 b = ((_e11.xyz * 0.45) * _e17);
int _e19 = variant();
switch(_e19) {
case 1: {
vec3 _e20 = warp(p_5);
float _e24 = _group_0_binding_0_fs.look.y;
vec3 _e27 = film((b + (_e20 * _e24)));
vec4 _e29 = dither(_e27, in_.uv);
_fs2p_location0 = _e29;
return;
}
case 2: {
vec3 _e30 = fireflies(p_5);
float _e34 = _group_0_binding_0_fs.look.y;
vec3 _e37 = film((b + (_e30 * _e34)));
vec4 _e39 = dither(_e37, in_.uv);
_fs2p_location0 = _e39;
return;
}
case 3: {
vec3 _e40 = vortex(p_5);
float _e44 = _group_0_binding_0_fs.look.y;
vec3 _e47 = film((b + (_e40 * _e44)));
vec4 _e49 = dither(_e47, in_.uv);
_fs2p_location0 = _e49;
return;
}
default: {
vec4 _e50 = stars(in_);
float _e54 = _group_0_binding_0_fs.look.y;
_fs2p_location0 = (_e50 * vec4(vec3(_e54), 1.0));
return;
}
}
}
