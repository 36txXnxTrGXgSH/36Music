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
struct Place {
vec2 q;
float k;
};
struct View {
vec2 uv0_;
vec2 uv;
Place at;
vec4 f;
float m;
vec3 col;
float zoom;
vec2 shift;
float force;
};
struct Night {
vec3 amb;
vec3 glow;
float f;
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
uniform highp sampler2D _group_1_binding_0_fs;
uniform highp sampler2D _group_1_binding_1_fs;
uniform highp sampler2D _group_1_binding_2_fs;
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f_3 = (clamp(x, 0.0, 1.0) * 63.0);
uint i_6 = uint(f_3);
uint j_1 = min((i_6 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_6 / 4u)][(i_6 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j_1 / 4u)][(j_1 % 4u)];
return mix(_e19, _e28, fract(f_3));
}
float hash(vec2 p) {
uint h = 0u;
uvec2 q_4 = uvec2(ivec2(floor((p * 16.0))));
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
float noise(vec2 p_1) {
vec2 i_7 = floor(p_1);
vec2 f_4 = fract(p_1);
vec2 s_5 = ((f_4 * f_4) * (vec2(3.0) - (2.0 * f_4)));
float _e10 = hash(i_7);
float _e15 = hash((i_7 + vec2(1.0, 0.0)));
float _e22 = hash((i_7 + vec2(0.0, 1.0)));
float _e27 = hash((i_7 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_5.x), mix(_e22, _e27, s_5.x), s_5.y);
}
float fbm(vec2 q_1) {
vec2 p_2 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i = 0;
p_2 = q_1;
float _e9 = _group_0_binding_0_fs.shape.z;
int n_4 = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i;
i = (_e36 + 1);
}
loop_init = false;
int _e17 = i;
if ((_e17 < n_4)) {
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
vec3 hue(float h_1) {
return clamp((abs(((fract(vec3(h_1, (h_1 + 0.6667), (h_1 + 0.3333))) * 6.0) - vec3(3.0))) - vec3(1.0)), vec3(0.0), vec3(1.0));
}
vec4 dither(vec3 c_1, vec2 uv) {
vec2 _e4 = _group_0_binding_0_fs.size;
float _e8 = _group_0_binding_0_fs.time;
float _e11 = hash(((uv * _e4) + vec2(_e8)));
return vec4((c_1 + vec3(((_e11 - 0.5) / 255.0))), 1.0);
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
float px() {
float _e3 = _group_0_binding_0_fs.size.y;
return (1.0 / _e3);
}
float box(vec2 p_3, vec2 half_, float r) {
vec2 q_5 = ((abs(p_3) - half_) + vec2(r));
return ((length(max(q_5, vec2(0.0))) + min(max(q_5.x, q_5.y), 0.0)) - r);
}
float covered(float d) {
float _e4 = _group_0_binding_0_fs.size.y;
return clamp((0.5 - (d * _e4)), 0.0, 1.0);
}
vec2 hash2_(vec2 p_4) {
uint h_2 = 0u;
uvec2 q_6 = uvec2(ivec2(floor(((p_4 + vec2(0.5)) * 16.0))));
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
float slip(float a_2, float b, float x_1) {
float t_2 = clamp(((x_1 - a_2) / (b - a_2)), 0.0, 1.0);
return ((t_2 * t_2) * (3.0 - (2.0 * t_2)));
}
float zigzag(float x_2, float s_1) {
float i_8 = floor(x_2);
float _e4 = hash(vec2(i_8, s_1));
float _e8 = hash(vec2((i_8 + 1.0), s_1));
return (mix(_e4, _e8, (x_2 - i_8)) - 0.5);
}
Place place(vec2 uv_2, float aspect, float zoom, vec2 shift) {
bool local_2 = false;
vec2 p_11 = (((uv_2 - vec2(0.5)) / vec2(zoom)) + shift);
float _e10 = ratio();
if (!((aspect > _e10))) {
local_2 = (aspect < (_e10 * 0.62));
} else {
local_2 = true;
}
bool _e19 = local_2;
if (_e19) {
return Place((vec2(((p_11.x * _e10) / aspect), p_11.y) + vec2(0.5)), (1.0 / zoom));
}
return Place((vec2(p_11.x, ((p_11.y * aspect) / _e10)) + vec2(0.5)), ((aspect / _e10) / zoom));
}
float lod(vec2 size, float k_1) {
float _e7 = _group_0_binding_0_fs.size.y;
return max(log2(((size.y * k_1) / _e7)), 0.0);
}
float relay() {
bool local_3 = false;
float _e5 = _group_0_binding_0_fs.look.w;
float _e6 = slip(0.0, 1.0, _e5);
float _e10 = _group_0_binding_0_fs.look.w;
if ((_e10 < 1.0)) {
float _e18 = _group_0_binding_0_fs.drift.w;
local_3 = (_e18 > 5.5);
} else {
local_3 = false;
}
bool _e22 = local_3;
return (_e22 ? _e6 : 1.0);
}
float aspect_1() {
float _e3 = _group_0_binding_0_fs.photo.y;
float _e7 = _group_0_binding_0_fs.photo.x;
float _e8 = relay();
return mix(_e3, _e7, _e8);
}
vec4 contour(Place at) {
vec4 f = vec4(0.0);
vec2 q_7 = clamp(at.q, vec2(0.0), vec2(1.0));
vec4 _e10 = textureLod(_group_1_binding_2_fs, vec2(q_7), 0.0);
f = _e10;
float _e13 = f.x;
float _e19 = _group_0_binding_0_fs.photo.x;
f.x = (_e13 + length(((at.q - q_7) * vec2(_e19, 1.0))));
float _e27 = f.x;
f.x = (_e27 / at.k);
vec4 _e30 = f;
return _e30;
}
float inside(vec4 f_1) {
float _e4 = _group_0_binding_0_fs.subject.z;
return (_e4 * lisse(0.0025, -0.0025, f_1.x));
}
float turn(vec4 f_2) {
return fract(((atan(f_2.z, f_2.y) / TAU) + 1.0));
}
vec3 sparkle(vec2 uv_3) {
vec3 c_3 = vec3(0.0);
int l = 0;
float n = 0.0;
vec2 move = vec2(0.0);
float s_2 = 0.0;
float _e4 = _group_0_binding_0_fs.drift.z;
int kind_1 = int((_e4 + 0.5));
if ((kind_1 == 0)) {
return vec3(0.0);
}
float _e12 = ratio();
vec2 p_12 = (uv_3 * vec2(_e12, 1.0));
float _e21 = _group_0_binding_0_fs.bass;
float push = (1.0 + (0.6 * _e21));
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e334 = l;
l = (_e334 + 1);
}
loop_init_1 = false;
int _e28 = l;
if ((_e28 < 5)) {
} else {
break;
}
{
int _e31 = l;
float k_4 = float(_e31);
float z_1 = (0.5 + (0.28 * k_4));
n = (5.0 + (3.0 * k_4));
move = vec2(0.0);
s_2 = 0.0;
if ((kind_1 == 1)) {
float _e51 = _group_0_binding_0_fs.time;
float _e62 = _group_0_binding_0_fs.time;
move = ((vec2((0.012 * sin(((_e51 * 0.2) + k_4))), 0.012) * _e62) * z_1);
s_2 = 0.0016;
}
if ((kind_1 == 2)) {
float _e70 = _group_0_binding_0_fs.time;
float _e84 = _group_0_binding_0_fs.time;
move = (vec2((0.02 * sin(((_e70 * 0.3) + (k_4 * 2.0)))), (-0.1 * z_1)) * _e84);
s_2 = 0.003;
n = (6.0 + (4.0 * k_4));
}
if ((kind_1 == 4)) {
float _e95 = _group_0_binding_0_fs.time;
float _e107 = _group_0_binding_0_fs.time;
move = (vec2((0.03 * sin(((_e95 * 0.5) + k_4))), (0.12 * z_1)) * _e107);
s_2 = 0.002;
}
if ((kind_1 == 5)) {
float _e117 = _group_0_binding_0_fs.time;
move = ((vec2(0.01, 0.006) * _e117) * z_1);
s_2 = 0.0022;
}
if ((kind_1 == 3)) {
float _e143 = _group_0_binding_0_fs.time;
vec2 q_8 = (((p_12 + vec2((uv_3.y * 0.1), 0.0)) * vec2((38.0 + (14.0 * k_4)), (1.3 + (0.2 * k_4)))) + vec2((k_4 * 7.0), (-(_e143) * (1.9 + (0.5 * k_4)))));
float _e153 = hash(floor(q_8));
vec2 f_5 = (fract(q_8) - vec2(0.5));
vec3 _e158 = c_3;
float _e184 = band(((_e153 - 0.72) / 0.28));
float _e191 = _group_0_binding_0_fs.beat;
c_3 = (_e158 + (((((vec3(0.75, 0.85, 1.0) * step(0.72, _e153)) * lisse(0.1, 0.0, abs(f_5.x))) * lisse(0.32, 0.0, abs(f_5.y))) * 0.16) * ((0.45 + (1.3 * _e184)) + (0.35 * _e191))));
continue;
}
vec2 _e197 = move;
float _e199 = n;
vec2 q_9 = (((p_12 + _e197) * _e199) + vec2((k_4 * 17.3)));
vec2 id = floor(q_9);
float _e206 = hash(id);
if ((_e206 < ((kind_1 == 2) ? 0.6 : 0.35))) {
continue;
}
float _e216 = hash((id + vec2(4.0)));
vec2 o = ((vec2(_e206, _e216) - vec2(0.5)) * 0.6);
float _e229 = n;
float d_7 = (length(((fract(q_9) - vec2(0.5)) - o)) / _e229);
float _e231 = s_2;
float r_2 = (((_e231 * (0.5 + _e216)) * z_1) * push);
if ((d_7 > (r_2 * 9.0))) {
continue;
}
float v_3 = (lisse((r_2 * 1.3), (r_2 * 0.3), d_7) + (0.35 * exp(((-(d_7) / r_2) * 0.55))));
if ((kind_1 == 4)) {
vec3 _e255 = c_3;
vec4 _e262 = _group_0_binding_0_fs.accent;
float _e267 = band(_e216);
c_3 = (_e255 + (((mix(vec3(1.0, 0.45, 0.12), _e262.xyz, 0.25) * v_3) * (0.5 + (1.2 * _e267))) * (0.3 + uv_3.y)));
} else {
if ((kind_1 == 5)) {
vec3 _e280 = c_3;
vec4 _e283 = _group_0_binding_0_fs.accent;
float _e288 = _group_0_binding_0_fs.time;
float _e305 = band(_e216);
c_3 = (_e280 + (((_e283.xyz * v_3) * pow((0.5 + (0.5 * sin(((_e288 * (1.0 + (2.0 * _e216))) + (_e206 * 40.0))))), 3.0)) * (0.6 + (1.6 * _e305))));
} else {
vec3 _e312 = c_3;
float _e327 = band(_e216);
c_3 = (_e312 + (((vec3(1.0) * v_3) * ((kind_1 == 2) ? 0.6 : 0.34)) * (0.5 + (((kind_1 == 2) ? 0.8 : 1.3) * _e327))));
}
}
}
}
vec3 _e336 = c_3;
return _e336;
}
vec2 glitch(vec2 uv_4, float force) {
float _e4 = _group_0_binding_0_fs.time;
float t_3 = floor((_e4 * 14.0));
float _e11 = hash(vec2(t_3, 1.0));
float y_1 = floor((uv_4.y * (8.0 + (30.0 * _e11))));
float _e19 = hash(vec2(y_1, t_3));
float _e29 = hash(vec2(y_1, (t_3 + 5.0)));
return (uv_4 + vec2(((((_e19 - 0.5) * step((1.0 - (0.5 * force)), _e29)) * 0.22) * force), 0.0));
}
View view(vec2 uv0_, vec2 uv_5) {
float age = _group_0_binding_0_fs.look.z;
float force_1 = _group_0_binding_0_fs.look.y;
float _e20 = _group_0_binding_0_fs.bass;
float _e25 = _group_0_binding_0_fs.beat;
float zoom_2 = ((1.07 + (0.05 * min((age * 0.06), 1.0))) + (((0.02 * _e20) + (0.014 * _e25)) * force_1));
vec4 _e33 = _group_0_binding_0_fs.drift;
vec2 shift_1 = ((_e33.xy * 0.028) * (min((age * 0.05), 1.5) - 0.5));
float _e47 = _group_0_binding_0_fs.photo.x;
Place _e48 = place(uv_5, _e47, zoom_2, shift_1);
vec4 _e49 = contour(_e48);
vec4 _e52 = _group_0_binding_0_fs.accent;
vec4 _e56 = _group_0_binding_0_fs.second;
float _e58 = turn(_e49);
vec3 col_2 = mix(_e52.xyz, _e56.xyz, (1.0 - abs(((_e58 * 2.0) - 1.0))));
float _e67 = inside(_e49);
return View(uv0_, uv_5, _e48, _e49, _e67, col_2, zoom_2, shift_1, force_1);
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
bool local_4 = false;
float _e0 = bolt_age();
if ((_e0 > 0.7)) {
return 0.0;
}
if ((_e0 > 0.08)) {
local_4 = (_e0 < 0.13);
} else {
local_4 = false;
}
bool _e15 = local_4;
return (exp((-(_e0) * 7.0)) * (_e15 ? 0.35 : 1.0));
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
vec3 sunlight() {
float _e0 = high();
float warm = exp((-(max(_e0, 0.0)) * 3.4));
float _e16 = high();
float _e24 = _group_0_binding_0_fs.sky.y;
return ((mix(vec3(1.0, 0.95, 0.86), vec3(1.0, 0.56, 0.28), warm) * lisse(-0.1, 0.22, _e16)) * (1.0 - (0.88 * _e24)));
}
float limb(vec2 p_5, vec2 a_3, vec2 b_1, float r0_, float r1_) {
vec2 e_2 = (b_1 - a_3);
float t_4 = clamp((dot((p_5 - a_3), e_2) / max(dot(e_2, e_2), 1e-6)), 0.0, 1.0);
return (length(((p_5 - a_3) - (e_2 * t_4))) - mix(r0_, r1_, t_4));
}
float ink(float d_1, float w) {
return lisse(w, -(w), d_1);
}
float seg(vec2 p_6, vec2 a_4, vec2 b_2) {
vec2 e_3 = (b_2 - a_4);
return length(((p_6 - a_4) - (e_3 * clamp((dot((p_6 - a_4), e_3) / max(dot(e_3, e_3), 1e-6)), 0.0, 1.0))));
}
float bird(vec2 q_2, float flap) {
float x_4 = abs(q_2.x);
float _e13 = seg(vec2(x_4, q_2.y), vec2(0.0, 0.0), vec2(0.45, (0.3 * flap)));
float _e26 = seg(vec2(x_4, q_2.y), vec2(0.45, (0.3 * flap)), vec2(1.0, ((0.06 * flap) - 0.05)));
return min(_e13, _e26);
}
vec2 sun_at(float wide) {
float _e4 = _group_0_binding_0_fs.sky.x;
float _e10 = high();
return vec2((((_e4 - 0.5) * 3.2) * wide), ((_e10 * 0.56) + 0.03));
}
vec3 passing(vec3 c0_, vec2 d_2, float wide_1) {
vec3 c_5 = vec3(0.0);
bool local_5 = false;
bool local_6 = false;
bool local_7 = false;
float e = 0.0;
bool local_8 = false;
bool local_9 = false;
float k_2 = 9.0;
int i_1 = 0;
bool local_10 = false;
bool local_11 = false;
bool local_12 = false;
vec3 col = vec3(0.0);
bool local_13 = false;
bool local_14 = false;
int i_2 = 0;
bool local_15 = false;
c_5 = c0_;
float t_5 = _group_0_binding_0_fs.time;
float _e7 = px();
float _e8 = day();
float night = (1.0 - _e8);
float _e14 = _group_0_binding_0_fs.sky.y;
float clear = (1.0 - (0.85 * _e14));
if ((d_2.y < 0.0)) {
vec3 _e22 = c_5;
return _e22;
}
float n_5 = floor((t_5 / 34.0));
float _e28 = hash(vec2(n_5, 4.0));
float way = ((_e28 > 0.5) ? 1.0 : -1.0);
float _e36 = hash(vec2(n_5, 9.0));
float h_4 = (0.42 + (0.22 * _e36));
float x_5 = (((fract((t_5 / 34.0)) * 3.4) - 1.35) * wide_1);
mat2x2 _e50 = rot(-0.07);
vec2 q_10 = (_e50 * vec2(((d_2.x * way) - x_5), (d_2.y - h_4)));
vec3 _e58 = sunlight();
vec3 _e59 = ambient();
vec3 sun = (_e58 + (_e59 * 0.8));
if ((q_10.x < 0.0)) {
local_5 = (q_10.x > -1.5);
} else {
local_5 = false;
}
bool _e72 = local_5;
if (_e72) {
local_6 = (abs(q_10.y) < 0.05);
} else {
local_6 = false;
}
bool _e80 = local_6;
if (_e80) {
float old = -(q_10.x);
float _e88 = noise(vec2((d_2.x * 9.0), n_5));
float y_2 = (q_10.y + (((0.006 * (_e88 - 0.5)) * old) * 4.0));
float _e123 = noise(vec2((d_2.x * 40.0), (d_2.y * 90.0)));
float k_5 = (((lisse((0.0025 + (0.012 * old)), 0.0, abs((abs(y_2) - 0.0028))) * exp((-(old) * 2.0))) * lisse(0.035, 0.07, old)) * (0.6 + (0.4 * _e123)));
vec3 _e129 = c_5;
c_5 = mix(_e129, ((sun * 0.95) + vec3(0.02)), ((k_5 * 0.6) * clear));
}
if ((abs(q_10.x) < 0.06)) {
local_7 = (abs(q_10.y) < 0.03);
} else {
local_7 = false;
}
bool _e150 = local_7;
if (_e150) {
vec2 a_8 = (q_10 / vec2(0.03));
float _e162 = limb(a_8, vec2(-0.85, 0.0), vec2(0.95, 0.0), 0.085, 0.1);
e = _e162;
float _e164 = e;
float _e173 = limb(a_8, vec2(0.15, 0.0), vec2(-0.42, -0.4), 0.07, 0.03);
e = min(_e164, _e173);
float _e175 = e;
float _e184 = limb(a_8, vec2(0.15, 0.02), vec2(-0.22, 0.28), 0.045, 0.02);
e = min(_e175, _e184);
float _e186 = e;
float _e195 = limb(a_8, vec2(-0.75, 0.04), vec2(-1.0, 0.36), 0.06, 0.03);
e = min(_e186, _e195);
vec3 _e197 = c_5;
vec3 _e202 = ambient();
vec3 _e203 = sunlight();
float _e214 = e;
float _e217 = ink(_e214, (_e7 / 0.03));
c_5 = mix(_e197, ((vec3(0.86, 0.88, 0.92) * (_e202 + (_e203 * 0.7))) * (0.85 + (0.5 * a_8.y))), (_e217 * clear));
}
float _e223 = _group_0_binding_0_fs.shape.w;
float blink = exp((-(_e223) * 7.0));
vec3 _e228 = c_5;
c_5 = (_e228 + (((((vec3(1.0, 0.16, 0.1) * exp((-(length((q_10 + vec2(0.012, 0.012)))) * 240.0))) + (vec3(0.2, 1.0, 0.4) * exp((-(length((q_10 - vec2(0.004, 0.009)))) * 260.0)))) + (((vec3(1.0) * exp((-(length((q_10 + vec2(0.028, -0.004)))) * 170.0))) * blink) * 1.8)) * (0.15 + night)) * clear));
if ((night < 0.7)) {
float _e286 = _group_0_binding_0_fs.sky.z;
local_8 = (_e286 < 0.4);
} else {
local_8 = false;
}
bool _e290 = local_8;
if (_e290) {
float m = floor((t_5 / 23.0));
float _e296 = hash(vec2(m, 14.0));
float side_2 = ((_e296 > 0.4) ? 1.0 : -1.0);
float _e312 = hash(vec2(m, 19.0));
vec2 at_3 = vec2((((fract((t_5 / 23.0)) * 3.2) - 1.6) * wide_1), ((0.26 + (0.2 * _e312)) + (0.03 * sin((t_5 * 0.7)))));
vec2 e_4 = (vec2((d_2.x * side_2), d_2.y) - at_3);
if ((abs((e_4.x + 0.1)) < 0.24)) {
local_9 = (abs(e_4.y) < 0.13);
} else {
local_9 = false;
}
bool _e342 = local_9;
if (_e342) {
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e428 = i_1;
i_1 = (_e428 + 1);
}
loop_init_2 = false;
int _e347 = i_1;
if ((_e347 < 7)) {
} else {
break;
}
{
int _e350 = i_1;
float z_2 = float(((_e350 + 1) / 2));
int _e360 = i_1;
int _e372 = i_1;
int _e378 = i_1;
vec2 o_1 = (vec2((-0.04 * z_2), ((0.021 * z_2) * (((_e360 % 2) == 0) ? 1.0 : -1.0))) + (0.005 * vec2(sin(((t_5 * 1.3) + float(_e372))), cos(((t_5 * 1.1) + (float(_e378) * 2.0))))));
float s_6 = (0.0155 - (0.001 * z_2));
vec2 a_9 = ((e_4 - o_1) / vec2(s_6));
if ((abs(a_9.x) < 1.3)) {
local_10 = (abs(a_9.y) < 0.8);
} else {
local_10 = false;
}
bool _e406 = local_10;
if (_e406) {
float _e407 = k_2;
int _e410 = i_1;
float _e417 = _group_0_binding_0_fs.beat;
float _e422 = bird(a_9, sin((((t_5 * 7.5) + (float(_e410) * 1.1)) + (2.0 * _e417))));
k_2 = min(_e407, ((_e422 - 0.085) * s_6));
}
}
}
vec3 _e430 = c_5;
vec3 _e435 = ambient();
float _e439 = k_2;
float _e440 = ink(_e439, _e7);
c_5 = mix(_e430, (vec3(0.05, 0.055, 0.08) + (_e435 * 0.12)), (_e440 * (1.0 - night)));
}
}
{
float m_1 = floor(((t_5 / 97.0) + 0.35));
float a_10 = fract(((t_5 / 97.0) + 0.35));
vec2 at_4 = vec2((((a_10 * 2.9) - 1.45) * wide_1), ((0.34 + (0.1 * sin(((a_10 * 5.0) + m_1)))) + (0.004 * sin((t_5 * 0.8)))));
vec2 e_5 = ((d_2 - at_4) / vec2(0.06));
if ((abs(e_5.x) < 1.2)) {
local_11 = (e_5.y > -1.9);
} else {
local_11 = false;
}
bool _e489 = local_11;
if (_e489) {
local_12 = (e_5.y < 1.2);
} else {
local_12 = false;
}
bool _e496 = local_12;
if (_e496) {
float r_3 = length(e_5);
float env = min((r_3 - 1.0), max(((abs(e_5.x) - 0.32) - (0.62 * (e_5.y + 1.12))), max((e_5.y + 0.45), (-(e_5.y) - 1.1))));
float stripe = floor(((asin(clamp((e_5.x / max(sqrt(max((1.0 - (e_5.y * e_5.y)), 0.05)), 0.2)), -1.0, 1.0)) * 2.9) + 0.5));
vec4 _e551 = _group_0_binding_0_fs.accent;
col = mix(vec3(0.92, 0.84, 0.66), mix(vec3(0.85, 0.2, 0.16), _e551.xyz, 0.3), step(0.5, fract(((stripe * 0.5) + 0.25))));
vec3 _e564 = col;
vec3 _e565 = ambient();
vec3 _e568 = sunlight();
vec2 _e572 = sun_at(wide_1);
col = (_e564 * (((_e565 * 1.1) + (_e568 * (0.65 + ((0.35 * e_5.x) * sign((_e572.x - at_4.x)))))) * (1.05 - (0.25 * r_3))));
vec3 _e588 = col;
float _e595 = _group_0_binding_0_fs.bass;
col = (_e588 + (((vec3(1.0, 0.55, 0.2) * _e595) * exp((-(length((e_5 - vec2(0.0, -0.9)))) * 1.7))) * (0.25 + (0.9 * night))));
vec3 _e613 = c_5;
vec3 _e614 = col;
float _e617 = ink(env, (_e7 / 0.06));
c_5 = mix(_e613, _e614, (_e617 * clear));
float _e628 = box((e_5 - vec2(0.0, -1.55)), vec2(0.17, 0.12), 0.03);
float ropes = max(min((abs(((abs(e_5.x) - 0.24) + (0.12 * (-1.1 - e_5.y)))) - 0.012), 9.0), max((e_5.y + 1.1), (-1.45 - e_5.y)));
vec3 _e652 = c_5;
vec3 _e657 = ambient();
vec3 _e658 = sunlight();
float _e667 = _group_0_binding_0_fs.bass;
float _e672 = ink(_e628, (_e7 / 0.06));
float _e675 = ink(ropes, (_e7 / 0.06));
c_5 = mix(_e652, ((vec3(0.34, 0.21, 0.12) * (_e657 + _e658)) + (vec3(0.25, 0.12, 0.04) * _e667)), (max(_e672, (_e675 * 0.7)) * clear));
vec3 _e681 = c_5;
float _e702 = _group_0_binding_0_fs.bass;
c_5 = (_e681 + (((vec3(1.0, 0.62, 0.22) * exp((-(length(((e_5 - vec2(0.0, -1.25)) * vec2(3.6, 1.5)))) * 3.2))) * _e702) * 1.5));
}
}
if ((night > 0.3)) {
local_13 = (clear > 0.3);
} else {
local_13 = false;
}
bool _e714 = local_13;
if (_e714) {
float b_5 = _group_0_binding_0_fs.subject.w;
vec2 _e721 = hash2_(vec2(b_5, 21.0));
if ((_e721.x > 0.62)) {
float _e730 = _group_0_binding_0_fs.shape.w;
local_14 = (_e730 < 0.8);
} else {
local_14 = false;
}
bool _e734 = local_14;
if (_e734) {
float _e743 = hash(vec2(b_5, 33.0));
vec2 a_11 = vec2((((_e721.y - 0.5) * 1.8) * wide_1), (0.4 + (0.28 * _e743)));
vec2 dir = normalize(vec2(((_e721.y < 0.5) ? 1.0 : -1.0), -0.42));
vec2 e_6 = (d_2 - a_11);
float l_3 = dot(e_6, dir);
float _e763 = _group_0_binding_0_fs.shape.w;
float head = (0.55 * (1.0 - exp((-(_e763) * 5.0))));
float k_6 = ((clamp((((l_3 - head) + 0.22) / 0.22), 0.0, 1.0) * step(l_3, head)) * step(0.0, l_3));
vec3 _e785 = c_5;
float _e805 = _group_0_binding_0_fs.shape.w;
c_5 = (_e785 + (((((((vec3(0.85, 0.93, 1.0) * k_6) * k_6) * lisse(0.003, 0.0, abs(dot(e_6, vec2(-(dir.y), dir.x))))) * exp((-(_e805) * 3.0))) * 1.8) * night) * clear));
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
int _e1001 = i_2;
i_2 = (_e1001 + 1);
}
loop_init_3 = false;
int _e844 = i_2;
if ((_e844 < 3)) {
} else {
break;
}
{
int _e847 = i_2;
float k_7 = (b_5 - float(_e847));
float _e853 = _group_0_binding_0_fs.shape.w;
int _e854 = i_2;
float age_1 = (_e853 + (per * float(_e854)));
vec2 _e860 = hash2_(vec2(k_7, 51.0));
if (!((_e860.x < 0.35))) {
local_15 = (age_1 > 1.7);
} else {
local_15 = true;
}
bool _e870 = local_15;
if (_e870) {
continue;
}
float _e873 = hash(vec2(k_7, 61.0));
vec2 at_5 = vec2((((_e873 - 0.5) * 1.5) * wide_1), (0.36 + (0.24 * _e860.y)));
vec2 e_7 = ((d_2 - at_5) + vec2(0.0, ((0.055 * age_1) * age_1)));
float l_4 = length(e_7);
float r_4 = ((0.14 + (0.08 * _e860.x)) * (1.0 - exp((-(age_1) * 3.4))));
if ((l_4 > (r_4 + 0.06))) {
continue;
}
float m_2 = (22.0 + floor((_e860.y * 14.0)));
float g_1 = ((atan(e_7.y, e_7.x) / TAU) * m_2);
float o_2 = ((((fract(g_1) - 0.5) / m_2) * TAU) * l_4);
float sz = (0.0026 * (1.0 - (age_1 * 0.4)));
vec3 _e940 = hue(fract(((k_7 * 0.37) + (_e860.y * 0.2))));
vec3 col_3 = mix(_e940, vec3(1.0, 0.92, 0.75), 0.25);
float tail = (lisse((r_4 - (0.07 * exp(-(age_1)))), r_4, l_4) * step(l_4, (r_4 + 0.004)));
vec3 _e957 = c_5;
c_5 = (_e957 + (((((col_3 * ((lisse((sz * 1.6), 0.0, length(vec2(o_2, (l_4 - r_4)))) * 1.6) + ((lisse((sz * 1.5), 0.0, abs(o_2)) * tail) * 0.7))) * exp((-(age_1) * 1.5))) * full) * night) + (((((col_3 * exp((-(l_4) * 9.0))) * exp((-(age_1) * 6.0))) * 0.22) * full) * night)));
}
}
}
}
vec3 _e1003 = c_5;
return _e1003;
}
vec3 air(float y, float side) {
vec3 c_6 = vec3(0.0);
float k_8 = pow(clamp((1.0 - y), 0.0, 1.0), 2.2);
float _e9 = day();
float _e10 = dusk();
c_6 = mix(mix(vec3(0.013, 0.024, 0.075), vec3(0.07, 0.092, 0.2), k_8), mix(vec3(0.12, 0.35, 0.78), vec3(0.6, 0.81, 0.96), k_8), _e9);
float _e34 = _group_0_binding_0_fs.sky.x;
float morning = step(_e34, 0.5);
vec3 low = mix(vec3(0.98, 0.45, 0.2), vec3(1.0, 0.62, 0.42), morning);
vec3 mid = mix(vec3(0.55, 0.24, 0.42), vec3(0.66, 0.48, 0.62), morning);
vec3 _e55 = c_6;
vec3 _e56 = c_6;
c_6 = mix(_e55, mix(mix(_e56, mid, 0.55), low, ((k_8 * k_8) * (0.45 + (0.55 * side)))), (_e10 * lisse(1.25, 0.1, y)));
vec3 _e71 = c_6;
float g_2 = dot(_e71, vec3(0.3, 0.59, 0.11));
vec3 _e77 = c_6;
float _e90 = _group_0_binding_0_fs.sky.y;
return mix(_e77, (vec3(0.9, 0.97, 1.06) * ((g_2 * 0.62) + 0.012)), (_e90 * 0.92));
}
vec2 moon_at(float wide_2) {
float _e4 = _group_0_binding_0_fs.sky.x;
float h_5 = (fract((_e4 + 0.5)) - 0.5);
float _e13 = high();
return vec2(((h_5 * 2.6) * wide_2), ((-(_e13) * 0.42) + 0.03));
}
float bolt(vec2 d_3, float wide_3) {
bool local_16 = false;
float e_1 = 0.0;
float _e2 = bolt_age();
if (!((_e2 > 0.55))) {
local_16 = (d_3.y < 0.0);
} else {
local_16 = true;
}
bool _e12 = local_16;
if (_e12) {
return 0.0;
}
float _e17 = _group_0_binding_0_fs.sky.w;
float n_6 = floor(_e17);
vec2 _e21 = hash2_(vec2(n_6, 3.0));
float x_6 = (((_e21.x - 0.5) * 1.7) * wide_3);
float _e31 = zigzag((d_3.y * 6.0), n_6);
float _e40 = zigzag((d_3.y * 23.0), (n_6 + 1.0));
float a_12 = ((x_6 + (0.16 * _e31)) + (0.05 * _e40));
e_1 = abs((d_3.x - a_12));
float y_3 = (0.3 + (0.25 * _e21.y));
if ((d_3.y < y_3)) {
float _e55 = e_1;
float _e72 = zigzag((d_3.y * 19.0), (n_6 + 2.0));
e_1 = min(_e55, (abs((((d_3.x - a_12) - (((y_3 - d_3.y) * (_e21.x - 0.35)) * 1.5)) - (0.06 * _e72))) * 1.7));
}
float _e80 = e_1;
float _e84 = e_1;
float _e92 = e_1;
float _e100 = flash();
return (((lisse(0.0042, 0.0008, _e80) + (0.35 * exp((-(_e84) * 55.0)))) + (0.1 * exp((-(_e92) * 9.0)))) * _e100);
}
vec3 heaven(vec2 d_4, float wide_4, float run) {
vec3 c_7 = vec3(0.0);
bool local_17 = false;
float y_4 = max(d_4.y, 0.0);
vec2 _e6 = sun_at(wide_4);
float to_sun = length((d_4 - _e6));
float side_3 = exp(((-(abs((d_4.x - _e6.x))) * 1.1) / max(wide_4, 0.3)));
vec3 _e20 = air(y_4, side_3);
c_7 = _e20;
float _e22 = day();
float night_1 = (1.0 - _e22);
float _e28 = _group_0_binding_0_fs.sky.y;
float clear_1 = (1.0 - _e28);
if ((night_1 > 0.05)) {
local_17 = (clear_1 > 0.05);
} else {
local_17 = false;
}
bool _e38 = local_17;
if (_e38) {
vec2 q_11 = ((d_4 * 46.0) + vec2((run * 0.15), 0.0));
vec2 id_1 = floor(q_11);
vec2 _e47 = hash2_(id_1);
if ((_e47.x > 0.8)) {
vec2 _e54 = hash2_((id_1 + vec2(5.0)));
vec2 o_3 = ((_e54 - vec2(0.5)) * 0.6);
vec3 _e60 = c_7;
float _e81 = _group_0_binding_0_fs.time;
float _e99 = band(_e47.y);
c_7 = (_e60 + (((((((vec3(0.8, 0.88, 1.0) * lisse((0.02 + (0.09 * _e47.y)), 0.0, length(((fract(q_11) - vec2(0.5)) - o_3)))) * (0.45 + (0.55 * sin(((_e81 * (1.0 + (2.0 * _e47.y))) + (_e47.x * 90.0)))))) * (0.35 + (0.75 * _e99))) * night_1) * night_1) * clear_1) * lisse(0.02, 0.35, y_4)));
}
}
vec3 _e113 = sunlight();
vec3 _e114 = c_7;
float _e123 = high();
float _e135 = high();
c_7 = mix(_e114, mix(vec3(1.12, 1.04, 0.74), vec3(1.15, 0.58, 0.26), exp((-(max(_e123, 0.0)) * 3.4))), ((lisse(0.041, 0.036, to_sun) * clear_1) * lisse(-0.1, 0.05, _e135)));
vec3 _e141 = c_7;
float _e158 = _group_0_binding_0_fs.beat;
c_7 = (_e141 + (((_e113 * ((0.3 * exp((-(to_sun) * 5.0))) + (0.16 * exp((-(to_sun) * 1.6))))) * (1.0 + (0.08 * _e158))) * clear_1));
vec2 _e166 = moon_at(wide_4);
vec2 m_3 = (d_4 - _e166);
float l_5 = length(m_3);
if ((l_5 < 0.6)) {
float bite = length((m_3 - vec2(0.02, 0.012)));
float face = (lisse(0.044, 0.041, l_5) * lisse(0.03, 0.04, (bite + 0.004)));
vec3 _e185 = c_7;
float _e192 = noise((m_3 * 70.0));
float _e210 = _group_0_binding_0_fs.sky.y;
c_7 = (_e185 + (((vec3(0.95, 0.93, 0.84) * ((face * (0.8 + (0.2 * _e192))) + (0.13 * exp((-(l_5) * 9.0))))) * night_1) * (1.0 - (0.85 * _e210))));
}
float _e230 = _group_0_binding_0_fs.time;
vec2 q_12 = (((vec2(d_4.x, 0.0) / vec2((0.42 + y_4))) * 1.05) + vec2(((run * 0.35) + (_e230 * 0.014)), (y_4 * 3.4)));
float _e243 = fbm(((q_12 * 1.35) + vec2(5.0)));
float _e247 = _group_0_binding_0_fs.sky.y;
float cover = mix(0.66, 0.3, _e247);
float _e259 = _group_0_binding_0_fs.sky.y;
float k_9 = (lisse(cover, (cover + 0.22), _e243) * lisse(0.0, 0.1, ((y_4 + 0.02) + (0.1 * _e259))));
if ((k_9 > 0.0)) {
float _e282 = noise((((q_12 * 2.7) + (normalize(((_e6 - d_4) + vec2(0.001))) * 0.22)) + vec2(5.0)));
float lit = clamp((0.62 + ((_e243 - _e282) * 0.9)), 0.0, 1.3);
float _e299 = day();
vec3 g_3 = mix(vec3(0.045, 0.054, 0.09), vec3(0.93, 0.95, 0.99), _e299);
float _e305 = day();
float _e314 = _group_0_binding_0_fs.sky.y;
float _e318 = _group_0_binding_0_fs.sky.z;
vec3 body_1 = mix(g_3, (vec3(0.42, 0.46, 0.53) * (0.1 + (0.9 * _e305))), (_e314 * (0.55 + (0.45 * _e318))));
vec3 _e325 = c_7;
float _e334 = dusk();
vec3 _e338 = air(0.0, side_3);
float _e339 = dusk();
c_7 = mix(_e325, (((body_1 * (0.62 + (0.46 * lit))) + (((_e113 * 0.35) * lit) * _e334)) + ((_e338 * _e339) * 0.35)), (k_9 * 0.94));
}
float _e347 = bolt(d_4, wide_4);
vec3 _e348 = c_7;
float _e361 = flash();
float _e369 = _group_0_binding_0_fs.sky.w;
vec2 _e373 = hash2_(vec2(floor(_e369), 3.0));
return ((_e348 + ((vec3(0.8, 0.86, 1.0) * _e347) * 1.3)) + ((vec3(0.42, 0.48, 0.7) * _e361) * (0.22 + ((0.45 * k_9) * exp((-(abs((d_4.x - (((_e373.x - 0.5) * 1.7) * wide_4)))) * 1.4))))));
}
float city(float x_3, float n_1, float seed) {
float i_9 = floor((x_3 * n_1));
vec2 _e6 = hash2_(vec2(i_9, seed));
return ((_e6.x * _e6.x) * step(0.25, _e6.y));
}
int chosen(float n_2, float who, bool seated) {
vec2 _e11 = hash2_(vec2(((n_2 * 3.0) + (who * 17.0)), (who + 5.0)));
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
Pose stance(int n_3, float swing) {
switch(n_3) {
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
Pose between(Pose a_5, Pose b_3, float t_1) {
return Pose(mix(a_5.hip, b_3.hip, t_1), mix(a_5.neck, b_3.neck, t_1), mix(a_5.head, b_3.head, t_1), mix(a_5.e1_, b_3.e1_, t_1), mix(a_5.h1_, b_3.h1_, t_1), mix(a_5.e2_, b_3.e2_, t_1), mix(a_5.h2_, b_3.h2_, t_1), mix(a_5.k1_, b_3.k1_, t_1), mix(a_5.f1_, b_3.f1_, t_1), mix(a_5.k2_, b_3.k2_, t_1), mix(a_5.f2_, b_3.f2_, t_1), mix(a_5.wide, b_3.wide, t_1));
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
vec3 part(vec3 c_8, float d_5, vec3 col_1, Lit l_1) {
float _e5 = ink(d_5, l_1.f);
if ((_e5 <= 0.0)) {
return c_8;
}
float e_8 = lisse(-0.034, 0.0, d_5);
return mix(c_8, (col_1 * ((l_1.base * (1.06 - (0.42 * e_8))) + ((l_1.rim * e_8) * e_8))), _e5);
}
float joined(float a_6, float b_4, float k_3) {
float h_6 = (max((k_3 - abs((a_6 - b_4))), 0.0) / k_3);
return (min(a_6, b_4) - (((h_6 * h_6) * k_3) * 0.25));
}
vec3 person(vec3 c0_1, vec2 p_7, vec2 at_1, float s_3, int who_2, float side_1, bool seated_1, vec3 light, vec3 rim) {
vec2 q_3 = vec2(0.0);
bool local_18 = false;
bool local_19 = false;
Pose j = Pose(vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), 0.0);
vec3 c_9 = vec3(0.0);
q_3 = ((p_7 - at_1) / vec2(s_3));
float _e14 = q_3.x;
q_3.x = (_e14 * side_1);
float _e17 = q_3.x;
if (!((abs(_e17) > 0.72))) {
float _e25 = q_3.y;
local_18 = (_e25 < -0.35);
} else {
local_18 = true;
}
bool _e29 = local_18;
if (!(_e29)) {
float _e34 = q_3.y;
local_19 = (_e34 > 1.22);
} else {
local_19 = true;
}
bool _e38 = local_19;
if (_e38) {
return c0_1;
}
float w_1 = float(who_2);
float _e43 = _group_0_binding_0_fs.subject.w;
float _e47 = _group_0_binding_0_fs.shape.w;
float _e61 = _group_0_binding_0_fs.energy;
float swing_1 = (sin(((3.14159 * (_e43 + min((_e47 * 2.0), 1.0))) + (w_1 * 1.6))) * (0.35 + (0.65 * min((_e61 * 1.6), 1.0))));
float _e71 = since();
float t_6 = clamp((((_e71 - 0.25) - (0.55 * w_1)) / 1.1), 0.0, 1.0);
float _e85 = _group_0_binding_0_fs.eye.x;
float n_7 = (_e85 + w_1);
int _e92 = chosen(floor(((n_7 - 1.0) * 0.5)), w_1, seated_1);
int _e96 = chosen(floor((n_7 * 0.5)), w_1, seated_1);
Pose _e97 = stance(_e96, swing_1);
j = _e97;
if ((t_6 < 1.0)) {
float e_9 = ((t_6 * t_6) * (3.0 - (2.0 * t_6)));
Pose _e107 = stance(_e92, swing_1);
Pose _e108 = j;
Pose _e109 = between(_e107, _e108, e_9);
j = _e109;
float _e112 = j.neck.y;
j.neck.y = (_e112 + (0.02 * sin((3.14159 * e_9))));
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
Lit lit_1 = Lit(light, rim, (_e159 / s_3));
c_9 = c0_1;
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
vec3 _e230 = c_9;
vec2 _e231 = q_3;
vec2 _e233 = j.f2_;
vec2 _e235 = j.f2_;
float _e242 = limb(_e231, _e233, (_e235 + vec2(0.04, -0.006)), 0.03, 0.022);
vec3 _e247 = part(_e230, _e242, vec3(0.24, 0.17, 0.14), lit_1);
c_9 = _e247;
vec3 _e248 = c_9;
vec2 _e249 = q_3;
vec2 _e251 = j.f1_;
vec2 _e253 = j.f1_;
float _e255 = j.wide;
float _e266 = limb(_e249, _e251, (_e253 + vec2(((_e255 < 0.06) ? 0.04 : -0.036), -0.006)), 0.03, 0.022);
vec3 _e271 = part(_e248, _e266, vec3(0.24, 0.17, 0.14), lit_1);
c_9 = _e271;
vec3 _e272 = c_9;
vec2 _e273 = q_3;
vec2 _e275 = j.hip;
vec2 _e278 = j.k2_;
float _e281 = limb(_e273, (_e275 - half_1), _e278, 0.062, 0.044);
vec2 _e282 = q_3;
vec2 _e284 = j.k2_;
vec2 _e286 = j.f2_;
float _e289 = limb(_e282, _e284, _e286, 0.044, 0.027);
float _e291 = joined(_e281, _e289, 0.02);
vec3 _e295 = part(_e272, _e291, (_e158.legs * 0.86), lit_1);
c_9 = _e295;
vec3 _e296 = c_9;
vec2 _e297 = q_3;
vec2 _e299 = j.hip;
vec2 _e302 = j.k1_;
float _e305 = limb(_e297, (_e299 + half_1), _e302, 0.064, 0.045);
vec2 _e306 = q_3;
vec2 _e308 = j.k1_;
vec2 _e310 = j.f1_;
float _e313 = limb(_e306, _e308, _e310, 0.045, 0.028);
float _e315 = joined(_e305, _e313, 0.02);
vec3 _e317 = part(_e296, _e315, _e158.legs, lit_1);
c_9 = _e317;
float _e319 = j.wide;
if ((_e319 < 0.06)) {
vec3 _e322 = c_9;
vec2 _e323 = q_3;
vec2 _e325 = j.e2_;
float _e328 = limb(_e323, s2_, _e325, 0.038, 0.03);
vec2 _e329 = q_3;
vec2 _e331 = j.e2_;
vec2 _e333 = j.h2_;
float _e336 = limb(_e329, _e331, _e333, 0.03, 0.022);
float _e338 = joined(_e328, _e336, 0.015);
vec3 _e342 = part(_e322, _e338, (_e158.top * 0.8), lit_1);
c_9 = _e342;
vec3 _e343 = c_9;
vec2 _e344 = q_3;
vec2 _e346 = j.h2_;
vec3 _e354 = part(_e343, (length((_e344 - _e346)) - 0.025), (_e158.skin * 0.85), lit_1);
c_9 = _e354;
}
vec3 _e355 = c_9;
vec2 _e356 = q_3;
vec2 _e358 = j.neck;
vec2 _e363 = j.head;
float _e366 = limb(_e356, (_e358 - (up * 0.02)), _e363, 0.034, 0.034);
vec3 _e370 = part(_e355, _e366, (_e158.skin * 0.9), lit_1);
c_9 = _e370;
vec2 _e371 = q_3;
float _e374 = limb(_e371, s1_, s2_, 0.046, 0.046);
vec2 _e375 = q_3;
vec2 _e377 = j.neck;
vec2 _e382 = j.hip;
float _e384 = j.wide;
float _e390 = limb(_e375, (_e377 - (up * 0.075)), _e382, (0.08 + (_e384 * 0.18)), 0.082);
float _e392 = joined(_e374, _e390, 0.06);
vec3 _e393 = c_9;
vec2 _e395 = q_3;
vec2 _e397 = j.hip;
vec3 _e414 = part(_e393, _e392, (_e158.top * ((who_2 == 3) ? (0.92 + (0.12 * step(0.5, fract((dot((_e395 - _e397), up) * 18.0))))) : 1.0)), lit_1);
c_9 = _e414;
if ((who_2 == 0)) {
vec3 _e417 = c_9;
vec2 _e418 = q_3;
vec2 _e420 = j.hip;
vec2 _e425 = j.neck;
float _e431 = limb(_e418, (_e420 + (up * 0.09)), (_e425 - (up * 0.08)), 0.052, 0.058);
vec3 _e436 = part(_e417, _e431, vec3(0.3, 0.42, 0.26), lit_1);
c_9 = _e436;
}
float _e438 = j.wide;
if ((_e438 >= 0.06)) {
vec3 _e441 = c_9;
vec2 _e442 = q_3;
vec2 _e444 = j.e2_;
float _e447 = limb(_e442, s2_, _e444, 0.04, 0.032);
vec2 _e448 = q_3;
vec2 _e450 = j.e2_;
vec2 _e452 = j.h2_;
float _e455 = limb(_e448, _e450, _e452, 0.032, 0.023);
float _e457 = joined(_e447, _e455, 0.015);
vec3 _e461 = part(_e441, _e457, (_e158.top * 0.94), lit_1);
c_9 = _e461;
vec3 _e462 = c_9;
vec2 _e463 = q_3;
vec2 _e465 = j.h2_;
vec3 _e471 = part(_e462, (length((_e463 - _e465)) - 0.026), _e158.skin, lit_1);
c_9 = _e471;
}
vec3 _e472 = c_9;
vec2 _e473 = q_3;
vec2 _e475 = j.e1_;
float _e478 = limb(_e473, s1_, _e475, 0.04, 0.032);
vec2 _e479 = q_3;
vec2 _e481 = j.e1_;
vec2 _e483 = j.h1_;
float _e486 = limb(_e479, _e481, _e483, 0.032, 0.023);
float _e488 = joined(_e478, _e486, 0.015);
vec3 _e492 = part(_e472, _e488, (_e158.top * 0.97), lit_1);
c_9 = _e492;
vec3 _e493 = c_9;
vec2 _e494 = q_3;
vec2 _e496 = j.h1_;
vec3 _e502 = part(_e493, (length((_e494 - _e496)) - 0.026), _e158.skin, lit_1);
c_9 = _e502;
vec2 _e503 = q_3;
vec2 _e505 = j.head;
vec2 h_7 = (_e503 - _e505);
vec2 _e508 = j.head;
vec2 _e510 = j.neck;
vec2 top = normalize((_e508 - _e510));
vec2 v_4 = vec2(dot(h_7, vec2(top.y, -(top.x))), dot(h_7, top));
vec3 _e520 = c_9;
vec3 _e529 = part(_e520, (length((v_4 * vec2(1.1, 0.96))) - 0.078), _e158.skin, lit_1);
c_9 = _e529;
vec3 _e530 = c_9;
vec3 _e546 = part(_e530, (length(((abs(v_4) - vec2(0.074, 0.008)) * vec2(1.3, 0.9))) - 0.016), (_e158.skin * 0.95), lit_1);
c_9 = _e546;
if ((_e158.cut == 1)) {
float _e552 = _group_0_binding_0_fs.time;
float _e561 = _group_0_binding_0_fs.bass;
float sway = ((0.01 * sin(((_e552 * 1.2) + w_1))) + (0.012 * _e561));
float _e583 = limb(v_4, vec2(0.0, -0.02), vec2(sway, -0.15), 0.076, 0.05);
float _e585 = joined((length(((v_4 - vec2(0.0, 0.012)) * vec2(1.04, 0.95))) - 0.084), _e583, 0.03);
vec3 _e586 = c_9;
vec3 _e603 = part(_e586, _e585, (_e158.hair * (0.9 + (0.22 * step(0.5, fract(((v_4.x * 46.0) + (v_4.y * 3.0))))))), lit_1);
c_9 = _e603;
} else {
if ((_e158.cut == 2)) {
vec3 _e607 = c_9;
vec3 _e639 = part(_e607, max((length(((v_4 - vec2(0.0, 0.01)) * vec2(1.05, 0.98))) - 0.086), (-(v_4.y) - 0.035)), (vec3(0.8, 0.34, 0.2) * (0.86 + (0.2 * step(0.5, fract((v_4.x * 60.0)))))), lit_1);
c_9 = _e639;
vec3 _e640 = c_9;
float _e649 = box((v_4 - vec2(0.0, -0.028)), vec2(0.08, 0.014), 0.012);
vec3 _e654 = part(_e640, _e649, vec3(0.92, 0.86, 0.74), lit_1);
c_9 = _e654;
vec3 _e655 = c_9;
vec3 _e667 = part(_e655, (length((v_4 - vec2(0.0, 0.108))) - 0.026), vec3(0.92, 0.86, 0.74), lit_1);
c_9 = _e667;
} else {
vec3 _e668 = c_9;
vec3 _e693 = part(_e668, max((length(((v_4 - vec2(0.0, 0.01)) * vec2(1.05, 0.98))) - 0.084), ((-(v_4.y) - 0.04) - (0.02 * cos((v_4.x * 30.0))))), _e158.hair, lit_1);
c_9 = _e693;
}
}
vec3 _e694 = c_9;
return _e694;
}
vec3 car(vec3 c0_2, vec2 p_8, vec2 at_2, float s_4, int kind, vec3 paint, float v_1, vec3 hue_1, Night l_2) {
bool local_20 = false;
bool local_21 = false;
vec3 c_10 = vec3(0.0);
vec3 g = vec3(0.0);
float heads = 0.0;
float d_6 = 0.0;
float body = 0.0;
vec3 skin = vec3(0.0);
float lamp = 0.0;
vec2 q0_ = ((p_8 - at_2) / vec2(s_4));
if (!((abs(q0_.x) > 0.66))) {
local_20 = (q0_.y < -0.1);
} else {
local_20 = true;
}
bool _e23 = local_20;
if (!(_e23)) {
local_21 = (q0_.y > 1.02);
} else {
local_21 = true;
}
bool _e31 = local_21;
if (_e31) {
return c0_2;
}
float f_6 = (l_2.f / s_4);
c_10 = c0_2;
float _e40 = _group_0_binding_0_fs.subject.w;
float _e46 = _group_0_binding_0_fs.shape.w;
float _e58 = _group_0_binding_0_fs.look.y;
float bounce = (((0.012 * v_1) * abs(sin(((_e40 * 3.14159) + min((_e46 * 6.3), 3.14159))))) * _e58);
vec2 q_13 = (q0_ - vec2(0.0, bounce));
vec2 e_10 = vec2(abs(q_13.x), q_13.y);
bool van = (kind == 2);
bool open = (kind == 3);
bool fins = (kind == 1);
vec3 _e73 = c_10;
float _e82 = box((q0_ - vec2(0.0, 0.0)), vec2(0.46, 0.02), 0.02);
c_10 = (_e73 * (1.0 - (0.72 * lisse(0.075, -0.03, _e82))));
vec3 _e91 = c_10;
float _e109 = box(vec2((e_10.x - 0.355), (q0_.y - 0.075)), vec2(0.062, 0.078), 0.02);
float _e110 = ink(_e109, f_6);
c_10 = mix(_e91, (vec3(0.01) + (l_2.amb * 0.05)), _e110);
float roof = (van ? 0.9 : 0.66);
float k_10 = clamp(((q_13.y - 0.4) / (roof - 0.4)), 0.0, 1.0);
float side_4 = (van ? mix(0.44, 0.405, k_10) : mix(0.42, 0.305, pow(k_10, 1.25)));
float cabin = max(max((e_10.x - side_4), ((q_13.y - roof) + (0.1 * pow((e_10.x / 0.42), 4.0)))), ((0.4 - 0.05) - q_13.y));
float glass = max(max(((e_10.x - side_4) + (van ? 0.08 : 0.052)), ((q_13.y - roof) + (van ? 0.1 : 0.055))), ((van ? (0.4 + 0.18) : (0.4 + 0.018)) - q_13.y));
float _e179 = _group_0_binding_0_fs.beat;
float _e185 = _group_0_binding_0_fs.look.y;
vec3 lit_2 = ((hue_1 * (0.1 + ((1.15 * v_1) * v_1))) * (0.85 + ((0.3 * _e179) * _e185)));
if (!(open)) {
vec3 _e191 = c_10;
float _e211 = ink(cabin, f_6);
c_10 = mix(_e191, ((paint * ((l_2.amb * 1.1) + (l_2.glow * 0.16))) + (((l_2.glow * 0.3) * lisse(-0.03, 0.0, cabin)) * lisse(0.4, roof, q_13.y))), _e211);
if ((glass < f_6)) {
g = (((l_2.glow * 0.42) * (0.45 + (0.75 * k_10))) + (l_2.amb * 0.25));
vec3 _e227 = g;
g = (_e227 + (lit_2 * (0.42 + (0.75 * exp((-(length(((q_13 - vec2(0.0, (roof - 0.06))) * vec2(1.0, 1.6)))) * 5.0))))));
float _e260 = box(vec2((e_10.x - 0.165), ((q_13.y - 0.4) - 0.08)), vec2(0.052, 0.042), 0.02);
float _e273 = box(vec2((e_10.x - 0.165), ((q_13.y - 0.4) - 0.02)), vec2(0.11, 0.045), 0.03);
float rest = min(_e260, _e273);
float _e286 = hash(vec2(floor((paint.x * 91.0)), (floor((paint.z * 77.0)) + 3.0)));
float _e289 = _group_0_binding_0_fs.time;
float lean = (0.02 * sin(((_e289 * 0.8) + (_e286 * 20.0))));
float _e300 = _group_0_binding_0_fs.beat;
float nod_1 = ((0.014 * _e300) * v_1);
heads = (length(((q_13 - vec2(((-0.165 + lean) + (0.045 * step(0.6, _e286))), ((0.4 + 0.15) - nod_1))) * vec2(1.1, 0.95))) - 0.058);
if ((_e286 > 0.25)) {
float _e326 = heads;
heads = min(_e326, (length(((q_13 - vec2(((0.165 + lean) - (0.05 * step(0.6, _e286))), ((0.4 + 0.135) + nod_1))) * vec2(1.1, 0.95))) - 0.054));
}
float _e347 = heads;
float dark = min(rest, _e347);
vec3 _e349 = g;
vec3 _e350 = g;
float _e366 = ink(dark, (f_6 * 1.5));
g = mix(_e349, ((_e350 * 0.1) + (((l_2.glow * 0.45) + (lit_2 * 0.4)) * lisse(-0.013, 0.0, dark))), _e366);
vec3 _e368 = g;
g = (_e368 + (((vec3(0.5, 0.6, 0.75) * l_2.amb) * lisse(0.03, 0.0, abs(((((q_13.x * 0.5) + q_13.y) - 0.4) - 0.2)))) * 0.35));
vec3 _e391 = c_10;
vec3 _e392 = g;
float _e393 = ink(glass, f_6);
c_10 = mix(_e391, _e392, _e393);
}
} else {
float _e406 = box(vec2((e_10.x - 0.18), (q_13.y - 0.455)), vec2(0.13, 0.075), 0.03);
vec3 _e407 = c_10;
c_10 = (_e407 + ((lit_2 * exp((-(length(((q_13 - vec2(0.0, 0.46)) * vec2(0.8, 1.6)))) * 6.0))) * 0.55));
vec3 _e425 = c_10;
float _e443 = ink(_e406, f_6);
c_10 = mix(_e425, ((vec3(0.3, 0.1, 0.08) * (l_2.amb + (lit_2 * 0.7))) + ((l_2.glow * 0.25) * lisse(-0.03, 0.0, _e406))), _e443);
float _e447 = _group_0_binding_0_fs.beat;
float nod_2 = ((0.018 * _e447) * v_1);
float _e471 = limb(q_13, vec2(-0.18, 0.46), vec2(-0.18, 0.54), 0.105, 0.075);
d_6 = min((length(((q_13 - vec2(-0.18, (0.625 - nod_2))) * vec2(1.1, 0.95))) - 0.06), _e471);
float _e474 = d_6;
float _e495 = limb(q_13, vec2(0.175, 0.46), vec2(0.17, 0.52), 0.095, 0.068);
d_6 = min(_e474, min((length(((q_13 - vec2(0.16, (0.605 + nod_2))) * vec2(1.1, 0.95))) - 0.057), _e495));
float up_1 = (0.1 * v_1);
float _e500 = d_6;
float _e506 = _group_0_binding_0_fs.time;
float _e519 = limb(q_13, vec2(0.255, 0.52), vec2((0.33 + (0.02 * sin((_e506 * 2.0)))), (0.66 + up_1)), 0.028, 0.02);
d_6 = min(_e500, _e519);
vec3 _e521 = c_10;
float _e532 = d_6;
float _e538 = d_6;
float _e539 = ink(_e538, f_6);
c_10 = mix(_e521, (vec3(0.02, 0.018, 0.026) + (((l_2.glow * 0.5) + (lit_2 * 0.3)) * lisse(-0.016, 0.0, _e532))), _e539);
float shield = max((abs((q_13.y - 0.64)) - 0.006), (e_10.x - 0.35));
vec3 _e551 = c_10;
float _e558 = ink(shield, f_6);
c_10 = mix(_e551, ((l_2.glow * 0.5) + vec3(0.1)), (_e558 * 0.7));
}
float _e570 = box((q_13 - vec2(0.0, 0.265)), vec2(0.475, 0.15), 0.075);
body = _e570;
if (fins) {
float _e572 = body;
body = min(_e572, max(max(((q_13.y - 0.5) + ((e_10.x - 0.46) * -1.2)), (e_10.x - 0.485)), max((0.38 - e_10.x), (0.25 - q_13.y))));
}
float top_1 = lisse(0.32, 0.42, q_13.y);
float _e613 = body;
skin = ((paint * ((l_2.amb * 1.15) + (l_2.glow * (0.1 + (0.55 * top_1))))) + (((l_2.glow * 0.42) * lisse(-0.02, 0.0, _e613)) * top_1));
vec3 _e621 = skin;
skin = (_e621 + ((mix(l_2.glow, vec3(1.0), 0.2) * 0.16) * lisse(0.012, 0.0, abs(((q_13.y - 0.395) + (0.03 * e_10.x))))));
vec3 _e642 = skin;
float _e651 = box((q_13 - vec2(0.0, 0.33)), vec2(0.29, 0.066), 0.02);
skin = (_e642 * (1.0 - (0.45 * lisse(0.004, 0.0, (abs(_e651) - 0.001)))));
vec3 _e663 = c_10;
vec3 _e664 = skin;
float _e665 = body;
float _e666 = ink(_e665, f_6);
c_10 = mix(_e663, _e664, _e666);
float _e676 = box((q_13 - vec2(0.0, 0.155)), vec2(0.48, 0.034), 0.03);
vec3 _e677 = c_10;
float _e697 = ink(_e676, f_6);
c_10 = mix(_e677, (((vec3(0.5, 0.52, 0.56) * l_2.amb) + (l_2.glow * 0.28)) * (0.45 + (1.1 * lisse(0.13, 0.18, q_13.y)))), _e697);
vec3 _e699 = c_10;
float _e718 = box((q_13 - vec2(0.0, 0.235)), vec2(0.08, 0.024), 0.004);
float _e719 = ink(_e718, f_6);
c_10 = mix(_e699, (vec3(0.55, 0.54, 0.46) * (l_2.amb + (l_2.glow * 0.2))), _e719);
float _e732 = box(vec2((e_10.x - 0.395), (q_13.y - 0.315)), vec2(0.052, 0.028), 0.012);
lamp = _e732;
if (fins) {
lamp = min((length(vec2((e_10.x - 0.432), (q_13.y - 0.4))) - 0.03), (length(vec2((e_10.x - 0.432), (q_13.y - 0.32))) - 0.03));
}
if (van) {
float _e766 = box(vec2((e_10.x - 0.425), (q_13.y - 0.4)), vec2(0.026, 0.075), 0.01);
lamp = _e766;
}
float _e770 = _group_0_binding_0_fs.up.x;
float _e778 = _group_0_binding_0_fs.beat;
float on = ((0.3 + ((1.0 * _e770) * v_1)) + ((0.5 * _e778) * v_1));
vec3 _e783 = c_10;
float _e792 = lamp;
float _e793 = ink(_e792, f_6);
c_10 = mix(_e783, ((vec3(1.0, 0.1, 0.05) * on) + vec3(0.04)), _e793);
vec3 _e795 = c_10;
float _e800 = lamp;
c_10 = (_e795 + (((vec3(1.0, 0.1, 0.05) * exp((-(max(_e800, 0.0)) * 14.0))) * 0.2) * on));
if (van) {
vec3 _e812 = c_10;
vec3 _e813 = c_10;
c_10 = mix(_e812, (_e813 * 0.5), ((lisse(0.004, 0.0, (abs(q_13.x) - 0.002)) * step(q_13.y, 0.78)) * step(0.18, q_13.y)));
}
vec3 _e832 = c_10;
return _e832;
}
float rainfall(vec2 p_9) {
float a_7 = 0.0;
int i_3 = 0;
float _e4 = _group_0_binding_0_fs.sky.z;
if ((_e4 < 0.02)) {
return 0.0;
}
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e102 = i_3;
i_3 = (_e102 + 1);
}
loop_init_4 = false;
int _e12 = i_3;
if ((_e12 < 3)) {
} else {
break;
}
{
int _e15 = i_3;
float k_11 = float(_e15);
float z_3 = (1.0 + (0.75 * k_11));
float _e26 = _group_0_binding_0_fs.level1_.x;
float _e44 = _group_0_binding_0_fs.time;
vec2 q_14 = (((vec2((p_9.x + (p_9.y * (0.1 + (0.05 * _e26)))), p_9.y) * vec2(30.0, 1.9)) * z_3) + vec2((k_11 * 17.0), (-(_e44) * (5.2 + (1.3 * k_11)))));
float id_2 = floor(q_14.x);
float _e56 = hash(vec2(id_2, k_11));
float y_5 = (q_14.y + (_e56 * 13.0));
float _e66 = hash(vec2(id_2, (floor(y_5) + (k_11 * 9.0))));
float _e70 = _group_0_binding_0_fs.sky.z;
if ((_e66 < (1.0 - (0.75 * _e70)))) {
continue;
}
float f_7 = fract(y_5);
float _e77 = a_7;
a_7 = (_e77 + (((lisse(0.5, 0.36, (abs((fract(q_14.x) - 0.5)) * (1.9 + z_3))) * lisse(0.0, 0.35, f_7)) * lisse(0.62, 0.4, f_7)) * (0.34 / z_3)));
}
}
float _e104 = a_7;
float _e108 = _group_0_binding_0_fs.sky.z;
return (_e104 * _e108);
}
vec3 rained(vec3 c_11, vec2 p_10) {
float _e2 = rainfall(p_10);
float k_12 = min(_e2, 0.55);
float _e10 = day();
float _e15 = flash();
return (c_11 + (((vec3(0.62, 0.7, 0.82) * k_12) * ((0.3 + (0.55 * _e10)) + (0.9 * _e15))) * (1.0 - clamp(dot(c_11, vec3(0.3, 0.59, 0.11)), 0.0, 0.92))));
}
vec3 effect(View v_2) {
bool local_22 = false;
bool local_23 = false;
vec3 c_12 = vec3(0.0);
bool local_24 = false;
int i_4 = 0;
float beams = 0.0;
vec3 tar = vec3(0.0);
vec2 z = vec2(0.0);
vec3 pic = vec3(0.0);
bool local_25 = false;
int i_5 = 0;
bool local_26 = false;
bool local_27 = false;
int r_1 = 0;
bool local_28 = false;
float _e10 = ratio();
vec2 p_13 = (vec2((v_2.uv0_.x - 0.5), (0.5 - v_2.uv0_.y)) * vec2(_e10, 1.0));
float _e14 = px();
float _e15 = ratio();
float wide_5 = (_e15 * 0.5);
vec2 mid_1 = vec2(0.0, 0.142);
float _e22 = aspect_1();
float _e23 = ratio();
float y_6 = min(0.272, ((_e23 * 0.375) / _e22));
vec2 half_2 = vec2((y_6 * _e22), y_6);
float _e34 = _group_0_binding_0_fs.look.w;
float _e40 = _group_0_binding_0_fs.look.w;
if ((_e40 < 1.0)) {
float _e48 = _group_0_binding_0_fs.drift.w;
local_22 = (_e48 > 5.5);
} else {
local_22 = false;
}
bool _e52 = local_22;
float t_7 = (_e52 ? (_e34 * 1.8) : 9.0);
vec4 _e60 = textureLod(_group_1_binding_1_fs, vec2(vec2(0.5)), 16.0);
vec4 _e67 = textureLod(_group_1_binding_0_fs, vec2(vec2(0.5)), 16.0);
float _e69 = relay();
vec3 mood = mix(_e60.xyz, _e67.xyz, _e69);
float _e74 = _group_0_binding_0_fs.look.z;
float _e83 = _group_0_binding_0_fs.eye.w;
if ((_e83 < 0.5)) {
local_23 = (t_7 > 8.0);
} else {
local_23 = false;
}
bool _e91 = local_23;
float start = (_e91 ? clamp((_e74 * 1.2), 0.0, 1.0) : 1.0);
float _e96 = _group_0_binding_0_fs.time;
float _e104 = _group_0_binding_0_fs.time;
float flick = (0.96 + ((0.04 * sin((_e96 * 47.0))) * sin((_e104 * 31.0))));
float _e118 = _group_0_binding_0_fs.beat;
vec3 glow = (((((mood * 1.25) + vec3(0.06)) * (0.88 + (0.22 * _e118))) * start) * flick);
vec3 _e126 = ambient();
vec3 _e129 = sunlight();
vec3 sun_1 = ((_e126 * 1.05) + (_e129 * 0.42));
Night l_6 = Night(((sun_1 * 0.95) + vec3(0.012)), glow, _e14);
vec2 e_11 = (p_13 - mid_1);
float arc = (1.0 + (0.06 * pow(clamp((e_11.x / half_2.x), -1.2, 1.2), 2.0)));
vec2 flat_ = vec2(e_11.x, (e_11.y / arc));
float _e157 = box(flat_, half_2, 0.003);
bool ground = (p_13.y < -0.165);
if ((_e157 > -(_e14))) {
if (!(ground)) {
vec2 d_8 = vec2(p_13.x, (p_13.y - -0.165));
vec3 _e171 = heaven(d_8, wide_5, 0.0);
vec3 _e172 = passing(_e171, d_8, wide_5);
c_12 = _e172;
float _e180 = fbm(vec2((p_13.x * 1.5), 3.0));
float ridge = ((-0.165 + 0.03) + (0.075 * _e180));
vec3 _e184 = c_12;
vec3 _e192 = air(0.02, 0.4);
float _e197 = ink((p_13.y - ridge), _e14);
c_12 = mix(_e184, mix((vec3(0.1, 0.13, 0.14) * sun_1), _e192, 0.45), _e197);
float _e206 = city((p_13.x + 9.0), 17.0, 2.0);
float town = ((-0.165 + 0.012) + (0.075 * _e206));
vec3 _e210 = c_12;
float _e220 = ink((p_13.y - town), _e14);
c_12 = mix(_e210, (vec3(0.045, 0.05, 0.066) + (sun_1 * 0.1)), _e220);
vec2 wq = vec2((p_13.x * 120.0), (p_13.y * 105.0));
float _e233 = hash((floor(wq) + vec2(7.0)));
if ((p_13.y < (town - 0.006))) {
local_24 = (_e233 > 0.8);
} else {
local_24 = false;
}
bool _e243 = local_24;
if (_e243) {
vec3 _e244 = c_12;
float _e252 = band(fract((_e233 * 13.0)));
float _e267 = day();
c_12 = mix(_e244, (vec3(1.0, 0.78, 0.42) * (0.35 + (0.8 * _e252))), ((step(0.25, fract(wq.x)) * step(0.3, fract(wq.y))) * (1.0 - (0.8 * _e267))));
}
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e443 = i_4;
i_4 = (_e443 + 1);
}
loop_init_5 = false;
int _e276 = i_4;
if ((_e276 < 3)) {
} else {
break;
}
{
int _e279 = i_4;
float j_2 = float(_e279);
int _e281 = i_4;
int _e293 = i_4;
vec2 from = vec2(((_e293 == 2) ? (wide_5 * 0.62) : (((_e281 == 1) ? 1.0 : -1.0) * (half_2.x + 0.115))), (-0.165 + 0.03));
int _e300 = i_4;
float _e310 = _group_0_binding_0_fs.time;
float _e328 = _group_0_binding_0_fs.shape.w;
float _e331 = slip(0.0, 1.0, (_e328 * 2.0));
float _e337 = _group_0_binding_0_fs.subject.w;
float lean_1 = (((((_e300 == 1) ? 1.0 : -1.0) * 0.3) + (0.34 * sin(((_e310 * (0.31 + (0.07 * j_2))) + (j_2 * 2.1))))) + ((0.1 * _e331) * (((int((_e337 / 2.0)) % 2) == 0) ? 1.0 : -1.0)));
vec2 dir_1 = vec2(sin(lean_1), cos(lean_1));
vec2 q_15 = (p_13 - from);
float x_7 = dot(q_15, dir_1);
if ((x_7 > 0.0)) {
float off = abs(((q_15.x * dir_1.y) - (q_15.y * dir_1.x)));
float w_2 = (0.012 + (0.085 * x_7));
float _e372 = _group_0_binding_0_fs.level1_.y;
float _e376 = _group_0_binding_0_fs.level1_.x;
int _e377 = i_4;
float v2_ = ((_e377 == 0) ? _e376 : _e372);
vec3 _e381 = c_12;
vec3 _e388 = tint((0.5 * j_2));
float _e408 = _group_0_binding_0_fs.look.y;
float _e413 = day();
float _e423 = _group_0_binding_0_fs.time;
float _e429 = noise(((q_15 * 5.0) - vec2((_e423 * 0.1), 0.0)));
c_12 = (_e381 + (((((mix(mix(vec3(0.85, 0.92, 1.0), _e388, 0.4), vec3(1.0), 0.2) * exp((-(pow((off / w_2), 2.0)) * 2.2))) * (0.1 + ((0.34 * v2_) * _e408))) * (1.0 - (0.65 * _e413))) * (0.65 + (0.6 * _e429))) / vec3((1.0 + (1.6 * x_7)))));
}
}
}
}
vec3 _e445 = c_12;
vec3 _e448 = film((_e445 * 1.6));
c_12 = _e448;
vec3 _e449 = c_12;
c_12 = (_e449 + ((glow * exp((-(max(_e157, 0.0)) * 9.0))) * 0.16));
if (!(ground)) {
float bx = abs(e_11.x);
float leg = min(abs((bx - (half_2.x * 0.86))), abs((bx - (half_2.x * 0.3))));
float under = max((e_11.y + half_2.y), (-0.165 - p_13.y));
float lx = ((abs((bx - (half_2.x * 0.86))) < abs((bx - (half_2.x * 0.3)))) ? (bx - (half_2.x * 0.86)) : (bx - (half_2.x * 0.3)));
float zig = (abs(((abs((fract((p_13.y * 13.0)) - 0.5)) * 2.0) - 0.5)) * 2.0);
beams = min((abs((abs(lx) - 0.018)) - 0.003), max((abs((lx - ((zig - 0.5) * 0.036))) - 0.0018), (abs(lx) - 0.018)));
float _e534 = beams;
beams = max(_e534, under);
float _e536 = beams;
beams = min(_e536, max((abs(((e_11.y + half_2.y) + 0.03)) - 0.0045), (bx - (half_2.x * 0.97))));
float rail = max((abs(((e_11.y + half_2.y) + 0.014)) - 0.0012), (bx - (half_2.x * 0.97)));
float _e564 = beams;
beams = min(_e564, rail);
float _e566 = beams;
beams = min(_e566, max(((abs((fract((e_11.x * 22.0)) - 0.5)) / 22.0) - 0.001), max((bx - (half_2.x * 0.97)), max(-(((e_11.y + half_2.y) + 0.03)), ((e_11.y + half_2.y) + 0.014)))));
vec3 _e597 = c_12;
float _e609 = beams;
float _e610 = ink(_e609, _e14);
c_12 = mix(_e597, ((vec3(0.06, 0.062, 0.07) * (vec3(0.5) + sun_1)) + (glow * 0.09)), _e610);
float _e621 = box(vec2(e_11.x, (e_11.y / arc)), (half_2 + vec2(0.024, 0.026)), 0.008);
float lamp_1 = abs((fract(((e_11.x / half_2.x) * 6.0)) - 0.5));
vec3 _e631 = c_12;
float _e647 = ink(_e621, _e14);
c_12 = mix(_e631, ((vec3(0.085, 0.085, 0.095) * (vec3(0.55) + sun_1)) + ((glow * 0.14) * lisse(0.02, 0.0, _e157))), _e647);
float run_1 = fract((((atan((e_11.y / half_2.y), (e_11.x / half_2.x)) / TAU) + 0.5) * 54.0));
float id_3 = floor((((atan((e_11.y / half_2.y), (e_11.x / half_2.x)) / TAU) + 0.5) * 54.0));
float _e679 = loopband((id_3 / 54.0));
float bulb = max((abs((_e621 + 0.01)) - 0.0036), ((abs((run_1 - 0.5)) - 0.16) * 0.02));
vec3 _e693 = c_12;
vec3 _e698 = tint(_e679);
float _e706 = ink(bulb, _e14);
c_12 = mix(_e693, (mix(vec3(1.0, 0.72, 0.34), _e698, 0.35) * (0.25 + (1.25 * _e679))), _e706);
vec3 _e708 = c_12;
c_12 = (_e708 + (((vec3(1.0, 0.72, 0.34) * exp((-(abs((_e621 + 0.01))) * 60.0))) * 0.05) * (0.4 + _e679)));
vec2 st = (p_13 - vec2(0.0, ((mid_1.y + half_2.y) + 0.052)));
float ang = atan(st.x, st.y);
float m_4 = ((abs((fract((((ang / TAU) * 5.0) + 0.5)) - 0.5)) * TAU) / 5.0);
float sd = ((length(st) * cos((m_4 - 0.0))) - (0.034 * (1.0 - ((0.62 * m_4) / 0.628))));
vec3 _e771 = tint(0.9);
float _e776 = _group_0_binding_0_fs.beat;
vec3 neon = (mix(vec3(1.0, 0.25, 0.32), _e771, 0.35) * (0.55 + (0.75 * _e776)));
if ((length(st) < 0.11)) {
vec3 _e785 = c_12;
float _e794 = ink((abs(sd) - 0.0022), _e14);
c_12 = mix(_e785, ((neon * 1.1) + vec3(0.15)), _e794);
vec3 _e796 = c_12;
c_12 = (_e796 + ((neon * exp((-(abs(sd)) * 45.0))) * 0.3));
vec3 _e806 = c_12;
float _e821 = ink(max((abs(st.x) - 0.002), max((st.y + 0.026), (-0.05 - st.y))), _e14);
c_12 = mix(_e806, vec3(0.08), _e821);
}
} else {
float z_4 = (0.19 / ((-0.165 + 0.03) - p_13.y));
vec2 g_4 = vec2(((p_13.x * z_4) * 3.1), (z_4 * 3.4));
float _e838 = noise((g_4 * 11.0));
float _e848 = noise(vec2((p_13.x * 210.0), (p_13.y * 330.0)));
float rough = ((_e838 * 0.5) + (_e848 * 0.5));
tar = (vec3(0.115, 0.115, 0.125) * (0.7 + (0.55 * rough)));
float fine = ((z_4 * _e14) * 3.1);
float slot = (abs((fract((g_4.x * 0.92)) - 0.5)) / 0.92);
float row = fract((g_4.y * 0.62));
float line = (((lisse((0.03 + fine), 0.03, (0.543 - slot)) * step(0.16, row)) * step(row, 0.86)) * step(z_4, 4.4));
vec3 _e893 = tar;
tar = mix(_e893, (vec3(0.62, 0.61, 0.54) * (0.65 + (0.35 * rough))), (line * 0.75));
float near = (exp((-(max((abs(p_13.x) - half_2.x), 0.0)) * 3.4)) * exp((-((-0.165 - p_13.y)) * 2.6)));
vec3 _e923 = tar;
vec3 _e931 = film((_e923 * ((sun_1 * 1.35) + ((glow * 1.9) * near))));
c_12 = _e931;
float _e939 = fbm(((g_4 * vec2(0.55, 0.42)) + vec2(6.0)));
float puddle = lisse(0.5, 0.66, _e939);
float _e951 = _group_0_binding_0_fs.time;
float _e956 = noise(vec2((p_13.x * 60.0), ((p_13.y * 190.0) + (_e951 * 0.6))));
float wob = ((0.006 * (_e956 - 0.5)) * (1.0 + (4.0 * (-0.165 - p_13.y))));
float my = (((2.0 * -0.165) - p_13.y) + (wob * 3.0));
vec2 mq = (vec2((p_13.x + wob), my) - mid_1);
vec2 ms = (mq / half_2);
float hit = lisse(1.03, 0.97, max(abs(ms.x), abs(ms.y)));
vec2 muv = ((ms * vec2(0.5, -0.5)) + vec2(0.5));
float _e1001 = lod(vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)), (0.5 / half_2.y));
float blur = (_e1001 + 1.6);
vec4 _e1006 = textureLod(_group_1_binding_1_fs, vec2(muv), blur);
vec4 _e1010 = textureLod(_group_1_binding_0_fs, vec2(muv), blur);
float _e1012 = relay();
vec3 img = (mix(_e1006.xyz, _e1010.xyz, _e1012) * start);
vec3 _e1015 = c_12;
vec3 _e1016 = c_12;
vec3 _e1025 = air(0.3, 0.3);
c_12 = mix(_e1015, (((_e1016 * 0.55) + ((img * hit) * 0.62)) + (_e1025 * 0.05)), (0.16 + (0.72 * puddle)));
vec3 _e1034 = c_12;
c_12 = (_e1034 + ((glow * near) * 0.03));
}
}
if ((_e157 < _e14)) {
vec2 q_16 = ((flat_ / half_2) * vec2(0.5, -0.5));
float _e1047 = slip(0.0, 1.1, t_7);
float roll = ((t_7 < 1.1) ? _e1047 : 1.0);
float _e1054 = _group_0_binding_0_fs.time;
float _e1060 = hash(vec2(floor((_e1054 * 12.0)), 3.0));
float _e1068 = _group_0_binding_0_fs.up.x;
float _e1074 = _group_0_binding_0_fs.look.y;
float jump = ((0.0022 * (_e1060 - 0.5)) + ((0.004 * _e1068) * _e1074));
z = (q_16 + vec2(0.5));
float _e1082 = z.y;
z.y = (_e1082 + jump);
float _e1085 = z.y;
float gate = (_e1085 - (1.06 * (1.0 - roll)));
float k_13 = (0.5 / half_2.y);
if ((t_7 < 1.1)) {
local_25 = (gate < 0.0);
} else {
local_25 = false;
}
bool _e1102 = local_25;
if (_e1102) {
float _e1106 = z.x;
float _e1113 = lod(vec2(uvec2(textureSize(_group_1_binding_1_fs, 0).xy)), k_13);
vec4 _e1114 = textureLod(_group_1_binding_1_fs, vec2(vec2(_e1106, (gate + 1.06))), _e1113);
pic = ((_e1114.xyz * step(0.0, (gate + 1.06))) * step(gate, -0.06));
} else {
float _e1127 = z.x;
float _e1132 = lod(vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)), k_13);
vec4 _e1133 = textureLod(_group_1_binding_0_fs, vec2(vec2(_e1127, gate)), _e1132);
pic = _e1133.xyz;
}
float _e1137 = _group_0_binding_0_fs.time;
float _e1143 = hash(vec2(floor((_e1137 * 9.0)), 11.0));
vec3 _e1144 = pic;
float _e1146 = z.x;
float _e1156 = _group_0_binding_0_fs.time;
float _e1162 = hash(vec2(floor((_e1156 * 9.0)), 17.0));
pic = (_e1144 + vec3(((0.1 * lisse(0.0012, 0.0, abs((_e1146 - _e1143)))) * step(0.8, _e1162))));
vec2 _e1168 = z;
vec2 dot_ = floor((_e1168 * vec2(46.0, 30.0)));
float _e1176 = _group_0_binding_0_fs.time;
float _e1184 = hash((dot_ + vec2((floor((_e1176 * 11.0)) * 7.0))));
vec2 _e1187 = z;
float dust = (step(0.9988, _e1184) * lisse(0.35, 0.15, length((fract((_e1187 * vec2(46.0, 30.0))) - vec2(0.5)))));
vec3 _e1201 = pic;
pic = mix(_e1201, vec3(0.08), dust);
float _e1206 = z.x;
float seam = (lisse(0.0012, 0.0, (abs((fract((_e1206 * 6.0)) - 0.5)) / 6.0)) * 0.045);
vec3 _e1220 = pic;
float _e1227 = _group_0_binding_0_fs.time;
pic = (((_e1220 * (1.0 - seam)) * start) * (0.985 + (0.015 * sin((_e1227 * 47.0)))));
vec3 _e1236 = pic;
pic = (_e1236 * (1.02 - (0.22 * dot(q_16, q_16))));
vec3 _e1243 = c_12;
vec3 _e1244 = pic;
float _e1245 = covered(_e157);
c_12 = mix(_e1243, _e1244, _e1245);
}
vec2 booth = vec2(max((wide_5 * 0.845), (half_2.x + 0.235)), -0.05);
{
vec2 q_17 = (p_13 - booth);
float _e1260 = box(q_17, vec2(0.098, 0.05), 0.004);
float roof_1 = max((abs(((q_17.y - 0.058) - (0.02 * (q_17.x / 0.12)))) - 0.0065), (abs(q_17.x) - 0.122));
float stilts = max((abs((abs(q_17.x) - 0.07)) - 0.0042), max((q_17.y + 0.04), (-0.2 - q_17.y)));
float ladder = max(min((abs((abs((q_17.x - 0.115)) - 0.012)) - 0.0016), max(((abs((fract((q_17.y * 48.0)) - 0.5)) / 48.0) - 0.0012), (abs((q_17.x - 0.115)) - 0.012))), max((q_17.y - 0.05), (-0.2 - q_17.y)));
vec3 _e1329 = c_12;
float _e1339 = ink(min(stilts, ladder), _e14);
c_12 = mix(_e1329, (vec3(0.055, 0.055, 0.062) * (vec3(0.6) + sun_1)), _e1339);
float plank = (0.85 + (0.15 * step(0.12, fract((q_17.y * 60.0)))));
vec3 _e1351 = c_12;
float _e1371 = ink(_e1260, _e14);
c_12 = mix(_e1351, (((vec3(0.34, 0.13, 0.1) * plank) * ((sun_1 * 0.9) + vec3(0.05))) + ((glow * 0.07) * lisse(0.05, -0.1, q_17.x))), _e1371);
vec3 _e1373 = c_12;
float _e1383 = ink(roof_1, _e14);
c_12 = mix(_e1373, ((vec3(0.08) * (vec3(0.5) + sun_1)) + (glow * 0.06)), _e1383);
float _e1393 = box((q_17 - vec2(0.042, 0.004)), vec2(0.026, 0.02), 0.003);
float _e1396 = _group_0_binding_0_fs.time;
float who_3 = (length(((q_17 - vec2((0.04 + (0.008 * sin((_e1396 * 0.6)))), -0.004)) * vec2(1.0, 0.8))) - 0.0095);
vec3 _e1414 = c_12;
float _e1422 = _group_0_binding_0_fs.level1_.y;
float _e1432 = ink(who_3, _e14);
float _e1434 = ink(_e1393, _e14);
c_12 = mix(_e1414, mix((vec3(1.0, 0.7, 0.32) * (0.55 + (0.45 * _e1422))), vec3(0.05, 0.03, 0.02), _e1432), _e1434);
bool loop_init_6 = true;
while(true) {
if (!loop_init_6) {
int _e1498 = i_5;
i_5 = (_e1498 + 1);
}
loop_init_6 = false;
int _e1438 = i_5;
if ((_e1438 < 2)) {
} else {
break;
}
{
int _e1441 = i_5;
vec2 from_1 = (booth + vec2(-0.1, (0.018 - (0.03 * float(_e1441)))));
float d_9 = length((p_13 - from_1));
vec3 _e1452 = c_12;
float _e1464 = box(((p_13 - from_1) - vec2(0.006, 0.0)), vec2(0.012, 0.009), 0.002);
float _e1465 = ink(_e1464, _e14);
c_12 = mix(_e1452, vec3(0.02), _e1465);
vec3 _e1467 = c_12;
float _e1490 = _group_0_binding_0_fs.level1_.x;
c_12 = (_e1467 + (((vec3(1.0, 0.96, 0.88) * ((exp((-(d_9) * 60.0)) * 0.8) + (0.12 * exp((-(d_9) * 14.0))))) * start) * (0.7 + (0.4 * _e1490))));
}
}
}
{
vec2 from_2 = (booth + vec2(-0.105, 0.004));
vec2 to = (mid_1 + vec2((half_2.x * 0.35), 0.0));
vec2 q_18 = (p_13 - from_2);
float x_8 = (-(q_18.x) / (from_2.x - (mid_1.x - half_2.x)));
if ((x_8 > 0.0)) {
local_26 = (x_8 < 1.0);
} else {
local_26 = false;
}
bool _e1526 = local_26;
if (_e1526) {
float y0_ = mix(0.006, ((mid_1.y + half_2.y) - from_2.y), x_8);
float y1_ = mix(-0.006, ((mid_1.y - half_2.y) - from_2.y), x_8);
float inside_1 = (lisse(0.0, ((0.03 * x_8) + 0.004), (y0_ - q_18.y)) * lisse(0.0, ((0.03 * x_8) + 0.004), (q_18.y - y1_)));
float h_8 = ((q_18.y - y1_) / max((y0_ - y1_), 0.001));
float _e1568 = _group_0_binding_0_fs.time;
float _e1572 = noise(vec2((h_8 * 13.0), (_e1568 * 1.7)));
float _e1581 = _group_0_binding_0_fs.time;
float _e1587 = noise(vec2((h_8 * 37.0), ((_e1581 * 3.0) + 4.0)));
float rays = ((0.55 + (0.45 * _e1572)) + (0.35 * _e1587));
float _e1596 = _group_0_binding_0_fs.time;
float _e1605 = _group_0_binding_0_fs.time;
float _e1610 = noise(vec2(((p_13.x * 5.0) + (_e1596 * 0.12)), ((p_13.y * 6.0) + (_e1605 * 0.05))));
float dusty = (0.55 + (0.75 * _e1610));
vec3 _e1615 = c_12;
c_12 = (_e1615 + (((((((((glow * 0.8) + vec3(0.1)) * inside_1) * rays) * dusty) * pow((1.0 - (0.8 * x_8)), 1.2)) * 0.62) * ((_e157 < 0.0) ? 0.0 : 1.0)) * start));
}
}
if ((p_13.y < 0.1)) {
{
vec2 q_19 = (p_13 - vec2((-(wide_5) * 0.8), -0.105));
float _e1654 = box(q_19, vec2(0.105, 0.06), 0.004);
if ((abs(q_19.x) < 0.2)) {
local_27 = (abs(q_19.y) < 0.2);
} else {
local_27 = false;
}
bool _e1666 = local_27;
if (_e1666) {
float _e1674 = _group_0_binding_0_fs.level1_.y;
vec3 warm_1 = (vec3(1.0, 0.72, 0.38) * (0.7 + (0.35 * _e1674)));
vec3 _e1680 = c_12;
float _e1689 = ink(_e1654, _e14);
c_12 = mix(_e1680, (vec3(0.62, 0.6, 0.54) * (sun_1 + (glow * 0.12))), _e1689);
float _e1699 = box((q_19 - vec2(0.0, 0.006)), vec2(0.08, 0.03), 0.002);
vec3 _e1700 = c_12;
float _e1703 = noise((q_19 * 60.0));
float _e1709 = ink(_e1699, _e14);
c_12 = mix(_e1700, (warm_1 * (0.55 + (0.35 * _e1703))), _e1709);
vec3 _e1711 = c_12;
float _e1731 = box((q_19 - vec2(0.022, -0.016)), vec2(0.015, 0.012), 0.004);
float _e1733 = ink(min((length((q_19 - vec2(0.022, 0.004))) - 0.01), _e1731), _e14);
c_12 = mix(_e1711, vec3(0.1, 0.05, 0.03), _e1733);
float awn = max((abs((q_19.y - 0.052)) - 0.013), (abs(q_19.x) - 0.1));
vec3 _e1746 = c_12;
float _e1769 = ink(awn, _e14);
c_12 = mix(_e1746, (((fract((q_19.x * 38.0)) > 0.5) ? vec3(0.92, 0.9, 0.84) : vec3(0.86, 0.2, 0.18)) * ((sun_1 + vec3(0.1)) + (glow * 0.15))), _e1769);
float sign_ = (length((q_19 - vec2(0.0, 0.094))) - 0.022);
vec3 _e1778 = c_12;
vec3 _e1780 = tint(0.7);
float _e1783 = _group_0_binding_0_fs.beat;
float _e1795 = ink((abs(sign_) - 0.003), _e14);
c_12 = mix(_e1778, ((_e1780 * (0.5 + (0.8 * _e1783))) + vec3(0.1)), _e1795);
vec3 _e1797 = c_12;
float _e1816 = ink(max((((abs(q_19.x) * 1.4) + (q_19.y - 0.094)) - 0.006), (0.084 - q_19.y)), _e14);
c_12 = mix(_e1797, vec3(0.9, 0.765, 0.495), _e1816);
vec3 _e1818 = c_12;
c_12 = (_e1818 + ((warm_1 * exp((-(max(_e1699, 0.0)) * 16.0))) * 0.16));
}
}
vec3 _e1829 = c_12;
vec3 _e1850 = person(_e1829, p_13, vec2(((-(wide_5) * 0.8) + 0.15), -0.195), 0.11, 1, 1.0, false, ((sun_1 * 1.4) + vec3(0.06)), vec3(0.35, 0.252, 0.133));
c_12 = _e1850;
bool loop_init_7 = true;
while(true) {
if (!loop_init_7) {
int _e2028 = r_1;
r_1 = (_e2028 + 1);
}
loop_init_7 = false;
int _e1853 = r_1;
if ((_e1853 < 3)) {
} else {
break;
}
{
int _e1856 = r_1;
float k_14 = float(_e1856);
int _e1858 = r_1;
int _e1864 = r_1;
float y0_1 = ((_e1864 == 0) ? -0.246 : ((_e1858 == 1) ? -0.345 : -0.5));
int _e1869 = r_1;
int _e1875 = r_1;
float s_7 = ((_e1875 == 0) ? 0.14 : ((_e1869 == 1) ? 0.245 : 0.43));
if ((p_13.y > (y0_1 + (s_7 * 1.05)))) {
continue;
}
float pitch = (s_7 * 1.34);
int _e1887 = r_1;
int _e1893 = r_1;
float shift_2 = ((_e1893 == 0) ? 0.0 : ((_e1887 == 1) ? 0.5 : 0.0));
float i_10 = floor(((p_13.x / pitch) + shift_2));
vec2 _e1907 = hash2_(vec2(i_10, ((k_14 * 7.0) + 2.0)));
int _e1909 = r_1;
if (!((_e1907.x < ((_e1909 == 2) ? 0.0 : 0.16)))) {
local_28 = (abs((((i_10 + 0.5) - shift_2) * pitch)) > (wide_5 + (s_7 * 0.6)));
} else {
local_28 = true;
}
bool _e1929 = local_28;
if (_e1929) {
continue;
}
int _e1939 = r_1;
int kind_2 = ((_e1939 == 2) ? ((int(i_10) + 9) % 4) : int((_e1907.y * 3.99)));
vec3 _e1949 = hue(fract(((_e1907.x * 5.0) + _e1907.y)));
vec3 paint_1 = ((_e1907.y > 0.72) ? vec3((0.05 + (0.6 * _e1907.x))) : (mix(_e1949, vec3(0.6), 0.45) * 0.62));
float _e1980 = band(clamp((0.05 + (0.85 * fract(((_e1907.x * 9.0) + (0.31 * k_14))))), 0.0, 1.0));
vec3 _e1985 = tint(fract((_e1907.y * 5.0)));
float _e1996 = _group_0_binding_0_fs.walk.y;
vec3 _e2001 = hue(fract(((_e1907.x * 3.0) + (0.04 * _e1996))));
vec3 col_4 = mix(_e1985, mix(vec3(1.0, 0.62, 0.3), _e2001, 0.5), 0.5);
Night front = Night(l_6.amb, (glow * (0.55 + (0.2 * k_14))), _e14);
vec3 _e2013 = c_12;
vec3 _e2026 = car(_e2013, p_13, vec2(((((i_10 + 0.5) - shift_2) * pitch) + (((_e1907.y - 0.5) * 0.06) * s_7)), y0_1), s_7, kind_2, paint_1, _e1980, col_4, front);
c_12 = _e2026;
}
}
float bx_1 = (abs((fract(((p_13.x / 0.5762) + 0.5)) - 0.5)) * 0.5762);
float post = max((bx_1 - 0.0042), (p_13.y + 0.3));
float _e2055 = box(vec2(bx_1, (p_13.y + 0.3)), vec2(0.013, 0.02), 0.004);
vec3 _e2056 = c_12;
float _e2067 = ink(min(post, _e2055), _e14);
c_12 = mix(_e2056, ((vec3(0.13) * (sun_1 + vec3(0.2))) + (glow * 0.18)), _e2067);
vec3 _e2069 = c_12;
vec3 _e2071 = tint(0.8);
float _e2085 = _group_0_binding_0_fs.level1_.y;
c_12 = (_e2069 + (((_e2071 * exp((-(length(vec2(bx_1, (p_13.y + 0.3)))) * 60.0))) * _e2085) * 0.35));
}
vec3 _e2090 = c_12;
vec3 _e2091 = rained(_e2090, p_13);
return _e2091;
}
vec3 scene(vec2 uv_6) {
View _e1 = view(uv_6, uv_6);
vec3 _e2 = effect(_e1);
return _e2;
}
vec3 earlier(vec2 uv_7, float zoom_1) {
float _e5 = _group_0_binding_0_fs.ground.w;
if ((_e5 > 0.5)) {
vec2 q_20 = ((((uv_7 - vec2(0.5)) * 1.12) / vec2(zoom_1)) + vec2(0.5));
vec4 _e21 = textureLod(_group_1_binding_1_fs, vec2(q_20), 0.0);
float _e24 = vignette(q_20, 0.35);
return (_e21.xyz / vec3(_e24));
}
float _e30 = _group_0_binding_0_fs.photo.y;
Place _e33 = place(uv_7, _e30, zoom_1, vec2(0.0));
float _e41 = lod(vec2(uvec2(textureSize(_group_1_binding_1_fs, 0).xy)), _e33.k);
vec4 _e42 = textureLod(_group_1_binding_1_fs, vec2(_e33.q), _e41);
return (_e42.xyz * step(max(abs((_e33.q.x - 0.5)), abs((_e33.q.y - 0.5))), 0.5));
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec2 q = vec2(0.0);
vec3 c = vec3(0.0);
bool local = false;
bool local_1 = false;
float t_8 = _group_0_binding_0_fs.look.w;
float e_12 = ((t_8 * t_8) * (3.0 - (2.0 * t_8)));
float k_15 = sin((t_8 * 3.14159));
vec2 uv_8 = in_.uv;
float _e18 = _group_0_binding_0_fs.drift.w;
int kind_3 = ((t_8 < 1.0) ? int((_e18 + 0.5)) : -1);
q = uv_8;
if ((kind_3 == 1)) {
q = (((uv_8 - vec2(0.5)) * (1.0 + (0.5 * (1.0 - e_12)))) + vec2(0.5));
}
if ((kind_3 == 2)) {
vec2 _e44 = glitch(uv_8, k_15);
q = _e44;
}
vec2 _e45 = q;
vec3 _e46 = scene(_e45);
c = _e46;
if ((kind_3 >= 0)) {
vec2 _e50 = q;
vec3 _e62 = earlier(((kind_3 == 2) ? _e50 : uv_8), ((kind_3 == 1) ? (1.12 + (e_12 * 0.9)) : 1.12));
switch(kind_3) {
case 1: {
vec3 _e63 = c;
c = mix(_e62, _e63, lisse(0.35, 0.75, e_12));
break;
}
case 2: {
vec3 _e68 = c;
float _e70 = q.y;
float _e76 = _group_0_binding_0_fs.time;
float _e81 = hash(vec2(floor((_e70 * 18.0)), floor((_e76 * 16.0))));
vec4 _e86 = _group_0_binding_0_fs.accent;
c = (((_e81 < e_12) ? _e68 : _e62) + ((_e86.xyz * k_15) * 0.12));
break;
}
case 3: {
float _e92 = ratio();
float _e101 = _group_0_binding_0_fs.photo.w;
float _e104 = fbm((((uv_8 * vec2(_e92, 1.0)) * 5.0) + vec2(_e101)));
float n_8 = (_e104 * 1.15);
float d_10 = (((e_12 * 1.2) - 0.1) - n_8);
vec3 _e112 = c;
vec4 _e119 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e112, lisse(-0.01, 0.01, d_10)) + ((_e119.xyz * exp((-(abs(d_10)) * 45.0))) * 1.2));
break;
}
case 5: {
float x_9 = ((floor((uv_8.x * 56.0)) + 0.5) / 56.0);
float _e144 = band((abs(((x_9 * 2.0) - 1.0)) * 0.9));
float _e163 = hash(vec2((x_9 * 90.0), 2.0));
float d_11 = ((((uv_8.y - 1.06) + (e_12 * 1.16)) + (k_15 * ((0.5 * _e144) - 0.12))) + ((0.03 * k_15) * _e163));
vec3 _e166 = c;
float _e170 = _group_0_binding_0_fs.size.y;
vec3 _e176 = tint(x_9);
c = (mix(_e62, _e166, clamp((d_11 * _e170), 0.0, 1.0)) + (((_e176 * exp((-(abs(d_11)) * 70.0))) * k_15) * 0.9));
break;
}
case 4: {
float d_12 = ((((e_12 * 1.2) - 0.1) - (uv_8.x * 0.8)) - (uv_8.y * 0.2));
vec3 _e199 = c;
vec4 _e206 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e199, lisse(-0.02, 0.02, d_12)) + ((mix(_e206.xyz, vec3(1.0), 0.4) * exp((-(abs(d_12)) * 30.0))) * 0.8));
break;
}
case 6: {
break;
}
default: {
vec3 _e221 = c;
c = mix(_e62, _e221, e_12);
break;
}
}
}
vec3 _e223 = c;
vec3 _e224 = sparkle(uv_8);
float _e228 = _group_0_binding_0_fs.ground.w;
if ((_e228 > 0.5)) {
local = (kind_3 >= 0);
} else {
local = false;
}
bool _e236 = local;
if (_e236) {
local_1 = (kind_3 != 6);
} else {
local_1 = false;
}
bool _e242 = local_1;
c = (_e223 + (_e224 * (_e242 ? e_12 : 1.0)));
vec3 _e247 = c;
float _e249 = vignette(uv_8, 0.35);
vec4 _e251 = dither((_e247 * _e249), uv_8);
_fs2p_location0 = _e251;
return;
}
