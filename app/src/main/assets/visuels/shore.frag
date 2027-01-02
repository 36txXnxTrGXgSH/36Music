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
struct Lit {
vec3 sun;
vec3 amb;
vec2 cast_;
float night;
float glow;
float f;
};
struct Sea {
vec3 c;
float wet;
float deep;
};
const float TAU = 6.2831855;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f_1 = (clamp(x, 0.0, 1.0) * 63.0);
uint i_21 = uint(f_1);
uint j = min((i_21 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_21 / 4u)][(i_21 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f_1));
}
float hash(vec2 p_1) {
uint h = 0u;
uvec2 q_6 = uvec2(ivec2(floor((p_1 * 16.0))));
h = ((q_6.x * 1597334677u) ^ (q_6.y * 3812015801u));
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
float noise(vec2 p_2) {
vec2 i_22 = floor(p_2);
vec2 f_2 = fract(p_2);
vec2 s_5 = ((f_2 * f_2) * (vec2(3.0) - (2.0 * f_2)));
float _e10 = hash(i_22);
float _e15 = hash((i_22 + vec2(1.0, 0.0)));
float _e22 = hash((i_22 + vec2(0.0, 1.0)));
float _e27 = hash((i_22 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_5.x), mix(_e22, _e27, s_5.x), s_5.y);
}
float fbm(vec2 q) {
vec2 p_3 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i = 0;
p_3 = q;
float _e9 = _group_0_binding_0_fs.shape.z;
int n_12 = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i;
i = (_e36 + 1);
}
loop_init = false;
int _e17 = i;
if ((_e17 < n_12)) {
} else {
break;
}
{
float _e19 = v;
float _e20 = a;
vec2 _e21 = p_3;
float _e22 = noise(_e21);
v = (_e19 + (_e20 * _e22));
vec2 _e25 = p_3;
p_3 = ((_e25 * 2.03) + vec2(17.0, 9.0));
float _e32 = a;
a = (_e32 * 0.5);
}
}
float _e38 = v;
return _e38;
}
vec3 hue(float h_1) {
return clamp((abs(((fract(vec3(h_1, (h_1 + 0.6667), (h_1 + 0.3333))) * 6.0) - vec3(3.0))) - vec3(1.0)), vec3(0.0), vec3(1.0));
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
float vignette(vec2 uv_1, float k) {
return (1.0 - (k * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
vec2 centre(vec2 uv_2) {
float _e4 = ratio();
return ((uv_2 - vec2(0.5)) * vec2(_e4, 1.0));
}
float px() {
float _e3 = _group_0_binding_0_fs.size.y;
return (1.0 / _e3);
}
float box(vec2 p_4, vec2 half_, float r) {
vec2 q_7 = ((abs(p_4) - half_) + vec2(r));
return ((length(max(q_7, vec2(0.0))) + min(max(q_7.x, q_7.y), 0.0)) - r);
}
vec2 hash2_(vec2 p_5) {
uint h_2 = 0u;
uvec2 q_8 = uvec2(ivec2(floor(((p_5 + vec2(0.5)) * 16.0))));
h_2 = ((q_8.x * 1597334677u) ^ (q_8.y * 3812015801u));
uint _e17 = h_2;
uint _e18 = h_2;
h_2 = ((_e17 ^ (_e18 >> 16u)) * 2246822519u);
uint _e24 = h_2;
uint _e25 = h_2;
h_2 = ((_e24 ^ (_e25 >> 13u)) * 3266489917u);
uint _e31 = h_2;
uint _e32 = h_2;
h_2 = (_e31 ^ (_e32 >> 16u));
uint _e36 = h_2;
uint _e40 = h_2;
return (vec2(float((_e36 & 65535u)), float((_e40 >> 16u))) / vec2(65535.0));
}
float high() {
float _e3 = _group_0_binding_0_fs.sky.x;
return -(cos((_e3 * TAU)));
}
float day() {
float _e0 = high();
return lisse(-0.22, 0.28, _e0);
}
float dusk() {
float _e0 = high();
float h_3 = (_e0 - 0.04);
float _e11 = _group_0_binding_0_fs.sky.y;
return (exp(((-(h_3) * h_3) * 8.0)) * (1.0 - (0.8 * _e11)));
}
float bolt_age() {
float _e3 = _group_0_binding_0_fs.sky.w;
return (fract(_e3) * 64.0);
}
float flash() {
bool local = false;
float _e0 = bolt_age();
if ((_e0 > 0.7)) {
return 0.0;
}
if ((_e0 > 0.08)) {
local = (_e0 < 0.13);
} else {
local = false;
}
bool _e15 = local;
return (exp((-(_e0) * 7.0)) * (_e15 ? 0.35 : 1.0));
}
vec3 sunlight() {
float _e0 = high();
float warm = exp((-(max(_e0, 0.0)) * 3.4));
float _e16 = high();
float _e24 = _group_0_binding_0_fs.sky.y;
return ((mix(vec3(1.0, 0.95, 0.86), vec3(1.0, 0.56, 0.28), warm) * lisse(-0.1, 0.22, _e16)) * (1.0 - (0.88 * _e24)));
}
vec3 ambient() {
vec3 c_3 = vec3(0.0);
float _e0 = day();
c_3 = mix(vec3(0.092, 0.118, 0.215), vec3(0.42, 0.5, 0.6), _e0);
vec3 _e11 = c_3;
float _e16 = dusk();
c_3 = mix(_e11, vec3(0.4, 0.27, 0.3), (0.45 * _e16));
vec3 _e20 = c_3;
float _e24 = _group_0_binding_0_fs.sky.y;
float _e35 = flash();
return ((_e20 * (1.0 - ((0.3 * _e24) * _e0))) + ((vec3(0.5, 0.56, 0.78) * _e35) * 0.9));
}
vec3 air(float y, float side) {
vec3 c_4 = vec3(0.0);
float k_4 = pow(clamp((1.0 - y), 0.0, 1.0), 2.2);
float _e9 = day();
float _e10 = dusk();
c_4 = mix(mix(vec3(0.013, 0.024, 0.075), vec3(0.07, 0.092, 0.2), k_4), mix(vec3(0.12, 0.35, 0.78), vec3(0.6, 0.81, 0.96), k_4), _e9);
float _e34 = _group_0_binding_0_fs.sky.x;
float morning = step(_e34, 0.5);
vec3 low = mix(vec3(0.98, 0.45, 0.2), vec3(1.0, 0.62, 0.42), morning);
vec3 mid = mix(vec3(0.55, 0.24, 0.42), vec3(0.66, 0.48, 0.62), morning);
vec3 _e55 = c_4;
vec3 _e56 = c_4;
c_4 = mix(_e55, mix(mix(_e56, mid, 0.55), low, ((k_4 * k_4) * (0.45 + (0.55 * side)))), (_e10 * lisse(1.25, 0.1, y)));
vec3 _e71 = c_4;
float g_3 = dot(_e71, vec3(0.3, 0.59, 0.11));
vec3 _e77 = c_4;
float _e90 = _group_0_binding_0_fs.sky.y;
return mix(_e77, (vec3(0.9, 0.97, 1.06) * ((g_3 * 0.62) + 0.012)), (_e90 * 0.92));
}
float rainfall(vec2 p_6) {
float a_2 = 0.0;
int i_1 = 0;
float _e4 = _group_0_binding_0_fs.sky.z;
if ((_e4 < 0.02)) {
return 0.0;
}
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e102 = i_1;
i_1 = (_e102 + 1);
}
loop_init_1 = false;
int _e12 = i_1;
if ((_e12 < 3)) {
} else {
break;
}
{
int _e15 = i_1;
float k_5 = float(_e15);
float z = (1.0 + (0.75 * k_5));
float _e26 = _group_0_binding_0_fs.level1_.x;
float _e44 = _group_0_binding_0_fs.time;
vec2 q_9 = (((vec2((p_6.x + (p_6.y * (0.1 + (0.05 * _e26)))), p_6.y) * vec2(30.0, 1.9)) * z) + vec2((k_5 * 17.0), (-(_e44) * (5.2 + (1.3 * k_5)))));
float id = floor(q_9.x);
float _e56 = hash(vec2(id, k_5));
float y_1 = (q_9.y + (_e56 * 13.0));
float _e66 = hash(vec2(id, (floor(y_1) + (k_5 * 9.0))));
float _e70 = _group_0_binding_0_fs.sky.z;
if ((_e66 < (1.0 - (0.75 * _e70)))) {
continue;
}
float f_3 = fract(y_1);
float _e77 = a_2;
a_2 = (_e77 + (((lisse(0.5, 0.36, (abs((fract(q_9.x) - 0.5)) * (1.9 + z))) * lisse(0.0, 0.35, f_3)) * lisse(0.62, 0.4, f_3)) * (0.34 / z)));
}
}
float _e104 = a_2;
float _e108 = _group_0_binding_0_fs.sky.z;
return (_e104 * _e108);
}
vec3 rained(vec3 c_5, vec2 p_7) {
float _e2 = rainfall(p_7);
float k_6 = min(_e2, 0.55);
float _e10 = day();
float _e15 = flash();
return (c_5 + (((vec3(0.62, 0.7, 0.82) * k_6) * ((0.3 + (0.55 * _e10)) + (0.9 * _e15))) * (1.0 - clamp(dot(c_5, vec3(0.3, 0.59, 0.11)), 0.0, 0.92))));
}
float seg(vec2 p_8, vec2 a_3, vec2 b) {
vec2 e_1 = (b - a_3);
return length(((p_8 - a_3) - (e_1 * clamp((dot((p_8 - a_3), e_1) / max(dot(e_1, e_1), 1e-6)), 0.0, 1.0))));
}
float ink(float d, float w) {
return lisse(w, -(w), d);
}
float limb(vec2 p_9, vec2 a_4, vec2 b_1, float r0_, float r1_) {
vec2 e_2 = (b_1 - a_4);
float t_1 = clamp((dot((p_9 - a_4), e_2) / max(dot(e_2, e_2), 1e-6)), 0.0, 1.0);
return (length(((p_9 - a_4) - (e_2 * t_1))) - mix(r0_, r1_, t_1));
}
Lit lighting(float glow) {
float _e1 = day();
float night = (1.0 - _e1);
float _e4 = high();
float h_4 = max(_e4, 0.0);
float _e10 = _group_0_binding_0_fs.sky.x;
float x_4 = ((_e10 - 0.5) * 2.0);
vec2 c_27 = (vec2((-(x_4) * 1.9), -0.35) * (0.45 + (0.9 * (1.0 - h_4))));
vec3 _e27 = sunlight();
vec3 _e30 = ambient();
float _e39 = px();
return Lit((_e27 * 0.95), (_e30 * 1.18), ((night > 0.75) ? vec2(0.35, -0.35) : c_27), night, glow, _e39);
}
vec3 full(Lit l) {
return (l.sun + l.amb);
}
vec3 shaded(vec3 c_6, float k_1, Lit l_1) {
return (c_6 * mix(vec3(1.0), ((l_1.amb / max((l_1.sun + l_1.amb), vec3(0.001))) * 0.92), clamp(k_1, 0.0, 1.0)));
}
float lace(vec2 q_1) {
float _e6 = noise(((q_1 * 0.7) + vec2(3.0)));
float _e12 = noise(((q_1 * 0.7) + vec2(11.0)));
vec2 w_2 = (vec2(_e6, _e12) * 1.6);
float _e17 = noise((q_1 + w_2));
float a_8 = (1.0 - abs(((2.0 * _e17) - 1.0)));
float _e33 = noise((((q_1 * 2.3) + (w_2 * 1.7)) + vec2(5.0)));
float b_6 = (1.0 - abs(((2.0 * _e33) - 1.0)));
return ((a_8 * 0.62) + (b_6 * 0.38));
}
float caustics(vec2 q_2) {
float _e3 = _group_0_binding_0_fs.time;
float t_2 = (_e3 * 0.45);
float _e10 = noise((q_2 + vec2(t_2, (t_2 * 0.6))));
float _e23 = noise((((q_2 * 1.25) + vec2((-(t_2) * 0.8), (t_2 * 0.5))) + vec2(7.0)));
float _e34 = noise((((q_2 * 0.8) + vec2((t_2 * 0.4), -(t_2))) + vec2(15.0)));
return ((pow(clamp((1.0 - (abs((_e10 - _e23)) * 2.6)), 0.0, 1.0), 5.0) * 0.6) + (pow(clamp((1.0 - (abs((_e23 - _e34)) * 2.6)), 0.0, 1.0), 5.0) * 0.5));
}
vec3 sand(vec2 p_10) {
vec3 c_7 = vec3(0.0);
float _e6 = fbm(((p_10 * 3.1) + vec2(3.0)));
float _e20 = noise(vec2(((p_10.x * 5.0) + (_e6 * 3.0)), ((p_10.y * 46.0) + (_e6 * 9.0))));
float _e24 = hash(floor((p_10 * 700.0)));
c_7 = (mix(vec3(0.83, 0.68, 0.47), vec3(0.95, 0.83, 0.62), ((_e6 * 0.8) + (0.25 * _e20))) * ((0.93 + (0.09 * _e24)) + (0.06 * (_e20 - 0.5))));
vec2 q_10 = (p_10 * 17.0);
vec2 id_1 = floor(q_10);
vec2 _e56 = hash2_((id_1 + vec2(3.0)));
if ((_e56.x > 0.9)) {
mat2x2 _e63 = rot((_e56.y * 6.28));
vec2 e_3 = (_e63 * ((fract(q_10) - vec2(0.5)) - ((_e56.yx - vec2(0.5)) * 0.4)));
int k_7 = int((_e56.y * 3.99));
if ((k_7 == 0)) {
float r_5 = (length(e_3) / 0.17);
float a_9 = atan(e_3.y, e_3.x);
vec3 _e88 = c_7;
float _e112 = ink(((r_5 - 0.9) - (0.12 * cos((a_9 * 1.0)))), 0.1);
c_7 = mix(_e88, (vec3(0.96, 0.84, 0.76) * (0.8 + (0.25 * step(0.5, fract((a_9 * 2.6)))))), _e112);
} else {
if ((k_7 == 1)) {
float a_10 = ((atan(e_3.y, e_3.x) / TAU) * 5.0);
float g_4 = (abs((fract(a_10) - 0.5)) * 2.0);
float r_6 = length(e_3);
vec3 _e130 = c_7;
float _e153 = ink(((r_6 - 0.07) - (0.2 * pow(g_4, 2.2))), 0.02);
c_7 = mix(_e130, (vec3(0.9, 0.4, 0.22) * (0.85 + (0.3 * step(0.5, fract((r_6 * 40.0)))))), _e153);
} else {
vec3 _e155 = c_7;
float _e176 = ink((length((e_3 * vec2(1.0, 1.5))) - (0.1 * _e56.x)), 0.03);
c_7 = mix(_e155, (vec3(0.62, 0.56, 0.5) * (0.8 + (0.4 * e_3.y))), _e176);
}
}
}
vec3 _e178 = c_7;
return _e178;
}
vec3 steps(vec3 c0_, vec2 p_11, vec2 a_5, vec2 b_2) {
bool local_1 = false;
bool local_2 = false;
vec2 e_4 = (b_2 - a_5);
float n_13 = length(e_4);
vec2 d_3 = (e_4 / vec2(n_13));
vec2 q_11 = vec2(dot((p_11 - a_5), d_3), (dot((p_11 - a_5), vec2(-(d_3.y), d_3.x)) - (0.02 * sin((dot((p_11 - a_5), d_3) * 7.0)))));
if (!((q_11.x < 0.0))) {
local_1 = (q_11.x > n_13);
} else {
local_1 = true;
}
bool _e34 = local_1;
if (!(_e34)) {
local_2 = (abs(q_11.y) > 0.03);
} else {
local_2 = true;
}
bool _e43 = local_2;
if (_e43) {
return c0_;
}
float k_8 = (q_11.x / 0.034);
float side_1 = (((int(floor(k_8)) % 2) == 0) ? 1.0 : -1.0);
vec2 v_1 = vec2(((fract(k_8) - 0.5) * 0.034), (q_11.y - (0.0085 * side_1)));
float f_4 = min((length((v_1 * vec2(0.62, 1.0))) - 0.004), (length(((v_1 + vec2(0.0075, 0.0)) * vec2(0.9, 1.0))) - 0.0034));
return (c0_ * ((1.0 - (0.32 * lisse(0.0015, -0.0015, f_4))) + (0.1 * lisse(0.0015, 0.0, abs((f_4 - 0.0015))))));
}
float swell(float x_1) {
float _e3 = _group_0_binding_0_fs.time;
float _e10 = noise(vec2((x_1 * 1.7), 3.0));
float _e18 = noise(vec2((x_1 * 5.0), 9.0));
return (((_e3 / 6.4) + (0.3 * _e10)) + (0.1 * _e18));
}
float swash(float f) {
return sin((3.14159 * pow(f, 0.52)));
}
float reach(float x_2) {
float _e1 = swell(x_2);
float i_23 = floor(_e1);
float f_5 = (_e1 - i_23);
float _e6 = hash(vec2(i_23, 5.0));
float _e13 = _group_0_binding_0_fs.bass;
float a_11 = ((0.075 + (0.045 * _e6)) + (0.035 * _e13));
float _e17 = swash(f_5);
float _e24 = noise(vec2((x_2 * 14.0), (_e1 * 2.0)));
return (((a_11 * _e17) + (0.01 * _e24)) - 0.012);
}
Sea sea(vec3 ground, vec2 p_12, float s, float x_3, Lit l_2) {
vec3 c_8 = vec3(0.0);
vec3 c_9 = vec3(0.0);
vec3 o = vec3(0.0);
bool local_3 = false;
bool local_4 = false;
float n = 0.5;
bool local_5 = false;
int i_2 = 0;
float _e5 = reach(x_3);
float d_4 = (s + _e5);
vec3 _e7 = full(l_2);
if ((d_4 < -0.24)) {
return Sea((ground * _e7), 0.0, d_4);
}
float glow_1 = (l_2.glow * l_2.night);
vec3 _e18 = air(0.5, 0.3);
vec3 sheen = ((_e18 * 0.5) + vec3(0.02));
float _e24 = swell(x_3);
float f_6 = fract(_e24);
if ((d_4 < 0.0)) {
float high_1 = (0.125 - _e5);
float wet = (lisse((high_1 + 0.012), (high_1 - 0.012), -(d_4)) * lisse(-0.24, -0.02, d_4));
c_8 = ((ground * mix(vec3(1.0), vec3(0.62, 0.58, 0.55), wet)) * _e7);
float film_1 = (lisse(0.1, 0.0, -(d_4)) * lisse(0.3, 0.9, f_6));
vec3 _e58 = c_8;
c_8 = mix(_e58, (sheen + (l_2.sun * 0.12)), (film_1 * 0.42));
float _e68 = lace((p_12 * 26.0));
vec3 _e69 = c_8;
c_8 = mix(_e69, (vec3(0.92, 0.96, 0.97) * _e7), (((lisse(0.74, 0.9, _e68) * lisse(0.075, 0.0, -(d_4))) * lisse(0.35, 0.75, f_6)) * 0.75));
vec3 _e90 = c_8;
float _e108 = _group_0_binding_0_fs.level1_.z;
c_8 = (_e90 + ((((vec3(0.08, 0.55, 1.0) * glow_1) * lisse(0.8, 0.95, _e68)) * lisse(0.1, 0.0, -(d_4))) * (0.3 + (1.2 * _e108))));
vec3 _e115 = c_8;
return Sea(_e115, wet, d_4);
}
float clear = (exp((-(d_4) * 8.5)) * lisse(0.26, 0.17, s));
c_9 = mix(mix(vec3(0.018, 0.15, 0.33), vec3(0.03, 0.4, 0.52), lisse(0.75, 0.16, d_4)), vec3(0.25, 0.74, 0.7), lisse(0.24, 0.02, d_4));
float _e151 = noise(((p_12 * 4.3) + vec2(21.0)));
float _e159 = noise(((p_12 * 11.0) + vec2(2.0)));
float weedy = ((_e151 * 0.6) + (_e159 * 0.4));
float weed = ((lisse(0.46, 0.64, weedy) * lisse(0.1, 0.3, d_4)) * step(d_4, 0.9));
vec3 _e173 = c_9;
vec3 _e174 = c_9;
c_9 = mix(_e173, (_e174 * vec3(0.42, 0.62, 0.6)), ((weed * 0.75) * lisse(0.9, 0.3, d_4)));
vec3 _e187 = c_9;
c_9 = mix(_e187, (ground * vec3(0.62, 0.86, 0.8)), (clear * 0.72));
float roll = ((s * 2.9) + _e24);
float w_3 = fract(roll);
float id_2 = floor(roll);
float from = ((1.0 - w_3) / 2.9);
float back = (w_3 / 2.9);
float _e216 = hash(vec2(id_2, 8.0));
float _e224 = _group_0_binding_0_fs.bass;
float tall = (((lisse(0.62, 0.1, s) * lisse(-0.02, 0.05, s)) * (0.7 + (0.6 * _e216))) * (0.75 + (0.7 * _e224)));
float face = (exp((-(back) * 34.0)) * tall);
float dark = (exp((-(from) * 26.0)) * tall);
float _e246 = _group_0_binding_0_fs.time;
float _e251 = _group_0_binding_0_fs.time;
float _e257 = noise(((p_12 * vec2(26.0, 40.0)) + vec2((_e246 * 0.6), (-(_e251) * 1.1))));
float chop = (_e257 - 0.5);
float _e266 = _group_0_binding_0_fs.time;
float _e271 = _group_0_binding_0_fs.time;
float _e276 = noise(((p_12 * vec2(61.0, 83.0)) - vec2((_e266 * 0.9), (_e271 * 1.5))));
float chop2_ = (_e276 - 0.5);
vec3 _e279 = c_9;
c_9 = (_e279 * ((((1.0 + (0.2 * chop)) + (0.14 * chop2_)) - (0.3 * dark)) + (0.32 * face)));
vec3 _e294 = c_9;
c_9 = (_e294 + ((vec3(0.1, 0.3, 0.26) * face) * 0.6));
vec3 _e303 = c_9;
o = (_e303 * _e7);
if ((d_4 < 0.32)) {
local_3 = (l_2.night < 0.9);
} else {
local_3 = false;
}
bool _e314 = local_3;
if (_e314) {
float _e320 = _group_0_binding_0_fs.sky.y;
local_4 = (_e320 < 0.95);
} else {
local_4 = false;
}
bool _e324 = local_4;
if (_e324) {
vec3 _e325 = o;
float _e329 = caustics((p_12 * 15.0));
float _e345 = _group_0_binding_0_fs.sky.y;
o = (_e325 + (((((l_2.sun * _e329) * exp((-(d_4) * 5.0))) * lisse(0.32, 0.2, d_4)) * 0.38) * (1.0 - _e345)));
}
vec3 _e350 = o;
o = mix(_e350, (sheen * 1.2), (0.1 + (0.1 * lisse(0.1, 0.8, d_4))));
float _e364 = _group_0_binding_0_fs.level1_.z;
if (((chop2_ + (0.1 * _e364)) > 0.05)) {
vec3 _e370 = o;
float _e383 = _group_0_binding_0_fs.sky.y;
float _e398 = _group_0_binding_0_fs.time;
float _e403 = _group_0_binding_0_fs.time;
float _e409 = noise(((p_12 * vec2(150.0, 190.0)) + vec2((_e398 * 1.6), (-(_e403) * 1.2))));
float _e414 = _group_0_binding_0_fs.level1_.z;
o = (_e370 + ((((l_2.sun * 0.9) + (((vec3(0.55, 0.62, 0.8) * l_2.night) * (1.0 - _e383)) * 0.65)) * lisse(0.68, 0.95, (((chop2_ + 0.62) * _e409) + (0.1 * _e414)))) * (0.35 + (1.1 * weedy))));
}
if (!((s < 0.35))) {
local_5 = (d_4 < 0.12);
} else {
local_5 = true;
}
bool _e438 = local_5;
if (_e438) {
float _e443 = _group_0_binding_0_fs.time;
float _e449 = lace(((p_12 * 17.0) + vec2(0.0, (_e443 * 0.05))));
n = _e449;
}
float broken = (lisse(0.34, 0.12, s) * tall);
float _e459 = n;
float _e480 = n;
float crest = ((lisse(0.03, 0.004, back) * lisse(0.35, 0.75, ((broken * 1.4) + ((_e459 - 0.5) * 0.6)))) + ((lisse(0.13, 0.0, back) * lisse((0.7 - (0.25 * broken)), (0.9 - (0.15 * broken)), _e480)) * broken));
float _e488 = n;
float _e497 = n;
float rim = ((lisse(0.02, 0.003, d_4) * (0.55 + (0.45 * _e488))) + ((lisse(0.11, 0.0, d_4) * lisse(0.62, 0.86, _e497)) * 0.85));
float foam = clamp(max((crest * 1.15), rim), 0.0, 1.0);
vec3 _e511 = o;
o = mix(_e511, (vec3(0.95, 0.98, 1.0) * ((_e7 * 0.95) + vec3(0.01))), (foam * 0.93));
if ((glow_1 > 0.01)) {
vec2 q_12 = (p_12 * 60.0);
vec2 _e530 = hash2_(floor(q_12));
float _e550 = band(_e530.y);
float dot_ = ((lisse(0.3, 0.05, length(((fract(q_12) - vec2(0.5)) - ((_e530 - vec2(0.5)) * 0.5)))) * step(0.8, _e530.x)) * (0.3 + (0.9 * _e550)));
float _e564 = n;
vec3 blue = mix(vec3(0.05, 0.45, 1.0), vec3(0.15, 0.95, 0.95), _e564);
float _e569 = _group_0_binding_0_fs.shape.w;
float _e581 = _group_0_binding_0_fs.shape.w;
float _e592 = _group_0_binding_0_fs.look.y;
float shock = (((exp((-(abs((d_4 - (_e569 * 0.9)))) * 16.0)) * exp((-(_e581) * 2.2))) * 0.35) * _e592);
vec3 _e594 = o;
float _e599 = _group_0_binding_0_fs.level1_.z;
o = (_e594 + ((blue * glow_1) * (((((foam * (0.75 + (0.9 * _e599))) + (face * 0.75)) + (dot_ * ((0.15 + face) + (1.4 * shock)))) + (shock * 0.35)) + (lisse(0.06, 0.0, d_4) * 0.35))));
}
float _e629 = _group_0_binding_0_fs.sky.z;
if ((_e629 > 0.02)) {
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e707 = i_2;
i_2 = (_e707 + 1);
}
loop_init_2 = false;
int _e634 = i_2;
if ((_e634 < 2)) {
} else {
break;
}
{
int _e637 = i_2;
int _e644 = i_2;
vec2 q_13 = ((p_12 * (24.0 + (11.0 * float(_e637)))) + vec2((float(_e644) * 9.0)));
vec2 g_5 = floor(q_13);
float _e654 = hash((g_5 + vec2(40.0)));
float _e657 = _group_0_binding_0_fs.time;
float a_12 = ((_e657 * 1.9) + (_e654 * 7.0));
vec2 _e668 = hash2_((g_5 + vec2((floor(a_12) * 3.0))));
float _e673 = _group_0_binding_0_fs.sky.z;
if ((_e668.x > _e673)) {
continue;
}
float k_9 = length(((fract(q_13) - vec2(0.5)) - ((_e668 - vec2(0.5)) * 0.4)));
vec3 _e686 = o;
o = (_e686 + ((((sheen + (0.1 * _e7)) * 0.7) * lisse(0.05, 0.0, abs((k_9 - (fract(a_12) * 0.4))))) * (1.0 - fract(a_12))));
}
}
}
vec3 _e709 = o;
return Sea(_e709, 1.0, d_4);
}
vec3 parasol_shadow(vec3 c_10, vec2 p_13, vec2 at, float r_1, Lit l_3) {
vec3 _e16 = shaded(c_10, lisse(0.012, -0.012, (length(((p_13 - at) - ((l_3.cast_ * r_1) * 0.95))) - r_1)), l_3);
return _e16;
}
vec3 parasol(vec3 c0_1, vec2 p_14, vec2 at_1, float r0_1, float n_1, Lit l_4) {
vec3 c_11 = vec3(0.0);
vec3 col = vec3(0.0);
float _e11 = band(fract(((n_1 * 0.137) + 0.03)));
float _e17 = _group_0_binding_0_fs.look.y;
float r_7 = (r0_1 * (1.0 + ((0.09 * _e11) * _e17)));
vec2 e_5 = (p_14 - at_1);
float d0_ = length(e_5);
vec3 warm_1 = ((vec3(1.0, 0.66, 0.34) * lisse(0.45, 0.8, l_4.night)) * (0.25 + (0.95 * _e11)));
c_11 = c0_1;
if ((l_4.night > 0.4)) {
vec3 _e42 = c_11;
vec3 _e43 = full(l_4);
c_11 = (_e42 + ((((c0_1 / max(_e43, vec3(0.08))) * warm_1) * exp((-(max((d0_ - (r_7 * 0.6)), 0.0)) * 13.0))) * 0.62));
}
if ((d0_ > (r_7 * 1.1))) {
vec3 _e65 = c_11;
return _e65;
}
float _e74 = _group_0_binding_0_fs.time;
float a_13 = ((atan(e_5.y, e_5.x) + (n_1 * 1.3)) + (0.03 * sin(((_e74 * 0.7) + n_1))));
float k_10 = ((a_13 / TAU) * 10.0);
float s_6 = (fract(k_10) - 0.5);
float edge = (r_7 * (0.955 + (0.045 * cos((s_6 * TAU)))));
float d_5 = (d0_ - edge);
int i_24 = (int(floor(k_10)) + 20);
vec3 _e105 = tint(fract((n_1 * 0.37)));
vec3 _e111 = hue(fract(((n_1 * 0.29) + 0.02)));
vec3 base_1 = mix(_e105, _e111, 0.55);
col = (((i_24 % 2) == 0) ? vec3(0.97, 0.95, 0.9) : ((base_1 * 0.95) + vec3(0.03)));
vec2 dir = normalize((-(l_4.cast_) + vec2(0.0001)));
float slope = dot((e_5 / vec2(max(d0_, 0.001))), dir);
float rib = lisse(0.06, 0.0, ((abs((abs(s_6) - 0.5)) * d0_) / r_7));
vec3 _e149 = col;
col = (_e149 * (((0.86 + (0.24 * slope)) - (0.14 * rib)) - (0.1 * lisse(0.75, 1.0, (d0_ / r_7)))));
vec3 _e165 = col;
vec3 _e175 = col;
vec3 o_1 = ((_e165 * ((l_4.sun * (0.92 + (0.22 * slope))) + l_4.amb)) + ((_e175 * warm_1) * 0.95));
vec3 _e180 = c_11;
float _e182 = ink(d_5, l_4.f);
c_11 = mix(_e180, o_1, _e182);
vec3 _e184 = c_11;
vec3 _e189 = full(l_4);
float _e195 = ink((d0_ - (r_7 * 0.055)), l_4.f);
return mix(_e184, (vec3(0.95, 0.85, 0.6) * _e189), _e195);
}
vec3 towel(vec3 c0_2, vec2 p_15, vec2 at_2, float ang, float n_2, float there, Lit l_5) {
bool local_6 = false;
vec3 c_12 = vec3(0.0);
float b_3 = 0.0;
if ((length((p_15 - at_2)) > 0.135)) {
return c0_2;
}
mat2x2 _e11 = rot(ang);
vec2 q_14 = ((_e11 * (p_15 - at_2)) / vec2(0.115));
if (!((abs(q_14.x) > 0.75))) {
local_6 = (abs(q_14.y) > 0.85);
} else {
local_6 = true;
}
bool _e29 = local_6;
if (_e29) {
return c0_2;
}
float f_7 = (l_5.f / 0.115);
float _e41 = box((q_14 - vec2(0.012, -0.02)), vec2(0.26, 0.52), 0.02);
vec3 _e47 = shaded(c0_2, (0.6 * lisse(0.04, -0.02, _e41)), l_5);
c_12 = _e47;
vec3 _e54 = tint(fract(((n_2 * 0.41) + 0.2)));
vec3 _e60 = hue(fract(((n_2 * 0.23) + 0.5)));
vec3 col_2 = mix(mix(_e54, _e60, 0.5), vec3(0.96, 0.94, 0.88), step(0.55, fract(((q_14.y * 5.5) + (n_2 * 0.3)))));
vec3 _e77 = c_12;
vec3 _e78 = full(l_5);
float _e82 = noise((q_14 * 60.0));
float _e92 = box(q_14, vec2(0.255, 0.515), 0.02);
float _e93 = ink(_e92, f_7);
c_12 = mix(_e77, ((col_2 * _e78) * (0.93 + (0.08 * _e82))), _e93);
if ((there <= 0.01)) {
vec3 _e97 = c_12;
return _e97;
}
vec3 skin = mix(vec3(0.92, 0.68, 0.52), vec3(0.48, 0.3, 0.2), step(0.6, fract((n_2 * 0.61))));
float _e114 = _group_0_binding_0_fs.time;
float w_4 = (0.03 * sin(((_e114 * 0.6) + (n_2 * 2.0))));
float _e125 = _group_0_binding_0_fs.time;
float _e134 = _group_0_binding_0_fs.bass;
float foot = ((0.02 * sin(((_e125 * 2.0) + n_2))) * _e134);
float _e144 = limb(q_14, vec2(0.0, 0.16), vec2(0.0, -0.06), 0.082, 0.07);
float _e154 = limb(q_14, vec2(0.038, -0.08), vec2((0.055 + foot), -0.42), 0.04, 0.022);
float _e164 = limb(q_14, vec2(-0.038, -0.08), vec2(-0.06, (-0.42 + w_4)), 0.04, 0.022);
b_3 = min(_e144, min(_e154, _e164));
float _e168 = b_3;
float _e178 = limb(q_14, vec2(0.09, 0.19), vec2(0.19, (0.26 + w_4)), 0.028, 0.022);
float _e188 = limb(q_14, vec2(0.19, (0.26 + w_4)), vec2(0.09, 0.38), 0.022, 0.018);
b_3 = min(_e168, min(_e178, _e188));
float _e191 = b_3;
float _e200 = limb(q_14, vec2(-0.09, 0.19), vec2(-0.16, 0.02), 0.028, 0.022);
float _e209 = limb(q_14, vec2(-0.16, 0.02), vec2(-0.14, -0.14), 0.022, 0.018);
b_3 = min(_e191, min(_e200, _e209));
vec3 _e212 = c_12;
float _e213 = b_3;
vec3 _e222 = shaded(_e212, ((0.6 * lisse(0.03, -0.03, (_e213 + 0.012))) * there), l_5);
c_12 = _e222;
float _e223 = b_3;
float round_ = (0.72 + (0.42 * lisse(0.0, -0.06, _e223)));
vec3 _e231 = c_12;
vec3 _e232 = full(l_5);
float _e235 = b_3;
float _e236 = ink(_e235, f_7);
c_12 = mix(_e231, ((skin * _e232) * round_), (_e236 * there));
float _e247 = box((q_14 - vec2(0.0, -0.075)), vec2(0.08, 0.048), 0.03);
float _e256 = box((q_14 - vec2(0.0, 0.135)), vec2(0.085, 0.03), 0.02);
float suit = min(_e247, ((fract((n_2 * 0.5)) < 0.25) ? _e256 : 9.0));
vec3 _e265 = c_12;
vec3 _e269 = hue(fract((n_2 * 0.31)));
vec3 _e272 = full(l_5);
float _e275 = b_3;
float _e277 = ink(max(suit, _e275), f_7);
c_12 = mix(_e265, (((_e269 * 0.75) * _e272) * round_), (_e277 * there));
float hd = length((q_14 - vec2(0.0, 0.315)));
if ((fract((n_2 * 0.37)) < 0.4)) {
vec3 _e290 = c_12;
vec3 _e295 = full(l_5);
float _e309 = ink((hd - 0.135), f_7);
c_12 = mix(_e290, ((vec3(0.93, 0.8, 0.52) * _e295) * (0.8 + (0.2 * step(0.5, fract((hd * 40.0)))))), (_e309 * there));
vec3 _e312 = c_12;
vec3 _e317 = full(l_5);
float _e324 = ink((abs((hd - 0.08)) - 0.014), f_7);
c_12 = mix(_e312, (vec3(0.85, 0.25, 0.2) * _e317), (_e324 * there));
} else {
vec3 _e327 = c_12;
vec3 _e342 = full(l_5);
float _e346 = ink((hd - 0.074), f_7);
c_12 = mix(_e327, (mix(vec3(0.2, 0.11, 0.06), vec3(0.8, 0.6, 0.28), step(0.5, fract((n_2 * 0.77)))) * _e342), (_e346 * there));
vec3 _e349 = c_12;
vec3 _e350 = full(l_5);
float _e359 = ink((length((q_14 - vec2(0.0, 0.285))) - 0.056), f_7);
c_12 = mix(_e349, (skin * _e350), (_e359 * there));
vec3 _e362 = c_12;
float _e373 = box((q_14 - vec2(0.0, 0.3)), vec2(0.048, 0.013), 0.01);
float _e374 = ink(_e373, f_7);
c_12 = mix(_e362, vec3(0.05), (_e374 * there));
}
vec3 _e377 = c_12;
return _e377;
}
vec2 frond(vec2 e, float r_2, float n_3) {
vec2 best = vec2(9.0, 0.0);
int i_3 = 0;
bool local_7 = false;
float l_22 = length(e);
if ((l_22 > (r_2 * 1.05))) {
return vec2(9.0, 0.0);
}
float a0_ = (((atan(e.y, e.x) / TAU) * 9.0) + n_3);
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e178 = i_3;
i_3 = (_e178 + 1);
}
loop_init_3 = false;
int _e24 = i_3;
if ((_e24 < 2)) {
} else {
break;
}
{
int _e28 = i_3;
float k_11 = (floor(a0_) + float(_e28));
vec2 _e40 = hash2_(vec2((k_11 - (9.0 * floor((k_11 / 9.0)))), ((n_3 * 7.0) + 2.0)));
float _e53 = _group_0_binding_0_fs.bass;
float _e61 = _group_0_binding_0_fs.sky.y;
float _e67 = _group_0_binding_0_fs.time;
float ang_1 = (((((k_11 - n_3) + ((_e40.x - 0.5) * 0.5)) / 9.0) * TAU) + ((((0.05 + (0.1 * _e53)) + (0.08 * _e61)) * sin(((_e67 * (0.9 + (0.5 * _e40.y))) + (_e40.x * 9.0)))) * (0.4 + (l_22 / r_2))));
mat2x2 _e86 = rot(-(ang_1));
vec2 q_15 = (_e86 * e);
float bend = (q_15.y - (((((0.16 * (_e40.y - 0.5)) * q_15.x) * q_15.x) / r_2) * 2.0));
float t_3 = (q_15.x / (r_2 * (0.8 + (0.2 * _e40.y))));
if (!((t_3 < 0.0))) {
local_7 = (t_3 > 1.0);
} else {
local_7 = true;
}
bool _e118 = local_7;
if (_e118) {
continue;
}
float wide = ((r_2 * 0.165) * pow(sin((3.14159 * pow(t_3, 0.62))), 0.8));
float cut = (0.62 + (0.38 * lisse(0.1, 0.6, (abs((fract((((q_15.x - (abs(bend) * 0.9)) / r_2) * 17.0)) - 0.5)) * 2.0))));
float d_6 = (abs(bend) - (wide * cut));
float _e154 = best.x;
if ((d_6 < _e154)) {
best = vec2(d_6, (((0.55 + (0.45 * _e40.y)) + ((0.35 * lisse(0.0, wide, abs(bend))) * sign(bend))) - (0.3 * lisse(0.004, 0.0, abs(bend)))));
}
}
}
vec2 _e180 = best;
return _e180;
}
vec3 palm(vec3 c0_3, vec2 p_16, vec2 at_3, float r_3, float n_4, Lit l_6, bool shadow) {
vec3 c_13 = vec3(0.0);
int i_4 = 0;
if (shadow) {
vec2 e_6 = ((p_16 - at_3) - ((l_6.cast_ * r_3) * 0.55));
vec2 _e13 = frond(e_6, r_3, n_4);
vec3 _e20 = shaded(c0_3, (0.9 * lisse(0.008, -0.008, _e13.x)), l_6);
return _e20;
}
vec2 e_7 = (p_16 - at_3);
if ((length(e_7) > (r_3 * 1.1))) {
return c0_3;
}
vec2 _e26 = frond(e_7, r_3, n_4);
vec3 _e44 = full(l_6);
float _e48 = ink(_e26.x, l_6.f);
c_13 = mix(c0_3, ((mix(vec3(0.1, 0.28, 0.08), vec3(0.36, 0.54, 0.16), _e26.y) * (0.62 + ((0.55 * length(e_7)) / r_3))) * _e44), _e48);
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e89 = i_4;
i_4 = (_e89 + 1);
}
loop_init_4 = false;
int _e53 = i_4;
if ((_e53 < 3)) {
} else {
break;
}
{
int _e56 = i_4;
float a_14 = ((float(_e56) * 2.1) + n_4);
vec2 q_16 = (e_7 - ((vec2(cos(a_14), sin(a_14)) * r_3) * 0.062));
vec3 _e68 = c_13;
vec3 _e73 = full(l_6);
float _e86 = ink((length(q_16) - (r_3 * 0.052)), l_6.f);
c_13 = mix(_e68, ((vec3(0.36, 0.22, 0.12) * _e73) * (1.1 - (9.0 * q_16.y))), _e86);
}
}
vec3 _e91 = c_13;
return _e91;
}
vec3 crab(vec3 c0_4, vec2 p_17, vec2 a_6, vec2 b_4, float s_1, float n_5, Lit l_7) {
bool local_8 = false;
vec2 q_3 = vec2(0.0);
bool local_9 = false;
bool local_10 = false;
vec3 c_14 = vec3(0.0);
float legs = 9.0;
int i_5 = 0;
vec2 low_1 = ((min(a_6, b_4) - vec2((s_1 * 1.7))) - vec2(0.025));
vec2 top = ((max(a_6, b_4) + vec2((s_1 * 1.7))) + vec2(0.025));
if (!(any(lessThan(p_17, low_1)))) {
local_8 = any(greaterThan(p_17, top));
} else {
local_8 = true;
}
bool _e31 = local_8;
if (_e31) {
return c0_4;
}
float _e35 = _group_0_binding_0_fs.subject.w;
float beat = (_e35 + (n_5 * 1.3));
float k_12 = floor((beat / 3.0));
float _e48 = _group_0_binding_0_fs.shape.w;
float t_4 = clamp((((beat - (k_12 * 3.0)) + min((_e48 * 2.2), 1.0)) * 0.75), 0.0, 1.0);
vec2 _e64 = hash2_(vec2((k_12 - 1.0), (n_5 + 60.0)));
vec2 _e68 = hash2_(vec2(k_12, (n_5 + 60.0)));
float e_8 = ((t_4 * t_4) * (3.0 - (2.0 * t_4)));
vec2 x_5 = mix(_e64, _e68, e_8);
vec2 at_9 = (mix(a_6, b_4, x_5.x) + vec2(0.0, (0.05 * (x_5.y - 0.5))));
q_3 = ((p_17 - at_9) / vec2(s_1));
float _e91 = q_3.x;
if (!((abs(_e91) > 1.6))) {
float _e99 = q_3.y;
local_9 = (abs(_e99) > 1.4);
} else {
local_9 = true;
}
bool _e104 = local_9;
if (_e104) {
return c0_4;
}
if ((t_4 > 0.02)) {
local_10 = (t_4 < 0.98);
} else {
local_10 = false;
}
bool _e112 = local_10;
float run = (_e112 ? 1.0 : 0.12);
float f_8 = (l_7.f / s_1);
float _e120 = _group_0_binding_0_fs.time;
float way_4 = (sin(((_e120 * 0.4) + n_5)) * 0.35);
mat2x2 _e127 = rot(way_4);
vec2 _e128 = q_3;
q_3 = (_e127 * _e128);
mat2x2 _e130 = rot(way_4);
vec2 sh = ((_e130 * ((p_17 - at_9) - ((l_7.cast_ * s_1) * 0.22))) / vec2(s_1));
vec3 _e152 = shaded(c0_4, (0.7 * lisse(0.08, -0.08, (length((sh * vec2(0.75, 1.0))) - 0.5))), l_7);
c_14 = _e152;
float _e155 = q_3.x;
float _e158 = q_3.y;
vec2 m = vec2(abs(_e155), _e158);
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e225 = i_5;
i_5 = (_e225 + 1);
}
loop_init_5 = false;
int _e164 = i_5;
if ((_e164 < 4)) {
} else {
break;
}
{
int _e167 = i_5;
float g_6 = float(_e167);
float _e171 = _group_0_binding_0_fs.time;
float _e178 = q_3.x;
float st = ((0.1 * sin((((_e171 * 17.0) + (g_6 * 1.9)) + ((_e178 > 0.0) ? 3.1 : 0.0)))) * run);
float y_2 = (0.24 - (0.17 * g_6));
vec2 knee = vec2(0.72, (((y_2 + 0.1) - (0.05 * g_6)) + st));
float _e201 = legs;
float _e208 = limb(m, vec2(0.35, (y_2 * 0.8)), knee, 0.06, 0.048);
float _e221 = limb(m, knee, vec2(1.02, (((y_2 - 0.12) - (0.05 * g_6)) + (st * 1.5))), 0.048, 0.015);
legs = min(_e201, min(_e208, _e221));
}
}
float _e230 = _group_0_binding_0_fs.up.y;
float snap = (0.05 + (0.13 * _e230));
float _e243 = limb(m, vec2(0.38, 0.22), vec2(0.66, 0.46), 0.075, 0.075);
float _e252 = limb(m, vec2(0.66, 0.46), vec2(0.46, 0.7), 0.075, 0.1);
float arm = min(_e243, _e252);
float _e263 = limb(m, vec2(0.46, 0.72), vec2((0.3 - snap), 0.96), 0.115, 0.03);
float _e273 = limb(m, vec2(0.48, 0.74), vec2((0.42 + snap), 1.0), 0.08, 0.026);
float claw = min(_e263, _e273);
vec3 red = mix(vec3(0.9, 0.3, 0.12), vec3(0.95, 0.52, 0.16), fract((n_5 * 0.43)));
vec3 _e287 = c_14;
vec3 _e290 = full(l_7);
float _e292 = legs;
float _e293 = ink(_e292, f_8);
c_14 = mix(_e287, ((red * 0.78) * _e290), _e293);
vec3 _e295 = c_14;
vec3 _e296 = full(l_7);
float _e301 = ink(min(arm, claw), f_8);
c_14 = mix(_e295, ((red * _e296) * 1.02), _e301);
vec2 _e303 = q_3;
float _e310 = _group_0_binding_0_fs.bass;
float shell = (length(((_e303 * vec2(0.86, 1.12)) + vec2(0.0, (0.02 * _e310)))) - 0.46);
vec3 _e319 = c_14;
vec3 _e320 = full(l_7);
vec2 _e329 = q_3;
float _e334 = noise(((_e329 * 9.0) + vec2(n_5)));
float _e341 = ink(shell, f_8);
c_14 = mix(_e319, ((red * _e320) * ((0.8 + (0.4 * lisse(0.0, -0.35, shell))) + (0.12 * step(0.72, _e334)))), _e341);
float eye = length((m - vec2(0.15, 0.5)));
vec3 _e348 = c_14;
vec3 _e351 = full(l_7);
float _e355 = ink((eye - 0.08), f_8);
c_14 = mix(_e348, (vec3(0.96) * _e351), _e355);
vec3 _e357 = c_14;
float _e367 = ink((length((m - vec2(0.15, 0.53))) - 0.042), f_8);
return mix(_e357, vec3(0.03), _e367);
}
vec3 gull(vec3 c0_5, vec2 p_18, vec2 at_4, float way, float s_2, float n_6, Lit l_8) {
vec3 c_15 = vec3(0.0);
int i_6 = 0;
bool local_11 = false;
c_15 = c0_5;
if ((length((p_18 - at_4)) > ((s_2 * 1.6) + (length(l_8.cast_) * 0.13)))) {
vec3 _e18 = c_15;
return _e18;
}
float _e21 = _group_0_binding_0_fs.time;
float _e32 = _group_0_binding_0_fs.time;
float flap = (0.5 + ((0.5 * sin(((_e21 * 5.5) + (n_6 * 2.0)))) * (0.35 + (0.65 * step(0.45, fract(((_e32 * 0.11) + (n_6 * 0.3))))))));
bool loop_init_6 = true;
while(true) {
if (!loop_init_6) {
int _e195 = i_6;
i_6 = (_e195 + 1);
}
loop_init_6 = false;
int _e50 = i_6;
if ((_e50 < 2)) {
} else {
break;
}
{
int _e57 = i_6;
vec2 at_10 = ((_e57 == 0) ? (at_4 + (l_8.cast_ * 0.13)) : at_4);
mat2x2 _e62 = rot(-(way));
vec2 q_17 = ((_e62 * (p_18 - at_10)) / vec2(s_2));
if (!((abs(q_17.x) > 0.8))) {
local_11 = (abs(q_17.y) > 1.3);
} else {
local_11 = true;
}
bool _e79 = local_11;
if (_e79) {
continue;
}
vec2 m_1 = vec2(q_17.x, abs(q_17.y));
float r_8 = (0.7 + (0.3 * flap));
float _e97 = limb(m_1, vec2(0.08, 0.0), vec2(0.16, (0.45 * r_8)), 0.115, 0.095);
float _e108 = limb(m_1, vec2(0.16, (0.45 * r_8)), vec2(-0.14, (1.05 * r_8)), 0.095, 0.018);
float wing = min(_e97, _e108);
float _e118 = limb(q_17, vec2(0.34, 0.0), vec2(-0.34, 0.0), 0.09, 0.06);
float body = min(_e118, max(((abs(q_17.y) + ((q_17.x + 0.34) * 0.35)) - 0.05), (abs((q_17.x + 0.46)) - 0.12)));
float d_7 = min(wing, body);
float f_9 = (l_8.f / s_2);
int _e140 = i_6;
if ((_e140 == 0)) {
vec3 _e143 = c_15;
vec3 _e149 = shaded(_e143, (0.75 * lisse(0.1, -0.06, d_7)), l_8);
c_15 = _e149;
} else {
vec3 _e150 = c_15;
vec3 _e172 = full(l_8);
float _e174 = ink(d_7, f_9);
c_15 = mix(_e150, ((mix(vec3(0.97), vec3(0.62, 0.66, 0.72), lisse(0.3, 0.55, m_1.y)) * mix(1.0, 0.25, lisse((0.86 * r_8), (0.98 * r_8), m_1.y))) * _e172), _e174);
vec3 _e176 = c_15;
vec3 _e181 = full(l_8);
float _e191 = limb(q_17, vec2(0.42, 0.0), vec2(0.5, 0.0), 0.035, 0.01);
float _e192 = ink(_e191, f_9);
c_15 = mix(_e176, (vec3(0.98, 0.7, 0.15) * _e181), _e192);
}
}
}
vec3 _e197 = c_15;
return _e197;
}
vec3 turtle(vec3 c0_6, vec2 p_19, vec2 at_5, float way_1, float s_3, float n_7, Lit l_9) {
bool local_12 = false;
float d_1 = 0.0;
vec3 c_16 = vec3(0.0);
if ((length((p_19 - at_5)) > (s_3 * 1.5))) {
return c0_6;
}
mat2x2 _e13 = rot(-(way_1));
vec2 q_18 = ((_e13 * (p_19 - at_5)) / vec2(s_3));
if (!((abs(q_18.x) > 1.0))) {
local_12 = (abs(q_18.y) > 1.0);
} else {
local_12 = true;
}
bool _e30 = local_12;
if (_e30) {
return c0_6;
}
float f_10 = (l_9.f / s_3);
vec2 m_2 = vec2(q_18.x, abs(q_18.y));
float _e39 = _group_0_binding_0_fs.time;
float w_5 = (sin(((_e39 * (2.2 + (9.0 * step(s_3, 0.02)))) + n_7)) * 0.22);
vec3 skin_1 = vec3(0.42, 0.5, 0.28);
float _e64 = limb(m_2, vec2(0.28, 0.26), vec2((0.12 + w_5), 0.82), 0.115, 0.04);
float _e76 = limb(m_2, vec2(-0.34, 0.24), vec2((-0.62 - (w_5 * 0.5)), 0.42), 0.08, 0.035);
d_1 = min(_e64, _e76);
float _e79 = d_1;
float _e88 = limb(q_18, vec2(0.46, 0.0), vec2(0.66, 0.0), 0.11, 0.105);
d_1 = min(_e79, _e88);
vec3 _e90 = full(l_9);
float _e92 = d_1;
float _e93 = ink(_e92, f_10);
c_16 = mix(c0_6, (skin_1 * _e90), _e93);
float sh_1 = (length((q_18 * vec2(0.9, 1.12))) - 0.47);
mat2x2 _e104 = rot(0.5);
vec2 g_7 = ((_e104 * q_18) * 5.0);
vec2 e_9 = abs((fract((g_7 + vec2(0.5))) - vec2(0.5)));
float plate = lisse(0.02, 0.1, (0.5 - max(e_9.x, e_9.y)));
vec3 _e124 = c_16;
vec3 _e134 = full(l_9);
float _e144 = ink(sh_1, f_10);
return mix(_e124, ((mix(vec3(0.2, 0.16, 0.08), vec3(0.46, 0.34, 0.14), plate) * _e134) * (0.75 + (0.6 * lisse(0.0, -0.4, sh_1)))), _e144);
}
vec3 swimmer(vec3 c0_7, vec2 p_20, vec2 at_6, float way_2, float s_4, int k_2, float n_8, float deep, Lit l_10) {
vec2 q_4 = vec2(0.0);
bool local_13 = false;
float d_2 = 0.0;
vec3 col_1 = vec3(0.0);
mat2x2 _e10 = rot(-(way_2));
q_4 = ((_e10 * (p_20 - at_6)) / vec2(s_4));
float _e17 = q_4.x;
if (!((abs(_e17) > 1.2))) {
float _e25 = q_4.y;
local_13 = (abs(_e25) > 1.0);
} else {
local_13 = true;
}
bool _e30 = local_13;
if (_e30) {
return c0_7;
}
float f_11 = ((l_10.f / s_4) * 1.5);
float _e36 = q_4.y;
float _e38 = q_4.x;
float _e43 = _group_0_binding_0_fs.time;
float _e52 = q_4.x;
q_4.y = (_e36 + (((0.1 * sin((((_e38 * 3.0) - (_e43 * 7.0)) + n_8))) * (0.6 - _e52)) * 0.6));
if ((k_2 == 2)) {
float _e65 = _group_0_binding_0_fs.time;
float w_6 = (1.0 + (0.12 * sin(((_e65 * 2.2) + n_8))));
float _e75 = q_4.x;
float _e82 = q_4.y;
d_2 = max((((abs((_e75 - 0.08)) * 0.95) + ((abs(_e82) * 0.72) / w_6)) - 0.5), -9.0);
float _e92 = d_2;
vec2 _e93 = q_4;
float _e99 = _group_0_binding_0_fs.time;
float _e109 = limb(_e93, vec2(-0.35, 0.0), vec2(-1.05, (0.05 * sin((_e99 * 2.0)))), 0.04, 0.008);
d_2 = min(_e92, _e109);
vec2 _e115 = q_4;
float _e120 = noise(((_e115 * 9.0) + vec2(n_8)));
col_1 = (vec3(0.2, 0.22, 0.27) + vec3((0.3 * step(0.8, _e120))));
} else {
float _e128 = q_4.x;
float _e132 = q_4.y;
d_2 = (length(vec2((_e128 * 0.62), (_e132 * ((k_2 == 0) ? 2.0 : 2.3)))) - 0.4);
float _e143 = d_2;
float _e145 = q_4.y;
float _e148 = q_4.x;
float _e156 = q_4.x;
float _e160 = q_4.x;
d_2 = min(_e143, max((abs(_e145) - ((-(_e148) - 0.52) * 0.85)), max((_e156 + 0.52), (-(_e160) - 0.86))));
if ((k_2 == 1)) {
float _e169 = d_2;
float _e171 = q_4.x;
float _e173 = q_4.y;
float _e184 = limb(vec2(_e171, abs(_e173)), vec2(0.12, 0.12), vec2(-0.06, 0.36), 0.06, 0.015);
d_2 = min(_e169, _e184);
float _e186 = d_2;
vec2 _e187 = q_4;
float _e196 = limb(_e187, vec2(0.55, 0.0), vec2(0.78, 0.0), 0.07, 0.035);
d_2 = min(_e186, _e196);
float _e207 = q_4.y;
col_1 = mix(vec3(0.36, 0.44, 0.52), vec3(0.62, 0.7, 0.76), lisse(0.05, 0.18, abs(_e207)));
} else {
vec3 _e220 = hue(fract((n_8 * 0.17)));
float _e226 = q_4.x;
col_1 = mix(mix(vec3(0.98, 0.62, 0.16), _e220, 0.35), vec3(0.95), (step(0.5, fract((_e226 * 2.2))) * 0.6));
}
}
vec3 _e235 = col_1;
vec3 _e236 = full(l_10);
float _e239 = d_2;
float _e240 = ink(_e239, f_11);
return mix(c0_7, mix((_e235 * _e236), c0_7, deep), _e240);
}
float mass(vec2 q_5) {
float _e1 = noise(q_5);
float _e9 = noise(((q_5 * 2.1) + vec2(17.0)));
float _e18 = noise(((q_5 * 4.3) + vec2(9.0)));
return (((_e1 * 0.56) + (_e9 * 0.28)) + (_e18 * 0.14));
}
vec3 overcast(vec3 c0_8, vec2 p_21, Lit l_11) {
float _e7 = _group_0_binding_0_fs.time;
float _e12 = _group_0_binding_0_fs.time;
vec2 q_19 = ((p_21 * 1.1) + vec2((_e7 * 0.02), (_e12 * 0.006)));
float _e22 = mass(((q_19 * 1.6) + vec2(30.0)));
float _e26 = _group_0_binding_0_fs.sky.y;
float cover = mix(0.7, 0.34, _e26);
float _e40 = _group_0_binding_0_fs.sky.y;
vec3 _e46 = shaded(c0_8, ((0.75 * lisse((cover - 0.08), (cover + 0.14), _e22)) * (1.0 - (_e40 * 0.6))), l_11);
float _e55 = _group_0_binding_0_fs.sky.y;
float k_13 = (lisse((cover + 0.1), (cover + 0.42), _e22) * mix(0.55, 0.34, _e55));
vec3 _e64 = full(l_11);
return mix(_e46, ((vec3(0.92, 0.95, 1.0) * ((_e64 * 0.95) + vec3(0.01))) * (0.75 + (0.6 * (_e22 - 0.4)))), k_13);
}
vec3 rock(vec3 c0_9, vec2 p_22, vec2 at_7, float r_4, float n_9, Lit l_12) {
vec3 c_17 = vec3(0.0);
vec2 e_10 = (p_22 - at_7);
if ((length(e_10) > (r_4 * 1.9))) {
return c0_9;
}
float _e19 = fbm((((e_10 / vec2(r_4)) * 1.6) + vec2((n_9 * 5.0))));
float d_8 = (length(e_10) - (r_4 * (0.72 + (0.62 * _e19))));
vec3 _e44 = shaded(c0_9, (0.9 * lisse(0.012, -0.012, (length((e_10 - ((l_12.cast_ * r_4) * 0.42))) - (r_4 * (0.72 + (0.62 * _e19)))))), l_12);
c_17 = _e44;
float _e48 = lace((p_22 * 24.0));
vec3 _e49 = c_17;
vec3 _e54 = full(l_12);
float _e58 = _group_0_binding_0_fs.bass;
c_17 = mix(_e49, (vec3(0.94, 0.98, 1.0) * _e54), ((lisse((0.045 + (0.02 * _e58)), 0.0, d_8) * lisse(0.45, 0.75, _e48)) * 0.85));
vec3 _e72 = c_17;
float _e92 = _group_0_binding_0_fs.level1_.z;
c_17 = (_e72 + (((((vec3(0.06, 0.5, 1.0) * l_12.glow) * l_12.night) * lisse(0.05, 0.0, d_8)) * lisse(0.5, 0.8, _e48)) * (0.4 + _e92)));
float _e103 = noise((((e_10 / vec2(r_4)) * 4.5) + vec2(n_9)));
float _e118 = fbm(((((e_10 + ((normalize(l_12.cast_) * r_4) * 0.1)) / vec2(r_4)) * 1.6) + vec2((n_9 * 5.0))));
float lit = clamp(((0.62 + ((_e19 - _e118) * 3.4)) + (0.25 * (_e103 - 0.5))), 0.25, 1.3);
float moss = lisse(0.5, 0.66, (_e19 + (0.15 * _e103)));
vec3 _e138 = c_17;
vec3 _e151 = full(l_12);
float _e156 = ink(d_8, l_12.f);
return mix(_e138, (((mix(vec3(0.44, 0.4, 0.38), vec3(0.3, 0.42, 0.16), (moss * 0.8)) * lit) * _e151) * 1.1), _e156);
}
vec3 jelly(vec3 c0_10, vec2 p_23, Lit l_13) {
vec3 c_18 = vec3(0.0);
int i_7 = 0;
c_18 = c0_10;
bool loop_init_7 = true;
while(true) {
if (!loop_init_7) {
int _e171 = i_7;
i_7 = (_e171 + 1);
}
loop_init_7 = false;
int _e6 = i_7;
if ((_e6 < 6)) {
} else {
break;
}
{
int _e9 = i_7;
float n_14 = float(_e9);
vec2 _e13 = hash2_(vec2(n_14, 131.0));
float _e17 = ratio();
float _e23 = _group_0_binding_0_fs.time;
float _e40 = _group_0_binding_0_fs.time;
vec2 at_11 = vec2(((((_e13.x - 0.5) * _e17) * 0.95) + (0.05 * sin(((_e23 * 0.15) + (n_14 * 2.0))))), ((0.22 + (0.24 * _e13.y)) + (0.03 * sin(((_e40 * 0.21) + n_14)))));
vec2 e_11 = (p_23 - at_11);
if ((dot(e_11, e_11) > 0.0064)) {
continue;
}
float _e58 = band(fract(((n_14 * 0.17) + 0.08)));
float _e61 = _group_0_binding_0_fs.time;
float r_9 = (0.022 * (1.0 + ((0.25 * sin(((_e61 * 1.8) + (n_14 * 1.7)))) * (0.4 + _e58))));
float a_15 = atan(e_11.y, e_11.x);
float q_20 = (length(e_11) - (r_9 * (1.0 + (0.05 * cos((a_15 * 8.0))))));
vec4 _e100 = _group_0_binding_0_fs.accent;
vec3 col_3 = mix(vec3(0.25, 0.75, 1.0), mix(vec3(0.95, 0.35, 0.85), _e100.xyz, 0.4), _e13.y);
vec3 _e106 = c_18;
c_18 = (_e106 + ((col_3 * l_13.night) * ((((lisse(0.004, -0.004, q_20) * 0.35) + (lisse(0.004, 0.0, abs(q_20)) * 0.55)) * (0.4 + (1.1 * _e58))) + ((exp((-(max(q_20, 0.0)) * 55.0)) * 0.16) * (0.3 + _e58)))));
vec3 _e140 = c_18;
c_18 = (_e140 + ((((((col_3 * l_13.night) * lisse(0.35, 0.0, abs((fract(((a_15 / TAU) * 8.0)) - 0.5)))) * lisse(0.0, 0.006, q_20)) * exp((-(q_20) * 60.0))) * 0.28) * (0.4 + _e58)));
}
}
vec3 _e173 = c_18;
return _e173;
}
vec3 boat(vec3 c0_11, vec2 p_24, vec2 a_7, vec2 b_5, float every, float n_10, Lit l_14) {
vec3 c_19 = vec3(0.0);
bool local_14 = false;
bool local_15 = false;
bool local_16 = false;
bool local_17 = false;
float _e9 = _group_0_binding_0_fs.time;
float t_5 = ((fract(((_e9 / every) + (n_10 * 0.37))) * 1.6) - 0.3);
vec2 dir_1 = normalize((b_5 - a_7));
vec2 at_12 = mix(a_7, b_5, t_5);
vec2 q_21 = vec2(dot((p_24 - at_12), dir_1), dot((p_24 - at_12), vec2(-(dir_1.y), dir_1.x)));
c_19 = c0_11;
float f_12 = l_14.f;
if ((q_21.x < 0.02)) {
local_14 = (q_21.x > -0.75);
} else {
local_14 = false;
}
bool _e42 = local_14;
if (_e42) {
local_15 = (abs(q_21.y) < 0.24);
} else {
local_15 = false;
}
bool _e50 = local_15;
if (_e50) {
float w_7 = (-(q_21.x) * 0.26);
float _e57 = lace((p_24 * 30.0));
float edge_1 = (lisse((0.012 + (0.03 * w_7)), 0.0, abs((abs(q_21.y) - w_7))) * exp((q_21.x * 3.6)));
float mid_1 = (lisse(0.022, 0.0, abs(q_21.y)) * exp((q_21.x * 5.5)));
vec3 _e83 = c_19;
vec3 _e88 = full(l_14);
c_19 = mix(_e83, (vec3(0.94, 0.98, 1.0) * _e88), clamp((((edge_1 * 0.8) + mid_1) * lisse(0.35, 0.75, (_e57 + 0.15))), 0.0, 0.95));
vec3 _e103 = c_19;
float _e117 = _group_0_binding_0_fs.level1_.z;
c_19 = (_e103 + ((((vec3(0.06, 0.5, 1.0) * l_14.glow) * l_14.night) * (edge_1 + mid_1)) * (0.5 + _e117)));
}
vec2 e_12 = (q_21 / vec2(0.052));
if ((l_14.night > 0.1)) {
local_16 = (length(e_12) < 4.0);
} else {
local_16 = false;
}
bool _e134 = local_16;
if (_e134) {
vec3 _e135 = c_19;
c_19 = (_e135 + (((vec3(1.0, 0.85, 0.55) * l_14.night) * (exp((-(length((e_12 - vec2(1.0, 0.0)))) * 3.0)) + (0.6 * exp((-(length(e_12)) * 4.0))))) * lisse(4.0, 2.0, length(e_12))));
}
if ((abs(e_12.x) < 1.3)) {
local_17 = (abs(e_12.y) < 0.8);
} else {
local_17 = false;
}
bool _e177 = local_17;
if (_e177) {
float hull = max((abs(e_12.y) - (0.34 * sqrt(max((1.0 - pow((max((e_12.x + 0.1), 0.0) / 1.1), 2.0)), 0.0)))), (-(e_12.x) - 0.95));
vec3 _e202 = c_19;
vec3 _e210 = shaded(_e202, (0.7 * lisse(0.1, -0.1, (hull + 0.05))), l_14);
c_19 = _e210;
vec3 _e211 = c_19;
vec3 _e216 = full(l_14);
float _e219 = ink(hull, (f_12 / 0.052));
c_19 = mix(_e211, (vec3(0.95, 0.94, 0.9) * _e216), _e219);
vec3 _e221 = c_19;
vec3 _e237 = full(l_14);
float _e242 = ink((hull + 0.09), (f_12 / 0.052));
c_19 = mix(_e221, (mix(vec3(0.6, 0.38, 0.2), vec3(0.72, 0.5, 0.3), step(0.5, fract((e_12.y * 9.0)))) * _e237), _e242);
vec3 _e244 = c_19;
vec4 _e251 = _group_0_binding_0_fs.accent;
vec3 _e255 = full(l_14);
float _e265 = box((e_12 + vec2(0.05, 0.0)), vec2(0.24, 0.19), 0.06);
float _e267 = ink(_e265, (f_12 / 0.052));
c_19 = mix(_e244, (mix(vec3(0.85, 0.22, 0.18), _e251.xyz, 0.4) * _e255), _e267);
vec3 _e269 = c_19;
vec3 _e274 = full(l_14);
float _e286 = box((e_12 - vec2(0.24, 0.0)), vec2(0.05, 0.17), 0.03);
float _e288 = ink(_e286, (f_12 / 0.052));
c_19 = mix(_e269, (vec3(0.1, 0.16, 0.22) + (0.2 * _e274)), _e288);
}
vec3 _e290 = c_19;
return _e290;
}
vec3 leap(vec3 c0_12, vec2 p_25, vec2 lane, float way_3, float n_11, Lit l_15) {
vec3 c_20 = vec3(0.0);
int i_8 = 0;
float _e8 = _group_0_binding_0_fs.time;
float t_6 = fract(((_e8 / 29.0) + (n_11 * 0.21)));
if ((t_6 > 0.42)) {
return c0_12;
}
vec2 go = vec2(cos(way_3), sin(way_3));
c_20 = c0_12;
bool loop_init_8 = true;
while(true) {
if (!loop_init_8) {
int _e146 = i_8;
i_8 = (_e146 + 1);
}
loop_init_8 = false;
int _e23 = i_8;
if ((_e23 < 2)) {
} else {
break;
}
{
int _e26 = i_8;
float k_14 = float(_e26);
float x_6 = ((((t_6 / 0.42) * 2.6) - 1.3) - (0.1 * k_14));
vec2 base_2 = ((lane + (go * x_6)) + ((vec2(-(go.y), go.x) * 0.045) * k_14));
if ((length((p_25 - base_2)) > 0.16)) {
continue;
}
float _e53 = _group_0_binding_0_fs.time;
float hop = fract(((_e53 * 0.42) + (k_14 * 0.35)));
float up = max(sin((hop * 6.283)), 0.0);
vec2 at_13 = (base_2 + vec2(0.0, (up * 0.035)));
if ((up > 0.0)) {
vec3 _e72 = c_20;
mat2x2 _e74 = rot(-(way_3));
vec3 _e89 = shaded(_e72, (0.6 * lisse(0.02, -0.01, (length(((_e74 * (p_25 - base_2)) * vec2(0.4, 1.2))) - 0.012))), l_15);
c_20 = _e89;
}
vec3 _e90 = c_20;
vec3 _e103 = swimmer(_e90, p_25, at_13, way_3, (0.052 * (1.0 + (0.18 * up))), 1, k_14, ((up > 0.05) ? 0.0 : 0.55), l_15);
c_20 = _e103;
float sp = (lisse(0.9, 1.0, sin(((hop * 6.283) + 1.7))) + lisse(0.9, 1.0, sin(((hop * 6.283) - 1.3))));
vec3 _e121 = c_20;
vec3 _e126 = full(l_15);
float _e136 = lace((p_25 * 40.0));
c_20 = mix(_e121, (vec3(0.95, 0.99, 1.0) * _e126), clamp(((sp * lisse(0.05, 0.0, length((p_25 - base_2)))) * lisse(0.45, 0.7, _e136)), 0.0, 0.9));
}
}
vec3 _e148 = c_20;
return _e148;
}
vec3 birds(vec3 c0_13, vec2 p_26, Lit l_16) {
vec3 c_21 = vec3(0.0);
int i_9 = 0;
if ((l_16.night > 0.75)) {
return c0_13;
}
c_21 = c0_13;
float _e7 = ratio();
float wide_1 = (_e7 * 0.5);
bool loop_init_9 = true;
while(true) {
if (!loop_init_9) {
int _e81 = i_9;
i_9 = (_e81 + 1);
}
loop_init_9 = false;
int _e12 = i_9;
if ((_e12 < 3)) {
} else {
break;
}
{
int _e15 = i_9;
float n_15 = float(_e15);
float _e19 = _group_0_binding_0_fs.time;
float t_7 = ((_e19 * 0.05) + (n_15 * 0.37));
float k_15 = floor(t_7);
vec2 _e29 = hash2_(vec2(k_15, (n_15 + 141.0)));
float way_5 = (((_e29.x - 0.5) * 1.2) + ((_e29.y > 0.5) ? 3.14159 : 0.0));
vec2 dir_2 = vec2(cos(way_5), sin(way_5));
float _e70 = _group_0_binding_0_fs.time;
vec2 at_14 = ((vec2(0.0, ((_e29.x - 0.4) * 0.7)) + ((dir_2 * ((fract(t_7) * 2.0) - 1.0)) * (wide_1 + 0.35))) + ((vec2(-(dir_2.y), dir_2.x) * 0.07) * sin(((_e70 * 0.8) + n_15))));
vec3 _e77 = c_21;
vec3 _e79 = gull(_e77, p_26, at_14, way_5, 0.075, n_15, l_16);
c_21 = _e79;
}
}
vec3 _e83 = c_21;
return _e83;
}
vec3 hatch(vec3 c0_14, vec2 p_27, vec2 nest, vec2 to, Lit l_17) {
vec3 c_22 = vec3(0.0);
int i_10 = 0;
if ((l_17.night < 0.5)) {
return c0_14;
}
c_22 = c0_14;
vec2 dir_3 = normalize((to - nest));
float way_6 = atan(dir_3.y, dir_3.x);
float nd = length(((p_27 - nest) * vec2(1.0, 1.3)));
vec3 _e20 = c_22;
c_22 = (_e20 * (1.0 - (0.45 * lisse(0.03, 0.01, nd))));
float _e29 = seg(p_27, nest, to);
if ((_e29 > 0.13)) {
vec3 _e32 = c_22;
return _e32;
}
bool loop_init_10 = true;
while(true) {
if (!loop_init_10) {
int _e108 = i_10;
i_10 = (_e108 + 1);
}
loop_init_10 = false;
int _e35 = i_10;
if ((_e35 < 8)) {
} else {
break;
}
{
int _e38 = i_10;
float n_16 = float(_e38);
float _e42 = _group_0_binding_0_fs.time;
float _e50 = hash(vec2(n_16, 3.0));
float t_8 = fract((((_e42 * 0.022) + (n_16 * 0.125)) + (0.03 * _e50)));
float _e57 = hash(vec2(n_16, 151.0));
float side_2 = (((_e57 - 0.5) * 0.16) * t_8);
float _e70 = _group_0_binding_0_fs.time;
vec2 at_15 = (mix(nest, to, t_8) + (vec2(-(dir_3.y), dir_3.x) * (side_2 + (0.006 * sin(((_e70 * 1.3) + n_16))))));
vec3 _e80 = c_22;
float _e83 = _group_0_binding_0_fs.time;
vec3 _e106 = turtle(_e80, p_27, at_15, (way_6 + (0.25 * sin(((_e83 * 0.9) + n_16)))), 0.0145, (n_16 * 2.0), Lit((l_17.sun + vec3(0.1)), (l_17.amb * 1.5), l_17.cast_, l_17.night, l_17.glow, l_17.f));
c_22 = _e106;
}
}
vec3 _e110 = c_22;
return _e110;
}
vec3 campfire(vec3 c0_15, vec3 base, vec2 p_28, vec2 at_8, Lit l_18) {
vec3 c_23 = vec3(0.0);
int i_11 = 0;
bool local_18 = false;
float _e12 = _group_0_binding_0_fs.sky.z;
float burn = (lisse(0.45, 0.8, l_18.night) * (1.0 - (0.9 * _e12)));
vec2 e_13 = (p_28 - at_8);
float r_10 = length(e_13);
if ((r_10 > 0.6)) {
return c0_15;
}
float _e24 = _group_0_binding_0_fs.bass;
float _e31 = _group_0_binding_0_fs.time;
float v_2 = ((0.55 + (0.8 * _e24)) + (0.1 * sin((_e31 * 9.0))));
c_23 = (c0_15 + ((((base * vec3(1.0, 0.45, 0.15)) * burn) * v_2) * (0.95 * exp((-(r_10) * 8.0)))));
bool loop_init_11 = true;
while(true) {
if (!loop_init_11) {
int _e90 = i_11;
i_11 = (_e90 + 1);
}
loop_init_11 = false;
int _e56 = i_11;
if ((_e56 < 3)) {
} else {
break;
}
{
int _e59 = i_11;
mat2x2 _e65 = rot(((float(_e59) * 1.05) + 0.3));
vec2 q_22 = (_e65 * e_13);
vec3 _e67 = c_23;
vec3 _e72 = full(l_18);
float _e85 = box(q_22, vec2(0.028, 0.0052), 0.004);
float _e87 = ink(_e85, l_18.f);
c_23 = mix(_e67, ((vec3(0.28, 0.16, 0.09) * _e72) + ((vec3(0.5, 0.15, 0.02) * burn) * v_2)), _e87);
}
}
float a_16 = atan(e_13.y, e_13.x);
float st_1 = (abs((r_10 - 0.036)) - (0.0065 * (0.7 + (0.5 * step(0.3, fract(((a_16 / TAU) * 9.0)))))));
vec3 _e112 = c_23;
vec3 _e117 = full(l_18);
float _e135 = ink(st_1, l_18.f);
c_23 = mix(_e112, ((vec3(0.45, 0.43, 0.42) * (_e117 + ((vec3(0.6, 0.25, 0.08) * burn) * v_2))) * step(0.12, fract(((a_16 / TAU) * 9.0)))), _e135);
if ((burn > 0.0)) {
local_18 = (r_10 < 0.05);
} else {
local_18 = false;
}
bool _e144 = local_18;
if (_e144) {
float _e149 = _group_0_binding_0_fs.time;
float _e155 = fbm(((e_13 * 60.0) + vec2(0.0, (_e149 * 2.5))));
float k_16 = lisse(0.034, 0.0, (r_10 + ((_e155 - 0.5) * 0.045)));
vec3 _e164 = c_23;
c_23 = mix(_e164, mix(vec3(1.5, 0.35, 0.04), vec3(2.4, 1.7, 0.7), k_16), ((k_16 * burn) * v_2));
}
vec3 _e177 = c_23;
return _e177;
}
vec3 beach(vec2 p_29, Lit l_19) {
vec3 g = vec3(0.0);
vec3 c_24 = vec3(0.0);
int i_12 = 0;
float s_7 = (((p_29.y + 0.03) + (0.075 * sin(((p_29.x * 1.7) + 0.6)))) + (0.02 * sin((p_29.x * 4.3))));
bool shore = (s_7 < 0.26);
if (shore) {
vec3 _e26 = sand(p_29);
g = _e26;
vec3 _e27 = g;
vec3 _e34 = steps(_e27, p_29, vec2(-0.62, -0.46), vec2(-0.3, -0.1));
g = _e34;
vec3 _e35 = g;
vec3 _e42 = steps(_e35, p_29, vec2(0.1, -0.42), vec2(0.33, -0.13));
g = _e42;
vec3 _e43 = g;
vec3 _e50 = steps(_e43, p_29, vec2(0.86, -0.36), vec2(0.4, -0.17));
g = _e50;
}
vec3 _e51 = g;
Sea _e53 = sea(_e51, p_29, s_7, p_29.x, l_19);
c_24 = _e53.c;
float _e56 = day();
float _e63 = _group_0_binding_0_fs.sky.z;
float there_1 = (lisse(0.35, 0.65, _e56) * lisse(0.35, 0.1, _e63));
if ((_e53.deep > 0.02)) {
bool loop_init_12 = true;
while(true) {
if (!loop_init_12) {
int _e155 = i_12;
i_12 = (_e155 + 1);
}
loop_init_12 = false;
int _e73 = i_12;
if ((_e73 < 9)) {
} else {
break;
}
{
int _e76 = i_12;
float n_17 = float(_e76);
float _e80 = _group_0_binding_0_fs.time;
float t_9 = (_e80 * 0.06);
float k_17 = floor(t_9);
vec2 _e86 = hash2_(vec2(k_17, 161.0));
float way_7 = ((_e86.x - 0.5) * 0.5);
float _e97 = ratio();
vec2 mid_2 = vec2(((((fract(t_9) * 2.8) - 1.4) * _e97) * 0.5), (0.2 + (0.1 * _e86.y)));
if ((length((p_29 - mid_2)) > 0.16)) {
break;
}
float _e131 = _group_0_binding_0_fs.time;
float _e138 = _group_0_binding_0_fs.time;
vec2 at_16 = ((mid_2 + (((0.052 * vec2(sin((n_17 * 2.4)), (0.6 * cos((n_17 * 2.4))))) * sqrt((n_17 + 0.5))) * 0.7)) + (0.01 * vec2(sin(((_e131 * 1.7) + n_17)), cos(((_e138 * 1.3) + (n_17 * 2.0))))));
vec3 _e149 = c_24;
vec3 _e153 = swimmer(_e149, p_29, at_16, way_7, 0.02, 0, n_17, 0.35, l_19);
c_24 = _e153;
}
}
float _e159 = _group_0_binding_0_fs.time;
float rt = (_e159 * 0.031);
vec3 _e162 = c_24;
float _e168 = ratio();
float _e174 = _group_0_binding_0_fs.time;
float _e185 = _group_0_binding_0_fs.time;
vec3 _e197 = swimmer(_e162, p_29, vec2((((1.2 - (fract(rt) * 2.4)) * _e168) * 0.5), (0.33 + (0.05 * sin((_e174 * 0.3))))), (3.14159 + (0.15 * sin((_e185 * 0.3)))), 0.062, 2, 1.0, 0.45, l_19);
c_24 = _e197;
vec3 _e198 = c_24;
vec3 _e204 = leap(_e198, p_29, vec2(0.0, 0.41), 0.06, 0.0, l_19);
c_24 = _e204;
vec3 _e205 = c_24;
vec3 _e214 = boat(_e205, p_29, vec2(1.0, 0.46), vec2(-1.0, 0.3), 47.0, 1.0, l_19);
c_24 = _e214;
if ((l_19.night > 0.3)) {
vec3 _e218 = c_24;
vec3 _e219 = jelly(_e218, p_29, l_19);
c_24 = _e219;
}
vec3 _e220 = c_24;
vec3 _e221 = birds(_e220, p_29, l_19);
vec3 _e222 = overcast(_e221, p_29, l_19);
return _e222;
}
vec3 _e223 = c_24;
vec3 _e229 = towel(_e223, p_29, vec2(-0.52, -0.285), 0.35, 1.0, there_1, l_19);
c_24 = _e229;
vec3 _e230 = c_24;
vec3 _e236 = towel(_e230, p_29, vec2(-0.3, -0.345), -0.2, 2.0, there_1, l_19);
c_24 = _e236;
vec3 _e237 = c_24;
vec3 _e243 = towel(_e237, p_29, vec2(0.56, -0.3), -0.45, 4.0, there_1, l_19);
c_24 = _e243;
vec3 _e244 = c_24;
vec3 _e250 = towel(_e244, p_29, vec2(0.215, -0.365), 0.15, 5.0, there_1, l_19);
c_24 = _e250;
{
vec2 e_14 = (p_29 - vec2(-0.045, -0.225));
if ((length(e_14) < 0.12)) {
mat2x2 _e259 = rot(0.3);
vec2 q_23 = abs((_e259 * e_14));
float wall = (abs((max(q_23.x, q_23.y) - 0.042)) - 0.006);
float tw = (length((q_23 - vec2(0.042))) - 0.015);
float mid_3 = (length(e_14) - 0.017);
float d_9 = min(min(wall, tw), mid_3);
vec3 _e281 = c_24;
vec3 _e294 = shaded(_e281, (0.8 * lisse(0.012, -0.004, ((d_9 - 0.004) + (dot(e_14, l_19.cast_) * 0.05)))), l_19);
c_24 = _e294;
vec3 _e295 = c_24;
vec3 _e300 = full(l_19);
float _e316 = ink(d_9, l_19.f);
c_24 = mix(_e295, ((vec3(0.88, 0.72, 0.48) * _e300) * (0.85 + (0.25 * step(0.4, fract((atan(e_14.y, e_14.x) * 7.0)))))), _e316);
vec3 _e318 = c_24;
c_24 = (_e318 * (1.0 - (0.25 * lisse(0.01, 0.0, abs((length(e_14) - 0.082))))));
vec2 fl = (e_14 - vec2(0.0, 0.0));
vec3 _e335 = c_24;
vec4 _e338 = _group_0_binding_0_fs.accent;
vec3 _e340 = full(l_19);
float _e350 = _group_0_binding_0_fs.time;
float _e369 = ink(max((abs((fl.y - (0.006 * sin(((fl.x * 160.0) - (_e350 * 9.0)))))) - 0.009), (abs((fl.x - 0.018)) - 0.018)), l_19.f);
c_24 = mix(_e335, ((_e338.xyz * _e340) * 1.2), _e369);
}
}
vec3 _e371 = c_24;
vec3 _e372 = g;
vec3 _e376 = campfire(_e371, _e372, p_29, vec2(0.39, -0.26), l_19);
c_24 = _e376;
vec3 _e377 = c_24;
vec3 _e382 = parasol_shadow(_e377, p_29, vec2(-0.42, -0.225), 0.088, l_19);
c_24 = _e382;
vec3 _e383 = c_24;
vec3 _e388 = parasol_shadow(_e383, p_29, vec2(0.7, -0.345), 0.092, l_19);
c_24 = _e388;
vec3 _e389 = c_24;
vec3 _e394 = parasol_shadow(_e389, p_29, vec2(0.1, -0.3), 0.082, l_19);
c_24 = _e394;
vec3 _e395 = c_24;
vec3 _e400 = parasol_shadow(_e395, p_29, vec2(-0.76, -0.3), 0.084, l_19);
c_24 = _e400;
float _e404 = _group_0_binding_0_fs.subject.w;
float a_17 = (_e404 * 0.5);
float _e411 = _group_0_binding_0_fs.shape.w;
float hop_1 = (fract(a_17) + ((0.5 * min((_e411 * 1.8), 1.0)) * 0.99));
vec2 _e424 = hash2_(vec2(floor(a_17), 171.0));
vec2 _e430 = hash2_(vec2((floor(a_17) + 1.0), 171.0));
float bt = clamp(hop_1, 0.0, 1.0);
vec2 bp = ((mix(_e424, _e430, bt) * vec2(0.24, 0.1)) + vec2(0.42, -0.44));
float bh = sin((3.14159 * bt));
if ((there_1 > 0.05)) {
vec2 be = ((p_29 - bp) - vec2(0.0, (bh * 0.045)));
vec3 _e454 = c_24;
vec3 _e472 = shaded(_e454, ((0.8 * there_1) * lisse(0.006, -0.006, (length(((p_29 - bp) - (l_19.cast_ * (0.01 + (bh * 0.05))))) - 0.016))), l_19);
c_24 = _e472;
float br = (0.0175 * (1.0 + (0.25 * bh)));
float _e481 = _group_0_binding_0_fs.time;
mat2x2 _e484 = rot((_e481 * 3.0));
vec2 q_24 = ((_e484 * be) / vec2(br));
int k_18 = (int(floor(((atan(q_24.y, q_24.x) / TAU) * 6.0))) + 6);
vec3 _e499 = c_24;
vec3 _e522 = full(l_19);
float _e533 = ink((length(be) - br), l_19.f);
c_24 = mix(_e499, (((((k_18 % 3) == 2) ? vec3(0.25, 0.6, 0.9) : (((k_18 % 3) == 1) ? vec3(0.98, 0.85, 0.25) : vec3(0.95, 0.3, 0.25))) * _e522) * (1.05 - (0.35 * length(q_24)))), (_e533 * there_1));
}
vec3 _e536 = c_24;
vec3 _e543 = hatch(_e536, p_29, vec2(-0.18, -0.42), vec2(-0.12, 0.01), l_19);
c_24 = _e543;
vec3 _e544 = c_24;
vec3 _e553 = crab(_e544, p_29, vec2(-0.8, -0.15), vec2(-0.2, -0.095), 0.03, 1.0, l_19);
c_24 = _e553;
vec3 _e554 = c_24;
vec3 _e563 = crab(_e554, p_29, vec2(0.05, -0.13), vec2(0.7, -0.11), 0.034, 2.0, l_19);
c_24 = _e563;
vec3 _e564 = c_24;
vec3 _e573 = crab(_e564, p_29, vec2(0.45, -0.42), vec2(0.86, -0.2), 0.026, 3.0, l_19);
c_24 = _e573;
vec3 _e574 = c_24;
vec3 _e580 = parasol(_e574, p_29, vec2(-0.42, -0.225), 0.088, 1.0, l_19);
c_24 = _e580;
vec3 _e581 = c_24;
vec3 _e587 = parasol(_e581, p_29, vec2(0.7, -0.345), 0.092, 2.0, l_19);
c_24 = _e587;
vec3 _e588 = c_24;
vec3 _e594 = parasol(_e588, p_29, vec2(0.1, -0.3), 0.082, 3.0, l_19);
c_24 = _e594;
vec3 _e595 = c_24;
vec3 _e601 = parasol(_e595, p_29, vec2(-0.76, -0.3), 0.084, 5.0, l_19);
c_24 = _e601;
float _e602 = ratio();
float e_15 = (_e602 * 0.5);
vec2 p1_ = vec2((-(e_15) + 0.03), -0.5);
vec2 p2_ = vec2((e_15 - 0.02), -0.47);
vec2 p3_ = vec2((-(e_15) + 0.3), -0.54);
if ((p_29.y < -0.1)) {
vec3 _e622 = c_24;
vec3 _e626 = palm(_e622, p_29, p1_, 0.23, 1.0, l_19, true);
c_24 = _e626;
vec3 _e627 = c_24;
vec3 _e631 = palm(_e627, p_29, p2_, 0.25, 2.0, l_19, true);
c_24 = _e631;
vec3 _e632 = c_24;
vec3 _e636 = palm(_e632, p_29, p3_, 0.17, 3.0, l_19, true);
c_24 = _e636;
vec3 _e637 = c_24;
vec3 _e641 = palm(_e637, p_29, p3_, 0.17, 3.0, l_19, false);
c_24 = _e641;
vec3 _e642 = c_24;
vec3 _e646 = palm(_e642, p_29, p1_, 0.23, 1.0, l_19, false);
c_24 = _e646;
vec3 _e647 = c_24;
vec3 _e651 = palm(_e647, p_29, p2_, 0.25, 2.0, l_19, false);
c_24 = _e651;
}
vec3 _e652 = c_24;
vec3 _e653 = birds(_e652, p_29, l_19);
vec3 _e654 = overcast(_e653, p_29, l_19);
return _e654;
}
vec3 island(vec2 p_30, Lit l_20) {
vec3 g_1 = vec3(0.0);
Sea w_1 = Sea(vec3(0.0), 0.0, 0.0);
vec3 c_25 = vec3(0.0);
bool local_19 = false;
int i_13 = 0;
bool local_20 = false;
int i_14 = 0;
int k_3 = 0;
vec2 near = vec2(0.0);
vec2 dv = vec2(0.0);
int i_15 = 0;
int i_16 = 0;
vec2 e_16 = ((p_30 - vec2(-0.1, 0.0)) * vec2(0.7, 1.0));
float a_18 = atan(e_16.y, e_16.x);
float lobe = (((0.035 * sin(((a_18 * 3.0) + 0.8))) + (0.022 * sin(((a_18 * 5.0) + 2.0)))) + (0.01 * sin((a_18 * 9.0))));
float s_8 = ((length(e_16) - 0.335) - lobe);
if ((s_8 < 0.26)) {
vec3 _e43 = sand(p_30);
g_1 = _e43;
}
float ring_x = ((0.9 * cos(a_18)) + (0.35 * sin((a_18 * 2.0))));
vec3 _e53 = g_1;
Sea _e60 = sea(_e53, p_30, (s_8 * ((s_8 > 0.0) ? 0.72 : 1.0)), ring_x, l_20);
w_1 = _e60;
vec3 _e63 = w_1.c;
c_25 = _e63;
float _e71 = noise(vec2((a_18 * 5.0), 2.0));
float reef = abs(((s_8 - 0.19) - (0.02 * _e71)));
float _e78 = _group_0_binding_0_fs.bass;
if ((reef < (0.05 + (0.02 * _e78)))) {
local_19 = (abs((a_18 + 0.15)) > 0.35);
} else {
local_19 = false;
}
bool _e92 = local_19;
if (_e92) {
float _e98 = fbm(((p_30 * 15.0) + vec2(50.0)));
float k_19 = ((lisse(0.046, 0.0, reef) * lisse(0.36, 0.58, _e98)) * lisse(0.35, 0.6, abs((a_18 + 0.15))));
vec3 _e113 = c_25;
float _e124 = noise((p_30 * 34.0));
vec3 _e132 = full(l_20);
c_25 = mix(_e113, (mix(mix(vec3(0.72, 0.36, 0.34), vec3(0.8, 0.62, 0.34), _e124), vec3(0.1, 0.42, 0.46), 0.55) * _e132), (k_19 * 0.75));
float _e141 = _group_0_binding_0_fs.time;
float _e146 = lace(((p_30 * 22.0) + vec2((_e141 * 0.06))));
vec3 _e147 = c_25;
vec3 _e152 = full(l_20);
float _e156 = _group_0_binding_0_fs.bass;
float _e165 = _group_0_binding_0_fs.bass;
c_25 = mix(_e147, (vec3(0.95, 0.99, 1.0) * _e152), (((lisse((0.05 + (0.02 * _e156)), 0.0, reef) * lisse((0.66 - (0.12 * _e165)), 0.88, _e146)) * lisse(0.35, 0.6, abs((a_18 + 0.15)))) * 0.9));
vec3 _e183 = c_25;
float _e203 = _group_0_binding_0_fs.level1_.z;
c_25 = (_e183 + (((((vec3(0.06, 0.5, 1.0) * l_20.glow) * l_20.night) * lisse(0.05, 0.0, reef)) * lisse(0.62, 0.88, _e146)) * (0.3 + _e203)));
}
if ((s_8 > 0.02)) {
if ((abs((length(e_16) - 0.43)) < 0.04)) {
bool loop_init_13 = true;
while(true) {
if (!loop_init_13) {
int _e269 = i_13;
i_13 = (_e269 + 1);
}
loop_init_13 = false;
int _e218 = i_13;
if ((_e218 < 8)) {
} else {
break;
}
{
int _e221 = i_13;
float n_18 = float(_e221);
float _e225 = _group_0_binding_0_fs.time;
float t_10 = (((-(_e225) * 0.1) - (0.055 * n_18)) - 0.4);
float _e238 = _group_0_binding_0_fs.time;
float r_11 = (0.43 + (0.012 * sin(((n_18 * 2.4) + _e238))));
vec2 at_17 = (vec2(-0.1, 0.0) + (vec2((cos(t_10) / 0.7), sin(t_10)) * r_11));
vec3 _e255 = c_25;
vec3 _e267 = swimmer(_e255, p_30, at_17, atan(-(cos(t_10)), (sin(t_10) / 0.7)), 0.017, 0, (n_18 + 4.0), 0.3, l_20);
c_25 = _e267;
}
}
}
float _e273 = _group_0_binding_0_fs.time;
float tt = (_e273 * 0.045);
vec3 _e276 = c_25;
vec3 _e307 = turtle(_e276, p_30, (vec2(-0.1, 0.0) + (vec2((cos(tt) / 0.7), sin(tt)) * 0.44)), atan(cos(tt), (-(sin(tt)) / 0.7)), 0.04, 1.0, Lit((l_20.sun * 0.65), (l_20.amb * 0.8), l_20.cast_, l_20.night, l_20.glow, l_20.f));
c_25 = _e307;
vec3 _e308 = c_25;
vec3 _e314 = leap(_e308, p_30, vec2(0.0, 0.445), 3.1, 2.0, l_20);
c_25 = _e314;
vec3 _e315 = c_25;
vec3 _e324 = boat(_e315, p_30, vec2(-1.0, -0.47), vec2(1.0, -0.42), 53.0, 2.0, l_20);
c_25 = _e324;
if ((l_20.night > 0.3)) {
vec3 _e328 = c_25;
vec3 _e334 = jelly(_e328, vec2(p_30.x, (p_30.y + 0.02)), l_20);
c_25 = _e334;
}
}
if ((p_30.x > 0.2)) {
vec2 q_25 = (p_30 - vec2(0.315, -0.045));
float _e350 = box((q_25 - vec2(0.15, 0.0)), vec2(0.2, 0.0125), 0.002);
float _e359 = box((q_25 - vec2(0.33, 0.0)), vec2(0.0125, 0.125), 0.002);
float _e368 = box((q_25 - vec2(0.18, 0.05)), vec2(0.01, 0.05), 0.002);
float deck = min(_e350, min(_e359, _e368));
vec3 _e371 = c_25;
float _e384 = box(((q_25 - vec2(0.15, 0.0)) - (l_20.cast_ * 0.014)), vec2(0.2, 0.0125), 0.002);
vec3 _e390 = shaded(_e371, (0.8 * lisse(0.008, -0.006, _e384)), l_20);
c_25 = _e390;
if (!((abs((q_25.x - 0.33)) < 0.0126))) {
local_20 = (abs((q_25.x - 0.18)) < 0.0105);
} else {
local_20 = true;
}
bool _e409 = local_20;
float pl = (_e409 ? q_25.y : q_25.x);
vec3 _e411 = c_25;
vec3 _e426 = full(l_20);
float _e429 = ink(deck, l_20.f);
c_25 = mix(_e411, ((vec3(0.62, 0.46, 0.3) * (0.72 + (0.28 * step(0.22, fract((pl * 130.0)))))) * _e426), _e429);
bool loop_init_14 = true;
while(true) {
if (!loop_init_14) {
int _e594 = i_14;
i_14 = (_e594 + 1);
}
loop_init_14 = false;
int _e433 = i_14;
if ((_e433 < 4)) {
} else {
break;
}
{
int _e436 = i_14;
float n_19 = float(_e436);
int _e438 = i_14;
int _e450 = i_14;
int _e460 = i_14;
vec2 at_18 = ((_e460 == 3) ? vec2(0.18, 0.118) : vec2((0.33 + (0.045 * (((_e438 % 2) == 0) ? 1.0 : -1.0))), ((_e450 > 1) ? 0.1 : -0.1)));
mat2x2 _e466 = rot((0.1 * n_19));
vec2 e2_ = (_e466 * (q_25 - at_18));
if ((length(e2_) > 0.3)) {
continue;
}
float _e478 = band(fract(((n_19 * 0.21) + 0.1)));
vec3 _e479 = c_25;
c_25 = (_e479 + ((((vec3(1.0, 0.62, 0.3) * lisse(0.45, 0.8, l_20.night)) * (0.15 + (0.75 * _e478))) * exp((-(length(e2_)) * 15.0))) * 0.55));
vec3 _e503 = c_25;
float _e510 = box((e2_ - (l_20.cast_ * 0.032)), vec2(0.04), 0.006);
vec3 _e516 = shaded(_e503, (0.85 * lisse(0.01, -0.008, _e510)), l_20);
c_25 = _e516;
float m_3 = max(abs(e2_.x), abs(e2_.y));
float face_1 = ((abs(e2_.x) > abs(e2_.y)) ? (e2_.x / max(m_3, 0.001)) : (e2_.y / max(m_3, 0.001)));
float lit_1 = ((abs(e2_.x) > abs(e2_.y)) ? (0.95 + (0.2 * face_1)) : (1.0 + (0.16 * face_1)));
vec3 _e550 = c_25;
float _e569 = noise(vec2((m_3 * 420.0), (((abs(e2_.x) > abs(e2_.y)) ? e2_.y : e2_.x) * 90.0)));
vec3 _e575 = full(l_20);
float _e589 = box(e2_, vec2(0.04), 0.004);
float _e591 = ink(_e589, l_20.f);
c_25 = mix(_e550, (((vec3(0.74, 0.58, 0.34) * lit_1) * (0.78 + (0.3 * _e569))) * (_e575 + (((vec3(0.5, 0.28, 0.12) * l_20.night) * _e478) * 0.5))), _e591);
}
}
}
if ((s_8 > 0.02)) {
vec3 _e598 = c_25;
vec3 _e599 = birds(_e598, p_30, l_20);
vec3 _e600 = overcast(_e599, p_30, l_20);
return _e600;
}
float _e605 = noise((p_30 * 9.0));
float wood = ((s_8 + 0.15) + (0.03 * (_e605 - 0.5)));
vec3 _e611 = c_25;
vec3 _e626 = shaded(_e611, (0.85 * lisse(0.02, -0.01, (wood + (dot(l_20.cast_, normalize((e_16 + vec2(0.0001)))) * -0.03)))), l_20);
c_25 = _e626;
if ((wood < 0.03)) {
bool loop_init_15 = true;
while(true) {
if (!loop_init_15) {
int _e810 = k_3;
k_3 = (_e810 + 1);
}
loop_init_15 = false;
int _e631 = k_3;
if ((_e631 < 2)) {
} else {
break;
}
{
int _e634 = k_3;
int _e641 = k_3;
vec2 q_26 = ((p_30 * (15.0 + (5.0 * float(_e634)))) + vec2((float(_e641) * 7.0)));
vec2 id_3 = floor(q_26);
near = vec2(9.0, 0.0);
dv = vec2(0.0);
i_15 = 0;
bool loop_init_16 = true;
while(true) {
if (!loop_init_16) {
int _e710 = i_15;
i_15 = (_e710 + 1);
}
loop_init_16 = false;
int _e657 = i_15;
if ((_e657 < 4)) {
} else {
break;
}
{
int _e660 = i_15;
int _e664 = i_15;
vec2 o_2 = ((vec2(float((_e660 % 2)), float((_e664 / 2))) + floor((fract(q_26) + vec2(0.5)))) - vec2(1.0));
int _e679 = k_3;
vec2 _e685 = hash2_(((id_3 + o_2) + vec2((90.0 * float(_e679)))));
vec2 v_3 = (q_26 - (((id_3 + o_2) + vec2(0.5)) + ((_e685 - vec2(0.5)) * 0.7)));
float r_12 = ((length(v_3) - 0.44) - (0.26 * _e685.x));
float _e705 = near.x;
if ((r_12 < _e705)) {
near = vec2(r_12, _e685.y);
dv = v_3;
}
}
}
float _e715 = near.y;
float _e720 = noise(((p_30 * 95.0) + vec2((_e715 * 30.0))));
float _e722 = near.x;
float d_10 = (_e722 + (0.22 * (_e720 - 0.5)));
vec2 _e728 = dv;
float lit_2 = ((0.62 - (0.4 * dot(_e728, normalize(l_20.cast_)))) + (0.35 * (_e720 - 0.5)));
float _e743 = _group_0_binding_0_fs.bass;
float _e748 = _group_0_binding_0_fs.time;
float _e752 = near.y;
float sway = (1.0 + ((0.1 * _e743) * sin(((_e748 * 1.7) + (_e752 * 9.0)))));
float _e769 = near.y;
vec3 g2_ = ((mix(vec3(0.08, 0.24, 0.07), vec3(0.34, 0.47, 0.12), _e769) * clamp(lit_2, 0.18, 1.2)) * sway);
int _e776 = k_3;
if ((_e776 == 0)) {
vec3 _e779 = c_25;
vec3 _e784 = full(l_20);
c_25 = mix(_e779, (vec3(0.04, 0.1, 0.04) * _e784), lisse(0.012, -0.012, (wood + 0.015)));
}
vec3 _e792 = c_25;
vec3 _e793 = full(l_20);
float _e798 = ink(d_10, 0.05);
float _e800 = near.y;
c_25 = mix(_e792, ((g2_ * _e793) * 1.15), (_e798 * lisse(0.012, 0.0, (wood + (0.02 * _e800)))));
}
}
}
vec3 _e812 = c_25;
vec3 _e813 = g_1;
vec3 _e817 = campfire(_e812, _e813, p_30, vec2(0.17, -0.165), l_20);
c_25 = _e817;
vec3 _e818 = c_25;
vec3 _e823 = parasol_shadow(_e818, p_30, vec2(-0.2, -0.245), 0.045, l_20);
c_25 = _e823;
vec3 _e824 = c_25;
vec3 _e829 = parasol_shadow(_e824, p_30, vec2(0.0, -0.25), 0.045, l_20);
c_25 = _e829;
vec3 _e830 = c_25;
vec3 _e839 = crab(_e830, p_30, vec2(-0.34, -0.25), vec2(0.12, -0.275), 0.02, 1.0, l_20);
c_25 = _e839;
vec3 _e840 = c_25;
vec3 _e849 = crab(_e840, p_30, vec2(-0.44, 0.16), vec2(-0.15, 0.27), 0.02, 4.0, l_20);
c_25 = _e849;
vec3 _e850 = c_25;
vec3 _e856 = parasol(_e850, p_30, vec2(-0.2, -0.245), 0.045, 1.0, l_20);
c_25 = _e856;
vec3 _e857 = c_25;
vec3 _e863 = parasol(_e857, p_30, vec2(0.0, -0.25), 0.045, 2.0, l_20);
c_25 = _e863;
bool loop_init_17 = true;
while(true) {
if (!loop_init_17) {
int _e913 = i_16;
i_16 = (_e913 + 1);
}
loop_init_17 = false;
int _e866 = i_16;
if ((_e866 < 8)) {
} else {
break;
}
{
int _e869 = i_16;
float n_20 = float(_e869);
float t_11 = ((n_20 * 0.785) + (0.4 * sin((n_20 * 3.0))));
float r_13 = (0.205 + (0.02 * sin((n_20 * 5.0))));
vec2 at_19 = (vec2(-0.1, 0.0) + (vec2((cos(t_11) / 0.7), sin(t_11)) * r_13));
if ((length((p_30 - at_19)) > 0.16)) {
continue;
}
float z_1 = (0.08 + (0.018 * sin((n_20 * 2.0))));
vec3 _e907 = c_25;
vec3 _e909 = palm(_e907, p_30, at_19, z_1, n_20, l_20, true);
vec3 _e911 = palm(_e909, p_30, at_19, z_1, n_20, l_20, false);
c_25 = _e911;
}
}
vec3 _e915 = c_25;
vec3 _e916 = birds(_e915, p_30, l_20);
vec3 _e917 = overcast(_e916, p_30, l_20);
return _e917;
}
vec3 cove(vec2 p_31, Lit l_21) {
vec3 g_2 = vec3(0.0);
vec3 c_26 = vec3(0.0);
int i_17 = 0;
int i_18 = 0;
int i_19 = 0;
int i_20 = 0;
vec2 q_27 = ((p_31 - vec2(0.0, 0.66)) * vec2(0.6, 1.0));
float s_9 = ((0.845 - length(q_27)) + (0.018 * sin((p_31.x * 6.0))));
if ((s_9 < 0.26)) {
vec3 _e28 = sand((p_31 + vec2(5.0)));
g_2 = _e28;
vec3 _e29 = g_2;
vec3 _e36 = steps(_e29, p_31, vec2(-0.3, -0.45), vec2(-0.12, -0.22));
g_2 = _e36;
vec3 _e37 = g_2;
vec3 _e44 = steps(_e37, p_31, vec2(0.34, -0.47), vec2(0.2, -0.24));
g_2 = _e44;
}
vec3 _e45 = g_2;
Sea _e47 = sea(_e45, p_31, s_9, p_31.x, l_21);
c_26 = _e47.c;
float _e50 = ratio();
float wide_2 = (_e50 * 0.5);
if ((_e47.deep > 0.0)) {
vec3 _e56 = c_26;
vec3 _e57 = jelly(_e56, p_31, l_21);
c_26 = _e57;
bool loop_init_18 = true;
while(true) {
if (!loop_init_18) {
int _e140 = i_17;
i_17 = (_e140 + 1);
}
loop_init_18 = false;
int _e60 = i_17;
if ((_e60 < 7)) {
} else {
break;
}
{
int _e63 = i_17;
float n_21 = float(_e63);
float _e67 = _group_0_binding_0_fs.time;
float t_12 = (_e67 * 0.045);
vec2 mid_4 = vec2(((1.3 - (fract(t_12) * 2.6)) * wide_2), 0.12);
if ((length((p_31 - mid_4)) > 0.18)) {
break;
}
vec2 at_20 = (mid_4 + (((0.045 * vec2(sin((n_21 * 2.4)), (0.6 * cos((n_21 * 2.4))))) * sqrt((n_21 + 0.5))) * 0.7));
vec2 e_17 = (p_31 - at_20);
if ((dot(e_17, e_17) < 0.0036)) {
float r_14 = length((e_17 * vec2(0.6, 1.4)));
vec3 _e109 = c_26;
float _e126 = _group_0_binding_0_fs.level1_.y;
c_26 = (_e109 + ((((vec3(0.08, 0.55, 1.0) * l_21.glow) * l_21.night) * exp((-(r_14) * 95.0))) * (0.35 + (0.9 * _e126))));
vec3 _e133 = c_26;
vec3 _e138 = swimmer(_e133, p_31, at_20, 3.14159, 0.018, 0, n_21, 0.5, l_21);
c_26 = _e138;
}
}
}
vec3 _e142 = c_26;
vec3 _e148 = leap(_e142, p_31, vec2(0.0, 0.3), 3.02, 1.0, l_21);
c_26 = _e148;
vec3 _e149 = c_26;
vec3 _e158 = boat(_e149, p_31, vec2(-1.0, 0.42), vec2(1.0, 0.36), 59.0, 3.0, l_21);
c_26 = _e158;
}
vec3 _e159 = c_26;
vec3 _e167 = rock(_e159, p_31, vec2((-(wide_2) + 0.03), 0.02), 0.15, 1.0, l_21);
c_26 = _e167;
vec3 _e168 = c_26;
vec3 _e176 = rock(_e168, p_31, vec2((-(wide_2) + 0.19), 0.12), 0.06, 2.0, l_21);
c_26 = _e176;
vec3 _e177 = c_26;
vec3 _e184 = rock(_e177, p_31, vec2((wide_2 - 0.02), 0.05), 0.165, 3.0, l_21);
c_26 = _e184;
vec3 _e185 = c_26;
vec3 _e192 = rock(_e185, p_31, vec2((wide_2 - 0.21), 0.15), 0.055, 4.0, l_21);
c_26 = _e192;
vec3 _e193 = c_26;
vec3 _e200 = rock(_e193, p_31, vec2((wide_2 - 0.27), -0.06), 0.04, 5.0, l_21);
c_26 = _e200;
vec3 _e201 = c_26;
vec3 _e209 = rock(_e201, p_31, vec2((-(wide_2) + 0.27), -0.02), 0.034, 6.0, l_21);
c_26 = _e209;
vec2 lh = vec2((wide_2 - 0.055), 0.075);
vec2 e_18 = (p_31 - lh);
float r_15 = length(e_18);
vec3 _e216 = c_26;
float _e221 = seg(p_31, lh, (lh + (l_21.cast_ * 0.1)));
vec3 _e229 = shaded(_e216, (0.8 * lisse(0.008, -0.008, (_e221 - 0.026))), l_21);
c_26 = _e229;
vec3 _e230 = c_26;
vec3 _e243 = full(l_21);
float _e248 = ink((r_15 - 0.036), l_21.f);
c_26 = mix(_e230, (mix(vec3(0.92), vec3(0.8, 0.18, 0.15), step(0.5, fract((r_15 * 62.0)))) * _e243), _e248);
vec3 _e250 = c_26;
vec3 _e253 = full(l_21);
float _e261 = ink((abs((r_15 - 0.024)) - 0.002), l_21.f);
c_26 = mix(_e250, (vec3(0.25) * _e253), _e261);
float _e265 = _group_0_binding_0_fs.time;
float _e271 = _group_0_binding_0_fs.subject.w;
float turn = ((_e265 * 0.55) + ((0.25 * _e271) * 0.2));
bool loop_init_19 = true;
while(true) {
if (!loop_init_19) {
int _e337 = i_18;
i_18 = (_e337 + 1);
}
loop_init_19 = false;
int _e279 = i_18;
if ((_e279 < 2)) {
} else {
break;
}
{
int _e283 = i_18;
mat2x2 _e288 = rot((-(turn) - (3.14159 * float(_e283))));
vec2 b_7 = (_e288 * e_18);
if ((b_7.x > 0.0)) {
float k_20 = (exp(-(pow((b_7.y / (0.012 + (0.1 * b_7.x))), 2.0))) * exp((-(b_7.x) * 1.1)));
vec3 _e310 = c_26;
vec3 _e311 = c_26;
float _e329 = _group_0_binding_0_fs.beat;
c_26 = (_e310 + ((((((_e311 * 2.2) + vec3(0.1, 0.09, 0.07)) * vec3(1.0, 0.92, 0.72)) * k_20) * l_21.night) * (0.7 + (0.5 * _e329))));
}
}
}
vec3 _e339 = c_26;
vec3 _e342 = full(l_21);
float _e353 = ink((r_15 - 0.012), l_21.f);
c_26 = mix(_e339, mix((vec3(0.6) * _e342), vec3(1.8, 1.6, 1.1), l_21.night), _e353);
vec3 _e355 = c_26;
c_26 = (_e355 + (((vec3(1.0, 0.85, 0.55) * l_21.night) * exp((-(r_15) * 30.0))) * 0.7));
if ((_e47.deep < 0.05)) {
vec3 _e373 = c_26;
vec3 _e374 = g_2;
vec3 _e378 = campfire(_e373, _e374, p_31, vec2(0.0, -0.355), l_21);
c_26 = _e378;
bool loop_init_20 = true;
while(true) {
if (!loop_init_20) {
int _e437 = i_19;
i_19 = (_e437 + 1);
}
loop_init_20 = false;
int _e381 = i_19;
if ((_e381 < 4)) {
} else {
break;
}
{
int _e384 = i_19;
float n_22 = float(_e384);
float a_19 = (3.5 + (n_22 * 0.78));
vec2 at_21 = (vec2(0.0, -0.355) + (vec2(cos(a_19), sin(a_19)) * vec2(0.15, 0.118)));
vec3 _e401 = c_26;
float _e416 = _group_0_binding_0_fs.bass;
vec3 _e435 = towel(_e401, p_31, at_21, (a_19 + 1.57), (n_22 + 1.0), 1.0, Lit((l_21.sun + ((vec3(0.45, 0.2, 0.07) * l_21.night) * (0.5 + (0.8 * _e416)))), l_21.amb, (normalize((at_21 - vec2(0.0, -0.355))) * 0.5), l_21.night, l_21.glow, l_21.f));
c_26 = _e435;
}
}
vec3 _e439 = c_26;
vec3 _e446 = hatch(_e439, p_31, vec2(-0.46, -0.35), vec2(-0.36, -0.08), l_21);
c_26 = _e446;
vec3 _e447 = c_26;
vec3 _e456 = crab(_e447, p_31, vec2(0.2, -0.28), vec2(0.62, -0.19), 0.03, 2.0, l_21);
c_26 = _e456;
vec3 _e457 = c_26;
vec3 _e466 = crab(_e457, p_31, vec2(-0.4, -0.235), vec2(-0.1, -0.27), 0.027, 5.0, l_21);
c_26 = _e466;
bool loop_init_21 = true;
while(true) {
if (!loop_init_21) {
int _e551 = i_20;
i_20 = (_e551 + 1);
}
loop_init_21 = false;
int _e469 = i_20;
if ((_e469 < 9)) {
} else {
break;
}
{
int _e472 = i_20;
float n_23 = float(_e472);
float x_7 = (-0.56 + (n_23 * 0.14));
vec2 at_22 = vec2(x_7, ((-0.455 + (0.05 * abs(x_7))) + (0.02 * sin((n_23 * 4.0)))));
float d_11 = length((p_31 - at_22));
float _e494 = band((n_23 / 9.5));
vec3 _e495 = c_26;
vec3 _e496 = g_2;
vec3 _e508 = tint((n_23 / 8.0));
c_26 = (_e495 + ((((((_e496 * 0.7) + vec3(0.05)) * mix(vec3(1.0, 0.6, 0.26), _e508, 0.35)) * exp((-(d_11) * 15.0))) * (0.12 + (0.95 * _e494))) * lisse(0.4, 0.8, l_21.night)));
vec3 _e528 = c_26;
vec3 _e533 = full(l_21);
float _e548 = ink((d_11 - 0.0085), l_21.f);
c_26 = mix(_e528, ((vec3(0.7, 0.5, 0.3) * _e533) + ((vec3(1.1, 0.62, 0.25) * (0.25 + _e494)) * l_21.night)), _e548);
}
}
}
vec2 p1_1 = vec2((-(wide_2) + 0.06), -0.42);
vec2 p2_1 = vec2((wide_2 - 0.07), -0.44);
vec2 p3_1 = vec2((wide_2 - 0.3), -0.53);
if ((p_31.y < -0.05)) {
vec3 _e569 = c_26;
vec3 _e573 = palm(_e569, p_31, p1_1, 0.25, 4.0, l_21, true);
c_26 = _e573;
vec3 _e574 = c_26;
vec3 _e578 = palm(_e574, p_31, p2_1, 0.24, 5.0, l_21, true);
c_26 = _e578;
vec3 _e579 = c_26;
vec3 _e583 = palm(_e579, p_31, p3_1, 0.18, 6.0, l_21, true);
c_26 = _e583;
vec3 _e584 = c_26;
vec3 _e588 = palm(_e584, p_31, p3_1, 0.18, 6.0, l_21, false);
c_26 = _e588;
vec3 _e589 = c_26;
vec3 _e593 = palm(_e589, p_31, p1_1, 0.25, 4.0, l_21, false);
c_26 = _e593;
vec3 _e594 = c_26;
vec3 _e598 = palm(_e594, p_31, p2_1, 0.24, 5.0, l_21, false);
c_26 = _e598;
}
vec3 _e599 = c_26;
vec3 _e600 = birds(_e599, p_31, l_21);
vec3 _e601 = overcast(_e600, p_31, l_21);
return _e601;
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec2 p = vec2(0.0);
vec3 c = vec3(0.0);
vec2 _e2 = centre(in_.uv);
p = _e2;
float _e6 = p.y;
p.y = -(_e6);
int _e9 = variant();
switch(_e9) {
case 1: {
vec2 _e10 = p;
Lit _e12 = lighting(0.3);
vec3 _e13 = island(_e10, _e12);
c = _e13;
break;
}
case 2: {
vec2 _e14 = p;
Lit _e16 = lighting(1.0);
vec3 _e17 = cove(_e14, _e16);
c = _e17;
break;
}
default: {
vec2 _e18 = p;
Lit _e20 = lighting(0.28);
vec3 _e21 = beach(_e18, _e20);
c = _e21;
break;
}
}
vec3 _e22 = c;
vec2 _e23 = p;
vec3 _e24 = rained(_e22, _e23);
c = _e24;
vec3 _e25 = c;
float _e28 = _group_0_binding_0_fs.beat;
float _e34 = _group_0_binding_0_fs.look.y;
c = (_e25 * (1.0 + ((0.025 * _e28) * _e34)));
vec3 _e39 = c;
float _e40 = day();
vec3 _e45 = film((_e39 * mix(1.95, 1.55, _e40)));
float _e48 = vignette(in_.uv, 0.24);
vec4 _e51 = dither((_e45 * _e48), in_.uv);
_fs2p_location0 = _e51;
return;
}
