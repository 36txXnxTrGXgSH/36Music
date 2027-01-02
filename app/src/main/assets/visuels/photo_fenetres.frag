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
const float TAU = 6.2831855;
const int SHOWN = 7;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
uniform highp sampler2D _group_1_binding_0_fs;
uniform highp sampler2D _group_1_binding_1_fs;
uniform highp sampler2D _group_1_binding_2_fs;
uniform highp sampler2DArray _group_1_binding_5_fs;
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f_3 = (clamp(x, 0.0, 1.0) * 63.0);
uint i_6 = uint(f_3);
uint j = min((i_6 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_6 / 4u)][(i_6 % 4u)];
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
vec2 i_7 = floor(p_1);
vec2 f_4 = fract(p_1);
vec2 s_1 = ((f_4 * f_4) * (vec2(3.0) - (2.0 * f_4)));
float _e10 = hash(i_7);
float _e15 = hash((i_7 + vec2(1.0, 0.0)));
float _e22 = hash((i_7 + vec2(0.0, 1.0)));
float _e27 = hash((i_7 + vec2(1.0, 1.0)));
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
float notch(float every) {
float _e4 = _group_0_binding_0_fs.subject.w;
float i_8 = floor((_e4 / every));
float _e12 = _group_0_binding_0_fs.shape.w;
float _e19 = _group_0_binding_0_fs.subject.w;
return ((i_8 - 1.0) + (((_e19 - (i_8 * every)) < 0.5) ? lisse(0.0, 0.42, _e12) : 1.0));
}
float slip(float a_1, float b, float x_1) {
float t_2 = clamp(((x_1 - a_1) / (b - a_1)), 0.0, 1.0);
return ((t_2 * t_2) * (3.0 - (2.0 * t_2)));
}
Place place(vec2 uv_2, float aspect, float zoom, vec2 shift) {
bool local_2 = false;
vec2 p_5 = (((uv_2 - vec2(0.5)) / vec2(zoom)) + shift);
float _e10 = ratio();
if (!((aspect > _e10))) {
local_2 = (aspect < (_e10 * 0.62));
} else {
local_2 = true;
}
bool _e19 = local_2;
if (_e19) {
return Place((vec2(((p_5.x * _e10) / aspect), p_5.y) + vec2(0.5)), (1.0 / zoom));
}
return Place((vec2(p_5.x, ((p_5.y * aspect) / _e10)) + vec2(0.5)), ((aspect / _e10) / zoom));
}
float lod(vec2 size, float k_1) {
float _e7 = _group_0_binding_0_fs.size.y;
return max(log2(((size.y * k_1) / _e7)), 0.0);
}
float frame(Place at) {
vec2 d_2 = (abs((at.q - vec2(0.5))) - vec2(0.5));
float _e13 = _group_0_binding_0_fs.photo.x;
return max((d_2.x * _e13), d_2.y);
}
vec3 soft(highp sampler2D t_1, float a_2, vec2 uv_3, float level) {
vec3 c_2 = vec3(0.0);
int i_1 = 0;
float _e4 = ratio();
vec2 s_2 = (((a_2 > _e4) ? vec2((_e4 / a_2), 1.0) : vec2(1.0, (a_2 / _e4))) * 0.9);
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
float k_4 = (float(_e23) * 0.785);
vec2 o = (((vec2(cos(k_4), sin(k_4)) * exp2(level)) * 0.9) / vec2(uvec2(textureSize(t_1, 0).xy)));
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
vec3 at_now(Place at_1, vec2 uv_5) {
bool local_4 = false;
float _e9 = lod(vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)), at_1.k);
vec4 _e10 = textureLod(_group_1_binding_0_fs, vec2(at_1.q), _e9);
vec3 c_5 = _e10.xyz;
float _e12 = frame(at_1);
float _e18 = _group_0_binding_0_fs.size.y;
float d_3 = ((_e12 / at_1.k) * _e18);
if (!((d_3 < -1.0))) {
float _e28 = _group_0_binding_0_fs.photo.x;
float _e29 = ratio();
local_4 = (_e28 > (_e29 * 0.62));
} else {
local_4 = true;
}
bool _e34 = local_4;
if (_e34) {
return c_5;
}
vec3 _e36 = blurry(uv_5, 5.0);
return mix(c_5, ((_e36 * 0.45) * (1.0 - (0.5 * exp((-(max(d_3, 0.0)) * 0.03))))), lisse(-1.0, 0.0, d_3));
}
vec4 contour(Place at_2) {
vec4 f = vec4(0.0);
vec2 q_8 = clamp(at_2.q, vec2(0.0), vec2(1.0));
vec4 _e10 = textureLod(_group_1_binding_2_fs, vec2(q_8), 0.0);
f = _e10;
float _e13 = f.x;
float _e19 = _group_0_binding_0_fs.photo.x;
f.x = (_e13 + length(((at_2.q - q_8) * vec2(_e19, 1.0))));
float _e27 = f.x;
f.x = (_e27 / at_2.k);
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
vec3 sparkle(vec2 uv_6) {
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
vec2 p_6 = (uv_6 * vec2(_e12, 1.0));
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
float k_5 = float(_e31);
float z = (0.5 + (0.28 * k_5));
n = (5.0 + (3.0 * k_5));
move = vec2(0.0);
s = 0.0;
if ((kind == 1)) {
float _e51 = _group_0_binding_0_fs.time;
float _e62 = _group_0_binding_0_fs.time;
move = ((vec2((0.012 * sin(((_e51 * 0.2) + k_5))), 0.012) * _e62) * z);
s = 0.0016;
}
if ((kind == 2)) {
float _e70 = _group_0_binding_0_fs.time;
float _e84 = _group_0_binding_0_fs.time;
move = (vec2((0.02 * sin(((_e70 * 0.3) + (k_5 * 2.0)))), (-0.1 * z)) * _e84);
s = 0.003;
n = (6.0 + (4.0 * k_5));
}
if ((kind == 4)) {
float _e95 = _group_0_binding_0_fs.time;
float _e107 = _group_0_binding_0_fs.time;
move = (vec2((0.03 * sin(((_e95 * 0.5) + k_5))), (0.12 * z)) * _e107);
s = 0.002;
}
if ((kind == 5)) {
float _e117 = _group_0_binding_0_fs.time;
move = ((vec2(0.01, 0.006) * _e117) * z);
s = 0.0022;
}
if ((kind == 3)) {
float _e143 = _group_0_binding_0_fs.time;
vec2 q_9 = (((p_6 + vec2((uv_6.y * 0.1), 0.0)) * vec2((38.0 + (14.0 * k_5)), (1.3 + (0.2 * k_5)))) + vec2((k_5 * 7.0), (-(_e143) * (1.9 + (0.5 * k_5)))));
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
vec2 q_10 = (((p_6 + _e197) * _e199) + vec2((k_5 * 17.3)));
vec2 id = floor(q_10);
float _e206 = hash(id);
if ((_e206 < ((kind == 2) ? 0.6 : 0.35))) {
continue;
}
float _e216 = hash((id + vec2(4.0)));
vec2 o_1 = ((vec2(_e206, _e216) - vec2(0.5)) * 0.6);
float _e229 = n;
float d_4 = (length(((fract(q_10) - vec2(0.5)) - o_1)) / _e229);
float _e231 = s;
float r_1 = (((_e231 * (0.5 + _e216)) * z) * push);
if ((d_4 > (r_1 * 9.0))) {
continue;
}
float v_4 = (lisse((r_1 * 1.3), (r_1 * 0.3), d_4) + (0.35 * exp(((-(d_4) / r_1) * 0.55))));
if ((kind == 4)) {
vec3 _e255 = c_3;
vec4 _e262 = _group_0_binding_0_fs.accent;
float _e267 = band(_e216);
c_3 = (_e255 + (((mix(vec3(1.0, 0.45, 0.12), _e262.xyz, 0.25) * v_4) * (0.5 + (1.2 * _e267))) * (0.3 + uv_6.y)));
} else {
if ((kind == 5)) {
vec3 _e280 = c_3;
vec4 _e283 = _group_0_binding_0_fs.accent;
float _e288 = _group_0_binding_0_fs.time;
float _e305 = band(_e216);
c_3 = (_e280 + (((_e283.xyz * v_4) * pow((0.5 + (0.5 * sin(((_e288 * (1.0 + (2.0 * _e216))) + (_e206 * 40.0))))), 3.0)) * (0.6 + (1.6 * _e305))));
} else {
vec3 _e312 = c_3;
float _e327 = band(_e216);
c_3 = (_e312 + (((vec3(1.0) * v_4) * ((kind == 2) ? 0.6 : 0.34)) * (0.5 + (((kind == 2) ? 0.8 : 1.3) * _e327))));
}
}
}
}
vec3 _e336 = c_3;
return _e336;
}
vec2 glitch(vec2 uv_7, float force) {
float _e4 = _group_0_binding_0_fs.time;
float t_3 = floor((_e4 * 14.0));
float _e11 = hash(vec2(t_3, 1.0));
float y = floor((uv_7.y * (8.0 + (30.0 * _e11))));
float _e19 = hash(vec2(y, t_3));
float _e29 = hash(vec2(y, (t_3 + 5.0)));
return (uv_7 + vec2(((((_e19 - 0.5) * step((1.0 - (0.5 * force)), _e29)) * 0.22) * force), 0.0));
}
vec3 shot(View v_1, vec2 uv_8) {
float _e5 = _group_0_binding_0_fs.photo.x;
Place _e8 = place(uv_8, _e5, v_1.zoom, v_1.shift);
vec3 _e9 = at_now(_e8, uv_8);
return _e9;
}
vec3 far(vec2 uv_9) {
vec3 _e2 = blurry(uv_9, 5.0);
return _e2;
}
vec3 tile(float i_2, vec2 q_2, float tall) {
int k_6 = (int((abs(i_2) + 0.5)) % 16);
float _e9 = px();
float l_1 = max((log2((_e9 / max(tall, 0.001))) + 10.0), 0.0);
float _e22 = _group_0_binding_0_fs.ground.y;
if ((float(k_6) >= _e22)) {
float a_3 = _group_0_binding_0_fs.photo.x;
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2((((q_2 - vec2(0.5)) * min(vec2((1.0 / a_3), a_3), vec2(1.0))) + vec2(0.5))), (l_1 + 1.0));
return _e45.xyz;
}
vec4 _e49 = textureLod(_group_1_binding_5_fs, vec3(q_2, k_6), l_1);
return _e49.xyz;
}
View view(vec2 uv0_, vec2 uv_10) {
float age = _group_0_binding_0_fs.look.z;
float force_1 = _group_0_binding_0_fs.look.y;
float _e20 = _group_0_binding_0_fs.bass;
float _e25 = _group_0_binding_0_fs.beat;
float zoom_2 = ((1.07 + (0.05 * min((age * 0.06), 1.0))) + (((0.02 * _e20) + (0.014 * _e25)) * force_1));
vec4 _e33 = _group_0_binding_0_fs.drift;
vec2 shift_1 = ((_e33.xy * 0.028) * (min((age * 0.05), 1.5) - 0.5));
float _e47 = _group_0_binding_0_fs.photo.x;
Place _e48 = place(uv_10, _e47, zoom_2, shift_1);
vec4 _e49 = contour(_e48);
vec4 _e52 = _group_0_binding_0_fs.accent;
vec4 _e56 = _group_0_binding_0_fs.second;
float _e58 = turn(_e49);
vec3 col = mix(_e52.xyz, _e56.xyz, (1.0 - abs(((_e58 * 2.0) - 1.0))));
float _e67 = inside(_e49);
return View(uv0_, uv_10, _e48, _e49, _e67, col, zoom_2, shift_1, force_1);
}
vec4 pose(float i_3, float k_2) {
float _e7 = _group_0_binding_0_fs.photo.w;
vec2 _e10 = hash2_(vec2(((i_3 * 3.0) + _e7), k_2));
float _e18 = _group_0_binding_0_fs.photo.w;
vec2 _e23 = hash2_(vec2(((i_3 * 5.0) + 1.0), (k_2 + (_e18 * 2.0))));
float _e35 = ratio();
float x_2 = ((((fract((((i_3 * 3.0) + 0.5) / 7.0)) - 0.5) * 0.78) * _e35) + ((_e10.x - 0.5) * 0.14));
float tall_1 = (0.17 + (0.1 * _e23.x));
return vec4(x_2, ((fract((((i_3 * 0.382) + 0.13) + (0.25 * _e10.y))) - 0.5) * 0.6), (tall_1 * mix(0.9, 1.45, _e23.y)), tall_1);
}
vec3 content(View v_2, int i_4, vec2 q_3, vec2 half_1, float k_3) {
vec2 _e11 = hash2_(vec2((float(i_4) * 7.0), (k_3 + 11.0)));
if (((i_4 % 2) == 0)) {
float zoom_3 = (1.6 + (1.2 * _e11.x));
float _e29 = ratio();
vec3 _e36 = shot(v_2, ((((_e11 - vec2(0.5)) * 0.7) + vec2(0.5)) + ((q_3 / vec2(_e29, 1.0)) / vec2(zoom_3))));
return _e36;
}
float big = max(half_1.x, half_1.y);
vec3 _e53 = tile(floor((_e11.x * 16.0)), (((q_3 / vec2(big)) * 0.5) + vec2(0.5)), (big * 2.0));
return _e53;
}
vec3 effect(View v_3) {
vec3 c_4 = vec3(0.0);
int top = -1;
int below = -1;
float d_1 = 9.0;
vec2 q_4 = vec2(0.0);
vec2 half_2 = vec2(1.0);
vec2 q2_ = vec2(0.0);
vec2 half2_ = vec2(1.0);
float shade = 1.0;
float shade2_ = 1.0;
int i_5 = 0;
vec4 w = vec4(0.0);
bool local_5 = false;
float _e5 = ratio();
vec2 p_7 = ((v_3.uv - vec2(0.5)) * vec2(_e5, 1.0));
float _e10 = notch(4.0);
float a_4 = floor(_e10);
float e = (_e10 - a_4);
float shown = (a_4 + step(0.5, e));
float _e20 = _group_0_binding_0_fs.shape.z;
int count = ((_e20 > 0.7) ? SHOWN : 5);
vec3 _e26 = far(v_3.uv);
float _e30 = _group_0_binding_0_fs.level1_.x;
c_4 = (_e26 * (0.34 + (0.16 * _e30)));
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e157 = i_5;
i_5 = (_e157 + 1);
}
loop_init_3 = false;
int _e61 = i_5;
if ((_e61 < count)) {
} else {
break;
}
{
int _e63 = i_5;
vec4 _e65 = pose(float(_e63), a_4);
w = _e65;
if ((e > 0.0)) {
vec4 _e69 = w;
int _e70 = i_5;
vec4 _e74 = pose(float(_e70), (a_4 + 1.0));
w = mix(_e69, _e74, e);
}
int _e76 = i_5;
float _e82 = band(((float(_e76) + 0.5) / 7.5));
vec4 _e83 = w;
float _e94 = _group_0_binding_0_fs.beat;
vec2 s_3 = ((_e83.zw * ((1.0 + (((0.16 * _e82) * _e82) * v_3.force)) + (0.05 * _e94))) * (1.0 - (0.25 * sin((e * 3.14159)))));
vec4 _e107 = w;
float _e112 = _group_0_binding_0_fs.time;
int _e115 = i_5;
vec2 o_2 = ((p_7 - _e107.xy) - vec2(0.0, (0.012 * sin(((_e112 * 0.7) + (float(_e115) * 2.0))))));
float _e127 = box(o_2, s_3, 0.012);
float _e128 = shade;
float _e134 = box((o_2 - vec2(0.0, 0.012)), s_3, 0.012);
shade = (_e128 * (1.0 - (0.45 * exp((-(max(_e134, 0.0)) * 22.0)))));
float _e146 = px();
if ((_e127 < (0.75 * _e146))) {
int _e150 = top;
below = _e150;
vec2 _e151 = q_4;
q2_ = _e151;
vec2 _e152 = half_2;
half2_ = _e152;
float _e153 = shade;
shade2_ = _e153;
int _e154 = i_5;
top = _e154;
q_4 = o_2;
half_2 = s_3;
d_1 = _e127;
shade = 1.0;
}
}
}
int _e159 = top;
if ((_e159 < 0)) {
vec3 _e162 = c_4;
float _e163 = shade;
return (_e162 * _e163);
}
float _e165 = d_1;
float _e166 = covered(_e165);
vec3 _e167 = c_4;
float _e168 = shade2_;
c_4 = (_e167 * _e168);
if ((_e166 < 1.0)) {
int _e174 = below;
local_5 = (_e174 >= 0);
} else {
local_5 = false;
}
bool _e178 = local_5;
if (_e178) {
int _e179 = below;
vec2 _e180 = q2_;
vec2 _e181 = half2_;
vec3 _e182 = content(v_3, _e179, _e180, _e181, shown);
float _e183 = shade2_;
c_4 = (_e182 * _e183);
}
int _e185 = top;
vec3 _e189 = tint((float(_e185) / 6.0));
int _e190 = top;
vec2 _e191 = q_4;
vec2 _e192 = half_2;
vec3 _e193 = content(v_3, _e190, _e191, _e192, shown);
float _e194 = shade;
float _e198 = _group_0_binding_0_fs.beat;
vec3 inner = ((_e193 * _e194) * (0.95 + (0.15 * _e198)));
vec3 _e204 = c_4;
float _e209 = d_1;
float _e213 = _group_0_binding_0_fs.size.y;
return mix(_e204, (inner + ((mix(_e189, vec3(1.0), 0.5) * exp(((_e209 * _e213) * 0.45))) * 0.8)), _e166);
}
vec3 scene(vec2 uv_11) {
View _e1 = view(uv_11, uv_11);
vec3 _e2 = effect(_e1);
return _e2;
}
vec3 earlier(vec2 uv_12, float zoom_1) {
float _e5 = _group_0_binding_0_fs.ground.w;
if ((_e5 > 0.5)) {
vec2 q_11 = ((((uv_12 - vec2(0.5)) * 1.12) / vec2(zoom_1)) + vec2(0.5));
vec4 _e21 = textureLod(_group_1_binding_1_fs, vec2(q_11), 0.0);
float _e24 = vignette(q_11, 0.35);
return (_e21.xyz / vec3(_e24));
}
float _e30 = _group_0_binding_0_fs.photo.y;
Place _e33 = place(uv_12, _e30, zoom_1, vec2(0.0));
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
float e_1 = ((t_4 * t_4) * (3.0 - (2.0 * t_4)));
float k_7 = sin((t_4 * 3.14159));
vec2 uv_13 = in_.uv;
float _e18 = _group_0_binding_0_fs.drift.w;
int kind_1 = ((t_4 < 1.0) ? int((_e18 + 0.5)) : -1);
q = uv_13;
if ((kind_1 == 1)) {
q = (((uv_13 - vec2(0.5)) * (1.0 + (0.5 * (1.0 - e_1)))) + vec2(0.5));
}
if ((kind_1 == 2)) {
vec2 _e44 = glitch(uv_13, k_7);
q = _e44;
}
vec2 _e45 = q;
vec3 _e46 = scene(_e45);
c = _e46;
if ((kind_1 >= 0)) {
vec2 _e50 = q;
vec3 _e62 = earlier(((kind_1 == 2) ? _e50 : uv_13), ((kind_1 == 1) ? (1.12 + (e_1 * 0.9)) : 1.12));
switch(kind_1) {
case 1: {
vec3 _e63 = c;
c = mix(_e62, _e63, lisse(0.35, 0.75, e_1));
break;
}
case 2: {
vec3 _e68 = c;
float _e70 = q.y;
float _e76 = _group_0_binding_0_fs.time;
float _e81 = hash(vec2(floor((_e70 * 18.0)), floor((_e76 * 16.0))));
vec4 _e86 = _group_0_binding_0_fs.accent;
c = (((_e81 < e_1) ? _e68 : _e62) + ((_e86.xyz * k_7) * 0.12));
break;
}
case 3: {
float _e92 = ratio();
float _e101 = _group_0_binding_0_fs.photo.w;
float _e104 = fbm((((uv_13 * vec2(_e92, 1.0)) * 5.0) + vec2(_e101)));
float n_2 = (_e104 * 1.15);
float d_5 = (((e_1 * 1.2) - 0.1) - n_2);
vec3 _e112 = c;
vec4 _e119 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e112, lisse(-0.01, 0.01, d_5)) + ((_e119.xyz * exp((-(abs(d_5)) * 45.0))) * 1.2));
break;
}
case 5: {
float x_3 = ((floor((uv_13.x * 56.0)) + 0.5) / 56.0);
float _e144 = band((abs(((x_3 * 2.0) - 1.0)) * 0.9));
float _e163 = hash(vec2((x_3 * 90.0), 2.0));
float d_6 = ((((uv_13.y - 1.06) + (e_1 * 1.16)) + (k_7 * ((0.5 * _e144) - 0.12))) + ((0.03 * k_7) * _e163));
vec3 _e166 = c;
float _e170 = _group_0_binding_0_fs.size.y;
vec3 _e176 = tint(x_3);
c = (mix(_e62, _e166, clamp((d_6 * _e170), 0.0, 1.0)) + (((_e176 * exp((-(abs(d_6)) * 70.0))) * k_7) * 0.9));
break;
}
case 4: {
float d_7 = ((((e_1 * 1.2) - 0.1) - (uv_13.x * 0.8)) - (uv_13.y * 0.2));
vec3 _e199 = c;
vec4 _e206 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e199, lisse(-0.02, 0.02, d_7)) + ((mix(_e206.xyz, vec3(1.0), 0.4) * exp((-(abs(d_7)) * 30.0))) * 0.8));
break;
}
case 6: {
break;
}
default: {
vec3 _e221 = c;
c = mix(_e62, _e221, e_1);
break;
}
}
}
vec3 _e223 = c;
vec3 _e224 = sparkle(uv_13);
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
c = (_e223 + (_e224 * (_e242 ? e_1 : 1.0)));
vec3 _e247 = c;
float _e249 = vignette(uv_13, 0.35);
vec4 _e251 = dither((_e247 * _e249), uv_13);
_fs2p_location0 = _e251;
return;
}
