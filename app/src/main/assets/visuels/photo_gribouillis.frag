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
struct Ink {
float white;
float under;
float rank;
float old;
};
const float TAU = 6.2831855;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
uniform highp sampler2D _group_1_binding_0_fs;
uniform highp sampler2D _group_1_binding_1_fs;
uniform highp sampler2D _group_1_binding_2_fs;
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f_4 = (clamp(x, 0.0, 1.0) * 63.0);
uint i_8 = uint(f_4);
uint j = min((i_8 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_8 / 4u)][(i_8 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f_4));
}
float hash(vec2 p) {
uint h = 0u;
uvec2 q_6 = uvec2(ivec2(floor((p * 16.0))));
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
float noise(vec2 p_1) {
vec2 i_9 = floor(p_1);
vec2 f_5 = fract(p_1);
vec2 s_4 = ((f_5 * f_5) * (vec2(3.0) - (2.0 * f_5)));
float _e10 = hash(i_9);
float _e15 = hash((i_9 + vec2(1.0, 0.0)));
float _e22 = hash((i_9 + vec2(0.0, 1.0)));
float _e27 = hash((i_9 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_4.x), mix(_e22, _e27, s_4.x), s_4.y);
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
float vignette(vec2 uv_1, float k) {
return (1.0 - (k * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
float px() {
float _e3 = _group_0_binding_0_fs.size.y;
return (1.0 / _e3);
}
vec2 hash2_(vec2 p_3) {
uint h_2 = 0u;
uvec2 q_7 = uvec2(ivec2(floor(((p_3 + vec2(0.5)) * 16.0))));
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
float until() {
float _e3 = _group_0_binding_0_fs.eye.z;
return _e3;
}
float slip(float a_2, float b, float x_1) {
float t_5 = clamp(((x_1 - a_2) / (b - a_2)), 0.0, 1.0);
return ((t_5 * t_5) * (3.0 - (2.0 * t_5)));
}
float luma(vec3 c_2) {
return dot(c_2, vec3(0.3, 0.59, 0.11));
}
Place place(vec2 uv_2, float aspect, float zoom, vec2 shift) {
bool local_2 = false;
vec2 p_9 = (((uv_2 - vec2(0.5)) / vec2(zoom)) + shift);
float _e10 = ratio();
if (!((aspect > _e10))) {
local_2 = (aspect < (_e10 * 0.62));
} else {
local_2 = true;
}
bool _e19 = local_2;
if (_e19) {
return Place((vec2(((p_9.x * _e10) / aspect), p_9.y) + vec2(0.5)), (1.0 / zoom));
}
return Place((vec2(p_9.x, ((p_9.y * aspect) / _e10)) + vec2(0.5)), ((aspect / _e10) / zoom));
}
float lod(vec2 size, float k_1) {
float _e7 = _group_0_binding_0_fs.size.y;
return max(log2(((size.y * k_1) / _e7)), 0.0);
}
float frame(Place at) {
vec2 d_11 = (abs((at.q - vec2(0.5))) - vec2(0.5));
float _e13 = _group_0_binding_0_fs.photo.x;
return max((d_11.x * _e13), d_11.y);
}
vec3 soft(highp sampler2D t_1, float a_3, vec2 uv_3, float level) {
vec3 c_3 = vec3(0.0);
int i_1 = 0;
float _e4 = ratio();
vec2 s_5 = (((a_3 > _e4) ? vec2((_e4 / a_3), 1.0) : vec2(1.0, (a_3 / _e4))) * 0.9);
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
float k_5 = (float(_e23) * 0.785);
vec2 o_1 = (((vec2(cos(k_5), sin(k_5)) * exp2(level)) * 0.9) / vec2(uvec2(textureSize(t_1, 0).xy)));
vec3 _e37 = c_3;
vec4 _e47 = textureLod(t_1, vec2(((((uv_3 - vec2(0.5)) * s_5) + vec2(0.5)) + o_1)), level);
c_3 = (_e37 + _e47.xyz);
}
}
vec3 _e53 = c_3;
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
vec3 c_7 = _e10.xyz;
float _e12 = frame(at_1);
float _e18 = _group_0_binding_0_fs.size.y;
float d_12 = ((_e12 / at_1.k) * _e18);
if (!((d_12 < -1.0))) {
float _e28 = _group_0_binding_0_fs.photo.x;
float _e29 = ratio();
local_4 = (_e28 > (_e29 * 0.62));
} else {
local_4 = true;
}
bool _e34 = local_4;
if (_e34) {
return c_7;
}
vec3 _e36 = blurry(uv_5, 5.0);
return mix(c_7, ((_e36 * 0.45) * (1.0 - (0.5 * exp((-(max(d_12, 0.0)) * 0.03))))), lisse(-1.0, 0.0, d_12));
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
vec3 c_4 = vec3(0.0);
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
vec2 p_10 = (uv_6 * vec2(_e12, 1.0));
float _e21 = _group_0_binding_0_fs.bass;
float push = (1.0 + (0.6 * _e21));
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e304 = l;
l = (_e304 + 1);
}
loop_init_2 = false;
int _e28 = l;
if ((_e28 < 5)) {
} else {
break;
}
{
int _e31 = l;
float k_6 = float(_e31);
float z = (0.5 + (0.28 * k_6));
n = (5.0 + (3.0 * k_6));
move = vec2(0.0);
s = 0.0;
if ((kind == 1)) {
float _e51 = _group_0_binding_0_fs.time;
float _e62 = _group_0_binding_0_fs.time;
move = ((vec2((0.012 * sin(((_e51 * 0.2) + k_6))), 0.012) * _e62) * z);
s = 0.0016;
}
if ((kind == 2)) {
float _e70 = _group_0_binding_0_fs.time;
float _e84 = _group_0_binding_0_fs.time;
move = (vec2((0.02 * sin(((_e70 * 0.3) + (k_6 * 2.0)))), (-0.1 * z)) * _e84);
s = 0.003;
n = (6.0 + (4.0 * k_6));
}
if ((kind == 4)) {
float _e95 = _group_0_binding_0_fs.time;
float _e107 = _group_0_binding_0_fs.time;
move = (vec2((0.03 * sin(((_e95 * 0.5) + k_6))), (0.12 * z)) * _e107);
s = 0.002;
}
if ((kind == 5)) {
float _e117 = _group_0_binding_0_fs.time;
move = ((vec2(0.01, 0.006) * _e117) * z);
s = 0.0022;
}
if ((kind == 3)) {
float _e143 = _group_0_binding_0_fs.time;
vec2 q_9 = (((p_10 + vec2((uv_6.y * 0.1), 0.0)) * vec2((38.0 + (14.0 * k_6)), (1.3 + (0.2 * k_6)))) + vec2((k_6 * 7.0), (-(_e143) * (1.9 + (0.5 * k_6)))));
float _e153 = hash(floor(q_9));
vec2 f_6 = (fract(q_9) - vec2(0.5));
vec3 _e158 = c_4;
c_4 = (_e158 + (((((vec3(0.75, 0.85, 1.0) * step(0.72, _e153)) * lisse(0.1, 0.0, abs(f_6.x))) * lisse(0.32, 0.0, abs(f_6.y))) * 0.16) * ((0.45 + (1.3 * band(((_e153 - 0.72) / 0.28)))) + (0.35 * _group_0_binding_0_fs.beat))));
continue;
}
vec2 _e181 = move;
float _e183 = n;
vec2 q_10 = (((p_10 + _e181) * _e183) + vec2((k_6 * 17.3)));
vec2 id = floor(q_10);
float _e190 = hash(id);
if ((_e190 < ((kind == 2) ? 0.6 : 0.35))) {
continue;
}
float _e196 = hash((id + vec2(4.0)));
vec2 o_2 = ((vec2(_e190, _e196) - vec2(0.5)) * 0.6);
float _e209 = n;
float d_13 = (length(((fract(q_10) - vec2(0.5)) - o_2)) / _e209);
float _e211 = s;
float r_1 = (((_e211 * (0.5 + _e196)) * z) * push);
if ((d_13 > (r_1 * 9.0))) {
continue;
}
float v_3 = (lisse((r_1 * 1.3), (r_1 * 0.3), d_13) + (0.35 * exp(((-(d_13) / r_1) * 0.55))));
if ((kind == 4)) {
vec3 _e235 = c_4;
vec4 _e242 = _group_0_binding_0_fs.accent;
float _e247 = band(_e196);
c_4 = (_e235 + (((mix(vec3(1.0, 0.45, 0.12), _e242.xyz, 0.25) * v_3) * (0.5 + (1.2 * _e247))) * (0.3 + uv_6.y)));
} else {
if ((kind == 5)) {
vec3 _e260 = c_4;
vec4 _e263 = _group_0_binding_0_fs.accent;
float _e268 = _group_0_binding_0_fs.time;
float _e285 = band(_e196);
c_4 = (_e260 + (((_e263.xyz * v_3) * pow((0.5 + (0.5 * sin(((_e268 * (1.0 + (2.0 * _e196))) + (_e190 * 40.0))))), 3.0)) * (0.6 + (1.6 * _e285))));
} else {
vec3 _e292 = c_4;
c_4 = (_e292 + (((vec3(1.0) * v_3) * ((kind == 2) ? 0.6 : 0.34)) * (0.5 + (((kind == 2) ? 0.8 : 1.3) * band(_e196)))));
}
}
}
}
vec3 _e306 = c_4;
return _e306;
}
vec2 glitch(vec2 uv_7, float force) {
float _e4 = _group_0_binding_0_fs.time;
float t_6 = floor((_e4 * 14.0));
float _e11 = hash(vec2(t_6, 1.0));
float y = floor((uv_7.y * (8.0 + (30.0 * _e11))));
float _e19 = hash(vec2(y, t_6));
float _e29 = hash(vec2(y, (t_6 + 5.0)));
return (uv_7 + vec2(((((_e19 - 0.5) * step((1.0 - (0.5 * force)), _e29)) * 0.22) * force), 0.0));
}
vec3 shot(View v_1, vec2 uv_8) {
float _e5 = _group_0_binding_0_fs.photo.x;
Place _e8 = place(uv_8, _e5, v_1.zoom, v_1.shift);
vec3 _e9 = at_now(_e8, uv_8);
return _e9;
}
float mean() {
vec4 _e5 = textureLod(_group_1_binding_0_fs, vec2(vec2(0.5)), 16.0);
float _e7 = luma(_e5.xyz);
return _e7;
}
vec2 heart() {
vec4 _e5 = _group_0_binding_0_fs.subject;
float _e10 = _group_0_binding_0_fs.photo.x;
float _e17 = _group_0_binding_0_fs.subject.z;
return ((_e17 > 0.5) ? (_e5.xy / vec2(_e10, 1.0)) : vec2(0.5, 0.44));
}
View view(vec2 uv0_, vec2 uv_9) {
float age = _group_0_binding_0_fs.look.z;
float force_1 = _group_0_binding_0_fs.look.y;
float _e20 = _group_0_binding_0_fs.bass;
float _e25 = _group_0_binding_0_fs.beat;
float zoom_2 = ((1.07 + (0.05 * min((age * 0.06), 1.0))) + (((0.02 * _e20) + (0.014 * _e25)) * force_1));
vec4 _e33 = _group_0_binding_0_fs.drift;
vec2 shift_1 = ((_e33.xy * 0.028) * (min((age * 0.05), 1.5) - 0.5));
float _e47 = _group_0_binding_0_fs.photo.x;
Place _e48 = place(uv_9, _e47, zoom_2, shift_1);
vec4 _e49 = contour(_e48);
vec4 _e52 = _group_0_binding_0_fs.accent;
vec4 _e56 = _group_0_binding_0_fs.second;
float _e58 = turn(_e49);
vec3 col = mix(_e52.xyz, _e56.xyz, (1.0 - abs(((_e58 * 2.0) - 1.0))));
float _e67 = inside(_e49);
return View(uv0_, uv_9, _e48, _e49, _e67, col, zoom_2, shift_1, force_1);
}
vec2 boil(vec2 p_4, float step_) {
float _e8 = noise(((p_4 * 9.0) + vec2((step_ * 7.3))));
float _e18 = noise((((p_4 * 9.0) + vec2((step_ * 7.3))) + vec2(40.0)));
return (vec2(_e8, _e18) - vec2(0.5));
}
float posed(float n_1, float t_2) {
return ((floor((((t_2 * 24.0) / n_1) + 0.001)) * n_1) / 24.0);
}
float felt(float d, float w, vec2 p_5, float s_1) {
float _e6 = px();
if ((d > ((w * 2.6) + _e6))) {
return 0.0;
}
float _e16 = noise(((p_5 * 150.0) + vec2((s_1 * 9.0))));
float _e23 = noise(((p_5 * 17.0) + vec2((s_1 * 3.0))));
float wide = (w * (0.72 + (0.55 * _e23)));
float _e29 = px();
float _e31 = px();
return (lisse((wide + _e29), (wide - (_e31 * 1.5)), (d + (((_e16 - 0.5) * w) * 0.55))) * (0.8 + (0.2 * step(0.22, _e16))));
}
float two(float a_4, float b_1) {
return min(a_4, b_1);
}
float arc(vec2 q_2, vec2 c_5, vec2 r, float from, float turn_1, float t0_, float t1_, float g) {
bool local_5 = false;
if ((g <= t0_)) {
return 9.0;
}
vec2 e = ((q_2 - c_5) / r);
float a_7 = fract((((atan(e.y, e.x) / TAU) - from) * sign(turn_1)));
float done = (abs(turn_1) * min(((g - t0_) / (t1_ - t0_)), 1.0));
if ((a_7 > done)) {
local_5 = (done < 1.0);
} else {
local_5 = false;
}
bool _e34 = local_5;
if (_e34) {
return 9.0;
}
return (abs((length(e) - 1.0)) * min(r.x, r.y));
}
float seg(vec2 p_6, vec2 a_5, vec2 b_2) {
vec2 e_1 = (b_2 - a_5);
return length(((p_6 - a_5) - (e_1 * clamp((dot((p_6 - a_5), e_1) / max(dot(e_1, e_1), 1e-6)), 0.0, 1.0))));
}
float st(vec2 q_3, vec2 a_6, vec2 b_3, float t0_1, float t1_1, float g_1) {
if ((g_1 <= t0_1)) {
return 9.0;
}
float _e14 = seg(q_3, a_6, mix(a_6, b_3, min(((g_1 - t0_1) / (t1_1 - t0_1)), 1.0)));
return _e14;
}
float draw(vec2 q_4, int k_2, float g_2) {
float d_1 = 0.0;
bool local_6 = false;
int i_2 = 0;
float d_2 = 0.0;
bool local_7 = false;
float d_3 = 0.0;
float d_4 = 0.0;
float d_5 = 0.0;
float d_6 = 9.0;
bool local_8 = false;
float d_7 = 9.0;
int i_3 = 0;
bool local_9 = false;
bool local_10 = false;
float d_8 = 9.0;
int i_4 = 0;
float d_9 = 9.0;
int i_5 = 0;
float d_10 = 0.0;
switch(k_2) {
case 0: {
float _e12 = arc(q_4, vec2(0.0), vec2(0.92, 0.56), 0.02, 1.0, 0.0, 0.35, g_2);
float _e23 = arc(q_4, vec2(0.04, 0.02), vec2(0.84, 0.62), 0.3, 1.0, 0.25, 0.55, g_2);
float _e24 = two(_e12, _e23);
d_1 = _e24;
float l_1 = length(q_4);
float w_1 = ((l_1 / 0.085) - (atan(q_4.y, q_4.x) / TAU));
if ((g_2 > 0.5)) {
local_6 = (l_1 < 0.4);
} else {
local_6 = false;
}
bool _e42 = local_6;
if (_e42) {
float _e43 = d_1;
d_1 = min(_e43, (abs((w_1 - roundEven(w_1))) * 0.085));
}
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e88 = i_2;
i_2 = (_e88 + 1);
}
loop_init_3 = false;
int _e52 = i_2;
if ((_e52 < 5)) {
} else {
break;
}
{
int _e55 = i_2;
float a_8 = (0.55 + (0.5 * float(_e55)));
vec2 e_2 = vec2(cos(a_8), sin(a_8));
float _e64 = d_1;
int _e73 = i_2;
int _e79 = i_2;
float _e85 = st(q_4, (e_2 * vec2(0.95, 0.66)), (e_2 * vec2(1.16, 0.98)), (0.7 + (0.05 * float(_e73))), (0.76 + (0.05 * float(_e79))), g_2);
d_1 = min(_e64, _e85);
}
}
float _e90 = d_1;
return _e90;
}
case 1: {
float y_1 = (((0.55 * q_4.x) * q_4.x) - 0.45);
if ((abs(q_4.x) > 1.0)) {
return 9.0;
}
float e_3 = (q_4.y - y_1);
float reach = ((g_2 * 2.4) - 1.0);
float open = (0.42 * (1.0 - (q_4.x * q_4.x)));
if ((q_4.x > reach)) {
return 9.0;
}
d_2 = (min(abs(e_3), abs((e_3 - open))) * 0.85);
float z_1 = (abs((fract((q_4.x * 3.5)) - 0.5)) * 2.0);
if ((e_3 > 0.0)) {
local_7 = (e_3 < open);
} else {
local_7 = false;
}
bool _e141 = local_7;
if (_e141) {
float _e142 = d_2;
d_2 = min(_e142, (abs((e_3 - (open * (0.14 + (0.72 * z_1))))) * 0.42));
}
float _e153 = d_2;
float _e162 = st(q_4, vec2(-1.0, 0.1), vec2(-1.12, 0.3), 0.0, 0.1, g_2);
float _e171 = st(q_4, vec2(1.0, 0.1), vec2(1.12, 0.3), 0.9, 1.0, g_2);
float _e172 = two(_e162, _e171);
d_2 = min(_e153, _e172);
float _e174 = d_2;
return _e174;
}
case 2: {
float x_2 = clamp(q_4.x, -0.95, 0.95);
float z_2 = (1.0 - (abs((fract(((x_2 * 1.315) + 0.5)) - 0.5)) * 2.0));
float top = (-0.1 + ((0.95 * z_2) * (0.8 + (0.2 * cos((x_2 * 3.0))))));
d_3 = length(vec2((q_4.x - x_2), ((q_4.y - top) * 0.44)));
float _e212 = d_3;
float _e221 = st(q_4, vec2(-0.95, -0.62), vec2(0.95, -0.55), 0.55, 0.75, g_2);
float _e230 = st(q_4, vec2(0.92, -0.5), vec2(-0.9, -0.7), 0.75, 0.95, g_2);
float _e231 = two(_e221, _e230);
d_3 = min(_e212, _e231);
float _e233 = d_3;
float _e242 = st(q_4, vec2(-0.95, -0.1), vec2(-0.95, -0.62), 0.45, 0.55, g_2);
float _e251 = st(q_4, vec2(0.95, -0.1), vec2(0.95, -0.55), 0.45, 0.55, g_2);
float _e252 = two(_e242, _e251);
d_3 = min(_e233, _e252);
float _e254 = d_3;
return ((q_4.x > ((g_2 * 3.0) - 1.0)) ? 9.0 : _e254);
}
case 3: {
float _e271 = st(q_4, vec2(-0.8, 0.8), vec2(0.8, -0.8), 0.0, 0.2, g_2);
float _e280 = st(q_4, vec2(0.8, 0.85), vec2(-0.85, -0.75), 0.2, 0.4, g_2);
float _e281 = two(_e271, _e280);
d_4 = _e281;
float _e283 = d_4;
float _e292 = st(q_4, vec2(-0.9, 0.68), vec2(0.7, -0.9), 0.4, 0.6, g_2);
float _e301 = st(q_4, vec2(0.68, 0.92), vec2(-0.72, -0.86), 0.6, 0.8, g_2);
float _e302 = two(_e292, _e301);
d_4 = min(_e283, _e302);
float _e304 = d_4;
float _e313 = st(q_4, vec2(-0.66, 0.9), vec2(0.9, -0.66), 0.8, 1.0, g_2);
return min(_e304, _e313);
}
case 4: {
float _e323 = st(q_4, vec2(0.25, 1.0), vec2(-0.45, 0.02), 0.0, 0.25, g_2);
float _e332 = st(q_4, vec2(-0.45, 0.02), vec2(0.12, 0.1), 0.25, 0.4, g_2);
float _e333 = two(_e323, _e332);
d_5 = _e333;
float _e335 = d_5;
float _e344 = st(q_4, vec2(0.12, 0.1), vec2(-0.3, -1.0), 0.4, 0.65, g_2);
float _e353 = st(q_4, vec2(-0.3, -1.0), vec2(0.55, 0.28), 0.65, 0.85, g_2);
float _e354 = two(_e344, _e353);
d_5 = min(_e335, _e354);
float _e356 = d_5;
float _e365 = st(q_4, vec2(0.55, 0.28), vec2(0.02, 0.24), 0.85, 0.92, g_2);
float _e374 = st(q_4, vec2(0.02, 0.24), vec2(0.25, 1.0), 0.92, 1.0, g_2);
float _e375 = two(_e365, _e374);
return min(_e356, _e375);
}
case 5: {
vec2 m = vec2(abs(q_4.x), q_4.y);
float a_9 = (atan(m.x, -(m.y)) / 3.14159);
if ((a_9 < (g_2 * 1.4))) {
float lobe = abs((length((m - vec2(0.42, 0.34))) - 0.46));
float _e406 = seg(m, vec2(0.8, 0.08), vec2(0.0, -0.9));
if ((m.y > (0.34 - (0.62 * (m.x - 0.42))))) {
local_8 = (m.y > 0.06);
} else {
local_8 = false;
}
bool _e422 = local_8;
d_6 = (_e422 ? lobe : _e406);
}
float _e424 = d_6;
float _e433 = st(q_4, vec2(0.02, 0.6), vec2(-0.16, 0.24), 0.6, 0.7, g_2);
float _e442 = st(q_4, vec2(-0.16, 0.24), vec2(0.14, -0.06), 0.7, 0.8, g_2);
float _e451 = st(q_4, vec2(0.14, -0.06), vec2(-0.06, -0.5), 0.8, 1.0, g_2);
return min(_e424, min(_e433, min(_e442, _e451)));
}
case 6: {
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e494 = i_3;
i_3 = (_e494 + 1);
}
loop_init_4 = false;
int _e459 = i_3;
if ((_e459 < 5)) {
} else {
break;
}
{
int _e462 = i_3;
float j_1 = float(_e462);
float a_10 = ((j_1 * 2.5133) + 1.5708);
float b_4 = (((j_1 + 1.0) * 2.5133) + 1.5708);
float _e474 = d_7;
float _e491 = st(q_4, (vec2(cos(a_10), sin(a_10)) * 0.95), (vec2(cos(b_4), sin(b_4)) * 0.95), (j_1 / 5.0), ((j_1 + 1.0) / 5.0), g_2);
d_7 = min(_e474, _e491);
}
}
float _e496 = d_7;
return _e496;
}
case 7: {
float l_2 = length(q_4);
float w_2 = ((l_2 / 0.235) - ((atan(q_4.y, q_4.x) / TAU) + 0.5));
float i_10 = roundEven(w_2);
if ((l_2 < g_2)) {
local_9 = (l_2 < 0.98);
} else {
local_9 = false;
}
bool _e519 = local_9;
if (_e519) {
local_10 = (i_10 >= 0.0);
} else {
local_10 = false;
}
bool _e525 = local_10;
return (_e525 ? (abs((w_2 - i_10)) * 0.235) : 9.0);
}
case 8: {
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e589 = i_4;
i_4 = (_e589 + 1);
}
loop_init_5 = false;
int _e532 = i_4;
if ((_e532 < 3)) {
} else {
break;
}
{
int _e535 = i_4;
float j_2 = (float(_e535) - 1.0);
vec2 a_11 = vec2((j_2 * 0.52), 0.0);
float lean = (j_2 * 0.2);
float _e545 = d_8;
int _e554 = i_4;
int _e558 = i_4;
float _e564 = st(q_4, (a_11 + vec2(lean, 0.9)), (a_11 + vec2((lean * 0.2), -0.28)), (float(_e554) * 0.3), ((float(_e558) * 0.3) + 0.2), g_2);
int _e573 = i_4;
int _e579 = i_4;
float _e585 = st(q_4, (a_11 + vec2(-0.02, -0.66)), (a_11 + vec2(0.03, -0.7)), ((float(_e573) * 0.3) + 0.2), ((float(_e579) * 0.3) + 0.3), g_2);
float _e586 = two(_e564, _e585);
d_8 = min(_e545, _e586);
}
}
float _e591 = d_8;
return (_e591 * 0.8);
}
case 9: {
float y_2 = clamp(q_4.y, -0.8, 0.8);
if ((q_4.y < (0.85 - (1.7 * g_2)))) {
return 9.0;
}
float z_3 = (((abs((fract((y_2 * 4.5)) - 0.5)) * 4.0) - 1.0) * (0.92 - (0.35 * abs(y_2))));
return length(vec2(((q_4.x - z_3) * 0.12), (q_4.y - y_2)));
}
case 10: {
bool loop_init_6 = true;
while(true) {
if (!loop_init_6) {
int _e680 = i_5;
i_5 = (_e680 + 1);
}
loop_init_6 = false;
int _e633 = i_5;
if ((_e633 < 4)) {
} else {
break;
}
{
int _e636 = i_5;
float j_3 = (float(_e636) - 1.5);
vec2 a_12 = vec2((j_3 * 0.52), -0.8);
vec2 tip = vec2(((j_3 * 0.58) + 0.12), (0.3 + (0.55 * cos((j_3 * 1.1)))));
int _e656 = i_5;
float t_7 = (float(_e656) * 0.24);
float _e660 = d_9;
float _e667 = st(q_4, (a_12 + vec2(-0.24, 0.0)), tip, t_7, (t_7 + 0.12), g_2);
float _e676 = st(q_4, tip, (a_12 + vec2(0.26, 0.0)), (t_7 + 0.12), (t_7 + 0.24), g_2);
float _e677 = two(_e667, _e676);
d_9 = min(_e660, _e677);
}
}
float _e682 = d_9;
return _e682;
}
default: {
float _e693 = arc(q_4, vec2(0.0, 0.22), vec2(0.62, 0.7), 0.0, 0.5, 0.0, 0.35, g_2);
d_10 = _e693;
float _e695 = d_10;
float _e704 = st(q_4, vec2(-0.62, 0.22), vec2(-0.7, -0.72), 0.35, 0.5, g_2);
float _e713 = st(q_4, vec2(0.62, 0.22), vec2(0.68, -0.74), 0.35, 0.5, g_2);
float _e714 = two(_e704, _e713);
d_10 = min(_e695, _e714);
float x_3 = clamp(q_4.x, -0.69, 0.68);
float z_4 = (abs((fract((x_3 * 2.2)) - 0.5)) * 0.66);
if ((g_2 > 0.55)) {
float _e730 = d_10;
d_10 = min(_e730, length(vec2((q_4.x - x_3), (((q_4.y + 0.86) - z_4) * 0.55))));
}
if ((g_2 > 0.75)) {
float _e744 = d_10;
d_10 = min(_e744, min((length(((q_4 - vec2(-0.22, 0.34)) * vec2(1.3, 0.8))) - 0.09), min((length(((q_4 - vec2(0.24, 0.36)) * vec2(1.3, 0.8))) - 0.1), (length(((q_4 - vec2(0.02, -0.06)) * vec2(1.2, 0.7))) - 0.13))));
}
float _e781 = d_10;
return _e781;
}
}
}
Ink ink_at(vec2 p_7, float n_2, float t_3, float s_2, vec2 mid, float f_3) {
Ink o = Ink(0.0, 0.0, 0.0, 0.0);
int i_6 = 0;
vec2 at_3 = vec2(0.0);
vec2 q_5 = vec2(0.0);
vec2 _e14 = boil((p_7 * 0.9), s_2);
vec2 _e21 = boil((p_7 * 3.1), (s_2 + 3.0));
vec2 wob = ((_e14 * 0.016) + (_e21 * 0.005));
float _e27 = until();
float _e28 = slip(0.1, 0.6, _e27);
if ((_e28 <= 0.0)) {
Ink _e31 = o;
return _e31;
}
bool loop_init_7 = true;
while(true) {
if (!loop_init_7) {
int _e291 = i_6;
i_6 = (_e291 + 1);
}
loop_init_7 = false;
int _e34 = i_6;
if ((_e34 < 9)) {
} else {
break;
}
{
int _e37 = i_6;
float j_4 = float(_e37);
float born = (0.055 * j_4);
float _e43 = posed(2.0, (t_3 - born));
if ((_e43 < 0.0)) {
continue;
}
vec2 _e53 = hash2_(vec2((n_2 + 1.0), ((j_4 * 3.0) + 1.0)));
int _e54 = i_6;
bool big = (_e54 < 3);
float a_13 = ((((j_4 * 0.382) + (0.1 * _e53.x)) + (0.13 * n_2)) * TAU);
vec2 far = (big ? vec2(0.34, 0.3) : vec2(0.44, 0.4));
float _e76 = ratio();
at_3 = (mid + vec2(((cos(a_13) * _e76) * far.x), (sin(a_13) * far.y)));
vec2 _e86 = at_3;
float _e87 = ratio();
float _e93 = ratio();
at_3 = clamp(_e86, vec2((-(_e87) * 0.43), -0.36), vec2((_e93 * 0.43), 0.38));
float _e112 = _group_0_binding_0_fs.beat;
float size_1 = ((big ? (0.12 + (0.05 * _e53.y)) : (0.06 + (0.045 * _e53.y))) * (1.0 + ((0.1 * _e112) * f_3)));
float smear = exp((-(_e43) * 16.0));
vec2 _e123 = at_3;
vec2 e0_ = (p_7 - _e123);
if ((dot(e0_, e0_) > ((((size_1 * size_1) * 3.4) + (smear * 0.12)) + 0.004))) {
continue;
}
float _e138 = _group_0_binding_0_fs.subject.w;
vec2 _e142 = hash2_(vec2(_e138, (j_4 + 9.0)));
vec2 hop = (((_e142 - vec2(0.5)) * 0.03) * f_3);
vec2 _e149 = at_3;
vec2 dir = normalize(((_e149 - mid) + vec2(0.001)));
q_5 = (((e0_ + wob) - hop) + ((dir * 0.13) * smear));
vec2 _e162 = q_5;
vec2 _e163 = q_5;
q_5 = (_e162 - (((dir * dot(_e163, dir)) * 0.72) * smear));
float lean_1 = ((_e53.x - 0.5) * 0.8);
float _e176 = hash(vec2(s_2, j_4));
mat2x2 _e182 = rot((lean_1 + ((_e176 - 0.5) * 0.1)));
vec2 _e183 = q_5;
vec2 now_1 = ((_e182 * _e183) / vec2(size_1));
if ((max(abs(now_1.x), abs(now_1.y)) > 1.6)) {
continue;
}
float _e201 = hash(vec2((n_2 + 1.0), ((j_4 * 3.0) + 2.0)));
int _e205 = i_6;
int k_7 = ((int((_e201 * 11.99)) + (_e205 * 5)) % 12);
float w_3 = ((big ? 0.0052 : 0.0034) * (1.0 + (1.4 * smear)));
float g_3 = min(((_e43 * 3.2) + 0.25), 1.0);
float _e229 = draw((now_1 + vec2(0.07, -0.06)), k_7, g_3);
float _e235 = felt((_e229 * size_1), (w_3 * 1.9), p_7, (s_2 + 5.0));
float c_8 = (_e235 * _e28);
float _e238 = o.under;
if ((c_8 > _e238)) {
o.under = c_8;
o.rank = j_4;
}
float _e244 = o.white;
float _e245 = draw(now_1, k_7, g_3);
float _e247 = felt((_e245 * size_1), w_3, p_7, s_2);
o.white = max(_e244, (_e247 * _e28));
float _e253 = hash(vec2((s_2 - 1.0), j_4));
mat2x2 _e259 = rot((lean_1 + ((_e253 - 0.5) * 0.24)));
vec2 _e260 = q_5;
vec2 before_1 = ((_e259 * (_e260 + vec2(0.013, -0.009))) / vec2(size_1));
if ((_e43 > 0.1)) {
float _e272 = o.old;
float _e281 = draw(before_1, k_7, min((((_e43 - 0.085) * 3.2) + 0.25), 1.0));
float _e287 = felt((_e281 * size_1), (w_3 * 1.2), p_7, (s_2 - 1.0));
o.old = max(_e272, (_e287 * _e28));
}
}
}
Ink _e293 = o;
return _e293;
}
vec2 jolt(float t_4, float fall) {
vec2 _e7 = hash2_(vec2(floor((t_4 * 24.0)), 41.0));
return ((_e7 - vec2(0.5)) * exp((-(t_4) * fall)));
}
vec3 loud(float k_3) {
int i_11 = (int(k_3) % 3);
vec3 c_9 = ((i_11 == 2) ? vec3(0.95, 1.0, 0.12) : ((i_11 == 1) ? vec3(0.1, 0.9, 1.0) : vec3(1.0, 0.16, 0.55)));
vec3 _e23 = tint(0.8);
float _e24 = luma(_e23);
vec3 _e30 = hue(fract((_e24 + (0.33 * float(i_11)))));
return mix(c_9, _e30, 0.18);
}
float slash(vec2 p_8, vec2 mid_1, float n_3, float k_4, float s_3) {
bool local_11 = false;
vec2 _e7 = hash2_(vec2(n_3, 77.0));
mat2x2 _e13 = rot(((_e7.x - 0.5) * 0.7));
vec2 q0_ = (_e13 * (p_8 - mid_1));
if (!((abs(q0_.y) > 0.38))) {
local_11 = (k_4 <= 0.0);
} else {
local_11 = true;
}
bool _e26 = local_11;
if (_e26) {
return 0.0;
}
vec2 _e30 = boil((p_8 * 0.7), s_3);
vec2 q_11 = (q0_ + (_e30 * 0.03));
float _e35 = ratio();
float x_4 = (q_11.x / (_e35 * 0.4));
float y_3 = q_11.y;
if ((abs(x_4) > 1.25)) {
return 0.0;
}
float z_5 = ((abs((fract((((x_4 * 3.4) * 0.5) + (0.25 * _e7.y))) - 0.5)) * 4.0) - 1.0);
float d_14 = (abs((y_3 - ((z_5 * 0.3) * (1.0 - ((0.35 * x_4) * x_4))))) * 0.36);
if ((x_4 > ((k_4 * 2.6) - 1.25))) {
return 0.0;
}
float _e87 = noise(vec2(((y_3 - (z_5 * 0.3)) * 95.0), ((x_4 * 5.0) + s_3)));
return ((lisse(0.034, 0.026, d_14) * step(0.34, (_e87 + (0.25 * lisse(0.03, 0.0, d_14))))) * 0.92);
}
vec3 effect(View v_2) {
vec3 c_6 = vec3(0.0);
bool local_12 = false;
bool local_13 = false;
vec3 mad = vec3(0.0);
int i_7 = 0;
float _e1 = since();
float n_5 = _group_0_binding_0_fs.eye.x;
float f_7 = min(v_2.force, 1.3);
float _e12 = _group_0_binding_0_fs.eye.w;
bool first = (_e12 < 0.5);
float _e17 = _group_0_binding_0_fs.time;
float s_6 = floor((_e17 * 12.0));
float _e21 = ratio();
vec2 r2_ = vec2(_e21, 1.0);
vec2 p_11 = (vec2((v_2.uv.x - 0.5), (0.5 - v_2.uv.y)) * r2_);
float _e37 = _group_0_binding_0_fs.subject.z;
bool own = (_e37 > 0.5);
float hit = ((first ? (0.25 * exp((-(_e1) * 3.0))) : exp((-(_e1) * 3.4))) * f_7);
vec2 _e52 = heart();
float _e63 = _group_0_binding_0_fs.photo.x;
float _e64 = ratio();
float _e72 = _group_0_binding_0_fs.subject.z;
vec2 mid_2 = ((((_e52 - vec2(0.5)) * vec2(1.0, -1.0)) * vec2(min(_e63, _e64), 1.0)) * step(0.5, _e72));
Ink _e76 = ink_at(p_11, n_5, _e1, s_6, mid_2, f_7);
float _e77 = ratio();
vec2 cell = vec2(floor(((26.0 * _e77) / 1.78)), 15.0);
vec2 b_5 = floor((v_2.uv * cell));
vec2 _e99 = hash2_(((b_5 + vec2((floor((_e1 * 9.0)) * 3.0))) + vec2((n_5 * 7.0))));
float _e115 = hash((((b_5 * 1.7) + vec2((n_5 * 3.0))) + vec2(floor((_e1 * 5.0)))));
float drag = (step((1.0 - (0.6 * hit)), _e115) * step(0.02, hit));
vec2 run = (((vec2((_e99.x - 0.5), ((_e99.y - 0.5) * 0.35)) * 0.16) * drag) * hit);
float line = floor((v_2.uv.y * 90.0));
float _e139 = hash(vec2(line, s_6));
float _e156 = hash(vec2(floor((v_2.uv.y * 24.0)), (s_6 + 4.0)));
float tear = ((((_e139 - 0.5) * 0.05) * step((0.93 - (0.1 * hit)), _e156)) * (0.12 + hit));
vec2 _e165 = boil(p_11, s_6);
float bump = (((_e76.under * 0.006) + (_e165.x * 0.0035)) * f_7);
vec2 _e187 = jolt(_e1, 8.0);
vec2 uv_12 = (((v_2.uv + ((run + vec2(tear, 0.0)) * (1.0 - (0.55 * v_2.m)))) + (vec2(bump, -(bump)) / r2_)) + ((((_e187 * 0.022) * f_7) * (first ? 0.0 : 1.0)) / r2_));
float _e203 = _group_0_binding_0_fs.beat;
vec2 split = (vec2(((0.0016 + (0.012 * hit)) + ((0.003 * _e203) * f_7)), 0.0) / r2_);
vec3 _e211 = shot(v_2, uv_12);
vec3 _e213 = shot(v_2, (uv_12 + split));
vec3 _e217 = shot(v_2, (uv_12 - split));
c_6 = vec3(_e213.x, _e211.y, _e217.z);
float _e224 = _group_0_binding_0_fs.photo.x;
Place _e227 = place(uv_12, _e224, v_2.zoom, v_2.shift);
vec4 _e228 = contour(_e227);
float _e229 = inside(_e228);
vec3 _e230 = c_6;
vec3 _e231 = c_6;
c_6 = mix(_e230, (_e231 * 0.72), ((1.0 - _e229) * float(own)));
vec3 _e239 = loud(n_5);
vec3 _e242 = loud((n_5 + 1.0));
float _e244 = posed(2.0, _e1);
float k_8 = (_e244 * 3.4);
float _e249 = until();
float _e250 = slip(0.1, 0.5, _e249);
float gone = ((_e250 * (0.34 + (0.66 * exp((-(max((_e1 - 0.9), 0.0)) * 1.1))))) * (first ? 0.0 : 1.0));
float behind = (1.0 - (_e229 * float(own)));
float keep = (behind * gone);
vec3 _e273 = c_6;
float _e284 = slash((p_11 + vec2(0.022, 0.016)), mid_2, n_5, (k_8 - 0.18), (s_6 - 1.0));
c_6 = mix(_e273, (_e242 * 0.95), ((_e284 * keep) * 0.55));
vec3 _e289 = c_6;
float _e290 = slash(p_11, mid_2, n_5, k_8, s_6);
c_6 = mix(_e289, _e239, ((_e290 * keep) * 0.88));
vec3 _e295 = c_6;
c_6 = mix(_e295, _e242, (_e76.old * 0.45));
vec3 _e300 = c_6;
vec3 _e303 = loud((_e76.rank + n_5));
c_6 = mix(_e300, (_e303 * 0.98), (_e76.under * 0.86));
vec3 _e310 = c_6;
c_6 = mix(_e310, vec3(0.97, 0.96, 0.93), _e76.white);
if (!(first)) {
local_12 = (_e1 < 0.16666667);
} else {
local_12 = false;
}
bool _e323 = local_12;
if (_e323) {
local_13 = (f_7 > 0.25);
} else {
local_13 = false;
}
bool _e329 = local_13;
if (_e329) {
float _e330 = mean();
float cut = clamp(((_e330 * 1.2) + 0.03), 0.06, 0.8);
float _e342 = luma(_e211);
float lit = lisse((cut * 0.96), (cut * 1.04), _e342);
bool odd = (floor(((_e1 * 24.0) / 2.0)) > 0.5);
vec3 a_14 = (odd ? (_e239 * 0.8) : vec3(0.03, 0.01, 0.05));
vec3 b_6 = (odd ? vec3(0.04, 0.02, 0.07) : _e239);
mad = mix(a_14, b_6, lit);
vec3 _e365 = mad;
float _e366 = slash(p_11, mid_2, n_5, k_8, s_6);
mad = mix(_e365, _e242, ((_e366 * behind) * 0.9));
vec3 _e371 = mad;
mad = mix(_e371, vec3(0.97), max(_e76.white, (_e76.under * 0.8)));
vec3 _e380 = c_6;
vec3 _e381 = mad;
c_6 = mix(_e380, _e381, min(f_7, 1.0));
}
if (!(first)) {
bool loop_init_8 = true;
while(true) {
if (!loop_init_8) {
int _e470 = i_7;
i_7 = (_e470 + 1);
}
loop_init_8 = false;
int _e388 = i_7;
if ((_e388 < 2)) {
} else {
break;
}
{
int _e391 = i_7;
float j_5 = float(_e391);
vec2 q_12 = ((p_11 * (9.0 + (7.0 * j_5))) + vec2((j_5 * 5.0)));
vec2 id_1 = floor(q_12);
vec2 _e411 = hash2_(((id_1 + vec2((n_5 * 13.0))) + vec2((j_5 * 3.0))));
if ((_e411.x > 0.86)) {
vec2 e_4 = ((fract(q_12) - vec2(0.5)) - ((vec2(_e411.y, fract((_e411.x * 37.0))) - vec2(0.5)) * 0.5));
float _e445 = slip(0.0, 0.1, (_e1 - (0.3 * fract((_e411.y * 9.0)))));
float r_2 = (((0.05 + (0.11 * _e411.y)) * _e445) * gone);
vec3 _e448 = c_6;
vec3 _e452 = loud((_e411.y * 9.0));
c_6 = mix(_e448, _e452, ((lisse(r_2, (r_2 * 0.8), length((e_4 * vec2(1.0, (0.85 + (0.3 * _e411.y)))))) * behind) * 0.9));
}
}
}
}
vec3 _e472 = c_6;
return _e472;
}
vec3 scene(vec2 uv_10) {
View _e1 = view(uv_10, uv_10);
vec3 _e2 = effect(_e1);
return _e2;
}
vec3 earlier(vec2 uv_11, float zoom_1) {
float _e5 = _group_0_binding_0_fs.ground.w;
if ((_e5 > 0.5)) {
vec2 q_13 = ((((uv_11 - vec2(0.5)) * 1.12) / vec2(zoom_1)) + vec2(0.5));
vec4 _e21 = textureLod(_group_1_binding_1_fs, vec2(q_13), 0.0);
float _e24 = vignette(q_13, 0.35);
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
float t_8 = _group_0_binding_0_fs.look.w;
float e_5 = ((t_8 * t_8) * (3.0 - (2.0 * t_8)));
float k_9 = sin((t_8 * 3.14159));
vec2 uv_13 = in_.uv;
float _e18 = _group_0_binding_0_fs.drift.w;
int kind_1 = ((t_8 < 1.0) ? int((_e18 + 0.5)) : -1);
q = uv_13;
if ((kind_1 == 1)) {
q = (((uv_13 - vec2(0.5)) * (1.0 + (0.5 * (1.0 - e_5)))) + vec2(0.5));
}
if ((kind_1 == 2)) {
vec2 _e44 = glitch(uv_13, k_9);
q = _e44;
}
vec2 _e45 = q;
vec3 _e46 = scene(_e45);
c = _e46;
if ((kind_1 >= 0)) {
vec2 _e50 = q;
vec3 _e62 = earlier(((kind_1 == 2) ? _e50 : uv_13), ((kind_1 == 1) ? (1.12 + (e_5 * 0.9)) : 1.12));
switch(kind_1) {
case 1: {
vec3 _e63 = c;
c = mix(_e62, _e63, lisse(0.35, 0.75, e_5));
break;
}
case 2: {
vec3 _e68 = c;
float _e70 = q.y;
float _e76 = _group_0_binding_0_fs.time;
float _e81 = hash(vec2(floor((_e70 * 18.0)), floor((_e76 * 16.0))));
vec4 _e86 = _group_0_binding_0_fs.accent;
c = (((_e81 < e_5) ? _e68 : _e62) + ((_e86.xyz * k_9) * 0.12));
break;
}
case 3: {
float _e92 = ratio();
float _e101 = _group_0_binding_0_fs.photo.w;
float _e104 = fbm((((uv_13 * vec2(_e92, 1.0)) * 5.0) + vec2(_e101)));
float n_6 = (_e104 * 1.15);
float d_15 = (((e_5 * 1.2) - 0.1) - n_6);
vec3 _e112 = c;
vec4 _e119 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e112, lisse(-0.01, 0.01, d_15)) + ((_e119.xyz * exp((-(abs(d_15)) * 45.0))) * 1.2));
break;
}
case 5: {
float x_5 = ((floor((uv_13.x * 56.0)) + 0.5) / 56.0);
float _e144 = band((abs(((x_5 * 2.0) - 1.0)) * 0.9));
float _e163 = hash(vec2((x_5 * 90.0), 2.0));
float d_16 = ((((uv_13.y - 1.06) + (e_5 * 1.16)) + (k_9 * ((0.5 * _e144) - 0.12))) + ((0.03 * k_9) * _e163));
vec3 _e166 = c;
float _e170 = _group_0_binding_0_fs.size.y;
vec3 _e176 = tint(x_5);
c = (mix(_e62, _e166, clamp((d_16 * _e170), 0.0, 1.0)) + (((_e176 * exp((-(abs(d_16)) * 70.0))) * k_9) * 0.9));
break;
}
case 4: {
float d_17 = ((((e_5 * 1.2) - 0.1) - (uv_13.x * 0.8)) - (uv_13.y * 0.2));
vec3 _e199 = c;
vec4 _e206 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e199, lisse(-0.02, 0.02, d_17)) + ((mix(_e206.xyz, vec3(1.0), 0.4) * exp((-(abs(d_17)) * 30.0))) * 0.8));
break;
}
case 6: {
break;
}
default: {
vec3 _e221 = c;
c = mix(_e62, _e221, e_5);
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
c = (_e223 + (_e224 * (_e242 ? e_5 : 1.0)));
vec3 _e247 = c;
float _e249 = vignette(uv_13, 0.35);
vec4 _e251 = dither((_e247 * _e249), uv_13);
_fs2p_location0 = _e251;
return;
}
