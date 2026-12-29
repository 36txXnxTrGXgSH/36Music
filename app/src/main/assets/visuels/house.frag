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
struct Block {
float x0_;
float x1_;
float tall;
float z0_;
float z1_;
float cols;
float base;
};
struct Lamp {
vec3 c;
float k;
int style;
float b;
};
struct Hit {
float t;
float end;
vec3 n;
};
const float TAU = 6.2831855;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
Block STREET[7] = Block[7](Block(-0.95, 0.95, 2.6, 0.0, 1.25, 4.0, 0.62), Block(-2.24, -0.95, 1.98, 0.1, 1.2, 3.0, 0.5), Block(0.95, 2.24, 2.46, 0.06, 1.2, 3.0, 0.52), Block(-3.92, -2.24, 2.54, 0.22, 1.3, 4.0, 0.6), Block(2.24, 3.66, 1.5, 0.18, 1.2, 3.0, 0.5), Block(-6.6, -3.92, 1.52, 0.1, 1.2, 6.0, 0.5), Block(3.66, 6.6, 2.55, 0.1, 1.3, 7.0, 0.6));
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f_1 = (clamp(x, 0.0, 1.0) * 63.0);
uint i_17 = uint(f_1);
uint j_1 = min((i_17 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_17 / 4u)][(i_17 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j_1 / 4u)][(j_1 % 4u)];
return mix(_e19, _e28, fract(f_1));
}
float hash(vec2 p_1) {
uint h = 0u;
uvec2 q_5 = uvec2(ivec2(floor((p_1 * 16.0))));
h = ((q_5.x * 1597334677u) ^ (q_5.y * 3812015801u));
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
vec2 i_18 = floor(p_2);
vec2 f_2 = fract(p_2);
vec2 s_4 = ((f_2 * f_2) * (vec2(3.0) - (2.0 * f_2)));
float _e10 = hash(i_18);
float _e15 = hash((i_18 + vec2(1.0, 0.0)));
float _e22 = hash((i_18 + vec2(0.0, 1.0)));
float _e27 = hash((i_18 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_4.x), mix(_e22, _e27, s_4.x), s_4.y);
}
float fbm(vec2 q_1) {
vec2 p_3 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i_12 = 0;
p_3 = q_1;
float _e9 = _group_0_binding_0_fs.shape.z;
int n_2 = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i_12;
i_12 = (_e36 + 1);
}
loop_init = false;
int _e17 = i_12;
if ((_e17 < n_2)) {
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
float vignette(vec2 uv_1, float k_1) {
return (1.0 - (k_1 * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
vec2 centre(vec2 uv_2) {
float _e4 = ratio();
return ((uv_2 - vec2(0.5)) * vec2(_e4, 1.0));
}
float px() {
float _e3 = _group_0_binding_0_fs.size.y;
return (1.0 / _e3);
}
float box(vec2 p_4, vec2 half_, float r_1) {
vec2 q_6 = ((abs(p_4) - half_) + vec2(r_1));
return ((length(max(q_6, vec2(0.0))) + min(max(q_6.x, q_6.y), 0.0)) - r_1);
}
vec2 hash2_(vec2 p_5) {
uint h_2 = 0u;
uvec2 q_7 = uvec2(ivec2(floor(((p_5 + vec2(0.5)) * 16.0))));
h_2 = ((q_7.x * 1597334677u) ^ (q_7.y * 3812015801u));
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
float since() {
float _e3 = _group_0_binding_0_fs.eye.y;
return _e3;
}
float zigzag(float x_1, float s_2) {
float i_19 = floor(x_1);
float _e4 = hash(vec2(i_19, s_2));
float _e8 = hash(vec2((i_19 + 1.0), s_2));
return (mix(_e4, _e8, (x_1 - i_19)) - 0.5);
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
float h_5 = (_e0 - 0.04);
float _e11 = _group_0_binding_0_fs.sky.y;
return (exp(((-(h_5) * h_5) * 8.0)) * (1.0 - (0.8 * _e11)));
}
float bolt_age() {
float _e3 = _group_0_binding_0_fs.sky.w;
return (fract(_e3) * 64.0);
}
float flash() {
bool local_40 = false;
float _e0 = bolt_age();
if ((_e0 > 0.7)) {
return 0.0;
}
if ((_e0 > 0.08)) {
local_40 = (_e0 < 0.13);
} else {
local_40 = false;
}
bool _e15 = local_40;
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
float k_3 = pow(clamp((1.0 - y), 0.0, 1.0), 2.2);
float _e9 = day();
float _e10 = dusk();
c_4 = mix(mix(vec3(0.013, 0.024, 0.075), vec3(0.07, 0.092, 0.2), k_3), mix(vec3(0.12, 0.35, 0.78), vec3(0.6, 0.81, 0.96), k_3), _e9);
float _e34 = _group_0_binding_0_fs.sky.x;
float morning = step(_e34, 0.5);
vec3 low = mix(vec3(0.98, 0.45, 0.2), vec3(1.0, 0.62, 0.42), morning);
vec3 mid = mix(vec3(0.55, 0.24, 0.42), vec3(0.66, 0.48, 0.62), morning);
vec3 _e55 = c_4;
vec3 _e56 = c_4;
c_4 = mix(_e55, mix(mix(_e56, mid, 0.55), low, ((k_3 * k_3) * (0.45 + (0.55 * side)))), (_e10 * lisse(1.25, 0.1, y)));
vec3 _e71 = c_4;
float g = dot(_e71, vec3(0.3, 0.59, 0.11));
vec3 _e77 = c_4;
float _e90 = _group_0_binding_0_fs.sky.y;
return mix(_e77, (vec3(0.9, 0.97, 1.06) * ((g * 0.62) + 0.012)), (_e90 * 0.92));
}
vec2 sun_at(float wide_1) {
float _e4 = _group_0_binding_0_fs.sky.x;
float _e10 = high();
return vec2((((_e4 - 0.5) * 3.2) * wide_1), ((_e10 * 0.56) + 0.03));
}
vec2 moon_at(float wide_2) {
float _e4 = _group_0_binding_0_fs.sky.x;
float h_6 = (fract((_e4 + 0.5)) - 0.5);
float _e13 = high();
return vec2(((h_6 * 2.6) * wide_2), ((-(_e13) * 0.42) + 0.03));
}
float bolt(vec2 d_1, float wide_3) {
bool local_41 = false;
float e = 0.0;
float _e2 = bolt_age();
if (!((_e2 > 0.55))) {
local_41 = (d_1.y < 0.0);
} else {
local_41 = true;
}
bool _e12 = local_41;
if (_e12) {
return 0.0;
}
float _e17 = _group_0_binding_0_fs.sky.w;
float n_3 = floor(_e17);
vec2 _e21 = hash2_(vec2(n_3, 3.0));
float x_2 = (((_e21.x - 0.5) * 1.7) * wide_3);
float _e31 = zigzag((d_1.y * 6.0), n_3);
float _e40 = zigzag((d_1.y * 23.0), (n_3 + 1.0));
float a_4 = ((x_2 + (0.16 * _e31)) + (0.05 * _e40));
e = abs((d_1.x - a_4));
float y_1 = (0.3 + (0.25 * _e21.y));
if ((d_1.y < y_1)) {
float _e55 = e;
float _e72 = zigzag((d_1.y * 19.0), (n_3 + 2.0));
e = min(_e55, (abs((((d_1.x - a_4) - (((y_1 - d_1.y) * (_e21.x - 0.35)) * 1.5)) - (0.06 * _e72))) * 1.7));
}
float _e80 = e;
float _e84 = e;
float _e92 = e;
float _e100 = flash();
return (((lisse(0.0042, 0.0008, _e80) + (0.35 * exp((-(_e84) * 55.0)))) + (0.1 * exp((-(_e92) * 9.0)))) * _e100);
}
vec3 heaven(vec2 d_2, float wide_4, float run) {
vec3 c_5 = vec3(0.0);
bool local_42 = false;
float y_2 = max(d_2.y, 0.0);
vec2 _e6 = sun_at(wide_4);
float to_sun = length((d_2 - _e6));
float side_1 = exp(((-(abs((d_2.x - _e6.x))) * 1.1) / max(wide_4, 0.3)));
vec3 _e20 = air(y_2, side_1);
c_5 = _e20;
float _e22 = day();
float night = (1.0 - _e22);
float _e28 = _group_0_binding_0_fs.sky.y;
float clear = (1.0 - _e28);
if ((night > 0.05)) {
local_42 = (clear > 0.05);
} else {
local_42 = false;
}
bool _e38 = local_42;
if (_e38) {
vec2 q_8 = ((d_2 * 46.0) + vec2((run * 0.15), 0.0));
vec2 id_2 = floor(q_8);
vec2 _e47 = hash2_(id_2);
if ((_e47.x > 0.8)) {
vec2 _e54 = hash2_((id_2 + vec2(5.0)));
vec2 o = ((_e54 - vec2(0.5)) * 0.6);
vec3 _e60 = c_5;
float _e81 = _group_0_binding_0_fs.time;
float _e99 = band(_e47.y);
c_5 = (_e60 + (((((((vec3(0.8, 0.88, 1.0) * lisse((0.02 + (0.09 * _e47.y)), 0.0, length(((fract(q_8) - vec2(0.5)) - o)))) * (0.45 + (0.55 * sin(((_e81 * (1.0 + (2.0 * _e47.y))) + (_e47.x * 90.0)))))) * (0.35 + (0.75 * _e99))) * night) * night) * clear) * lisse(0.02, 0.35, y_2)));
}
}
vec3 _e113 = sunlight();
vec3 _e114 = c_5;
float _e123 = high();
float _e135 = high();
c_5 = mix(_e114, mix(vec3(1.12, 1.04, 0.74), vec3(1.15, 0.58, 0.26), exp((-(max(_e123, 0.0)) * 3.4))), ((lisse(0.041, 0.036, to_sun) * clear) * lisse(-0.1, 0.05, _e135)));
vec3 _e141 = c_5;
float _e158 = _group_0_binding_0_fs.beat;
c_5 = (_e141 + (((_e113 * ((0.3 * exp((-(to_sun) * 5.0))) + (0.16 * exp((-(to_sun) * 1.6))))) * (1.0 + (0.08 * _e158))) * clear));
vec2 _e166 = moon_at(wide_4);
vec2 m = (d_2 - _e166);
float l_2 = length(m);
if ((l_2 < 0.6)) {
float bite = length((m - vec2(0.02, 0.012)));
float face = (lisse(0.044, 0.041, l_2) * lisse(0.03, 0.04, (bite + 0.004)));
vec3 _e185 = c_5;
float _e192 = noise((m * 70.0));
float _e210 = _group_0_binding_0_fs.sky.y;
c_5 = (_e185 + (((vec3(0.95, 0.93, 0.84) * ((face * (0.8 + (0.2 * _e192))) + (0.13 * exp((-(l_2) * 9.0))))) * night) * (1.0 - (0.85 * _e210))));
}
float _e230 = _group_0_binding_0_fs.time;
vec2 q_9 = (((vec2(d_2.x, 0.0) / vec2((0.42 + y_2))) * 1.05) + vec2(((run * 0.35) + (_e230 * 0.014)), (y_2 * 3.4)));
float _e243 = fbm(((q_9 * 1.35) + vec2(5.0)));
float _e247 = _group_0_binding_0_fs.sky.y;
float cover_1 = mix(0.66, 0.3, _e247);
float _e259 = _group_0_binding_0_fs.sky.y;
float k_4 = (lisse(cover_1, (cover_1 + 0.22), _e243) * lisse(0.0, 0.1, ((y_2 + 0.02) + (0.1 * _e259))));
if ((k_4 > 0.0)) {
float _e282 = noise((((q_9 * 2.7) + (normalize(((_e6 - d_2) + vec2(0.001))) * 0.22)) + vec2(5.0)));
float lit_1 = clamp((0.62 + ((_e243 - _e282) * 0.9)), 0.0, 1.3);
float _e299 = day();
vec3 g_1 = mix(vec3(0.045, 0.054, 0.09), vec3(0.93, 0.95, 0.99), _e299);
float _e305 = day();
float _e314 = _group_0_binding_0_fs.sky.y;
float _e318 = _group_0_binding_0_fs.sky.z;
vec3 body = mix(g_1, (vec3(0.42, 0.46, 0.53) * (0.1 + (0.9 * _e305))), (_e314 * (0.55 + (0.45 * _e318))));
vec3 _e325 = c_5;
float _e334 = dusk();
vec3 _e338 = air(0.0, side_1);
float _e339 = dusk();
c_5 = mix(_e325, (((body * (0.62 + (0.46 * lit_1))) + (((_e113 * 0.35) * lit_1) * _e334)) + ((_e338 * _e339) * 0.35)), (k_4 * 0.94));
}
float _e347 = bolt(d_2, wide_4);
vec3 _e348 = c_5;
float _e361 = flash();
float _e369 = _group_0_binding_0_fs.sky.w;
vec2 _e373 = hash2_(vec2(floor(_e369), 3.0));
return ((_e348 + ((vec3(0.8, 0.86, 1.0) * _e347) * 1.3)) + ((vec3(0.42, 0.48, 0.7) * _e361) * (0.22 + ((0.45 * k_4) * exp((-(abs((d_2.x - (((_e373.x - 0.5) * 1.7) * wide_4)))) * 1.4))))));
}
vec3 rainbow(vec2 d_3) {
bool local_43 = false;
float _e4 = _group_0_binding_0_fs.land.w;
float _e8 = _group_0_binding_0_fs.sky.z;
float _e12 = day();
float _e17 = _group_0_binding_0_fs.sky.y;
float _e25 = _group_0_binding_0_fs.land.w;
float k_5 = ((((_e4 * (1.0 - _e8)) * _e12) * lisse(0.95, 0.55, _e17)) * lisse(0.02, 0.35, _e25));
if ((k_5 < 0.01)) {
return vec3(0.0);
}
float r_4 = ((length((d_3 - vec2(-0.35, -0.35))) - 0.92) / 0.1);
if (!((r_4 < 0.0))) {
local_43 = (r_4 > 1.0);
} else {
local_43 = true;
}
bool _e51 = local_43;
if (_e51) {
return vec3(0.0);
}
vec3 _e58 = hue((0.8 * (1.0 - r_4)));
return (((_e58 * sin((r_4 * 3.1416))) * 0.26) * k_5);
}
float rainfall(vec2 p_6) {
float a_1 = 0.0;
int i_13 = 0;
float _e4 = _group_0_binding_0_fs.sky.z;
if ((_e4 < 0.02)) {
return 0.0;
}
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e102 = i_13;
i_13 = (_e102 + 1);
}
loop_init_1 = false;
int _e12 = i_13;
if ((_e12 < 3)) {
} else {
break;
}
{
int _e15 = i_13;
float k_6 = float(_e15);
float z = (1.0 + (0.75 * k_6));
float _e26 = _group_0_binding_0_fs.level1_.x;
float _e44 = _group_0_binding_0_fs.time;
vec2 q_10 = (((vec2((p_6.x + (p_6.y * (0.1 + (0.05 * _e26)))), p_6.y) * vec2(30.0, 1.9)) * z) + vec2((k_6 * 17.0), (-(_e44) * (5.2 + (1.3 * k_6)))));
float id_3 = floor(q_10.x);
float _e56 = hash(vec2(id_3, k_6));
float y_3 = (q_10.y + (_e56 * 13.0));
float _e66 = hash(vec2(id_3, (floor(y_3) + (k_6 * 9.0))));
float _e70 = _group_0_binding_0_fs.sky.z;
if ((_e66 < (1.0 - (0.75 * _e70)))) {
continue;
}
float f_3 = fract(y_3);
float _e77 = a_1;
a_1 = (_e77 + (((lisse(0.5, 0.36, (abs((fract(q_10.x) - 0.5)) * (1.9 + z))) * lisse(0.0, 0.35, f_3)) * lisse(0.62, 0.4, f_3)) * (0.34 / z)));
}
}
float _e104 = a_1;
float _e108 = _group_0_binding_0_fs.sky.z;
return (_e104 * _e108);
}
vec3 rained(vec3 c_6, vec2 p_7) {
float _e2 = rainfall(p_7);
float k_7 = min(_e2, 0.55);
float _e10 = day();
float _e15 = flash();
return (c_6 + (((vec3(0.62, 0.7, 0.82) * k_7) * ((0.3 + (0.55 * _e10)) + (0.9 * _e15))) * (1.0 - clamp(dot(c_6, vec3(0.3, 0.59, 0.11)), 0.0, 0.92))));
}
Block block(int i_14) {
Block _e3 = STREET[i_14];
return _e3;
}
float choreo(vec2 cell, vec2 size) {
float n_4 = _group_0_binding_0_fs.subject.w;
float _e9 = _group_0_binding_0_fs.eye.x;
int k_8 = (int(floor((_e9 / 3.0))) % 6);
vec2 q_11 = ((cell + vec2(0.5)) / size);
switch(k_8) {
case 1: {
float _e26 = band((q_11.x * 0.85));
return step((q_11.y * 0.92), (_e26 + 0.06));
}
case 2: {
float _e41 = _group_0_binding_0_fs.shape.w;
return lisse(0.3, 0.0, abs((fract(((((cell.x + cell.y) / 6.0) - (n_4 * 0.25)) - (0.25 * min((_e41 * 3.0), 1.0)))) - 0.5)));
}
case 4: {
return float((((int(cell.x) + int(cell.y)) + int(n_4)) % 2));
}
case 5: {
float _e78 = _group_0_binding_0_fs.shape.w;
return (lisse(0.26, 0.05, abs((length(((q_11 - vec2(0.5, 0.35)) * vec2(1.0, 1.2))) - (_e78 * 2.2)))) + 0.15);
}
default: {
return -1.0;
}
}
}
Lamp lamp_of(vec2 id, vec2 cell_1, vec2 size_1) {
float on = 0.0;
vec3 c_7 = vec3(1.0, 0.76, 0.46);
float k_2 = 0.0;
vec2 _e6 = hash2_((id + vec2(0.5)));
float _e13 = _group_0_binding_0_fs.walk.z;
vec2 _e18 = hash2_(((id + vec2(40.5)) + vec2((_e13 * 3.0))));
float _e22 = band((_e6.x * 0.85));
int style = int((_e18.x * 7.99));
float _e33 = _group_0_binding_0_fs.beat;
on = lisse(0.12, 0.3, ((_e22 - (0.34 * _e6.y)) + ((0.16 * _e33) * step(0.5, _e18.y))));
float _e47 = _group_0_binding_0_fs.energy;
float free = (1.0 - (lisse(0.35, 0.6, _e47) * 0.85));
float _e55 = choreo(cell_1, size_1);
if ((_e55 >= 0.0)) {
float _e58 = on;
on = mix(_e58, _e55, (1.0 - free));
}
float _e62 = day();
float _e66 = _group_0_binding_0_fs.sky.y;
float need = clamp((1.0 - (_e62 * (1.12 - (0.62 * _e66)))), 0.0, 1.0);
float asleep = (step(0.9, _e18.y) * step(0.5, _e6.x));
k_2 = (0.42 + (0.75 * _e22));
switch(style) {
case 1: {
vec3 _e95 = tint(_e6.y);
vec3 _e97 = hue(_e6.y);
c_7 = (mix(_e95, _e97, 0.35) * 1.15);
k_2 = (0.3 + (0.95 * _e22));
break;
}
case 2: {
float _e110 = _group_0_binding_0_fs.subject.w;
vec3 _e116 = hue(fract((_e6.y + (floor(_e110) * 0.17))));
c_7 = _e116;
float _e119 = _group_0_binding_0_fs.beat;
k_2 = (0.45 + (0.75 * _e119));
break;
}
case 3: {
c_7 = vec3(0.42, 0.62, 1.0);
float _e130 = _group_0_binding_0_fs.time;
float _e137 = noise(vec2((_e130 * 7.0), (_e6.x * 50.0)));
float _e145 = _group_0_binding_0_fs.level1_.y;
k_2 = ((0.3 + (0.55 * _e137)) + (0.35 * _e145));
break;
}
case 4: {
float _e151 = _group_0_binding_0_fs.time;
vec3 _e163 = tint((0.5 + (0.5 * sin(((_e151 * 0.3) + (_e6.y * 6.0))))));
c_7 = _e163;
float _e167 = _group_0_binding_0_fs.level1_.y;
k_2 = (0.4 + (0.4 * _e167));
break;
}
case 5: {
c_7 = vec3(0.8, 0.9, 1.0);
float _e179 = _group_0_binding_0_fs.up.z;
float _e190 = _group_0_binding_0_fs.up.y;
k_2 = ((0.18 + ((1.05 * _e179) * step(0.3, _e22))) + (0.3 * _e190));
break;
}
case 6: {
float _e201 = _group_0_binding_0_fs.time;
vec3 _e206 = hue(fract((_e6.y + (_e201 * 0.05))));
c_7 = mix(vec3(1.0, 0.72, 0.44), _e206, 0.45);
float _e211 = _group_0_binding_0_fs.beat;
k_2 = (0.55 + (0.35 * _e211));
break;
}
case 7: {
c_7 = vec3(1.0, 0.5, 0.18);
float _e222 = _group_0_binding_0_fs.time;
float _e229 = noise(vec2((_e222 * 9.0), (_e6.y * 60.0)));
k_2 = ((0.35 + (0.22 * _e229)) + (0.25 * _e22));
break;
}
default: {
break;
}
}
vec3 _e237 = c_7;
float _e238 = k_2;
float _e241 = on;
float _e254 = _group_0_binding_0_fs.look.y;
return Lamp(_e237, (((((1.75 * _e238) * (0.08 + (0.92 * _e241))) * need) * (1.0 - asleep)) * _e254), style, _e22);
}
float seg(vec2 p_8, vec2 a_2, vec2 b) {
vec2 e_1 = (b - a_2);
return length(((p_8 - a_2) - (e_1 * clamp((dot((p_8 - a_2), e_1) / dot(e_1, e_1)), 0.0, 1.0))));
}
float quaver(vec2 q_2) {
float _e30 = seg(q_2, vec2(-0.16, -0.4), vec2(-0.16, 0.44));
float _e37 = seg(q_2, vec2(0.48, -0.28), vec2(0.48, 0.56));
float _e45 = seg(q_2, vec2(-0.16, 0.44), vec2(0.48, 0.56));
return min(min((length(((q_2 - vec2(-0.3, -0.42)) * vec2(1.0, 1.3))) - 0.17), (length(((q_2 - vec2(0.34, -0.3)) * vec2(1.0, 1.3))) - 0.17)), (min(min(_e30, _e37), _e45) - 0.055));
}
float dancer(vec2 q_3, float h_3) {
float _e5 = _group_0_binding_0_fs.up.x;
float _e10 = _group_0_binding_0_fs.time;
float hop = ((0.016 * _e5) + (0.006 * abs(sin(((_e10 * 4.0) + (h_3 * 9.0))))));
float _e24 = _group_0_binding_0_fs.go.x;
float lean = (0.35 * sin(((_e24 * 0.45) + (h_3 * 20.0))));
vec2 p_9 = vec2((q_3.x - ((lean * max(q_3.y, 0.0)) * 0.35)), (q_3.y - hop));
float head = (length((p_9 - vec2(0.0, 0.235))) - 0.028);
float _e57 = seg(p_9, vec2(0.0, 0.09), vec2(0.0, 0.175));
float body_1 = (_e57 - 0.03);
float _e66 = seg(p_9, vec2(0.0, 0.09), vec2(-0.024, 0.0));
float _e73 = seg(p_9, vec2(0.0, 0.09), vec2(0.024, 0.0));
float legs = (min(_e66, _e73) - 0.011);
float _e79 = _group_0_binding_0_fs.beat;
float up = (0.05 + (0.1 * _e79));
float _e94 = seg(p_9, vec2(0.0, 0.18), vec2(-0.075, (0.13 + (up * step(0.4, h_3)))));
float _e102 = seg(p_9, vec2(0.0, 0.18), vec2(0.075, (0.13 + up)));
float arms = (min(_e94, _e102) - 0.01);
return min(min(head, body_1), min(legs, arms));
}
vec3 interior(vec2 a_3, vec3 r_2, vec2 id_1, vec2 half_1, Lamp l) {
vec3 wall = vec3(0.0);
vec3 glow = vec3(0.0);
bool local_44 = false;
bool local_45 = false;
float d_4 = 0.0;
bool local_46 = false;
bool local_47 = false;
bool local_48 = false;
bool local_49 = false;
vec3 c_8 = vec3(0.0);
vec3 inv_1 = (vec3(1.0) / r_2);
float tx = (((sign(r_2.x) * half_1.x) - a_3.x) * inv_1.x);
float ty = (((sign(r_2.y) * half_1.y) - a_3.y) * inv_1.y);
float tz = (0.52 * inv_1.z);
float t_2 = min(min(tx, ty), tz);
vec3 h_7 = (vec3(a_3, 0.0) + (r_2 * t_2));
vec2 _e36 = hash2_((id_1 + vec2(9.5)));
vec2 _e40 = hash2_((id_1 + vec2(17.5)));
vec3 _e46 = hue(_e36.x);
wall = mix(mix(vec3(0.8, 0.74, 0.64), _e46, 0.3), vec3(0.55, 0.6, 0.66), (_e36.y * 0.5));
if ((t_2 == tz)) {
vec3 _e63 = wall;
wall = (_e63 * (0.9 + ((0.1 * step(0.5, fract((h_7.x * 22.0)))) * step(0.5, _e40.x))));
vec2 q_12 = h_7.xy;
float _e92 = box((q_12 - vec2(((_e40.y - 0.5) * 0.12), 0.05)), vec2(0.06, 0.042), 0.002);
if ((l.style != 1)) {
local_44 = (l.style != 4);
} else {
local_44 = false;
}
bool _e102 = local_44;
if (_e102) {
local_45 = (l.style != 3);
} else {
local_45 = false;
}
bool _e109 = local_45;
if (_e109) {
vec3 _e110 = wall;
wall = mix(_e110, vec3(0.12, 0.09, 0.07), lisse(0.004, 0.0, _e92));
vec3 _e118 = wall;
vec3 _e120 = tint(_e40.x);
wall = mix(_e118, _e120, lisse(0.0, -(0.004), (_e92 + 0.007)));
}
float _e142 = box((q_12 - vec2(((_e36.x - 0.5) * 0.1), (-(half_1.y) + 0.045))), vec2(0.12, 0.045), 0.014);
float _e158 = box((q_12 - vec2(((_e36.x - 0.5) * 0.1), (-(half_1.y) + 0.085))), vec2(0.095, 0.035), 0.012);
float sofa = min(_e142, _e158);
vec3 _e160 = wall;
vec3 _e162 = hue(_e40.y);
wall = mix(_e160, ((_e162 * 0.35) + vec3(0.08)), lisse(0.004, -(0.004), sofa));
switch(l.style) {
case 1: {
int what_1 = int((_e40.x * 3.0));
vec2 o_1 = ((q_12 - vec2(0.0, 0.045)) / vec2(0.095));
d_4 = (abs((length(o_1) - 0.75)) * 0.095);
if ((what_1 == 1)) {
float _e192 = quaver(o_1);
d_4 = (_e192 * 0.095);
}
if ((what_1 == 2)) {
float _e203 = _group_0_binding_0_fs.time;
d_4 = ((abs((o_1.y - (0.45 * sin(((o_1.x * 5.0) + (_e203 * 2.0)))))) * 0.05) + max((abs(o_1.x) - 1.1), 0.0));
}
float _e221 = d_4;
d_4 = max(_e221, 0.0);
vec3 _e224 = glow;
float _e226 = d_4;
float _e236 = d_4;
glow = (_e224 + ((((l.c * exp((-(_e226) * 60.0))) * 0.9) + ((vec3(1.0) * lisse(0.0055, 0.002, _e236)) * 0.8)) * (0.35 + (0.9 * l.b))));
break;
}
case 3: {
float _e259 = box((q_12 - vec2(0.0, 0.005)), vec2(0.085, 0.052), 0.004);
vec3 _e260 = glow;
float _e270 = _group_0_binding_0_fs.time;
float _e275 = noise(vec2((_e270 * 0.9), id_1.x));
vec3 _e276 = hue(_e275);
float _e284 = _group_0_binding_0_fs.time;
float _e289 = noise(((q_12 * 30.0) + vec2((_e284 * 3.0))));
glow = (_e260 + ((lisse(0.003, -0.003, _e259) * mix(vec3(0.55, 0.75, 1.0), _e276, 0.45)) * (0.7 + (0.5 * _e289))));
break;
}
case 4: {
float x_3 = floor(((q_12.x + 0.12) / 0.03));
if ((x_3 >= 0.0)) {
local_46 = (x_3 < 8.0);
} else {
local_46 = false;
}
bool _e309 = local_46;
if (_e309) {
local_47 = (fract(((q_12.x + 0.12) / 0.03)) < 0.72);
} else {
local_47 = false;
}
bool _e321 = local_47;
if (_e321) {
float _e324 = band((x_3 / 9.0));
float y_4 = (((q_12.y + half_1.y) - 0.1) / 0.24);
if ((y_4 > 0.0)) {
local_48 = (y_4 < _e324);
} else {
local_48 = false;
}
bool _e338 = local_48;
if (_e338) {
local_49 = (fract((y_4 * 11.0)) < 0.75);
} else {
local_49 = false;
}
bool _e347 = local_49;
if (_e347) {
vec3 _e348 = glow;
glow = (_e348 + (mix(vec3(0.2, 1.0, 0.4), vec3(1.0, 0.25, 0.15), y_4) * 1.1));
}
}
break;
}
default: {
break;
}
}
} else {
if ((t_2 == ty)) {
if ((r_2.y < 0.0)) {
wall = (vec3(0.42, 0.28, 0.17) * (0.8 + (0.3 * step(0.5, fract(((h_7.x * 16.0) + (floor((h_7.z * 9.0)) * 0.5)))))));
} else {
wall = vec3(0.85);
}
} else {
vec3 _e389 = wall;
wall = (_e389 * 0.8);
}
}
vec3 away = (h_7 - vec3(0.0, (half_1.y * 0.62), (0.52 * 0.45)));
vec3 _e400 = wall;
vec3 _e416 = ambient();
float _e420 = day();
vec3 _e426 = glow;
c_8 = ((_e400 * (((((l.c * l.k) * (0.24 + (0.42 / (1.0 + (26.0 * dot(away, away)))))) * 1.75) + (_e416 * 0.16)) + vec3((_e420 * 0.05)))) + (_e426 * min((l.k * 1.5), 1.2)));
if ((l.style == 2)) {
float _e442 = _group_0_binding_0_fs.time;
float _e447 = _group_0_binding_0_fs.time;
vec3 s_5 = ((h_7 * 13.0) + vec3((_e442 * 1.4), 0.0, (_e447 * 0.9)));
vec2 f_4 = (fract((s_5.xy + (s_5.zz * vec2(0.6, 0.3)))) - vec2(0.5));
vec3 _e464 = c_8;
float _e477 = _group_0_binding_0_fs.subject.w;
vec3 _e483 = hue(fract((((floor(s_5.x) * 0.13) + (floor(s_5.y) * 0.31)) + (floor(_e477) * 0.2))));
c_8 = (_e464 + (((_e483 * lisse(0.24, 0.12, length(f_4))) * l.k) * 0.85));
}
if ((_e40.x > 0.45)) {
float m_1 = (0.24 * inv_1.z);
if ((m_1 < t_2)) {
vec2 q_13 = (a_3 + (r_2.xy * m_1));
float _e511 = _group_0_binding_0_fs.time;
float x_4 = (((_e40.y - 0.5) * 0.16) + (0.05 * sin(((_e511 * 0.5) + (_e36.x * 30.0)))));
float _e529 = dancer(vec2((q_13.x - x_4), (q_13.y + half_1.y)), _e36.y);
vec3 _e530 = c_8;
vec3 _e536 = hue(_e36.y);
vec3 _e537 = ambient();
c_8 = mix(_e530, mix(vec3(0.03, 0.03, 0.05), (_e536 * (_e537 + ((l.c * l.k) * 0.5))), 0.3), lisse(0.004, -0.003, _e529));
}
}
if ((l.style == 6)) {
float y_5 = ((half_1.y * 0.6) - ((0.05 * sin(((((a_3.x / half_1.x) * 0.5) + 0.5) * 9.42))) * sin(((((a_3.x / half_1.x) * 0.5) + 0.5) * 9.42))));
float n_5 = floor((a_3.x * 46.0));
float d_6 = length(vec2(((fract((a_3.x * 46.0)) - 0.5) / 46.0), (a_3.y - y_5)));
float _e602 = _group_0_binding_0_fs.subject.w;
float on_1 = step(0.5, fract((((n_5 * 0.25) + (floor(_e602) * 0.25)) + 0.01)));
vec3 _e612 = c_8;
vec3 _e616 = hue(fract((n_5 * 0.21)));
c_8 = (_e612 + (((_e616 * (lisse(0.0062, 0.003, d_6) + (0.35 * exp((-(d_6) * 120.0))))) * (0.25 + (1.0 * on_1))) * step(0.02, l.k)));
}
vec3 _e638 = c_8;
return _e638;
}
vec3 plaster(int i_15, float h_4) {
vec3 c_9 = vec3(0.8, 0.62, 0.4);
if ((i_15 == 0)) {
return vec3(0.6, 0.3, 0.22);
}
if ((i_15 == 1)) {
c_9 = vec3(0.78, 0.5, 0.46);
}
if ((i_15 == 2)) {
c_9 = vec3(0.46, 0.62, 0.66);
}
if ((i_15 == 3)) {
c_9 = vec3(0.62, 0.34, 0.26);
}
if ((i_15 == 4)) {
c_9 = vec3(0.82, 0.72, 0.52);
}
if ((i_15 == 5)) {
c_9 = vec3(0.56, 0.64, 0.5);
}
if ((i_15 == 6)) {
c_9 = vec3(0.66, 0.52, 0.42);
}
vec3 _e49 = c_9;
vec4 _e52 = _group_0_binding_0_fs.accent;
vec4 _e56 = _group_0_binding_0_fs.second;
return mix(_e49, mix(_e52.xyz, _e56.xyz, h_4), 0.1);
}
vec3 facade(int i_16, Block b_1, bool front, vec2 q0_, vec3 r_3, float wide_5, float fine0_, float sun) {
vec3 c_10 = vec3(0.0);
vec3 lit = vec3(0.0);
bool local_50 = false;
bool local_51 = false;
bool local_52 = false;
bool local_53 = false;
vec3 w = vec3(0.0);
bool local_54 = false;
bool local_55 = false;
vec3 w_1 = vec3(0.0);
float f_5 = max(fine0_, 0.0012);
float who = ((float(i_16) * 31.0) + (front ? 0.0 : 400.0));
float _e20 = hash(vec2(float(i_16), 77.0));
vec3 _e21 = ambient();
vec3 _e22 = sunlight();
vec3 light_1 = (_e21 + (_e22 * sun));
vec3 _e25 = plaster(i_16, _e20);
c_10 = _e25;
if (((i_16 % 3) == 0)) {
vec2 v_1 = (q0_ * vec2(17.0, 42.0));
float row = floor(v_1.y);
float x_5 = (v_1.x + (0.5 * (row - (2.0 * floor((row * 0.5))))));
vec2 e_2 = abs((fract(vec2(x_5, v_1.y)) - vec2(0.5)));
float joint = lisse(0.4, 0.46, max(e_2.x, (e_2.y * 0.94)));
float far = lisse(0.012, 0.004, f_5);
vec3 _e65 = c_10;
float _e68 = hash(vec2(floor(x_5), row));
c_10 = (_e65 * ((0.86 + ((0.28 * _e68) * far)) + (0.1 * (1.0 - far))));
vec3 _e80 = c_10;
c_10 = mix(_e80, vec3(0.62, 0.57, 0.5), ((joint * 0.55) * far));
} else {
vec3 _e89 = c_10;
float _e92 = noise((q0_ * 61.0));
float _e105 = noise((q0_ * vec2(3.0, 1.3)));
c_10 = (_e89 * ((0.95 + ((0.07 * _e92) * lisse(0.012, 0.003, f_5))) + (0.04 * _e105)));
}
float cols = (front ? b_1.cols : max(roundEven((wide_5 / 0.44)), 1.0));
float cw = (wide_5 / cols);
float floors = floor((((b_1.tall - b_1.base) - 0.06) / 0.466));
float y_6 = ((q0_.y - b_1.base) / 0.466);
vec2 cell_2 = vec2(floor((q0_.x / cw)), floor(y_6));
vec2 a_5 = vec2(((fract((q0_.x / cw)) - 0.5) * cw), ((fract(y_6) - 0.5) * 0.466));
vec2 id_4 = (cell_2 + vec2(who, (who * 0.5)));
float band_1 = abs(((q0_.y - b_1.base) + 0.012));
vec3 _e161 = c_10;
c_10 = mix(_e161, vec3(0.8, 0.77, 0.7), lisse((0.022 + f_5), (0.022 - f_5), band_1));
vec3 _e172 = c_10;
c_10 = mix(_e172, vec3(0.8, 0.77, 0.7), lisse(((b_1.tall - 0.075) - f_5), ((b_1.tall - 0.075) + f_5), q0_.y));
vec3 _e188 = c_10;
c_10 = (_e188 * ((1.0 - ((0.35 * lisse(0.05, 0.0, ((b_1.base - 0.034) - q0_.y))) * step(q0_.y, (b_1.base - 0.034)))) - ((0.3 * lisse(0.09, 0.0, ((b_1.tall - 0.075) - q0_.y))) * step(q0_.y, (b_1.tall - 0.075)))));
vec3 _e225 = c_10;
c_10 = (_e225 * light_1);
if ((cell_2.y >= 0.0)) {
local_50 = (cell_2.y < floors);
} else {
local_50 = false;
}
bool _e235 = local_50;
if (_e235) {
local_51 = (cell_2.x >= 0.0);
} else {
local_51 = false;
}
bool _e242 = local_51;
if (_e242) {
local_52 = (cell_2.x < cols);
} else {
local_52 = false;
}
bool _e248 = local_52;
if (_e248) {
vec2 half_2 = vec2(min((cw * 0.3), 0.118), 0.158);
vec2 o_2 = (a_5 - vec2(0.0, 0.008));
float _e260 = box(o_2, half_2, 0.004);
Lamp _e262 = lamp_of(id_4, cell_2, vec2(cols, floors));
vec2 _e266 = hash2_((id_4 + vec2(60.5)));
float _e279 = box((o_2 + vec2(0.0, (half_2.y + 0.016))), vec2((half_2.x + 0.026), 0.01), 0.001);
vec3 _e280 = c_10;
c_10 = mix(_e280, (vec3(0.8, 0.77, 0.7) * light_1), lisse((0.018 + f_5), (0.018 - f_5), _e260));
vec3 _e292 = tint(_e20);
vec3 paint = mix(_e292, vec3(0.3, 0.42, 0.4), 0.55);
float _e311 = box(vec2(((abs(o_2.x) - half_2.x) - 0.047), o_2.y), vec2(0.03, half_2.y), 0.002);
if ((i_16 != 0)) {
local_53 = front;
} else {
local_53 = false;
}
bool _e317 = local_53;
if (_e317) {
float slat = (0.72 + (0.28 * step(0.4, fract((o_2.y * 46.0)))));
vec3 _e328 = c_10;
c_10 = mix(_e328, ((paint * slat) * light_1), lisse(f_5, -(f_5), _e311));
}
if ((_e260 < f_5)) {
vec2 g_2 = (o_2 + ((r_3.xy / vec2(r_3.z)) * 0.034));
float _e343 = box(g_2, half_2, 0.002);
w = ((vec3(0.42, 0.4, 0.37) * light_1) * 0.75);
if ((_e343 < f_5)) {
vec3 _e361 = interior((g_2 + vec2(0.0, 0.008)), r_3, id_4, vec2((cw * 0.5), 0.233), _e262);
w = _e361;
float edge = (half_2.x - abs(g_2.x));
float hang = (0.03 + (0.02 * _e266.x));
float cloth = (lisse((hang + f_5), (hang - f_5), edge) * step(0.25, _e266.y));
vec3 _e378 = w;
vec3 _e384 = tint(_e266.x);
w = mix(_e378, ((mix(vec3(0.85, 0.8, 0.74), _e384, 0.45) * (0.72 + (0.28 * sin((g_2.x * 190.0))))) * (((_e262.c * _e262.k) * 0.62) + (light_1 * 0.42))), (cloth * 0.88));
float _e408 = day();
float busy = (_e408 * step(_e266.x, 0.62));
if ((busy > 0.02)) {
float _e425 = _group_0_binding_0_fs.look.y;
float low_1 = (half_2.y - (((2.0 * half_2.y) * clamp(((0.92 - ((1.0 * _e262.b) * _e425)) + (0.1 * _e266.y)), 0.04, 0.95)) * busy));
float s_6 = lisse((low_1 - f_5), (low_1 + f_5), g_2.y);
vec3 _e447 = tint(fract((_e266.x * 5.0)));
vec3 _e449 = hue(_e266.y);
vec3 dye = mix(_e447, _e449, 0.3);
vec3 _e452 = w;
w = mix(_e452, ((dye * (0.8 + (0.2 * step(0.5, fract((g_2.y * 26.0)))))) * ((light_1 * 1.05) + ((_e262.c * _e262.k) * 0.4))), s_6);
vec3 _e474 = w;
w = mix(_e474, (vec3(0.92) * light_1), lisse((0.006 + f_5), (0.006 - f_5), abs((g_2.y - low_1))));
}
float up_1 = (0.3 + (0.6 * (((g_2.y / half_2.y) * 0.5) + 0.5)));
vec3 _e499 = air(up_1, 0.5);
float _e512 = _group_0_binding_0_fs.time;
float _e517 = noise(vec2(((q0_.x * 2.2) + (r_3.x * 3.0)), ((q0_.y * 3.0) + (_e512 * 0.05))));
vec3 sky = (_e499 * (0.85 + (0.35 * _e517)));
float _e523 = day();
float fres = (0.1 + ((0.32 * _e523) * lisse(0.75, 0.0, (r_3.z * r_3.z))));
vec3 _e535 = w;
vec3 _e537 = sunlight();
w = (mix(_e535, sky, fres) + ((_e537 * lisse(0.1, 0.0, abs((((g_2.x + (g_2.y * 0.6)) - 0.03) + (r_3.x * 0.3))))) * 0.12));
float bar = min(abs(g_2.x), abs((g_2.y - (half_2.y * 0.34))));
vec3 _e566 = w;
w = mix(_e566, (vec3(0.8, 0.78, 0.74) * light_1), lisse((0.0055 + f_5), (0.0055 - f_5), bar));
}
vec3 _e578 = c_10;
vec3 _e579 = w;
c_10 = mix(_e578, _e579, lisse(f_5, -(f_5), _e260));
} else {
float spill = exp((-(max(_e260, 0.0)) * 24.0));
vec3 _e589 = lit;
lit = (_e589 + (((_e262.c * _e262.k) * spill) * 0.34));
}
vec3 _e597 = c_10;
c_10 = mix(_e597, (vec3(0.74, 0.71, 0.65) * light_1), lisse(f_5, -(f_5), _e279));
if ((_e266.y > 0.35)) {
local_54 = front;
} else {
local_54 = false;
}
bool _e612 = local_54;
if (_e612) {
vec2 p_10 = (o_2 + vec2(0.0, (half_2.y - 0.012)));
float _e621 = _group_0_binding_0_fs.time;
float _e634 = _group_0_binding_0_fs.level1_.y;
float sway = ((0.008 * sin(((_e621 * 2.0) + (p_10.x * 40.0)))) * _e634);
float _e649 = noise(vec2((p_10.x * 70.0), id_4.x));
float _e656 = box((p_10 - vec2((sway * 2.0), 0.0)), vec2((half_2.x * 0.95), (0.018 + (0.016 * _e649))), 0.008);
vec3 _e657 = c_10;
c_10 = mix(_e657, (vec3(0.14, 0.34, 0.13) * light_1), lisse(f_5, -(f_5), _e656));
float n_6 = floor((p_10.x * 34.0));
vec2 _e676 = hash2_(vec2(n_6, (id_4.x + (id_4.y * 7.0))));
float _e696 = band(_e676.y);
float bud = (length(vec2((((fract((p_10.x * 34.0)) - 0.5) / 34.0) + sway), ((p_10.y - 0.022) - (0.014 * _e676.x)))) - (0.0075 * (0.8 + (0.5 * _e696))));
if ((abs(p_10.x) < (half_2.x * 0.95))) {
vec3 _e710 = c_10;
vec3 _e712 = hue(_e676.y);
c_10 = mix(_e710, (mix(_e712, vec3(1.0), 0.25) * light_1), lisse(f_5, -(f_5), bud));
}
}
} else {
if ((q0_.y < b_1.base)) {
local_55 = front;
} else {
local_55 = false;
}
bool _e727 = local_55;
if (_e727) {
float u_1 = (q0_.x / wide_5);
float _e743 = box(vec2((q0_.x - (wide_5 * 0.38)), (q0_.y - 0.235)), vec2((wide_5 * 0.27), 0.15), 0.006);
float _e756 = box(vec2((q0_.x - (wide_5 * 0.82)), (q0_.y - 0.2)), vec2(0.085, 0.2), 0.006);
float _e760 = _group_0_binding_0_fs.level1_.y;
float open = (0.55 + (0.45 * _e760));
vec3 _e765 = tint(_e20);
vec3 _e766 = hue(_e20);
vec3 dye_1 = mix(_e765, _e766, 0.3);
float _e769 = day();
float need_1 = (1.0 - (0.75 * _e769));
if ((_e743 < f_5)) {
vec2 g_3 = (q0_ + ((r_3.xy / vec2(r_3.z)) * 0.2));
vec2 v_2 = vec2((g_3.x * 15.0), ((g_3.y - 0.09) * 7.2));
vec2 _e794 = hash2_((floor(v_2) + vec2(who)));
vec2 o_3 = vec2((fract(v_2.x) - 0.5), fract(v_2.y));
float _e808 = band(_e794.x);
float tall = ((0.3 + (0.42 * _e794.y)) + (0.1 * _e808));
float _e828 = box((o_3 - vec2(0.0, ((tall * 0.5) + 0.08))), vec2((0.14 + (0.2 * _e794.x)), (tall * 0.5)), 0.12);
vec3 back_1 = (mix(vec3(0.34, 0.25, 0.17), dye_1, 0.25) * (0.75 + (0.35 * o_3.y)));
vec3 _e842 = hue(_e794.x);
float _e850 = band(_e794.y);
w_1 = mix(back_1, (mix(_e842, vec3(0.75, 0.62, 0.46), 0.5) * (0.8 + (0.25 * _e850))), lisse((0.04 + (f_5 * 9.0)), -0.02, _e828));
vec3 _e864 = w_1;
w_1 = (mix(_e864, vec3(0.55, 0.4, 0.27), lisse(0.09, 0.06, o_3.y)) * ((((vec3(1.0, 0.82, 0.58) * open) * need_1) * 1.25) + (light_1 * 0.85)));
vec3 _e886 = w_1;
vec3 _e889 = air(0.4, 0.5);
float _e890 = day();
w_1 = mix(_e886, _e889, (0.1 + (0.12 * _e890)));
vec3 _e896 = c_10;
vec3 _e897 = w_1;
c_10 = mix(_e896, _e897, lisse(f_5, -(f_5), _e743));
} else {
vec3 _e901 = lit;
lit = (_e901 + ((((dye_1 * exp((-(max(_e743, 0.0)) * 12.0))) * 0.3) * open) * need_1));
}
vec3 _e914 = c_10;
c_10 = mix(_e914, ((vec3(0.3, 0.17, 0.1) * light_1) + (dye_1 * 0.06)), lisse(f_5, -(f_5), _e756));
vec3 _e926 = c_10;
c_10 = mix(_e926, (vec3(0.12) * light_1), lisse((0.01 + f_5), (0.01 - f_5), abs(_e743)));
float _e957 = box(vec2((q0_.x - (wide_5 * 0.38)), (q0_.y - 0.425)), vec2((wide_5 * 0.29), (0.042 + (0.01 * sin((q0_.x * 80.0))))), 0.002);
vec3 _e958 = c_10;
c_10 = mix(_e958, ((((fract((q0_.x * 9.0)) < 0.5) ? dye_1 : vec3(0.92, 0.9, 0.86)) * light_1) * (0.75 + (2.5 * (q0_.y - 0.39)))), lisse(f_5, -(f_5), _e957));
}
}
vec3 _e982 = c_10;
vec3 _e983 = lit;
vec3 _e984 = plaster(i_16, _e20);
float _e988 = day();
return (_e982 + (((_e983 * _e984) * 1.4) * (1.0 - (0.7 * _e988))));
}
vec4 balcony(vec2 q_4, Block b_2, float f, vec3 light) {
bool local_56 = false;
bool local_57 = false;
bool local_58 = false;
float y_7 = ((q_4.y - b_2.base) / 0.466);
float j_2 = floor(y_7);
float k_9 = (fract(y_7) * 0.466);
if (!((j_2 < 1.0))) {
local_56 = (j_2 > 3.0);
} else {
local_56 = true;
}
bool _e21 = local_56;
if (!(_e21)) {
local_57 = (q_4.x < 0.04);
} else {
local_57 = true;
}
bool _e29 = local_57;
if (!(_e29)) {
local_58 = (q_4.x > ((b_2.x1_ - b_2.x0_) - 0.04));
} else {
local_58 = true;
}
bool _e41 = local_58;
if (_e41) {
return vec4(0.0);
}
float slab = lisse((0.03 + f), (0.03 - f), k_9);
float rail = lisse((0.007 + f), (0.007 - f), abs((k_9 - 0.158)));
float rod = ((lisse((0.0042 + f), (0.0042 - f), (abs((fract((q_4.x / 0.036)) - 0.5)) * 0.036)) * step(k_9, 0.158)) * min(1.0, (0.0084 / f)));
vec3 c_12 = mix(vec3(0.055, 0.06, 0.07), vec3(0.74, 0.71, 0.65), slab);
return vec4((c_12 * light), max(slab, max(rail, (rod * 0.95))));
}
float covers(float thick) {
float w_2 = fwidth(thick);
return ((w_2 > 0.8) ? step(0.0, thick) : clamp((0.5 + (thick / max(w_2, 1e-5))), 0.0, 1.0));
}
Hit cube(vec3 ro_1, vec3 inv, vec3 lo, vec3 hi) {
vec3 a_6 = ((lo - ro_1) * inv);
vec3 b_3 = ((hi - ro_1) * inv);
vec3 n_7 = min(a_6, b_3);
vec3 x_6 = max(a_6, b_3);
float t_3 = max(max(n_7.x, n_7.y), n_7.z);
float e_3 = min(min(x_6.x, x_6.y), x_6.z);
return Hit(t_3, e_3, (vec3((step(n_7.y, n_7.x) * step(n_7.z, n_7.x)), (step(n_7.x, n_7.y) * step(n_7.z, n_7.y)), (step(n_7.x, n_7.z) * step(n_7.y, n_7.z))) * -(sign(inv))));
}
Hit roof(vec3 ro_2, vec3 rd_1, vec3 lo_1, vec3 hi_1, float s_3) {
vec3 n_1 = vec3(0.0, -1.0, 0.0);
float y_8 = (ro_2.y - lo_1.y);
float k_10 = (s_3 * rd_1.y);
vec4 f0_ = vec4(((lo_1.x + (s_3 * y_8)) - ro_2.x), ((ro_2.x - hi_1.x) + (s_3 * y_8)), ((lo_1.z + (s_3 * y_8)) - ro_2.z), ((ro_2.z - hi_1.z) + (s_3 * y_8)));
vec4 f1_ = vec4((k_10 - rd_1.x), (k_10 + rd_1.x), (k_10 - rd_1.z), (k_10 + rd_1.z));
vec4 t_4 = (-(f0_) / f1_);
bvec4 into = lessThan(f1_, vec4(0.0));
vec4 a_7 = mix(vec4(-100000.0), t_4, into);
vec4 b_4 = mix(t_4, vec4(100000.0), into);
vec2 ty_1 = ((vec2(lo_1.y, hi_1.y) - vec2(ro_2.y)) / vec2(rd_1.y));
float near = max(max(a_7.x, a_7.y), max(a_7.z, a_7.w));
float low_2 = min(ty_1.x, ty_1.y);
float t0_ = max(near, low_2);
if ((near >= low_2)) {
if ((near == a_7.x)) {
n_1 = vec3(-1.0, s_3, 0.0);
} else {
if ((near == a_7.y)) {
n_1 = vec3(1.0, s_3, 0.0);
} else {
if ((near == a_7.z)) {
n_1 = vec3(0.0, s_3, -1.0);
} else {
n_1 = vec3(0.0, s_3, 1.0);
}
}
}
}
vec3 _e106 = n_1;
return Hit(t0_, min(min(min(b_4.x, b_4.y), min(b_4.z, b_4.w)), max(ty_1.x, ty_1.y)), normalize(_e106));
}
vec3 skyline(vec2 d_5, vec3 base) {
vec3 c_11 = vec3(0.0);
int l_1 = 0;
bool local_59 = false;
c_11 = base;
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e168 = l_1;
l_1 = (_e168 + 1);
}
loop_init_2 = false;
int _e5 = l_1;
if ((_e5 < 2)) {
} else {
break;
}
{
int _e8 = l_1;
float k_11 = float(_e8);
float x_7 = ((d_5.x * (9.0 - (3.0 * k_11))) + (31.0 * k_11));
float id_5 = floor(x_7);
vec2 _e23 = hash2_(vec2(id_5, (5.0 + k_11)));
float _e37 = band((_e23.y * 0.8));
float _e43 = _group_0_binding_0_fs.look.y;
float tall_1 = (((0.055 + ((0.1 * _e23.x) * _e23.x)) + (0.02 * k_11)) + (((0.03 * _e37) * _e43) * (1.0 - k_11)));
if (!((d_5.y > tall_1))) {
local_59 = (d_5.y < -0.2);
} else {
local_59 = true;
}
bool _e58 = local_59;
if (_e58) {
continue;
}
vec2 g_4 = vec2((fract(x_7) * 9.0), (d_5.y * 105.0));
vec2 _e73 = hash2_(((floor(g_4) + vec2((id_5 * 11.0))) + vec2(k_11)));
float _e101 = day();
float _e106 = band(_e73.y);
float on_2 = ((((((step(0.66, _e73.x) * lisse(0.22, 0.34, fract(g_4.x))) * lisse(0.92, 0.8, fract(g_4.x))) * lisse(0.25, 0.4, fract(g_4.y))) * lisse(0.95, 0.8, fract(g_4.y))) * (1.0 - _e101)) * (0.2 + (0.9 * _e106)));
vec3 _e112 = c_11;
vec3 _e115 = air(0.05, 0.4);
float _e126 = day();
float _e144 = day();
vec3 _e154 = tint(_e73.y);
c_11 = mix(_e112, ((mix((_e115 * 0.62), vec3(0.05, 0.06, 0.09), ((0.3 + (0.25 * k_11)) * (1.0 - (0.75 * _e126)))) * (0.9 + (((0.16 * step(0.45, fract(g_4.x))) * step(0.45, fract(g_4.y))) * _e144))) + ((mix(vec3(1.0, 0.78, 0.45), _e154, 0.4) * on_2) * 0.34)), lisse(0.0, 0.004, (tall_1 - d_5.y)));
}
}
vec3 _e170 = c_11;
return _e170;
}
float glare(vec3 ro_3, vec3 rd_2, vec3 at, float t_1, float size_2) {
bool local_60 = false;
vec3 e_4 = (at - ro_3);
float z_1 = dot(e_4, rd_2);
if (!((z_1 < 0.0))) {
local_60 = (z_1 > (t_1 + 0.05));
} else {
local_60 = true;
}
bool _e16 = local_60;
if (_e16) {
return 0.0;
}
float d_7 = length((e_4 - (rd_2 * z_1)));
return (((size_2 / (((d_7 * d_7) * 260.0) + 0.06)) * 0.06) + ((0.3 * exp(((-(d_7) * 9.0) / max(size_2, 0.2)))) * size_2));
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec2 p = vec2(0.0);
vec3 rd = vec3(0.0);
vec3 ro = vec3(0.0);
vec3 c = vec3(0.0);
float k = 1.0;
float first = 10000.0;
float seen = 10000.0;
int pass = 0;
float best = 0.0;
int what = 0;
vec3 n = vec3(0.0);
float cover = 0.0;
int part = 0;
float rim = 0.0;
int rim_i = 0;
vec3 rim_n = vec3(0.0);
float rim_a = 0.0;
int rim_part = 0;
int i = 0;
bool local = false;
bool local_1 = false;
bool local_2 = false;
int i_1 = 0;
bool local_3 = false;
bool local_4 = false;
bool local_5 = false;
int i_2 = 0;
bool local_6 = false;
bool local_7 = false;
bool local_8 = false;
int i_3 = 0;
int j = 0;
bool local_9 = false;
bool local_10 = false;
bool local_11 = false;
bool local_12 = false;
bool local_13 = false;
bool local_14 = false;
bool local_15 = false;
vec3 s = vec3(0.0);
int i_4 = 0;
float tilt = 0.0;
bool local_16 = false;
bool local_17 = false;
vec3 back = vec3(0.0);
bool local_18 = false;
bool local_19 = false;
bool local_20 = false;
bool local_21 = false;
int i_5 = 0;
bool local_22 = false;
bool local_23 = false;
bool local_24 = false;
bool local_25 = false;
bool local_26 = false;
int i_6 = 0;
vec3 s_1 = vec3(0.0);
vec2 q = vec2(0.0);
vec3 r = vec3(0.0);
float wide = 0.0;
bool local_27 = false;
bool local_28 = false;
int i_7 = 0;
bool local_29 = false;
bool local_30 = false;
bool local_31 = false;
int i_8 = 0;
bool local_32 = false;
bool local_33 = false;
int i_9 = 0;
bool local_34 = false;
bool local_35 = false;
bool local_36 = false;
bool local_37 = false;
float d = 0.0;
int i_10 = 0;
int i_11 = 0;
bool local_38 = false;
bool local_39 = false;
vec2 _e2 = centre(in_.uv);
p = _e2;
float _e6 = p.y;
p.y = -(_e6);
float time = _group_0_binding_0_fs.time;
float turn = ((0.36 * sin((time * 0.083))) + (0.07 * sin((time * 0.21))));
float _e32 = _group_0_binding_0_fs.up.x;
float _e38 = _group_0_binding_0_fs.look.y;
float dist = ((5.75 + (0.45 * sin((time * 0.061)))) - ((0.05 * _e32) * _e38));
vec3 look = vec3((0.12 * sin((time * 0.05))), (1.8 + (0.08 * sin((time * 0.07)))), 0.3);
vec3 ro0_ = vec3((sin(turn) * dist), (1.15 + (0.35 * sin((time * 0.053)))), (0.3 - (cos(turn) * dist)));
vec3 fw = normalize((look - ro0_));
vec3 sd = normalize(cross(vec3(0.0, 1.0, 0.0), fw));
float _e80 = p.x;
float _e85 = p.y;
rd = (normalize((((fw * 1.28) + (sd * _e80)) + (cross(fw, sd) * _e85))) + vec3(1e-5, 1e-5, 1e-5));
ro = ro0_;
vec2 _e97 = sun_at(1.0);
vec3 sun_1 = normalize(vec3((_e97.x * 0.9), (max(_e97.y, 0.05) + 0.1), -0.62));
float wet = _group_0_binding_0_fs.land.w;
float _e113 = day();
float night_1 = (1.0 - _e113);
float beat = _group_0_binding_0_fs.beat;
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e1970 = pass;
pass = (_e1970 + 1);
}
loop_init_3 = false;
int _e130 = pass;
if ((_e130 < 2)) {
} else {
break;
}
{
vec3 _e133 = rd;
vec3 inv_2 = (vec3(1.0) / _e133);
best = 10000.0;
what = -1;
n = vec3(0.0);
cover = 1.0;
part = 0;
rim = 10000.0;
rim_i = 0;
rim_n = vec3(0.0);
rim_a = 0.0;
rim_part = 0;
i = 0;
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e220 = i;
i = (_e220 + 1);
}
loop_init_4 = false;
int _e161 = i;
if ((_e161 < 7)) {
} else {
break;
}
{
int _e164 = i;
Block _e165 = block(_e164);
vec3 _e166 = ro;
Hit _e175 = cube(_e166, inv_2, vec3(_e165.x0_, 0.0, _e165.z0_), vec3(_e165.x1_, _e165.tall, _e165.z1_));
float _e179 = covers((_e175.end - _e175.t));
if (!((_e175.t < 0.0))) {
local = (_e179 <= 0.0);
} else {
local = true;
}
bool _e189 = local;
if (_e189) {
continue;
}
if ((_e179 < 1.0)) {
int _e194 = what;
local_1 = (_e194 < 0);
} else {
local_1 = false;
}
bool _e198 = local_1;
if (_e198) {
float _e200 = rim;
if ((_e175.t < _e200)) {
rim = _e175.t;
int _e203 = i;
rim_i = _e203;
rim_n = _e175.n;
rim_a = _e179;
rim_part = 0;
}
}
if ((_e179 > 0.5)) {
float _e211 = best;
local_2 = (_e175.t < _e211);
} else {
local_2 = false;
}
bool _e214 = local_2;
if (_e214) {
best = _e175.t;
int _e216 = i;
what = _e216;
n = _e175.n;
part = 0;
}
}
}
float _e223 = ro.y;
float _e225 = rd.y;
float _e227 = ro.z;
float _e232 = rd.z;
if (((_e223 + ((_e225 * (1.4 - _e227)) / max(_e232, 0.1))) > 2.3)) {
i_1 = 0;
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e327 = i_1;
i_1 = (_e327 + 1);
}
loop_init_5 = false;
int _e241 = i_1;
if ((_e241 < 3)) {
} else {
break;
}
{
int _e244 = i_1;
int _e250 = i_1;
int j_3 = ((_e250 == 0) ? 0 : ((_e244 == 1) ? 2 : 3));
Block _e255 = block(j_3);
int _e256 = i_1;
float top = ((_e256 == 0) ? 0.52 : 0.4);
vec3 _e262 = ro;
vec3 _e263 = rd;
int _e281 = i_1;
Hit _e287 = roof(_e262, _e263, vec3((_e255.x0_ - 0.05), _e255.tall, (_e255.z0_ - 0.05)), vec3((_e255.x1_ + 0.05), (_e255.tall + top), (_e255.z1_ + 0.05)), ((_e281 == 0) ? 0.55 : 0.75));
float _e291 = covers((_e287.end - _e287.t));
if (!((_e287.t < 0.0))) {
local_3 = (_e291 <= 0.0);
} else {
local_3 = true;
}
bool _e301 = local_3;
if (_e301) {
continue;
}
if ((_e291 < 1.0)) {
float _e307 = rim;
local_4 = (_e287.t < _e307);
} else {
local_4 = false;
}
bool _e310 = local_4;
if (_e310) {
rim = _e287.t;
rim_i = j_3;
rim_n = _e287.n;
rim_a = _e291;
rim_part = 1;
}
if ((_e291 > 0.5)) {
float _e319 = best;
local_5 = (_e287.t < _e319);
} else {
local_5 = false;
}
bool _e322 = local_5;
if (_e322) {
best = _e287.t;
what = j_3;
n = _e287.n;
part = 1;
}
}
}
i_2 = 0;
bool loop_init_6 = true;
while(true) {
if (!loop_init_6) {
int _e390 = i_2;
i_2 = (_e390 + 1);
}
loop_init_6 = false;
int _e331 = i_2;
if ((_e331 < 3)) {
} else {
break;
}
{
int _e334 = i_2;
int _e340 = i_2;
float x_8 = ((_e340 == 0) ? -0.52 : ((_e334 == 1) ? 1.72 : -3.55));
int _e345 = i_2;
int _e351 = i_2;
float y_9 = ((_e351 == 0) ? 2.6 : ((_e345 == 1) ? 2.46 : 2.54));
vec3 _e356 = ro;
Hit _e367 = cube(_e356, inv_2, vec3((x_8 - 0.1), y_9, 0.52), vec3((x_8 + 0.1), (y_9 + 0.78), 0.72));
if ((_e367.end > _e367.t)) {
local_6 = (_e367.t > 0.0);
} else {
local_6 = false;
}
bool _e377 = local_6;
if (_e377) {
float _e381 = best;
local_7 = (_e367.t < _e381);
} else {
local_7 = false;
}
bool _e384 = local_7;
if (_e384) {
best = _e367.t;
int _e386 = i_2;
what = _e386;
n = _e367.n;
part = 2;
}
}
}
} else {
int _e392 = pass;
if (!((_e392 == 1))) {
float _e399 = ro.y;
float _e401 = rd.y;
float _e403 = ro.z;
float _e408 = rd.z;
local_8 = ((_e399 + ((_e401 * (-0.75 - _e403)) / max(_e408, 0.1))) < 0.46);
} else {
local_8 = true;
}
bool _e416 = local_8;
if (_e416) {
i_3 = 0;
bool loop_init_7 = true;
while(true) {
if (!loop_init_7) {
int _e522 = i_3;
i_3 = (_e522 + 1);
}
loop_init_7 = false;
int _e419 = i_3;
if ((_e419 < 2)) {
} else {
break;
}
{
int _e422 = i_3;
float dir = ((_e422 == 0) ? 1.0 : -1.0);
int _e428 = i_3;
int _e435 = i_3;
float x_9 = (((fract(((time * (0.05 + (0.012 * float(_e428)))) + (0.4 * float(_e435)))) - 0.5) * 22.0) * dir);
int _e446 = i_3;
float z_2 = ((_e446 == 0) ? -0.95 : -1.55);
float _e455 = _group_0_binding_0_fs.up.x;
float bump = (0.012 * _e455);
j = 0;
bool loop_init_8 = true;
while(true) {
if (!loop_init_8) {
int _e519 = j;
j = (_e519 + 1);
}
loop_init_8 = false;
int _e460 = j;
if ((_e460 < 2)) {
} else {
break;
}
{
int _e471 = j;
vec3 s_7 = ((_e471 == 0) ? vec3(0.4, 0.085, 0.16) : vec3(0.2, 0.1, 0.13));
int _e477 = j;
int _e481 = j;
vec3 m_2 = vec3((x_9 - ((dir * 0.05) * float(_e477))), (((_e481 == 0) ? 0.145 : 0.3) + bump), z_2);
vec3 _e489 = ro;
Hit _e492 = cube(_e489, inv_2, (m_2 - s_7), (m_2 + s_7));
if ((_e492.end > _e492.t)) {
local_9 = (_e492.t > 0.0);
} else {
local_9 = false;
}
bool _e502 = local_9;
if (_e502) {
float _e506 = best;
local_10 = (_e492.t < _e506);
} else {
local_10 = false;
}
bool _e509 = local_10;
if (_e509) {
best = _e492.t;
int _e511 = i_3;
int _e514 = j;
what = ((_e511 * 2) + _e514);
n = _e492.n;
part = 3;
}
}
}
}
}
}
}
float _e524 = rim;
if ((_e524 < 10000.0)) {
int _e529 = what;
if (!((_e529 < 0))) {
int _e535 = what;
int _e536 = rim_i;
if ((_e535 == _e536)) {
int _e540 = part;
int _e541 = rim_part;
local_13 = (_e540 == _e541);
} else {
local_13 = false;
}
bool _e544 = local_13;
if (_e544) {
float _e547 = best;
float _e548 = rim;
local_14 = (_e547 == _e548);
} else {
local_14 = false;
}
bool _e551 = local_14;
local_12 = _e551;
} else {
local_12 = true;
}
bool _e553 = local_12;
local_11 = _e553;
} else {
local_11 = false;
}
bool _e555 = local_11;
if (_e555) {
float _e556 = rim;
best = _e556;
int _e557 = rim_i;
what = _e557;
vec3 _e558 = rim_n;
n = _e558;
float _e559 = rim_a;
cover = _e559;
int _e560 = rim_part;
part = _e560;
}
float _e562 = ro.y;
float ground = (-(_e562) * inv_2.y);
float _e567 = rd.x;
float _e569 = rd.y;
float _e572 = rd.z;
vec2 d_8 = (vec2(_e567, _e569) / vec2(max(_e572, 0.2)));
float _e578 = rd.y;
if ((_e578 < 0.0)) {
float _e583 = best;
local_15 = (ground < _e583);
} else {
local_15 = false;
}
bool _e586 = local_15;
if (_e586) {
vec3 _e587 = ro;
vec3 _e588 = rd;
vec3 g_5 = (_e587 + (_e588 * ground));
float _e591 = px();
float _e596 = rd.y;
float f_6 = (((ground * _e591) * 1.2) / max(-(_e596), 0.05));
int _e601 = pass;
if ((_e601 == 0)) {
first = ground;
}
vec3 _e604 = ambient();
vec3 _e605 = sunlight();
vec3 light_2 = (_e604 + ((_e605 * 0.9) * sun_1.y));
float road = (lisse((-0.52 + f_6), (-0.52 - f_6), g_5.z) * lisse((-2.05 - f_6), (-2.05 + f_6), g_5.z));
vec2 tile = abs((fract((g_5.xz * 4.0)) - vec2(0.5)));
float _e639 = noise((g_5.xz * 40.0));
s = ((vec3(0.44, 0.43, 0.41) * (0.92 + (0.1 * _e639))) * (1.0 - ((0.25 * lisse(0.46, 0.5, max(tile.x, tile.y))) * lisse(0.05, 0.01, f_6))));
vec3 _e661 = s;
float _e669 = noise((g_5.xz * 55.0));
s = mix(_e661, (vec3(0.115, 0.118, 0.13) * (0.85 + (0.3 * _e669))), road);
vec3 _e676 = s;
s = mix(_e676, vec3(0.78, 0.76, 0.7), ((road * lisse((0.022 + f_6), (0.022 - f_6), abs((g_5.z + 1.26)))) * step(0.45, fract((g_5.x * 0.9)))));
vec3 _e699 = s;
s = mix(_e699, vec3(0.62, 0.6, 0.56), lisse((0.03 + f_6), (0.03 - f_6), min(abs((g_5.z + 0.52)), abs((g_5.z + 2.05)))));
vec3 _e719 = s;
s = (_e719 * (light_2 * (1.0 - (0.45 * wet))));
i_4 = 0;
bool loop_init_9 = true;
while(true) {
if (!loop_init_9) {
int _e762 = i_4;
i_4 = (_e762 + 1);
}
loop_init_9 = false;
int _e728 = i_4;
if ((_e728 < 4)) {
} else {
break;
}
{
int _e731 = i_4;
float x_10 = (-3.45 + (2.3 * float(_e731)));
vec2 e_5 = (g_5.xz - vec2(x_10, -0.62));
vec3 _e741 = s;
s = (_e741 + ((((vec3(1.0, 0.74, 0.42) * exp((-(dot(e_5, e_5)) * 1.5))) * 0.46) * night_1) * (0.7 + (0.5 * beat))));
}
}
vec3 _e764 = s;
vec3 _e770 = tint((0.5 + (0.12 * g_5.x)));
float _e783 = _group_0_binding_0_fs.energy;
s = (_e764 + (((_e770 * exp((-(max(-(g_5.z), 0.0)) * 3.2))) * night_1) * (0.05 + (0.16 * _e783))));
float shade = (lisse(0.35, 0.0, -(g_5.z)) * 0.35);
vec3 _e797 = s;
s = (_e797 * (1.0 - (shade * step(g_5.z, 0.0))));
float _e810 = noise((g_5.xz * vec2(1.3, 2.6)));
float pool = (lisse(0.46, 0.6, ((_e810 + (0.3 * wet)) - 0.1)) * wet);
float _e821 = rd.y;
float fres_1 = pow((1.0 - clamp(-(_e821), 0.0, 1.0)), 3.0);
float mirror = clamp((((0.04 + ((0.3 * wet) * (0.35 + (0.65 * road)))) + (0.5 * pool)) * (0.25 + (0.95 * fres_1))), 0.0, 0.85);
float _e860 = noise(((g_5.xz * vec2(9.0, 5.0)) + vec2(0.0, (time * 0.6))));
tilt = (((_e860 - 0.5) * 0.03) * (1.0 - (0.6 * pool)));
float _e874 = _group_0_binding_0_fs.sky.z;
if ((_e874 > 0.05)) {
local_16 = (ground < 12.0);
} else {
local_16 = false;
}
bool _e882 = local_16;
if (_e882) {
vec2 r_5 = (g_5.xz * 7.0);
vec2 id_6 = floor(r_5);
vec2 _e887 = hash2_(id_6);
float t_5 = fract(((time * 1.5) + (_e887.x * 7.0)));
float l_3 = length(((fract(r_5) - vec2(0.5)) - ((_e887 - vec2(0.5)) * 0.3)));
float _e922 = _group_0_binding_0_fs.sky.z;
float ring = ((exp(-(pow(((l_3 - (t_5 * 0.38)) * 28.0), 2.0))) * (1.0 - t_5)) * step(_e887.y, _e922));
float _e925 = tilt;
tilt = (_e925 + (ring * 0.06));
vec3 _e929 = s;
s = (_e929 + (((vec3(0.5, 0.55, 0.62) * ring) * 0.16) * light_2));
}
vec3 _e939 = c;
float _e940 = k;
vec3 _e941 = s;
c = (_e939 + ((_e940 * _e941) * (1.0 - mirror)));
float _e947 = k;
k = (_e947 * mirror);
int _e949 = pass;
if (!((_e949 == 1))) {
float _e955 = k;
local_17 = (_e955 < 0.05);
} else {
local_17 = true;
}
bool _e959 = local_17;
if (_e959) {
k = 0.0;
break;
}
ro = (g_5 + vec3(0.0, 0.002, 0.0));
float _e967 = rd.x;
float _e968 = tilt;
float _e971 = rd.y;
float _e973 = tilt;
float _e979 = rd.z;
rd = (normalize(vec3((_e967 + _e968), (-(_e971) + (abs(_e973) * 0.5)), _e979)) + vec3(1e-5, 1e-5, 1e-5));
continue;
}
back = vec3(0.0);
int _e990 = what;
if (!((_e990 < 0))) {
float _e996 = cover;
local_18 = (_e996 < 1.0);
} else {
local_18 = true;
}
bool _e1000 = local_18;
if (_e1000) {
vec3 _e1008 = heaven(vec2((d_8.x * 0.92), d_8.y), 1.1, 0.0);
vec3 _e1009 = rainbow(d_8);
back = (_e1008 + (_e1009 * step(0.0, d_8.y)));
int _e1015 = pass;
float show = ((_e1015 == 0) ? 1.0 : 0.0);
float _e1021 = day();
if ((_e1021 > 0.3)) {
float _e1029 = _group_0_binding_0_fs.sky.z;
local_19 = (_e1029 < 0.3);
} else {
local_19 = false;
}
bool _e1033 = local_19;
if (_e1033) {
local_20 = (show > 0.0);
} else {
local_20 = false;
}
bool _e1039 = local_20;
if (_e1039) {
float _e1056 = _group_0_binding_0_fs.bass;
vec2 at_1 = vec2(((fract((time * 0.009)) - 0.5) * 3.6), ((0.4 + (0.03 * sin((time * 0.4)))) + (0.012 * _e1056)));
vec2 e_6 = (d_8 - at_1);
float l_4 = length((e_6 * vec2(1.0, 0.9)));
float r_6 = (0.082 * (1.0 + (0.05 * beat)));
if ((abs(e_6.x) < 0.12)) {
local_21 = (e_6.y > -0.19);
} else {
local_21 = false;
}
bool _e1083 = local_21;
if (_e1083) {
float lobe = (e_6.x / sqrt(max(((r_6 * r_6) - ((e_6.y * e_6.y) * 0.81)), 1e-5)));
vec4 _e1098 = _group_0_binding_0_fs.accent;
vec4 _e1102 = _group_0_binding_0_fs.second;
vec3 _e1120 = ambient();
vec3 _e1123 = sunlight();
vec3 col = (mix(((fract(((asin(clamp(lobe, -1.0, 1.0)) * 1.59) + 0.25)) < 0.5) ? _e1102.xyz : _e1098.xyz), vec3(1.0), 0.12) * ((_e1120 * 1.1) + (_e1123 * 0.75)));
float throat = max(((abs(e_6.x) - 0.03) - ((e_6.y + 0.1) * 0.75)), max((e_6.y + 0.055), (-(e_6.y) - 0.105)));
vec3 _e1147 = back;
back = mix(_e1147, col, lisse(0.002, -0.002, min((l_4 - r_6), throat)));
vec3 _e1154 = back;
float _e1167 = box((e_6 + vec2(0.0, 0.142)), vec2(0.016, 0.012), 0.002);
back = mix(_e1154, vec3(0.33, 0.2, 0.11), lisse(0.002, -0.001, _e1167));
vec3 _e1172 = back;
back = mix(_e1172, vec3(0.12), ((lisse(0.0022, 0.0, abs(((abs(e_6.x) - 0.014) - ((e_6.y + 0.13) * 0.45)))) * step(e_6.y, -0.1)) * step(-0.132, e_6.y)));
}
i_5 = 0;
bool loop_init_10 = true;
while(true) {
if (!loop_init_10) {
int _e1293 = i_5;
i_5 = (_e1293 + 1);
}
loop_init_10 = false;
int _e1200 = i_5;
if ((_e1200 < 6)) {
} else {
break;
}
{
int _e1203 = i_5;
float j_4 = float(_e1203);
int _e1217 = i_5;
vec2 q_14 = (d_8 - vec2((((1.7 - (fract(((time * 0.021) + 0.3)) * 3.6)) + (0.075 * j_4)) - ((0.02 * float((_e1217 % 2))) * j_4)), ((0.37 + (0.035 * abs((j_4 - 2.5)))) + (0.02 * sin(((time * 0.7) + j_4))))));
if (!((abs(q_14.x) > 0.03))) {
local_22 = (abs(q_14.y) > 0.03);
} else {
local_22 = true;
}
bool _e1253 = local_22;
if (_e1253) {
continue;
}
float _e1264 = _group_0_binding_0_fs.beat;
float flap = (0.5 + ((0.9 * sin(((time * 9.0) + (j_4 * 1.3)))) * (0.4 + _e1264)));
vec3 _e1270 = back;
back = mix(_e1270, vec3(0.1, 0.11, 0.15), (lisse(0.0032, 0.0012, abs(((q_14.y - (abs(q_14.x) * flap)) + 0.004))) * step(abs(q_14.x), 0.02)));
}
}
}
if ((night_1 > 0.6)) {
float _e1302 = _group_0_binding_0_fs.sky.y;
local_23 = (_e1302 < 0.6);
} else {
local_23 = false;
}
bool _e1306 = local_23;
if (_e1306) {
float _e1311 = _group_0_binding_0_fs.energy;
local_24 = (_e1311 > 0.35);
} else {
local_24 = false;
}
bool _e1315 = local_24;
if (_e1315) {
float _e1318 = since();
local_25 = (_e1318 < 2.2);
} else {
local_25 = false;
}
bool _e1322 = local_25;
if (_e1322) {
local_26 = (show > 0.0);
} else {
local_26 = false;
}
bool _e1328 = local_26;
if (_e1328) {
i_6 = 0;
bool loop_init_11 = true;
while(true) {
if (!loop_init_11) {
int _e1466 = i_6;
i_6 = (_e1466 + 1);
}
loop_init_11 = false;
int _e1331 = i_6;
if ((_e1331 < 3)) {
} else {
break;
}
{
float _e1337 = _group_0_binding_0_fs.eye.x;
int _e1340 = i_6;
vec2 _e1345 = hash2_(vec2(((_e1337 * 3.0) + float(_e1340)), 91.0));
float _e1346 = since();
int _e1347 = i_6;
float t_6 = (_e1346 - (0.22 * float(_e1347)));
if ((t_6 < 0.0)) {
continue;
}
vec2 at_2 = vec2(((_e1345.x - 0.5) * 1.7), (0.36 + (0.14 * _e1345.y)));
vec2 e_7 = ((d_8 - at_2) + vec2(0.0, ((0.05 * t_6) * t_6)));
float l_5 = length(e_7);
float r_7 = (0.26 * (1.0 - exp((-(t_6) * 2.6))));
if ((l_5 > (r_7 + 0.05))) {
continue;
}
float a_8 = ((atan(e_7.y, e_7.x) / TAU) * 26.0);
float id_7 = floor(a_8);
int _e1392 = i_6;
float _e1397 = _group_0_binding_0_fs.eye.x;
vec2 _e1400 = hash2_(vec2(id_7, (float(_e1392) + _e1397)));
float dot_ = length(vec2(((((fract(a_8) - 0.5) / 26.0) * TAU) * l_5), (l_5 - (r_7 * (0.55 + (0.45 * _e1400.x))))));
float tail = ((lisse(0.004, 0.0, (((abs((fract(a_8) - 0.5)) / 26.0) * TAU) * l_5)) * lisse((r_7 * 0.2), r_7, l_5)) * step(l_5, (r_7 * (0.55 + (0.45 * _e1400.x)))));
vec3 _e1442 = back;
vec3 _e1444 = hue(_e1345.x);
vec3 _e1446 = tint(_e1400.y);
back = (_e1442 + ((mix(_e1444, _e1446, 0.4) * ((exp((-(dot_) * 170.0)) * 1.6) + (tail * 0.35))) * exp((-(t_6) * 1.5))));
}
}
}
vec3 _e1468 = back;
vec3 _e1469 = skyline(d_8, _e1468);
back = _e1469;
}
int _e1470 = pass;
if ((_e1470 == 1)) {
float _e1473 = best;
seen = _e1473;
} else {
int _e1474 = what;
if ((_e1474 >= 0)) {
float _e1477 = best;
first = _e1477;
}
}
int _e1478 = what;
if ((_e1478 < 0)) {
vec3 _e1481 = c;
float _e1482 = k;
vec3 _e1483 = back;
c = (_e1481 + (_e1482 * _e1483));
k = 0.0;
break;
}
vec3 _e1487 = ro;
vec3 _e1488 = rd;
float _e1489 = best;
vec3 hit = (_e1487 + (_e1488 * _e1489));
float _e1492 = best;
float _e1493 = px();
vec3 _e1497 = rd;
vec3 _e1498 = n;
float f_7 = (((_e1492 * _e1493) * 1.1) / max(abs(dot(_e1497, _e1498)), 0.22));
vec3 _e1504 = n;
float lam = max(dot(_e1504, sun_1), 0.0);
vec3 _e1508 = ambient();
float _e1510 = n.y;
vec3 _e1516 = sunlight();
vec3 light_3 = ((_e1508 * (0.75 + (0.25 * _e1510))) + ((_e1516 * lam) * 1.05));
s_1 = vec3(0.0);
int _e1524 = part;
if ((_e1524 == 0)) {
int _e1527 = what;
Block _e1528 = block(_e1527);
float _e1530 = n.y;
if ((abs(_e1530) > 0.5)) {
s_1 = (vec3(0.3, 0.3, 0.32) * light_3);
} else {
float _e1540 = n.z;
bool front_1 = (abs(_e1540) > 0.5);
q = vec2(0.0);
r = vec3(0.0);
wide = 0.0;
if (front_1) {
q = vec2((hit.x - _e1528.x0_), hit.y);
float _e1556 = rd.x;
float _e1558 = rd.y;
float _e1560 = rd.z;
r = vec3(_e1556, _e1558, _e1560);
wide = (_e1528.x1_ - _e1528.x0_);
} else {
wide = (_e1528.z1_ - _e1528.z0_);
float _e1569 = n.x;
if ((_e1569 > 0.0)) {
q = vec2((hit.z - _e1528.z0_), hit.y);
float _e1578 = rd.z;
float _e1580 = rd.y;
float _e1582 = rd.x;
r = vec3(_e1578, _e1580, -(_e1582));
} else {
q = vec2((_e1528.z1_ - hit.z), hit.y);
float _e1591 = rd.z;
float _e1594 = rd.y;
float _e1596 = rd.x;
r = vec3(-(_e1591), _e1594, _e1596);
}
}
int _e1598 = what;
vec2 _e1599 = q;
vec3 _e1600 = r;
float _e1601 = wide;
vec3 _e1602 = facade(_e1598, _e1528, front_1, _e1599, _e1600, _e1601, f_7, lam);
s_1 = _e1602;
int _e1603 = what;
if ((_e1603 == 0)) {
local_27 = front_1;
} else {
local_27 = false;
}
bool _e1609 = local_27;
if (_e1609) {
vec2 _e1610 = q;
vec3 _e1611 = r;
float _e1614 = r.z;
vec3 _e1620 = ambient();
vec3 _e1621 = sunlight();
vec4 _e1624 = balcony((_e1610 - ((_e1611.xy / vec2(_e1614)) * 0.1)), _e1528, f_7, (_e1620 + (_e1621 * lam)));
vec3 _e1625 = s_1;
float _e1627 = q.y;
float _e1646 = q.y;
s_1 = (_e1625 * (1.0 - ((0.28 * lisse(0.0, 0.08, (0.1 - fract((((_e1627 - _e1528.base) / 0.466) + 0.2))))) * step((_e1528.base + 0.3), _e1646))));
vec3 _e1652 = s_1;
s_1 = mix(_e1652, _e1624.xyz, _e1624.w);
}
vec3 _e1656 = s_1;
int _e1668 = what;
vec3 _e1670 = plaster(_e1668, 0.5);
s_1 = (_e1656 + ((((vec3(0.42, 0.3024, 0.168) * exp((-(hit.y) * 1.3))) * night_1) * _e1670) * (0.6 + (0.5 * beat))));
}
} else {
int _e1678 = part;
if ((_e1678 == 1)) {
int _e1681 = what;
Block _e1682 = block(_e1681);
float _e1692 = n.z;
vec2 e_8 = ((abs(_e1692) > 0.3) ? vec2((hit.x - _e1682.x0_), hit.y) : vec2(hit.z, hit.y));
vec2 v_3 = vec2(((e_8.x * 13.0) + (0.5 * floor((e_8.y * 26.0)))), (e_8.y * 26.0));
float _e1716 = hash(floor(v_3));
vec3 _e1737 = sunlight();
s_1 = ((((vec3(0.23, 0.26, 0.31) * (0.8 + ((0.35 * _e1716) * lisse(0.02, 0.006, f_7)))) * (1.0 - (0.25 * lisse(0.85, 1.0, fract(v_3.y))))) * light_3) + (_e1737 * 0.03));
vec3 _e1741 = s_1;
vec3 _e1744 = air(0.8, 0.4);
s_1 = mix(_e1741, (_e1744 * 0.8), (0.25 * wet));
int _e1750 = what;
if ((_e1750 == 0)) {
float _e1756 = n.z;
local_28 = (_e1756 < -0.3);
} else {
local_28 = false;
}
bool _e1760 = local_28;
if (_e1760) {
float x_11 = ((e_8.x / 1.9) * 3.0);
vec2 id_8 = vec2((floor(x_11) + 700.0), 3.0);
vec2 o_4 = vec2(((fract(x_11) - 0.5) * 0.633), ((hit.y - _e1682.tall) - 0.2));
float _e1786 = box(o_4, vec2(0.105, 0.115), 0.004);
Lamp _e1793 = lamp_of(id_8, vec2(floor(x_11), 5.0), vec2(3.0, 6.0));
float hat = max((((abs(o_4.x) * 0.55) + o_4.y) - 0.195), (-(o_4.y) + 0.105));
vec3 _e1807 = s_1;
s_1 = mix(_e1807, (vec3(0.8, 0.77, 0.7) * light_3), lisse((0.022 + f_7), (0.022 - f_7), _e1786));
vec3 _e1819 = s_1;
s_1 = mix(_e1819, (vec3(0.17, 0.19, 0.23) * light_3), lisse(f_7, -(f_7), hat));
float bar_1 = min(abs(o_4.x), abs((o_4.y - 0.02)));
vec3 _e1835 = s_1;
vec3 _e1847 = ambient();
vec3 _e1853 = air(0.5, 0.5);
float _e1854 = day();
s_1 = mix(_e1835, mix((((_e1793.c * _e1793.k) * (0.75 + ((0.25 * o_4.y) / 0.115))) + (_e1847 * 0.12)), _e1853, (0.12 + (0.22 * _e1854))), lisse(f_7, -(f_7), _e1786));
vec3 _e1863 = s_1;
s_1 = mix(_e1863, (vec3(0.8, 0.77, 0.7) * light_3), (lisse((0.006 + f_7), (0.006 - f_7), bar_1) * step(_e1786, 0.0)));
}
} else {
int _e1878 = part;
if ((_e1878 == 2)) {
s_1 = ((vec3(0.52, 0.27, 0.2) * (0.85 + (0.25 * step(0.5, fract((hit.y * 20.0)))))) * light_3);
} else {
int _e1897 = what;
vec3 _e1901 = tint(float((_e1897 / 2)));
vec3 paint_1 = mix(_e1901, vec3(0.9), 0.12);
vec3 _e1911 = air(0.7, 0.5);
s_1 = (((paint_1 * light_3) * 0.9) + (_e1911 * 0.16));
int _e1915 = what;
if (((_e1915 % 2) == 1)) {
vec3 _e1926 = air(0.6, 0.5);
s_1 = mix(vec3(0.05, 0.06, 0.08), _e1926, 0.45);
}
if ((hit.y < 0.09)) {
s_1 = vec3(0.03);
}
}
}
}
float _e1934 = cover;
if ((_e1934 < 1.0)) {
vec3 _e1937 = back;
vec3 _e1938 = s_1;
float _e1939 = cover;
s_1 = mix(_e1937, _e1938, _e1939);
}
float _e1941 = best;
float _e1943 = best;
float _e1948 = _group_0_binding_0_fs.sky.z;
float mist = (1.0 - exp(((-(_e1941) * _e1943) * (0.0012 + (0.01 * _e1948)))));
vec3 _e1957 = c;
float _e1958 = k;
vec3 _e1959 = s_1;
vec3 _e1962 = air(0.1, 0.5);
c = (_e1957 + (_e1958 * mix(_e1959, _e1962, (mist * 0.55))));
k = 0.0;
break;
}
}
float _e1975 = p.x;
float _e1980 = p.y;
vec3 rd0_ = normalize((((fw * 1.28) + (sd * _e1975)) + (cross(fw, sd) * _e1980)));
vec3 _e1984 = ambient();
vec3 _e1985 = sunlight();
vec3 light0_ = (_e1984 + (_e1985 * 0.75));
float row_1 = (ro0_.y + ((rd0_.y * (-0.4 - ro0_.z)) / rd0_.z));
if ((row_1 < 1.75)) {
bool loop_init_12 = true;
while(true) {
if (!loop_init_12) {
int _e2141 = i_7;
i_7 = (_e2141 + 1);
}
loop_init_12 = false;
int _e2002 = i_7;
if ((_e2002 < 4)) {
} else {
break;
}
{
int _e2005 = i_7;
float x_12 = (-3.45 + (2.3 * float(_e2005)));
vec3 post = vec3(x_12, 0.0, -0.44);
float t_7 = ((post.z - ro0_.z) / rd0_.z);
vec3 h_8 = (ro0_ + (rd0_ * t_7));
float _e2021 = px();
float f_8 = (t_7 * _e2021);
if ((abs((h_8.x - x_12)) < 0.2)) {
local_29 = (h_8.y > 0.0);
} else {
local_29 = false;
}
bool _e2034 = local_29;
if (_e2034) {
local_30 = (h_8.y < 1.3);
} else {
local_30 = false;
}
bool _e2041 = local_30;
if (_e2041) {
float stem = max(((abs((h_8.x - x_12)) - 0.011) - (0.008 * step(h_8.y, 0.16))), (h_8.y - 1.12));
float _e2067 = box(vec2((h_8.x - x_12), (h_8.y - 1.17)), vec2(0.036, 0.055), 0.006);
vec3 _e2068 = c;
c = mix(_e2068, (vec3(0.045, 0.05, 0.06) * (vec3(0.6) + light0_)), lisse(f_8, -(f_8), min(stem, _e2067)));
vec3 _e2081 = c;
float _e2086 = day();
float _e2107 = box(vec2((h_8.x - x_12), (h_8.y - 1.165)), vec2(0.026, 0.038), 0.004);
c = mix(_e2081, (vec3(1.0, 0.8, 0.5) * ((0.3 * _e2086) + (night_1 * (0.9 + (0.3 * beat))))), lisse(f_8, -(f_8), _e2107));
}
if ((night_1 > 0.02)) {
local_31 = (abs((h_8.x - x_12)) < 0.9);
} else {
local_31 = false;
}
bool _e2120 = local_31;
if (_e2120) {
vec3 _e2121 = c;
float _e2134 = glare(ro0_, rd0_, vec3(x_12, 1.165, -0.44), 99.0, (0.55 + (0.25 * beat)));
c = (_e2121 + (((vec3(1.0, 0.7, 0.38) * _e2134) * night_1) * 0.75));
}
}
}
}
if ((row_1 < 1.7)) {
bool loop_init_13 = true;
while(true) {
if (!loop_init_13) {
int _e2368 = i_8;
i_8 = (_e2368 + 1);
}
loop_init_13 = false;
int _e2147 = i_8;
if ((_e2147 < 4)) {
} else {
break;
}
{
int _e2150 = i_8;
int _e2156 = i_8;
int _e2161 = i_8;
float x_13 = ((_e2161 == 0) ? -2.2 : ((_e2156 == 1) ? 2.34 : ((_e2150 == 2) ? -4.45 : 4.55)));
float t_8 = ((-0.36 - ro0_.z) / rd0_.z);
vec3 h_9 = (ro0_ + (rd0_ * t_8));
float _e2173 = px();
float f_9 = (t_8 * _e2173);
vec2 o_5 = vec2((h_9.x - x_13), (h_9.y - 0.98));
if (!((abs(o_5.x) > 0.48))) {
local_32 = (h_9.y < 0.0);
} else {
local_32 = true;
}
bool _e2192 = local_32;
if (!(_e2192)) {
local_33 = (o_5.y > 0.62);
} else {
local_33 = true;
}
bool _e2200 = local_33;
if (_e2200) {
continue;
}
float trunk = max(((abs(o_5.x) - 0.022) - (0.02 * lisse(0.3, 0.0, h_9.y))), max((h_9.y - 0.85), -(h_9.y)));
vec3 _e2219 = c;
c = mix(_e2219, (vec3(0.2, 0.13, 0.08) * light0_), lisse(f_9, -(f_9), trunk));
float _e2238 = _group_0_binding_0_fs.bass;
float _e2245 = _group_0_binding_0_fs.sky.z;
vec2 sway_1 = (vec2((((0.022 * sin(((time * 1.3) + (x_13 * 3.0)))) * (0.4 + _e2238)) + (0.02 * _e2245)), 0.0) * (o_5.y + 0.5));
vec2 q_15 = (o_5 - sway_1);
float _e2262 = noise(((q_15 * 9.0) + vec2((x_13 * 5.0))));
float _e2269 = noise(((q_15 * 27.0) + vec2((x_13 * 9.0))));
float _e2276 = noise(((q_15 * 66.0) + vec2(x_13)));
float n2_ = ((0.62 * _e2269) + (0.38 * _e2276));
float r_8 = ((((length((q_15 * vec2(1.0, 0.86))) - 0.33) - (0.15 * (_e2262 - 0.5))) - (0.07 * (n2_ - 0.5))) - (0.012 * beat));
if ((r_8 > f_9)) {
continue;
}
float a_9 = (clamp((0.5 - ((r_8 / f_9) * 0.5)), 0.0, 1.0) * step(0.16, (n2_ + (0.55 * lisse(0.0, -0.1, r_8)))));
vec3 leaf = mix(vec3(0.1, 0.24, 0.09), vec3(0.36, 0.5, 0.16), clamp((((0.45 + (0.9 * q_15.y)) + (0.7 * (n2_ - 0.5))) + (0.35 * dot(normalize((q_15 + vec2(0.0001))), vec2(sun_1.x, 0.7)))), 0.0, 1.0));
vec3 _e2351 = c;
c = mix(_e2351, (leaf * (light0_ + (((vec3(1.0, 0.7, 0.4) * night_1) * 0.14) * lisse(0.35, -0.3, q_15.y)))), a_9);
}
}
}
if ((row_1 < 0.56)) {
bool loop_init_14 = true;
while(true) {
if (!loop_init_14) {
int _e2606 = i_9;
i_9 = (_e2606 + 1);
}
loop_init_14 = false;
int _e2374 = i_9;
if ((_e2374 < 5)) {
} else {
break;
}
{
int _e2377 = i_9;
float j_5 = float(_e2377);
vec2 _e2381 = hash2_(vec2(j_5, 55.0));
float dir_1 = ((_e2381.x > 0.5) ? 1.0 : -1.0);
float x_14 = ((dir_1 * (fract((((time * (0.017 + (0.007 * _e2381.y))) + _e2381.y) + (j_5 * 0.2))) - 0.5)) * 12.0);
float z_3 = (-0.3 - ((0.05 * j_5) * 0.5));
float t_9 = ((z_3 - ro0_.z) / rd0_.z);
vec3 h_10 = (ro0_ + (rd0_ * t_9));
float _e2417 = px();
float f_10 = (t_9 * _e2417);
vec2 q_16 = (vec2(((h_10.x - x_14) * dir_1), h_10.y) / vec2(1.3));
if (!((abs(q_16.x) > 0.14))) {
local_34 = (q_16.y < 0.0);
} else {
local_34 = true;
}
bool _e2438 = local_34;
if (!(_e2438)) {
local_35 = (q_16.y > 0.36);
} else {
local_35 = true;
}
bool _e2446 = local_35;
if (_e2446) {
continue;
}
float _e2450 = _group_0_binding_0_fs.go.x;
float step_ = (sin(((_e2450 * 1.1) + (j_5 * 2.0))) * 0.045);
float _e2462 = _group_0_binding_0_fs.go.x;
float _e2475 = _group_0_binding_0_fs.up.x;
float hop_1 = ((0.01 * abs(cos(((_e2462 * 1.1) + (j_5 * 2.0))))) + (0.012 * _e2475));
vec2 b_5 = (q_16 - vec2(0.0, hop_1));
vec3 _e2483 = hue(_e2381.x);
vec3 coat = ((mix(_e2483, vec3(0.35), 0.5) * light0_) + ((vec3(1.0, 0.7, 0.4) * night_1) * 0.05));
float _e2502 = seg(b_5, vec2(0.0, 0.1), vec2(step_, 0.0));
float _e2509 = seg(b_5, vec2(0.0, 0.1), vec2(-(step_), 0.0));
float legs_1 = (min(_e2502, _e2509) - 0.01);
float _e2519 = seg(b_5, vec2(0.0, 0.115), vec2(0.004, 0.185));
float body_2 = (_e2519 - 0.027);
float head_1 = (length((b_5 - vec2(0.006, 0.243))) - 0.0235);
float s_8 = (f_10 / 1.3);
vec3 _e2531 = c;
c = mix(_e2531, (vec3(0.1, 0.11, 0.16) * light0_), lisse(s_8, -(s_8), legs_1));
vec3 _e2540 = c;
c = mix(_e2540, coat, lisse(s_8, -(s_8), body_2));
vec3 _e2544 = c;
c = mix(_e2544, (vec3(0.7, 0.5, 0.38) * light0_), lisse(s_8, -(s_8), head_1));
float _e2556 = _group_0_binding_0_fs.sky.z;
float open_1 = lisse(0.08, 0.35, _e2556);
if ((open_1 > 0.0)) {
vec2 e_9 = (b_5 - vec2(0.012, 0.262));
float dome = max((length((e_9 * vec2(1.0, 1.35))) - (0.092 * open_1)), -(e_9.y));
vec3 _e2577 = c;
vec3 _e2579 = hue(_e2381.y);
c = mix(_e2577, ((_e2579 * 0.8) * light0_), lisse(s_8, -(s_8), dome));
vec3 _e2586 = c;
c = mix(_e2586, vec3(0.08), ((lisse((0.0022 + s_8), (0.0022 - s_8), abs(e_9.x)) * step(e_9.y, 0.06)) * step(-0.09, e_9.y)));
}
}
}
}
{
float t_10 = ((0.42 - ro0_.z) / rd0_.z);
vec3 h_11 = (ro0_ + (rd0_ * t_10));
vec2 q_17 = ((h_11.xy - vec2(0.3, 3.48)) / vec2(0.27));
if ((dot(q_17, q_17) < 9.0)) {
float _e2626 = px();
float f_11 = ((t_10 * _e2626) / 0.27);
float _e2632 = _group_0_binding_0_fs.beat;
float _e2645 = _group_0_binding_0_fs.look.y;
float on_3 = (((0.3 + (0.85 * _e2632)) * (0.25 + (0.75 * night_1))) * _e2645);
float _e2649 = quaver((q_17 * 1.35));
float note = (abs(_e2649) / 1.35);
float ring_1 = abs((length(q_17) - 1.0));
float post_1 = max((abs((abs(q_17.x) - 0.5)) - 0.02), max((q_17.y + 0.86), (-(q_17.y) - 1.5)));
vec3 _e2673 = c;
c = mix(_e2673, (vec3(0.06) * (vec3(0.5) + light0_)), lisse(f_11, -(f_11), post_1));
float a_10 = lisse((0.045 + f_11), (0.045 - f_11), ring_1);
float b_6 = lisse((0.03 + f_11), (0.03 - f_11), note);
vec3 _e2693 = c;
c = mix(_e2693, (vec3(0.24) * light0_), (max(a_10, b_6) * (1.0 - (0.8 * night_1))));
vec3 _e2704 = c;
vec4 _e2707 = _group_0_binding_0_fs.accent;
vec4 _e2719 = _group_0_binding_0_fs.second;
c = (_e2704 + ((((_e2707.xyz * (a_10 + (0.4 * exp((-(ring_1) * 5.0))))) + (_e2719.xyz * (b_6 + (0.35 * exp((-(note) * 6.0)))))) + (vec3(0.6) * max(lisse((0.02 + f_11), (0.02 - f_11), ring_1), lisse((0.012 + f_11), (0.012 - f_11), note)))) * on_3));
}
}
{
float t_11 = ((0.62 - ro0_.z) / rd0_.z);
vec3 h_12 = (ro0_ + (rd0_ * t_11));
vec2 q_18 = ((h_12.xy - vec2(1.36, 2.855)) / vec2(0.42));
if ((abs(q_18.x) < 0.5)) {
local_36 = (q_18.y > -0.02);
} else {
local_36 = false;
}
bool _e2772 = local_36;
if (_e2772) {
local_37 = (q_18.y < 0.62);
} else {
local_37 = false;
}
bool _e2779 = local_37;
if (_e2779) {
float _e2780 = px();
float f_12 = ((t_11 * _e2780) / 0.42);
float _e2786 = _group_0_binding_0_fs.time;
float look_1 = (0.018 * sin((_e2786 * 0.6)));
float _e2797 = _group_0_binding_0_fs.up.x;
vec2 head_2 = (q_18 - vec2((0.075 + look_1), (0.255 + (0.012 * _e2797))));
vec2 e_10 = vec2(abs(head_2.x), head_2.y);
float _e2825 = seg(q_18, vec2(0.035, 0.1), vec2(0.065, 0.2));
d = min((length(((q_18 - vec2(0.0, 0.085)) * vec2(1.0, 0.82))) - 0.085), (_e2825 - 0.05));
float _e2830 = d;
d = min(_e2830, (length((head_2 * vec2(1.0, 1.12))) - 0.062));
float _e2839 = d;
d = min(_e2839, max(dot((e_10 - vec2(0.04, 0.085)), vec2(0.8, 0.6)), max((-(e_10.y) + 0.03), (0.022 - e_10.x))));
float w_3 = (q_18.x + 0.08);
float _e2872 = _group_0_binding_0_fs.go.x;
vec2 tail_1 = vec2(w_3, ((q_18.y - 0.03) - ((0.16 * lisse(0.0, -0.26, w_3)) * (0.35 + (0.65 * sin((_e2872 * 0.7854)))))));
float _e2883 = d;
d = min(_e2883, max((abs(tail_1.y) - 0.017), max(w_3, (-(w_3) - 0.26))));
vec3 _e2894 = c;
float _e2903 = d;
c = mix(_e2894, (vec3(0.05, 0.045, 0.055) + (light0_ * 0.1)), lisse(f_12, -(f_12), _e2903));
float eye = (length(vec2((abs((head_2.x - 0.006)) - 0.026), (head_2.y - 0.004))) - 0.0105);
vec3 _e2919 = c;
c = mix(_e2919, (vec3(0.75, 0.95, 0.3) * (0.55 + (0.6 * night_1))), (lisse(f_12, -(f_12), eye) * step(0.03, fract((time * 0.23)))));
}
}
if ((row_1 < 0.9)) {
bool loop_init_15 = true;
while(true) {
if (!loop_init_15) {
int _e3024 = i_10;
i_10 = (_e3024 + 1);
}
loop_init_15 = false;
int _e2942 = i_10;
if ((_e2942 < 2)) {
} else {
break;
}
{
int _e2945 = i_10;
float dir_2 = ((_e2945 == 0) ? 1.0 : -1.0);
int _e2951 = i_10;
int _e2958 = i_10;
float x_15 = (((fract(((time * (0.05 + (0.012 * float(_e2951)))) + (0.4 * float(_e2958)))) - 0.5) * 22.0) * dir_2);
int _e2969 = i_10;
float z_4 = ((_e2969 == 0) ? -0.95 : -1.55);
vec3 _e2975 = c;
float _e2987 = first;
float _e2989 = glare(ro0_, rd0_, vec3((x_15 + (dir_2 * 0.41)), 0.15, (z_4 - 0.1)), _e2987, 0.42);
float _e2994 = _group_0_binding_0_fs.sky.z;
float _e3012 = first;
float _e3014 = glare(ro0_, rd0_, vec3((x_15 - (dir_2 * 0.41)), 0.16, (z_4 - 0.1)), _e3012, 0.24);
c = (_e2975 + ((((vec3(1.0, 0.92, 0.74) * _e2989) * (night_1 + (0.25 * _e2994))) * 0.9) + (((vec3(1.0, 0.1, 0.06) * _e3014) * (night_1 + 0.2)) * 0.8)));
}
}
}
bool loop_init_16 = true;
while(true) {
if (!loop_init_16) {
int _e3158 = i_11;
i_11 = (_e3158 + 1);
}
loop_init_16 = false;
int _e3028 = i_11;
if ((_e3028 < 2)) {
} else {
break;
}
{
int _e3039 = i_11;
vec3 at_3 = ((_e3039 == 0) ? vec3(-0.52, 3.4, 0.62) : vec3(1.72, 3.26, 0.62));
float t_12 = ((at_3.z - ro0_.z) / rd0_.z);
vec2 h_13 = ((ro0_.xy + (rd0_.xy * t_12)) - at_3.xy);
if (!((h_13.y < 0.0))) {
local_38 = (h_13.y > 1.3);
} else {
local_38 = true;
}
bool _e3064 = local_38;
if (!(_e3064)) {
local_39 = (abs((h_13.x - (0.2 * h_13.y))) > 0.5);
} else {
local_39 = true;
}
bool _e3077 = local_39;
if (_e3077) {
continue;
}
float w_4 = (0.05 + (0.2 * h_13.y));
float mid_1 = ((0.16 * h_13.y) + ((0.09 * sin(((h_13.y * 5.0) - (time * 0.9)))) * h_13.y));
int _e3110 = i_11;
float _e3116 = noise((vec2((((h_13.x - mid_1) / w_4) * 1.3), ((h_13.y * 5.0) - (time * 1.1))) + vec2((float(_e3110) * 7.0))));
float _e3136 = _group_0_binding_0_fs.up.x;
float a_11 = (((lisse(1.0, 0.2, (abs((h_13.x - mid_1)) / w_4)) * lisse(0.3, 0.75, _e3116)) * lisse(1.3, 0.2, h_13.y)) * (0.2 + (0.45 * _e3136)));
vec3 _e3142 = c;
vec3 _e3147 = ambient();
vec3 _e3148 = sunlight();
c = mix(_e3142, ((vec3(0.72, 0.74, 0.78) * (_e3147 + (_e3148 * 0.6))) + vec3(0.02)), a_11);
}
}
vec3 _e3160 = c;
float _e3162 = p.x;
float _e3164 = p.y;
vec3 _e3167 = rained(_e3160, vec2(_e3162, -(_e3164)));
c = _e3167;
vec3 _e3168 = c;
c = (_e3168 * (1.0 + (0.03 * beat)));
vec3 _e3174 = c;
float _e3175 = day();
vec3 _e3180 = film((_e3174 * mix(1.75, 1.6, _e3175)));
float _e3183 = vignette(in_.uv, 0.32);
vec4 _e3186 = dither((_e3180 * _e3183), in_.uv);
_fs2p_location0 = _e3186;
return;
}
