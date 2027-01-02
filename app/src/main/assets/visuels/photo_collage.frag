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
struct Piece {
vec2 at;
vec2 half_;
float turn;
float who;
float way;
float lift;
};
const float TAU = 6.2831855;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
uniform highp sampler2D _group_1_binding_0_fs;
uniform highp sampler2D _group_1_binding_1_fs;
uniform highp sampler2D _group_1_binding_2_fs;
uniform highp sampler2DArray _group_1_binding_5_fs;
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f_3 = (clamp(x, 0.0, 1.0) * 63.0);
uint i_5 = uint(f_3);
uint j = min((i_5 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_5 / 4u)][(i_5 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f_3));
}
float hash(vec2 p) {
uint h = 0u;
uvec2 q_5 = uvec2(ivec2(floor((p * 16.0))));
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
float noise(vec2 p_1) {
vec2 i_6 = floor(p_1);
vec2 f_4 = fract(p_1);
vec2 s_1 = ((f_4 * f_4) * (vec2(3.0) - (2.0 * f_4)));
float _e10 = hash(i_6);
float _e15 = hash((i_6 + vec2(1.0, 0.0)));
float _e22 = hash((i_6 + vec2(0.0, 1.0)));
float _e27 = hash((i_6 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_1.x), mix(_e22, _e27, s_1.x), s_1.y);
}
float fbm(vec2 q_1) {
vec2 p_2 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i = 0;
p_2 = q_1;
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
float vignette(vec2 uv_1, float k) {
return (1.0 - (k * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
float px() {
float _e3 = _group_0_binding_0_fs.size.y;
return (1.0 / _e3);
}
float box(vec2 p_3, vec2 half_, float r) {
vec2 q_6 = ((abs(p_3) - half_) + vec2(r));
return ((length(max(q_6, vec2(0.0))) + min(max(q_6.x, q_6.y), 0.0)) - r);
}
float covered(float d) {
float _e4 = _group_0_binding_0_fs.size.y;
return clamp((0.5 - (d * _e4)), 0.0, 1.0);
}
vec2 hash2_(vec2 p_4) {
uint h_1 = 0u;
uvec2 q_7 = uvec2(ivec2(floor(((p_4 + vec2(0.5)) * 16.0))));
h_1 = ((q_7.x * 1597334677u) ^ (q_7.y * 3812015801u));
uint _e17 = h_1;
uint _e18 = h_1;
h_1 = ((_e17 ^ (_e18 >> 16u)) * 2246822519u);
uint _e24 = h_1;
uint _e25 = h_1;
h_1 = ((_e24 ^ (_e25 >> 13u)) * 3266489917u);
uint _e31 = h_1;
uint _e32 = h_1;
h_1 = (_e31 ^ (_e32 >> 16u));
uint _e36 = h_1;
uint _e40 = h_1;
return (vec2(float((_e36 & 65535u)), float((_e40 >> 16u))) / vec2(65535.0));
}
float slip(float a_2, float b, float x_1) {
float t_2 = clamp(((x_1 - a_2) / (b - a_2)), 0.0, 1.0);
return ((t_2 * t_2) * (3.0 - (2.0 * t_2)));
}
Place place(vec2 uv_2, float aspect, float zoom, vec2 shift) {
bool local_2 = false;
vec2 p_6 = (((uv_2 - vec2(0.5)) / vec2(zoom)) + shift);
float _e10 = ratio();
if (!((aspect > _e10))) {
local_2 = (aspect < (_e10 * 0.62));
} else {
local_2 = true;
}
bool _e19 = local_2;
if (_e19) {
return Place((vec2(((p_6.x * _e10) / aspect), p_6.y) + vec2(0.5)), (1.0 / zoom));
}
return Place((vec2(p_6.x, ((p_6.y * aspect) / _e10)) + vec2(0.5)), ((aspect / _e10) / zoom));
}
float lod(vec2 size, float k_1) {
float _e7 = _group_0_binding_0_fs.size.y;
return max(log2(((size.y * k_1) / _e7)), 0.0);
}
vec3 soft(highp sampler2D t_1, float a_3, vec2 uv_3, float level) {
vec3 c_2 = vec3(0.0);
int i_1 = 0;
float _e4 = ratio();
vec2 s_2 = (((a_3 > _e4) ? vec2((_e4 / a_3), 1.0) : vec2(1.0, (a_3 / _e4))) * 0.9);
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e51 = i_1;
i_1 = (_e51 + 1);
}
loop_init_1 = false;
int _e20 = i_1;
if ((_e20 < 8)) {
} else {
break;
}
{
int _e23 = i_1;
float k_2 = (float(_e23) * 0.785);
vec2 o = (((vec2(cos(k_2), sin(k_2)) * exp2(level)) * 0.9) / vec2(uvec2(textureSize(t_1, 0).xy)));
vec3 _e37 = c_2;
vec4 _e47 = textureLod(t_1, vec2(((((uv_3 - vec2(0.5)) * s_2) + vec2(0.5)) + o)), level);
c_2 = (_e37 + _e47.xyz);
}
}
vec3 _e53 = c_2;
return (_e53 / vec3(8.0));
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
vec3 blurry(vec2 uv_4, float level_1) {
float _e2 = relay();
if ((_e2 >= 1.0)) {
float _e9 = _group_0_binding_0_fs.photo.x;
vec3 _e10 = soft(_group_1_binding_0_fs, _e9, uv_4, level_1);
return _e10;
}
float _e15 = _group_0_binding_0_fs.photo.y;
vec3 _e16 = soft(_group_1_binding_1_fs, _e15, uv_4, level_1);
float _e21 = _group_0_binding_0_fs.photo.x;
vec3 _e22 = soft(_group_1_binding_0_fs, _e21, uv_4, level_1);
return mix(_e16, _e22, _e2);
}
vec4 contour(Place at) {
vec4 f = vec4(0.0);
vec2 q_8 = clamp(at.q, vec2(0.0), vec2(1.0));
vec4 _e10 = textureLod(_group_1_binding_2_fs, vec2(q_8), 0.0);
f = _e10;
float _e13 = f.x;
float _e19 = _group_0_binding_0_fs.photo.x;
f.x = (_e13 + length(((at.q - q_8) * vec2(_e19, 1.0))));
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
vec3 sparkle(vec2 uv_5) {
vec3 c_3 = vec3(0.0);
int l = 0;
float n = 0.0;
vec2 move = vec2(0.0);
float s = 0.0;
float _e4 = _group_0_binding_0_fs.drift.z;
int kind = int((_e4 + 0.5));
if ((kind == 0)) {
return vec3(0.0);
}
float _e12 = ratio();
vec2 p_7 = (uv_5 * vec2(_e12, 1.0));
float _e21 = _group_0_binding_0_fs.bass;
float push = (1.0 + (0.6 * _e21));
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e334 = l;
l = (_e334 + 1);
}
loop_init_2 = false;
int _e28 = l;
if ((_e28 < 5)) {
} else {
break;
}
{
int _e31 = l;
float k_3 = float(_e31);
float z = (0.5 + (0.28 * k_3));
n = (5.0 + (3.0 * k_3));
move = vec2(0.0);
s = 0.0;
if ((kind == 1)) {
float _e51 = _group_0_binding_0_fs.time;
float _e62 = _group_0_binding_0_fs.time;
move = ((vec2((0.012 * sin(((_e51 * 0.2) + k_3))), 0.012) * _e62) * z);
s = 0.0016;
}
if ((kind == 2)) {
float _e70 = _group_0_binding_0_fs.time;
float _e84 = _group_0_binding_0_fs.time;
move = (vec2((0.02 * sin(((_e70 * 0.3) + (k_3 * 2.0)))), (-0.1 * z)) * _e84);
s = 0.003;
n = (6.0 + (4.0 * k_3));
}
if ((kind == 4)) {
float _e95 = _group_0_binding_0_fs.time;
float _e107 = _group_0_binding_0_fs.time;
move = (vec2((0.03 * sin(((_e95 * 0.5) + k_3))), (0.12 * z)) * _e107);
s = 0.002;
}
if ((kind == 5)) {
float _e117 = _group_0_binding_0_fs.time;
move = ((vec2(0.01, 0.006) * _e117) * z);
s = 0.0022;
}
if ((kind == 3)) {
float _e143 = _group_0_binding_0_fs.time;
vec2 q_9 = (((p_7 + vec2((uv_5.y * 0.1), 0.0)) * vec2((38.0 + (14.0 * k_3)), (1.3 + (0.2 * k_3)))) + vec2((k_3 * 7.0), (-(_e143) * (1.9 + (0.5 * k_3)))));
float _e153 = hash(floor(q_9));
vec2 f_5 = (fract(q_9) - vec2(0.5));
vec3 _e158 = c_3;
float _e184 = band(((_e153 - 0.72) / 0.28));
float _e191 = _group_0_binding_0_fs.beat;
c_3 = (_e158 + (((((vec3(0.75, 0.85, 1.0) * step(0.72, _e153)) * lisse(0.1, 0.0, abs(f_5.x))) * lisse(0.32, 0.0, abs(f_5.y))) * 0.16) * ((0.45 + (1.3 * _e184)) + (0.35 * _e191))));
continue;
}
vec2 _e197 = move;
float _e199 = n;
vec2 q_10 = (((p_7 + _e197) * _e199) + vec2((k_3 * 17.3)));
vec2 id = floor(q_10);
float _e206 = hash(id);
if ((_e206 < ((kind == 2) ? 0.6 : 0.35))) {
continue;
}
float _e216 = hash((id + vec2(4.0)));
vec2 o_1 = ((vec2(_e206, _e216) - vec2(0.5)) * 0.6);
float _e229 = n;
float d_2 = (length(((fract(q_10) - vec2(0.5)) - o_1)) / _e229);
float _e231 = s;
float r_1 = (((_e231 * (0.5 + _e216)) * z) * push);
if ((d_2 > (r_1 * 9.0))) {
continue;
}
float v_2 = (lisse((r_1 * 1.3), (r_1 * 0.3), d_2) + (0.35 * exp(((-(d_2) / r_1) * 0.55))));
if ((kind == 4)) {
vec3 _e255 = c_3;
vec4 _e262 = _group_0_binding_0_fs.accent;
float _e267 = band(_e216);
c_3 = (_e255 + (((mix(vec3(1.0, 0.45, 0.12), _e262.xyz, 0.25) * v_2) * (0.5 + (1.2 * _e267))) * (0.3 + uv_5.y)));
} else {
if ((kind == 5)) {
vec3 _e280 = c_3;
vec4 _e283 = _group_0_binding_0_fs.accent;
float _e288 = _group_0_binding_0_fs.time;
float _e305 = band(_e216);
c_3 = (_e280 + (((_e283.xyz * v_2) * pow((0.5 + (0.5 * sin(((_e288 * (1.0 + (2.0 * _e216))) + (_e206 * 40.0))))), 3.0)) * (0.6 + (1.6 * _e305))));
} else {
vec3 _e312 = c_3;
float _e327 = band(_e216);
c_3 = (_e312 + (((vec3(1.0) * v_2) * ((kind == 2) ? 0.6 : 0.34)) * (0.5 + (((kind == 2) ? 0.8 : 1.3) * _e327))));
}
}
}
}
vec3 _e336 = c_3;
return _e336;
}
vec2 glitch(vec2 uv_6, float force) {
float _e4 = _group_0_binding_0_fs.time;
float t_3 = floor((_e4 * 14.0));
float _e11 = hash(vec2(t_3, 1.0));
float y = floor((uv_6.y * (8.0 + (30.0 * _e11))));
float _e19 = hash(vec2(y, t_3));
float _e29 = hash(vec2(y, (t_3 + 5.0)));
return (uv_6 + vec2(((((_e19 - 0.5) * step((1.0 - (0.5 * force)), _e29)) * 0.22) * force), 0.0));
}
vec3 far(vec2 uv_7) {
vec3 _e2 = blurry(uv_7, 5.0);
return _e2;
}
vec3 tile(float i_2, vec2 q_2, float tall) {
int k_4 = (int((abs(i_2) + 0.5)) % 16);
float _e9 = px();
float l_1 = max((log2((_e9 / max(tall, 0.001))) + 10.0), 0.0);
float _e22 = _group_0_binding_0_fs.ground.y;
if ((float(k_4) >= _e22)) {
float a_4 = _group_0_binding_0_fs.photo.x;
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2((((q_2 - vec2(0.5)) * min(vec2((1.0 / a_4), a_4), vec2(1.0))) + vec2(0.5))), (l_1 + 1.0));
return _e45.xyz;
}
vec4 _e49 = textureLod(_group_1_binding_5_fs, vec3(q_2, k_4), l_1);
return _e49.xyz;
}
View view(vec2 uv0_, vec2 uv_8) {
float age = _group_0_binding_0_fs.look.z;
float force_1 = _group_0_binding_0_fs.look.y;
float _e20 = _group_0_binding_0_fs.bass;
float _e25 = _group_0_binding_0_fs.beat;
float zoom_2 = ((1.07 + (0.05 * min((age * 0.06), 1.0))) + (((0.02 * _e20) + (0.014 * _e25)) * force_1));
vec4 _e33 = _group_0_binding_0_fs.drift;
vec2 shift_1 = ((_e33.xy * 0.028) * (min((age * 0.05), 1.5) - 0.5));
float _e47 = _group_0_binding_0_fs.photo.x;
Place _e48 = place(uv_8, _e47, zoom_2, shift_1);
vec4 _e49 = contour(_e48);
vec4 _e52 = _group_0_binding_0_fs.accent;
vec4 _e56 = _group_0_binding_0_fs.second;
float _e58 = turn(_e49);
vec3 col = mix(_e52.xyz, _e56.xyz, (1.0 - abs(((_e58 * 2.0) - 1.0))));
float _e67 = inside(_e49);
return View(uv0_, uv_8, _e48, _e49, _e67, col, zoom_2, shift_1, force_1);
}
Piece piece(int i_3) {
float k_5 = float(i_3);
float beat = _group_0_binding_0_fs.subject.w;
float turnn = floor((((beat + 7.0) - k_5) / 7.0));
bool fresh = ((((beat + 7.0) - k_5) - (turnn * 7.0)) < 0.5);
float _e22 = _group_0_binding_0_fs.photo.w;
vec2 _e25 = hash2_(vec2(((k_5 * 3.0) + _e22), turnn));
vec2 _e33 = hash2_(vec2((k_5 + 9.0), ((turnn * 3.0) + 1.0)));
float _e37 = _group_0_binding_0_fs.shape.w;
float lift = (fresh ? exp((-(_e37) * 9.0)) : 0.0);
float _e54 = ratio();
float x_2 = ((((fract((((k_5 * 3.0) + 0.5) / 7.0)) - 0.5) * 0.86) * _e54) + ((_e25.x - 0.5) * 0.18));
float _e70 = band(((k_5 + 0.5) / 7.0));
float _e76 = _group_0_binding_0_fs.look.y;
float s_3 = ((0.155 + (0.085 * _e33.x)) + ((0.018 * _e70) * _e76));
if ((i_3 == 6)) {
float _e95 = _group_0_binding_0_fs.photo.x;
float _e103 = _group_0_binding_0_fs.beat;
return Piece(vec2(((_e25.x - 0.5) * 0.3), ((_e25.y - 0.5) * 0.12)), (vec2(clamp(_e95, 0.75, 1.6), 1.0) * (0.27 + (0.012 * _e103))), ((_e33.x - 0.5) * 0.18), -1.0, 0.0, lift);
}
return Piece(vec2(x_2, ((_e25.y - 0.5) * 0.66)), vec2((s_3 * mix(0.8, 1.35, _e33.y)), s_3), ((_e33.x - 0.5) * 0.7), floor((_e25.x * 16.0)), floor((_e33.y * 3.0)), lift);
}
vec3 print(Piece p_5, vec2 q_3, vec2 uv_9) {
vec3 c_4 = vec3(0.0);
float big = max(p_5.half_.x, p_5.half_.y);
if ((p_5.who < 0.0)) {
float a_5 = (p_5.half_.x / p_5.half_.y);
float _e20 = _group_0_binding_0_fs.photo.x;
float _e25 = _group_0_binding_0_fs.photo.x;
vec2 cut = min(vec2((a_5 / _e20), (_e25 / a_5)), vec2(1.0));
float _e50 = lod(vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)), ((cut.y * 0.5) / p_5.half_.y));
vec4 _e51 = textureLod(_group_1_binding_0_fs, vec2(((((q_3 / p_5.half_) * 0.5) * cut) + vec2(0.5))), _e50);
c_4 = _e51.xyz;
} else {
vec3 _e63 = tile(p_5.who, (((q_3 / vec2(big)) * 0.5) + vec2(0.5)), (big * 2.0));
c_4 = _e63;
}
if ((p_5.way < 0.5)) {
vec3 _e67 = c_4;
return _e67;
}
vec3 g = vec3(0.3, 0.59, 0.11);
vec3 _e76 = tile(p_5.who, vec2(0.5), 0.002);
float mean = dot(_e76, g);
vec3 _e78 = c_4;
float l_2 = clamp(((dot(_e78, g) / (mean + 0.04)) * 0.46), 0.0, 1.0);
vec4 _e90 = _group_0_binding_0_fs.accent;
vec4 _e94 = _group_0_binding_0_fs.second;
vec3 ink = (mix(_e90.xyz, _e94.xyz, step(1.5, p_5.way)) * 0.35);
if ((p_5.way < 1.5)) {
vec2 _e113 = _group_0_binding_0_fs.size;
float _e117 = hash(((uv_9 * _e113) * 0.5));
return mix((ink * 0.4), vec3(0.88, 0.86, 0.8), lisse(0.28, 0.62, (l_2 + (0.1 * (_e117 - 0.5)))));
}
mat2x2 _e129 = rot(0.5);
vec2 w = ((_e129 * q_3) * 95.0);
float dots = (length((fract(w) - vec2(0.5))) - (0.62 * sqrt(clamp((1.0 - l_2), 0.0, 1.0))));
float _e153 = _group_0_binding_0_fs.size.y;
return mix(ink, vec3(0.88, 0.85, 0.78), lisse(-0.8, 0.8, ((dots * _e153) / 95.0)));
}
vec3 effect(View v_1) {
vec3 c_5 = vec3(0.0);
float shade = 1.0;
int top = -1;
vec2 q_4 = vec2(0.0);
float d_1 = 9.0;
float torn = 0.0;
int i_4 = 0;
float rough = 0.0;
float _e5 = ratio();
vec2 p_8 = ((v_1.uv - vec2(0.5)) * vec2(_e5, 1.0));
float _e13 = noise((p_8 * vec2(90.0, 260.0)));
float _e18 = noise((p_8 * 34.0));
float grain = ((_e13 * 0.5) + (_e18 * 0.5));
vec4 _e28 = _group_0_binding_0_fs.back;
vec3 _e38 = far(v_1.uv);
c_5 = ((mix(vec3(0.4, 0.35, 0.29), _e28.xyz, 0.45) * (0.72 + (0.3 * grain))) + (_e38 * 0.1));
float _e46 = _group_0_binding_0_fs.shape.z;
int start = ((_e46 > 0.7) ? 0 : 2);
i_4 = start;
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e143 = i_4;
i_4 = (_e143 + 1);
}
loop_init_3 = false;
int _e64 = i_4;
if ((_e64 < 7)) {
} else {
break;
}
{
int _e67 = i_4;
Piece _e68 = piece(_e67);
mat2x2 _e75 = rot((-(_e68.turn) - (0.1 * _e68.lift)));
vec2 o_2 = ((_e75 * (p_8 - _e68.at)) / vec2((1.0 + (0.22 * _e68.lift))));
float _e88 = box(o_2, _e68.half_, 0.004);
float _e89 = shade;
shade = (_e89 * (1.0 - (0.5 * exp((-(max((_e88 - 0.004), 0.0)) * mix(34.0, 12.0, _e68.lift))))));
if ((_e88 > 0.012)) {
continue;
}
rough = 0.0;
if ((_e88 > -0.03)) {
int _e114 = i_4;
float _e120 = noise(((o_2 * 46.0) + vec2((float(_e114) * 7.0))));
float _e127 = noise((o_2 * 170.0));
rough = (((_e120 - 0.5) * 0.016) + ((_e127 - 0.5) * 0.004));
}
float _e133 = rough;
if (((_e88 + _e133) < 0.0)) {
int _e137 = i_4;
top = _e137;
q_4 = o_2;
float _e138 = rough;
d_1 = (_e88 + _e138);
float _e140 = rough;
torn = _e140;
shade = 1.0;
}
}
}
int _e145 = top;
if ((_e145 >= 0)) {
int _e148 = top;
Piece _e149 = piece(_e148);
float _e150 = d_1;
float _e151 = torn;
float white = lisse(-0.0105, -0.0085, (_e150 + (_e151 * 0.8)));
vec2 _e158 = q_4;
vec3 _e160 = print(_e149, _e158, v_1.uv);
c_5 = mix((_e160 * (0.94 + (0.12 * grain))), (vec3(0.9, 0.88, 0.83) * (0.84 + (0.2 * grain))), white);
mat2x2 _e177 = rot(0.75);
vec2 _e178 = q_4;
float _e190 = box((_e177 * (_e178 + (_e149.half_ * vec2(0.86, 0.88)))), vec2(0.052, 0.014), 0.001);
vec3 _e191 = c_5;
vec3 _e192 = c_5;
int _e195 = top;
vec3 _e199 = tint((float(_e195) / 6.0));
float _e203 = covered(_e190);
c_5 = mix(_e191, ((_e192 * 0.35) + (_e199 * 0.55)), (_e203 * 0.85));
}
vec3 _e207 = c_5;
float _e208 = shade;
float _e212 = _group_0_binding_0_fs.beat;
return ((_e207 * _e208) * (0.94 + (0.1 * _e212)));
}
vec3 scene(vec2 uv_10) {
View _e1 = view(uv_10, uv_10);
vec3 _e2 = effect(_e1);
return _e2;
}
vec3 earlier(vec2 uv_11, float zoom_1) {
float _e5 = _group_0_binding_0_fs.ground.w;
if ((_e5 > 0.5)) {
vec2 q_11 = ((((uv_11 - vec2(0.5)) * 1.12) / vec2(zoom_1)) + vec2(0.5));
vec4 _e21 = textureLod(_group_1_binding_1_fs, vec2(q_11), 0.0);
float _e24 = vignette(q_11, 0.35);
return (_e21.xyz / vec3(_e24));
}
float _e30 = _group_0_binding_0_fs.photo.y;
Place _e33 = place(uv_11, _e30, zoom_1, vec2(0.0));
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
float t_4 = _group_0_binding_0_fs.look.w;
float e = ((t_4 * t_4) * (3.0 - (2.0 * t_4)));
float k_6 = sin((t_4 * 3.14159));
vec2 uv_12 = in_.uv;
float _e18 = _group_0_binding_0_fs.drift.w;
int kind_1 = ((t_4 < 1.0) ? int((_e18 + 0.5)) : -1);
q = uv_12;
if ((kind_1 == 1)) {
q = (((uv_12 - vec2(0.5)) * (1.0 + (0.5 * (1.0 - e)))) + vec2(0.5));
}
if ((kind_1 == 2)) {
vec2 _e44 = glitch(uv_12, k_6);
q = _e44;
}
vec2 _e45 = q;
vec3 _e46 = scene(_e45);
c = _e46;
if ((kind_1 >= 0)) {
vec2 _e50 = q;
vec3 _e62 = earlier(((kind_1 == 2) ? _e50 : uv_12), ((kind_1 == 1) ? (1.12 + (e * 0.9)) : 1.12));
switch(kind_1) {
case 1: {
vec3 _e63 = c;
c = mix(_e62, _e63, lisse(0.35, 0.75, e));
break;
}
case 2: {
vec3 _e68 = c;
float _e70 = q.y;
float _e76 = _group_0_binding_0_fs.time;
float _e81 = hash(vec2(floor((_e70 * 18.0)), floor((_e76 * 16.0))));
vec4 _e86 = _group_0_binding_0_fs.accent;
c = (((_e81 < e) ? _e68 : _e62) + ((_e86.xyz * k_6) * 0.12));
break;
}
case 3: {
float _e92 = ratio();
float _e101 = _group_0_binding_0_fs.photo.w;
float _e104 = fbm((((uv_12 * vec2(_e92, 1.0)) * 5.0) + vec2(_e101)));
float n_2 = (_e104 * 1.15);
float d_3 = (((e * 1.2) - 0.1) - n_2);
vec3 _e112 = c;
vec4 _e119 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e112, lisse(-0.01, 0.01, d_3)) + ((_e119.xyz * exp((-(abs(d_3)) * 45.0))) * 1.2));
break;
}
case 5: {
float x_3 = ((floor((uv_12.x * 56.0)) + 0.5) / 56.0);
float _e144 = band((abs(((x_3 * 2.0) - 1.0)) * 0.9));
float _e163 = hash(vec2((x_3 * 90.0), 2.0));
float d_4 = ((((uv_12.y - 1.06) + (e * 1.16)) + (k_6 * ((0.5 * _e144) - 0.12))) + ((0.03 * k_6) * _e163));
vec3 _e166 = c;
float _e170 = _group_0_binding_0_fs.size.y;
vec3 _e176 = tint(x_3);
c = (mix(_e62, _e166, clamp((d_4 * _e170), 0.0, 1.0)) + (((_e176 * exp((-(abs(d_4)) * 70.0))) * k_6) * 0.9));
break;
}
case 4: {
float d_5 = ((((e * 1.2) - 0.1) - (uv_12.x * 0.8)) - (uv_12.y * 0.2));
vec3 _e199 = c;
vec4 _e206 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e199, lisse(-0.02, 0.02, d_5)) + ((mix(_e206.xyz, vec3(1.0), 0.4) * exp((-(abs(d_5)) * 30.0))) * 0.8));
break;
}
case 6: {
break;
}
default: {
vec3 _e221 = c;
c = mix(_e62, _e221, e);
break;
}
}
}
vec3 _e223 = c;
vec3 _e224 = sparkle(uv_12);
float _e228 = _group_0_binding_0_fs.ground.w;
if ((_e228 > 0.5)) {
local = (kind_1 >= 0);
} else {
local = false;
}
bool _e236 = local;
if (_e236) {
local_1 = (kind_1 != 6);
} else {
local_1 = false;
}
bool _e242 = local_1;
c = (_e223 + (_e224 * (_e242 ? e : 1.0)));
vec3 _e247 = c;
float _e249 = vignette(uv_12, 0.35);
vec4 _e251 = dither((_e247 * _e249), uv_12);
_fs2p_location0 = _e251;
return;
}
