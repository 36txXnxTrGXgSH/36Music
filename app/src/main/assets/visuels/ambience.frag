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
float f_1 = (clamp(x, 0.0, 1.0) * 63.0);
uint i_4 = uint(f_1);
uint j = min((i_4 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_4 / 4u)][(i_4 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f_1));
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
vec2 i_5 = floor(p_1);
vec2 f_2 = fract(p_1);
vec2 s = ((f_2 * f_2) * (vec2(3.0) - (2.0 * f_2)));
float _e10 = hash(i_5);
float _e15 = hash((i_5 + vec2(1.0, 0.0)));
float _e22 = hash((i_5 + vec2(0.0, 1.0)));
float _e27 = hash((i_5 + vec2(1.0, 1.0)));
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
vec3 film(vec3 c_1) {
return (vec3(1.0) - exp((-(max(c_1, vec3(0.0))) * 1.3)));
}
float vignette(vec2 uv_1, float k) {
return (1.0 - (k * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
vec4 clouds(Out in_1) {
vec3 c_2 = vec3(0.0);
float _e5 = _group_0_binding_0_fs.size.x;
float _e9 = _group_0_binding_0_fs.size.y;
vec2 p_3 = ((in_1.uv * vec2((_e5 / _e9), 1.0)) * 1.35);
float _e18 = _group_0_binding_0_fs.time;
float t = (_e18 * 0.045);
float _e23 = fbm((p_3 + vec2(t)));
float _e30 = fbm(((p_3 + vec2(5.2, 1.3)) - vec2(t)));
vec2 q_2 = vec2(_e23, _e30);
float _e43 = fbm((((p_3 + (3.0 * q_2)) + vec2(1.7, 9.2)) + vec2((t * 1.4))));
float _e51 = fbm(((p_3 + (3.0 * q_2)) + vec2(8.3, 2.8)));
vec2 r = vec2(_e43, _e51);
float _e56 = fbm((p_3 + (2.6 * r)));
vec4 _e59 = _group_0_binding_0_fs.back;
vec4 _e65 = _group_0_binding_0_fs.accent;
float _e72 = _group_0_binding_0_fs.bass;
c_2 = mix((_e59.xyz * 0.45), _e65.xyz, (lisse(0.25, 0.85, _e56) * (0.55 + (0.3 * _e72))));
vec3 _e80 = c_2;
vec4 _e83 = _group_0_binding_0_fs.second;
c_2 = mix(_e80, _e83.xyz, (lisse(0.35, 0.9, r.x) * 0.45));
vec3 _e92 = c_2;
vec4 _e95 = _group_0_binding_0_fs.accent;
float _e106 = _group_0_binding_0_fs.energy;
c_2 = (_e92 + (((_e95.xyz * lisse(0.55, 0.95, q_2.y)) * 0.18) * (0.5 + _e106)));
vec3 _e111 = c_2;
c_2 = (_e111 * (1.0 - (0.55 * pow((distance(in_1.uv, vec2(0.5)) * 1.3), 2.0))));
vec3 _e125 = c_2;
float _e128 = _group_0_binding_0_fs.beat;
vec4 _e135 = dither((_e125 * (0.92 + (0.1 * _e128))), in_1.uv);
return _e135;
}
vec3 aurora(vec2 uv_2) {
vec3 c_3 = vec3(0.0);
int i_1 = 0;
vec4 _e3 = _group_0_binding_0_fs.back;
c_3 = mix((_e3.xyz * 0.7), vec3(0.0), (uv_2.y * 0.6));
vec2 _e16 = _group_0_binding_0_fs.size;
float _e22 = hash(floor(((uv_2 * _e16) / vec2(3.0))));
vec3 _e23 = c_3;
c_3 = (_e23 + vec3(((step(0.9975, _e22) * (0.3 + (0.5 * uv_2.y))) * (1.0 - uv_2.y))));
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e148 = i_1;
i_1 = (_e148 + 1);
}
loop_init_1 = false;
int _e40 = i_1;
if ((_e40 < 4)) {
} else {
break;
}
{
int _e43 = i_1;
float k_1 = float(_e43);
float x_1 = ((uv_2.x * (1.4 + (0.3 * k_1))) + (k_1 * 3.7));
float _e62 = _group_0_binding_0_fs.time;
float _e70 = _group_0_binding_0_fs.time;
float _e75 = fbm(vec2(((x_1 * 1.3) + (_e62 * 0.05)), ((k_1 * 5.0) + (_e70 * 0.03))));
float base = ((0.62 - (0.1 * k_1)) + (0.16 * (_e75 - 0.4)));
float h_1 = (base - uv_2.y);
float _e89 = _group_0_binding_0_fs.time;
float _e93 = fbm(vec2((x_1 * 2.0), (_e89 * 0.1)));
float _e99 = _group_0_binding_0_fs.time;
float _e103 = noise(vec2(((x_1 * 26.0) + (5.0 * _e93)), (_e99 * 0.4)));
float curtain = (0.45 + (0.55 * _e103));
float _e111 = band(fract((x_1 * 0.4)));
float v_1 = (0.35 + (1.1 * _e111));
vec3 _e116 = c_3;
vec4 _e119 = _group_0_binding_0_fs.accent;
vec4 _e123 = _group_0_binding_0_fs.second;
c_3 = (_e116 + (((((mix(_e119.xyz, _e123.xyz, clamp((h_1 * 2.6), 0.0, 1.0)) * lisse(-0.03, 0.02, h_1)) * exp((-(max(h_1, 0.0)) * 5.2))) * curtain) * v_1) * 0.75));
}
}
vec3 _e150 = c_3;
return _e150;
}
vec3 lava(vec2 uv_3) {
float f = 0.0;
float hue = 0.0;
int i_2 = 0;
float _e4 = ratio();
vec2 p_4 = ((uv_3 - vec2(0.5)) * vec2(_e4, 1.0));
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e73 = i_2;
i_2 = (_e73 + 1);
}
loop_init_2 = false;
int _e14 = i_2;
if ((_e14 < 13)) {
} else {
break;
}
{
int _e17 = i_2;
float k_2 = float(_e17);
float _e21 = hash(vec2(k_2, 4.0));
float _e24 = hash(vec2(k_2, 8.0));
float _e27 = _group_0_binding_0_fs.time;
float t_1 = ((_e27 * (0.1 + (0.1 * _e21))) + (_e24 * 20.0));
float _e38 = ratio();
vec2 q_3 = vec2(((((_e24 - 0.5) * _e38) * 0.95) + (0.07 * sin((t_1 * 1.7)))), (0.58 * sin(t_1)));
float _e56 = band(_e21);
float r_1 = ((0.045 + (0.055 * _e21)) + (0.05 * _e56));
float d = ((r_1 * r_1) / (dot((p_4 - q_3), (p_4 - q_3)) + 0.0006));
float _e67 = f;
f = (_e67 + d);
float _e69 = hue;
hue = (_e69 + (d * _e21));
}
}
float _e75 = f;
float m = lisse(0.92, 1.1, _e75);
vec4 _e81 = _group_0_binding_0_fs.second;
vec4 _e85 = _group_0_binding_0_fs.accent;
float _e87 = hue;
float _e88 = f;
vec3 c_5 = mix(_e81.xyz, _e85.xyz, clamp((((_e87 / max(_e88, 0.001)) + uv_3.y) - 0.4), 0.0, 1.0));
float _e100 = f;
float shine = lisse(1.0, 2.6, _e100);
vec4 _e106 = _group_0_binding_0_fs.back;
float _e114 = f;
return ((_e106.xyz * (0.5 + (0.5 * uv_3.y))) + (c_5 * ((exp((-(max((1.0 - _e114), 0.0)) * 4.0)) * 0.28) + (m * (0.55 + (0.45 * shine))))));
}
vec3 dunes(vec2 uv_4) {
vec3 c_4 = vec3(0.0);
int i_3 = 0;
vec4 _e3 = _group_0_binding_0_fs.accent;
vec4 _e12 = _group_0_binding_0_fs.second;
c_4 = mix(((_e3.xyz * 0.55) + vec3(0.1)), ((_e12.xyz * 0.75) + vec3(0.12)), (uv_4.y * 1.3));
vec2 s_1 = vec2(0.68, 0.3);
float _e28 = ratio();
float d_1 = distance(((uv_4 - s_1) * vec2(_e28, 1.0)), vec2(0.0));
vec3 _e35 = c_4;
float _e38 = _group_0_binding_0_fs.beat;
c_4 = (_e35 + (((lisse((0.075 + (0.006 * _e38)), 0.07, d_1) * 0.8) + (exp((-(d_1) * 6.0)) * 0.35)) * vec3(1.0, 0.95, 0.85)));
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e162 = i_3;
i_3 = (_e162 + 1);
}
loop_init_3 = false;
int _e62 = i_3;
if ((_e62 < 6)) {
} else {
break;
}
{
int _e65 = i_3;
float k_3 = (float(_e65) / 5.0);
float _e75 = ratio();
float _e79 = _group_0_binding_0_fs.time;
float x_2 = ((((uv_4.x * (2.6 - (1.4 * k_3))) * _e75) + (_e79 * (0.02 + (0.09 * k_3)))) + (k_3 * 13.0));
float _e96 = fbm(vec2(x_2, (k_3 * 7.0)));
float _e102 = _group_0_binding_0_fs.bass;
float y = (((0.42 + (0.52 * k_3)) - (0.17 * _e96)) - (((0.05 * _e102) * (1.0 - k_3)) * sin((x_2 * 3.0))));
float _e118 = _group_0_binding_0_fs.size.y;
float f_3 = lisse(0.0, 1.5, ((uv_4.y - y) * _e118));
vec4 _e125 = _group_0_binding_0_fs.accent;
vec4 _e129 = _group_0_binding_0_fs.second;
vec4 _e136 = _group_0_binding_0_fs.back;
vec3 ink = mix((mix(_e125.xyz, _e129.xyz, k_3) * 0.7), (_e136.xyz * 0.35), (0.15 + (0.85 * k_3)));
vec3 _e145 = c_4;
vec4 _e148 = _group_0_binding_0_fs.accent;
c_4 = mix(_e145, (ink + ((_e148.xyz * 0.1) * exp((-((uv_4.y - y)) * 16.0)))), f_3);
}
}
vec3 _e164 = c_4;
return _e164;
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
int _e1 = variant();
switch(_e1) {
case 1: {
vec3 _e3 = aurora(in_.uv);
float _e7 = _group_0_binding_0_fs.look.y;
vec3 _e9 = film((_e3 * _e7));
vec4 _e11 = dither(_e9, in_.uv);
_fs2p_location0 = _e11;
return;
}
case 2: {
vec3 _e13 = lava(in_.uv);
float _e17 = _group_0_binding_0_fs.look.y;
vec4 _e20 = dither((_e13 * _e17), in_.uv);
_fs2p_location0 = _e20;
return;
}
case 3: {
vec3 _e22 = dunes(in_.uv);
float _e26 = _group_0_binding_0_fs.look.y;
float _e34 = vignette(in_.uv, 0.25);
vec4 _e37 = dither(((_e22 * (0.6 + (0.4 * _e26))) * _e34), in_.uv);
_fs2p_location0 = _e37;
return;
}
default: {
vec4 _e38 = clouds(in_);
float _e42 = _group_0_binding_0_fs.look.y;
_fs2p_location0 = (_e38 * vec4(vec3(_e42), 1.0));
return;
}
}
}
