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
struct Sheet {
vec2 at;
vec2 half_;
float lean;
float id;
float z;
float laid;
float fall;
float lift;
float corner;
};
struct Look {
float d;
vec2 q;
int kind;
float s;
};
struct Inks {
vec3 paper;
vec3 a;
vec3 b;
vec3 dark;
};
const float TAU = 6.2831855;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
uvec2 GLYPHS[64] = uvec2[64](uvec2(4294967295u, 4294967295u), uvec2(3847295804u, 4294967174u), uvec2(1968246976u, 3453728615u), uvec2(3650302229u, 4294967229u), uvec2(3041988800u, 4294954459u), uvec2(1995227138u, 4294967295u), uvec2(4285972482u, 4294967295u), uvec2(3650302229u, 4286090173u), uvec2(4287029952u, 4294967295u), uvec2(4294967249u, 4294967295u), uvec2(4288535474u, 4294967295u), uvec2(4293288640u, 4294967295u), uvec2(4294962368u, 4294967295u), uvec2(3794235404u, 4294967295u), uvec2(4281262092u, 4294967295u), uvec2(3185152817u, 4294907227u), uvec2(1968246796u, 4294967143u), uvec2(3185152817u, 4293530971u), uvec2(1968246796u, 4294960999u), uvec2(3685953813u, 4294967197u), uvec2(4294955296u, 4294967295u), uvec2(733862288u, 4294967295u), uvec2(4294913488u, 4294967295u), uvec2(786922688u, 4294967295u), uvec2(4294951648u, 4294967295u), uvec2(4292309616u, 4294967295u), uvec2(4293706272u, 4294967295u), uvec2(3185152817u, 4294907227u), uvec2(4293710099u, 4294967295u), uvec2(3972354323u, 4294967295u), uvec2(3077918995u, 4294942171u), uvec2(4293035617u, 4294967295u), uvec2(3077988354u, 4294954459u), uvec2(3650302229u, 4284971965u), uvec2(4294955552u, 4294967295u), uvec2(358052657u, 2076039575u), uvec2(358333913u, 4287066929u), uvec2(4294967174u, 4294967295u), uvec2(4294967105u, 4294967295u), uvec2(4294967261u, 4294967295u), uvec2(2505118526u, 4294950361u), uvec2(4294958449u, 4294967295u), uvec2(2809483539u, 4294967261u), uvec2(4294967234u, 4294967295u), uvec2(4294945348u, 4294967295u), uvec2(4292449073u, 4294967295u), uvec2(4292588881u, 4294967295u), uvec2(4294943878u, 4294967295u), uvec2(4294967242u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u));
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f_6 = (clamp(x, 0.0, 1.0) * 63.0);
uint i_13 = uint(f_6);
uint j = min((i_13 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_13 / 4u)][(i_13 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f_6));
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
vec2 i_14 = floor(p_2);
vec2 f_7 = fract(p_2);
vec2 s_6 = ((f_7 * f_7) * (vec2(3.0) - (2.0 * f_7)));
float _e10 = hash(i_14);
float _e15 = hash((i_14 + vec2(1.0, 0.0)));
float _e22 = hash((i_14 + vec2(0.0, 1.0)));
float _e27 = hash((i_14 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_6.x), mix(_e22, _e27, s_6.x), s_6.y);
}
float fbm(vec2 q) {
vec2 p_3 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i = 0;
p_3 = q;
float _e9 = _group_0_binding_0_fs.shape.z;
int n_3 = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i;
i = (_e36 + 1);
}
loop_init = false;
int _e17 = i;
if ((_e17 < n_3)) {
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
vec2 centre(vec2 uv_2) {
float _e4 = ratio();
return ((uv_2 - vec2(0.5)) * vec2(_e4, 1.0));
}
float px() {
float _e3 = _group_0_binding_0_fs.size.y;
return (1.0 / _e3);
}
float box(vec2 p_4, vec2 half_, float r) {
vec2 q_6 = ((abs(p_4) - half_) + vec2(r));
return ((length(max(q_6, vec2(0.0))) + min(max(q_6.x, q_6.y), 0.0)) - r);
}
float covered(float d) {
float _e4 = _group_0_binding_0_fs.size.y;
return clamp((0.5 - (d * _e4)), 0.0, 1.0);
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
float zigzag(float x_1, float s_1) {
float i_15 = floor(x_1);
float _e4 = hash(vec2(i_15, s_1));
float _e8 = hash(vec2((i_15 + 1.0), s_1));
return (mix(_e4, _e8, (x_1 - i_15)) - 0.5);
}
float luma(vec3 c_3) {
return dot(c_3, vec3(0.3, 0.59, 0.11));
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
vec3 c_4 = vec3(0.0);
float _e0 = day();
c_4 = mix(vec3(0.092, 0.118, 0.215), vec3(0.42, 0.5, 0.6), _e0);
vec3 _e11 = c_4;
float _e16 = dusk();
c_4 = mix(_e11, vec3(0.4, 0.27, 0.3), (0.45 * _e16));
vec3 _e20 = c_4;
float _e24 = _group_0_binding_0_fs.sky.y;
float _e35 = flash();
return ((_e20 * (1.0 - ((0.3 * _e24) * _e0))) + ((vec3(0.5, 0.56, 0.78) * _e35) * 0.9));
}
vec3 air(float y, float side) {
vec3 c_5 = vec3(0.0);
float k_2 = pow(clamp((1.0 - y), 0.0, 1.0), 2.2);
float _e9 = day();
float _e10 = dusk();
c_5 = mix(mix(vec3(0.013, 0.024, 0.075), vec3(0.07, 0.092, 0.2), k_2), mix(vec3(0.12, 0.35, 0.78), vec3(0.6, 0.81, 0.96), k_2), _e9);
float _e34 = _group_0_binding_0_fs.sky.x;
float morning = step(_e34, 0.5);
vec3 low = mix(vec3(0.98, 0.45, 0.2), vec3(1.0, 0.62, 0.42), morning);
vec3 mid = mix(vec3(0.55, 0.24, 0.42), vec3(0.66, 0.48, 0.62), morning);
vec3 _e55 = c_5;
vec3 _e56 = c_5;
c_5 = mix(_e55, mix(mix(_e56, mid, 0.55), low, ((k_2 * k_2) * (0.45 + (0.55 * side)))), (_e10 * lisse(1.25, 0.1, y)));
vec3 _e71 = c_5;
float g_2 = dot(_e71, vec3(0.3, 0.59, 0.11));
vec3 _e77 = c_5;
float _e90 = _group_0_binding_0_fs.sky.y;
return mix(_e77, (vec3(0.9, 0.97, 1.06) * ((g_2 * 0.62) + 0.012)), (_e90 * 0.92));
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
float bolt(vec2 d_1, float wide_2) {
bool local_1 = false;
float e = 0.0;
float _e2 = bolt_age();
if (!((_e2 > 0.55))) {
local_1 = (d_1.y < 0.0);
} else {
local_1 = true;
}
bool _e12 = local_1;
if (_e12) {
return 0.0;
}
float _e17 = _group_0_binding_0_fs.sky.w;
float n_4 = floor(_e17);
vec2 _e21 = hash2_(vec2(n_4, 3.0));
float x_2 = (((_e21.x - 0.5) * 1.7) * wide_2);
float _e31 = zigzag((d_1.y * 6.0), n_4);
float _e40 = zigzag((d_1.y * 23.0), (n_4 + 1.0));
float a_7 = ((x_2 + (0.16 * _e31)) + (0.05 * _e40));
e = abs((d_1.x - a_7));
float y_3 = (0.3 + (0.25 * _e21.y));
if ((d_1.y < y_3)) {
float _e55 = e;
float _e72 = zigzag((d_1.y * 19.0), (n_4 + 2.0));
e = min(_e55, (abs((((d_1.x - a_7) - (((y_3 - d_1.y) * (_e21.x - 0.35)) * 1.5)) - (0.06 * _e72))) * 1.7));
}
float _e80 = e;
float _e84 = e;
float _e92 = e;
float _e100 = flash();
return (((lisse(0.0042, 0.0008, _e80) + (0.35 * exp((-(_e84) * 55.0)))) + (0.1 * exp((-(_e92) * 9.0)))) * _e100);
}
vec3 heaven(vec2 d_2, float wide_3, float run) {
vec3 c_6 = vec3(0.0);
bool local_2 = false;
float y_4 = max(d_2.y, 0.0);
vec2 _e6 = sun_at(wide_3);
float to_sun = length((d_2 - _e6));
float side_1 = exp(((-(abs((d_2.x - _e6.x))) * 1.1) / max(wide_3, 0.3)));
vec3 _e20 = air(y_4, side_1);
c_6 = _e20;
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
vec2 q_8 = ((d_2 * 46.0) + vec2((run * 0.15), 0.0));
vec2 id_7 = floor(q_8);
vec2 _e47 = hash2_(id_7);
if ((_e47.x > 0.8)) {
vec2 _e54 = hash2_((id_7 + vec2(5.0)));
vec2 o = ((_e54 - vec2(0.5)) * 0.6);
vec3 _e60 = c_6;
float _e81 = _group_0_binding_0_fs.time;
float _e99 = band(_e47.y);
c_6 = (_e60 + (((((((vec3(0.8, 0.88, 1.0) * lisse((0.02 + (0.09 * _e47.y)), 0.0, length(((fract(q_8) - vec2(0.5)) - o)))) * (0.45 + (0.55 * sin(((_e81 * (1.0 + (2.0 * _e47.y))) + (_e47.x * 90.0)))))) * (0.35 + (0.75 * _e99))) * night) * night) * clear) * lisse(0.02, 0.35, y_4)));
}
}
vec3 _e113 = sunlight();
vec3 _e114 = c_6;
float _e123 = high();
float _e135 = high();
c_6 = mix(_e114, mix(vec3(1.12, 1.04, 0.74), vec3(1.15, 0.58, 0.26), exp((-(max(_e123, 0.0)) * 3.4))), ((lisse(0.041, 0.036, to_sun) * clear) * lisse(-0.1, 0.05, _e135)));
vec3 _e141 = c_6;
float _e158 = _group_0_binding_0_fs.beat;
c_6 = (_e141 + (((_e113 * ((0.3 * exp((-(to_sun) * 5.0))) + (0.16 * exp((-(to_sun) * 1.6))))) * (1.0 + (0.08 * _e158))) * clear));
vec2 _e166 = moon_at(wide_3);
vec2 m = (d_2 - _e166);
float l_2 = length(m);
if ((l_2 < 0.6)) {
float bite = length((m - vec2(0.02, 0.012)));
float face_1 = (lisse(0.044, 0.041, l_2) * lisse(0.03, 0.04, (bite + 0.004)));
vec3 _e185 = c_6;
float _e192 = noise((m * 70.0));
float _e210 = _group_0_binding_0_fs.sky.y;
c_6 = (_e185 + (((vec3(0.95, 0.93, 0.84) * ((face_1 * (0.8 + (0.2 * _e192))) + (0.13 * exp((-(l_2) * 9.0))))) * night) * (1.0 - (0.85 * _e210))));
}
float _e230 = _group_0_binding_0_fs.time;
vec2 q_9 = (((vec2(d_2.x, 0.0) / vec2((0.42 + y_4))) * 1.05) + vec2(((run * 0.35) + (_e230 * 0.014)), (y_4 * 3.4)));
float _e243 = fbm(((q_9 * 1.35) + vec2(5.0)));
float _e247 = _group_0_binding_0_fs.sky.y;
float cover = mix(0.66, 0.3, _e247);
float _e259 = _group_0_binding_0_fs.sky.y;
float k_3 = (lisse(cover, (cover + 0.22), _e243) * lisse(0.0, 0.1, ((y_4 + 0.02) + (0.1 * _e259))));
if ((k_3 > 0.0)) {
float _e282 = noise((((q_9 * 2.7) + (normalize(((_e6 - d_2) + vec2(0.001))) * 0.22)) + vec2(5.0)));
float lit = clamp((0.62 + ((_e243 - _e282) * 0.9)), 0.0, 1.3);
float _e299 = day();
vec3 g_3 = mix(vec3(0.045, 0.054, 0.09), vec3(0.93, 0.95, 0.99), _e299);
float _e305 = day();
float _e314 = _group_0_binding_0_fs.sky.y;
float _e318 = _group_0_binding_0_fs.sky.z;
vec3 body = mix(g_3, (vec3(0.42, 0.46, 0.53) * (0.1 + (0.9 * _e305))), (_e314 * (0.55 + (0.45 * _e318))));
vec3 _e325 = c_6;
float _e334 = dusk();
vec3 _e338 = air(0.0, side_1);
float _e339 = dusk();
c_6 = mix(_e325, (((body * (0.62 + (0.46 * lit))) + (((_e113 * 0.35) * lit) * _e334)) + ((_e338 * _e339) * 0.35)), (k_3 * 0.94));
}
float _e347 = bolt(d_2, wide_3);
vec3 _e348 = c_6;
float _e361 = flash();
float _e369 = _group_0_binding_0_fs.sky.w;
vec2 _e373 = hash2_(vec2(floor(_e369), 3.0));
return ((_e348 + ((vec3(0.8, 0.86, 1.0) * _e347) * 1.3)) + ((vec3(0.42, 0.48, 0.7) * _e361) * (0.22 + ((0.45 * k_3) * exp((-(abs((d_2.x - (((_e373.x - 0.5) * 1.7) * wide_3)))) * 1.4))))));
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
float k_4 = float(_e15);
float z = (1.0 + (0.75 * k_4));
float _e26 = _group_0_binding_0_fs.level1_.x;
float _e44 = _group_0_binding_0_fs.time;
vec2 q_10 = (((vec2((p_6.x + (p_6.y * (0.1 + (0.05 * _e26)))), p_6.y) * vec2(30.0, 1.9)) * z) + vec2((k_4 * 17.0), (-(_e44) * (5.2 + (1.3 * k_4)))));
float id_8 = floor(q_10.x);
float _e56 = hash(vec2(id_8, k_4));
float y_5 = (q_10.y + (_e56 * 13.0));
float _e66 = hash(vec2(id_8, (floor(y_5) + (k_4 * 9.0))));
float _e70 = _group_0_binding_0_fs.sky.z;
if ((_e66 < (1.0 - (0.75 * _e70)))) {
continue;
}
float f_8 = fract(y_5);
float _e77 = a_2;
a_2 = (_e77 + (((lisse(0.5, 0.36, (abs((fract(q_10.x) - 0.5)) * (1.9 + z))) * lisse(0.0, 0.35, f_8)) * lisse(0.62, 0.4, f_8)) * (0.34 / z)));
}
}
float _e104 = a_2;
float _e108 = _group_0_binding_0_fs.sky.z;
return (_e104 * _e108);
}
vec3 rained(vec3 c_7, vec2 p_7) {
float _e2 = rainfall(p_7);
float k_5 = min(_e2, 0.55);
float _e10 = day();
float _e15 = flash();
return (c_7 + (((vec3(0.62, 0.7, 0.82) * k_5) * ((0.3 + (0.55 * _e10)) + (0.9 * _e15))) * (1.0 - clamp(dot(c_7, vec3(0.3, 0.59, 0.11)), 0.0, 0.92))));
}
float glyph(uint code, vec2 p_8) {
float d_3 = 9.0;
uint i_2 = 0u;
uvec2 g_4 = GLYPHS[(code & 63u)];
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
uint _e68 = i_2;
i_2 = (_e68 + 1u);
}
loop_init_2 = false;
uint _e11 = i_2;
if ((_e11 < 8u)) {
} else {
break;
}
{
uint _e16 = i_2;
uint _e20 = i_2;
uint s_7 = ((((_e16 > 3u) ? g_4.y : g_4.x) >> ((_e20 % 4u) * 8u)) & 255u);
if ((s_7 == 255u)) {
break;
}
vec2 a_8 = vec2(float(((s_7 & 15u) % 3u)), float(((s_7 & 15u) / 3u)));
vec2 b_2 = vec2(float(((s_7 >> 4u) % 3u)), float(((s_7 >> 4u) / 3u)));
vec2 e_2 = (b_2 - a_8);
vec2 q_11 = (p_8 - a_8);
float _e54 = d_3;
d_3 = min(_e54, length((q_11 - (e_2 * clamp((dot(q_11, e_2) / max(dot(e_2, e_2), 0.0001)), 0.0, 1.0)))));
}
}
float _e70 = d_3;
return _e70;
}
uint spelled(int which, int col, int row) {
int i_16 = ((row * 16) + col);
int k_6 = (i_16 / 16);
int j_1 = ((i_16 / 4) % 4);
float _e16 = _group_0_binding_0_fs.view[k_6][j_1];
float _e23 = _group_0_binding_0_fs.before[(k_6 % 2)][j_1];
uint f_9 = uint(((which == 1) ? _e23 : _e16));
return ((f_9 >> uint(((i_16 % 4) * 6))) & 63u);
}
float rows_of(int which_1) {
float _e5 = _group_0_binding_0_fs.before[2][0];
float _e10 = _group_0_binding_0_fs.before[2][1];
return ((which_1 == 1) ? _e10 : _e5);
}
float wide_of(int which_2) {
float _e5 = _group_0_binding_0_fs.before[2][2];
float _e10 = _group_0_binding_0_fs.before[2][3];
return ((which_2 == 1) ? _e10 : _e5);
}
float written(int which_3, vec2 p_9) {
bool local_3 = false;
bool local_4 = false;
bool local_5 = false;
vec2 c_15 = floor(vec2(((p_9.x + 0.5) / 3.0), ((p_9.y + 1.0) / 6.0)));
if (!((c_15.x < 0.0))) {
local_3 = (c_15.y < 0.0);
} else {
local_3 = true;
}
bool _e24 = local_3;
if (!(_e24)) {
float _e29 = wide_of(which_3);
local_4 = (c_15.x >= _e29);
} else {
local_4 = true;
}
bool _e32 = local_4;
if (!(_e32)) {
float _e37 = rows_of(which_3);
local_5 = (c_15.y >= _e37);
} else {
local_5 = true;
}
bool _e40 = local_5;
if (_e40) {
return 9.0;
}
uint _e46 = spelled(which_3, int(c_15.x), int(c_15.y));
float _e52 = glyph(_e46, (p_9 - (c_15 * vec2(3.0, 6.0))));
return _e52;
}
float fitted(int which_4, vec2 q_1, vec2 half_1) {
float _e3 = wide_of(which_4);
float _e8 = rows_of(which_4);
vec2 n_5 = vec2(((_e3 * 3.0) - 1.0), ((_e8 * 6.0) - 2.0));
if ((n_5.y < 1.0)) {
return 9.0;
}
float k_7 = min(((2.0 * half_1.x) / n_5.x), ((2.0 * half_1.y) / n_5.y));
float _e34 = written(which_4, ((q_1 / vec2(k_7)) + (n_5 * 0.5)));
return (_e34 * k_7);
}
float phrase(uvec4 w, int n, vec2 p_10) {
bool local_6 = false;
bool local_7 = false;
bool local_8 = false;
int i_17 = int(floor(((p_10.x + 0.5) / 3.0)));
if (!((i_17 < 0))) {
local_6 = (i_17 >= n);
} else {
local_6 = true;
}
bool _e17 = local_6;
if (!(_e17)) {
local_7 = (p_10.y < -1.0);
} else {
local_7 = true;
}
bool _e25 = local_7;
if (!(_e25)) {
local_8 = (p_10.y > 5.0);
} else {
local_8 = true;
}
bool _e33 = local_8;
if (_e33) {
return 9.0;
}
float _e52 = glyph(((w[(i_17 / 5)] >> uint(((i_17 % 5) * 6))) & 63u), (p_10 - vec2((float(i_17) * 3.0), 0.0)));
return _e52;
}
float centred(uvec4 w_1, int n_1, vec2 q_2, float tall) {
float k_8 = (tall / 4.0);
float _e16 = phrase(w_1, n_1, ((q_2 / vec2(k_8)) + vec2(((float(n_1) * 1.5) - 0.5), 2.0)));
return (_e16 * k_8);
}
float ink(float d_4, float w_2) {
return lisse(w_2, -(w_2), d_4);
}
vec3 bricks(vec2 p_11) {
vec3 c_8 = vec3(0.0);
vec2 v_2 = (p_11 * vec2(8.6, 25.0));
float row_1 = floor(v_2.y);
vec2 q_12 = vec2((v_2.x + (0.5 * (row_1 - (2.0 * floor((row_1 * 0.5)))))), v_2.y);
vec2 id_9 = vec2(floor(q_12.x), row_1);
vec2 e_3 = abs((fract(q_12) - vec2(0.5)));
vec2 _e27 = hash2_(id_9);
float joint = lisse(0.455, 0.49, max((e_3.x + 0.03), (e_3.y + 0.0)));
float _e52 = noise((p_11 * vec2(70.0, 110.0)));
c_8 = ((mix(vec3(0.36, 0.17, 0.125), vec3(0.47, 0.25, 0.18), _e27.x) * (0.78 + (0.34 * _e52))) * (0.88 + (0.2 * _e27.y)));
vec3 _e65 = c_8;
float _e72 = noise((p_11 * 160.0));
c_8 = mix(_e65, (vec3(0.42, 0.39, 0.36) * (0.8 + (0.3 * _e72))), joint);
float _e84 = fbm(((p_11 * 2.4) + vec2(7.0)));
float plaster = lisse(0.52, 0.56, _e84);
vec3 _e88 = c_8;
float _e95 = noise((p_11 * 45.0));
c_8 = mix(_e88, (vec3(0.5, 0.48, 0.45) * (0.82 + (0.25 * _e95))), (plaster * 0.85));
float _e111 = noise(((p_11 * vec2(7.0, 5.0)) + vec2(31.0)));
float _e114 = noise((p_11 * 60.0));
float scrap = lisse(0.605, 0.615, (_e111 + (0.1 * _e114)));
vec3 _e121 = c_8;
float _e130 = noise((p_11 * vec2(200.0, 30.0)));
c_8 = mix(_e121, (vec3(0.66, 0.62, 0.54) * (0.85 + (0.2 * _e130))), (scrap * 0.8));
vec3 _e139 = c_8;
float _e147 = noise(vec2((p_11.x * 26.0), (p_11.y * 1.4)));
return (_e139 * (0.8 + (0.28 * _e147)));
}
Look peek(vec2 p_12, Sheet a_3) {
vec2 e_1 = vec2(0.0);
float lean = 0.0;
float d_5 = 0.0;
bool local_9 = false;
bool local_10 = false;
e_1 = (p_12 - a_3.at);
lean = a_3.lean;
if ((a_3.fall > 0.0)) {
float t_1 = a_3.fall;
vec2 _e11 = e_1;
e_1 = (_e11 + vec2(((0.1 * sin(((t_1 * 2.6) + a_3.id))) * t_1), ((0.1 * t_1) + ((1.35 * t_1) * t_1))));
float _e28 = lean;
float _e32 = hash(vec2(a_3.id, 6.0));
lean = (_e28 + (((((_e32 - 0.5) * 2.2) * t_1) * t_1) + (0.1 * sin((t_1 * 8.0)))));
}
float reach = (length(a_3.half_) + 0.08);
vec2 _e50 = e_1;
vec2 _e51 = e_1;
if ((dot(_e50, _e51) > (reach * reach))) {
return Look(9.0, vec2(0.0), 1, 0.0);
}
float _e61 = lean;
mat2x2 _e62 = rot(_e61);
vec2 _e63 = e_1;
e_1 = (_e62 * _e63);
float _e66 = e_1.x;
float _e68 = e_1.y;
vec2 q_13 = vec2(_e66, -(_e68));
float _e73 = box(q_13, a_3.half_, 0.0015);
d_5 = _e73;
if ((a_3.laid < 1.0)) {
float y_6 = (-(a_3.half_.y) + ((2.0 * a_3.half_.y) * a_3.laid));
float _e101 = box((q_13 - vec2(0.0, (y_6 + (0.016 * 0.6)))), vec2((a_3.half_.x * 1.01), 0.016), 0.004);
if ((_e101 < 0.0)) {
local_9 = (a_3.laid > 0.0);
} else {
local_9 = false;
}
bool _e110 = local_9;
if (_e110) {
return Look(_e101, vec2(0.5, clamp(((((q_13.y - y_6) / 0.016) * 0.5) + 0.2), 0.0, 1.0)), 3, 0.0);
}
float _e126 = d_5;
d_5 = max(_e126, (q_13.y - y_6));
float _e130 = d_5;
return Look(_e130, (((q_13 / a_3.half_) * 0.5) + vec2(0.5)), 1, 0.0);
}
if ((a_3.lift > 0.004)) {
vec2 c_16 = (vec2(((a_3.corner < 0.5) ? -1.0 : 1.0), ((fract((a_3.corner * 2.0)) < 0.35) ? 1.0 : -1.0)) * a_3.half_);
vec2 n_6 = normalize((-(c_16) * vec2(1.0, (0.75 + (0.5 * a_3.corner)))));
float s_8 = (dot((q_13 - c_16), n_6) - a_3.lift);
if ((s_8 < 0.0)) {
float _e178 = d_5;
return Look(max(_e178, -(s_8)), (((q_13 / a_3.half_) * 0.5) + vec2(0.5)), 1, 0.0);
}
vec2 m_1 = (q_13 - ((2.0 * s_8) * n_6));
float _e197 = box(m_1, a_3.half_, 0.0015);
if ((_e197 < 0.0)) {
local_10 = (s_8 < (a_3.lift * 1.02));
} else {
local_10 = false;
}
bool _e207 = local_10;
if (_e207) {
return Look(max(_e197, -(s_8)), (((m_1 / a_3.half_) * 0.5) + vec2(0.5)), 2, (s_8 / a_3.lift));
}
float _e221 = d_5;
return Look(_e221, (((q_13 / a_3.half_) * 0.5) + vec2(0.5)), 1, (lisse(0.045, 0.0, max(_e197, 0.0)) * step(s_8, ((a_3.lift * 1.02) + 0.045))));
}
float _e243 = d_5;
return Look(_e243, (((q_13 / a_3.half_) * 0.5) + vec2(0.5)), 1, 0.0);
}
vec3 paper(vec3 c_9, vec2 q_3, float id, vec2 half_2, float wet) {
vec3 s_2 = vec3(0.0);
vec2 e_4 = ((q_3 * half_2) * 2.0);
float _e16 = noise(((e_4 * vec2(14.0, 5.0)) + vec2((id * 7.0))));
float _e27 = noise(((e_4 * 4.0) + vec2(id)));
float crease = (lisse(0.035, 0.0, abs((_e16 - 0.5))) * step(0.45, _e27));
float _e37 = noise(((e_4 * 26.0) + vec2((id * 3.0))));
s_2 = (((c_9 * (0.9 + (0.14 * _e37))) * (1.0 - (0.16 * crease))) + vec3(((0.07 * crease) * lisse(0.47, 0.5, _e16))));
float folds = min((((abs((fract(((q_3.y * 2.0) + 0.5)) - 0.5)) / 2.0) * half_2.y) * 2.0), ((abs((q_3.x - 0.5)) * half_2.x) * 2.0));
vec3 _e81 = s_2;
s_2 = (_e81 * (1.0 - (0.1 * exp((-(folds) * 420.0)))));
vec3 _e91 = s_2;
float _e106 = noise(((e_4 * vec2(9.0, 60.0)) + vec2(id)));
s_2 = ((_e91 * (1.0 - (0.18 * wet))) + ((vec3(0.3) * wet) * lisse(0.62, 0.8, _e106)));
vec3 _e112 = s_2;
return (_e112 * (0.9 + (0.1 * lisse(0.0, 0.03, min((min(q_3.x, (1.0 - q_3.x)) * half_2.x), (min(q_3.y, (1.0 - q_3.y)) * half_2.y))))));
}
Inks inks(float k_1) {
switch((int((k_1 * 8.0)) % 8)) {
case 0: {
return Inks(vec3(0.93, 0.88, 0.76), vec3(0.88, 0.24, 0.14), vec3(0.96, 0.66, 0.16), vec3(0.09, 0.09, 0.13));
}
case 1: {
return Inks(vec3(0.08, 0.16, 0.26), vec3(0.98, 0.7, 0.28), vec3(0.2, 0.62, 0.66), vec3(0.96, 0.93, 0.84));
}
case 2: {
return Inks(vec3(0.95, 0.72, 0.2), vec3(0.12, 0.13, 0.17), vec3(0.86, 0.22, 0.18), vec3(0.1, 0.09, 0.1));
}
case 3: {
return Inks(vec3(0.93, 0.91, 0.86), vec3(0.1, 0.34, 0.62), vec3(0.92, 0.36, 0.42), vec3(0.07, 0.1, 0.2));
}
case 4: {
return Inks(vec3(0.78, 0.18, 0.15), vec3(0.96, 0.9, 0.78), vec3(0.13, 0.12, 0.14), vec3(0.98, 0.93, 0.8));
}
case 5: {
return Inks(vec3(0.12, 0.42, 0.38), vec3(0.97, 0.86, 0.62), vec3(0.95, 0.48, 0.24), vec3(0.99, 0.95, 0.84));
}
case 6: {
return Inks(vec3(0.94, 0.8, 0.76), vec3(0.42, 0.16, 0.46), vec3(0.96, 0.45, 0.36), vec3(0.16, 0.08, 0.22));
}
default: {
vec4 _e127 = _group_0_binding_0_fs.accent;
vec3 a_9 = mix(_e127.xyz, vec3(0.9), 0.12);
vec4 _e139 = _group_0_binding_0_fs.second;
return Inks(vec3(0.94, 0.92, 0.88), a_9, _e139.xyz, vec3(0.08, 0.08, 0.11));
}
}
}
float headline(vec2 p_13, float y_1, vec2 half_3, float w_3, float f) {
float _e6 = rows_of(0);
if ((_e6 < 0.5)) {
float _e19 = centred(uvec4(84730819u, 1298u, 0u, 0u), 7, (p_13 - vec2(0.0, y_1)), half_3.y);
float _e21 = ink((_e19 - w_3), f);
return _e21;
}
float _e26 = fitted(0, (p_13 - vec2(0.0, y_1)), half_3);
float _e28 = ink((_e26 - w_3), f);
return _e28;
}
float byline(vec2 p_14, float y_2, vec2 half_4, float w_4, float f_1) {
float _e9 = fitted(1, (p_14 - vec2(0.0, y_2)), half_4);
float _e11 = ink((_e9 - w_4), f_1);
return _e11;
}
float halftone(vec2 p_15, float v_1, float n_2) {
mat2x2 _e4 = rot(0.6);
vec2 q_14 = ((_e4 * p_15) * n_2);
return lisse(0.06, -0.06, (length((fract(q_14) - vec2(0.5))) - (0.62 * sqrt(clamp(v_1, 0.0, 1.0)))));
}
vec3 design(vec2 p_16, float id_1, float f_2) {
vec3 c_10 = vec3(0.0);
int i_3 = 0;
uint g = 0u;
int i_4 = 0;
vec2 _e5 = hash2_(vec2(id_1, 41.0));
Inks _e7 = inks(_e5.x);
c_10 = _e7.paper;
float _e12 = _group_0_binding_0_fs.beat;
float _e16 = _group_0_binding_0_fs.look.y;
float b_3 = (_e12 * _e16);
float r_1 = length(p_16);
switch((int(id_1) % 11)) {
case 0: {
vec2 q_15 = (p_16 - vec2(0.0, 0.14));
float l_3 = length(q_15);
float _e31 = _group_0_binding_0_fs.time;
float n_7 = ((l_3 * 13.0) - (_e31 * 0.25));
float k_9 = floor(n_7);
vec3 _e36 = c_10;
float _e54 = band(fract((k_9 * 0.13)));
float _e60 = ink(((abs((fract(n_7) - 0.5)) - 0.1) - (0.22 * _e54)), (f_2 * 13.0));
c_10 = mix(_e36, mix(_e7.a, _e7.b, (fract((k_9 * 0.5)) * 2.0)), (_e60 * step(l_3, 0.62)));
vec3 _e65 = c_10;
float _e70 = ink((p_16.y + 0.145), f_2);
c_10 = mix(_e65, _e7.paper, _e70);
vec3 _e72 = c_10;
float _e79 = headline(p_16, -0.345, vec2(0.3, 0.11), 0.0125, f_2);
c_10 = mix(_e72, _e7.dark, _e79);
vec3 _e81 = c_10;
float _e88 = byline(p_16, -0.185, vec2(0.28, 0.025), 0.0045, f_2);
return mix(_e81, _e7.a, _e88);
}
case 1: {
mat2x2 _e91 = rot(0.62);
vec2 q_16 = (_e91 * p_16);
float i_18 = floor(((q_16.y + 0.6) * 9.0));
float _e104 = band(fract(((i_18 * 0.21) + 0.05)));
vec3 _e105 = c_10;
float _e125 = ink((abs((fract(((q_16.y + 0.6) * 9.0)) - 0.5)) - 0.36), (f_2 * 9.0));
c_10 = mix(_e105, mix(_e7.a, _e7.b, step(0.5, fract((i_18 * 0.5)))), (_e125 * step(q_16.x, (-0.42 + (0.95 * _e104)))));
vec3 _e134 = c_10;
float _e140 = ink(-((p_16.y - 0.255)), f_2);
c_10 = mix(_e134, _e7.paper, _e140);
vec3 _e142 = c_10;
float _e149 = headline(p_16, 0.345, vec2(0.3, 0.07), 0.0095, f_2);
c_10 = mix(_e142, _e7.dark, _e149);
vec3 _e151 = c_10;
float _e158 = byline(p_16, 0.455, vec2(0.29, 0.02), 0.0036, f_2);
return mix(_e151, _e7.a, _e158);
}
case 2: {
vec2 q_17 = (p_16 - vec2(0.0, 0.075));
float l_4 = length(q_17);
float _e167 = _group_0_binding_0_fs.time;
float turn = (_e167 * 0.8);
vec3 _e170 = c_10;
float _e176 = ink((abs(p_16.x) - 0.31), f_2);
float _e181 = ink((abs(q_17.y) - 0.31), f_2);
c_10 = mix(_e170, _e7.a, (_e176 * _e181));
vec3 _e184 = c_10;
float _e189 = ink((l_4 - 0.285), f_2);
c_10 = mix(_e184, vec3(0.055), _e189);
float an = atan(q_17.y, q_17.x);
vec3 _e194 = c_10;
float _e199 = ink((l_4 - 0.283), f_2);
c_10 = (_e194 + (((vec3(0.16) * _e199) * step(0.11, l_4)) * (pow(abs(cos((an - 0.7))), 18.0) + (0.25 * step(0.5, fract((l_4 * 60.0)))))));
vec3 _e220 = c_10;
float _e224 = ink((l_4 - 0.105), f_2);
c_10 = mix(_e220, _e7.b, _e224);
mat2x2 _e227 = rot(-(turn));
vec2 e_5 = (_e227 * q_17);
vec3 _e229 = c_10;
float _e240 = ink(max((abs((length(e_5) - 0.07)) - 0.004), -(e_5.x)), f_2);
c_10 = mix(_e229, _e7.dark, _e240);
vec3 _e242 = c_10;
float _e246 = ink((l_4 - 0.012), f_2);
c_10 = mix(_e242, _e7.paper, _e246);
vec3 _e248 = c_10;
float _e261 = centred(uvec4(84730819u, 1298u, 0u, 0u), 7, (p_16 + vec2(0.0, 0.375)), 0.088);
float _e264 = ink((_e261 - 0.0115), f_2);
c_10 = mix(_e248, _e7.dark, _e264);
vec3 _e266 = c_10;
float _e273 = byline(p_16, 0.435, vec2(0.3, 0.03), 0.0052, f_2);
return mix(_e266, _e7.dark, _e273);
}
case 3: {
vec3 sky = mix(_e7.b, _e7.a, lisse(-0.45, 0.1, p_16.y));
c_10 = sky;
float sun = ((length((p_16 - vec2(0.06, -0.02))) - 0.165) - (0.012 * b_3));
vec3 _e292 = c_10;
float _e294 = ink(sun, f_2);
c_10 = mix(_e292, _e7.paper, (_e294 * step(0.12, (fract(((p_16.y * 20.0) + 0.1)) + step(p_16.y, -0.05)))));
float _e318 = noise(vec2(((p_16.x * 7.0) + id_1), 1.0));
float m1_ = ((p_16.y - 0.13) + (0.16 * _e318));
float _e331 = noise(vec2(((p_16.x * 11.0) + id_1), 4.0));
float m2_ = ((p_16.y - 0.24) + (0.14 * _e331));
vec3 _e335 = c_10;
float _e341 = ink(-(m1_), f_2);
c_10 = mix(_e335, mix(_e7.a, _e7.dark, 0.45), _e341);
vec3 _e343 = c_10;
float _e349 = ink(-(m2_), f_2);
c_10 = mix(_e343, mix(_e7.a, _e7.dark, 0.85), _e349);
vec3 _e351 = c_10;
float _e364 = centred(uvec4(117806038u, 5u, 0u, 0u), 6, (p_16 - vec2(0.0, 0.4)), 0.095);
float _e367 = ink((_e364 - 0.0125), f_2);
c_10 = mix(_e351, _e7.paper, _e367);
vec3 _e369 = c_10;
float _e375 = box(p_16, vec2(0.325, 0.475), 0.0);
float _e379 = ink((abs(_e375) - 0.004), f_2);
return mix(_e369, _e7.paper, _e379);
}
case 4: {
float an_1 = ((atan((p_16.y + 0.04), p_16.x) / TAU) * 24.0);
vec3 _e390 = c_10;
float _e394 = _group_0_binding_0_fs.time;
float _e409 = ink((abs((fract((an_1 + (_e394 * 0.12))) - 0.5)) - 0.25), ((f_2 * 8.0) / max(r_1, 0.05)));
c_10 = mix(_e390, _e7.b, (_e409 * step(0.02, r_1)));
mat2x2 _e415 = rot(-0.42);
vec2 q_18 = ((_e415 * (p_16 - vec2(0.02, 0.0))) * (1.0 - (0.03 * b_3)));
float head = (length(((q_18 + vec2(0.0, 0.11)) * vec2(1.0, 0.86))) - 0.098);
float grid = max(abs((fract((q_18.x * 40.0)) - 0.5)), abs((fract((q_18.y * 40.0)) - 0.5)));
float body_1 = max(((abs(q_18.x) - 0.052) + (0.1 * (q_18.y - 0.0))), max((-(q_18.y) - 0.02), (q_18.y - 0.27)));
vec3 _e471 = c_10;
float _e476 = ink((min(body_1, head) - 0.01), f_2);
c_10 = mix(_e471, _e7.dark, _e476);
vec3 _e478 = c_10;
float _e480 = ink(body_1, f_2);
c_10 = mix(_e478, _e7.a, _e480);
vec3 _e482 = c_10;
float _e491 = ink(head, f_2);
c_10 = mix(_e482, mix(vec3(0.8), vec3(0.3), lisse(0.38, 0.46, grid)), _e491);
vec3 _e493 = c_10;
float _e501 = ink((abs((q_18.y + 0.018)) - 0.012), f_2);
float _e506 = ink((abs(q_18.x) - 0.06), f_2);
c_10 = mix(_e493, _e7.dark, (_e501 * _e506));
float _e513 = ink(-((p_16.y - 0.29)), f_2);
vec3 _e514 = c_10;
c_10 = mix(_e514, _e7.dark, _e513);
vec3 _e517 = c_10;
float _e524 = byline(p_16, 0.395, vec2(0.29, 0.06), 0.0085, f_2);
c_10 = mix(_e517, _e7.paper, _e524);
vec3 _e526 = c_10;
float _e539 = centred(uvec4(256639299u, 1161u, 0u, 0u), 7, (p_16 + vec2(0.0, 0.4)), 0.082);
float _e542 = ink((_e539 - 0.0115), f_2);
return mix(_e526, _e7.dark, _e542);
}
case 5: {
float v_3 = (0.55 - (0.9 * p_16.y));
vec3 _e549 = c_10;
float _e552 = halftone(p_16, v_3, 34.0);
c_10 = mix(_e549, _e7.b, _e552);
float _e562 = box((p_16 - vec2(0.0, 0.06)), vec2(0.185, 0.3), 0.02);
vec3 _e563 = c_10;
float _e565 = ink(_e562, f_2);
c_10 = mix(_e563, _e7.dark, _e565);
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e646 = i_3;
i_3 = (_e646 + 1);
}
loop_init_3 = false;
int _e569 = i_3;
if ((_e569 < 2)) {
} else {
break;
}
{
int _e572 = i_3;
float big = float(_e572);
vec2 q_19 = (p_16 - vec2(0.0, mix(-0.105, 0.155, big)));
float l_5 = length(q_19);
float size = mix(0.08, 0.145, big);
float _e587 = _group_0_binding_0_fs.up.y;
float _e591 = _group_0_binding_0_fs.up.x;
int _e592 = i_3;
float _e601 = _group_0_binding_0_fs.look.y;
float push = ((0.018 * ((_e592 == 1) ? _e591 : _e587)) * _e601);
vec3 _e603 = c_10;
float _e609 = ink((l_5 - size), f_2);
c_10 = mix(_e603, mix(_e7.paper, _e7.dark, 0.35), _e609);
vec3 _e611 = c_10;
float _e616 = ink((l_5 - (size * 0.88)), f_2);
c_10 = mix(_e611, _e7.dark, _e616);
vec3 _e618 = c_10;
float _e635 = ink((l_5 - (size * 0.8)), f_2);
c_10 = mix(_e618, mix(_e7.dark, _e7.a, (0.55 + (0.45 * step(0.5, fract(((l_5 + push) * 40.0)))))), _e635);
vec3 _e637 = c_10;
float _e643 = ink(((l_5 - (size * 0.34)) - push), f_2);
c_10 = mix(_e637, _e7.b, _e643);
}
}
vec3 _e648 = c_10;
float _e661 = centred(uvec4(70784135u, 3149952u, 0u, 0u), 9, (p_16 + vec2(0.0, 0.415)), 0.072);
float _e664 = ink((_e661 - 0.01), f_2);
return mix(_e648, _e7.dark, _e664);
}
case 6: {
c_10 = _e7.a;
uint _e670 = spelled(0, 0, 0);
float _e673 = rows_of(0);
uint k_10 = ((_e673 < 0.5) ? 10u : _e670);
g = k_10;
uint _e678 = g;
if ((_e678 == 0u)) {
uint _e684 = spelled(0, 1, 0);
g = _e684;
}
uint _e685 = g;
if ((_e685 == 0u)) {
g = 13u;
}
uint _e689 = g;
float _e697 = glyph(_e689, ((p_16 + vec2(0.21, 0.4)) / vec2(0.21)));
float d_6 = (_e697 * 0.21);
vec3 _e700 = c_10;
uint _e702 = g;
float _e710 = glyph(_e702, ((p_16 + vec2(0.185, 0.375)) / vec2(0.21)));
float _e715 = ink(((_e710 * 0.21) - 0.062), f_2);
c_10 = mix(_e700, _e7.dark, _e715);
vec3 _e717 = c_10;
float _e721 = ink((d_6 - 0.062), f_2);
c_10 = mix(_e717, _e7.paper, _e721);
vec3 _e723 = c_10;
float _e733 = ink((abs(((d_6 - 0.03) - (0.012 * b_3))) - 0.0055), f_2);
c_10 = mix(_e723, _e7.b, (_e733 * step(d_6, 0.062)));
vec3 _e738 = c_10;
float _e745 = byline(p_16, 0.455, vec2(0.29, 0.018), 0.0036, f_2);
return mix(_e738, _e7.paper, _e745);
}
case 7: {
float _e749 = luma(_e7.dark);
c_10 = (_e7.dark * ((_e749 > 0.5) ? 0.18 : 1.0));
vec2 _e759 = hash2_(floor((p_16 * 26.0)));
vec3 _e760 = c_10;
float _e779 = band(_e759.y);
c_10 = (_e760 + (((vec3(0.9) * lisse(0.1, 0.03, length((fract((p_16 * 26.0)) - vec2(0.5))))) * step(0.86, _e759.x)) * (0.4 + (0.8 * _e779))));
vec2 q_20 = (p_16 - vec2(0.08, 0.16));
float m_2 = (length(q_20) - 0.235);
vec3 _e793 = c_10;
float _e800 = noise((q_20 * 13.0));
float _e806 = ink(m_2, f_2);
c_10 = mix(_e793, (vec3(0.92, 0.88, 0.72) * (0.82 + (0.25 * _e800))), _e806);
float cr = (length((q_20 - vec2(-0.06, -0.05))) - 0.042);
vec3 _e815 = c_10;
float _e836 = ink(min(cr, min((length((q_20 - vec2(0.09, 0.03))) - 0.028), (length((q_20 - vec2(-0.02, 0.1))) - 0.034))), f_2);
c_10 = mix(_e815, vec3(0.78, 0.74, 0.6), _e836);
mat2x2 _e839 = rot(-0.7);
vec2 r_2 = (_e839 * (p_16 - vec2(-0.1, (-0.12 - (0.012 * b_3)))));
float hull = max((length(vec2((abs(r_2.x) + 0.085), (r_2.y * 0.62))) - 0.125), (r_2.y - 0.1));
float fin = max(((abs(r_2.x) - 0.075) + (1.1 * (0.1 - r_2.y))), (r_2.y - 0.115));
float _e889 = _group_0_binding_0_fs.bass;
float fire = ((length(vec2(r_2.x, ((r_2.y - 0.135) * 0.38))) - 0.022) - (0.014 * _e889));
vec3 _e893 = c_10;
float _e895 = ink(fire, f_2);
c_10 = mix(_e893, _e7.b, _e895);
vec3 _e897 = c_10;
float _e903 = ink(max(fin, (0.02 - r_2.y)), f_2);
c_10 = mix(_e897, _e7.a, _e903);
vec3 _e905 = c_10;
float _e907 = ink(hull, f_2);
c_10 = mix(_e905, _e7.paper, _e907);
vec3 _e909 = c_10;
float _e918 = ink((length((r_2 - vec2(0.0, -0.02))) - 0.017), f_2);
c_10 = mix(_e909, _e7.a, _e918);
vec3 _e920 = c_10;
float _e936 = centred(uvec4(1369420u, 0u, 0u, 0u), 4, (p_16 + vec2(0.0, 0.39)), 0.11);
float _e939 = ink((_e936 - 0.0145), f_2);
return mix(_e920, vec3(0.96, 0.92, 0.8), _e939);
}
case 8: {
vec2 q_21 = (p_16 - vec2(-0.02, 0.1));
vec3 _e945 = c_10;
float _e954 = ink((length((p_16 - vec2(0.0, 0.04))) - 0.29), f_2);
c_10 = mix(_e945, _e7.a, _e954);
float cup = max((length((q_21 * vec2(1.0, 0.92))) - 0.155), (-(q_21.y) - 0.01));
float ear = (abs((length((q_21 - vec2(0.155, 0.045))) - 0.05)) - 0.014);
float dish = (length(vec2(q_21.x, ((q_21.y - 0.165) * 6.0))) - 0.205);
vec3 _e988 = c_10;
float _e996 = ink(min(cup, min(max(ear, (0.12 - q_21.x)), dish)), f_2);
c_10 = mix(_e988, _e7.paper, _e996);
vec3 _e998 = c_10;
float _e1010 = ink((length(vec2(q_21.x, ((q_21.y + 0.012) * 7.0))) - 0.135), f_2);
c_10 = mix(_e998, _e7.dark, _e1010);
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e1074 = i_4;
i_4 = (_e1074 + 1);
}
loop_init_4 = false;
int _e1014 = i_4;
if ((_e1014 < 3)) {
} else {
break;
}
{
int _e1018 = i_4;
float _e1030 = _group_0_binding_0_fs.time;
int _e1034 = i_4;
float x_3 = ((q_21.x - (0.065 * (float(_e1018) - 1.0))) - (0.018 * sin((((q_21.y * 26.0) + (_e1030 * 1.6)) + float(_e1034)))));
vec3 _e1041 = c_10;
float _e1051 = ink((abs(x_3) - (0.0095 * lisse(-0.24, -0.08, q_21.y))), f_2);
int _e1056 = i_4;
float _e1062 = band((0.2 + (0.25 * float(_e1056))));
c_10 = mix(_e1041, _e7.paper, (((_e1051 * step(q_21.y, -0.045)) * step((-0.12 - (0.13 * _e1062)), q_21.y)) * 0.9));
}
}
vec3 _e1076 = c_10;
float _e1089 = centred(uvec4(1335363u, 0u, 0u, 0u), 4, (p_16 + vec2(0.0, 0.4)), 0.115);
float _e1092 = ink((_e1089 - 0.0165), f_2);
return mix(_e1076, _e7.dark, _e1092);
}
case 9: {
vec2 q_22 = (p_16 - vec2(0.0, 0.05));
float an_2 = atan(q_22.x, (q_22.y + 0.34));
float roof = max(((abs(q_22.x) - ((q_22.y + 0.24) * 1.35)) - 0.012), max((-(q_22.y) - 0.24), (q_22.y + 0.02)));
float wall = max(((abs(q_22.x) - 0.285) + (0.02 * sin((q_22.y * 9.0)))), max((-(q_22.y) - 0.02), (q_22.y - 0.24)));
vec3 _e1142 = c_10;
c_10 = mix(_e1142, _e7.b, (step(0.5, fract((atan((p_16.y - 0.05), p_16.x) * 3.0))) * 0.35));
float s_9 = step(0.5, fract((an_2 * 4.2)));
float s2_ = step(0.5, fract((q_22.x * 8.0)));
vec3 _e1168 = c_10;
float _e1172 = ink(roof, f_2);
c_10 = mix(_e1168, mix(_e7.a, _e7.paper, s_9), _e1172);
vec3 _e1174 = c_10;
float _e1180 = ink(wall, f_2);
c_10 = mix(_e1174, (mix(_e7.a, _e7.paper, s2_) * 0.93), _e1180);
float door = max(((abs(q_22.x) - 0.05) - (0.1 * (q_22.y - 0.06))), max((0.06 - q_22.y), (q_22.y - 0.24)));
vec3 _e1200 = c_10;
float _e1202 = ink(door, f_2);
c_10 = mix(_e1200, _e7.dark, _e1202);
float _e1209 = _group_0_binding_0_fs.time;
float flag = max((abs(((q_22.x - 0.035) - (0.008 * sin((_e1209 * 5.0))))) - 0.035), (abs((q_22.y + 0.285)) - 0.018));
vec3 _e1226 = c_10;
float _e1228 = ink(flag, f_2);
c_10 = mix(_e1226, _e7.a, _e1228);
vec3 _e1230 = c_10;
float _e1243 = ink(max((abs(q_22.x) - 0.003), (abs((q_22.y + 0.27)) - 0.036)), f_2);
c_10 = mix(_e1230, _e7.dark, _e1243);
float bulb = (length(vec2((fract((q_22.x * 15.0)) - 0.5), ((q_22.y + 0.02) * 15.0))) - 0.24);
vec3 _e1260 = c_10;
float _e1275 = _group_0_binding_0_fs.subject.w;
float _e1285 = ink(bulb, (f_2 * 15.0));
c_10 = mix(_e1260, mix(_e7.b, vec3(1.0, 0.95, 0.7), step(0.5, fract(((floor((q_22.x * 15.0)) * 0.5) + (_e1275 * 0.5))))), (_e1285 * step(abs(q_22.x), 0.29)));
vec3 _e1292 = c_10;
float _e1305 = centred(uvec4(356852291u, 5u, 0u, 0u), 6, (p_16 + vec2(0.0, 0.415)), 0.088);
float _e1308 = ink((_e1305 - 0.0125), f_2);
return mix(_e1292, _e7.dark, _e1308);
}
default: {
vec2 q_23 = (p_16 + vec2(0.0, 0.02));
float lid = (length(vec2(q_23.x, (abs(q_23.y) + 0.2))) - 0.345);
vec3 _e1323 = c_10;
float _e1327 = ink((lid - 0.022), f_2);
c_10 = mix(_e1323, _e7.a, _e1327);
vec3 _e1329 = c_10;
float _e1333 = ink(lid, f_2);
c_10 = mix(_e1329, (_e7.paper * 1.03), _e1333);
float l_6 = length(q_23);
float a_10 = ((atan(q_23.y, q_23.x) / TAU) + 0.5);
float _e1349 = loopband(((floor((a_10 * 48.0)) + 0.5) / 48.0));
vec3 _e1350 = c_10;
float _e1359 = ink(((l_6 - 0.062) - (0.068 * _e1349)), f_2);
c_10 = mix(_e1350, mix(_e7.b, _e7.a, _e1349), ((_e1359 * step(abs((fract((a_10 * 48.0)) - 0.5)), 0.33)) * step(lid, 0.0)));
vec3 _e1372 = c_10;
float _e1379 = ink(((l_6 - 0.056) - (0.01 * b_3)), f_2);
c_10 = mix(_e1372, _e7.dark, _e1379);
vec3 _e1381 = c_10;
float _e1390 = ink((length((q_23 - vec2(0.02, -0.022))) - 0.014), f_2);
c_10 = mix(_e1381, _e7.paper, _e1390);
vec3 _e1392 = c_10;
float _e1399 = headline(p_16, -0.355, vec2(0.3, 0.085), 0.0105, f_2);
c_10 = mix(_e1392, _e7.dark, _e1399);
vec3 _e1401 = c_10;
float _e1408 = byline(p_16, 0.375, vec2(0.29, 0.045), 0.0065, f_2);
return mix(_e1401, _e7.dark, _e1408);
}
}
}
vec3 broad(vec2 p_17, float id_2, float f_3) {
vec3 c_11 = vec3(0.0);
vec2 _e5 = hash2_(vec2(id_2, 41.0));
Inks _e7 = inks(_e5.x);
if ((p_17.x < -0.36)) {
vec3 _e15 = design((p_17 + vec2(0.72, 0.0)), id_2, f_3);
return _e15;
}
c_11 = mix(_e7.paper, _e7.a, (0.1 + (0.1 * step(0.5, fract(((p_17.x + p_17.y) * 6.0))))));
vec2 q_24 = (p_17 - vec2(0.37, 0.0));
vec3 _e36 = c_11;
float _e43 = headline(q_24, -0.09, vec2(0.62, 0.25), 0.0225, f_3);
c_11 = mix(_e36, _e7.dark, _e43);
vec3 _e45 = c_11;
float _e52 = byline(q_24, 0.275, vec2(0.6, 0.065), 0.0105, f_3);
c_11 = mix(_e45, _e7.a, _e52);
float x_4 = floor((q_24.x * 30.0));
float _e66 = band(clamp((((x_4 / 30.0) / 1.5) + 0.5), 0.0, 1.0));
vec3 _e67 = c_11;
return mix(_e67, _e7.b, (step(abs((fract((q_24.x * 30.0)) - 0.5)), 0.32) * step((0.5 - (0.1 * _e66)), p_17.y)));
}
vec3 sheet(vec2 q_4, float id_3, float f_4) {
int _e3 = variant();
if ((_e3 == 1)) {
vec3 _e13 = broad(((q_4 - vec2(0.5)) * vec2(2.2, 1.0)), id_3, f_4);
return _e13;
}
vec3 _e21 = design(((q_4 - vec2(0.5)) * vec2(0.7, 1.0)), id_3, f_4);
return _e21;
}
vec3 face_of(Look l, Sheet a_4, float f_5) {
if ((l.kind == 3)) {
float y_7 = l.q.y;
return (vec3(0.86, 0.83, 0.76) * (0.45 + (0.75 * sin((clamp(y_7, 0.0, 1.0) * 3.14159)))));
}
if ((l.kind == 2)) {
float k_11 = clamp(l.s, 0.0, 1.0);
float _e52 = noise((l.q * 80.0));
return ((vec3(0.8, 0.77, 0.7) * ((0.5 + (0.62 * sin(((3.14159 * pow(k_11, 0.45)) * 0.86)))) + (0.1 * k_11))) * (0.94 + (0.08 * _e52)));
}
float age = clamp(((a_4.laid - 1.0) * 0.4), 0.0, 1.0);
vec3 _e73 = sheet(l.q, a_4.id, ((f_5 / a_4.half_.y) * 0.5));
vec3 _e81 = paper(_e73, l.q, a_4.id, a_4.half_, exp((-(age) * 6.0)));
return (_e81 * (1.0 - (0.45 * l.s)));
}
bool changing(vec2 id_4, bool falls) {
bool local_11 = false;
bool local_12 = false;
vec2 _e7 = hash2_(((id_4 * 1.7) + vec2(3.0)));
float _e11 = _group_0_binding_0_fs.eye.x;
float n_8 = ((_e11 + floor((_e7.x * 7.0))) + 70.0);
float turn_1 = floor((n_8 / 7.0));
if (((n_8 - (7.0 * turn_1)) < 0.5)) {
if (!(!(falls))) {
vec2 _e40 = hash2_((vec2((turn_1 - 1.0), (_e7.y * 40.0)) + id_4));
local_12 = (_e40.y > 0.52);
} else {
local_12 = true;
}
bool _e45 = local_12;
local_11 = _e45;
} else {
local_11 = false;
}
bool _e47 = local_11;
return _e47;
}
Sheet slot(vec2 id_5, bool old) {
Sheet s_3 = Sheet(vec2(0.0), vec2(0.0), 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0);
bool local_13 = false;
vec2 _e7 = hash2_(((id_5 * 1.7) + vec2(3.0)));
vec2 _e13 = hash2_(((id_5 * 2.3) + vec2(11.0)));
float _e17 = _group_0_binding_0_fs.eye.x;
float n_9 = ((_e17 + floor((_e7.x * 7.0))) + 70.0);
float age_1 = (n_9 - (7.0 * floor((n_9 / 7.0))));
float turn_2 = (floor((n_9 / 7.0)) - (old ? 1.0 : 0.0));
float who = (((1100.0 + (turn_2 * 3.0)) + (4.0 * id_5.x)) + (5.0 * id_5.y));
vec2 _e55 = hash2_((vec2(turn_2, (_e7.y * 40.0)) + id_5));
vec2 at = vec2((((id_5.x + (0.5 * float((int(abs(id_5.y)) % 2)))) * 0.355) + ((_e55.x - 0.5) * 0.05)), (((id_5.y * 0.475) + 0.235) + ((_e55.y - 0.5) * 0.05)));
vec2 half_5 = (vec2(0.182, 0.26) * (0.9 + (0.2 * _e55.x)));
bool torn = (_e55.y > 0.52);
s_3 = Sheet(at, half_5, ((_e55.x - 0.5) * 0.1), who, ((-(age_1) * 2.0) + _e7.y), 9.0, 0.0, 0.0, _e55.x);
float _e114 = since();
if (old) {
float _e116 = s_3.z;
s_3.z = (_e116 - 14.0);
if ((age_1 < 0.5)) {
local_13 = torn;
} else {
local_13 = false;
}
bool _e124 = local_13;
if (_e124) {
s_3.fall = max((_e114 - 0.05), 0.001);
float _e131 = s_3.z;
s_3.z = (_e131 + 40.0);
}
Sheet _e134 = s_3;
return _e134;
}
if ((age_1 < 0.5)) {
float start = (torn ? 0.55 : 0.0);
s_3.laid = clamp(((_e114 - start) / 0.62), 0.0, 1.0);
float _e148 = s_3.laid;
if ((_e148 >= 1.0)) {
s_3.laid = (((1.0 + _e114) - start) - 0.62);
}
float _e158 = s_3.z;
s_3.z = (_e158 + 20.0);
} else {
float _e163 = _group_0_binding_0_fs.time;
float wind = (0.5 + (0.5 * sin(((_e163 * 2.1) + (_e7.x * 30.0)))));
float _e195 = _group_0_binding_0_fs.up.x;
float _e201 = _group_0_binding_0_fs.look.y;
s_3.lift = (((max((age_1 - 2.5), 0.0) * 0.02) * (0.75 + (0.5 * _e55.y))) + ((step(2.5, age_1) * ((0.012 * wind) + ((0.03 * _e195) * _e201))) * (0.4 + (0.2 * age_1))));
}
Sheet _e211 = s_3;
return _e211;
}
vec2 place_of(vec2 p_18, float row0_, int i_5) {
float row_2 = (row0_ + float((i_5 / 2)));
float odd = (0.5 * float((int(abs(row_2)) % 2)));
return vec2((ceil((((p_18.x / 0.355) - odd) - 0.69)) + float((i_5 % 2))), row_2);
}
vec3 street(vec2 p_19) {
Look top = Look(9.0, vec2(0.0), 0, 0.0);
Look next = Look(0.0, vec2(0.0), 0, 0.0);
Sheet a_5 = Sheet(vec2(0.0), vec2(1.0), 0.0, 0.0, -99.0, 9.0, 0.0, 0.0, 0.0);
Sheet b = Sheet(vec2(0.0), vec2(0.0), 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0);
vec2 over[4] = vec2[4](vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0));
bool local_14 = false;
vec2 found[6] = vec2[6](vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0));
int many = 0;
int i_6 = 0;
bool local_15 = false;
int i_7 = 0;
vec2 id_6 = vec2(0.0);
float shade = 0.0;
int i_8 = 0;
bool local_16 = false;
vec3 c_12 = vec3(0.0);
vec3 light = vec3(0.0);
float _e1 = px();
Look _e9 = top;
next = _e9;
Sheet _e24 = a_5;
b = _e24;
float row0_1 = ceil(((p_19.y - 0.565) / 0.475));
float _e33 = since();
bool fresh = (_e33 < 1.3);
if (fresh) {
float _e38 = since();
local_14 = (_e38 > 0.25);
} else {
local_14 = false;
}
bool _e42 = local_14;
int count = (fresh ? (_e42 ? 14 : 8) : 4);
if (fresh) {
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e76 = i_6;
i_6 = (_e76 + 1);
}
loop_init_5 = false;
int _e53 = i_6;
if ((_e53 < (count - 4))) {
} else {
break;
}
{
int _e57 = i_6;
vec2 _e58 = place_of(p_19, row0_1, _e57);
int _e59 = many;
if ((_e59 < 6)) {
int _e64 = i_6;
bool _e67 = changing(_e58, (_e64 > 3));
local_15 = _e67;
} else {
local_15 = false;
}
bool _e69 = local_15;
if (_e69) {
int _e70 = many;
found[_e70] = _e58;
int _e73 = many;
many = (_e73 + 1);
}
}
}
}
bool loop_init_6 = true;
while(true) {
if (!loop_init_6) {
int _e130 = i_7;
i_7 = (_e130 + 1);
}
loop_init_6 = false;
int _e80 = i_7;
int _e81 = many;
if ((_e80 < (4 + _e81))) {
} else {
break;
}
{
int _e85 = i_7;
bool old_3 = (_e85 > 3);
id_6 = vec2(0.0);
if (old_3) {
int _e90 = i_7;
vec2 _e94 = found[(_e90 - 4)];
id_6 = _e94;
} else {
int _e95 = i_7;
vec2 _e96 = place_of(p_19, row0_1, _e95);
id_6 = _e96;
}
vec2 _e97 = id_6;
Sheet _e98 = slot(_e97, old_3);
if ((_e98.laid <= 0.0)) {
if (!(old_3)) {
int _e103 = i_7;
over[_e103] = vec2(-99.0, 9.0);
}
continue;
}
Look _e108 = peek(p_19, _e98);
if (!(old_3)) {
int _e110 = i_7;
over[_e110] = vec2(_e98.z, _e108.d);
}
if ((_e108.d < (_e1 * 0.6))) {
float _e121 = a_5.z;
if ((_e98.z > _e121)) {
Sheet _e123 = a_5;
b = _e123;
Look _e124 = top;
next = _e124;
a_5 = _e98;
top = _e108;
} else {
float _e127 = b.z;
if ((_e98.z > _e127)) {
b = _e98;
next = _e108;
}
}
}
}
}
bool loop_init_7 = true;
while(true) {
if (!loop_init_7) {
int _e160 = i_8;
i_8 = (_e160 + 1);
}
loop_init_7 = false;
int _e136 = i_8;
if ((_e136 < 4)) {
} else {
break;
}
{
int _e139 = i_8;
float _e142 = over[_e139].x;
float _e144 = a_5.z;
if ((_e142 > (_e144 + 0.01))) {
float _e148 = shade;
int _e149 = i_8;
float _e152 = over[_e149].y;
shade = max(_e148, (lisse(0.022, 0.0, _e152) * 0.42));
}
}
}
float _e163 = a_5.z;
if ((_e163 > -90.0)) {
float _e169 = top.d;
local_16 = (_e169 < -(_e1));
} else {
local_16 = false;
}
bool full = local_16;
if (!(full)) {
float _e179 = b.z;
if ((_e179 > -90.0)) {
Look _e182 = next;
Sheet _e183 = b;
vec3 _e184 = face_of(_e182, _e183, _e1);
c_12 = _e184;
float _e186 = next.d;
if ((_e186 > -(_e1))) {
vec3 _e189 = bricks(p_19);
vec3 _e190 = c_12;
float _e192 = next.d;
float _e193 = covered(_e192);
c_12 = mix(_e189, _e190, _e193);
}
} else {
vec3 _e195 = bricks(p_19);
c_12 = _e195;
}
}
float _e197 = a_5.z;
if ((_e197 > -90.0)) {
vec3 _e200 = c_12;
Look _e201 = top;
Sheet _e202 = a_5;
vec3 _e203 = face_of(_e201, _e202, _e1);
float _e205 = top.d;
float _e206 = covered(_e205);
c_12 = mix(_e200, _e203, (full ? 1.0 : _e206));
}
vec3 _e210 = c_12;
float _e211 = shade;
c_12 = (_e210 * (1.0 - _e211));
vec2 lamp = (p_19 - vec2(-0.3, 0.62));
float _e235 = _group_0_binding_0_fs.beat;
light = (vec3(0.2, 0.22, 0.32) + ((vec3(1.1, 0.88000005, 0.59400004) * exp((-(dot(lamp, lamp)) * 1.15))) * (0.9 + (0.12 * _e235))));
vec3 _e243 = light;
vec4 _e246 = _group_0_binding_0_fs.accent;
vec4 _e250 = _group_0_binding_0_fs.second;
float _e254 = _group_0_binding_0_fs.time;
float _e265 = ratio();
float _e279 = _group_0_binding_0_fs.energy;
light = (_e243 + (((mix(_e246.xyz, _e250.xyz, (0.5 + (0.5 * sin((_e254 * 0.4))))) * 0.3) * exp((-(length((p_19 - vec2((_e265 * 0.45), -0.35)))) * 1.8))) * (0.5 + (0.8 * _e279))));
float _e288 = _group_0_binding_0_fs.time;
float _e296 = ratio();
float car = (((fract((_e288 * 0.045)) * 3.0) - 1.0) * _e296);
vec3 _e298 = light;
light = (_e298 + (vec3(0.42749998, 0.43199998, 0.45) * exp(-(pow((((p_19.x + (p_19.y * 0.35)) - car) * 2.6), 2.0)))));
vec3 _e317 = c_12;
vec3 _e318 = light;
return ((_e317 * _e318) * 1.15);
}
float seg(vec2 p_20, vec2 a_6, vec2 b_1) {
vec2 e_6 = (b_1 - a_6);
return length(((p_20 - a_6) - (e_6 * clamp((dot((p_20 - a_6), e_6) / dot(e_6, e_6)), 0.0, 1.0))));
}
vec3 hoarding(vec2 p_21) {
vec3 c_13 = vec3(0.0);
int l_1 = 0;
int i_9 = 0;
Sheet s_4 = Sheet(vec2(0.0), vec2(0.0), 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0);
vec3 face = vec3(0.0);
Sheet old_1 = Sheet(vec2(0.0), vec2(0.0), 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0);
bool local_17 = false;
float spot = 0.0;
int i_10 = 0;
int i_11 = 0;
float _e1 = px();
float _e2 = ratio();
vec2 half_6 = vec2(min(0.8, (_e2 * 0.44)), (min(0.8, (_e2 * 0.44)) / 2.2));
vec2 at_1 = (p_21 - vec2(0.0, 0.045));
float n_10 = _group_0_binding_0_fs.eye.x;
float _e22 = since();
int mode = (int(n_10) % 2);
float _e35 = _group_0_binding_0_fs.time;
vec3 _e38 = heaven(vec2(p_21.x, (p_21.y + 0.42)), (_e2 * 0.5), (_e35 * 0.02));
c_13 = _e38;
float _e40 = day();
float night_1 = (1.0 - _e40);
bool loop_init_8 = true;
while(true) {
if (!loop_init_8) {
int _e154 = l_1;
l_1 = (_e154 + 1);
}
loop_init_8 = false;
int _e45 = l_1;
if ((_e45 < 2)) {
} else {
break;
}
{
int _e48 = l_1;
float k_12 = float(_e48);
float x_5 = ((p_21.x * (7.0 - (2.5 * k_12))) + (13.0 * k_12));
float i_19 = floor(x_5);
vec2 _e63 = hash2_(vec2(i_19, (5.0 + k_12)));
float _e77 = band(_e63.y);
float _e83 = _group_0_binding_0_fs.look.y;
float tall_1 = (((-0.4 + (0.06 * (1.0 - k_12))) + ((0.2 * _e63.x) * _e63.x)) + (((0.04 * _e77) * _e83) * (1.0 - k_12)));
if ((p_21.y < tall_1)) {
vec2 g_5 = vec2((fract(x_5) * 8.0), (p_21.y * 60.0));
vec2 _e105 = hash2_(((floor(g_5) + vec2((i_19 * 9.0))) + vec2(k_12)));
float win = (((step(0.62, _e105.x) * step(abs((fract(g_5.x) - 0.5)), 0.28)) * step(abs((fract(g_5.y) - 0.5)), 0.28)) * night_1);
vec3 _e128 = air(0.06, 0.4);
float _e146 = band(_e105.y);
c_13 = (mix((_e128 * 0.55), vec3(0.05, 0.055, 0.075), (0.45 + (0.3 * k_12))) + ((vec3(1.0, 0.75, 0.42) * win) * (0.15 + (0.6 * _e146))));
}
}
}
vec3 _e156 = ambient();
vec3 _e159 = sunlight();
vec3 light_1 = ((_e156 * 1.15) + (_e159 * 0.65));
vec3 steel = (vec3(0.16, 0.18, 0.2) * (vec3(0.35) + light_1));
float under = (at_1.y + half_6.y);
bool loop_init_9 = true;
while(true) {
if (!loop_init_9) {
int _e205 = i_9;
i_9 = (_e205 + 1);
}
loop_init_9 = false;
int _e176 = i_9;
if ((_e176 < 3)) {
} else {
break;
}
{
int _e179 = i_9;
float x_6 = (((float(_e179) - 1.0) * half_6.x) * 0.66);
float d_7 = max((abs((p_21.x - x_6)) - 0.022), under);
vec3 _e193 = c_13;
float _e202 = covered(d_7);
c_13 = mix(_e193, (steel * (1.2 - (14.0 * abs((p_21.x - x_6))))), _e202);
}
}
float lattice = ((min(abs((fract(((p_21.x + p_21.y) * 7.0)) - 0.5)), abs((fract(((p_21.x - p_21.y) * 7.0)) - 0.5))) / 7.0) - 0.004);
vec3 _e230 = c_13;
float _e245 = covered(max(lattice, max((abs(p_21.x) - (half_6.x * 0.66)), max(under, (-(under) - 0.13)))));
c_13 = mix(_e230, (steel * 0.8), _e245);
float _e251 = box(at_1, (half_6 + vec2(0.02)), 0.004);
vec3 _e252 = c_13;
float _e263 = covered(_e251);
c_13 = mix(_e252, ((steel * 1.4) * (0.8 + (0.5 * step(0.0, at_1.y)))), _e263);
s_4 = Sheet(vec2(0.0), half_6, 0.0, n_10, 0.0, 9.0, 0.0, 0.0, 0.8);
float _e279 = box(at_1, half_6, 0.0);
if ((_e279 < 0.004)) {
float k_13 = floor(((((at_1.x / half_6.x) * 0.5) + 0.5) * 5.0));
float strip = fract(((((at_1.x / half_6.x) * 0.5) + 0.5) * 5.0));
Sheet _e302 = s_4;
old_1 = _e302;
old_1.id = (n_10 - 1.0);
if ((mode == 0)) {
s_4.laid = clamp(((_e22 - (0.3 * k_13)) / 0.55), 0.0, 1.0);
float _e319 = s_4.laid;
if ((_e319 >= 1.0)) {
s_4.laid = ((1.0 + _e22) - (0.3 * k_13));
}
Sheet _e328 = old_1;
Look _e329 = peek(at_1, _e328);
Sheet _e330 = old_1;
vec3 _e331 = face_of(_e329, _e330, _e1);
face = _e331;
Sheet _e332 = s_4;
Look _e333 = peek(at_1, _e332);
if ((_e333.d < 0.0)) {
float _e340 = s_4.laid;
local_17 = (_e340 > 0.0);
} else {
local_17 = false;
}
bool _e344 = local_17;
if (_e344) {
Sheet _e345 = s_4;
vec3 _e346 = face_of(_e333, _e345, _e1);
face = _e346;
} else {
vec3 _e347 = face;
float _e355 = s_4.laid;
face = (_e347 * (1.0 - ((0.35 * lisse(0.03, 0.0, _e333.d)) * step(0.001, _e355))));
}
} else {
s_4.lift = 0.0;
Sheet _e364 = s_4;
Look _e365 = peek(at_1, _e364);
Sheet _e366 = s_4;
vec3 _e367 = face_of(_e365, _e366, _e1);
face = _e367;
if ((_e22 < 1.7)) {
old_1.lift = (0.02 + (pow(_e22, 2.0) * 0.92));
Sheet _e377 = old_1;
Look _e378 = peek(at_1, _e377);
if ((_e378.d < 0.0)) {
Sheet _e382 = old_1;
vec3 _e383 = face_of(_e378, _e382, _e1);
face = _e383;
} else {
vec3 _e384 = face;
face = (_e384 * (1.0 - (0.45 * lisse(0.06, 0.0, _e378.d))));
}
}
}
vec3 _e394 = face;
face = (_e394 * (1.0 - (0.16 * lisse(0.01, 0.0, min(strip, (1.0 - strip))))));
bool loop_init_10 = true;
while(true) {
if (!loop_init_10) {
int _e462 = i_10;
i_10 = (_e462 + 1);
}
loop_init_10 = false;
int _e410 = i_10;
if ((_e410 < 4)) {
} else {
break;
}
{
int _e413 = i_10;
float x_7 = (((float(_e413) - 1.5) * half_6.x) * 0.5);
vec2 e_7 = (at_1 - vec2(x_7, half_6.y));
float _e424 = spot;
int _e443 = i_10;
float _e449 = band((0.12 + (0.2 * float(_e443))));
float _e455 = _group_0_binding_0_fs.look.y;
spot = (_e424 + ((exp((((-(e_7.x) * e_7.x) * 9.0) / (0.25 - (e_7.y * 1.6)))) * exp((e_7.y * 1.9))) * (0.62 + ((0.5 * _e449) * _e455))));
}
}
vec3 _e464 = c_13;
vec3 _e465 = face;
float _e472 = spot;
float _e484 = box(at_1, half_6, 0.0);
float _e485 = covered(_e484);
c_13 = mix(_e464, (_e465 * ((light_1 * 0.95) + (((vec3(1.0, 0.9, 0.72) * _e472) * 0.95) * (0.25 + (0.75 * night_1))))), _e485);
}
bool loop_init_11 = true;
while(true) {
if (!loop_init_11) {
int _e560 = i_11;
i_11 = (_e560 + 1);
}
loop_init_11 = false;
int _e489 = i_11;
if ((_e489 < 4)) {
} else {
break;
}
{
int _e492 = i_11;
float x_8 = (((float(_e492) - 1.5) * half_6.x) * 0.5);
vec2 e_8 = (at_1 - vec2(x_8, (half_6.y + 0.052)));
float _e511 = seg(e_8, vec2(0.0, 0.0), vec2(0.0, -0.04));
float arm = (_e511 - 0.004);
mat2x2 _e515 = rot(0.0);
float _e521 = box((_e515 * e_8), vec2(0.026, 0.01), 0.004);
vec3 _e522 = c_13;
float _e526 = covered(min(arm, _e521));
c_13 = mix(_e522, (steel * 1.6), _e526);
vec3 _e528 = c_13;
int _e534 = i_11;
float _e540 = band((0.12 + (0.2 * float(_e534))));
c_13 = (_e528 + ((((vec3(1.0, 0.88, 0.66) * night_1) * (0.5 + (0.5 * _e540))) * exp((-(length((e_8 + vec2(0.0, 0.014)))) * 42.0))) * 0.8));
}
}
float _e574 = box((at_1 + vec2(0.0, (half_6.y + 0.032))), vec2((half_6.x + 0.03), 0.007), 0.001);
float rail = max(((abs((fract((p_21.x * 12.0)) - 0.5)) / 12.0) - 0.0016), (abs(((at_1.y + half_6.y) - 0.01)) - 0.036));
vec3 _e595 = c_13;
float _e615 = covered(min(_e574, max(min(rail, (abs(((at_1.y + half_6.y) - 0.044)) - 0.0022)), ((abs(p_21.x) - half_6.x) - 0.03))));
c_13 = mix(_e595, (steel * 1.3), _e615);
vec3 _e617 = c_13;
vec3 _e621 = rained(_e617, vec2(p_21.x, p_21.y));
return _e621;
}
vec3 column(vec2 p_22) {
vec3 c_14 = vec3(0.0);
int i_12 = 0;
Sheet s_5 = Sheet(vec2(0.0), vec2(0.0), 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0);
Sheet old_2 = Sheet(vec2(0.0), vec2(0.0), 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0);
vec3 g_1 = vec3(0.0);
float _e1 = px();
float _e3 = day();
float night_2 = (1.0 - _e3);
vec3 _e6 = ambient();
vec3 _e9 = sunlight();
vec3 light_2 = ((_e6 * 1.1) + (_e9 * 0.55));
float _e21 = ratio();
float _e26 = _group_0_binding_0_fs.time;
vec3 _e29 = heaven(vec2((p_22.x * 0.9), (p_22.y + 0.24)), (_e21 * 0.5), (_e26 * 0.02));
c_14 = _e29;
float sk = (p_22.x * 5.0);
float i0_ = floor(sk);
vec2 _e37 = hash2_(vec2(i0_, 23.0));
float tall_2 = (-0.06 + (0.36 * _e37.x));
float base = (0.0 - p_22.y);
if ((p_22.y < tall_2)) {
vec2 g_6 = vec2((fract(sk) * 4.0), (p_22.y * 21.0));
vec2 _e60 = hash2_((floor(g_6) + vec2((i0_ * 7.0))));
float win_1 = (lisse(0.34, 0.24, abs((fract(g_6.x) - 0.5))) * lisse(0.38, 0.26, abs((fract(g_6.y) - 0.5))));
vec3 _e83 = hue(_e37.y);
vec3 _e89 = air(0.4, 0.5);
float _e92 = day();
vec3 _e99 = tint(_e60.y);
float _e107 = band(_e60.y);
c_14 = (mix((mix(vec3(0.46, 0.41, 0.36), _e83, 0.05) * light_2), (((_e89 * 0.6) * _e92) + (((mix(vec3(1.0, 0.74, 0.4), _e99, 0.35) * step(0.45, _e60.x)) * (0.12 + (0.9 * _e107))) * (0.15 + (0.85 * night_2)))), (win_1 * 0.8)) * 0.8);
vec3 _e124 = c_14;
vec3 _e127 = air(0.08, 0.5);
c_14 = mix(_e124, _e127, 0.32);
}
if ((p_22.y < (-0.415 + 0.09))) {
float y_8 = ((-0.415 + 0.09) - p_22.y);
float z_1 = (0.1 / (y_8 + 0.03));
vec2 g_7 = vec2(((p_22.x * z_1) * 3.0), (z_1 * 6.0));
vec2 cob = abs((fract(vec2(((g_7.x * 2.0) + (0.5 * floor((g_7.y * 2.0)))), (g_7.y * 2.0))) - vec2(0.5)));
float _e174 = noise((g_7 * 6.0));
c_14 = (((vec3(0.2, 0.19, 0.2) * (0.82 + (0.25 * _e174))) * (1.0 - ((0.35 * lisse(0.38, 0.48, max(cob.x, cob.y))) * lisse(0.0, 0.05, y_8)))) * (light_2 + (((vec3(1.0, 0.76, 0.46) * night_2) * 0.75) * exp(((-(p_22.x) * p_22.x) * 2.4)))));
vec3 _e212 = c_14;
vec3 _e216 = tint((0.5 + p_22.x));
float _e229 = _group_0_binding_0_fs.energy;
float _e236 = _group_0_binding_0_fs.land.w;
c_14 = (_e212 + (((((_e216 * night_2) * exp((-(abs(p_22.x)) * 2.0))) * 0.1) * (0.4 + _e229)) * (0.3 + _e236)));
}
bool loop_init_12 = true;
while(true) {
if (!loop_init_12) {
int _e297 = i_12;
i_12 = (_e297 + 1);
}
loop_init_12 = false;
int _e243 = i_12;
if ((_e243 < 9)) {
} else {
break;
}
{
int _e246 = i_12;
vec2 _e250 = hash2_(vec2(float(_e246), 61.0));
float _e254 = ratio();
vec2 at_2 = vec2((((_e250.x - 0.5) * _e254) * 1.05), (-0.24 + (0.26 * _e250.y)));
float d_8 = ((length((p_22 - at_2)) - 0.02) - (0.018 * _e250.y));
vec3 _e272 = c_14;
vec3 _e278 = hue(_e250.y);
float _e289 = band(_e250.x);
c_14 = (_e272 + (((mix(vec3(1.0, 0.72, 0.36), _e278, 0.45) * (lisse(0.004, -0.004, d_8) * 0.22)) * night_2) * (0.35 + (1.1 * _e289))));
}
}
float x_9 = (p_22.x / 0.33);
float foot = max((abs(p_22.x) - (0.33 * 1.07)), max(((p_22.y - -0.415) - 0.035), ((-0.415 - 0.035) - p_22.y)));
float shade_1 = lisse(0.55, 0.0, length(((p_22 - vec2(0.1, (-0.415 - 0.028))) * vec2(1.0, 7.0))));
if ((p_22.y < (-0.415 + 0.02))) {
vec3 _e333 = c_14;
c_14 = (_e333 * (1.0 - (0.6 * shade_1)));
}
float body_2 = max((abs(p_22.x) - 0.33), max((p_22.y - 0.33), (-0.415 - p_22.y)));
if ((body_2 < _e1)) {
float xx = clamp(x_9, -0.9999, 0.9999);
float _e356 = _group_0_binding_0_fs.time;
float _e362 = _group_0_binding_0_fs.time;
float an_3 = ((asin(xx) + (_e356 * 0.16)) + (0.1 * sin((_e362 * 0.31))));
float z_2 = sqrt((1.0 - (xx * xx)));
float arc = (an_3 * 0.33);
float pitch = ((TAU * 0.33) / 5.0);
float k_14 = floor((arc / pitch));
vec2 e_9 = vec2((arc - ((k_14 + 0.5) * pitch)), (p_22.y + 0.04));
float id_10 = (k_14 - (5.0 * floor((k_14 / 5.0))));
float _e397 = _group_0_binding_0_fs.eye.x;
float n_11 = ((_e397 + (id_10 * 3.0)) + 50.0);
float age_2 = (n_11 - (5.0 * floor((n_11 / 5.0))));
float turn_3 = floor((n_11 / 5.0));
float ff = (_e1 / max(z_2, 0.12));
s_5 = Sheet(vec2(0.0), vec2(0.196, 0.292), 0.0, ((turn_3 * 3.0) + (id_10 * 2.0)), 0.0, 9.0, 0.0, 0.0, fract(((id_10 * 0.37) + (turn_3 * 0.21))));
Sheet _e438 = s_5;
old_2 = _e438;
old_2.id = (((turn_3 - 1.0) * 3.0) + (id_10 * 2.0));
float _e465 = noise((vec2(arc, p_22.y) * 30.0));
g_1 = (mix(vec3(0.12, 0.22, 0.18), vec3(0.5, 0.46, 0.38), step(abs(e_9.y), 0.3)) * (0.85 + (0.2 * _e465)));
if ((age_2 < 0.5)) {
float _e475 = since();
s_5.laid = clamp(((_e475 - 0.15) / 0.75), 0.0, 1.0);
float _e484 = s_5.laid;
if ((_e484 >= 1.0)) {
float _e488 = since();
s_5.laid = (1.0 + _e488);
}
Sheet _e491 = old_2;
Look _e492 = peek(e_9, _e491);
vec3 _e493 = g_1;
Sheet _e494 = old_2;
vec3 _e495 = face_of(_e492, _e494, ff);
float _e497 = covered(_e492.d);
g_1 = mix(_e493, _e495, _e497);
} else {
if ((age_2 > 2.5)) {
float _e509 = _group_0_binding_0_fs.up.x;
s_5.lift = (((age_2 - 2.4) * 0.045) + (0.022 * _e509));
}
}
Sheet _e513 = s_5;
Look _e514 = peek(e_9, _e513);
float _e516 = s_5.laid;
if ((_e516 > 0.0)) {
vec3 _e519 = g_1;
Sheet _e529 = s_5;
vec3 _e530 = face_of(_e514, _e529, ff);
float _e532 = covered(_e514.d);
g_1 = mix((_e519 * (1.0 - (0.35 * lisse(0.02, 0.0, _e514.d)))), _e530, _e532);
}
float lamp_1 = (0.5 + (0.5 * z_2));
vec3 _e538 = g_1;
float _e551 = _group_0_binding_0_fs.beat;
g_1 = (_e538 * ((light_2 * (0.4 + (0.75 * z_2))) + (((((vec3(1.0, 0.84, 0.58) * night_2) * (0.55 + (0.2 * _e551))) * exp(((p_22.y - 0.33) * 1.1))) * lamp_1) * 1.15)));
vec3 _e569 = g_1;
float _e586 = day();
g_1 = (_e569 + ((vec3(0.080000006, 0.089999996, 0.1) * pow(max((1.0 - (abs((xx + 0.55)) * 3.0)), 0.0), 2.0)) * (0.3 + (0.7 * _e586))));
vec3 _e593 = c_14;
vec3 _e594 = g_1;
float _e595 = covered(body_2);
c_14 = mix(_e593, _e594, _e595);
}
vec3 green = vec3(0.075, 0.2, 0.155);
float lit_1 = (0.45 + (0.75 * sqrt(max((1.0 - ((x_9 * x_9) * 0.72)), 0.0))));
float _e622 = box((p_22 - vec2(0.0, 0.35)), vec2((0.33 * 1.13), 0.024), 0.006);
float yy = ((p_22.y - 0.374) / 0.15);
float dome = (max((length(vec2((p_22.x / (0.33 * 1.02)), yy)) - 1.0), -(yy)) * 0.15);
float _e646 = seg(p_22, vec2(0.0, 0.5), vec2(0.0, 0.545));
float tip = min((_e646 - 0.006), (length((p_22 - vec2(0.0, 0.52))) - 0.013));
float scale = (0.86 + (0.2 * step(0.5, fract((asin(clamp((p_22.x / (0.33 * sqrt(max((1.0 - (yy * yy)), 0.05)))), -1.0, 1.0)) * 5.0)))));
vec3 metal = (light_2 + ((vec3(1.0, 0.82, 0.55) * night_2) * 0.25));
vec3 _e687 = c_14;
float _e693 = covered(dome);
c_14 = mix(_e687, ((((green * scale) * lit_1) * metal) * 1.7), _e693);
vec3 _e695 = c_14;
float _e701 = covered(tip);
c_14 = mix(_e695, (vec3(0.78, 0.62, 0.26) * metal), _e701);
vec3 _e703 = c_14;
float _e716 = covered(_e622);
c_14 = mix(_e703, ((((green * 1.5) * lit_1) * metal) * (0.8 + (0.5 * step(0.35, p_22.y)))), _e716);
float bead = (length(vec2((fract((x_9 * 11.0)) - 0.5), (((p_22.y - 0.35) * 11.0) / 0.33))) - 0.27);
vec3 _e733 = c_14;
float _e746 = _group_0_binding_0_fs.subject.w;
float _e757 = _group_0_binding_0_fs.beat;
float _e767 = ink(bead, 0.06);
c_14 = mix(_e733, (vec3(1.0, 0.86, 0.55) * (0.35 + ((0.95 * step(0.5, fract(((floor((x_9 * 11.0)) * 0.5) + (_e746 * 0.5))))) * (0.4 + (0.6 * _e757))))), (_e767 * step(abs(x_9), 1.08)));
vec3 _e773 = c_14;
float _e778 = covered(foot);
c_14 = mix(_e773, (((green * 1.3) * lit_1) * metal), _e778);
vec3 _e780 = c_14;
vec3 _e781 = rained(_e780, p_22);
return _e781;
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec2 p = vec2(0.0);
vec3 c = vec3(0.0);
vec2 _e2 = centre(in_.uv);
p = _e2;
float _e6 = p.y;
p.y = -(_e6);
int _e11 = variant();
switch(_e11) {
case 1: {
vec2 _e12 = p;
vec3 _e13 = hoarding(_e12);
c = (_e13 * 1.35);
break;
}
case 2: {
vec2 _e16 = p;
vec3 _e23 = column(((_e16 * 1.1) + vec2(0.0, 0.035)));
c = (_e23 * 1.35);
break;
}
default: {
vec2 _e26 = p;
vec3 _e27 = street(_e26);
c = _e27;
break;
}
}
vec3 _e28 = c;
vec3 _e31 = film((_e28 * 1.2));
float _e34 = vignette(in_.uv, 0.3);
vec4 _e37 = dither((_e31 * _e34), in_.uv);
_fs2p_location0 = _e37;
return;
}
