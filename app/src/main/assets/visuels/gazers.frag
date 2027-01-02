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
struct Pose {
vec2 hip;
vec2 neck;
vec2 head;
vec2 e1_;
vec2 h1_;
vec2 e2_;
vec2 h2_;
vec2 k1_;
vec2 f1_;
vec2 k2_;
vec2 f2_;
float wide;
};
struct Dress {
vec3 top;
vec3 legs;
vec3 hair;
vec3 skin;
int cut;
};
struct Lit {
vec3 base;
vec3 rim;
float f;
};
const float TAU = 6.2831855;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f = (clamp(x, 0.0, 1.0) * 63.0);
uint i_17 = uint(f);
uint j_1 = min((i_17 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_17 / 4u)][(i_17 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j_1 / 4u)][(j_1 % 4u)];
return mix(_e19, _e28, fract(f));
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
vec2 i_18 = floor(p_2);
vec2 f_1 = fract(p_2);
vec2 s_3 = ((f_1 * f_1) * (vec2(3.0) - (2.0 * f_1)));
float _e10 = hash(i_18);
float _e15 = hash((i_18 + vec2(1.0, 0.0)));
float _e22 = hash((i_18 + vec2(0.0, 1.0)));
float _e27 = hash((i_18 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_3.x), mix(_e22, _e27, s_3.x), s_3.y);
}
float fbm(vec2 q) {
vec2 p_3 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i = 0;
p_3 = q;
float _e9 = _group_0_binding_0_fs.shape.z;
int n_5 = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i;
i = (_e36 + 1);
}
loop_init = false;
int _e17 = i;
if ((_e17 < n_5)) {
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
float since() {
float _e3 = _group_0_binding_0_fs.eye.y;
return _e3;
}
float zigzag(float x_1, float s) {
float i_19 = floor(x_1);
float _e4 = hash(vec2(i_19, s));
float _e8 = hash(vec2((i_19 + 1.0), s));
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
float k_5 = pow(clamp((1.0 - y), 0.0, 1.0), 2.2);
float _e9 = day();
float _e10 = dusk();
c_4 = mix(mix(vec3(0.013, 0.024, 0.075), vec3(0.07, 0.092, 0.2), k_5), mix(vec3(0.12, 0.35, 0.78), vec3(0.6, 0.81, 0.96), k_5), _e9);
float _e34 = _group_0_binding_0_fs.sky.x;
float morning = step(_e34, 0.5);
vec3 low = mix(vec3(0.98, 0.45, 0.2), vec3(1.0, 0.62, 0.42), morning);
vec3 mid = mix(vec3(0.55, 0.24, 0.42), vec3(0.66, 0.48, 0.62), morning);
vec3 _e55 = c_4;
vec3 _e56 = c_4;
c_4 = mix(_e55, mix(mix(_e56, mid, 0.55), low, ((k_5 * k_5) * (0.45 + (0.55 * side)))), (_e10 * lisse(1.25, 0.1, y)));
vec3 _e71 = c_4;
float g_3 = dot(_e71, vec3(0.3, 0.59, 0.11));
vec3 _e77 = c_4;
float _e90 = _group_0_binding_0_fs.sky.y;
return mix(_e77, (vec3(0.9, 0.97, 1.06) * ((g_3 * 0.62) + 0.012)), (_e90 * 0.92));
}
vec2 sun_at(float wide) {
float _e4 = _group_0_binding_0_fs.sky.x;
float _e10 = high();
return vec2((((_e4 - 0.5) * 3.2) * wide), ((_e10 * 0.56) + 0.03));
}
vec2 moon_at(float wide_1) {
float _e4 = _group_0_binding_0_fs.sky.x;
float h_4 = (fract((_e4 + 0.5)) - 0.5);
float _e13 = high();
return vec2(((h_4 * 2.6) * wide_1), ((-(_e13) * 0.42) + 0.03));
}
float bolt(vec2 d, float wide_2) {
bool local_1 = false;
float e = 0.0;
float _e2 = bolt_age();
if (!((_e2 > 0.55))) {
local_1 = (d.y < 0.0);
} else {
local_1 = true;
}
bool _e12 = local_1;
if (_e12) {
return 0.0;
}
float _e17 = _group_0_binding_0_fs.sky.w;
float n_6 = floor(_e17);
vec2 _e21 = hash2_(vec2(n_6, 3.0));
float x_5 = (((_e21.x - 0.5) * 1.7) * wide_2);
float _e31 = zigzag((d.y * 6.0), n_6);
float _e40 = zigzag((d.y * 23.0), (n_6 + 1.0));
float a_7 = ((x_5 + (0.16 * _e31)) + (0.05 * _e40));
e = abs((d.x - a_7));
float y_2 = (0.3 + (0.25 * _e21.y));
if ((d.y < y_2)) {
float _e55 = e;
float _e72 = zigzag((d.y * 19.0), (n_6 + 2.0));
e = min(_e55, (abs((((d.x - a_7) - (((y_2 - d.y) * (_e21.x - 0.35)) * 1.5)) - (0.06 * _e72))) * 1.7));
}
float _e80 = e;
float _e84 = e;
float _e92 = e;
float _e100 = flash();
return (((lisse(0.0042, 0.0008, _e80) + (0.35 * exp((-(_e84) * 55.0)))) + (0.1 * exp((-(_e92) * 9.0)))) * _e100);
}
vec3 heaven(vec2 d_1, float wide_3, float run) {
vec3 c_5 = vec3(0.0);
bool local_2 = false;
float y_3 = max(d_1.y, 0.0);
vec2 _e6 = sun_at(wide_3);
float to_sun = length((d_1 - _e6));
float side_2 = exp(((-(abs((d_1.x - _e6.x))) * 1.1) / max(wide_3, 0.3)));
vec3 _e20 = air(y_3, side_2);
c_5 = _e20;
float _e22 = day();
float night = (1.0 - _e22);
float _e28 = _group_0_binding_0_fs.sky.y;
float clear = (1.0 - _e28);
if ((night > 0.05)) {
local_2 = (clear > 0.05);
} else {
local_2 = false;
}
bool _e38 = local_2;
if (_e38) {
vec2 q_7 = ((d_1 * 46.0) + vec2((run * 0.15), 0.0));
vec2 id = floor(q_7);
vec2 _e47 = hash2_(id);
if ((_e47.x > 0.8)) {
vec2 _e54 = hash2_((id + vec2(5.0)));
vec2 o_1 = ((_e54 - vec2(0.5)) * 0.6);
vec3 _e60 = c_5;
float _e81 = _group_0_binding_0_fs.time;
float _e99 = band(_e47.y);
c_5 = (_e60 + (((((((vec3(0.8, 0.88, 1.0) * lisse((0.02 + (0.09 * _e47.y)), 0.0, length(((fract(q_7) - vec2(0.5)) - o_1)))) * (0.45 + (0.55 * sin(((_e81 * (1.0 + (2.0 * _e47.y))) + (_e47.x * 90.0)))))) * (0.35 + (0.75 * _e99))) * night) * night) * clear) * lisse(0.02, 0.35, y_3)));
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
float l_3 = length(m);
if ((l_3 < 0.6)) {
float bite = length((m - vec2(0.02, 0.012)));
float face = (lisse(0.044, 0.041, l_3) * lisse(0.03, 0.04, (bite + 0.004)));
vec3 _e185 = c_5;
float _e192 = noise((m * 70.0));
float _e210 = _group_0_binding_0_fs.sky.y;
c_5 = (_e185 + (((vec3(0.95, 0.93, 0.84) * ((face * (0.8 + (0.2 * _e192))) + (0.13 * exp((-(l_3) * 9.0))))) * night) * (1.0 - (0.85 * _e210))));
}
float _e230 = _group_0_binding_0_fs.time;
vec2 q_8 = (((vec2(d_1.x, 0.0) / vec2((0.42 + y_3))) * 1.05) + vec2(((run * 0.35) + (_e230 * 0.014)), (y_3 * 3.4)));
float _e243 = fbm(((q_8 * 1.35) + vec2(5.0)));
float _e247 = _group_0_binding_0_fs.sky.y;
float cover = mix(0.66, 0.3, _e247);
float _e259 = _group_0_binding_0_fs.sky.y;
float k_6 = (lisse(cover, (cover + 0.22), _e243) * lisse(0.0, 0.1, ((y_3 + 0.02) + (0.1 * _e259))));
if ((k_6 > 0.0)) {
float _e282 = noise((((q_8 * 2.7) + (normalize(((_e6 - d_1) + vec2(0.001))) * 0.22)) + vec2(5.0)));
float lit = clamp((0.62 + ((_e243 - _e282) * 0.9)), 0.0, 1.3);
float _e299 = day();
vec3 g_4 = mix(vec3(0.045, 0.054, 0.09), vec3(0.93, 0.95, 0.99), _e299);
float _e305 = day();
float _e314 = _group_0_binding_0_fs.sky.y;
float _e318 = _group_0_binding_0_fs.sky.z;
vec3 body = mix(g_4, (vec3(0.42, 0.46, 0.53) * (0.1 + (0.9 * _e305))), (_e314 * (0.55 + (0.45 * _e318))));
vec3 _e325 = c_5;
float _e334 = dusk();
vec3 _e338 = air(0.0, side_2);
float _e339 = dusk();
c_5 = mix(_e325, (((body * (0.62 + (0.46 * lit))) + (((_e113 * 0.35) * lit) * _e334)) + ((_e338 * _e339) * 0.35)), (k_6 * 0.94));
}
float _e347 = bolt(d_1, wide_3);
vec3 _e348 = c_5;
float _e361 = flash();
float _e369 = _group_0_binding_0_fs.sky.w;
vec2 _e373 = hash2_(vec2(floor(_e369), 3.0));
return ((_e348 + ((vec3(0.8, 0.86, 1.0) * _e347) * 1.3)) + ((vec3(0.42, 0.48, 0.7) * _e361) * (0.22 + ((0.45 * k_6) * exp((-(abs((d_1.x - (((_e373.x - 0.5) * 1.7) * wide_3)))) * 1.4))))));
}
vec3 rainbow(vec2 d_2) {
bool local_3 = false;
float _e4 = _group_0_binding_0_fs.land.w;
float _e8 = _group_0_binding_0_fs.sky.z;
float _e12 = day();
float _e17 = _group_0_binding_0_fs.sky.y;
float _e25 = _group_0_binding_0_fs.land.w;
float k_7 = ((((_e4 * (1.0 - _e8)) * _e12) * lisse(0.95, 0.55, _e17)) * lisse(0.02, 0.35, _e25));
if ((k_7 < 0.01)) {
return vec3(0.0);
}
float r_1 = ((length((d_2 - vec2(-0.35, -0.35))) - 0.92) / 0.1);
if (!((r_1 < 0.0))) {
local_3 = (r_1 > 1.0);
} else {
local_3 = true;
}
bool _e51 = local_3;
if (_e51) {
return vec3(0.0);
}
vec3 _e58 = hue((0.8 * (1.0 - r_1)));
return (((_e58 * sin((r_1 * 3.1416))) * 0.26) * k_7);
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
float k_8 = float(_e15);
float z = (1.0 + (0.75 * k_8));
float _e26 = _group_0_binding_0_fs.level1_.x;
float _e44 = _group_0_binding_0_fs.time;
vec2 q_9 = (((vec2((p_6.x + (p_6.y * (0.1 + (0.05 * _e26)))), p_6.y) * vec2(30.0, 1.9)) * z) + vec2((k_8 * 17.0), (-(_e44) * (5.2 + (1.3 * k_8)))));
float id_1 = floor(q_9.x);
float _e56 = hash(vec2(id_1, k_8));
float y_4 = (q_9.y + (_e56 * 13.0));
float _e66 = hash(vec2(id_1, (floor(y_4) + (k_8 * 9.0))));
float _e70 = _group_0_binding_0_fs.sky.z;
if ((_e66 < (1.0 - (0.75 * _e70)))) {
continue;
}
float f_2 = fract(y_4);
float _e77 = a_2;
a_2 = (_e77 + (((lisse(0.5, 0.36, (abs((fract(q_9.x) - 0.5)) * (1.9 + z))) * lisse(0.0, 0.35, f_2)) * lisse(0.62, 0.4, f_2)) * (0.34 / z)));
}
}
float _e104 = a_2;
float _e108 = _group_0_binding_0_fs.sky.z;
return (_e104 * _e108);
}
vec3 rained(vec3 c_6, vec2 p_7) {
float _e2 = rainfall(p_7);
float k_9 = min(_e2, 0.55);
float _e10 = day();
float _e15 = flash();
return (c_6 + (((vec3(0.62, 0.7, 0.82) * k_9) * ((0.3 + (0.55 * _e10)) + (0.9 * _e15))) * (1.0 - clamp(dot(c_6, vec3(0.3, 0.59, 0.11)), 0.0, 0.92))));
}
float seg(vec2 p_8, vec2 a_3, vec2 b) {
vec2 e_2 = (b - a_3);
return length(((p_8 - a_3) - (e_2 * clamp((dot((p_8 - a_3), e_2) / max(dot(e_2, e_2), 1e-6)), 0.0, 1.0))));
}
float ink(float d_3, float w) {
return lisse(w, -(w), d_3);
}
float limb(vec2 p_9, vec2 a_4, vec2 b_1, float r0_, float r1_) {
vec2 e_3 = (b_1 - a_4);
float t_2 = clamp((dot((p_9 - a_4), e_3) / max(dot(e_3, e_3), 1e-6)), 0.0, 1.0);
return (length(((p_9 - a_4) - (e_3 * t_2))) - mix(r0_, r1_, t_2));
}
float joined(float a_5, float b_2, float k_1) {
float h_5 = (max((k_1 - abs((a_5 - b_2))), 0.0) / k_1);
return (min(a_5, b_2) - (((h_5 * h_5) * k_1) * 0.25));
}
Pose stance(int n, float swing) {
switch(n) {
case 1: {
return Pose(vec2(0.0, 0.07), vec2(-0.075, 0.35), vec2(-0.115, 0.465), vec2(-0.2, 0.195), vec2(-0.225, 0.02), vec2(-0.11, 0.18), vec2(-0.15, 0.02), vec2(0.19, 0.245), vec2(0.27, 0.03), vec2(0.215, 0.13), vec2(0.39, 0.03), 0.04);
}
case 2: {
return Pose(vec2(0.06, 0.062), vec2(-0.235, 0.085), vec2(-0.355, 0.11), vec2(-0.44, 0.215), vec2(-0.37, 0.075), vec2(-0.12, 0.06), vec2(0.04, 0.1), vec2(0.255, 0.245), vec2(0.33, 0.03), vec2(0.32, 0.062), vec2(0.56, 0.04), 0.028);
}
case 3: {
return Pose(vec2((0.01 * swing), 0.5), vec2((-0.01 * swing), 0.8), vec2((-0.012 * swing), 0.92), vec2(-0.155, 0.64), vec2(-0.14, 0.48), vec2(0.155, 0.64), vec2(0.145, 0.48), vec2(-0.055, 0.265), vec2(-0.07, 0.03), vec2(0.06, 0.265), vec2(0.075, 0.03), 0.095);
}
case 4: {
return Pose(vec2(0.01, 0.5), vec2(-0.015, 0.8), vec2(-0.04, 0.915), vec2(-0.2, 0.65), vec2(-0.095, 0.54), vec2(0.2, (0.905 + (0.01 * swing))), vec2(0.335, (1.05 + (0.02 * swing))), vec2(-0.055, 0.265), vec2(-0.075, 0.03), vec2(0.07, 0.268), vec2(0.11, 0.03), 0.09);
}
case 5: {
return Pose(vec2((0.045 * swing), 0.48), vec2((-0.02 * swing), 0.775), vec2((-0.035 * swing), 0.895), vec2(-0.205, (0.86 + (0.06 * swing))), vec2((-0.17 - (0.06 * swing)), (1.04 + (0.04 * swing))), vec2(0.205, (0.86 - (0.06 * swing))), vec2((0.17 - (0.06 * swing)), (1.04 - (0.04 * swing))), vec2((-0.075 + (0.03 * swing)), 0.255), vec2(-0.085, (0.03 + (0.04 * max(swing, 0.0)))), vec2((0.075 + (0.03 * swing)), 0.255), vec2(0.095, (0.03 + (0.04 * max(-(swing), 0.0)))), 0.095);
}
case 6: {
return Pose(vec2(0.0, 0.5), vec2(0.0, 0.8), vec2(0.0, 0.915), vec2(-0.225, 0.665), vec2(-0.105, 0.545), vec2(0.225, 0.665), vec2(0.105, 0.545), vec2(-0.075, 0.265), vec2(-0.105, 0.03), vec2(0.075, 0.265), vec2(0.105, 0.03), 0.095);
}
case 7: {
return Pose(vec2(0.0, 0.07), vec2(0.005, 0.35), vec2(-0.02, 0.465), vec2(-0.135, 0.195), vec2(-0.08, 0.06), vec2(0.18, (0.47 + (0.01 * swing))), vec2(0.31, (0.61 + (0.02 * swing))), vec2(-0.15, 0.13), vec2(-0.06, 0.04), vec2(0.15, 0.13), vec2(0.06, 0.04), 0.09);
}
default: {
return Pose(vec2(0.0, 0.07), vec2(0.0, 0.345), vec2(0.0, 0.46), vec2(-0.15, 0.19), vec2(-0.095, 0.11), vec2(0.15, 0.19), vec2(0.095, 0.11), vec2(-0.155, 0.135), vec2(-0.06, 0.04), vec2(0.155, 0.135), vec2(0.06, 0.04), 0.09);
}
}
}
Pose between(Pose a_6, Pose b_3, float t_1) {
return Pose(mix(a_6.hip, b_3.hip, t_1), mix(a_6.neck, b_3.neck, t_1), mix(a_6.head, b_3.head, t_1), mix(a_6.e1_, b_3.e1_, t_1), mix(a_6.h1_, b_3.h1_, t_1), mix(a_6.e2_, b_3.e2_, t_1), mix(a_6.h2_, b_3.h2_, t_1), mix(a_6.k1_, b_3.k1_, t_1), mix(a_6.f1_, b_3.f1_, t_1), mix(a_6.k2_, b_3.k2_, t_1), mix(a_6.f2_, b_3.f2_, t_1), mix(a_6.wide, b_3.wide, t_1));
}
int chosen(float n_1, float who, bool seated) {
vec2 _e11 = hash2_(vec2(((n_1 * 3.0) + (who * 17.0)), (who + 5.0)));
if (seated) {
return ((_e11.x > 0.74) ? 7 : ((_e11.x > 0.45) ? 1 : 0));
}
float _e26 = _group_0_binding_0_fs.level1_.w;
if ((_e26 > 1.6)) {
return ((_e11.x > 0.72) ? ((_e11.y > 0.5) ? 3 : 4) : 5);
}
if ((_e11.x < 0.22)) {
return 0;
}
if ((_e11.x < 0.42)) {
return 1;
}
if ((_e11.x < 0.6)) {
return 2;
}
if ((_e11.x < 0.7)) {
return 7;
}
if ((_e11.x < 0.82)) {
return 4;
}
if ((_e11.x < 0.91)) {
return 6;
}
return 3;
}
Dress dress(int who_1) {
switch(who_1) {
case 0: {
return Dress(vec3(0.78, 0.22, 0.17), vec3(0.15, 0.22, 0.38), vec3(0.16, 0.09, 0.05), vec3(0.86, 0.6, 0.45), 0);
}
case 1: {
return Dress(vec3(0.93, 0.7, 0.22), vec3(0.36, 0.28, 0.42), vec3(0.42, 0.18, 0.07), vec3(0.94, 0.72, 0.58), 1);
}
case 2: {
return Dress(vec3(0.2, 0.56, 0.55), vec3(0.52, 0.42, 0.3), vec3(0.05, 0.04, 0.05), vec3(0.55, 0.35, 0.24), 2);
}
default: {
return Dress(vec3(0.86, 0.86, 0.83), vec3(0.2, 0.36, 0.34), vec3(0.72, 0.52, 0.24), vec3(0.95, 0.76, 0.62), 1);
}
}
}
vec3 part(vec3 c_7, float d_4, vec3 col, Lit l) {
float _e5 = ink(d_4, l.f);
if ((_e5 <= 0.0)) {
return c_7;
}
float e_4 = lisse(-0.034, 0.0, d_4);
return mix(c_7, (col * ((l.base * (1.06 - (0.42 * e_4))) + ((l.rim * e_4) * e_4))), _e5);
}
vec3 person(vec3 c0_, vec2 p_10, vec2 at, float s_1, int who_2, float side_1, bool seated_1, vec3 light, vec3 rim) {
vec2 q_1 = vec2(0.0);
bool local_4 = false;
bool local_5 = false;
Pose j = Pose(vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), 0.0);
vec3 c_8 = vec3(0.0);
q_1 = ((p_10 - at) / vec2(s_1));
float _e14 = q_1.x;
q_1.x = (_e14 * side_1);
float _e17 = q_1.x;
if (!((abs(_e17) > 0.72))) {
float _e25 = q_1.y;
local_4 = (_e25 < -0.35);
} else {
local_4 = true;
}
bool _e29 = local_4;
if (!(_e29)) {
float _e34 = q_1.y;
local_5 = (_e34 > 1.22);
} else {
local_5 = true;
}
bool _e38 = local_5;
if (_e38) {
return c0_;
}
float w_1 = float(who_2);
float _e43 = _group_0_binding_0_fs.subject.w;
float _e47 = _group_0_binding_0_fs.shape.w;
float _e61 = _group_0_binding_0_fs.energy;
float swing_1 = (sin(((3.14159 * (_e43 + min((_e47 * 2.0), 1.0))) + (w_1 * 1.6))) * (0.35 + (0.65 * min((_e61 * 1.6), 1.0))));
float _e71 = since();
float t_3 = clamp((((_e71 - 0.25) - (0.55 * w_1)) / 1.1), 0.0, 1.0);
float _e85 = _group_0_binding_0_fs.eye.x;
float n_7 = (_e85 + w_1);
int _e92 = chosen(floor(((n_7 - 1.0) * 0.5)), w_1, seated_1);
int _e96 = chosen(floor((n_7 * 0.5)), w_1, seated_1);
Pose _e97 = stance(_e96, swing_1);
j = _e97;
if ((t_3 < 1.0)) {
float e_5 = ((t_3 * t_3) * (3.0 - (2.0 * t_3)));
Pose _e107 = stance(_e92, swing_1);
Pose _e108 = j;
Pose _e109 = between(_e107, _e108, e_5);
j = _e109;
float _e112 = j.neck.y;
j.neck.y = (_e112 + (0.02 * sin((3.14159 * e_5))));
}
float _e121 = _group_0_binding_0_fs.time;
float breath = (0.005 * sin(((_e121 * 1.5) + (w_1 * 2.0))));
float _e132 = _group_0_binding_0_fs.beat;
float _e138 = _group_0_binding_0_fs.look.y;
float nod = ((0.012 * _e132) * _e138);
float _e142 = j.neck.y;
j.neck.y = (_e142 + breath);
vec2 _e145 = j.head;
float _e148 = _group_0_binding_0_fs.time;
j.head = (_e145 + vec2((0.006 * sin(((_e148 * 0.4) + w_1))), (breath - nod)));
Dress _e158 = dress(who_2);
float _e159 = px();
Lit lit_1 = Lit(light, rim, (_e159 / s_1));
c_8 = c0_;
if (seated_1) {
j.k1_ = vec2(-0.055, 0.055);
j.k2_ = vec2(0.06, 0.055);
float _e174 = _group_0_binding_0_fs.time;
j.f1_ = vec2((-0.06 + (0.03 * sin(((_e174 * 1.3) + w_1)))), -0.215);
float _e188 = _group_0_binding_0_fs.time;
j.f2_ = vec2((0.065 + (0.03 * sin((((_e188 * 1.1) + (w_1 * 2.0)) + 1.0)))), -0.225);
}
vec2 _e204 = j.neck;
vec2 _e206 = j.hip;
vec2 up = normalize((_e204 - _e206));
float _e214 = j.wide;
vec2 across = (vec2(-(up.y), up.x) * _e214);
vec2 _e217 = j.neck;
vec2 s1_ = ((_e217 + across) - (up * 0.035));
vec2 _e223 = j.neck;
vec2 s2_ = ((_e223 - across) - (up * 0.035));
vec2 half_1 = (across * 0.55);
vec3 _e230 = c_8;
vec2 _e231 = q_1;
vec2 _e233 = j.f2_;
vec2 _e235 = j.f2_;
float _e242 = limb(_e231, _e233, (_e235 + vec2(0.04, -0.006)), 0.03, 0.022);
vec3 _e247 = part(_e230, _e242, vec3(0.24, 0.17, 0.14), lit_1);
c_8 = _e247;
vec3 _e248 = c_8;
vec2 _e249 = q_1;
vec2 _e251 = j.f1_;
vec2 _e253 = j.f1_;
float _e255 = j.wide;
float _e266 = limb(_e249, _e251, (_e253 + vec2(((_e255 < 0.06) ? 0.04 : -0.036), -0.006)), 0.03, 0.022);
vec3 _e271 = part(_e248, _e266, vec3(0.24, 0.17, 0.14), lit_1);
c_8 = _e271;
vec3 _e272 = c_8;
vec2 _e273 = q_1;
vec2 _e275 = j.hip;
vec2 _e278 = j.k2_;
float _e281 = limb(_e273, (_e275 - half_1), _e278, 0.062, 0.044);
vec2 _e282 = q_1;
vec2 _e284 = j.k2_;
vec2 _e286 = j.f2_;
float _e289 = limb(_e282, _e284, _e286, 0.044, 0.027);
float _e291 = joined(_e281, _e289, 0.02);
vec3 _e295 = part(_e272, _e291, (_e158.legs * 0.86), lit_1);
c_8 = _e295;
vec3 _e296 = c_8;
vec2 _e297 = q_1;
vec2 _e299 = j.hip;
vec2 _e302 = j.k1_;
float _e305 = limb(_e297, (_e299 + half_1), _e302, 0.064, 0.045);
vec2 _e306 = q_1;
vec2 _e308 = j.k1_;
vec2 _e310 = j.f1_;
float _e313 = limb(_e306, _e308, _e310, 0.045, 0.028);
float _e315 = joined(_e305, _e313, 0.02);
vec3 _e317 = part(_e296, _e315, _e158.legs, lit_1);
c_8 = _e317;
float _e319 = j.wide;
if ((_e319 < 0.06)) {
vec3 _e322 = c_8;
vec2 _e323 = q_1;
vec2 _e325 = j.e2_;
float _e328 = limb(_e323, s2_, _e325, 0.038, 0.03);
vec2 _e329 = q_1;
vec2 _e331 = j.e2_;
vec2 _e333 = j.h2_;
float _e336 = limb(_e329, _e331, _e333, 0.03, 0.022);
float _e338 = joined(_e328, _e336, 0.015);
vec3 _e342 = part(_e322, _e338, (_e158.top * 0.8), lit_1);
c_8 = _e342;
vec3 _e343 = c_8;
vec2 _e344 = q_1;
vec2 _e346 = j.h2_;
vec3 _e354 = part(_e343, (length((_e344 - _e346)) - 0.025), (_e158.skin * 0.85), lit_1);
c_8 = _e354;
}
vec3 _e355 = c_8;
vec2 _e356 = q_1;
vec2 _e358 = j.neck;
vec2 _e363 = j.head;
float _e366 = limb(_e356, (_e358 - (up * 0.02)), _e363, 0.034, 0.034);
vec3 _e370 = part(_e355, _e366, (_e158.skin * 0.9), lit_1);
c_8 = _e370;
vec2 _e371 = q_1;
float _e374 = limb(_e371, s1_, s2_, 0.046, 0.046);
vec2 _e375 = q_1;
vec2 _e377 = j.neck;
vec2 _e382 = j.hip;
float _e384 = j.wide;
float _e390 = limb(_e375, (_e377 - (up * 0.075)), _e382, (0.08 + (_e384 * 0.18)), 0.082);
float _e392 = joined(_e374, _e390, 0.06);
vec3 _e393 = c_8;
vec2 _e395 = q_1;
vec2 _e397 = j.hip;
vec3 _e414 = part(_e393, _e392, (_e158.top * ((who_2 == 3) ? (0.92 + (0.12 * step(0.5, fract((dot((_e395 - _e397), up) * 18.0))))) : 1.0)), lit_1);
c_8 = _e414;
if ((who_2 == 0)) {
vec3 _e417 = c_8;
vec2 _e418 = q_1;
vec2 _e420 = j.hip;
vec2 _e425 = j.neck;
float _e431 = limb(_e418, (_e420 + (up * 0.09)), (_e425 - (up * 0.08)), 0.052, 0.058);
vec3 _e436 = part(_e417, _e431, vec3(0.3, 0.42, 0.26), lit_1);
c_8 = _e436;
}
float _e438 = j.wide;
if ((_e438 >= 0.06)) {
vec3 _e441 = c_8;
vec2 _e442 = q_1;
vec2 _e444 = j.e2_;
float _e447 = limb(_e442, s2_, _e444, 0.04, 0.032);
vec2 _e448 = q_1;
vec2 _e450 = j.e2_;
vec2 _e452 = j.h2_;
float _e455 = limb(_e448, _e450, _e452, 0.032, 0.023);
float _e457 = joined(_e447, _e455, 0.015);
vec3 _e461 = part(_e441, _e457, (_e158.top * 0.94), lit_1);
c_8 = _e461;
vec3 _e462 = c_8;
vec2 _e463 = q_1;
vec2 _e465 = j.h2_;
vec3 _e471 = part(_e462, (length((_e463 - _e465)) - 0.026), _e158.skin, lit_1);
c_8 = _e471;
}
vec3 _e472 = c_8;
vec2 _e473 = q_1;
vec2 _e475 = j.e1_;
float _e478 = limb(_e473, s1_, _e475, 0.04, 0.032);
vec2 _e479 = q_1;
vec2 _e481 = j.e1_;
vec2 _e483 = j.h1_;
float _e486 = limb(_e479, _e481, _e483, 0.032, 0.023);
float _e488 = joined(_e478, _e486, 0.015);
vec3 _e492 = part(_e472, _e488, (_e158.top * 0.97), lit_1);
c_8 = _e492;
vec3 _e493 = c_8;
vec2 _e494 = q_1;
vec2 _e496 = j.h1_;
vec3 _e502 = part(_e493, (length((_e494 - _e496)) - 0.026), _e158.skin, lit_1);
c_8 = _e502;
vec2 _e503 = q_1;
vec2 _e505 = j.head;
vec2 h_6 = (_e503 - _e505);
vec2 _e508 = j.head;
vec2 _e510 = j.neck;
vec2 top = normalize((_e508 - _e510));
vec2 v_1 = vec2(dot(h_6, vec2(top.y, -(top.x))), dot(h_6, top));
vec3 _e520 = c_8;
vec3 _e529 = part(_e520, (length((v_1 * vec2(1.1, 0.96))) - 0.078), _e158.skin, lit_1);
c_8 = _e529;
vec3 _e530 = c_8;
vec3 _e546 = part(_e530, (length(((abs(v_1) - vec2(0.074, 0.008)) * vec2(1.3, 0.9))) - 0.016), (_e158.skin * 0.95), lit_1);
c_8 = _e546;
if ((_e158.cut == 1)) {
float _e552 = _group_0_binding_0_fs.time;
float _e561 = _group_0_binding_0_fs.bass;
float sway = ((0.01 * sin(((_e552 * 1.2) + w_1))) + (0.012 * _e561));
float _e583 = limb(v_1, vec2(0.0, -0.02), vec2(sway, -0.15), 0.076, 0.05);
float _e585 = joined((length(((v_1 - vec2(0.0, 0.012)) * vec2(1.04, 0.95))) - 0.084), _e583, 0.03);
vec3 _e586 = c_8;
vec3 _e603 = part(_e586, _e585, (_e158.hair * (0.9 + (0.22 * step(0.5, fract(((v_1.x * 46.0) + (v_1.y * 3.0))))))), lit_1);
c_8 = _e603;
} else {
if ((_e158.cut == 2)) {
vec3 _e607 = c_8;
vec3 _e639 = part(_e607, max((length(((v_1 - vec2(0.0, 0.01)) * vec2(1.05, 0.98))) - 0.086), (-(v_1.y) - 0.035)), (vec3(0.8, 0.34, 0.2) * (0.86 + (0.2 * step(0.5, fract((v_1.x * 60.0)))))), lit_1);
c_8 = _e639;
vec3 _e640 = c_8;
float _e649 = box((v_1 - vec2(0.0, -0.028)), vec2(0.08, 0.014), 0.012);
vec3 _e654 = part(_e640, _e649, vec3(0.92, 0.86, 0.74), lit_1);
c_8 = _e654;
vec3 _e655 = c_8;
vec3 _e667 = part(_e655, (length((v_1 - vec2(0.0, 0.108))) - 0.026), vec3(0.92, 0.86, 0.74), lit_1);
c_8 = _e667;
} else {
vec3 _e668 = c_8;
vec3 _e693 = part(_e668, max((length(((v_1 - vec2(0.0, 0.01)) * vec2(1.05, 0.98))) - 0.084), ((-(v_1.y) - 0.04) - (0.02 * cos((v_1.x * 30.0))))), _e158.hair, lit_1);
c_8 = _e693;
}
}
vec3 _e694 = c_8;
return _e694;
}
vec3 dog(vec3 c0_1, vec2 p_11, vec2 at_1, float s_2, vec3 light_1, vec3 rim_1) {
bool local_6 = false;
bool local_7 = false;
vec3 c_9 = vec3(0.0);
vec2 q_10 = ((p_11 - at_1) / vec2(s_2));
if (!((abs(q_10.x) > 0.5))) {
local_6 = (q_10.y < -0.05);
} else {
local_6 = true;
}
bool _e20 = local_6;
if (!(_e20)) {
local_7 = (q_10.y > 0.75);
} else {
local_7 = true;
}
bool _e28 = local_7;
if (_e28) {
return c0_1;
}
float _e29 = px();
Lit l_4 = Lit(light_1, rim_1, (_e29 / s_2));
vec3 fur = vec3(0.72, 0.48, 0.26);
float _e38 = _group_0_binding_0_fs.time;
float _e43 = _group_0_binding_0_fs.beat;
float _e50 = _group_0_binding_0_fs.energy;
float w_2 = (sin(((_e38 * 4.0) + (6.0 * _e43))) * (0.35 + (0.65 * _e50)));
float _e67 = limb(q_10, vec2(0.12, 0.06), vec2(0.28, (0.13 + (0.08 * w_2))), 0.04, 0.016);
vec3 _e70 = part(c0_1, _e67, (fur * 0.9), l_4);
c_9 = _e70;
float _e74 = _group_0_binding_0_fs.beat;
float up_1 = (0.012 * _e74);
vec3 _e77 = c_9;
float _e86 = limb(q_10, vec2(0.0, 0.11), vec2(-0.01, 0.34), 0.12, 0.08);
float _e95 = limb(q_10, vec2(-0.1, 0.03), vec2(-0.14, 0.025), 0.045, 0.03);
float _e104 = limb(q_10, vec2(0.1, 0.03), vec2(0.14, 0.025), 0.045, 0.03);
float _e107 = joined(_e86, min(_e95, _e104), 0.06);
vec3 _e108 = part(_e77, _e107, fur, l_4);
c_9 = _e108;
vec3 _e109 = c_9;
vec3 _e122 = part(_e109, (length(((q_10 - vec2(-0.015, (0.46 - up_1))) * vec2(1.0, 1.06))) - 0.092), fur, l_4);
c_9 = _e122;
vec2 e_6 = vec2(abs((q_10.x + 0.015)), ((q_10.y - 0.46) + up_1));
vec3 _e132 = c_9;
float _e141 = limb(e_6, vec2(0.07, 0.055), vec2(0.112, -0.045), 0.034, 0.026);
vec3 _e144 = part(_e132, _e141, (fur * 0.62), l_4);
c_9 = _e144;
vec3 _e145 = c_9;
float _e156 = limb(q_10, vec2(-0.055, (0.365 - up_1)), vec2(0.03, (0.365 - up_1)), 0.013, 0.013);
vec4 _e159 = _group_0_binding_0_fs.accent;
vec3 _e161 = part(_e145, _e156, _e159.xyz, l_4);
return _e161;
}
float bird(vec2 q_2, float flap) {
float x_6 = abs(q_2.x);
float _e13 = seg(vec2(x_6, q_2.y), vec2(0.0, 0.0), vec2(0.45, (0.3 * flap)));
float _e26 = seg(vec2(x_6, q_2.y), vec2(0.45, (0.3 * flap)), vec2(1.0, ((0.06 * flap) - 0.05)));
return min(_e13, _e26);
}
vec3 passing(vec3 c0_2, vec2 d_5, float wide_4) {
vec3 c_10 = vec3(0.0);
bool local_8 = false;
bool local_9 = false;
bool local_10 = false;
float e_1 = 0.0;
bool local_11 = false;
bool local_12 = false;
float k_2 = 9.0;
int i_2 = 0;
bool local_13 = false;
bool local_14 = false;
bool local_15 = false;
vec3 col_1 = vec3(0.0);
bool local_16 = false;
bool local_17 = false;
int i_3 = 0;
bool local_18 = false;
c_10 = c0_2;
float t_4 = _group_0_binding_0_fs.time;
float _e7 = px();
float _e8 = day();
float night_1 = (1.0 - _e8);
float _e14 = _group_0_binding_0_fs.sky.y;
float clear_1 = (1.0 - (0.85 * _e14));
if ((d_5.y < 0.0)) {
vec3 _e22 = c_10;
return _e22;
}
float n_8 = floor((t_4 / 34.0));
float _e28 = hash(vec2(n_8, 4.0));
float way = ((_e28 > 0.5) ? 1.0 : -1.0);
float _e36 = hash(vec2(n_8, 9.0));
float h_7 = (0.42 + (0.22 * _e36));
float x_7 = (((fract((t_4 / 34.0)) * 3.4) - 1.35) * wide_4);
mat2x2 _e50 = rot(-0.07);
vec2 q_11 = (_e50 * vec2(((d_5.x * way) - x_7), (d_5.y - h_7)));
vec3 _e58 = sunlight();
vec3 _e59 = ambient();
vec3 sun = (_e58 + (_e59 * 0.8));
if ((q_11.x < 0.0)) {
local_8 = (q_11.x > -1.5);
} else {
local_8 = false;
}
bool _e72 = local_8;
if (_e72) {
local_9 = (abs(q_11.y) < 0.05);
} else {
local_9 = false;
}
bool _e80 = local_9;
if (_e80) {
float old = -(q_11.x);
float _e88 = noise(vec2((d_5.x * 9.0), n_8));
float y_5 = (q_11.y + (((0.006 * (_e88 - 0.5)) * old) * 4.0));
float _e123 = noise(vec2((d_5.x * 40.0), (d_5.y * 90.0)));
float k_10 = (((lisse((0.0025 + (0.012 * old)), 0.0, abs((abs(y_5) - 0.0028))) * exp((-(old) * 2.0))) * lisse(0.035, 0.07, old)) * (0.6 + (0.4 * _e123)));
vec3 _e129 = c_10;
c_10 = mix(_e129, ((sun * 0.95) + vec3(0.02)), ((k_10 * 0.6) * clear_1));
}
if ((abs(q_11.x) < 0.06)) {
local_10 = (abs(q_11.y) < 0.03);
} else {
local_10 = false;
}
bool _e150 = local_10;
if (_e150) {
vec2 a_8 = (q_11 / vec2(0.03));
float _e162 = limb(a_8, vec2(-0.85, 0.0), vec2(0.95, 0.0), 0.085, 0.1);
e_1 = _e162;
float _e164 = e_1;
float _e173 = limb(a_8, vec2(0.15, 0.0), vec2(-0.42, -0.4), 0.07, 0.03);
e_1 = min(_e164, _e173);
float _e175 = e_1;
float _e184 = limb(a_8, vec2(0.15, 0.02), vec2(-0.22, 0.28), 0.045, 0.02);
e_1 = min(_e175, _e184);
float _e186 = e_1;
float _e195 = limb(a_8, vec2(-0.75, 0.04), vec2(-1.0, 0.36), 0.06, 0.03);
e_1 = min(_e186, _e195);
vec3 _e197 = c_10;
vec3 _e202 = ambient();
vec3 _e203 = sunlight();
float _e214 = e_1;
float _e217 = ink(_e214, (_e7 / 0.03));
c_10 = mix(_e197, ((vec3(0.86, 0.88, 0.92) * (_e202 + (_e203 * 0.7))) * (0.85 + (0.5 * a_8.y))), (_e217 * clear_1));
}
float _e223 = _group_0_binding_0_fs.shape.w;
float blink = exp((-(_e223) * 7.0));
vec3 _e228 = c_10;
c_10 = (_e228 + (((((vec3(1.0, 0.16, 0.1) * exp((-(length((q_11 + vec2(0.012, 0.012)))) * 240.0))) + (vec3(0.2, 1.0, 0.4) * exp((-(length((q_11 - vec2(0.004, 0.009)))) * 260.0)))) + (((vec3(1.0) * exp((-(length((q_11 + vec2(0.028, -0.004)))) * 170.0))) * blink) * 1.8)) * (0.15 + night_1)) * clear_1));
if ((night_1 < 0.7)) {
float _e286 = _group_0_binding_0_fs.sky.z;
local_11 = (_e286 < 0.4);
} else {
local_11 = false;
}
bool _e290 = local_11;
if (_e290) {
float m_1 = floor((t_4 / 23.0));
float _e296 = hash(vec2(m_1, 14.0));
float side_3 = ((_e296 > 0.4) ? 1.0 : -1.0);
float _e312 = hash(vec2(m_1, 19.0));
vec2 at_2 = vec2((((fract((t_4 / 23.0)) * 3.2) - 1.6) * wide_4), ((0.26 + (0.2 * _e312)) + (0.03 * sin((t_4 * 0.7)))));
vec2 e_7 = (vec2((d_5.x * side_3), d_5.y) - at_2);
if ((abs((e_7.x + 0.1)) < 0.24)) {
local_12 = (abs(e_7.y) < 0.13);
} else {
local_12 = false;
}
bool _e342 = local_12;
if (_e342) {
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e428 = i_2;
i_2 = (_e428 + 1);
}
loop_init_2 = false;
int _e347 = i_2;
if ((_e347 < 7)) {
} else {
break;
}
{
int _e350 = i_2;
float z_1 = float(((_e350 + 1) / 2));
int _e360 = i_2;
int _e372 = i_2;
int _e378 = i_2;
vec2 o_2 = (vec2((-0.04 * z_1), ((0.021 * z_1) * (((_e360 % 2) == 0) ? 1.0 : -1.0))) + (0.005 * vec2(sin(((t_4 * 1.3) + float(_e372))), cos(((t_4 * 1.1) + (float(_e378) * 2.0))))));
float s_4 = (0.0155 - (0.001 * z_1));
vec2 a_9 = ((e_7 - o_2) / vec2(s_4));
if ((abs(a_9.x) < 1.3)) {
local_13 = (abs(a_9.y) < 0.8);
} else {
local_13 = false;
}
bool _e406 = local_13;
if (_e406) {
float _e407 = k_2;
int _e410 = i_2;
float _e417 = _group_0_binding_0_fs.beat;
float _e422 = bird(a_9, sin((((t_4 * 7.5) + (float(_e410) * 1.1)) + (2.0 * _e417))));
k_2 = min(_e407, ((_e422 - 0.085) * s_4));
}
}
}
vec3 _e430 = c_10;
vec3 _e435 = ambient();
float _e439 = k_2;
float _e440 = ink(_e439, _e7);
c_10 = mix(_e430, (vec3(0.05, 0.055, 0.08) + (_e435 * 0.12)), (_e440 * (1.0 - night_1)));
}
}
{
float m_2 = floor(((t_4 / 97.0) + 0.35));
float a_10 = fract(((t_4 / 97.0) + 0.35));
vec2 at_3 = vec2((((a_10 * 2.9) - 1.45) * wide_4), ((0.34 + (0.1 * sin(((a_10 * 5.0) + m_2)))) + (0.004 * sin((t_4 * 0.8)))));
vec2 e_8 = ((d_5 - at_3) / vec2(0.06));
if ((abs(e_8.x) < 1.2)) {
local_14 = (e_8.y > -1.9);
} else {
local_14 = false;
}
bool _e489 = local_14;
if (_e489) {
local_15 = (e_8.y < 1.2);
} else {
local_15 = false;
}
bool _e496 = local_15;
if (_e496) {
float r_2 = length(e_8);
float env = min((r_2 - 1.0), max(((abs(e_8.x) - 0.32) - (0.62 * (e_8.y + 1.12))), max((e_8.y + 0.45), (-(e_8.y) - 1.1))));
float stripe = floor(((asin(clamp((e_8.x / max(sqrt(max((1.0 - (e_8.y * e_8.y)), 0.05)), 0.2)), -1.0, 1.0)) * 2.9) + 0.5));
vec4 _e551 = _group_0_binding_0_fs.accent;
col_1 = mix(vec3(0.92, 0.84, 0.66), mix(vec3(0.85, 0.2, 0.16), _e551.xyz, 0.3), step(0.5, fract(((stripe * 0.5) + 0.25))));
vec3 _e564 = col_1;
vec3 _e565 = ambient();
vec3 _e568 = sunlight();
vec2 _e572 = sun_at(wide_4);
col_1 = (_e564 * (((_e565 * 1.1) + (_e568 * (0.65 + ((0.35 * e_8.x) * sign((_e572.x - at_3.x)))))) * (1.05 - (0.25 * r_2))));
vec3 _e588 = col_1;
float _e595 = _group_0_binding_0_fs.bass;
col_1 = (_e588 + (((vec3(1.0, 0.55, 0.2) * _e595) * exp((-(length((e_8 - vec2(0.0, -0.9)))) * 1.7))) * (0.25 + (0.9 * night_1))));
vec3 _e613 = c_10;
vec3 _e614 = col_1;
float _e617 = ink(env, (_e7 / 0.06));
c_10 = mix(_e613, _e614, (_e617 * clear_1));
float _e628 = box((e_8 - vec2(0.0, -1.55)), vec2(0.17, 0.12), 0.03);
float ropes = max(min((abs(((abs(e_8.x) - 0.24) + (0.12 * (-1.1 - e_8.y)))) - 0.012), 9.0), max((e_8.y + 1.1), (-1.45 - e_8.y)));
vec3 _e652 = c_10;
vec3 _e657 = ambient();
vec3 _e658 = sunlight();
float _e667 = _group_0_binding_0_fs.bass;
float _e672 = ink(_e628, (_e7 / 0.06));
float _e675 = ink(ropes, (_e7 / 0.06));
c_10 = mix(_e652, ((vec3(0.34, 0.21, 0.12) * (_e657 + _e658)) + (vec3(0.25, 0.12, 0.04) * _e667)), (max(_e672, (_e675 * 0.7)) * clear_1));
vec3 _e681 = c_10;
float _e702 = _group_0_binding_0_fs.bass;
c_10 = (_e681 + (((vec3(1.0, 0.62, 0.22) * exp((-(length(((e_8 - vec2(0.0, -1.25)) * vec2(3.6, 1.5)))) * 3.2))) * _e702) * 1.5));
}
}
if ((night_1 > 0.3)) {
local_16 = (clear_1 > 0.3);
} else {
local_16 = false;
}
bool _e714 = local_16;
if (_e714) {
float b_5 = _group_0_binding_0_fs.subject.w;
vec2 _e721 = hash2_(vec2(b_5, 21.0));
if ((_e721.x > 0.62)) {
float _e730 = _group_0_binding_0_fs.shape.w;
local_17 = (_e730 < 0.8);
} else {
local_17 = false;
}
bool _e734 = local_17;
if (_e734) {
float _e743 = hash(vec2(b_5, 33.0));
vec2 a_11 = vec2((((_e721.y - 0.5) * 1.8) * wide_4), (0.4 + (0.28 * _e743)));
vec2 dir = normalize(vec2(((_e721.y < 0.5) ? 1.0 : -1.0), -0.42));
vec2 e_9 = (d_5 - a_11);
float l_5 = dot(e_9, dir);
float _e763 = _group_0_binding_0_fs.shape.w;
float head_1 = (0.55 * (1.0 - exp((-(_e763) * 5.0))));
float k_11 = ((clamp((((l_5 - head_1) + 0.22) / 0.22), 0.0, 1.0) * step(l_5, head_1)) * step(0.0, l_5));
vec3 _e785 = c_10;
float _e805 = _group_0_binding_0_fs.shape.w;
c_10 = (_e785 + (((((((vec3(0.85, 0.93, 1.0) * k_11) * k_11) * lisse(0.003, 0.0, abs(dot(e_9, vec2(-(dir.y), dir.x))))) * exp((-(_e805) * 3.0))) * 1.8) * night_1) * clear_1));
}
float _e819 = _group_0_binding_0_fs.level1_.w;
float _e826 = _group_0_binding_0_fs.level1_.w;
float full = (lisse(1.4, 2.0, _e819) * lisse(3.0, 2.2, _e826));
if ((full > 0.0)) {
float _e836 = _group_0_binding_0_fs.go.z;
float per = (60.0 / clamp(_e836, 60.0, 180.0));
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e1001 = i_3;
i_3 = (_e1001 + 1);
}
loop_init_3 = false;
int _e844 = i_3;
if ((_e844 < 3)) {
} else {
break;
}
{
int _e847 = i_3;
float k_12 = (b_5 - float(_e847));
float _e853 = _group_0_binding_0_fs.shape.w;
int _e854 = i_3;
float age = (_e853 + (per * float(_e854)));
vec2 _e860 = hash2_(vec2(k_12, 51.0));
if (!((_e860.x < 0.35))) {
local_18 = (age > 1.7);
} else {
local_18 = true;
}
bool _e870 = local_18;
if (_e870) {
continue;
}
float _e873 = hash(vec2(k_12, 61.0));
vec2 at_4 = vec2((((_e873 - 0.5) * 1.5) * wide_4), (0.36 + (0.24 * _e860.y)));
vec2 e_10 = ((d_5 - at_4) + vec2(0.0, ((0.055 * age) * age)));
float l_6 = length(e_10);
float r_3 = ((0.14 + (0.08 * _e860.x)) * (1.0 - exp((-(age) * 3.4))));
if ((l_6 > (r_3 + 0.06))) {
continue;
}
float m_3 = (22.0 + floor((_e860.y * 14.0)));
float g_5 = ((atan(e_10.y, e_10.x) / TAU) * m_3);
float o_3 = ((((fract(g_5) - 0.5) / m_3) * TAU) * l_6);
float sz = (0.0026 * (1.0 - (age * 0.4)));
vec3 _e940 = hue(fract(((k_12 * 0.37) + (_e860.y * 0.2))));
vec3 col_2 = mix(_e940, vec3(1.0, 0.92, 0.75), 0.25);
float tail = (lisse((r_3 - (0.07 * exp(-(age)))), r_3, l_6) * step(l_6, (r_3 + 0.004)));
vec3 _e957 = c_10;
c_10 = (_e957 + (((((col_2 * ((lisse((sz * 1.6), 0.0, length(vec2(o_3, (l_6 - r_3)))) * 1.6) + ((lisse((sz * 1.5), 0.0, abs(o_3)) * tail) * 0.7))) * exp((-(age) * 1.5))) * full) * night_1) + (((((col_2 * exp((-(l_6) * 9.0))) * exp((-(age) * 6.0))) * 0.22) * full) * night_1)));
}
}
}
}
vec3 _e1003 = c_10;
return _e1003;
}
vec2 figure(vec2 q_3, int n_2) {
switch(n_2) {
case 0: {
vec2 a_12 = vec2(-0.15, 0.03);
vec2 b_6 = vec2(-0.095, 0.045);
vec2 c_15 = vec2(-0.045, 0.03);
vec2 d_9 = vec2(0.01, 0.01);
vec2 e_11 = vec2(0.02, -0.045);
vec2 f_3 = vec2(0.095, -0.05);
vec2 g_6 = vec2(0.11, 0.015);
float _e23 = seg(q_3, a_12, b_6);
float _e24 = seg(q_3, b_6, c_15);
float _e26 = seg(q_3, c_15, d_9);
float _e27 = seg(q_3, d_9, e_11);
float _e30 = seg(q_3, e_11, f_3);
float _e31 = seg(q_3, f_3, g_6);
float _e33 = seg(q_3, g_6, d_9);
return vec2(min(min(min(_e23, _e24), min(_e26, _e27)), min(min(_e30, _e31), _e33)), min(min(min(length((q_3 - a_12)), length((q_3 - b_6))), min(length((q_3 - c_15)), length((q_3 - d_9)))), min(min(length((q_3 - e_11)), length((q_3 - f_3))), length((q_3 - g_6)))));
}
case 1: {
vec2 a_13 = vec2(-0.055, 0.11);
vec2 b_7 = vec2(0.05, 0.1);
vec2 c_16 = vec2(-0.02, 0.005);
vec2 d_10 = vec2(0.0, 0.012);
vec2 e_12 = vec2(0.02, 0.02);
vec2 f_4 = vec2(-0.045, -0.095);
vec2 g_7 = vec2(0.06, -0.09);
float _e78 = seg(q_3, a_13, b_7);
float _e79 = seg(q_3, a_13, c_16);
float _e81 = seg(q_3, b_7, e_12);
float _e82 = seg(q_3, c_16, e_12);
float _e85 = seg(q_3, c_16, f_4);
float _e86 = seg(q_3, e_12, g_7);
float _e88 = seg(q_3, f_4, g_7);
return vec2(min(min(min(_e78, _e79), min(_e81, _e82)), min(min(_e85, _e86), _e88)), min(min(min(length((q_3 - a_13)), length((q_3 - b_7))), min(length((q_3 - c_16)), length((q_3 - d_10)))), min(min(length((q_3 - e_12)), length((q_3 - f_4))), length((q_3 - g_7)))));
}
case 2: {
vec2 a_14 = vec2(-0.11, 0.03);
vec2 b_8 = vec2(-0.055, -0.03);
vec2 c_17 = vec2(0.0, 0.015);
vec2 d_11 = vec2(0.05, -0.035);
vec2 e_13 = vec2(0.105, 0.04);
float _e127 = seg(q_3, a_14, b_8);
float _e128 = seg(q_3, b_8, c_17);
float _e130 = seg(q_3, c_17, d_11);
float _e131 = seg(q_3, d_11, e_13);
return vec2(min(min(_e127, _e128), min(_e130, _e131)), min(min(min(length((q_3 - a_14)), length((q_3 - b_8))), min(length((q_3 - c_17)), length((q_3 - d_11)))), length((q_3 - e_13))));
}
default: {
vec2 a_15 = vec2(0.0, 0.11);
vec2 b_9 = vec2(0.0, 0.03);
vec2 c_18 = vec2(0.0, -0.11);
vec2 d_12 = vec2(-0.085, 0.045);
vec2 e_14 = vec2(0.08, 0.01);
float _e164 = seg(q_3, a_15, c_18);
float _e165 = seg(q_3, d_12, b_9);
float _e166 = seg(q_3, b_9, e_14);
return vec2(min(_e164, min(_e165, _e166)), min(min(min(length((q_3 - a_15)), length((q_3 - b_9))), min(length((q_3 - c_18)), length((q_3 - d_12)))), length((q_3 - e_14))));
}
}
}
vec3 sky(vec2 d_6, float wide_5) {
vec3 c_11 = vec3(0.0);
bool local_19 = false;
vec3 _e3 = heaven(d_6, wide_5, 0.0);
vec3 _e4 = rainbow(d_6);
c_11 = (_e3 + _e4);
float _e7 = day();
float _e13 = _group_0_binding_0_fs.sky.y;
float night_2 = ((1.0 - _e7) * (1.0 - _e13));
if ((night_2 > 0.05)) {
mat2x2 _e20 = rot(0.6);
vec2 q_12 = (_e20 * (d_6 - vec2(0.1, 0.35)));
float w_3 = exp(((-(q_12.y) * q_12.y) * 22.0));
if ((w_3 > 0.02)) {
float _e42 = fbm(((q_12 * vec2(3.0, 6.0)) + vec2(7.0)));
vec3 _e43 = c_11;
c_11 = (_e43 + ((((mix(vec3(0.1, 0.12, 0.24), vec3(0.24, 0.17, 0.22), _e42) * w_3) * lisse(0.3, 0.75, _e42)) * night_2) * 0.8));
}
float _e65 = _group_0_binding_0_fs.eye.x;
float n_9 = floor((_e65 / 3.0));
vec2 _e71 = hash2_(vec2(n_9, 81.0));
float _e72 = since();
float _e76 = _group_0_binding_0_fs.eye.x;
float age_1 = (_e72 + (((_e76 - (n_9 * 3.0)) > 0.5) ? 9.0 : 0.0));
float _e92 = _group_0_binding_0_fs.eye.x;
float show = (lisse(0.0, 2.0, age_1) * lisse(3.0, 1.5, (_e92 - (n_9 * 3.0))));
vec2 e_15 = (d_6 - vec2((((_e71.x - 0.5) * 1.1) * wide_5), (0.36 + (0.14 * _e71.y))));
if ((abs(e_15.x) < 0.19)) {
local_19 = (abs(e_15.y) < 0.15);
} else {
local_19 = false;
}
bool _e124 = local_19;
if (_e124) {
vec2 _e129 = figure(e_15, int((_e71.y * 3.99)));
vec3 _e130 = c_11;
float _e138 = px();
float _e139 = ink((_e129.x - 0.0003), _e138);
float _e143 = _group_0_binding_0_fs.level1_.z;
c_11 = (_e130 + (((vec3(0.62, 0.8, 1.0) * (((_e139 * (0.16 + (0.65 * _e143))) * show) + ((lisse(0.0042, 0.0012, _e129.y) * 1.1) + (0.12 * exp((-(_e129.y) * 130.0)))))) * night_2) * night_2));
}
}
vec2 _e169 = sun_at(wide_5);
float e_16 = length((d_6 - _e169));
vec3 _e172 = c_11;
vec3 _e173 = sunlight();
float _e190 = _group_0_binding_0_fs.sky.y;
c_11 = (_e172 + ((_e173 * ((lisse(0.041, 0.036, e_16) * 1.6) + (0.35 * exp((-(e_16) * 16.0))))) * (1.0 - _e190)));
vec3 _e195 = c_11;
vec3 _e196 = passing(_e195, d_6, wide_5);
return _e196;
}
vec3 noon() {
vec3 _e0 = ambient();
vec3 _e3 = sunlight();
return ((_e0 * 1.1) + (_e3 * 0.85));
}
vec3 edge_light() {
float _e0 = day();
float night_3 = (1.0 - _e0);
vec3 _e3 = sunlight();
float _e14 = _group_0_binding_0_fs.sky.y;
float _e27 = flash();
vec3 _e31 = tint(0.5);
float _e37 = _group_0_binding_0_fs.beat;
float _e42 = _group_0_binding_0_fs.level1_.w;
return ((((_e3 * 0.75) + (((vec3(0.28, 0.36, 0.55) * night_3) * (1.0 - (0.7 * _e14))) * 0.8)) + (vec3(0.7, 0.8, 1.0) * _e27)) + ((((_e31 * night_3) * 0.35) * _e37) * lisse(1.4, 2.0, _e42)));
}
float wind(float x_2) {
float _e3 = _group_0_binding_0_fs.time;
float _e13 = _group_0_binding_0_fs.sky.y;
float _e20 = _group_0_binding_0_fs.bass;
float _e27 = _group_0_binding_0_fs.time;
return ((sin(((_e3 * 1.1) + (x_2 * 5.0))) * ((0.5 + (0.9 * _e13)) + (0.8 * _e20))) + (0.4 * sin(((_e27 * 2.7) + (x_2 * 13.0)))));
}
float ridge(float x_3, float n_3) {
float _e15 = fbm(vec2(((x_3 * (1.1 + (0.5 * n_3))) + (n_3 * 9.0)), ((n_3 * 3.0) + 1.0)));
return _e15;
}
float knoll(float x_4) {
return ((-0.285 + (0.075 * cos(((x_4 * 1.55) + 0.25)))) + (0.008 * sin((x_4 * 9.0))));
}
vec3 hill(vec2 p_12, float wide_6) {
vec3 c_12 = vec3(0.0);
int i_4 = 0;
bool local_20 = false;
vec3 g = vec3(0.0);
vec3 l_1 = vec3(0.0);
bool local_21 = false;
bool local_22 = false;
bool local_23 = false;
bool local_24 = false;
float leaf = 9.0;
int i_5 = 0;
float k_3 = 0.0;
vec3 g_1 = vec3(0.0);
int i_6 = 0;
float blade = 0.0;
int i_7 = 0;
vec3 g_2 = vec3(0.0);
bool local_25 = false;
vec3 l_2 = vec3(0.0);
bool local_26 = false;
bool local_27 = false;
int i_8 = 0;
bool local_28 = false;
bool local_29 = false;
int i_9 = 0;
float _e3 = px();
float _e4 = day();
float night_4 = (1.0 - _e4);
vec2 d_13 = vec2(p_12.x, (p_12.y - -0.15));
vec3 _e11 = noon();
vec3 _e14 = air(0.02, 0.4);
if ((d_13.y > -0.02)) {
vec3 _e19 = sky(d_13, wide_6);
c_12 = _e19;
} else {
c_12 = _e14;
}
float _e22 = knoll(p_12.x);
bool hidden = (p_12.y < (_e22 - (2.0 * _e3)));
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e238 = i_4;
i_4 = (_e238 + 1);
}
loop_init_4 = false;
int _e29 = i_4;
if ((_e29 < 3)) {
local_20 = !(hidden);
} else {
local_20 = false;
}
bool _e36 = local_20;
if (_e36) {
} else {
break;
}
{
int _e37 = i_4;
float n_10 = float(_e37);
if ((p_12.y > (((-0.15 + 0.196) - (0.07 * n_10)) + _e3))) {
continue;
}
float _e53 = ridge(p_12.x, n_10);
float _e66 = noise(vec2((p_12.x * 90.0), n_10));
int _e69 = i_4;
float y_6 = ((((-0.15 + 0.105) - (0.055 * n_10)) + ((_e53 - 0.5) * (0.17 - (0.03 * n_10)))) + ((_e69 > 0) ? (0.006 * _e66) : 0.0));
if ((p_12.y > (y_6 + _e3))) {
continue;
}
float _e96 = noise(((p_12 * vec2(30.0, 80.0)) * (1.0 + n_10)));
g = (mix(vec3(0.24, 0.32, 0.3), vec3(0.18, 0.33, 0.13), (n_10 * 0.5)) * (0.8 + (0.35 * _e96)));
int _e103 = i_4;
if ((_e103 == 1)) {
vec2 q_13 = (p_12 * vec2(26.0, 60.0));
vec3 _e110 = g;
mat2x2 _e116 = rot(0.2);
float _e121 = hash(floor(((_e116 * q_13) * 0.4)));
g = mix(_e110, vec3(0.62, 0.56, 0.26), (0.55 * step(0.62, _e121)));
}
vec3 _e127 = g;
l_1 = (_e127 * _e11);
vec3 _e130 = l_1;
l_1 = mix(_e130, _e14, (0.62 - (0.25 * n_10)));
int _e136 = i_4;
if ((_e136 == 1)) {
vec2 q_14 = vec2((p_12.x * 46.0), ((y_6 - p_12.y) * 46.0));
float id_2 = floor(q_14.x);
vec2 _e151 = hash2_(vec2(id_2, 77.0));
float near = exp(-(pow(((p_12.x - 0.36) * 5.0), 2.0)));
if ((_e151.x < (near * 0.9))) {
local_21 = (q_14.y < 1.0);
} else {
local_21 = false;
}
bool _e171 = local_21;
if (_e171) {
vec2 e_17 = vec2((fract(q_14.x) - 0.5), (q_14.y - 0.52));
vec3 _e180 = l_1;
float _e192 = box(e_17, vec2(0.34, 0.24), 0.02);
float _e194 = ink(_e192, 0.05);
l_1 = mix(_e180, mix((vec3(0.78, 0.72, 0.62) * _e11), _e14, 0.35), _e194);
vec3 _e196 = l_1;
float _e209 = box((e_17 - vec2(0.1, 0.0)), vec2(0.07, 0.08), 0.01);
float _e211 = ink(_e209, 0.05);
float _e215 = band(_e151.y);
l_1 = (_e196 + (((vec3(1.0, 0.72, 0.35) * _e211) * night_4) * (0.25 + (1.6 * _e215))));
}
}
vec3 _e222 = c_12;
vec3 _e223 = l_1;
float _e229 = _group_0_binding_0_fs.size.y;
c_12 = mix(_e222, _e223, clamp((((y_6 - p_12.y) * _e229) + 0.5), 0.0, 1.0));
}
}
float _e241 = knoll(0.3);
vec2 fire = vec2(0.3, (_e241 - 0.012));
float _e252 = _group_0_binding_0_fs.sky.z;
float burn = (lisse(0.45, 0.85, night_4) * (1.0 - (_e252 * 0.9)));
float _e265 = _group_0_binding_0_fs.bass;
float _e272 = _group_0_binding_0_fs.time;
vec3 glow = ((vec3(1.0, 0.46, 0.16) * burn) * ((0.55 + (0.75 * _e265)) + (0.12 * sin((_e272 * 9.0)))));
float _e281 = knoll(p_12.x);
float _e283 = knoll(0.64);
vec2 foot = vec2(0.64, (_e283 - 0.02));
float _e289 = wind(0.6);
float lean = (0.006 * _e289);
{
vec2 q_15 = (p_12 - foot);
if ((q_15.x > -0.34)) {
local_22 = (q_15.x < 0.36);
} else {
local_22 = false;
}
bool _e302 = local_22;
if (_e302) {
local_23 = (q_15.y > -0.02);
} else {
local_23 = false;
}
bool _e309 = local_23;
if (_e309) {
local_24 = (q_15.y < 0.6);
} else {
local_24 = false;
}
bool _e316 = local_24;
if (_e316) {
float y_7 = q_15.y;
float _e327 = limb(q_15, vec2(0.0, -0.02), vec2((-0.012 + lean), 0.3), 0.028, 0.017);
float _e337 = limb(q_15, vec2(-0.008, 0.21), vec2((-0.15 + lean), 0.305), 0.013, 0.006);
float _e347 = limb(q_15, vec2(-0.004, 0.23), vec2((0.11 + lean), 0.33), 0.012, 0.006);
float trunk = min(_e327, min(_e337, _e347));
float _e358 = noise((q_15 * vec2(180.0, 28.0)));
vec3 bark = (vec3(0.26, 0.17, 0.11) * (0.75 + (0.5 * _e358)));
vec3 _e364 = c_12;
float _e377 = ink(trunk, _e3);
c_12 = mix(_e364, ((bark * _e11) + (((bark * glow) * exp((-(length((p_12 - fire))) * 4.0))) * 3.0)), _e377);
float _e381 = _group_0_binding_0_fs.time;
float _e389 = _group_0_binding_0_fs.bass;
float sw = ((0.16 * sin((_e381 * 1.55))) * (0.35 + (0.9 * _e389)));
vec2 hang = vec2((-0.118 + lean), 0.29);
mat2x2 _e399 = rot(sw);
vec2 r_4 = (_e399 * (q_15 - hang));
float rope = max((min(abs((r_4.x + 0.02)), abs((r_4.x - 0.02))) - 0.0013), max(r_4.y, (-0.215 - r_4.y)));
vec3 _e419 = c_12;
float _e425 = ink(rope, _e3);
c_12 = mix(_e419, (vec3(0.55, 0.44, 0.3) * _e11), _e425);
vec3 _e427 = c_12;
float _e441 = box((r_4 + vec2(0.0, 0.217)), vec2(0.029, 0.0045), 0.002);
float _e442 = ink(_e441, _e3);
c_12 = mix(_e427, (vec3(0.48, 0.28, 0.15) * _e11), _e442);
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e496 = i_5;
i_5 = (_e496 + 1);
}
loop_init_5 = false;
int _e448 = i_5;
if ((_e448 < 7)) {
} else {
break;
}
{
int _e451 = i_5;
float k_13 = float(_e451);
float _e470 = wind(k_13);
float _e473 = wind((k_13 + 3.0));
vec2 o_4 = (vec2(((-0.165 + (0.058 * k_13)) + (lean * 2.0)), (0.375 + (0.09 * sin(((k_13 * 1.05) + 0.1))))) + (0.0025 * vec2(_e470, _e473)));
float _e478 = leaf;
float _e494 = joined(_e478, (length(((q_15 - o_4) * vec2(0.92, 1.0))) - (0.088 + (0.016 * sin((k_13 * 2.7))))), 0.05);
leaf = _e494;
}
}
float _e498 = leaf;
if ((_e498 < 0.03)) {
float _e503 = noise((q_15 * 13.0));
float mass = (0.5 + (0.62 * lisse(-0.1, 0.1, (((_e503 * 0.16) - 0.08) + ((q_15.y - 0.38) * 0.4)))));
float _e521 = leaf;
float _e528 = noise(((q_15 * 40.0) + vec2((lean * 9.0))));
float _e536 = ink((_e521 + (0.026 * (_e528 - 0.35))), (_e3 * 1.5));
k_3 = _e536;
g_1 = ((vec3(0.13, 0.26, 0.07) * mass) * 0.62);
vec3 fire_1 = ((glow * exp((-(length((p_12 - fire))) * 3.0))) * 1.5);
bool loop_init_6 = true;
while(true) {
if (!loop_init_6) {
int _e660 = i_6;
i_6 = (_e660 + 1);
}
loop_init_6 = false;
int _e557 = i_6;
if ((_e557 < 3)) {
} else {
break;
}
{
int _e560 = i_6;
float n_11 = float(_e560);
mat2x2 _e566 = rot((0.7 + (n_11 * 1.1)));
vec2 z_2 = (((_e566 * q_15) * (44.0 + (7.0 * n_11))) + vec2((n_11 * 13.0)));
vec2 id_3 = floor(z_2);
vec2 _e582 = hash2_((id_3 + vec2((n_11 * 31.0))));
float _e589 = wind((_e582.y * 9.0));
mat2x2 _e595 = rot(((_e582.x * 6.28) + ((0.3 * _e589) * 0.4)));
vec2 e_18 = (_e595 * ((fract(z_2) - vec2(0.5)) - ((_e582 - vec2(0.5)) * 0.35)));
float leaf_1 = (length((e_18 * vec2(1.0, 2.1))) - 0.4);
float _e615 = ink(leaf_1, 0.1);
float _e616 = leaf;
float on = (_e615 * step((_e616 + (0.03 * (_e582.y - 0.45))), 0.0));
if ((on > 0.0)) {
vec3 green = mix(vec3(0.16, 0.33, 0.09), vec3(0.44, 0.54, 0.15), ((_e582.x * 0.7) + (0.1 * n_11)));
vec3 _e643 = g_1;
g_1 = mix(_e643, (((green * mass) * (0.72 + (0.18 * n_11))) * (1.0 + (0.5 * e_18.y))), on);
float _e657 = k_3;
k_3 = max(_e657, on);
}
}
}
vec3 _e662 = c_12;
vec3 _e663 = g_1;
vec3 _e668 = sunlight();
float _e674 = leaf;
float _e682 = k_3;
c_12 = mix(_e662, ((_e663 * ((_e11 * 1.12) + fire_1)) + (((_e668 * vec3(0.22, 0.27, 0.05)) * lisse(-0.05, 0.0, _e674)) * 0.5)), _e682);
}
}
}
if ((p_12.y < (_e281 + 0.03))) {
bool loop_init_7 = true;
while(true) {
if (!loop_init_7) {
int _e741 = i_7;
i_7 = (_e741 + 1);
}
loop_init_7 = false;
int _e692 = i_7;
if ((_e692 < 2)) {
} else {
break;
}
{
int _e695 = i_7;
float k_14 = (150.0 + (70.0 * float(_e695)));
float _e709 = wind((p_12.x * 0.5));
float x_8 = ((p_12.x - ((((p_12.y - _e281) * 0.45) * _e709) * 0.7)) * k_14);
int _e716 = i_7;
vec2 _e721 = hash2_(vec2(floor(x_8), (31.0 + float(_e716))));
float _e722 = blade;
blade = max(_e722, ((0.008 + ((0.02 * _e721.x) * _e721.y)) * (1.0 - (2.0 * abs((fract(x_8) - 0.5))))));
}
}
float _e745 = blade;
float e_19 = ((p_12.y - _e281) - _e745);
float deep = (_e281 - p_12.y);
vec2 q_16 = vec2((p_12.x * (1.0 + (deep * 1.2))), deep);
float _e761 = wind(p_12.x);
float _e767 = noise(((q_16 * vec2(130.0, 34.0)) + vec2((_e761 * 0.3), 0.0)));
float _e778 = noise((q_16 * 9.0));
g_2 = ((mix(vec3(0.22, 0.4, 0.12), vec3(0.36, 0.48, 0.16), _e778) * (0.55 + (0.75 * _e767))) * mix(1.15, 0.7, lisse(0.0, 0.25, deep)));
vec2 fl = (q_16 * vec2(34.0, 44.0));
vec2 id_4 = floor(fl);
vec2 _e801 = hash2_((id_4 + vec2(9.0)));
if ((_e801.x > 0.86)) {
local_25 = (deep > 0.02);
} else {
local_25 = false;
}
bool _e810 = local_25;
if (_e810) {
float r_5 = length(((fract(fl) - vec2(0.5)) - ((_e801.yx - vec2(0.5)) * vec2(0.4, 0.2))));
vec3 _e825 = g_2;
vec3 _e831 = tint(_e801.y);
g_2 = mix(_e825, mix(vec3(0.95, 0.93, 0.88), _e831, 0.55), lisse(0.17, 0.1, r_5));
vec3 _e838 = g_2;
g_2 = mix(_e838, vec3(0.95, 0.75, 0.2), lisse(0.07, 0.04, r_5));
}
vec3 _e847 = g_2;
l_2 = (_e847 * (_e11 + ((glow * exp((-(length(((p_12 - fire) * vec2(1.0, 1.7)))) * 4.5))) * 1.8)));
vec3 _e864 = l_2;
vec3 _e865 = g_2;
vec3 _e866 = edge_light();
l_2 = (_e864 + (((_e865 * _e866) * lisse(0.03, 0.0, deep)) * 0.6));
vec3 _e875 = c_12;
vec3 _e876 = l_2;
float _e877 = ink(e_19, _e3);
c_12 = mix(_e875, _e876, _e877);
}
float _e880 = knoll(-0.175);
vec2 rug = (p_12 - vec2(-0.175, (_e880 - 0.03)));
float _e901 = box(vec2((rug.x + (rug.y * 0.8)), (rug.y - (rug.x * 0.05))), vec2(0.27, 0.026), 0.006);
if ((_e901 < 0.01)) {
vec2 k_15 = floor((rug * vec2(38.0, 90.0)));
vec3 _e909 = c_12;
float _e951 = ink(_e901, _e3);
c_12 = mix(_e909, (mix(vec3(0.78, 0.24, 0.2), vec3(0.93, 0.87, 0.76), ((0.5 * step(0.5, fract(((k_15.x * 0.5) + 0.25)))) + (0.5 * step(0.5, fract(((k_15.y * 0.5) + 0.25)))))) * (_e11 + ((glow * exp((-(length((p_12 - fire))) * 3.0))) * 1.4))), _e951);
}
float _e962 = limb((p_12 - fire), vec2(-0.036, -0.004), vec2(0.03, 0.012), 0.0075, 0.0065);
float _e972 = limb((p_12 - fire), vec2(0.036, -0.004), vec2(-0.03, 0.012), 0.0075, 0.0065);
float logs = min(_e962, _e972);
vec3 _e974 = c_12;
float _e983 = ink(logs, _e3);
c_12 = mix(_e974, ((vec3(0.24, 0.14, 0.09) * _e11) + (glow * 0.35)), _e983);
if ((burn > 0.0)) {
float _e994 = _group_0_binding_0_fs.bass;
vec2 q_17 = (((p_12 - fire) - vec2(0.0, 0.004)) / vec2(0.034, (0.105 * (0.7 + (0.55 * _e994)))));
if ((abs(q_17.x) < 1.6)) {
local_26 = (q_17.y > -0.1);
} else {
local_26 = false;
}
bool _e1014 = local_26;
if (_e1014) {
local_27 = (q_17.y < 1.5);
} else {
local_27 = false;
}
bool _e1021 = local_27;
if (_e1021) {
float _e1030 = _group_0_binding_0_fs.time;
float _e1035 = fbm(vec2((q_17.x * 1.7), ((q_17.y * 1.5) - (_e1030 * 2.1))));
float v_2 = (((1.0 - q_17.y) - (abs((q_17.x + (((_e1035 - 0.5) * 1.1) * q_17.y))) * (1.1 + q_17.y))) - (0.45 * _e1035));
float k_16 = lisse(0.0, 0.35, v_2);
vec3 _e1059 = c_12;
c_12 = mix(_e1059, mix(vec3(1.6, 0.42, 0.06), vec3(2.4, 1.7, 0.75), lisse(0.25, 0.65, v_2)), (k_16 * burn));
}
vec3 _e1074 = c_12;
c_12 = (_e1074 + ((glow * exp((-(length(((p_12 - fire) - vec2(0.0, 0.04)))) * 7.0))) * 0.3));
bool loop_init_8 = true;
while(true) {
if (!loop_init_8) {
int _e1159 = i_8;
i_8 = (_e1159 + 1);
}
loop_init_8 = false;
int _e1091 = i_8;
if ((_e1091 < 5)) {
} else {
break;
}
{
int _e1094 = i_8;
float k_17 = float(_e1094);
float _e1098 = _group_0_binding_0_fs.time;
float a_16 = fract(((_e1098 * 0.33) + (k_17 * 0.23)));
float _e1107 = _group_0_binding_0_fs.time;
vec2 _e1115 = hash2_(vec2(k_17, floor(((_e1107 * 0.33) + (k_17 * 0.23)))));
vec2 e_20 = ((p_12 - fire) - vec2((((_e1115.x - 0.5) * 0.05) + ((0.03 * sin(((a_16 * 7.0) + k_17))) * a_16)), (0.05 + (a_16 * 0.3))));
vec3 _e1136 = c_12;
float _e1155 = _group_0_binding_0_fs.bass;
c_12 = (_e1136 + (((((vec3(1.0, 0.55, 0.18) * exp((-(length(e_20)) * 520.0))) * (1.0 - a_16)) * 2.4) * burn) * _e1155));
}
}
}
vec3 l_7 = (_e11 + (glow * 0.55));
vec3 _e1164 = edge_light();
vec3 r_6 = (_e1164 + (glow * 0.9));
vec3 _e1168 = c_12;
float _e1170 = knoll(-0.34);
vec3 _e1179 = person(_e1168, p_12, vec2(-0.34, (_e1170 - 0.022)), 0.235, 0, 1.0, false, l_7, r_6);
c_12 = _e1179;
vec3 _e1180 = c_12;
float _e1182 = knoll(-0.15);
vec3 _e1191 = person(_e1180, p_12, vec2(-0.15, (_e1182 - 0.032)), 0.215, 1, 1.0, false, l_7, r_6);
c_12 = _e1191;
vec3 _e1192 = c_12;
float _e1194 = knoll(0.045);
vec3 _e1205 = person(_e1192, p_12, vec2(0.045, (_e1194 - 0.03)), 0.165, 2, -1.0, false, (l_7 * 1.05), r_6);
c_12 = _e1205;
vec3 _e1206 = c_12;
float _e1208 = knoll(0.175);
vec3 _e1216 = dog(_e1206, p_12, vec2(0.175, (_e1208 - 0.026)), 0.15, (l_7 * 1.1), r_6);
c_12 = _e1216;
if ((night_4 > 0.4)) {
float _e1224 = _group_0_binding_0_fs.sky.z;
local_28 = (_e1224 < 0.3);
} else {
local_28 = false;
}
bool _e1228 = local_28;
if (_e1228) {
local_29 = (p_12.y < 0.02);
} else {
local_29 = false;
}
bool _e1235 = local_29;
if (_e1235) {
bool loop_init_9 = true;
while(true) {
if (!loop_init_9) {
int _e1318 = i_9;
i_9 = (_e1318 + 1);
}
loop_init_9 = false;
int _e1238 = i_9;
if ((_e1238 < 9)) {
} else {
break;
}
{
int _e1241 = i_9;
float k_18 = float(_e1241);
float _e1249 = _group_0_binding_0_fs.time;
float _e1261 = _group_0_binding_0_fs.time;
vec2 a_17 = vec2(((-0.8 + (0.19 * k_18)) + (0.05 * sin(((_e1249 * 0.5) + (k_18 * 2.0))))), ((-0.3 + (0.12 * sin(((_e1261 * 0.37) + (k_18 * 1.3))))) + (0.05 * sin((k_18 * 5.0)))));
vec3 _e1279 = c_12;
float _e1293 = _group_0_binding_0_fs.time;
float _e1309 = band((0.5 + (k_18 * 0.05)));
c_12 = (_e1279 + ((((vec3(0.8, 1.0, 0.3) * exp((-(length((p_12 - a_17))) * 190.0))) * (0.5 + (0.5 * sin(((_e1293 * 1.7) + (k_18 * 2.3)))))) * (0.25 + (1.6 * _e1309))) * night_4));
}
}
}
vec3 _e1320 = c_12;
return _e1320;
}
vec3 town(vec3 c0_3, vec2 p_13, float n_4, float base, vec3 light_2, vec3 haze) {
float d_7 = 0.0;
bool local_30 = false;
vec3 b_4 = vec3(0.0);
float k_19 = (7.0 - (1.6 * n_4));
float x_9 = ((p_13.x * k_19) + (n_4 * 3.7));
float id_5 = floor(x_9);
vec2 _e21 = hash2_(vec2(id_5, (11.0 + (n_4 * 7.0))));
vec2 e_21 = vec2((fract(x_9) - 0.5), p_13.y);
float w_4 = (0.42 + (0.08 * _e21.y));
float tall = (base + ((0.09 + ((0.26 * _e21.x) * _e21.x)) * (1.0 - (0.12 * n_4))));
d_7 = (max((abs(e_21.x) - w_4), 0.0) / k_19);
if (!((p_13.y > (tall + 0.07)))) {
float _e59 = d_7;
local_30 = (_e59 > 0.02);
} else {
local_30 = true;
}
bool _e63 = local_30;
if (_e63) {
return c0_3;
}
d_7 = max(((abs(e_21.x) - w_4) / k_19), (p_13.y - tall));
if ((_e21.y > 0.55)) {
float _e74 = d_7;
d_7 = min(_e74, max(((abs(e_21.x) - (w_4 * 0.62)) / k_19), ((p_13.y - tall) - 0.022)));
}
if ((_e21.x > 0.72)) {
float _e90 = d_7;
d_7 = min(_e90, max(((abs(e_21.x) / k_19) - 0.0014), ((p_13.y - tall) - 0.062)));
}
vec2 g_8 = vec2(((((e_21.x / w_4) * 0.5) + 0.5) * (5.0 + floor((_e21.x * 4.0)))), ((tall - p_13.y) * (42.0 - (7.0 * n_4))));
vec2 id2_ = (floor(g_8) + vec2((id_5 * 13.0), (n_4 * 50.0)));
vec2 _e130 = hash2_(id2_);
float _e139 = box((fract(g_8) - vec2(0.5)), vec2(0.26, 0.3), 0.02);
float _e141 = ink(_e139, 0.09);
float win = ((_e141 * step(1.0, g_8.y)) * step(p_13.y, tall));
float _e149 = day();
float night_5 = (1.0 - _e149);
b_4 = (((mix(vec3(0.44, 0.4, 0.42), vec3(0.56, 0.44, 0.36), _e21.y) * (0.72 + (0.1 * n_4))) * light_2) * (0.86 + (0.22 * step(e_21.x, 0.0))));
vec3 _e177 = b_4;
b_4 = mix(_e177, haze, (0.55 - (0.18 * n_4)));
float on_1 = (step(0.42, _e130.x) * step(_e130.x, (0.42 + (0.5 * night_5))));
vec3 _e193 = b_4;
vec3 _e194 = b_4;
float _e213 = band(_e130.y);
b_4 = mix(_e193, mix(((_e194 * 0.62) + (haze * 0.12)), (mix(vec3(1.0, 0.74, 0.4), vec3(0.75, 0.86, 1.0), step(0.84, _e130.y)) * (0.35 + (1.1 * _e213))), (on_1 * lisse(0.2, 0.7, night_5))), win);
if ((_e21.x > 0.72)) {
vec3 _e228 = b_4;
float _e248 = _group_0_binding_0_fs.beat;
b_4 = (_e228 + (((vec3(1.0, 0.12, 0.08) * exp((-(length(vec2((e_21.x / k_19), ((p_13.y - tall) - 0.06)))) * 260.0))) * (0.3 + _e248)) * 2.0));
}
vec3 _e255 = b_4;
float _e256 = d_7;
float _e257 = px();
float _e258 = ink(_e256, _e257);
return mix(c0_3, _e255, _e258);
}
vec3 roof(vec2 p_14, float wide_7) {
vec3 c_13 = vec3(0.0);
int i_10 = 0;
bool local_31 = false;
bool local_32 = false;
int i_11 = 0;
float an = 0.0;
int i_12 = 0;
bool local_33 = false;
float pl = 9.0;
int i_13 = 0;
float _e3 = px();
float _e4 = day();
float night_6 = (1.0 - _e4);
vec3 _e7 = noon();
vec3 _e10 = air(0.03, 0.4);
vec3 haze_1 = (_e10 + ((vec3(0.1, 0.07, 0.06) * night_6) * 0.6));
if ((p_14.y > (-0.312 - 0.02))) {
vec3 _e31 = sky(vec2(p_14.x, (p_14.y - -0.235)), wide_7);
c_13 = _e31;
vec3 _e32 = c_13;
c_13 = (_e32 + (((vec3(0.22, 0.13, 0.1) * night_6) * exp((-(max((p_14.y - -0.235), 0.0)) * 6.0))) * 0.5));
bool loop_init_10 = true;
while(true) {
if (!loop_init_10) {
int _e67 = i_10;
i_10 = (_e67 + 1);
}
loop_init_10 = false;
int _e52 = i_10;
if ((_e52 < 3)) {
} else {
break;
}
{
vec3 _e55 = c_13;
int _e56 = i_10;
int _e60 = i_10;
vec3 _e65 = town(_e55, p_14, float(_e56), ((-0.235 - 0.02) - (0.012 * float(_e60))), _e7, haze_1);
c_13 = _e65;
}
}
}
float lamp = lisse(0.35, 0.8, night_6);
vec2 a_18 = vec2(-0.7, 0.055);
vec2 b_10 = vec2(0.665, 0.02);
float x_10 = clamp(((p_14.x - a_18.x) / (b_10.x - a_18.x)), 0.0, 1.0);
float _e99 = wind(0.0);
float y_8 = (mix(a_18.y, b_10.y, x_10) - ((((0.15 * x_10) * (1.0 - x_10)) * 4.0) * (0.62 + (0.03 * _e99))));
vec3 warm_1 = (vec3(1.0, 0.66, 0.34) * lamp);
{
vec2 q_18 = (p_14 - vec2(-0.735, -0.312));
if ((abs(q_18.x) < 0.16)) {
local_31 = (q_18.y < 0.52);
} else {
local_31 = false;
}
bool _e124 = local_31;
if (_e124) {
float _e135 = seg(vec2(abs(q_18.x), q_18.y), vec2(0.085, 0.0), vec2(0.07, 0.2));
float _e142 = seg(q_18, vec2(-0.08, 0.04), vec2(0.072, 0.19));
float _e149 = seg(q_18, vec2(0.08, 0.04), vec2(-0.072, 0.19));
float legs = (min(_e135, min(_e142, _e149)) - 0.0042);
vec3 _e154 = c_13;
float _e160 = ink(legs, _e3);
c_13 = mix(_e154, (vec3(0.24, 0.2, 0.18) * _e7), _e160);
float _e170 = box((q_18 - vec2(0.0, 0.285)), vec2(0.098, 0.09), 0.006);
float round_ = (q_18.x / 0.098);
vec3 wood = ((vec3(0.46, 0.3, 0.19) * (0.7 + (0.45 * sqrt(max((1.0 - (round_ * round_)), 0.0))))) * (0.8 + (0.25 * step(0.1, fract((asin(clamp(round_, -1.0, 1.0)) * 7.0))))));
vec3 _e203 = c_13;
float _e208 = ink(_e170, _e3);
c_13 = mix(_e203, ((wood * _e7) + (warm_1 * 0.1)), _e208);
float ring = (min(abs((q_18.y - 0.235)), abs((q_18.y - 0.335))) - 0.0025);
vec3 _e221 = c_13;
float _e226 = ink(max(ring, _e170), _e3);
c_13 = mix(_e221, (vec3(0.18) * _e7), _e226);
float cone = max((abs(q_18.x) - ((0.462 - q_18.y) * 1.32)), (0.372 - q_18.y));
vec3 _e240 = c_13;
float _e252 = ink(cone, _e3);
c_13 = mix(_e240, ((vec3(0.34, 0.3, 0.3) * (0.8 + (1.8 * q_18.x))) * _e7), _e252);
}
}
{
vec2 q_19 = (p_14 - vec2(0.7, -0.312));
if ((abs(q_19.x) < 0.24)) {
local_32 = (q_19.y < 0.5);
} else {
local_32 = false;
}
bool _e267 = local_32;
if (_e267) {
bool loop_init_11 = true;
while(true) {
if (!loop_init_11) {
int _e466 = i_11;
i_11 = (_e466 + 1);
}
loop_init_11 = false;
int _e270 = i_11;
if ((_e270 < 2)) {
} else {
break;
}
{
int _e273 = i_11;
vec2 o_5 = vec2(((_e273 == 1) ? 0.105 : -0.035), 0.0);
int _e281 = i_11;
float t_5 = ((_e281 == 1) ? 0.215 : 0.3);
vec2 e_22 = (q_19 - o_5);
float _e298 = box((e_22 - vec2(0.0, (t_5 * 0.5))), vec2(0.05, (t_5 * 0.5)), 0.002);
vec2 g_9 = vec2(((e_22.x * 36.0) + (0.5 * (floor((e_22.y * 74.0)) - (2.0 * floor((floor((e_22.y * 74.0)) * 0.5)))))), (e_22.y * 74.0));
float _e332 = hash(floor(g_9));
float _e342 = box((fract(g_9) - vec2(0.5)), vec2(0.46, 0.42), 0.05);
float _e344 = ink(_e342, 0.08);
vec3 br = (mix(vec3(0.52, 0.27, 0.2), vec3(0.62, 0.36, 0.27), _e332) * (0.7 + (0.3 * _e344)));
vec3 _e350 = c_13;
float _e355 = ink(_e298, _e3);
c_13 = mix(_e350, (br * (_e7 + (warm_1 * 0.35))), _e355);
vec3 _e357 = c_13;
float _e370 = box((e_22 - vec2(0.0, t_5)), vec2(0.058, 0.011), 0.003);
float _e371 = ink(_e370, _e3);
c_13 = mix(_e357, (vec3(0.42, 0.38, 0.36) * _e7), _e371);
vec2 sm = (e_22 - vec2(0.0, t_5));
if ((sm.y > 0.0)) {
float w_5 = (0.016 + (sm.y * 0.16));
float _e389 = wind(1.0);
float _e401 = _group_0_binding_0_fs.time;
int _e405 = i_11;
float _e410 = fbm(vec2(((sm.y * 9.0) - (_e401 * 0.9)), (float(_e405) * 5.0)));
float z_3 = ((sm.x - ((0.1 * sm.y) * (1.0 + (0.3 * _e389)))) - (0.03 * (_e410 - 0.5)));
float _e434 = _group_0_binding_0_fs.time;
float _e439 = noise(vec2((z_3 * 34.0), ((sm.y * 22.0) - (_e434 * 1.6))));
float v_3 = ((exp(((-(z_3) * z_3) / (w_5 * w_5))) * exp((-(sm.y) * 7.0))) * _e439);
vec3 _e441 = c_13;
vec3 _e444 = ambient();
vec3 _e445 = sunlight();
float _e455 = _group_0_binding_0_fs.bass;
c_13 = mix(_e441, ((vec3(0.75) * (_e444 + (0.3 * _e445))) + (warm_1 * 0.05)), clamp((v_3 * (0.35 + (0.9 * _e455))), 0.0, 0.7));
}
}
}
vec2 e_23 = (q_19 - vec2(-0.15, 0.0));
float ant = min(min((abs(e_23.x) - 0.0019), 9.0), 9.0);
an = max(ant, (e_23.y - 0.4));
bool loop_init_12 = true;
while(true) {
if (!loop_init_12) {
int _e512 = i_12;
i_12 = (_e512 + 1);
}
loop_init_12 = false;
int _e487 = i_12;
if ((_e487 < 4)) {
} else {
break;
}
{
float _e490 = an;
int _e491 = i_12;
int _e500 = i_12;
float _e509 = box((e_23 - vec2(0.0, (0.385 - (0.03 * float(_e491))))), vec2((0.022 + (0.011 * float(_e500))), 0.0014), 0.001);
an = min(_e490, _e509);
}
}
vec3 _e514 = c_13;
float _e520 = an;
float _e521 = ink(_e520, _e3);
c_13 = mix(_e514, (vec3(0.26, 0.26, 0.3) * _e7), _e521);
}
}
if ((p_14.x > a_18.x)) {
local_33 = (p_14.x < b_10.x);
} else {
local_33 = false;
}
bool _e532 = local_33;
if (_e532) {
vec3 _e533 = c_13;
float _e541 = ink((abs((p_14.y - y_8)) - 0.001), _e3);
c_13 = mix(_e533, vec3(0.05), _e541);
float i_20 = floor((x_10 * 22.0));
float xb = ((i_20 + 0.5) / 22.0);
float _e563 = wind(0.0);
vec2 bulb = vec2(mix(a_18.x, b_10.x, xb), ((mix(a_18.y, b_10.y, xb) - ((((0.15 * xb) * (1.0 - xb)) * 4.0) * (0.62 + (0.03 * _e563)))) - 0.0125));
float e_24 = length(((p_14 - bulb) * vec2(1.15, 0.9)));
float _e580 = band((i_20 / 22.0));
vec3 _e586 = tint((i_20 / 22.0));
vec3 col_3 = mix(vec3(1.0, 0.78, 0.45), _e586, 0.35);
vec3 _e589 = c_13;
float _e604 = ink((e_24 - 0.0075), _e3);
c_13 = mix(_e589, (col_3 * ((0.35 * _e7) + vec3(((0.3 + (1.9 * _e580)) * (0.25 + lamp))))), _e604);
}
{
float e_25 = length(vec2(max((abs((p_14.x - ((a_18.x + b_10.x) * 0.5))) - ((b_10.x - a_18.x) * 0.5)), 0.0), ((p_14.y - y_8) + 0.012)));
vec3 _e628 = c_13;
vec3 _e633 = tint(x_10);
float _e650 = band(x_10);
c_13 = (_e628 + (((mix(vec3(1.0, 0.78, 0.45), _e633, 0.35) * ((exp((-(e_25) * 30.0)) * 0.55) + (exp((-(e_25) * 9.0)) * 0.12))) * (0.12 + (0.8 * _e650))) * lamp));
}
if ((p_14.y < (-0.312 + 0.02))) {
float deep_1 = (-0.312 - p_14.y);
if ((deep_1 > 0.0)) {
vec2 q_20 = vec2((p_14.x / (0.55 + (deep_1 * 2.2))), (1.0 / (0.1 + deep_1)));
float _e681 = noise((q_20 * vec2(150.0, 26.0)));
float _e688 = noise((q_20 * vec2(60.0, 9.0)));
float g_10 = ((_e681 * 0.5) + (_e688 * 0.5));
float _e703 = _group_0_binding_0_fs.beat;
c_13 = (((vec3(0.42, 0.38, 0.36) * (0.62 + (0.55 * g_10))) * (_e7 + ((warm_1 * (0.2 + (0.35 * _e703))) * exp((-(deep_1) * 4.0))))) * (1.0 - (0.35 * lisse(0.02, 0.0, deep_1))));
float _e727 = _group_0_binding_0_fs.land.w;
float shine = (_e727 * 0.5);
vec3 _e730 = c_13;
float _e737 = noise((q_20 * vec2(5.0, 1.2)));
c_13 = mix(_e730, (haze_1 * 0.8), (shine * lisse(0.45, 0.6, _e737)));
}
float _e753 = box((p_14 - vec2(0.0, (-0.312 + 0.004))), vec2((wide_7 + 0.1), 0.012), 0.002);
vec3 _e754 = c_13;
float _e763 = noise((p_14 * vec2(60.0, 200.0)));
float _e773 = ink(_e753, _e3);
c_13 = mix(_e754, ((vec3(0.55, 0.5, 0.47) * (0.8 + (0.25 * _e763))) * (_e7 + (warm_1 * 0.3))), _e773);
}
{
vec2 q_21 = (p_14 - vec2(0.36, (-0.312 - 0.06)));
float _e788 = box((q_21 - vec2(0.0, 0.03)), vec2(0.062, 0.036), 0.003);
float slat = (0.72 + (0.28 * step(0.12, fract((q_21.y * 42.0)))));
vec3 _e799 = c_13;
float _e809 = ink(_e788, _e3);
c_13 = mix(_e799, ((vec3(0.5, 0.33, 0.19) * slat) * (_e7 + (warm_1 * 0.4))), _e809);
float _e819 = box((q_21 - vec2(-0.004, 0.092)), vec2(0.044, 0.026), 0.006);
vec3 _e820 = c_13;
float _e829 = ink(_e819, _e3);
c_13 = mix(_e820, (vec3(0.72, 0.24, 0.18) * (_e7 + (warm_1 * 0.4))), _e829);
float _e844 = _group_0_binding_0_fs.bass;
float sp = (length(vec2((abs((q_21.x + 0.004)) - 0.024), (q_21.y - 0.09))) - (0.0145 * (1.0 + (0.1 * _e844))));
vec3 _e852 = c_13;
float _e862 = ink(sp, _e3);
c_13 = mix(_e852, (vec3(0.1) + vec3((0.1 * sin((sp * 1800.0))))), _e862);
vec3 _e864 = c_13;
vec3 _e866 = tint(0.7);
float _e869 = _group_0_binding_0_fs.energy;
float _e881 = _group_0_binding_0_fs.energy;
float _e889 = box((q_21 - vec2(-0.004, 0.111)), vec2(((0.03 * _e881) + 0.002), 0.002), 0.001);
float _e890 = ink(_e889, _e3);
c_13 = mix(_e864, (_e866 * (0.4 + (1.4 * _e869))), _e890);
float _e895 = _group_0_binding_0_fs.shape.w;
float wv = fract((_e895 * 1.8));
vec3 _e899 = c_13;
vec3 _e901 = tint(0.5);
float _e932 = _group_0_binding_0_fs.look.y;
c_13 = (_e899 + (((((_e901 * exp((-(abs(((length((q_21 - vec2(0.0, 0.1))) - 0.05) - (wv * 0.1)))) * 260.0))) * (1.0 - wv)) * 0.25) * step(0.0, (q_21.y - 0.07))) * _e932));
}
{
vec2 q_22 = (p_14 - vec2(-0.52, (-0.312 - 0.055)));
float pot = max(((abs(q_22.x) - 0.03) - (0.1 * q_22.y)), max(-(q_22.y), (q_22.y - 0.055)));
vec3 _e955 = c_13;
float _e970 = ink(pot, _e3);
c_13 = mix(_e955, ((vec3(0.66, 0.34, 0.22) * (0.75 + (6.0 * q_22.x))) * (_e7 + (warm_1 * 0.3))), _e970);
bool loop_init_13 = true;
while(true) {
if (!loop_init_13) {
int _e1005 = i_13;
i_13 = (_e1005 + 1);
}
loop_init_13 = false;
int _e976 = i_13;
if ((_e976 < 7)) {
} else {
break;
}
{
int _e979 = i_13;
float k_20 = (float(_e979) - 3.0);
float _e985 = wind(k_20);
vec2 tip = vec2(((k_20 * 0.026) + (0.004 * _e985)), (0.15 - ((0.008 * k_20) * k_20)));
float _e995 = pl;
float _e1002 = limb(q_22, vec2((k_20 * 0.004), 0.05), tip, 0.006, 0.0015);
pl = min(_e995, _e1002);
}
}
vec3 _e1007 = c_13;
float _e1016 = pl;
float _e1017 = ink(_e1016, _e3);
c_13 = mix(_e1007, (vec3(0.2, 0.42, 0.18) * (_e7 + (warm_1 * 0.3))), _e1017);
}
vec3 l_8 = (_e7 + (warm_1 * 0.55));
vec3 _e1022 = edge_light();
vec3 r_7 = (_e1022 + (warm_1 * 0.6));
vec3 _e1026 = c_13;
vec3 _e1035 = person(_e1026, p_14, vec2(-0.3, (-0.312 - 0.045)), 0.27, 0, 1.0, false, l_8, r_7);
c_13 = _e1035;
vec3 _e1036 = c_13;
vec3 _e1045 = person(_e1036, p_14, vec2(-0.075, (-0.312 - 0.055)), 0.25, 1, -1.0, false, l_8, r_7);
c_13 = _e1045;
vec3 _e1046 = c_13;
vec3 _e1055 = person(_e1046, p_14, vec2(0.15, (-0.312 - 0.045)), 0.262, 2, 1.0, false, l_8, r_7);
c_13 = _e1055;
vec3 _e1056 = c_13;
return _e1056;
}
vec3 pier(vec2 p_15, float wide_8) {
vec3 c_14 = vec3(0.0);
vec2 d_8 = vec2(0.0);
float wet = 0.0;
float y_1 = 0.0;
int i_14 = 0;
bool local_34 = false;
bool local_35 = false;
vec3 o = vec3(0.0);
int i_15 = 0;
bool local_36 = false;
bool local_37 = false;
float k_4 = 9.0;
float head = 9.0;
int i_16 = 0;
float _e3 = px();
float _e4 = day();
float night_7 = (1.0 - _e4);
vec3 _e7 = noon();
vec3 _e10 = air(0.02, 0.4);
float deep_2 = (-0.11 - p_15.y);
d_8 = vec2(p_15.x, (p_15.y - -0.11));
if ((deep_2 > 0.0)) {
float z_4 = (0.05 / (deep_2 + 0.02));
float _e33 = _group_0_binding_0_fs.time;
float _e41 = _group_0_binding_0_fs.time;
float _e46 = noise(vec2((((p_15.x * 14.0) * z_4) + (_e33 * 0.25)), ((z_4 * 34.0) - (_e41 * 0.9))));
float _e57 = _group_0_binding_0_fs.time;
float _e65 = _group_0_binding_0_fs.time;
float _e70 = noise(vec2((((p_15.x * 40.0) * z_4) - (_e57 * 0.5)), ((z_4 * 90.0) + (_e65 * 1.4))));
float rip = (((_e46 - 0.5) * 0.6) + ((_e70 - 0.5) * 0.4));
wet = rip;
float _e90 = _group_0_binding_0_fs.bass;
d_8 = vec2((p_15.x + (rip * 0.05)), (((deep_2 * 1.25) + (abs(rip) * 0.06)) + ((rip * 0.03) * (1.0 + (2.0 * _e90)))));
}
float _e101 = _group_0_binding_0_fs.subject.w;
float jump = floor((_e101 / 4.0));
vec2 _e107 = hash2_(vec2(jump, 63.0));
float _e111 = _group_0_binding_0_fs.subject.w;
float _e120 = _group_0_binding_0_fs.go.z;
float _e128 = _group_0_binding_0_fs.shape.w;
float age_2 = ((((_e111 - (jump * 4.0)) * 60.0) / clamp(_e120, 60.0, 180.0)) + _e128);
vec2 spot = vec2(((((_e107.x - 0.5) * 1.3) * wide_8) + ((_e107.x > 0.5) ? 0.25 : -0.25)), ((-0.11 - 0.055) - (0.11 * _e107.y)));
float ring_1 = length(((p_15 - spot) * vec2(1.0, 3.4)));
if ((deep_2 > 0.0)) {
float k_21 = ((sin(((ring_1 - (age_2 * 0.1)) * 190.0)) * exp((-(abs((ring_1 - (age_2 * 0.085)))) * 34.0))) * exp((-(age_2) * 1.1)));
float _e179 = d_8.y;
d_8.y = (_e179 + (k_21 * 0.05));
float _e183 = wet;
wet = (_e183 + k_21);
}
vec2 _e185 = d_8;
vec3 _e190 = sky(max(_e185, vec2(-9.0, 0.0)), wide_8);
c_14 = _e190;
y_1 = -0.11;
bool loop_init_14 = true;
while(true) {
if (!loop_init_14) {
int _e263 = i_14;
i_14 = (_e263 + 1);
}
loop_init_14 = false;
int _e194 = i_14;
if ((_e194 < 2)) {
} else {
break;
}
{
int _e197 = i_14;
float n_12 = float(_e197);
float _e200 = d_8.y;
if ((_e200 > ((0.2 - (0.09 * n_12)) + _e3))) {
continue;
}
float _e212 = wet;
float _e222 = ridge((p_15.x + ((deep_2 > 0.0) ? (_e212 * 0.05) : 0.0)), (n_12 + 4.0));
float m_4 = (0.012 + ((0.115 - (0.055 * n_12)) * pow((_e222 * 1.35), 1.6)));
vec2 _e239 = d_8;
float _e244 = noise((_e239 * vec2(40.0, 70.0)));
vec3 g_11 = (mix(vec3(0.26, 0.32, 0.4), vec3(0.16, 0.27, 0.2), n_12) * (0.85 + (0.3 * _e244)));
vec3 _e250 = c_14;
float _e258 = d_8.y;
float _e260 = ink((_e258 - m_4), _e3);
c_14 = mix(_e250, mix((g_11 * _e7), _e10, (0.58 - (0.25 * n_12))), _e260);
}
}
if ((deep_2 > 0.0)) {
float k_22 = lisse(0.0, 0.4, deep_2);
vec3 _e270 = c_14;
vec3 _e280 = ambient();
vec3 _e281 = sunlight();
c_14 = mix((_e270 * vec3(0.8, 0.88, 0.95)), (vec3(0.02, 0.1, 0.13) * (_e280 + (0.4 * _e281))), (0.22 + (0.36 * k_22)));
vec2 _e291 = moon_at(wide_8);
vec2 _e293 = sun_at(wide_8);
float _e295 = day();
float sx = ((_e295 > 0.5) ? _e293.x : _e291.x);
float _e309 = wet;
float trail = (exp((-(abs((p_15.x - sx))) * (9.0 - (8.0 * deep_2)))) * lisse(0.1, 0.35, (_e309 + 0.12)));
vec3 _e316 = c_14;
vec3 _e317 = sunlight();
float _e328 = _group_0_binding_0_fs.sky.y;
float _e339 = _group_0_binding_0_fs.level1_.z;
c_14 = (_e316 + ((((_e317 * 0.8) + (((vec3(0.5, 0.58, 0.75) * night_7) * (1.0 - _e328)) * 0.6)) * trail) * (0.7 + (0.8 * _e339))));
vec3 _e346 = c_14;
c_14 = (_e346 + ((_e10 * 0.25) * lisse(0.012, 0.0, deep_2)));
float _e357 = _group_0_binding_0_fs.sky.z;
if ((_e357 > 0.02)) {
vec2 q_23 = vec2((p_15.x * 26.0), (5.0 / (deep_2 + 0.1)));
vec2 id_6 = floor(q_23);
float _e371 = _group_0_binding_0_fs.time;
float _e374 = hash(id_6);
vec2 _e381 = hash2_((id_6 + vec2(floor(((_e371 * 2.2) + (_e374 * 5.0))))));
float _e384 = _group_0_binding_0_fs.time;
float _e387 = hash(id_6);
float t_6 = fract(((_e384 * 2.2) + (_e387 * 5.0)));
float r_8 = length(((fract(q_23) - vec2(0.5)) * vec2(1.0, 0.8)));
vec3 _e401 = c_14;
float _e419 = _group_0_binding_0_fs.sky.z;
c_14 = (_e401 + ((((_e10 * 0.6) * lisse(0.05, 0.0, abs((r_8 - (t_6 * 0.42))))) * (1.0 - t_6)) * step(_e381.x, (_e419 * 0.8))));
}
}
float hop = (age_2 / 0.75);
if ((hop < 1.0)) {
local_34 = (_e107.y > 0.25);
} else {
local_34 = false;
}
bool _e435 = local_34;
if (_e435) {
vec2 e_26 = ((p_15 - spot) - vec2(((hop - 0.5) * 0.09), ((((0.115 * hop) * (1.0 - hop)) * 2.6) - 0.005)));
mat2x2 _e457 = rot((-((0.5 - hop)) * 2.2));
vec2 q_24 = ((_e457 * e_26) / vec2(0.024));
float body_1 = (length((q_24 * vec2(0.62, 1.7))) - 0.62);
float tail_1 = max((abs(q_24.y) - ((-(q_24.x) - 0.72) * 0.9)), max((q_24.x + 0.72), (-1.35 - q_24.x)));
vec3 _e486 = c_14;
float _e504 = ink(min(body_1, tail_1), (_e3 / 0.024));
c_14 = mix(_e486, ((vec3(0.55, 0.66, 0.74) * (_e7 + vec3(0.15))) * (1.0 + (0.6 * q_24.y))), (_e504 * step((spot.y - 0.006), p_15.y)));
}
{
float _e514 = _group_0_binding_0_fs.time;
float _e522 = _group_0_binding_0_fs.bass;
float sway_1 = ((0.05 * sin((_e514 * 0.9))) * (0.5 + _e522));
mat2x2 _e526 = rot(sway_1);
float _e529 = _group_0_binding_0_fs.time;
vec2 q_25 = (_e526 * (p_15 - vec2(-0.56, (-0.205 + (0.004 * sin((_e529 * 1.1)))))));
if ((abs(q_25.x) < 0.17)) {
local_35 = (abs(q_25.y) < 0.09);
} else {
local_35 = false;
}
bool _e552 = local_35;
if (_e552) {
float y0_ = (0.02 + ((1.1 * q_25.x) * q_25.x));
float hull = max((q_25.y - y0_), max(((-0.028 - q_25.y) + ((1.9 * q_25.x) * q_25.x)), (abs(q_25.x) - 0.142)));
vec3 _e577 = c_14;
float _e600 = ink(hull, _e3);
c_14 = mix(_e577, (((vec3(0.62, 0.24, 0.17) * (0.85 + (5.0 * q_25.y))) * (0.8 + (0.2 * step(0.12, fract((q_25.y * 60.0)))))) * _e7), _e600);
vec3 _e602 = c_14;
float _e618 = ink(max((abs((q_25.y - y0_)) - 0.0038), (abs(q_25.x) - 0.142)), _e3);
c_14 = mix(_e602, (vec3(0.9, 0.84, 0.72) * _e7), _e618);
float _e626 = seg(q_25, vec2(-0.05, 0.034), vec2(0.165, 0.062));
float oar = (_e626 - 0.0024);
vec3 _e629 = c_14;
float _e635 = ink(oar, _e3);
c_14 = mix(_e629, (vec3(0.6, 0.42, 0.25) * _e7), _e635);
}
}
float lamp_1 = lisse(0.35, 0.8, night_7);
float _e647 = _group_0_binding_0_fs.bass;
vec3 warm_2 = ((vec3(1.0, 0.62, 0.3) * lamp_1) * (0.65 + (0.55 * _e647)));
vec3 l_9 = (_e7 + (warm_2 * 0.55));
vec3 _e657 = edge_light();
vec3 r_9 = (_e657 + (warm_2 * 0.55));
vec3 _e661 = c_14;
vec3 _e670 = person(_e661, p_15, vec2(-0.11, (-0.262 - 0.012)), 0.265, 0, 1.0, true, l_9, r_9);
c_14 = _e670;
vec3 _e671 = c_14;
vec3 _e680 = person(_e671, p_15, vec2(0.035, (-0.262 - 0.012)), 0.25, 1, 1.0, true, l_9, r_9);
c_14 = _e680;
vec3 _e681 = c_14;
vec3 _e690 = person(_e681, p_15, vec2(0.15, (-0.262 - 0.012)), 0.205, 2, -1.0, true, l_9, r_9);
c_14 = _e690;
float t_7 = clamp(((-0.262 - p_15.y) / (-0.262 + 0.5)), 0.0, 1.2);
float half_2 = mix(0.225, 0.42, t_7);
float deck = max((abs(p_15.x) - half_2), (p_15.y - -0.262));
if ((deck < 0.02)) {
float z_5 = (1.0 / (0.34 + (0.85 * t_7)));
float g_12 = (z_5 * 17.0);
float id_7 = floor(g_12);
float e_27 = abs((fract(g_12) - 0.5));
float _e733 = noise(vec2((((p_15.x / half_2) * 5.0) + (id_7 * 7.0)), (g_12 * 6.0)));
float _e744 = hash(vec2(id_7, 3.0));
vec3 w_6 = ((mix(vec3(0.42, 0.31, 0.22), vec3(0.56, 0.44, 0.32), _e744) * (0.68 + (0.5 * _e733))) * lisse(0.5, 0.42, e_27));
float nail = (length(vec2((((abs(p_15.x) / half_2) - 0.9) * half_2), ((fract(g_12) - 0.5) * 0.03))) - 0.0022);
o = (w_6 * (_e7 + ((warm_2 * exp((-(length(((p_15 - vec2(0.25, -0.262)) * vec2(1.0, 1.5)))) * 4.0))) * 2.2)));
vec3 _e788 = o;
float _e791 = ink(nail, _e3);
o = mix(_e788, vec3(0.1), _e791);
vec3 _e793 = o;
float _e799 = _group_0_binding_0_fs.land.w;
o = mix(_e793, (_e10 * 0.7), ((_e799 * 0.35) * lisse(0.4, 0.7, _e733)));
vec3 _e807 = c_14;
vec3 _e808 = o;
float _e809 = ink(deck, _e3);
c_14 = mix(_e807, _e808, _e809);
vec3 _e811 = c_14;
float _e826 = ink(max((abs((abs(p_15.x) - half_2)) - 0.004), (p_15.y - -0.262)), _e3);
c_14 = mix(_e811, (vec3(0.26, 0.18, 0.13) * _e7), _e826);
}
bool loop_init_15 = true;
while(true) {
if (!loop_init_15) {
int _e976 = i_15;
i_15 = (_e976 + 1);
}
loop_init_15 = false;
int _e830 = i_15;
if ((_e830 < 4)) {
} else {
break;
}
{
int _e833 = i_15;
float side_4 = (((_e833 % 2) == 0) ? 1.0 : -1.0);
int _e841 = i_15;
float k_23 = ((_e841 > 1) ? 0.62 : 0.0);
float x_11 = (side_4 * mix(0.232, 0.425, k_23));
float y0_1 = mix(-0.262, -0.5, k_23);
float s_5 = mix(1.0, 1.75, k_23);
vec2 q_26 = ((p_15 - vec2(x_11, y0_1)) / vec2(s_5));
if (!((abs(q_26.x) > 0.05))) {
local_36 = (q_26.y > 0.2);
} else {
local_36 = true;
}
bool _e871 = local_36;
if (_e871) {
continue;
}
float _e880 = box((q_26 - vec2(0.0, 0.0)), vec2(0.0115, 0.062), 0.003);
vec3 _e881 = c_14;
float _e896 = noise((q_26 * vec2(300.0, 40.0)));
float _e907 = ink(_e880, (_e3 / s_5));
c_14 = mix(_e881, (((vec3(0.36, 0.26, 0.19) * (0.75 + (20.0 * q_26.x))) * (0.8 + (0.3 * _e896))) * (_e7 + (warm_2 * 0.4))), _e907);
vec3 _e909 = c_14;
float _e927 = ink(max((abs((q_26.y - 0.04)) - 0.006), (abs(q_26.x) - 0.0128)), (_e3 / s_5));
c_14 = mix(_e909, (vec3(0.86, 0.82, 0.74) * _e7), _e927);
int _e929 = i_15;
if ((_e929 == 0)) {
vec2 e_28 = (q_26 - vec2(0.0, 0.092));
vec3 _e936 = c_14;
float _e943 = box(e_28, vec2(0.0135, 0.021), 0.003);
float _e955 = ink(min(_e943, (abs((length((e_28 - vec2(0.0, 0.026))) - 0.008)) - 0.0012)), _e3);
c_14 = mix(_e936, vec3(0.12), _e955);
vec3 _e957 = c_14;
float _e972 = box(e_28, vec2(0.0095, 0.015), 0.002);
float _e973 = ink(_e972, _e3);
c_14 = mix(_e957, mix((vec3(0.45, 0.42, 0.35) * _e7), vec3(1.9, 1.2, 0.55), lamp_1), _e973);
}
}
}
vec3 _e978 = c_14;
c_14 = (_e978 + ((warm_2 * exp((-(length((p_15 - vec2(0.232, (-0.262 + 0.092))))) * 11.0))) * 0.42));
float side_5 = (abs(p_15.x) - wide_8);
if ((side_5 > -0.3)) {
local_37 = (p_15.y < 0.02);
} else {
local_37 = false;
}
bool _e1004 = local_37;
if (_e1004) {
float sg = ((p_15.x > 0.0) ? 40.0 : 0.0);
bool loop_init_16 = true;
while(true) {
if (!loop_init_16) {
int _e1093 = i_16;
i_16 = (_e1093 + 1);
}
loop_init_16 = false;
int _e1017 = i_16;
if ((_e1017 < 7)) {
} else {
break;
}
{
int _e1020 = i_16;
float n_13 = (float(_e1020) + sg);
vec2 _e1025 = hash2_(vec2(n_13, 91.0));
vec2 a_19 = vec2((-0.255 + (0.24 * _e1025.x)), -0.52);
float _e1042 = wind((n_13 * 0.3));
vec2 b_11 = vec2(((a_19.x + (0.02 * (_e1025.y - 0.5))) + (0.013 * _e1042)), (-0.3 + (0.26 * _e1025.y)));
vec2 e_29 = vec2(side_5, p_15.y);
float _e1054 = k_4;
float _e1057 = limb(e_29, a_19, b_11, 0.0036, 0.0016);
k_4 = min(_e1054, _e1057);
int _e1059 = i_16;
if (((_e1059 % 2) == 0)) {
float _e1064 = head;
float _e1075 = limb(e_29, (b_11 - vec2(0.0, 0.012)), (b_11 + vec2(0.001, 0.026)), 0.0068, 0.006);
head = min(_e1064, _e1075);
} else {
float _e1077 = k_4;
float _e1090 = limb(e_29, mix(a_19, b_11, 0.25), (b_11 + vec2((0.06 * (_e1025.x - 0.4)), -0.03)), 0.0046, 0.0008);
k_4 = min(_e1077, _e1090);
}
}
}
vec3 _e1095 = c_14;
float _e1104 = k_4;
float _e1105 = ink(_e1104, _e3);
c_14 = mix(_e1095, (vec3(0.16, 0.24, 0.1) * (_e7 + (warm_2 * 0.1))), _e1105);
vec3 _e1107 = c_14;
float _e1113 = head;
float _e1114 = ink(_e1113, _e3);
c_14 = mix(_e1107, (vec3(0.36, 0.21, 0.11) * _e7), _e1114);
}
vec3 _e1116 = c_14;
return _e1116;
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec2 p = vec2(0.0);
vec3 c = vec3(0.0);
vec2 _e2 = centre(in_.uv);
p = _e2;
float _e6 = p.y;
p.y = -(_e6);
float _e8 = ratio();
float wide_9 = max((_e8 * 0.5), 0.5);
int _e14 = variant();
switch(_e14) {
case 1: {
vec2 _e15 = p;
vec3 _e16 = roof(_e15, wide_9);
c = _e16;
break;
}
case 2: {
vec2 _e17 = p;
vec3 _e18 = pier(_e17, wide_9);
c = _e18;
break;
}
default: {
vec2 _e19 = p;
vec3 _e20 = hill(_e19, wide_9);
c = _e20;
break;
}
}
vec3 _e21 = c;
float _e23 = p.x;
float _e25 = p.y;
vec3 _e27 = rained(_e21, vec2(_e23, _e25));
c = _e27;
vec3 _e28 = c;
float _e31 = _group_0_binding_0_fs.beat;
float _e37 = _group_0_binding_0_fs.look.y;
c = (_e28 * (1.0 + ((0.025 * _e31) * _e37)));
vec3 _e42 = c;
float _e43 = day();
vec3 _e48 = film((_e42 * mix(1.75, 1.68, _e43)));
float _e51 = vignette(in_.uv, 0.28);
vec4 _e54 = dither((_e48 * _e51), in_.uv);
_fs2p_location0 = _e54;
return;
}
