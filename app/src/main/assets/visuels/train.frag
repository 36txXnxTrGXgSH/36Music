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
struct Air {
vec3 sun;
vec3 haze;
float night;
float f;
};
const float TAU = 6.2831855;
const vec2 PANE = vec2(0.0, 0.085);
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f_9 = (clamp(x, 0.0, 1.0) * 63.0);
uint i_8 = uint(f_9);
uint j = min((i_8 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_8 / 4u)][(i_8 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f_9));
}
float wave(float x_1) {
float f_10 = (clamp(x_1, 0.0, 1.0) * 255.0);
uint i_9 = uint(f_10);
uint j_1 = min((i_9 + 1u), 255u);
float _e19 = _group_0_binding_0_fs.wave[(i_9 / 4u)][(i_9 % 4u)];
float _e28 = _group_0_binding_0_fs.wave[(j_1 / 4u)][(j_1 % 4u)];
return mix(_e19, _e28, fract(f_10));
}
float hash(vec2 p_1) {
uint h = 0u;
uvec2 q_4 = uvec2(ivec2(floor((p_1 * 16.0))));
h = ((q_4.x * 1597334677u) ^ (q_4.y * 3812015801u));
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
vec2 i_10 = floor(p_2);
vec2 f_11 = fract(p_2);
vec2 s_5 = ((f_11 * f_11) * (vec2(3.0) - (2.0 * f_11)));
float _e10 = hash(i_10);
float _e15 = hash((i_10 + vec2(1.0, 0.0)));
float _e22 = hash((i_10 + vec2(0.0, 1.0)));
float _e27 = hash((i_10 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_5.x), mix(_e22, _e27, s_5.x), s_5.y);
}
float fbm(vec2 q) {
vec2 p_3 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i = 0;
p_3 = q;
float _e9 = _group_0_binding_0_fs.shape.z;
int n_1 = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i;
i = (_e36 + 1);
}
loop_init = false;
int _e17 = i;
if ((_e17 < n_1)) {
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
float loopband(float s) {
float _e9 = band((1.0 - abs(((fract(s) * 2.0) - 1.0))));
return _e9;
}
vec3 film(vec3 c_2) {
return (vec3(1.0) - exp((-(max(c_2, vec3(0.0))) * 1.3)));
}
float vignette(vec2 uv_1, float k) {
return (1.0 - (k * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
float luck(float k_1) {
float _e4 = _group_0_binding_0_fs.track.x;
float _e13 = hash(vec2(((_e4 * 61.0) + k_1), ((k_1 * 3.0) + 1.0)));
return _e13;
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
vec2 q_5 = ((abs(p_4) - half_) + vec2(r));
return ((length(max(q_5, vec2(0.0))) + min(max(q_5.x, q_5.y), 0.0)) - r);
}
vec2 hash2_(vec2 p_5) {
uint h_2 = 0u;
uvec2 q_6 = uvec2(ivec2(floor(((p_5 + vec2(0.5)) * 16.0))));
h_2 = ((q_6.x * 1597334677u) ^ (q_6.y * 3812015801u));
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
float zigzag(float x_2, float s_1) {
float i_11 = floor(x_2);
float _e4 = hash(vec2(i_11, s_1));
float _e8 = hash(vec2((i_11 + 1.0), s_1));
return (mix(_e4, _e8, (x_2 - i_11)) - 0.5);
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
float h_10 = (_e0 - 0.04);
float _e11 = _group_0_binding_0_fs.sky.y;
return (exp(((-(h_10) * h_10) * 8.0)) * (1.0 - (0.8 * _e11)));
}
float bolt_age() {
float _e3 = _group_0_binding_0_fs.sky.w;
return (fract(_e3) * 64.0);
}
float flash() {
bool local_3 = false;
float _e0 = bolt_age();
if ((_e0 > 0.7)) {
return 0.0;
}
if ((_e0 > 0.08)) {
local_3 = (_e0 < 0.13);
} else {
local_3 = false;
}
bool _e15 = local_3;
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
float k_6 = pow(clamp((1.0 - y), 0.0, 1.0), 2.2);
float _e9 = day();
float _e10 = dusk();
c_4 = mix(mix(vec3(0.013, 0.024, 0.075), vec3(0.07, 0.092, 0.2), k_6), mix(vec3(0.12, 0.35, 0.78), vec3(0.6, 0.81, 0.96), k_6), _e9);
float _e34 = _group_0_binding_0_fs.sky.x;
float morning = step(_e34, 0.5);
vec3 low = mix(vec3(0.98, 0.45, 0.2), vec3(1.0, 0.62, 0.42), morning);
vec3 mid = mix(vec3(0.55, 0.24, 0.42), vec3(0.66, 0.48, 0.62), morning);
vec3 _e55 = c_4;
vec3 _e56 = c_4;
c_4 = mix(_e55, mix(mix(_e56, mid, 0.55), low, ((k_6 * k_6) * (0.45 + (0.55 * side)))), (_e10 * lisse(1.25, 0.1, y)));
vec3 _e71 = c_4;
float g_5 = dot(_e71, vec3(0.3, 0.59, 0.11));
vec3 _e77 = c_4;
float _e90 = _group_0_binding_0_fs.sky.y;
return mix(_e77, (vec3(0.9, 0.97, 1.06) * ((g_5 * 0.62) + 0.012)), (_e90 * 0.92));
}
vec2 sun_at(float wide) {
float _e4 = _group_0_binding_0_fs.sky.x;
float _e10 = high();
return vec2((((_e4 - 0.5) * 3.2) * wide), ((_e10 * 0.56) + 0.03));
}
vec2 moon_at(float wide_1) {
float _e4 = _group_0_binding_0_fs.sky.x;
float h_11 = (fract((_e4 + 0.5)) - 0.5);
float _e13 = high();
return vec2(((h_11 * 2.6) * wide_1), ((-(_e13) * 0.42) + 0.03));
}
float bolt(vec2 d, float wide_2) {
bool local_4 = false;
float e = 0.0;
float _e2 = bolt_age();
if (!((_e2 > 0.55))) {
local_4 = (d.y < 0.0);
} else {
local_4 = true;
}
bool _e12 = local_4;
if (_e12) {
return 0.0;
}
float _e17 = _group_0_binding_0_fs.sky.w;
float n_2 = floor(_e17);
vec2 _e21 = hash2_(vec2(n_2, 3.0));
float x_6 = (((_e21.x - 0.5) * 1.7) * wide_2);
float _e31 = zigzag((d.y * 6.0), n_2);
float _e40 = zigzag((d.y * 23.0), (n_2 + 1.0));
float a_24 = ((x_6 + (0.16 * _e31)) + (0.05 * _e40));
e = abs((d.x - a_24));
float y_1 = (0.3 + (0.25 * _e21.y));
if ((d.y < y_1)) {
float _e55 = e;
float _e72 = zigzag((d.y * 19.0), (n_2 + 2.0));
e = min(_e55, (abs((((d.x - a_24) - (((y_1 - d.y) * (_e21.x - 0.35)) * 1.5)) - (0.06 * _e72))) * 1.7));
}
float _e80 = e;
float _e84 = e;
float _e92 = e;
float _e100 = flash();
return (((lisse(0.0042, 0.0008, _e80) + (0.35 * exp((-(_e84) * 55.0)))) + (0.1 * exp((-(_e92) * 9.0)))) * _e100);
}
vec3 heaven(vec2 d_1, float wide_3, float run) {
vec3 c_5 = vec3(0.0);
bool local_5 = false;
float y_2 = max(d_1.y, 0.0);
vec2 _e6 = sun_at(wide_3);
float to_sun = length((d_1 - _e6));
float side_1 = exp(((-(abs((d_1.x - _e6.x))) * 1.1) / max(wide_3, 0.3)));
vec3 _e20 = air(y_2, side_1);
c_5 = _e20;
float _e22 = day();
float night_3 = (1.0 - _e22);
float _e28 = _group_0_binding_0_fs.sky.y;
float clear = (1.0 - _e28);
if ((night_3 > 0.05)) {
local_5 = (clear > 0.05);
} else {
local_5 = false;
}
bool _e38 = local_5;
if (_e38) {
vec2 q_7 = ((d_1 * 46.0) + vec2((run * 0.15), 0.0));
vec2 id_2 = floor(q_7);
vec2 _e47 = hash2_(id_2);
if ((_e47.x > 0.8)) {
vec2 _e54 = hash2_((id_2 + vec2(5.0)));
vec2 o_9 = ((_e54 - vec2(0.5)) * 0.6);
vec3 _e60 = c_5;
float _e81 = _group_0_binding_0_fs.time;
float _e99 = band(_e47.y);
c_5 = (_e60 + (((((((vec3(0.8, 0.88, 1.0) * lisse((0.02 + (0.09 * _e47.y)), 0.0, length(((fract(q_7) - vec2(0.5)) - o_9)))) * (0.45 + (0.55 * sin(((_e81 * (1.0 + (2.0 * _e47.y))) + (_e47.x * 90.0)))))) * (0.35 + (0.75 * _e99))) * night_3) * night_3) * clear) * lisse(0.02, 0.35, y_2)));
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
vec2 _e166 = moon_at(wide_3);
vec2 m = (d_1 - _e166);
float l_6 = length(m);
if ((l_6 < 0.6)) {
float bite = length((m - vec2(0.02, 0.012)));
float face = (lisse(0.044, 0.041, l_6) * lisse(0.03, 0.04, (bite + 0.004)));
vec3 _e185 = c_5;
float _e192 = noise((m * 70.0));
float _e210 = _group_0_binding_0_fs.sky.y;
c_5 = (_e185 + (((vec3(0.95, 0.93, 0.84) * ((face * (0.8 + (0.2 * _e192))) + (0.13 * exp((-(l_6) * 9.0))))) * night_3) * (1.0 - (0.85 * _e210))));
}
float _e230 = _group_0_binding_0_fs.time;
vec2 q_8 = (((vec2(d_1.x, 0.0) / vec2((0.42 + y_2))) * 1.05) + vec2(((run * 0.35) + (_e230 * 0.014)), (y_2 * 3.4)));
float _e243 = fbm(((q_8 * 1.35) + vec2(5.0)));
float _e247 = _group_0_binding_0_fs.sky.y;
float cover = mix(0.66, 0.3, _e247);
float _e259 = _group_0_binding_0_fs.sky.y;
float k_7 = (lisse(cover, (cover + 0.22), _e243) * lisse(0.0, 0.1, ((y_2 + 0.02) + (0.1 * _e259))));
if ((k_7 > 0.0)) {
float _e282 = noise((((q_8 * 2.7) + (normalize(((_e6 - d_1) + vec2(0.001))) * 0.22)) + vec2(5.0)));
float lit_1 = clamp((0.62 + ((_e243 - _e282) * 0.9)), 0.0, 1.3);
float _e299 = day();
vec3 g_6 = mix(vec3(0.045, 0.054, 0.09), vec3(0.93, 0.95, 0.99), _e299);
float _e305 = day();
float _e314 = _group_0_binding_0_fs.sky.y;
float _e318 = _group_0_binding_0_fs.sky.z;
vec3 body = mix(g_6, (vec3(0.42, 0.46, 0.53) * (0.1 + (0.9 * _e305))), (_e314 * (0.55 + (0.45 * _e318))));
vec3 _e325 = c_5;
float _e334 = dusk();
vec3 _e338 = air(0.0, side_1);
float _e339 = dusk();
c_5 = mix(_e325, (((body * (0.62 + (0.46 * lit_1))) + (((_e113 * 0.35) * lit_1) * _e334)) + ((_e338 * _e339) * 0.35)), (k_7 * 0.94));
}
float _e347 = bolt(d_1, wide_3);
vec3 _e348 = c_5;
float _e361 = flash();
float _e369 = _group_0_binding_0_fs.sky.w;
vec2 _e373 = hash2_(vec2(floor(_e369), 3.0));
return ((_e348 + ((vec3(0.8, 0.86, 1.0) * _e347) * 1.3)) + ((vec3(0.42, 0.48, 0.7) * _e361) * (0.22 + ((0.45 * k_7) * exp((-(abs((d_1.x - (((_e373.x - 0.5) * 1.7) * wide_3)))) * 1.4))))));
}
vec3 rainbow(vec2 d_2) {
bool local_6 = false;
float _e4 = _group_0_binding_0_fs.land.w;
float _e8 = _group_0_binding_0_fs.sky.z;
float _e12 = day();
float _e17 = _group_0_binding_0_fs.sky.y;
float _e25 = _group_0_binding_0_fs.land.w;
float k_8 = ((((_e4 * (1.0 - _e8)) * _e12) * lisse(0.95, 0.55, _e17)) * lisse(0.02, 0.35, _e25));
if ((k_8 < 0.01)) {
return vec3(0.0);
}
float r_2 = ((length((d_2 - vec2(-0.35, -0.35))) - 0.92) / 0.1);
if (!((r_2 < 0.0))) {
local_6 = (r_2 > 1.0);
} else {
local_6 = true;
}
bool _e51 = local_6;
if (_e51) {
return vec3(0.0);
}
vec3 _e58 = hue((0.8 * (1.0 - r_2)));
return (((_e58 * sin((r_2 * 3.1416))) * 0.26) * k_8);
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
float k_9 = float(_e15);
float z_1 = (1.0 + (0.75 * k_9));
float _e26 = _group_0_binding_0_fs.level1_.x;
float _e44 = _group_0_binding_0_fs.time;
vec2 q_9 = (((vec2((p_6.x + (p_6.y * (0.1 + (0.05 * _e26)))), p_6.y) * vec2(30.0, 1.9)) * z_1) + vec2((k_9 * 17.0), (-(_e44) * (5.2 + (1.3 * k_9)))));
float id_3 = floor(q_9.x);
float _e56 = hash(vec2(id_3, k_9));
float y_3 = (q_9.y + (_e56 * 13.0));
float _e66 = hash(vec2(id_3, (floor(y_3) + (k_9 * 9.0))));
float _e70 = _group_0_binding_0_fs.sky.z;
if ((_e66 < (1.0 - (0.75 * _e70)))) {
continue;
}
float f_12 = fract(y_3);
float _e77 = a_2;
a_2 = (_e77 + (((lisse(0.5, 0.36, (abs((fract(q_9.x) - 0.5)) * (1.9 + z_1))) * lisse(0.0, 0.35, f_12)) * lisse(0.62, 0.4, f_12)) * (0.34 / z_1)));
}
}
float _e104 = a_2;
float _e108 = _group_0_binding_0_fs.sky.z;
return (_e104 * _e108);
}
vec3 rained(vec3 c_6, vec2 p_7) {
float _e2 = rainfall(p_7);
float k_10 = min(_e2, 0.55);
float _e10 = day();
float _e15 = flash();
return (c_6 + (((vec3(0.62, 0.7, 0.82) * k_10) * ((0.3 + (0.55 * _e10)) + (0.9 * _e15))) * (1.0 - clamp(dot(c_6, vec3(0.3, 0.59, 0.11)), 0.0, 0.92))));
}
float seg(vec2 p_8, vec2 a_3, vec2 b_1) {
vec2 e_8 = (b_1 - a_3);
return length(((p_8 - a_3) - (e_8 * clamp((dot((p_8 - a_3), e_8) / max(dot(e_8, e_8), 1e-6)), 0.0, 1.0))));
}
float ink(float d_3, float w) {
return lisse(w, -(w), d_3);
}
float limb(vec2 p_9, vec2 a_4, vec2 b_2, float r0_, float r1_) {
vec2 e_9 = (b_2 - a_4);
float t_1 = clamp((dot((p_9 - a_4), e_9) / max(dot(e_9, e_9), 1e-6)), 0.0, 1.0);
return (length(((p_9 - a_4) - (e_9 * t_1))) - mix(r0_, r1_, t_1));
}
vec2 pane() {
float _e0 = ratio();
return vec2(max(((_e0 * 0.5) - 0.15), 0.26), 0.33);
}
vec2 jolt() {
float _e2 = _group_0_binding_0_fs.time;
float t_2 = (_e2 * 2.1);
float k_11 = (exp((-(fract(t_2)) * 9.0)) + (0.7 * exp((-(fract((t_2 - 0.16))) * 9.0))));
float _e22 = _group_0_binding_0_fs.time;
float _e33 = _group_0_binding_0_fs.up.x;
float _e39 = _group_0_binding_0_fs.shape.w;
return vec2((0.0012 * sin((_e22 * 3.1))), ((0.0016 * k_11) + ((0.0035 * _e33) * exp((-(_e39) * 8.0)))));
}
vec2 gaze() {
float _e2 = _group_0_binding_0_fs.time;
float _e10 = _group_0_binding_0_fs.time;
float _e19 = _group_0_binding_0_fs.time;
return vec2(((0.017 * sin((_e2 * 0.19))) + (0.006 * sin((_e10 * 0.43)))), (0.0045 * sin((_e19 * 0.27))));
}
float fresnel(vec2 p_10) {
float c_22 = (1.0 / sqrt((1.0 + (dot(p_10, p_10) * 3.2))));
return (0.04 + (0.96 * pow((1.0 - c_22), 2.6)));
}
vec3 drops(vec2 p_11) {
vec3 o = vec3(0.0);
int i_2 = 0;
float _e7 = _group_0_binding_0_fs.sky.z;
if ((_e7 < 0.02)) {
vec3 _e10 = o;
return _e10;
}
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e201 = i_2;
i_2 = (_e201 + 1);
}
loop_init_2 = false;
int _e13 = i_2;
if ((_e13 < 2)) {
} else {
break;
}
{
int _e16 = i_2;
float n_3 = float(_e16);
float _e26 = _group_0_binding_0_fs.time;
vec2 q_10 = vec2(((p_11.x * (7.0 + (5.0 * n_3))) + (_e26 * (0.5 + (0.7 * n_3)))), (((p_11.y + (0.12 * p_11.x)) + (0.01 * sin(((p_11.x * 30.0) + n_3)))) * (24.0 + (13.0 * n_3))));
float row_1 = floor(q_10.y);
float _e58 = hash(vec2(row_1, (n_3 + 3.0)));
float x_7 = (q_10.x + (_e58 * 17.0));
vec2 id_4 = vec2(floor(x_7), (row_1 + (50.0 * n_3)));
vec2 _e67 = hash2_(id_4);
float _e72 = _group_0_binding_0_fs.sky.z;
if ((_e67.x > (_e72 * 0.85))) {
continue;
}
vec2 e_10 = vec2(((fract(x_7) - 0.25) - (0.4 * _e67.y)), (fract(q_10.y) - 0.5));
float r_3 = (0.24 + (0.14 * _e67.y));
vec2 d_9 = ((e_10 * vec2(2.4, 1.0)) / vec2(r_3));
float l_7 = length(d_9);
vec2 size = vec2((1.0 / (7.0 + (5.0 * n_3))), (1.0 / (24.0 + (13.0 * n_3))));
if ((l_7 < 1.0)) {
float dome = sqrt((1.0 - (l_7 * l_7)));
float k_12 = lisse(1.0, 0.82, l_7);
float lamp_1 = lisse(0.36, 0.1, length((d_9 - vec2(-0.3, 0.45))));
float pooled = (lisse(0.4, 0.85, l_7) * lisse(0.0, 0.9, (-(d_9.y) / max(l_7, 0.001))));
o = ((vec3(((-(d_9) / vec2((dome + 0.4))) * 0.055), 0.0) * k_12) + vec3(0.0, 0.0, (k_12 * (((1.5 * lamp_1) + (0.55 * pooled)) - (0.75 * pow((1.0 - dome), 2.0))))));
} else {
float long_ = (lisse(0.72, 0.05, e_10.x) * step(0.0, e_10.x));
float wide_5 = (0.11 * long_);
float k_13 = (lisse((wide_5 + 0.03), (wide_5 * 0.3), abs(e_10.y)) * long_);
vec3 _e187 = o;
o = (_e187 + vec3(0.0, (((-(e_10.y) * size.y) * 5.0) * k_13), (k_13 * 0.16)));
}
}
}
vec3 _e203 = o;
return _e203;
}
vec3 table(vec2 p_12, vec3 c0_, vec3 sun, float night, vec3 lamp, vec3 room) {
vec3 c_7 = vec3(0.0);
bool local_7 = false;
bool local_8 = false;
float _e6 = px();
vec2 _e7 = pane();
float _e8 = ratio();
float wide_6 = (_e8 * 0.5);
c_7 = c0_;
float y_4 = (p_12.y - -0.352);
float shelf = max(((abs(p_12.x) - _e7.x) - 0.02), max(y_4, (-0.04 - y_4)));
float deep = (-(y_4) / 0.1);
if ((y_4 < 0.0)) {
float _e39 = noise(vec2((p_12.x * 3.0), (y_4 * 30.0)));
float _e46 = noise(vec2(((p_12.x * 5.0) + (0.8 * _e39)), (y_4 * 70.0)));
vec3 wood = mix(vec3(0.36, 0.2, 0.1), vec3(0.56, 0.34, 0.18), _e46);
vec3 gl = (((sun * 0.3) * exp((-(abs(p_12.x)) * 1.2))) + ((lamp * 0.75) * exp((-(length(((p_12 - vec2((-(_e7.x) + 0.235), -0.352)) * vec2(1.0, 2.0)))) * 5.0))));
c_7 = (((wood * ((room * 1.05) + gl)) * (1.0 - (0.3 * deep))) + (((sun * 0.05) + (lamp * 0.04)) * lisse(0.01, 0.0, -(y_4))));
}
vec2 cup = (p_12 - vec2(0.215, (-0.352 - 0.02)));
{
float sh = (length(((cup - vec2(0.0, -0.004)) * vec2(1.0, 4.0))) - 0.078);
vec3 _e120 = c_7;
float _e128 = ink(sh, _e6);
c_7 = mix(_e120, ((vec3(0.9, 0.88, 0.82) * room) * 1.25), _e128);
vec3 _e130 = c_7;
float _e143 = ink((length(((cup - vec2(0.0, 0.002)) * vec2(1.0, 4.0))) - 0.046), 0.006);
c_7 = (_e130 * (1.0 - (0.35 * _e143)));
float side_2 = (0.046 - ((0.01 * lisse(0.06, 0.0, cup.y)) * lisse(0.06, 0.0, cup.y)));
float body_1 = max((abs(cup.x) - side_2), max((-(cup.y) + ((0.1 * cup.x) * cup.x)), (cup.y - 0.076)));
float handle = (abs((length(((cup - vec2(0.052, 0.042)) * vec2(1.0, 0.9))) - 0.017)) - 0.0045);
float tone = ((0.7 + (0.45 * sqrt(max((1.0 - pow((cup.x / 0.05), 2.0)), 0.0)))) - (3.0 * cup.x));
vec3 _e210 = c_7;
float _e218 = ink(handle, _e6);
c_7 = mix(_e210, ((vec3(0.92, 0.9, 0.85) * room) * 1.15), _e218);
vec3 _e220 = c_7;
float _e229 = ink(body_1, _e6);
c_7 = mix(_e220, (((vec3(0.94, 0.92, 0.87) * room) * tone) * 1.15), _e229);
vec3 _e231 = c_7;
vec4 _e234 = _group_0_binding_0_fs.accent;
float _e250 = ink(max((abs((cup.y - 0.05)) - 0.005), (abs(cup.x) - side_2)), _e6);
c_7 = mix(_e231, (((_e234.xyz * room) * tone) * 1.3), _e250);
vec2 sur = ((cup - vec2(0.0, 0.076)) * vec2(1.0, 3.6));
float r_4 = length(sur);
vec3 _e261 = c_7;
float _e273 = ink((r_4 - 0.046), (_e6 * 2.0));
c_7 = mix(_e261, ((vec3(0.96, 0.94, 0.9) * room) * 1.3), _e273);
float _e279 = _group_0_binding_0_fs.time;
float _e286 = _group_0_binding_0_fs.bass;
float ring = ((sin(((r_4 * 520.0) - (_e279 * 14.0))) * _e286) * exp((-(r_4) * 14.0)));
vec3 _e293 = c_7;
float _e318 = ink((r_4 - 0.041), (_e6 * 2.0));
c_7 = mix(_e293, (((vec3(0.22, 0.11, 0.05) * room) * 1.6) + (((sun * 0.25) + (lamp * 0.35)) * (0.1 + (0.9 * max(ring, 0.0))))), _e318);
vec2 st = (cup - vec2(0.0, 0.08));
if ((st.y > 0.0)) {
local_7 = (st.y < 0.2);
} else {
local_7 = false;
}
bool _e333 = local_7;
if (_e333) {
float _e340 = _group_0_binding_0_fs.time;
float v_1 = ((exp(-(pow(((st.x - ((0.018 * sin(((st.y * 34.0) - (_e340 * 1.6)))) * (st.y * 9.0))) / (0.007 + (0.1 * st.y))), 2.0))) * lisse(0.0, 0.02, st.y)) * lisse(0.2, 0.04, st.y));
vec3 _e372 = c_7;
float _e382 = _group_0_binding_0_fs.level1_.y;
c_7 = (_e372 + ((((sun * 0.35) + (lamp * 0.5)) * v_1) * (0.16 + (0.22 * _e382))));
}
}
{
mat2x2 _e390 = rot(-0.06);
vec2 q_11 = (_e390 * (p_12 - vec2(-0.055, (-0.352 - 0.022))));
float _e401 = box(q_11, vec2(0.098, 0.0135), 0.003);
vec3 _e402 = c_7;
float _e411 = box((q_11 + vec2(0.0, 0.01)), vec2(0.1, 0.012), 0.004);
float _e413 = ink(_e411, 0.006);
c_7 = (_e402 * (1.0 - (0.35 * _e413)));
vec3 _e419 = c_7;
float _e436 = ink(_e401, _e6);
c_7 = mix(_e419, ((vec3(0.9, 0.86, 0.76) * room) * (0.8 + (0.3 * step(0.5, fract((q_11.y * 300.0)))))), _e436);
vec3 _e438 = c_7;
vec4 _e445 = _group_0_binding_0_fs.second;
float _e464 = ink(max((abs((abs(q_11.y) - 0.0125)) - 0.0022), (abs(q_11.x) - 0.101)), _e6);
c_7 = mix(_e438, ((mix(vec3(0.12, 0.3, 0.36), _e445.xyz, 0.3) * room) * 1.3), _e464);
}
{
vec2 q_12 = (p_12 - vec2((-(_e7.x) + 0.235), (-0.352 - 0.018)));
float _e482 = box((q_12 - vec2(0.0, 0.058)), vec2(0.0042, 0.06), 0.002);
float _e487 = box(q_12, vec2(0.04, 0.0065), 0.005);
float stem = min(_e482, _e487);
vec3 _e489 = c_7;
float _e504 = ink(stem, _e6);
c_7 = mix(_e489, ((vec3(0.85, 0.66, 0.34) * (room + vec3(0.1))) * (1.0 + (18.0 * q_12.x))), _e504);
float sh_1 = max(((abs(q_12.x) - 0.036) - (0.36 * (0.175 - q_12.y))), max((q_12.y - 0.175), (0.108 - q_12.y)));
float _e532 = _group_0_binding_0_fs.beat;
float on = (0.25 + ((1.5 * (0.25 + (0.75 * night))) * (0.8 + (0.35 * _e532))));
vec3 _e540 = c_7;
float _e561 = ink(sh_1, _e6);
c_7 = mix(_e540, ((vec3(0.98, 0.76, 0.46) * ((room * 0.6) + vec3((on * 0.55)))) * (0.78 + (0.35 * lisse(0.17, 0.11, q_12.y)))), _e561);
vec3 _e563 = c_7;
c_7 = (_e563 + ((lamp * exp((-(length(((q_12 - vec2(0.0, 0.105)) * vec2(1.0, 1.3)))) * 9.0))) * 0.5));
}
float sx = (abs(p_12.x) - wide_6);
float bend = ((0.105 + (0.022 * lisse(0.1, 0.25, p_12.y))) - (0.018 * p_12.y));
float seat = max((-(sx) - bend), ((p_12.y - 0.255) - (0.05 * lisse(-0.1, 0.0, sx))));
if ((seat < 0.012)) {
float _e612 = ratio();
local_8 = (_e612 > 1.3);
} else {
local_8 = false;
}
bool _e616 = local_8;
if (_e616) {
float z_2 = clamp(((sx + bend) / 0.12), 0.0, 1.0);
float round_ = sin(((z_2 * 2.6) + 0.15));
float seam = (exp(-(pow(((p_12.y - 0.085) * 60.0), 2.0))) + exp(-(pow(((p_12.y + 0.235) * 60.0), 2.0))));
vec4 _e653 = _group_0_binding_0_fs.second;
float _e671 = noise((p_12 * 90.0));
vec3 v_2 = (((mix(vec3(0.07, 0.24, 0.31), (_e653.xyz * 0.45), 0.25) * (0.45 + (0.75 * round_))) * (1.0 - (0.55 * seam))) * (0.94 + (0.06 * _e671)));
float rim = exp(-(pow(((seat + 0.01) * 190.0), 2.0)));
vec3 _e685 = c_7;
c_7 = mix(_e685, ((v_2 * ((room * 1.35) + ((lamp * 0.45) * step(p_12.x, 0.0)))) + (rim * (((room * 0.1) + (sun * 0.1)) + (lamp * 0.1)))), lisse(0.006, -0.005, seat));
}
vec3 _e710 = c_7;
return _e710;
}
vec3 carriage(vec2 p0_, vec3 c0_1, vec3 sun_1, float night_1) {
vec3 c_8 = vec3(0.0);
vec3 w_1 = vec3(0.0);
vec3 l = vec3(0.0);
bool local_9 = false;
bool local_10 = false;
bool local_11 = false;
bool local_12 = false;
bool local_13 = false;
bool local_14 = false;
float _e4 = px();
vec2 _e5 = jolt();
vec2 p_22 = (p0_ + _e5);
vec2 _e7 = pane();
vec2 e_11 = (p_22 - PANE);
float _e11 = box(e_11, _e7, 0.125);
float _e23 = _group_0_binding_0_fs.beat;
vec3 lamp_2 = ((vec3(1.0, 0.7, 0.4) * (0.1 + (0.55 * night_1))) * (0.85 + (0.2 * _e23)));
vec3 room_1 = (((sun_1 * 0.56) + (lamp_2 * 0.8)) + vec3(0.03));
c_8 = c0_1;
float _e38 = ratio();
float wide_7 = (_e38 * 0.5);
float shine = (exp(-(pow(((((e_11.x * 0.8) + (e_11.y * 0.6)) - 0.35) * 6.0), 2.0))) + (0.6 * exp(-(pow(((((e_11.x * 0.8) + (e_11.y * 0.6)) - 0.1) * 16.0), 2.0)))));
vec3 _e74 = c_8;
c_8 = (_e74 + (((sun_1 * 0.035) + (lamp_2 * 0.03)) * shine));
vec2 bulb = (e_11 - vec2((-(_e7.x) + 0.235), -0.115));
vec3 _e89 = c_8;
c_8 = (_e89 + ((lamp_2 * night_1) * ((exp((-(length((bulb * vec2(1.0, 0.8)))) * 26.0)) * 0.4) + (0.05 * exp((-(length(bulb)) * 5.0))))));
float _e112 = fresnel(p_22);
float back = (_e112 * (0.35 + (0.65 * night_1)));
float seats = lisse(0.02, -0.02, ((abs((abs((e_11.x + 0.03)) - (_e7.x * 0.62))) - 0.085) + (0.25 * max((e_11.y + 0.02), 0.0))));
vec3 _e140 = c_8;
c_8 = ((_e140 * (1.0 - (back * 0.55))) + ((((((room_1 * vec3(0.6, 0.5, 0.4)) * (0.35 + (0.45 * lisse(-0.3, 0.3, e_11.y)))) * (1.0 - (0.45 * seats))) + (lamp_2 * 0.25)) * back) * 0.75));
vec2 _e172 = gaze();
float _e181 = box((e_11 + (_e172 * 0.55)), (_e7 - vec2(0.017, 0.018)), 0.111);
vec3 _e182 = c_8;
c_8 = (_e182 * (1.0 - (0.6 * lisse(-0.045, 0.0, _e181))));
if ((_e181 > -(_e4))) {
vec2 n_4 = normalize(((sign(e_11) * max((((abs(e_11) - _e7) + vec2(0.125)) + vec2(0.005)), vec2(0.0))) + vec2(0.0001)));
float k_14 = clamp((_e181 / 0.018), 0.0, 1.0);
vec3 jamb = (vec3(0.56, 0.5, 0.42) * ((((sun_1 * ((0.1 + (0.55 * max(-(n_4.y), 0.0))) + (0.16 * abs(n_4.x)))) * (1.0 - (0.55 * k_14))) + (room_1 * 0.2)) + ((lamp_2 * 0.3) * max(-(n_4.y), 0.0))));
vec3 _e250 = c_8;
float _e252 = ink(-(_e181), _e4);
c_8 = mix(_e250, jamb, _e252);
vec3 _e254 = c_8;
float _e260 = ink((abs(_e181) - 0.0016), _e4);
c_8 = mix(_e254, vec3(0.018), (_e260 * 0.8));
}
if ((_e11 > -(_e4))) {
bool low_1 = (p_22.y < -0.245);
float _e285 = noise((p_22 * 170.0));
w_1 = (vec3(0.42, 0.35, 0.28) * ((0.88 + (0.1 * step(0.5, fract((p_22.x * 26.0))))) + (0.06 * _e285)));
if (low_1) {
float _e302 = noise((p_22 * vec2(5.0, 40.0)));
float _e310 = noise(vec2(((p_22.x * 6.0) + (_e302 * 0.8)), (p_22.y * 90.0)));
w_1 = (vec3(0.34, 0.18, 0.09) * (0.72 + (0.5 * _e310)));
}
l = ((room_1 * (0.62 + (0.5 * lisse(-0.5, 0.4, p_22.y)))) + ((lamp_2 * 0.9) * exp((-(length((p_22 - vec2((-(_e7.x) + 0.235), -0.05)))) * 4.5))));
vec3 _e342 = c_8;
vec3 _e343 = w_1;
vec3 _e344 = l;
float _e349 = ink(-(_e11), _e4);
c_8 = mix(_e342, ((_e343 * _e344) * 1.35), _e349);
vec3 _e351 = c_8;
c_8 = (_e351 * (1.0 - ((0.45 * exp((-(max((_e11 - 0.026), 0.0)) * 40.0))) * step(0.026, _e11))));
float frame = max(-(_e11), (_e11 - 0.026));
float k_15 = clamp((_e11 / 0.026), 0.0, 1.0);
vec2 n_5 = normalize(((sign(e_11) * max(((abs(e_11) - _e7) + vec2(0.125)), vec2(0.0))) + vec2(0.0001)));
float slope = ((k_15 < 0.32) ? -1.0 : ((k_15 > 0.68) ? 1.0 : 0.0));
float bevel = ((0.62 + (0.55 * dot((n_5 * slope), vec2(-0.4472136, 0.8944272)))) + (0.1 * k_15));
vec3 _e412 = c_8;
float _e436 = ink(frame, _e4);
c_8 = mix(_e412, ((((vec3(0.74, 0.69, 0.6) * room_1) * 1.35) * bevel) + (((sun_1 * 0.1) + (lamp_2 * 0.1)) * exp(-(pow(((k_15 - 0.32) * 14.0), 2.0))))), _e436);
float run_1 = (abs((_e11 - 0.034)) - 0.0016);
float _e450 = loopband((atan((e_11.y * 2.0), e_11.x) / TAU));
vec3 _e451 = c_8;
vec3 _e452 = tint(_e450);
float _e458 = ink(run_1, _e4);
c_8 = mix(_e451, (_e452 * (0.1 + (1.5 * _e450))), _e458);
vec3 _e460 = c_8;
vec3 _e461 = tint(_e450);
c_8 = (_e460 + (((_e461 * exp((-(abs((_e11 - 0.034))) * 60.0))) * 0.16) * _e450));
}
vec2 _e474 = gaze();
vec2 pc = (p_22 + (_e474 * 0.8));
float _e480 = _group_0_binding_0_fs.time;
float _e488 = _group_0_binding_0_fs.bass;
float _e493 = _group_0_binding_0_fs.time;
float sway = ((0.01 * sin((_e480 * 0.9))) + ((0.012 * _e488) * sin((_e493 * 2.3))));
float x_8 = abs(pc.x);
float edge = ((((_e7.x - 0.08) + ((0.024 * lisse(-0.25, 0.4, pc.y)) * -1.0)) + ((sway * sign(pc.x)) * lisse(0.4, -0.2, pc.y))) + (0.03 * exp(-(pow(((pc.y + 0.02) * 9.0), 2.0)))));
if ((x_8 > (edge - 0.05))) {
local_9 = (x_8 < (_e7.x + 0.05));
} else {
local_9 = false;
}
bool _e544 = local_9;
if (_e544) {
local_10 = (pc.y < 0.43);
} else {
local_10 = false;
}
bool _e551 = local_10;
if (_e551) {
local_11 = (pc.y > -0.26);
} else {
local_11 = false;
}
bool _e558 = local_11;
if (_e558) {
vec3 _e559 = c_8;
c_8 = (_e559 * (1.0 - (0.42 * lisse((edge - 0.045), (edge + 0.01), x_8))));
}
if ((x_8 > (edge - 0.01))) {
local_12 = (x_8 < (_e7.x + 0.045));
} else {
local_12 = false;
}
bool _e580 = local_12;
if (_e580) {
local_13 = (pc.y < 0.435);
} else {
local_13 = false;
}
bool _e587 = local_13;
if (_e587) {
local_14 = (pc.y > -0.255);
} else {
local_14 = false;
}
bool _e594 = local_14;
if (_e594) {
float z_3 = ((x_8 - edge) / 0.13);
float fold = (0.62 + (0.38 * sin((((z_3 * 24.0) + (1.5 * sin((pc.y * 5.0)))) + (sway * 60.0)))));
vec4 _e621 = _group_0_binding_0_fs.accent;
vec3 cl = ((mix(vec3(0.55, 0.12, 0.13), (_e621.xyz * 0.7), 0.25) * fold) * ((room_1 * 1.25) + ((sun_1 * 0.35) * lisse(1.0, 0.0, z_3))));
float d_10 = max((edge - x_8), max(((x_8 - _e7.x) - 0.035), (pc.y - 0.43)));
vec3 _e648 = c_8;
float _e649 = ink(d_10, _e4);
c_8 = mix(_e648, cl, _e649);
vec3 _e651 = c_8;
float _e666 = ink(max((abs((pc.y + 0.02)) - 0.0055), d_10), _e4);
c_8 = mix(_e651, ((vec3(0.9, 0.72, 0.36) * room_1) * 1.3), _e666);
}
float rod = (abs((pc.y - 0.436)) - 0.005);
vec3 _e674 = c_8;
float _e694 = ink(max(rod, ((x_8 - _e7.x) - 0.055)), _e4);
c_8 = mix(_e674, ((vec3(0.86, 0.68, 0.36) * room_1) * (1.3 - (130.0 * abs((pc.y - 0.438))))), _e694);
vec2 _e696 = gaze();
vec3 _e700 = c_8;
vec3 _e701 = table((p_22 + (_e696 * 1.6)), _e700, sun_1, night_1, lamp_2, room_1);
return _e701;
}
int country(float x_3) {
float _e8 = luck(5.0);
return (((int(floor((x_3 / 128.0))) + 64) + int((_e8 * 7.99))) % 8);
}
float far_top(float x_4, int k_2) {
switch(k_2) {
case 0: {
float _e6 = fbm(vec2((x_4 * 0.034), 3.0));
return (0.055 + (0.075 * _e6));
}
case 1: {
float _e15 = fbm(vec2((x_4 * 0.04), 9.0));
return (0.05 + (0.06 * _e15));
}
case 2: {
float i_12 = floor((x_4 * 0.28));
vec2 _e25 = hash2_(vec2(i_12, 5.0));
return ((0.06 + ((0.235 * _e25.x) * _e25.x)) + (0.012 * step(0.5, _e25.y)));
}
case 3: {
return -0.01;
}
case 4: {
float _e44 = fbm(vec2((x_4 * 0.045), 21.0));
float _e53 = noise(vec2((x_4 * 1.4), 2.0));
return ((0.075 + (0.09 * _e44)) + (0.01 * _e53));
}
case 5: {
float _e61 = fbm(vec2((x_4 * 0.03), 31.0));
float _e71 = noise(vec2((x_4 * 0.24), 7.0));
return ((0.03 + ((0.88 * _e61) * _e61)) + (0.045 * abs((_e71 - 0.5))));
}
case 6: {
float _e82 = fbm(vec2((x_4 * 0.025), 41.0));
return (0.022 + (0.03 * _e82));
}
default: {
float _e91 = noise(vec2((x_4 * 0.05), 51.0));
float _e109 = noise(vec2((x_4 * 0.8), 3.0));
return (((0.02 + (0.15 * lisse(0.52, 0.6, _e91))) + (0.05 * lisse(0.66, 0.7, _e91))) + (0.01 * _e109));
}
}
}
vec3 far_tone(int k_3, vec2 q_1, float top) {
switch(k_3) {
case 1: {
return vec3(0.26, 0.38, 0.22);
}
case 2: {
return vec3(0.38, 0.38, 0.44);
}
case 4: {
return vec3(0.12, 0.26, 0.15);
}
case 5: {
float _e19 = noise((q_1 * vec2(0.35, 26.0)));
float n_6 = (_e19 - 0.5);
float _e30 = noise((q_1 * vec2(1.1, 70.0)));
float snow = lisse(0.15, 0.19, ((q_1.y + (0.07 * n_6)) + (0.03 * (_e30 - 0.5))));
float _e54 = noise(vec2(((q_1.x * 0.3) + (q_1.y * 9.0)), (q_1.y * 34.0)));
float _e73 = noise(vec2(((q_1.x * 0.35) + (q_1.y * 14.0)), 3.0));
return mix((vec3(0.3, 0.31, 0.36) * (0.75 + (0.7 * _e54))), (vec3(0.92, 0.95, 1.0) * (0.72 + (0.45 * _e73))), snow);
}
case 6: {
return vec3(0.46, 0.42, 0.2);
}
case 7: {
float _e99 = noise(vec2((q_1.x * 0.05), (q_1.y * 90.0)));
return mix(vec3(0.66, 0.32, 0.18), vec3(0.8, 0.46, 0.26), _e99);
}
default: {
return vec3(0.22, 0.38, 0.17);
}
}
}
vec3 windows(vec2 g, vec2 id, Air a_5, vec3 wall) {
vec2 _e6 = hash2_((floor(g) + id));
float _e15 = box((fract(g) - vec2(0.5)), vec2(0.27, 0.32), 0.02);
float _e17 = ink(_e15, 0.08);
float on_1 = (step(0.35, _e6.x) * lisse(0.25, 0.7, a_5.night));
float _e45 = band(_e6.y);
return mix(wall, mix(((a_5.haze * 0.35) + (wall * 0.25)), (mix(vec3(1.0, 0.74, 0.4), vec3(0.72, 0.85, 1.0), step(0.86, _e6.y)) * (0.35 + (1.25 * _e45))), on_1), _e17);
}
vec4 over(vec4 a_6, vec3 col, float k_4) {
return vec4(mix(a_6.xyz, col, k_4), max(a_6.w, k_4));
}
vec4 tree(vec4 o_1, vec2 e_1, vec2 h_3, int s_2, Air a_7, float f) {
bool local_15 = false;
bool local_16 = false;
vec4 c_9 = vec4(0.0);
float d_4 = 0.0;
vec3 g_1 = vec3(0.0);
float tall = (0.75 + (0.75 * h_3.x));
float _e13 = _group_0_binding_0_fs.time;
float _e26 = _group_0_binding_0_fs.sky.y;
float _e31 = _group_0_binding_0_fs.bass;
float bend_1 = (((0.03 * sin(((_e13 * 1.3) + (h_3.y * 9.0)))) * ((0.4 + _e26) + (0.8 * _e31))) * e_1.y);
vec2 q_13 = vec2((e_1.x - bend_1), e_1.y);
if (!((abs(q_13.x) > 0.75))) {
local_15 = (q_13.y > (tall * 1.35));
} else {
local_15 = true;
}
bool _e54 = local_15;
if (!(_e54)) {
local_16 = (q_13.y < 0.0);
} else {
local_16 = true;
}
bool _e62 = local_16;
if (_e62) {
return o_1;
}
float _e79 = box((q_13 - vec2(0.0, (tall * 0.25))), vec2(0.045, (tall * 0.3)), 0.01);
float _e80 = ink(_e79, f);
vec4 _e81 = over(o_1, (vec3(0.24, 0.16, 0.11) * a_7.sun), _e80);
c_9 = _e81;
float _e88 = noise(((q_13 * 9.0) + (h_3 * 40.0)));
float _e94 = noise(((q_13 * 24.0) + (h_3 * 90.0)));
if ((s_2 == 1)) {
float y_5 = (q_13.y / (tall * 1.3));
float st_1 = fract((y_5 * 5.0));
d_4 = ((abs(q_13.x) - (((1.0 - y_5) * 0.36) * (0.62 + (0.38 * (1.0 - st_1))))) - (0.02 * _e94));
float _e123 = d_4;
d_4 = max(_e123, (0.16 - y_5));
g_1 = (mix(vec3(0.07, 0.19, 0.11), vec3(0.17, 0.32, 0.16), _e94) * (0.75 + (0.45 * st_1)));
} else {
if ((s_2 == 2)) {
d_4 = ((length(((q_13 - vec2(0.0, (tall * 0.98))) * vec2(0.72, 1.7))) - 0.4) - (0.06 * _e88));
g_1 = mix(vec3(0.11, 0.24, 0.1), vec3(0.28, 0.42, 0.15), _e94);
} else {
d_4 = ((min((length((q_13 - vec2(0.0, (tall * 0.82)))) - (0.33 * (0.75 + (0.4 * h_3.y)))), min((length((q_13 - vec2(-0.2, (tall * 0.62)))) - 0.23), (length((q_13 - vec2(0.21, (tall * 0.64)))) - 0.24))) - (0.14 * (_e88 - 0.5))) - (0.05 * (_e94 - 0.5)));
g_1 = mix(vec3(0.14, 0.3, 0.08), vec3(0.42, 0.5, 0.14), ((_e94 * 0.8) + (0.2 * h_3.y)));
vec3 _e224 = g_1;
g_1 = mix(_e224, vec3(0.72, 0.36, 0.1), (step(0.9, h_3.y) * 0.8));
}
}
vec4 _e235 = c_9;
vec3 _e236 = g_1;
float _e251 = d_4;
float _e254 = ink(_e251, (f * 1.3));
vec4 _e255 = over(_e235, (((_e236 * a_7.sun) * (0.7 + (0.55 * lisse(0.1, (tall * 1.2), q_13.y)))) * 1.1), _e254);
return _e255;
}
vec4 house(vec4 o_2, vec2 e_2, vec2 h_4, Air a_8, float f_1) {
bool local_17 = false;
vec4 c_10 = vec4(0.0);
float w_3 = (0.52 + (0.3 * h_4.x));
float t_3 = (0.46 + (0.36 * step(0.55, h_4.y)));
if (!((abs(e_2.x) > (w_3 + 0.15)))) {
local_17 = (e_2.y > (t_3 + 0.75));
} else {
local_17 = true;
}
bool _e30 = local_17;
if (_e30) {
return o_2;
}
float _e55 = noise((e_2 * 40.0));
vec3 wall_2 = ((mix(vec3(0.86, 0.8, 0.68), mix(vec3(0.78, 0.5, 0.38), vec3(0.62, 0.72, 0.76), step(0.6, h_4.x)), step(0.35, h_4.y)) * a_8.sun) * (0.92 + (0.1 * _e55)));
float _e70 = box((e_2 - vec2(0.0, (t_3 * 0.5))), vec2(w_3, (t_3 * 0.5)), 0.005);
vec2 g_7 = vec2(((((e_2.x / w_3) * 0.5) + 0.5) * 4.0), (((t_3 - e_2.y) * 2.4) + 0.15));
vec3 _e88 = windows(g_7, (h_4 * 90.0), a_8, wall_2);
float _e89 = ink(_e70, f_1);
vec4 _e90 = over(o_2, _e88, _e89);
c_10 = _e90;
vec4 _e92 = c_10;
float _e108 = box((e_2 - vec2((w_3 * 0.25), 0.14)), vec2(0.075, 0.14), 0.01);
float _e109 = ink(_e108, f_1);
vec4 _e110 = over(_e92, (vec3(0.34, 0.2, 0.13) * a_8.sun), _e109);
c_10 = _e110;
float _e122 = box((e_2 - vec2((-(w_3) * 0.45), (t_3 + 0.32))), vec2(0.055, 0.16), 0.01);
vec4 _e123 = c_10;
float _e130 = ink(_e122, f_1);
vec4 _e131 = over(_e123, (vec3(0.55, 0.32, 0.25) * a_8.sun), _e130);
c_10 = _e131;
float y_6 = (e_2.y - t_3);
float rf = max(((abs(e_2.x) - (w_3 + 0.07)) + (y_6 * 1.15)), max(-(y_6), (y_6 - 0.4)));
vec4 _e147 = c_10;
float _e172 = ink(rf, f_1);
vec4 _e173 = over(_e147, ((mix(vec3(0.62, 0.28, 0.19), vec3(0.3, 0.3, 0.36), step(0.5, h_4.x)) * a_8.sun) * (0.72 + (0.35 * step(0.18, fract((y_6 * 13.0)))))), _e172);
return _e173;
}
vec4 tower(vec4 o_3, vec2 e_3, vec2 h_5, float id_1, float half_1, Air a_9, float f_2) {
vec3 wall_1 = vec3(0.52, 0.44, 0.4);
float d_5 = 0.0;
vec3 b_3 = vec3(0.0);
bool local_18 = false;
vec4 c_11 = vec4(0.0);
float t_4 = ((1.4 + ((3.6 * h_5.x) * h_5.x)) + (0.5 * h_5.y));
float w_4 = (half_1 * (0.8 + (0.18 * h_5.y)));
if ((e_3.y > (t_4 + 0.7))) {
return o_3;
}
int style = int((h_5.y * 3.99));
switch(style) {
case 0: {
wall_1 = vec3(0.6, 0.36, 0.28);
break;
}
case 1: {
wall_1 = vec3(0.7, 0.66, 0.58);
break;
}
case 2: {
wall_1 = vec3(0.3, 0.4, 0.48);
break;
}
default: {
break;
}
}
vec3 _e49 = wall_1;
wall_1 = (_e49 * (a_9.sun * (0.86 + (0.18 * step(e_3.x, (w_4 * 0.4))))));
d_5 = max((abs(e_3.x) - w_4), (e_3.y - t_4));
float cols = (4.0 + floor((h_5.x * 4.0)));
vec2 g_8 = vec2(((((e_3.x / w_4) * 0.5) + 0.5) * cols), (((t_4 - 0.16) - e_3.y) * 3.1));
vec3 _e88 = wall_1;
b_3 = _e88;
if ((e_3.y < (t_4 - 0.16))) {
local_18 = (e_3.y > 0.55);
} else {
local_18 = false;
}
bool _e100 = local_18;
if (_e100) {
vec3 _e105 = wall_1;
vec3 _e106 = windows(g_8, vec2((id_1 * 13.0), 7.0), a_9, _e105);
b_3 = _e106;
}
if ((e_3.y < 0.5)) {
float s_6 = ((((e_3.x / w_4) * 0.5) + 0.5) * 3.0);
vec2 _e124 = hash2_(vec2((floor(s_6) + (id_1 * 5.0)), 71.0));
float _e126 = band(_e124.x);
float _e138 = box(vec2((fract(s_6) - 0.5), (e_3.y - 0.19)), vec2(0.4, 0.16), 0.02);
float _e140 = ink(_e138, 0.04);
vec3 _e141 = b_3;
b_3 = mix(_e141, mix((vec3(0.16, 0.18, 0.2) * a_9.sun), (vec3(1.0, 0.8, 0.5) * (0.5 + (0.7 * _e126))), (0.25 + (0.6 * a_9.night))), _e140);
float _e175 = box(vec2((fract(s_6) - 0.5), (e_3.y - 0.42)), vec2(0.4, 0.055), 0.02);
float _e177 = ink(_e175, 0.03);
vec3 _e178 = b_3;
vec3 _e180 = tint(_e124.y);
vec3 _e182 = hue(_e124.x);
b_3 = mix(_e178, (mix(_e180, _e182, 0.4) * ((0.35 * a_9.sun) + vec3(((0.15 + (1.4 * _e126)) * (0.3 + a_9.night))))), _e177);
}
vec3 _e200 = b_3;
vec3 _e201 = wall_1;
float _e211 = ink((abs(((e_3.y - t_4) + 0.05)) - 0.035), f_2);
b_3 = mix(_e200, (_e201 * 1.15), _e211);
vec3 _e213 = b_3;
float _e214 = d_5;
float _e215 = ink(_e214, f_2);
vec4 _e216 = over(o_3, _e213, _e215);
c_11 = _e216;
float _e228 = box((e_3 - vec2((w_4 * 0.35), (t_4 + 0.16))), vec2(0.13, 0.16), 0.03);
float an = max((abs((e_3.x + (w_4 * 0.4))) - 0.016), max((t_4 - e_3.y), ((e_3.y - t_4) - 0.55)));
vec4 _e244 = c_11;
float _e251 = ink(_e228, f_2);
float _e252 = ink(an, f_2);
vec4 _e254 = over(_e244, (vec3(0.3, 0.26, 0.25) * a_9.sun), max(_e251, _e252));
c_11 = _e254;
vec4 _e255 = c_11;
float _e278 = _group_0_binding_0_fs.beat;
float _e286 = c_11.w;
c_11 = vec4((_e255.xyz + ((((vec3(1.0, 0.15, 0.1) * exp((-(length((e_3 - vec2((-(w_4) * 0.4), (t_4 + 0.55))))) * 14.0))) * a_9.night) * (0.3 + _e278)) * 1.4)), max(_e286, ((exp((-(length((e_3 - vec2((-(w_4) * 0.4), (t_4 + 0.55))))) * 14.0)) * a_9.night) * 0.5)));
vec4 _e305 = c_11;
return _e305;
}
vec4 turbine(vec4 o_4, vec2 e_4, vec2 h_6, Air a_10, float f_3) {
bool local_19 = false;
vec4 c_12 = vec4(0.0);
float t_5 = (3.0 + h_6.x);
if (!((abs(e_4.x) > 1.7))) {
local_19 = (e_4.y > (t_5 + 1.7));
} else {
local_19 = true;
}
bool _e20 = local_19;
if (_e20) {
return o_4;
}
vec3 white = (vec3(0.92, 0.94, 0.96) * a_10.sun);
float _e44 = ink(max(((abs(e_4.x) - 0.07) + (0.012 * e_4.y)), (e_4.y - t_5)), f_3);
vec4 _e45 = over(o_4, (white * (1.0 - (1.5 * e_4.x))), _e44);
c_12 = _e45;
float _e49 = _group_0_binding_0_fs.time;
float _e59 = _group_0_binding_0_fs.subject.w;
mat2x2 _e67 = rot((((_e49 * (0.9 + (0.5 * h_6.y))) + (_e59 * 0.35)) + (h_6.x * 9.0)));
vec2 q_14 = (_e67 * (e_4 - vec2(0.0, t_5)));
float k_16 = (floor(((atan(q_14.y, q_14.x) / 2.0944) + 0.5)) * 2.0944);
mat2x2 _e83 = rot(-(k_16));
vec2 b_7 = (_e83 * q_14);
vec4 _e85 = c_12;
float _e94 = limb(b_7, vec2(0.05, 0.0), vec2(1.5, 0.0), 0.062, 0.014);
float _e95 = ink(_e94, f_3);
vec4 _e96 = over(_e85, white, _e95);
c_12 = _e96;
vec4 _e97 = c_12;
float _e103 = ink((length(q_14) - 0.085), f_3);
vec4 _e104 = over(_e97, (white * 0.85), _e103);
c_12 = _e104;
vec4 _e105 = c_12;
float _e126 = _group_0_binding_0_fs.beat;
float _e130 = c_12.w;
return vec4((_e105.xyz + (((vec3(1.0, 0.1, 0.05) * exp((-(length((e_4 - vec2(0.0, (t_5 + 0.08))))) * 12.0))) * a_10.night) * _e126)), _e130);
}
vec4 sail(vec4 o_5, vec2 e0_, vec2 h_7, Air a_11, float f_4) {
bool local_20 = false;
bool local_21 = false;
vec4 c_13 = vec4(0.0);
float _e7 = _group_0_binding_0_fs.time;
mat2x2 _e17 = rot((0.06 * sin(((_e7 * 0.9) + (h_7.x * 9.0)))));
float _e20 = _group_0_binding_0_fs.time;
vec2 e_12 = (_e17 * (e0_ - vec2(0.0, (0.04 * sin(((_e20 * 1.1) + (h_7.y * 9.0)))))));
if (!((abs(e_12.x) > 0.9))) {
local_20 = (e_12.y > 1.7);
} else {
local_20 = true;
}
bool _e45 = local_20;
if (!(_e45)) {
local_21 = (e_12.y < -0.2);
} else {
local_21 = true;
}
bool _e53 = local_21;
if (_e53) {
return o_5;
}
float hull = max(((e_12.y - 0.12) - ((0.1 * e_12.x) * e_12.x)), max(((-0.1 - e_12.y) + ((0.5 * e_12.x) * e_12.x)), (abs(e_12.x) - 0.52)));
float main_ = max(max((-(e_12.x) + 0.03), (0.2 - e_12.y)), ((e_12.x * 1.0) + ((e_12.y - 1.45) * 0.42)));
float jib = max(max((e_12.x + 0.03), (0.22 - e_12.y)), (-(e_12.x) + ((e_12.y - 1.3) * 0.42)));
float _e124 = ink(main_, f_4);
vec4 _e125 = over(o_5, ((vec3(0.96, 0.95, 0.9) * a_11.sun) * (0.85 + (0.3 * e_12.y))), _e124);
c_13 = _e125;
vec4 _e127 = c_13;
vec3 _e133 = tint(h_7.x);
float _e138 = ink(jib, f_4);
vec4 _e139 = over(_e127, (mix(vec3(0.9, 0.3, 0.2), _e133, 0.4) * a_11.sun), _e138);
c_13 = _e139;
vec4 _e140 = c_13;
float _e155 = ink(hull, f_4);
vec4 _e156 = over(_e140, ((mix(vec3(0.92), vec3(0.18, 0.28, 0.45), step(0.5, h_7.y)) * a_11.sun) * 0.9), _e155);
return _e156;
}
vec4 cactus(vec4 o_6, vec2 e_5, vec2 h_8, Air a_12, float f_5) {
bool local_22 = false;
float d_6 = 0.0;
float t_6 = (0.55 + (0.55 * h_8.x));
if (!((abs(e_5.x) > 0.5))) {
local_22 = (e_5.y > (t_6 + 0.2));
} else {
local_22 = true;
}
bool _e22 = local_22;
if (_e22) {
return o_6;
}
float _e30 = limb(e_5, vec2(0.0, 0.0), vec2(0.0, t_6), 0.075, 0.07);
d_6 = _e30;
float _e32 = d_6;
float _e43 = limb(e_5, vec2(0.0, (t_6 * 0.4)), vec2(0.22, (t_6 * 0.44)), 0.045, 0.05);
float _e54 = limb(e_5, vec2(0.22, (t_6 * 0.44)), vec2(0.23, (t_6 * 0.8)), 0.05, 0.045);
d_6 = min(_e32, min(_e43, _e54));
float _e57 = d_6;
float _e68 = limb(e_5, vec2(0.0, (t_6 * 0.55)), vec2(-0.2, (t_6 * 0.58)), 0.042, 0.045);
float _e79 = limb(e_5, vec2(-0.2, (t_6 * 0.58)), vec2(-0.2, (t_6 * 0.86)), 0.045, 0.04);
d_6 = min(_e57, min(_e68, _e79));
float _e99 = d_6;
float _e100 = ink(_e99, f_5);
vec4 _e101 = over(o_6, ((vec3(0.24, 0.42, 0.22) * a_12.sun) * (0.8 + (0.3 * step(0.5, fract((e_5.x * 26.0)))))), _e100);
return _e101;
}
vec4 cow(vec4 o_7, vec2 e_6, vec2 h_9, Air a_13, float f_6) {
bool local_23 = false;
float d_7 = 0.0;
if (!((abs(e_6.x) > 0.4))) {
local_23 = (e_6.y > 0.42);
} else {
local_23 = true;
}
bool _e16 = local_23;
if (_e16) {
return o_7;
}
vec2 q_15 = vec2((e_6.x * ((h_9.y > 0.5) ? 1.0 : -1.0)), e_6.y);
float _e35 = box((q_15 - vec2(0.0, 0.215)), vec2(0.165, 0.08), 0.05);
d_7 = _e35;
float _e37 = d_7;
float _e52 = limb(q_15, vec2(0.16, 0.25), vec2(0.255, (0.1 + (0.14 * step(0.5, h_9.x)))), 0.04, 0.034);
d_7 = min(_e37, _e52);
float _e54 = d_7;
d_7 = min(_e54, max((min(abs((abs(q_15.x) - 0.125)), abs((abs(q_15.x) - 0.095))) - 0.016), max((q_15.y - 0.18), -(q_15.y))));
float _e89 = noise(((q_15 * 11.0) + (h_9 * 50.0)));
float _e95 = d_7;
float _e96 = ink(_e95, f_6);
vec4 _e97 = over(o_7, (mix(vec3(0.94, 0.92, 0.88), vec3(0.2, 0.13, 0.1), step(0.52, _e89)) * a_13.sun), _e96);
return _e97;
}
vec3 row(vec3 c0_2, vec2 p_13, float x0_, float z, float w_2, float seed, Air a_14) {
bool local_24 = false;
vec4 o_8 = vec4(0.0);
bool local_25 = false;
bool local_26 = false;
bool local_27 = false;
float ground = (-0.02 - (0.9 / z));
float y_7 = ((p_13.y - ground) * z);
if (!((y_7 < -0.12))) {
local_24 = (y_7 > 5.6);
} else {
local_24 = true;
}
bool _e22 = local_24;
if (_e22) {
return c0_2;
}
float x_9 = ((x0_ + (p_13.x * z)) / w_2);
float id_5 = floor(x_9);
vec2 _e29 = hash2_(vec2(id_5, seed));
vec2 _e33 = hash2_(vec2(id_5, (seed + 40.0)));
float mid_1 = ((id_5 + 0.5) * w_2);
float _e42 = noise(vec2((mid_1 * 0.16), (z * 0.5)));
int _e48 = country((mid_1 + ((_e42 - 0.5) * 34.0)));
float half_3 = (w_2 * 0.5);
vec2 e_13 = vec2((((fract(x_9) - 0.5) * w_2) - (((_e33.y - 0.5) * w_2) * 0.3)), y_7);
float _e63 = px();
float f_13 = ((_e63 * z) * 1.2);
bool near = (z < 15.0);
switch(_e48) {
case 0: {
if ((_e29.x < 0.52)) {
vec4 _e75 = o_8;
vec4 _e77 = tree(_e75, e_13, _e33, 0, a_14, f_13);
o_8 = _e77;
} else {
if ((_e29.x < 0.68)) {
local_25 = !(near);
} else {
local_25 = false;
}
bool _e85 = local_25;
if (_e85) {
vec4 _e86 = o_8;
vec4 _e87 = house(_e86, e_13, _e33, a_14, f_13);
o_8 = _e87;
} else {
if ((_e29.x < 0.9)) {
local_26 = near;
} else {
local_26 = false;
}
bool _e94 = local_26;
if (_e94) {
vec4 _e95 = o_8;
vec4 _e96 = cow(_e95, e_13, _e33, a_14, f_13);
o_8 = _e96;
}
}
}
break;
}
case 1: {
if ((_e29.x < 0.7)) {
vec4 _e100 = o_8;
vec4 _e101 = house(_e100, e_13, _e33, a_14, f_13);
o_8 = _e101;
} else {
vec4 _e102 = o_8;
vec4 _e104 = tree(_e102, e_13, _e33, 0, a_14, f_13);
o_8 = _e104;
}
break;
}
case 2: {
vec4 _e105 = o_8;
vec4 _e111 = tower(_e105, vec2(((fract(x_9) - 0.5) * w_2), y_7), _e29, id_5, half_3, a_14, f_13);
o_8 = _e111;
break;
}
case 3: {
if (!(near)) {
if ((_e29.x < 0.3)) {
vec4 _e116 = o_8;
vec4 _e117 = sail(_e116, e_13, _e33, a_14, f_13);
o_8 = _e117;
}
} else {
if ((_e29.x < 0.14)) {
vec4 _e121 = o_8;
vec4 _e122 = sail(_e121, e_13, _e33, a_14, f_13);
o_8 = _e122;
}
}
break;
}
case 4: {
vec4 _e123 = o_8;
vec4 _e141 = tree(_e123, vec2((((fract(x_9) - 0.5) * w_2) - ((_e33.y - 0.5) * 0.4)), y_7), _e33, ((_e29.x > 0.35) ? 1 : 0), a_14, f_13);
o_8 = _e141;
break;
}
case 5: {
if ((_e29.x < 0.7)) {
vec4 _e145 = o_8;
vec4 _e147 = tree(_e145, e_13, _e33, 1, a_14, f_13);
o_8 = _e147;
} else {
if ((_e29.x < 0.78)) {
vec4 _e151 = o_8;
vec4 _e152 = house(_e151, e_13, _e33, a_14, f_13);
o_8 = _e152;
}
}
break;
}
case 6: {
if ((_e29.x < 0.3)) {
local_27 = !(near);
} else {
local_27 = false;
}
bool _e160 = local_27;
if (_e160) {
vec4 _e161 = o_8;
vec4 _e162 = turbine(_e161, e_13, _e33, a_14, f_13);
o_8 = _e162;
} else {
if ((_e29.x > 0.86)) {
vec4 _e166 = o_8;
vec4 _e168 = tree(_e166, e_13, _e33, 0, a_14, f_13);
o_8 = _e168;
}
}
break;
}
default: {
if ((_e29.x < 0.42)) {
vec4 _e172 = o_8;
vec4 _e173 = cactus(_e172, e_13, _e33, a_14, f_13);
o_8 = _e173;
}
break;
}
}
float _e175 = o_8.w;
if ((_e175 <= 0.0)) {
return c0_2;
}
vec4 _e178 = o_8;
float _e196 = o_8.w;
return mix(c0_2, mix(_e178.xyz, a_14.haze, (clamp(((z - 6.0) / 60.0), 0.0, 0.7) * (1.0 - (0.45 * a_14.night)))), _e196);
}
vec3 soil(vec2 p_14, float x0_1, Air a_15) {
vec3 g_2 = vec3(0.0);
vec3 c_14 = vec3(0.0);
float z_4 = (0.9 / max((-0.02 - p_14.y), 0.004));
float x_10 = (x0_1 + (p_14.x * z_4));
float _e18 = noise(vec2((x_10 * 0.16), (z_4 * 0.5)));
int _e24 = country((x_10 + ((_e18 - 0.5) * 34.0)));
vec2 q_16 = vec2(x_10, z_4);
float _e31 = noise(vec2((x_10 * 2.2), (z_4 * 3.0)));
float far = lisse(4.0, 60.0, z_4);
switch(_e24) {
case 0: {
vec2 id_6 = floor(vec2((x_10 / 13.0), (log2(z_4) * 1.6)));
vec2 _e43 = hash2_(id_6);
g_2 = mix(vec3(0.26, 0.42, 0.14), vec3(0.4, 0.5, 0.18), _e43.x);
vec3 _e54 = g_2;
g_2 = mix(_e54, vec3(0.66, 0.58, 0.24), step(0.72, _e43.y));
vec3 _e63 = g_2;
g_2 = (_e63 * (0.82 + (0.25 * step(0.5, fract((((x_10 * 0.5) * step(0.5, _e43.x)) + (z_4 * 0.9)))))));
break;
}
case 1: {
g_2 = mix(vec3(0.28, 0.42, 0.18), vec3(0.4, 0.39, 0.37), step(0.5, fract((z_4 * 0.21))));
break;
}
case 2: {
g_2 = (vec3(0.27, 0.27, 0.29) * (0.9 + (0.2 * _e31)));
vec3 _e104 = g_2;
g_2 = mix(_e104, vec3(0.85, 0.82, 0.7), (step(0.92, fract((z_4 * 0.35))) * step(0.5, fract((x_10 * 0.5)))));
break;
}
case 3: {
float t_7 = _group_0_binding_0_fs.time;
float _e135 = noise(vec2(((x_10 * 0.55) + (t_7 * 0.4)), ((z_4 * 1.5) - (t_7 * 0.7))));
float _e147 = noise(vec2(((x_10 * 1.5) - (t_7 * 0.6)), ((z_4 * 3.4) + t_7)));
float w_5 = ((_e135 * 0.6) + (_e147 * 0.4));
float _e151 = ratio();
vec2 _e154 = moon_at((_e151 * 0.5));
float _e156 = ratio();
vec2 _e159 = sun_at((_e156 * 0.5));
float _e161 = day();
float sx_1 = ((_e161 > 0.5) ? _e159.x : _e154.x);
g_2 = mix(vec3(0.05, 0.27, 0.36), vec3(0.1, 0.42, 0.5), w_5);
vec3 _e174 = g_2;
c_14 = mix((_e174 * a_15.sun), a_15.haze, (0.16 + (0.42 * far)));
vec3 _e184 = c_14;
vec3 _e185 = sunlight();
float _e195 = _group_0_binding_0_fs.sky.y;
float _e204 = _group_0_binding_0_fs.bass;
c_14 = (_e184 + (((_e185 + (((vec3(0.4, 0.5, 0.7) * a_15.night) * (1.0 - _e195)) * 0.7)) * lisse(0.56, 0.8, (w_5 + (0.1 * _e204)))) * (0.1 + (0.9 * exp((-(abs((p_14.x - sx_1))) * 5.0))))));
vec3 _e225 = c_14;
float _e234 = _group_0_binding_0_fs.bass;
c_14 = (_e225 + ((((vec3(0.9, 0.95, 1.0) * a_15.sun) * lisse((0.8 - (0.1 * _e234)), 0.9, w_5)) * 0.45) * (1.0 - far)));
vec3 _e248 = c_14;
return _e248;
}
case 4: {
g_2 = mix(vec3(0.13, 0.24, 0.09), vec3(0.28, 0.27, 0.13), _e31);
break;
}
case 5: {
g_2 = mix(vec3(0.25, 0.36, 0.17), vec3(0.45, 0.45, 0.44), lisse(0.45, 0.7, _e31));
break;
}
case 6: {
float _e278 = _group_0_binding_0_fs.time;
float _e285 = noise(vec2(((x_10 * 0.4) - (_e278 * 0.9)), (z_4 * 0.9)));
g_2 = (vec3(0.78, 0.6, 0.24) * (0.78 + (0.35 * _e285)));
vec3 _e291 = g_2;
float _e301 = noise(vec2((x_10 * 0.9), (z_4 * 0.45)));
float _e310 = noise(vec2((x_10 * 6.0), (z_4 * 5.0)));
g_2 = mix(_e291, vec3(0.85, 0.18, 0.12), ((lisse(0.7, 0.78, _e301) * lisse(0.4, 0.75, _e310)) * (1.0 - far)));
break;
}
default: {
float _e332 = noise(vec2((x_10 * 0.5), (z_4 * 1.7)));
g_2 = mix(vec3(0.76, 0.48, 0.28), vec3(0.88, 0.62, 0.38), _e332);
break;
}
}
vec3 _e334 = g_2;
float _e350 = _group_0_binding_0_fs.land.w;
return (mix(((_e334 * (0.8 + (0.3 * _e31))) * a_15.sun), a_15.haze, (0.62 * far)) + ((a_15.haze * _e350) * 0.15));
}
vec3 scenery(vec2 p_15, float x0_2, Air a_16, float wide_4) {
vec3 c_15 = vec3(0.0);
vec3 g_3 = vec3(0.0);
vec2 d_11 = vec2(p_15.x, (p_15.y - -0.02));
if ((d_11.y > 0.0)) {
float x_11 = (x0_2 + (p_15.x * 60.0));
float r_5 = fract((x_11 / 128.0));
int _e20 = country(x_11);
float near_1 = lisse(0.9, 1.0, r_5);
float _e24 = far_top(x_11, _e20);
float _e29 = far_top(x_11, ((_e20 + 1) % 8));
float top_1 = mix(_e24, _e29, near_1);
int k_17 = ((near_1 > 0.5) ? ((_e20 + 1) % 8) : _e20);
float _e39 = px();
if ((d_11.y > (top_1 - _e39))) {
vec3 _e44 = heaven(d_11, wide_4, (x0_2 * 0.004));
vec3 _e45 = rainbow(d_11);
c_15 = (_e44 + _e45);
vec2 _e47 = sun_at(wide_4);
float e_14 = length((d_11 - _e47));
vec3 _e50 = c_15;
vec3 _e51 = sunlight();
float _e68 = _group_0_binding_0_fs.sky.y;
c_15 = (_e50 + ((_e51 * ((lisse(0.041, 0.036, e_14) * 1.4) + (0.3 * exp((-(e_14) * 16.0))))) * (1.0 - _e68)));
}
float _e74 = px();
if ((d_11.y < (top_1 + _e74))) {
vec3 _e79 = far_tone(_e20, vec2(x_11, d_11.y), top_1);
g_3 = _e79;
if ((near_1 > 0.0)) {
vec3 _e83 = g_3;
vec3 _e90 = far_tone(((_e20 + 1) % 8), vec2(x_11, d_11.y), top_1);
g_3 = mix(_e83, _e90, near_1);
}
vec3 _e92 = g_3;
float _e100 = noise(vec2((x_11 * 0.6), (d_11.y * 60.0)));
g_3 = (_e92 * (a_16.sun * (0.88 + (0.2 * _e100))));
if ((k_17 == 2)) {
vec2 q_17 = vec2((x_11 * 0.28), (d_11.y * 60.0));
vec3 _e115 = g_3;
float _e121 = hash(floor(q_17));
float _e122 = band(_e121);
float _e140 = box((fract((q_17 * vec2(5.0, 1.0))) - vec2(0.5)), vec2(0.24, 0.25), 0.02);
float _e142 = ink(_e140, 0.12);
float _e148 = hash(floor((q_17 * vec2(5.0, 1.0))));
g_3 = mix(_e115, (vec3(1.0, 0.76, 0.42) * (0.3 + (1.2 * _e122))), ((_e142 * step(0.45, _e148)) * lisse(0.3, 0.8, a_16.night)));
}
vec3 _e158 = g_3;
g_3 = mix(_e158, a_16.haze, (mix(((_e20 == 5) ? 0.26 : 0.52), ((_e20 == 4) ? 0.26 : 0.52), near_1) * (1.0 - (0.35 * a_16.night))));
vec3 _e178 = c_15;
vec3 _e179 = g_3;
float _e185 = _group_0_binding_0_fs.size.y;
c_15 = mix(_e178, _e179, clamp((((top_1 - d_11.y) * _e185) + 0.5), 0.0, 1.0));
}
} else {
vec3 _e193 = soil(p_15, x0_2, a_16);
c_15 = _e193;
}
vec3 _e194 = c_15;
vec3 _e198 = row(_e194, p_15, x0_2, 32.0, 3.4, 11.0, a_16);
c_15 = _e198;
vec3 _e199 = c_15;
vec3 _e205 = row(_e199, p_15, (x0_2 + 1.3), 20.0, 2.9, 12.0, a_16);
c_15 = _e205;
vec3 _e206 = c_15;
vec3 _e212 = row(_e206, p_15, (x0_2 + 0.6), 12.5, 2.5, 13.0, a_16);
c_15 = _e212;
vec3 _e213 = c_15;
vec3 _e219 = row(_e213, p_15, (x0_2 + 1.9), 8.0, 3.1, 14.0, a_16);
return _e219;
}
float gone() {
int _e0 = variant();
if ((_e0 == 1)) {
float _e6 = _group_0_binding_0_fs.go.x;
float x_12 = (_e6 * 2.0);
return (x_12 - (8192.0 * floor((x_12 / 8192.0))));
}
float _e18 = _group_0_binding_0_fs.go.x;
return _e18;
}
float tunnel(float x_5) {
float d_8 = 999.0;
float f_14 = (fract((x_5 / 128.0)) * 128.0);
int _e8 = country(x_5);
if ((_e8 == 5)) {
d_8 = (abs((f_14 - 70.0)) - 17.0);
}
float w_6 = (x_5 - (8192.0 * floor(((x_5 / 8192.0) + 0.5))));
float _e24 = d_8;
return min(_e24, (abs(w_6) - 26.0));
}
vec3 cave(vec3 c0_3, vec2 p_16, float x0_3, Air a_17) {
vec3 c_16 = vec3(0.0);
float x_13 = (x0_3 + (p_16.x * 4.0));
float _e8 = tunnel(x_13);
float _e14 = noise(vec2((p_16.y * 6.0), 3.0));
float arch = (_e8 + (0.35 * _e14));
if ((_e8 > 2.2)) {
return c0_3;
}
float _e20 = px();
float f_15 = (_e20 * 4.0);
float _e28 = fbm(vec2((x_13 * 0.9), (p_16.y * 7.0)));
if ((_e8 > 0.0)) {
float face_1 = (_e8 - (2.2 * (1.0 - lisse(0.5, -0.32, p_16.y))));
vec3 rock = ((vec3(0.42, 0.4, 0.4) * (0.5 + (0.9 * _e28))) * a_17.sun);
float _e58 = ink(((face_1 * 0.5) + (0.25 * (_e28 - 0.5))), f_15);
return mix(c0_3, rock, _e58);
}
vec2 g_9 = vec2(((x_13 * 1.6) + (0.5 * (floor((p_16.y * 22.0)) - (2.0 * floor((floor((p_16.y * 22.0)) * 0.5)))))), (p_16.y * 22.0));
float _e92 = hash(floor(g_9));
float _e102 = box((fract(g_9) - vec2(0.5)), vec2(0.47, 0.44), 0.05);
float _e104 = ink(_e102, 0.08);
vec3 st_2 = ((mix(vec3(0.26, 0.24, 0.25), vec3(0.34, 0.31, 0.3), _e92) * (0.55 + (0.45 * _e104))) * (0.7 + (0.6 * _e28)));
float l_8 = (fract((x_13 / 6.0)) - 0.5);
vec2 q_18 = vec2(((l_8 * 6.0) / 4.0), (p_16.y - 0.18));
float id_7 = floor((x_13 / 6.0));
float _e132 = hash(vec2(id_7, 6.0));
float _e133 = band(_e132);
float v_3 = (0.45 + (0.9 * _e133));
float _e144 = hash(vec2(id_7, 8.0));
vec3 _e145 = tint(_e144);
vec3 lamp_3 = mix(vec3(1.0, 0.68, 0.32), _e145, 0.35);
float way = lisse(0.0, -3.0, _e8);
c_16 = (st_2 * (((a_17.sun * (1.0 - way)) + vec3(0.045)) + (((lamp_3 * v_3) * exp((-(length((q_18 * vec2(1.0, 0.8)))) * 4.6))) * 1.5)));
vec3 _e174 = c_16;
float _e184 = box(q_18, vec2(0.045, 0.01), 0.008);
float _e186 = ink(_e184, 0.004);
c_16 = mix(_e174, (vec3(1.6, 1.3, 0.9) * v_3), _e186);
vec3 _e188 = c_16;
c_16 = mix(_e188, ((vec3(0.62, 0.58, 0.54) * a_17.sun) * (0.7 + (0.3 * step(0.1, fract((p_16.y * 16.0)))))), lisse(-0.9, -0.8, _e8));
vec3 _e210 = c_16;
return _e210;
}
vec3 track(vec3 c0_4, vec2 p_17, float x0_4, Air a_18, bool wires) {
vec3 c_17 = vec3(0.0);
bool local_28 = false;
vec3 b_4 = vec3(0.0);
bool local_29 = false;
bool local_30 = false;
vec3 g_4 = vec3(0.24, 0.38, 0.13);
bool local_31 = false;
float x_14 = (x0_4 + (p_17.x * 3.0));
float _e9 = px();
c_17 = c0_4;
float y_8 = (p_17.y - -0.32);
float _e14 = tunnel(x_14);
bool hole = (_e14 < 0.0);
if (!(hole)) {
local_28 = (y_8 > 0.0);
} else {
local_28 = false;
}
bool _e23 = local_28;
if (_e23) {
float e_15 = (((fract((x_14 / 7.0)) - 0.5) * 7.0) / 3.0);
float soft = (_e9 + 0.004);
if (wires) {
float post = max((abs(e_15) - 0.0075), (y_8 - 0.46));
float arm = max((abs(((y_8 - 0.425) - (0.1 * e_15))) - 0.0035), max(-(e_15), (e_15 - 0.12)));
vec3 _e52 = c_17;
float _e60 = ink(min(post, arm), soft);
c_17 = mix(_e52, (vec3(0.42, 0.45, 0.48) * a_18.sun), _e60);
float sag = (0.392 + (0.018 * pow((abs((fract((x_14 / 7.0)) - 0.5)) * 2.0), 2.0)));
vec3 _e75 = c_17;
float _e82 = ink((abs((y_8 - sag)) - 0.0009), _e9);
float _e88 = ink((abs((y_8 - 0.374)) - 0.001), _e9);
c_17 = mix(_e75, vec3(0.08), (0.8 * max(_e82, _e88)));
} else {
float post_1 = max((abs(e_15) - 0.0062), (y_8 - 0.4));
float _e106 = box(vec2(e_15, (y_8 - 0.37)), vec2(0.05, 0.004), 0.001);
float _e114 = box(vec2(e_15, (y_8 - 0.335)), vec2(0.038, 0.004), 0.001);
float bar = min(_e106, _e114);
vec3 _e116 = c_17;
float _e124 = ink(min(post_1, bar), soft);
c_17 = mix(_e116, (vec3(0.32, 0.22, 0.15) * a_18.sun), _e124);
float s_7 = pow((abs((fract((x_14 / 7.0)) - 0.5)) * 2.0), 2.0);
float _e141 = wave(fract(((p_17.x * 0.4) + 0.5)));
float v_4 = (0.004 * _e141);
float line = min(abs((((y_8 - 0.332) - (0.042 * s_7)) - v_4)), abs((((y_8 - 0.3) - (0.04 * s_7)) + v_4)));
vec3 _e159 = c_17;
float _e164 = ink((line - 0.0008), _e9);
c_17 = mix(_e159, vec3(0.07), (0.75 * _e164));
}
}
if ((y_8 > 0.004)) {
vec3 _e170 = c_17;
return _e170;
}
float deep_1 = -(y_8);
float _e180 = noise(vec2((x_14 * 2.0), (deep_1 * 30.0)));
int _e184 = country(((x_14 + (deep_1 * 9.0)) + (0.5 * _e180)));
float _e190 = noise(vec2((x_14 * 3.2), (deep_1 * 90.0)));
if ((deep_1 < 0.042)) {
b_4 = mix(vec3(0.3, 0.27, 0.26), vec3(0.46, 0.43, 0.41), _e190);
float s_8 = abs((fract((x_14 * 1.6)) - 0.5));
vec3 _e209 = b_4;
b_4 = mix(_e209, vec3(0.24, 0.16, 0.12), (lisse(0.3, 0.18, s_8) * step(deep_1, 0.02)));
vec3 _e221 = b_4;
b_4 = (_e221 * a_18.sun);
float _e229 = ink((abs((deep_1 - 0.004)) - 0.0028), _e9);
vec3 _e230 = b_4;
b_4 = mix(_e230, (vec3(0.7, 0.66, 0.64) * (a_18.sun + vec3(0.05))), _e229);
} else {
if (!((_e184 == 3))) {
if ((_e184 == 5)) {
local_30 = (fract((x_14 / 40.0)) > 0.45);
} else {
local_30 = false;
}
bool _e256 = local_30;
local_29 = _e256;
} else {
local_29 = true;
}
bool _e258 = local_29;
if (_e258) {
float e_16 = (((fract((x_14 / 1.9)) - 0.5) * 1.9) / 3.0);
float arch_1 = ((deep_1 > (0.055 + 0.255)) ? (abs(e_16) - 0.255) : (length(vec2(e_16, ((deep_1 - 0.055) - 0.255))) - 0.255));
if ((arch_1 < 0.0)) {
vec3 _e284 = soil(vec2(p_17.x, p_17.y), x0_4, a_18);
vec3 far_1 = (_e284 * 0.92);
b_4 = mix(far_1, (vec3(0.3, 0.28, 0.27) * a_18.sun), lisse(-0.012, 0.0, arch_1));
} else {
vec2 g_10 = vec2(((x_14 * 6.0) + (0.5 * (floor((deep_1 * 46.0)) - (2.0 * floor((floor((deep_1 * 46.0)) * 0.5)))))), (deep_1 * 46.0));
float _e326 = hash(floor(g_10));
float _e336 = box((fract(g_10) - vec2(0.5)), vec2(0.45, 0.42), 0.05);
float _e338 = ink(_e336, 0.1);
b_4 = ((mix(vec3(0.6, 0.54, 0.46), vec3(0.72, 0.66, 0.56), _e326) * (0.72 + (0.28 * _e338))) * a_18.sun);
}
} else {
if ((_e184 == 2)) {
vec2 g_11 = vec2(((x_14 * 5.0) + (0.5 * (floor((deep_1 * 52.0)) - (2.0 * floor((floor((deep_1 * 52.0)) * 0.5)))))), (deep_1 * 52.0));
float _e377 = hash(floor(g_11));
float _e387 = box((fract(g_11) - vec2(0.5)), vec2(0.45, 0.42), 0.05);
float _e389 = ink(_e387, 0.12);
b_4 = (mix(vec3(0.48, 0.26, 0.2), vec3(0.58, 0.33, 0.25), _e377) * (0.72 + (0.28 * _e389)));
float _e402 = fbm(vec2((x_14 * 0.8), ((deep_1 * 9.0) + 4.0)));
float id_8 = floor((x_14 / 6.0));
vec2 _e408 = hash2_(vec2(id_8, 23.0));
float tag = ((lisse(0.035, 0.015, abs((_e402 - 0.52))) * step(0.45, _e408.x)) * lisse(0.0, 0.2, ((0.5 - abs((fract((x_14 / 6.0)) - 0.5))) - 0.1)));
vec3 _e433 = b_4;
vec3 _e435 = hue(_e408.y);
vec3 _e437 = tint(_e408.x);
float _e441 = band(_e408.y);
b_4 = mix(_e433, (mix(_e435, _e437, 0.4) * (0.7 + (0.8 * _e441))), (tag * 0.9));
vec3 _e450 = b_4;
b_4 = (_e450 * a_18.sun);
} else {
switch(_e184) {
case 4: {
g_4 = vec3(0.17, 0.28, 0.1);
break;
}
case 5: {
g_4 = vec3(0.42, 0.41, 0.39);
break;
}
case 6: {
g_4 = vec3(0.62, 0.52, 0.22);
break;
}
case 7: {
g_4 = vec3(0.74, 0.47, 0.28);
break;
}
default: {
break;
}
}
vec3 _e474 = g_4;
float _e483 = noise(vec2(((x_14 * 2.6) + (deep_1 * 9.0)), (deep_1 * 60.0)));
b_4 = ((_e474 * (0.55 + (0.75 * _e483))) * a_18.sun);
vec2 _e497 = hash2_(floor(vec2((x_14 * 3.0), (deep_1 * 30.0))));
if ((_e497.x > 0.8)) {
local_31 = (_e184 != 5);
} else {
local_31 = false;
}
bool _e506 = local_31;
if (_e506) {
vec3 _e507 = b_4;
vec3 _e513 = tint(_e497.y);
b_4 = mix(_e507, (mix(vec3(0.95, 0.9, 0.75), _e513, 0.5) * a_18.sun), (0.7 * lisse(0.24, 0.08, length((((fract(vec2((x_14 * 3.0), (deep_1 * 30.0))) - vec2(0.5)) - ((_e497.yx - vec2(0.5)) * 0.4)) * vec2(0.7, 1.3))))));
}
}
}
}
if (hole) {
vec3 _e545 = b_4;
b_4 = ((_e545 * 0.1) + vec3(0.03, 0.025, 0.02));
}
vec3 _e553 = b_4;
return _e553;
}
vec3 rush(vec3 c0_5, vec2 p_18, float x0_5, Air a_19) {
bool local_32 = false;
bool local_33 = false;
if ((p_18.y > -0.24)) {
return c0_5;
}
float x_15 = (x0_5 + (p_18.x * 1.5));
float id_9 = floor((x_15 / 3.4));
vec2 _e16 = hash2_(vec2(id_9, 57.0));
if (!((_e16.x > 0.55))) {
float _e23 = tunnel(x_15);
local_32 = (_e23 < 3.0);
} else {
local_32 = true;
}
bool _e27 = local_32;
if (_e27) {
return c0_5;
}
int _e28 = country(x_15);
if (!((_e28 == 3))) {
local_33 = (_e28 == 2);
} else {
local_33 = true;
}
bool _e37 = local_33;
if (_e37) {
return c0_5;
}
float e_17 = (((fract((x_15 / 3.4)) - 0.5) * 3.4) / 1.5);
float _e63 = noise(vec2((x_15 * 7.0), 1.0));
float top_2 = ((-0.5 + ((0.06 + (0.1 * _e16.y)) * exp(((-(e_17) * e_17) * 16.0)))) + (0.022 * _e63));
vec3 g_12 = ((_e28 == 7) ? vec3(0.45, 0.28, 0.16) : ((_e28 == 6) ? vec3(0.48, 0.38, 0.14) : vec3(0.13, 0.24, 0.07)));
float _e93 = noise(vec2((x_15 * 4.0), (p_18.y * 40.0)));
return mix(c0_5, ((g_12 * a_19.sun) * (0.6 + (0.6 * _e93))), (lisse(0.03, -0.03, (p_18.y - top_2)) * 0.92));
}
vec3 wheel(vec3 c0_6, vec2 q_2, float r_1, float spin, vec3 l_1, float f_7) {
vec3 c_18 = vec3(0.0);
float d_12 = length(q_2);
if ((d_12 > (r_1 + f_7))) {
return c0_6;
}
mat2x2 _e9 = rot(spin);
vec2 e_18 = (_e9 * q_2);
float a_25 = ((atan(e_18.y, e_18.x) / TAU) * 10.0);
float spoke = ((((abs((fract(a_25) - 0.5)) / 10.0) * TAU) * d_12) - (r_1 * 0.05));
c_18 = mix(c0_6, (vec3(0.035) + (0.05 * l_1)), 0.8);
vec3 _e37 = c_18;
float _e51 = ink(min(spoke, (abs((d_12 - (r_1 * 0.8))) - (r_1 * 0.07))), f_7);
c_18 = mix(_e37, (vec3(0.62, 0.13, 0.1) * l_1), _e51);
vec3 _e53 = c_18;
float _e66 = ink((abs((d_12 - (r_1 * 0.93))) - (r_1 * 0.07)), f_7);
c_18 = mix(_e53, (vec3(0.72, 0.72, 0.74) * l_1), _e66);
vec3 _e68 = c_18;
float _e77 = ink((d_12 - (r_1 * 0.17)), f_7);
return mix(_e68, (vec3(0.55, 0.45, 0.25) * l_1), _e77);
}
vec3 coach(vec3 c0_7, vec2 e_7, float half_2, float n, vec3 l_2, Air a_20, float inside, float f_8) {
bool local_34 = false;
vec3 c_19 = vec3(0.0);
vec3 b_5 = vec3(0.0);
vec3 i_3 = vec3(0.0);
if (!((abs(e_7.x) > (half_2 + 0.08)))) {
local_34 = (e_7.y > 0.9);
} else {
local_34 = true;
}
bool _e20 = local_34;
if (_e20) {
return c0_7;
}
c_19 = c0_7;
vec2 g_13 = vec2((abs((abs(e_7.x) - (half_2 * 0.7))) - 0.13), (e_7.y - 0.085));
vec3 _e34 = c_19;
float _e39 = _group_0_binding_0_fs.go.x;
vec3 _e43 = wheel(_e34, g_13, 0.085, (-(_e39) * 2.6), l_2, f_8);
c_19 = _e43;
vec3 _e44 = c_19;
float _e63 = box(vec2((abs(e_7.x) - (half_2 * 0.7)), (e_7.y - 0.15)), vec2(0.22, 0.035), 0.01);
float _e64 = ink(_e63, f_8);
c_19 = mix(_e44, (vec3(0.08) + (0.06 * l_2)), _e64);
float _e73 = box((e_7 - vec2(0.0, 0.44)), vec2(half_2, 0.26), 0.02);
vec4 _e80 = _group_0_binding_0_fs.accent;
vec3 main_1 = mix(vec3(0.14, 0.26, 0.2), mix(_e80.xyz, vec3(0.5, 0.1, 0.1), 0.5), 0.35);
b_5 = ((mix(vec3(0.88, 0.8, 0.62), main_1, step(e_7.y, 0.415)) * (0.8 + (0.35 * lisse(0.18, 0.7, e_7.y)))) * (0.94 + (0.06 * step(0.06, fract((e_7.x * 9.0))))));
vec3 _e119 = b_5;
float _e130 = ink((abs((e_7.y - 0.415)) - 0.007), f_8);
float _e137 = ink((abs((e_7.y - 0.235)) - 0.005), f_8);
b_5 = mix(_e119, vec3(0.85, 0.66, 0.3), (_e130 + _e137));
vec3 _e140 = b_5;
b_5 = (_e140 * l_2);
float k_18 = ((((e_7.x / half_2) * 0.5) + 0.5) * 7.0);
float id_10 = (floor(k_18) + (n * 7.0));
vec2 w_7 = vec2(((((fract(k_18) - 0.5) * half_2) * 2.0) / 7.0), (e_7.y - 0.535));
float _e173 = box(w_7, vec2(((half_2 / 7.0) * 0.72), 0.085), 0.025);
if ((_e173 < f_8)) {
vec2 _e177 = hash2_(vec2(id_10, 37.0));
float _e181 = band(fract((id_10 * 0.0897)));
i_3 = mix(((a_20.haze * 0.55) + vec3(0.05)), (vec3(1.0, 0.76, 0.44) * (0.55 + (1.0 * _e181))), inside);
if ((_e177.x > 0.35)) {
float _e209 = _group_0_binding_0_fs.beat;
vec2 o_10 = (w_7 - vec2(((_e177.y - 0.5) * 0.07), (-0.03 + (0.006 * _e209))));
vec3 _e216 = i_3;
vec3 _e222 = hue(_e177.y);
float _e245 = box((o_10 + vec2(0.0, 0.045)), vec2(0.042, 0.04), 0.022);
float _e247 = ink(min((length((o_10 - vec2(0.0, 0.028))) - 0.024), _e245), f_8);
i_3 = mix(_e216, (mix(vec3(0.1, 0.07, 0.08), (_e222 * 0.25), 0.5) * (0.4 + inside)), _e247);
}
vec3 _e249 = i_3;
i_3 = (_e249 + ((0.1 * l_2) * lisse(0.02, 0.0, abs(((w_7.x + (w_7.y * 0.6)) - 0.03)))));
vec3 _e265 = b_5;
vec3 _e266 = i_3;
float _e267 = ink(_e173, f_8);
b_5 = mix(_e265, _e266, _e267);
vec3 _e269 = b_5;
float _e280 = ink((abs((_e173 - 0.006)) - 0.004), f_8);
b_5 = mix(_e269, (vec3(0.8, 0.62, 0.3) * l_2), _e280);
}
vec3 _e282 = c_19;
vec3 _e283 = b_5;
float _e284 = ink(_e73, f_8);
c_19 = mix(_e282, _e283, _e284);
float _e295 = box((e_7 - vec2(0.0, 0.715)), vec2((half_2 + 0.02), 0.035), 0.034);
vec3 _e296 = c_19;
float _e310 = ink(_e295, f_8);
c_19 = mix(_e296, ((vec3(0.24, 0.23, 0.25) * l_2) * (1.0 + (4.0 * (e_7.y - 0.715)))), _e310);
vec3 _e312 = c_19;
return _e312;
}
vec3 smoke(vec3 c0_8, vec2 q_3, vec3 l_3, Air a_21) {
bool local_35 = false;
bool local_36 = false;
bool local_37 = false;
float k_5 = 0.0;
float lit = 0.0;
int i_4 = 0;
bool local_38 = false;
if (!((q_3.x > 0.25))) {
local_35 = (q_3.y < -0.1);
} else {
local_35 = true;
}
bool _e14 = local_35;
if (!(_e14)) {
local_36 = (q_3.y > 1.75);
} else {
local_36 = true;
}
bool _e22 = local_36;
if (!(_e22)) {
local_37 = (q_3.x < -4.2);
} else {
local_37 = true;
}
bool _e30 = local_37;
if (_e30) {
return c0_8;
}
float _e34 = _group_0_binding_0_fs.go.z;
float per = (60.0 / clamp(_e34, 60.0, 180.0));
float _e48 = _group_0_binding_0_fs.time;
float _e53 = _group_0_binding_0_fs.time;
float _e59 = fbm(((q_3 * 4.2) + vec2((_e48 * 2.2), (-(_e53) * 0.4))));
float per2_ = (per * 0.5);
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e194 = i_4;
i_4 = (_e194 + 1);
}
loop_init_3 = false;
int _e64 = i_4;
if ((_e64 < 12)) {
} else {
break;
}
{
float _e70 = _group_0_binding_0_fs.shape.w;
int _e71 = i_4;
float age = (_e70 + (per2_ * float(_e71)));
float _e78 = _group_0_binding_0_fs.subject.w;
int _e81 = i_4;
vec2 _e86 = hash2_(vec2(((_e78 * 2.0) - float(_e81)), 45.0));
vec2 at_3 = vec2(((-1.2 * age) - ((0.06 * age) * age)), ((0.42 * (1.0 - exp((-(age) * 1.8)))) + ((0.1 * age) * (0.6 + (0.5 * _e86.x)))));
float r_6 = (0.1 + ((0.19 * pow(age, 0.75)) * (0.8 + (0.5 * _e86.y))));
vec2 e_19 = (q_3 - at_3);
if (!((abs(e_19.x) > (r_6 * 1.4)))) {
local_38 = (abs(e_19.y) > (r_6 * 1.4));
} else {
local_38 = true;
}
bool _e138 = local_38;
if (_e138) {
continue;
}
float d_13 = ((length(e_19) / r_6) + ((_e59 - 0.5) * 0.85));
float v_5 = ((lisse(1.0, 0.55, d_13) * exp((-(age) * 0.34))) * (1.0 - (0.15 * _e86.x)));
float _e160 = lit;
float _e179 = k_5;
float _e181 = k_5;
lit = mix(_e160, clamp(((0.62 + ((0.55 * (e_19.y - (0.25 * e_19.x))) / r_6)) + ((_e59 - 0.5) * 0.5)), 0.15, 1.2), (v_5 / max(((_e179 + v_5) - (_e181 * v_5)), 0.01)));
float _e188 = k_5;
float _e190 = k_5;
k_5 = ((_e188 + v_5) - (_e190 * v_5));
}
}
float _e206 = lit;
float _e212 = k_5;
return mix(c0_8, ((vec3(0.94, 0.93, 0.92) * ((l_3 * 0.92) + vec3(0.03))) * (0.45 + (0.65 * _e206))), (_e212 * 0.93));
}
vec3 engine(vec3 c0_9, vec2 p_19, vec2 at, float s_3, vec3 l_4, Air a_22, float inside_1) {
vec3 c_20 = vec3(0.0);
int i_5 = 0;
int i_6 = 0;
vec2 q_19 = ((p_19 - at) / vec2(s_3));
float _e10 = px();
float f_16 = (_e10 / s_3);
c_20 = c0_9;
float _e16 = _group_0_binding_0_fs.go.x;
float spin_1 = (-(_e16) * 1.55);
if ((q_19.y > 1.0)) {
vec3 _e23 = c_20;
return _e23;
}
if ((q_19.x < -0.86)) {
float x_16 = (q_19.x + 0.9);
if ((x_16 > -0.8)) {
vec2 e_20 = vec2((x_16 + 0.38), q_19.y);
vec3 _e36 = c_20;
vec3 _e48 = wheel(_e36, vec2((abs(e_20.x) - 0.2), (e_20.y - 0.09)), 0.09, (spin_1 * 1.7), l_4, f_16);
c_20 = _e48;
float _e57 = box((e_20 - vec2(0.0, 0.39)), vec2(0.35, 0.2), 0.02);
vec3 _e58 = c_20;
float _e70 = ink(_e57, f_16);
c_20 = mix(_e58, ((vec3(0.07, 0.09, 0.09) * l_4) * (1.2 + (1.4 * e_20.y))), _e70);
vec3 _e72 = c_20;
float _e86 = box((e_20 - vec2(0.0, 0.385)), vec2(0.29, 0.13), 0.02);
float _e90 = ink((abs(_e86) - 0.006), f_16);
c_20 = mix(_e72, (vec3(0.8, 0.62, 0.28) * l_4), _e90);
float _e107 = noise((e_20 * 26.0));
float coal = (((e_20.y - 0.59) - (0.075 * (1.0 - pow((e_20.x / 0.34), 2.0)))) - (0.03 * _e107));
vec3 _e111 = c_20;
float _e118 = noise((e_20 * 60.0));
float _e130 = ink(max(coal, max((abs(e_20.x) - 0.33), (0.585 - e_20.y))), f_16);
c_20 = mix(_e111, (vec3(0.05) + ((0.1 * l_4) * _e118)), _e130);
vec3 _e132 = c_20;
float _e143 = box((e_20 - vec2(0.0, 0.18)), vec2(0.37, 0.03), 0.01);
float _e144 = ink(_e143, f_16);
c_20 = mix(_e132, vec3(0.1), _e144);
vec3 _e146 = c_20;
return _e146;
}
float y_9 = (x_16 + 0.86);
float n_7 = floor((-(y_9) / 1.72));
float _e163 = _group_0_binding_0_fs.time;
vec2 e_21 = vec2((-((fract((-(y_9) / 1.72)) - 0.5)) * 1.72), (q_19.y + (0.004 * sin(((_e163 * 9.0) + (n_7 * 2.0))))));
vec3 _e174 = c_20;
float _e185 = ink(max((abs((q_19.y - 0.21)) - 0.018), 0.0), f_16);
c_20 = mix(_e174, vec3(0.06), (_e185 * step(0.8, abs(e_21.x))));
vec3 _e192 = c_20;
vec3 _e194 = coach(_e192, e_21, 0.8, n_7, l_4, a_22, inside_1, f_16);
return _e194;
}
if ((q_19.x > 1.3)) {
vec3 _e198 = c_20;
return _e198;
}
vec3 ink_1 = vec3(0.055, 0.07, 0.075);
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e221 = i_5;
i_5 = (_e221 + 1);
}
loop_init_4 = false;
int _e205 = i_5;
if ((_e205 < 3)) {
} else {
break;
}
{
vec3 _e208 = c_20;
int _e209 = i_5;
vec3 _e219 = wheel(_e208, (q_19 - vec2((-0.36 + (0.35 * float(_e209))), 0.16)), 0.16, spin_1, l_4, f_16);
c_20 = _e219;
}
}
vec3 _e223 = c_20;
vec3 _e231 = wheel(_e223, (q_19 - vec2(0.69, 0.088)), 0.088, (spin_1 * 1.8), l_4, f_16);
c_20 = _e231;
vec3 _e232 = c_20;
vec3 _e240 = wheel(_e232, (q_19 - vec2(0.9, 0.088)), 0.088, (spin_1 * 1.8), l_4, f_16);
c_20 = _e240;
vec3 _e241 = c_20;
vec3 _e249 = wheel(_e241, (q_19 - vec2(-0.7, 0.095)), 0.095, (spin_1 * 1.7), l_4, f_16);
c_20 = _e249;
vec3 _e250 = c_20;
float _e264 = box((q_19 - vec2(0.08, 0.3)), vec2(0.95, 0.028), 0.006);
float _e265 = ink(_e264, f_16);
c_20 = mix(_e250, (vec3(0.55, 0.12, 0.09) * l_4), _e265);
float _e275 = box((q_19 - vec2(0.78, 0.215)), vec2(0.13, 0.07), 0.02);
vec3 _e276 = c_20;
float _e286 = ink(_e275, f_16);
c_20 = mix(_e276, ((ink_1 * l_4) * (2.4 + (9.0 * (q_19.y - 0.215)))), _e286);
float by = ((q_19.y - 0.5) / 0.165);
float tone_1 = ((1.0 + ((1.9 * lisse(-0.6, 0.75, by)) * lisse(1.05, 0.7, by))) - (0.45 * lisse(0.0, -1.0, by)));
float _e318 = box((q_19 - vec2(0.27, 0.5)), vec2(0.66, 0.165), 0.02);
vec3 _e319 = c_20;
float _e330 = ink(_e318, f_16);
c_20 = mix(_e319, (((mix(ink_1, vec3(0.06, 0.2, 0.15), 0.65) * l_4) * tone_1) * 1.7), _e330);
float rings = ((abs((fract(((q_19.x + 0.05) * 3.6)) - 0.5)) / 3.6) - 0.009);
vec3 _e345 = c_20;
float _e357 = ink(max(rings, (_e318 + 0.001)), f_16);
c_20 = mix(_e345, (((vec3(0.86, 0.66, 0.3) * l_4) * tone_1) * 0.7), (_e357 * step(q_19.x, 0.7)));
float _e371 = box((q_19 - vec2(0.86, 0.5)), vec2(0.12, 0.18), 0.03);
vec3 _e372 = c_20;
float _e377 = ink(_e371, f_16);
c_20 = mix(_e372, (((ink_1 * l_4) * tone_1) * 1.3), _e377);
vec3 _e379 = c_20;
float _e398 = box((q_19 - vec2(0.985, 0.5)), vec2(0.012, 0.12), 0.01);
float _e399 = ink(_e398, f_16);
c_20 = mix(_e379, ((vec3(0.62, 0.52, 0.34) * l_4) * (0.9 + (0.6 * by))), _e399);
vec2 ch = (q_19 - vec2(0.845, 0.74));
vec3 _e405 = c_20;
float _e432 = ink(max(((abs(ch.x) - 0.052) - (0.03 * lisse(0.03, 0.11, ch.y))), (abs(ch.y) - 0.11)), f_16);
c_20 = mix(_e405, ((ink_1 * l_4) * (1.8 - (9.0 * abs((ch.x + 0.02))))), _e432);
vec3 _e434 = c_20;
float _e448 = box((ch - vec2(0.0, 0.104)), vec2(0.086, 0.012), 0.006);
float _e449 = ink(_e448, f_16);
c_20 = mix(_e434, (vec3(0.86, 0.66, 0.3) * l_4), _e449);
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e501 = i_6;
i_6 = (_e501 + 1);
}
loop_init_5 = false;
int _e453 = i_6;
if ((_e453 < 2)) {
} else {
break;
}
{
int _e456 = i_6;
vec2 e_22 = (q_19 - vec2((0.48 - (0.36 * float(_e456))), 0.665));
int _e465 = i_6;
float r_7 = ((_e465 == 1) ? 0.07 : 0.085);
float d_14 = max((length(vec2(e_22.x, max((e_22.y - 0.045), 0.0))) - r_7), -(e_22.y));
vec3 _e483 = c_20;
float _e498 = ink(d_14, f_16);
c_20 = mix(_e483, ((vec3(0.86, 0.64, 0.28) * l_4) * (1.15 - (6.0 * abs((e_22.x + 0.02))))), _e498);
}
}
float _e511 = box((q_19 - vec2(-0.62, 0.59)), vec2(0.235, 0.29), 0.015);
vec3 _e512 = c_20;
float _e528 = ink(_e511, f_16);
c_20 = mix(_e512, (((mix(ink_1, vec3(0.06, 0.2, 0.15), 0.65) * l_4) * 2.1) * (0.8 + (0.4 * q_19.y))), _e528);
float _e538 = box((q_19 - vec2(-0.6, 0.69)), vec2(0.12, 0.095), 0.02);
float _e545 = _group_0_binding_0_fs.bass;
vec3 hot = (vec3(1.0, 0.48, 0.16) * (0.35 + (0.8 * _e545)));
vec3 _e551 = c_20;
float _e560 = ink(_e538, f_16);
c_20 = mix(_e551, mix((a_22.haze * 0.4), hot, (0.35 + (0.6 * inside_1))), _e560);
float _e564 = _group_0_binding_0_fs.beat;
float _e583 = box((q_19 - vec2(-0.59, 0.615)), vec2(0.065, 0.04), 0.03);
float man = min((length((q_19 - vec2(-0.58, (0.69 + (0.006 * _e564))))) - 0.042), _e583);
vec3 _e585 = c_20;
float _e591 = ink(max(man, _e538), f_16);
c_20 = mix(_e585, vec3(0.08, 0.06, 0.06), _e591);
vec3 _e593 = c_20;
float _e604 = ink((abs((_e538 - 0.008)) - 0.006), f_16);
c_20 = mix(_e593, (vec3(0.86, 0.66, 0.3) * l_4), _e604);
vec3 _e606 = c_20;
float _e622 = box((q_19 - vec2(-0.61, 0.895)), vec2(0.29, 0.024), 0.02);
float _e623 = ink(_e622, f_16);
c_20 = mix(_e606, ((vec3(0.13, 0.13, 0.14) * l_4) * 1.6), _e623);
mat2x2 _e626 = rot(-(spin_1));
vec2 pin = (_e626 * vec2(0.095, 0.0));
float _e639 = seg(q_19, (vec2(-0.36, 0.16) + pin), (vec2(0.34, 0.16) + pin));
float rod_1 = (_e639 - 0.018);
float _e651 = seg(q_19, (vec2(-0.01, 0.16) + pin), vec2((0.66 + pin.x), 0.215));
float rod2_ = (_e651 - 0.014);
vec3 _e654 = c_20;
float _e663 = ink(min(rod_1, rod2_), f_16);
c_20 = mix(_e654, ((vec3(0.76, 0.76, 0.78) * l_4) * 1.1), _e663);
vec2 cc = (q_19 - vec2(1.06, 0.0));
vec3 _e669 = c_20;
float _e708 = ink(max(max((-(cc.x) - 0.04), (0.02 - cc.y)), (((cc.x * 1.0) + (cc.y * 0.9)) - 0.25)), f_16);
c_20 = mix(_e669, ((vec3(0.55, 0.12, 0.09) * l_4) * (0.6 + (0.5 * step(0.4, fract(((cc.x + (cc.y * 0.6)) * 16.0)))))), _e708);
vec3 _e710 = c_20;
float _e724 = box((q_19 - vec2(1.035, 0.285)), vec2(0.022, 0.05), 0.006);
float _e725 = ink(_e724, f_16);
c_20 = mix(_e710, (vec3(0.55, 0.12, 0.09) * l_4), _e725);
vec2 lamp_4 = (q_19 - vec2(0.99, 0.715));
vec3 _e731 = c_20;
float _e741 = box(lamp_4, vec2(0.04, 0.045), 0.01);
float _e742 = ink(_e741, f_16);
c_20 = mix(_e731, (vec3(0.8, 0.62, 0.3) * l_4), _e742);
float on_2 = (0.25 + (0.75 * inside_1));
vec3 _e748 = c_20;
float _e762 = box((lamp_4 - vec2(0.04, 0.0)), vec2(0.008, 0.034), 0.004);
float _e763 = ink(_e762, f_16);
c_20 = mix(_e748, (vec3(1.5, 1.25, 0.85) * on_2), _e763);
vec3 _e765 = c_20;
return _e765;
}
vec3 bullet(vec3 c0_10, vec2 p_20, vec2 at_1, float s_4, vec3 l_5, Air a_23, float inside_2) {
vec3 c_21 = vec3(0.0);
bool local_39 = false;
vec3 b_6 = vec3(0.0);
vec3 i_7 = vec3(0.0);
vec2 q_20 = ((p_20 - at_1) / vec2(s_4));
float _e10 = px();
float f_17 = (_e10 / s_4);
c_21 = c0_10;
if (!((q_20.y > 1.25))) {
local_39 = (q_20.x > 1.75);
} else {
local_39 = true;
}
bool _e23 = local_39;
if (_e23) {
vec3 _e24 = c_21;
return _e24;
}
float nose = clamp(((q_20.x - 0.25) / 1.35), 0.0, 1.0);
float top_3 = mix(0.72, 0.2, pow(nose, 1.9));
float low_2 = (0.085 + (0.055 * lisse(0.8, 1.0, nose)));
float d_15 = max(max(((q_20.y - top_3) * mix(1.0, 0.75, nose)), (low_2 - q_20.y)), (q_20.x - 1.6));
float gap = (abs((fract(((q_20.x + 0.42) / 2.05)) - 0.5)) * 2.05);
float joint = ((q_20.x < -0.3) ? ((1.025 - gap) - 0.012) : 9.0);
float y_10 = ((q_20.y - 0.4) / 0.32);
vec3 _e83 = c_21;
float _e97 = box((q_20 - vec2(-3.0, 0.06)), vec2(4.35, 0.055), 0.01);
float _e102 = ink(max(_e97, (0.0 - q_20.y)), f_17);
c_21 = mix(_e83, (vec3(0.03) + (0.04 * l_5)), _e102);
if ((d_15 < f_17)) {
b_6 = (vec3(0.9, 0.92, 0.95) * ((0.6 + (0.42 * lisse(-1.0, 0.7, y_10))) + (0.22 * lisse(0.6, 0.95, y_10))));
vec4 _e126 = _group_0_binding_0_fs.accent;
vec3 main_2 = mix(_e126.xyz, vec3(0.1, 0.22, 0.45), 0.35);
float sweep = ((q_20.y - 0.255) - (0.05 * nose));
vec3 _e140 = b_6;
float _e156 = ink((abs(sweep) - (0.042 * (1.0 - (0.6 * nose)))), f_17);
b_6 = mix(_e140, (main_2 * ((0.6 + (0.4 * y_10)) + 0.4)), _e156);
vec3 _e158 = b_6;
b_6 = (_e158 * l_5);
float _e168 = band(clamp(((q_20.x + 4.0) / 5.6), 0.0, 1.0));
vec3 _e169 = b_6;
vec3 _e170 = tint(_e168);
float _e181 = ink((abs((sweep + 0.062)) - 0.0055), f_17);
b_6 = mix(_e169, (_e170 * (0.15 + (1.6 * _e168))), _e181);
float _e196 = box(vec2(max((q_20.x - 0.3), 0.0), (q_20.y - 0.5)), vec2(0.02, 0.072), 0.02);
if ((_e196 < f_17)) {
float k_19 = (q_20.x * 5.2);
vec2 _e204 = hash2_(vec2(floor(k_19), 87.0));
float _e220 = box((vec2((fract(k_19) - 0.5), (q_20.y - 0.5)) / vec2(5.2, 1.0)), vec2(0.078, 0.055), 0.02);
float _e232 = band(_e204.x);
i_7 = mix(((a_23.haze * 0.35) + vec3(0.02)), (vec3(1.0, 0.86, 0.66) * (0.55 + (0.9 * _e232))), inside_2);
vec2 o_11 = vec2(((fract(k_19) - 0.5) / 5.2), (q_20.y - 0.48));
if ((_e204.y > 0.4)) {
vec3 _e252 = i_7;
float _e268 = box((o_11 + vec2(0.0, 0.042)), vec2(0.036, 0.022), 0.015);
float _e270 = ink(min((length(o_11) - 0.021), _e268), f_17);
i_7 = mix(_e252, vec3(0.09, 0.08, 0.1), _e270);
}
vec3 _e272 = b_6;
float _e280 = ink(_e196, f_17);
b_6 = mix(_e272, (vec3(0.035, 0.045, 0.06) + (0.05 * l_5)), _e280);
vec3 _e282 = b_6;
vec3 _e283 = i_7;
float _e284 = ink(_e220, f_17);
b_6 = mix(_e282, _e283, _e284);
}
float cock = max((length(((q_20 - vec2(0.86, 0.455)) * vec2(0.52, 1.35))) - 0.15), ((q_20.y - top_3) + 0.03));
vec3 _e302 = b_6;
float _e324 = ink(cock, f_17);
b_6 = mix(_e302, (vec3(0.03, 0.05, 0.07) + ((a_23.haze * 0.35) * lisse(-0.02, 0.1, ((q_20.y - 0.455) + (0.2 * (q_20.x - 0.86)))))), _e324);
float eye = (length(((q_20 - vec2(1.42, 0.27)) * vec2(0.45, 1.5))) - 0.03);
vec3 _e337 = b_6;
float _e347 = ink(eye, f_17);
b_6 = mix(_e337, (vec3(1.6, 1.6, 1.5) * (0.4 + (0.6 * inside_2))), _e347);
float _e357 = box((q_20 - vec2(0.12, 0.4)), vec2(0.055, 0.215), 0.012);
vec3 _e358 = b_6;
vec3 _e359 = b_6;
float _e365 = ink((abs(_e357) - 0.004), f_17);
b_6 = mix(_e358, (_e359 * 0.72), _e365);
vec3 _e367 = b_6;
float _e370 = ink(joint, f_17);
b_6 = mix(_e367, vec3(0.05), _e370);
vec3 _e372 = c_21;
vec3 _e373 = b_6;
float _e374 = ink(d_15, f_17);
c_21 = mix(_e372, _e373, _e374);
}
vec2 g_14 = (q_20 - vec2(-1.55, 0.72));
float _e386 = seg(g_14, vec2(0.0, 0.0), vec2(-0.18, 0.2));
float _e393 = seg(g_14, vec2(-0.18, 0.2), vec2(0.02, 0.44));
float _e401 = seg(g_14, vec2(-0.06, 0.44), vec2(0.1, 0.44));
float arc = (min(min(_e386, _e393), _e401) - 0.009);
vec3 _e405 = c_21;
float _e412 = ink(arc, f_17);
c_21 = mix(_e405, ((vec3(0.25) * l_5) + vec3(0.02)), _e412);
float _e417 = _group_0_binding_0_fs.shape.w;
float _e425 = _group_0_binding_0_fs.subject.w;
float _e428 = hash(vec2(_e425, 9.0));
float _e435 = _group_0_binding_0_fs.look.y;
float sp = ((exp((-(_e417) * 14.0)) * step(0.45, _e428)) * _e435);
vec2 w_8 = (g_14 - vec2(0.02, 0.45));
vec3 _e441 = c_21;
c_21 = (_e441 + ((vec3(0.65, 0.8, 1.0) * sp) * ((exp((-(length(w_8)) * 14.0)) * 1.8) + (0.25 * exp((-(length(w_8)) * 2.5))))));
vec3 _e464 = c_21;
return _e464;
}
vec3 beam(vec2 p_21, vec2 at_2, float night_2) {
vec2 e_23 = (p_21 - at_2);
if ((e_23.x < 0.0)) {
return vec3(0.0);
}
float w_9 = (0.01 + (e_23.x * 0.17));
float _e40 = _group_0_binding_0_fs.beat;
return (((((vec3(1.0, 0.86, 0.6) * exp(-(pow(((e_23.y + (0.1 * e_23.x)) / w_9), 2.0)))) * exp((-(e_23.x) * 2.2))) * 0.42) * night_2) * (0.85 + (0.3 * _e40)));
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec2 p = vec2(0.0);
vec3 c = vec3(0.0);
bool local = false;
vec3 b = vec3(0.0);
bool local_1 = false;
bool local_2 = false;
vec2 _e2 = centre(in_.uv);
p = _e2;
float _e6 = p.y;
p.y = -(_e6);
float _e8 = ratio();
float wide_8 = max((_e8 * 0.5), 0.5);
float _e13 = gone();
float _e14 = day();
float night_4 = (1.0 - _e14);
vec3 _e17 = ambient();
vec3 _e20 = sunlight();
vec3 _e26 = air(0.03, 0.4);
float _e27 = px();
Air a_26 = Air(((_e17 * 1.1) + (_e20 * 0.85)), _e26, night_4, _e27);
int _e29 = variant();
if ((_e29 == 2)) {
vec2 _e33 = pane();
vec2 half_4 = (_e33 + vec2(0.03));
vec2 _e37 = p;
vec2 e_24 = (_e37 - PANE);
if ((abs(e_24.x) < half_4.x)) {
local = (abs(e_24.y) < half_4.y);
} else {
local = false;
}
bool _e51 = local;
if (_e51) {
vec2 _e52 = p;
vec3 _e53 = drops(_e52);
float _e55 = p.x;
float _e59 = p.y;
vec2 q_21 = (vec2((_e55 + _e53.x), ((_e59 + _e53.y) - 0.03)) * 0.92);
float _e71 = tunnel((_e13 + (q_21.x * 4.0)));
if ((_e71 < -0.95)) {
vec3 _e76 = cave(vec3(0.0), q_21, _e13, a_26);
c = _e76;
} else {
vec3 _e77 = scenery(q_21, _e13, a_26, wide_8);
vec3 _e78 = cave(_e77, q_21, _e13, a_26);
c = _e78;
}
float _e81 = _group_0_binding_0_fs.time;
float n_8 = floor((_e81 / 41.0));
float _e87 = _group_0_binding_0_fs.time;
float t_8 = (fract((_e87 / 41.0)) * 41.0);
if ((t_8 < 4.6)) {
float x_17 = (((q_21.x + 3.4) - (t_8 * 3.6)) + 1.5);
float far_2 = max((-(x_17) - 5.4), (x_17 - 1.5));
if ((far_2 < 0.0)) {
float k_20 = ((x_17 + 9.0) * 1.15);
float _e117 = hash(vec2(floor(k_20), n_8));
float y_11 = (q_21.y + 0.02);
float body_2 = max((abs(y_11) - 0.26), far_2);
vec4 _e127 = _group_0_binding_0_fs.second;
b = ((mix(mix(_e127.xyz, vec3(0.7), 0.5), vec3(0.92), step(0.02, y_11)) * a_26.sun) * (0.75 + (0.6 * y_11)));
vec3 _e146 = b;
float _e154 = band(_e117);
b = mix(_e146, mix((a_26.haze * 0.4), (vec3(1.0, 0.8, 0.52) * (0.6 + (0.9 * _e154))), (0.2 + (0.8 * night_4))), (lisse(0.06, -0.06, (abs((fract(k_20) - 0.5)) - 0.34)) * lisse(0.012, -0.012, (abs((y_11 - 0.075)) - 0.075))));
vec3 _e184 = c;
vec3 _e185 = b;
c = mix(_e184, _e185, (lisse(0.0, -0.05, body_2) * 0.97));
}
}
{
float g_15 = (((fract(((_e13 + (q_21.x * 2.4)) / 7.0)) - 0.5) * 7.0) / 2.4);
float _e205 = tunnel(_e13);
if ((_e205 > 0.0)) {
vec3 _e208 = c;
c = mix(_e208, (vec3(0.2, 0.19, 0.2) * a_26.sun), (lisse(0.04, 0.004, abs(g_15)) * 0.75));
float wire = min(abs(((q_21.y - 0.265) - (0.03 * abs(g_15)))), abs(((q_21.y - 0.3) - (0.034 * abs(g_15)))));
vec3 _e239 = c;
float _e244 = px();
float _e245 = ink((wire - 0.0012), _e244);
c = mix(_e239, vec3(0.05), (0.7 * _e245));
}
}
vec3 _e249 = c;
float _e264 = flash();
c = (_e249 + (((((a_26.haze * 0.5) + vec3(0.1)) * _e53.z) * 0.3) + ((vec3(0.5, 0.56, 0.78) * _e264) * 0.1)));
}
float _e270 = tunnel(_e13);
float hole_1 = lisse(1.0, -1.0, _e270);
vec2 _e274 = p;
vec3 _e275 = c;
vec3 _e283 = carriage(_e274, _e275, (a_26.sun * (1.0 - (0.92 * hole_1))), max(night_4, hole_1));
c = _e283;
vec3 _e284 = c;
float _e285 = day();
vec3 _e290 = film((_e284 * mix(1.75, 1.85, _e285)));
float _e293 = vignette(in_.uv, 0.3);
vec4 _e296 = dither((_e290 * _e293), in_.uv);
_fs2p_location0 = _e296;
return;
}
float _e298 = p.x;
float _e302 = tunnel((_e13 + (_e298 * 4.0)));
if ((_e302 < -0.95)) {
vec2 _e307 = p;
vec3 _e308 = cave(vec3(0.0), _e307, _e13, a_26);
c = _e308;
} else {
c = vec3(0.0);
float _e312 = p.y;
if ((_e312 > -0.32)) {
vec2 _e315 = p;
vec3 _e316 = scenery(_e315, _e13, a_26, wide_8);
c = _e316;
}
vec3 _e317 = c;
vec2 _e318 = p;
vec3 _e319 = cave(_e317, _e318, _e13, a_26);
c = _e319;
}
vec3 _e320 = c;
vec2 _e321 = p;
vec3 _e324 = track(_e320, _e321, _e13, a_26, (_e29 == 1));
c = _e324;
float _e326 = p.x;
float _e330 = tunnel((_e13 + (_e326 * 3.0)));
float shade = lisse(1.0, -2.0, _e330);
vec3 l_9 = ((a_26.sun * (1.0 - (0.8 * shade))) + (vec3(0.1, 0.07, 0.040000003) * shade));
float inside_3 = max(lisse(0.35, 0.8, night_4), shade);
float _e352 = _group_0_binding_0_fs.time;
float _e360 = _group_0_binding_0_fs.beat;
float _e366 = _group_0_binding_0_fs.look.y;
vec2 hop = vec2((0.0015 * sin((_e352 * 2.3))), ((0.0022 * _e360) * _e366));
vec3 _e369 = c;
float _e371 = p.y;
float _e385 = p.x;
c = (_e369 * (1.0 - ((0.5 * exp(-(pow((((_e371 - -0.32) + 0.012) * 60.0), 2.0)))) * lisse(0.56, 0.44, _e385))));
if ((_e29 == 1)) {
vec2 at_4 = (vec2(0.15, -0.318) + hop);
vec3 _e399 = c;
vec2 _e400 = p;
vec3 _e402 = bullet(_e399, _e400, at_4, 0.34, l_9, a_26, inside_3);
c = _e402;
vec3 _e403 = c;
vec2 _e404 = p;
vec3 _e409 = beam(_e404, (at_4 + vec2(0.5, 0.09)), inside_3);
c = (_e403 + _e409);
} else {
vec2 at_5 = (vec2(0.21, -0.318) + hop);
vec3 _e416 = c;
vec2 _e417 = p;
vec3 _e418 = engine(_e416, _e417, at_5, 0.33, l_9, a_26, inside_3);
c = _e418;
vec3 _e419 = c;
vec2 _e420 = p;
vec3 _e428 = smoke(_e419, (((_e420 - at_5) / vec2(0.33)) - vec2(0.845, 0.88)), l_9, a_26);
c = _e428;
vec2 _e429 = p;
vec2 st_3 = (((_e429 - at_5) / vec2(0.33)) - vec2(0.86, 0.12));
if ((st_3.x < 0.2)) {
local_1 = (st_3.x > -1.3);
} else {
local_1 = false;
}
bool _e446 = local_1;
if (_e446) {
local_2 = (st_3.y < 0.4);
} else {
local_2 = false;
}
bool _e453 = local_2;
if (_e453) {
float _e459 = _group_0_binding_0_fs.time;
float _e467 = fbm(vec2(((st_3.x * 3.0) + (_e459 * 3.0)), (st_3.y * 5.0)));
vec3 _e468 = c;
float _e501 = _group_0_binding_0_fs.up.x;
c = mix(_e468, (vec3(0.92) * l_9), clamp((((((exp(-(pow((st_3.y * (4.5 + (st_3.x * 1.6))), 2.0))) * lisse(0.2, -0.1, st_3.x)) * lisse(-1.3, -0.1, st_3.x)) * (_e467 - 0.25)) * 1.3) * (0.35 + (0.9 * _e501))), 0.0, 0.75));
}
vec3 _e511 = c;
vec2 _e512 = p;
vec3 _e518 = beam(_e512, (at_5 + (vec2(1.03, 0.715) * 0.33)), inside_3);
c = (_e511 + _e518);
}
vec3 _e520 = c;
vec2 _e521 = p;
vec3 _e522 = rush(_e520, _e521, _e13, a_26);
c = _e522;
vec3 _e523 = c;
vec2 _e524 = p;
vec3 _e525 = rained(_e523, _e524);
c = _e525;
if ((shade > 0.5)) {
vec3 _e528 = c;
c = (_e528 * 1.0);
}
vec3 _e531 = c;
float _e532 = day();
vec3 _e537 = film((_e531 * mix(1.75, 1.82, _e532)));
float _e540 = vignette(in_.uv, 0.26);
vec4 _e543 = dither((_e537 * _e540), in_.uv);
_fs2p_location0 = _e543;
return;
}
