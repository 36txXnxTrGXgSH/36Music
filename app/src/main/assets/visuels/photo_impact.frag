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
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
uniform highp sampler2D _group_1_binding_0_fs;
uniform highp sampler2D _group_1_binding_1_fs;
uniform highp sampler2D _group_1_binding_2_fs;
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f_3 = (clamp(x, 0.0, 1.0) * 63.0);
uint i_2 = uint(f_3);
uint j_1 = min((i_2 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_2 / 4u)][(i_2 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j_1 / 4u)][(j_1 % 4u)];
return mix(_e19, _e28, fract(f_3));
}
float hash(vec2 p) {
uint h = 0u;
uvec2 q_3 = uvec2(ivec2(floor((p * 16.0))));
h = ((q_3.x * 1597334677u) ^ (q_3.y * 3812015801u));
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
vec2 i_3 = floor(p_1);
vec2 f_4 = fract(p_1);
vec2 s_1 = ((f_4 * f_4) * (vec2(3.0) - (2.0 * f_4)));
float _e10 = hash(i_3);
float _e15 = hash((i_3 + vec2(1.0, 0.0)));
float _e22 = hash((i_3 + vec2(0.0, 1.0)));
float _e27 = hash((i_3 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_1.x), mix(_e22, _e27, s_1.x), s_1.y);
}
float fbm(vec2 q_1) {
vec2 p_2 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i = 0;
p_2 = q_1;
float _e9 = _group_0_binding_0_fs.shape.z;
int n_2 = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i;
i = (_e36 + 1);
}
loop_init = false;
int _e17 = i;
if ((_e17 < n_2)) {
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
uvec2 q_4 = uvec2(ivec2(floor(((p_3 + vec2(0.5)) * 16.0))));
h_2 = ((q_4.x * 1597334677u) ^ (q_4.y * 3812015801u));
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
float slip(float a_1, float b, float x_1) {
float t_4 = clamp(((x_1 - a_1) / (b - a_1)), 0.0, 1.0);
return ((t_4 * t_4) * (3.0 - (2.0 * t_4)));
}
float luma(vec3 c_2) {
return dot(c_2, vec3(0.3, 0.59, 0.11));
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
float frame(Place at) {
vec2 d_2 = (abs((at.q - vec2(0.5))) - vec2(0.5));
float _e13 = _group_0_binding_0_fs.photo.x;
return max((d_2.x * _e13), d_2.y);
}
vec3 soft(highp sampler2D t_1, float a_2, vec2 uv_3, float level) {
vec3 c_3 = vec3(0.0);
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
float k_2 = (float(_e23) * 0.785);
vec2 o = (((vec2(cos(k_2), sin(k_2)) * exp2(level)) * 0.9) / vec2(uvec2(textureSize(t_1, 0).xy)));
vec3 _e37 = c_3;
vec4 _e47 = textureLod(t_1, vec2(((((uv_3 - vec2(0.5)) * s_2) + vec2(0.5)) + o)), level);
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
vec3 c_6 = _e10.xyz;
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
return c_6;
}
vec3 _e36 = blurry(uv_5, 5.0);
return mix(c_6, ((_e36 * 0.45) * (1.0 - (0.5 * exp((-(max(d_3, 0.0)) * 0.03))))), lisse(-1.0, 0.0, d_3));
}
vec4 contour(Place at_2) {
vec4 f = vec4(0.0);
vec2 q_5 = clamp(at_2.q, vec2(0.0), vec2(1.0));
vec4 _e10 = textureLod(_group_1_binding_2_fs, vec2(q_5), 0.0);
f = _e10;
float _e13 = f.x;
float _e19 = _group_0_binding_0_fs.photo.x;
f.x = (_e13 + length(((at_2.q - q_5) * vec2(_e19, 1.0))));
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
float edges(Place at_3, float wide) {
float _e6 = lod(vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)), at_3.k);
float l_1 = (_e6 + wide);
vec2 e = (vec2(exp2(l_1)) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
vec3 w_1 = vec3(0.3, 0.59, 0.11);
vec4 _e25 = textureLod(_group_1_binding_0_fs, vec2((at_3.q + vec2(e.x, 0.0))), l_1);
vec4 _e34 = textureLod(_group_1_binding_0_fs, vec2((at_3.q - vec2(e.x, 0.0))), l_1);
float a_3 = dot((_e25.xyz - _e34.xyz), w_1);
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2((at_3.q + vec2(0.0, e.y))), l_1);
vec4 _e54 = textureLod(_group_1_binding_0_fs, vec2((at_3.q - vec2(0.0, e.y))), l_1);
float b_1 = dot((_e45.xyz - _e54.xyz), w_1);
float _e60 = frame(at_3);
return (length(vec2(a_3, b_1)) * step(_e60, -0.004));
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
vec2 p_7 = (uv_6 * vec2(_e12, 1.0));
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
vec2 q_6 = (((p_7 + vec2((uv_6.y * 0.1), 0.0)) * vec2((38.0 + (14.0 * k_3)), (1.3 + (0.2 * k_3)))) + vec2((k_3 * 7.0), (-(_e143) * (1.9 + (0.5 * k_3)))));
float _e153 = hash(floor(q_6));
vec2 f_5 = (fract(q_6) - vec2(0.5));
vec3 _e158 = c_4;
float _e184 = band(((_e153 - 0.72) / 0.28));
float _e191 = _group_0_binding_0_fs.beat;
c_4 = (_e158 + (((((vec3(0.75, 0.85, 1.0) * step(0.72, _e153)) * lisse(0.1, 0.0, abs(f_5.x))) * lisse(0.32, 0.0, abs(f_5.y))) * 0.16) * ((0.45 + (1.3 * _e184)) + (0.35 * _e191))));
continue;
}
vec2 _e197 = move;
float _e199 = n;
vec2 q_7 = (((p_7 + _e197) * _e199) + vec2((k_3 * 17.3)));
vec2 id = floor(q_7);
float _e206 = hash(id);
if ((_e206 < ((kind == 2) ? 0.6 : 0.35))) {
continue;
}
float _e216 = hash((id + vec2(4.0)));
vec2 o_1 = ((vec2(_e206, _e216) - vec2(0.5)) * 0.6);
float _e229 = n;
float d_4 = (length(((fract(q_7) - vec2(0.5)) - o_1)) / _e229);
float _e231 = s;
float r = (((_e231 * (0.5 + _e216)) * z) * push);
if ((d_4 > (r * 9.0))) {
continue;
}
float v_3 = (lisse((r * 1.3), (r * 0.3), d_4) + (0.35 * exp(((-(d_4) / r) * 0.55))));
if ((kind == 4)) {
vec3 _e255 = c_4;
vec4 _e262 = _group_0_binding_0_fs.accent;
float _e267 = band(_e216);
c_4 = (_e255 + (((mix(vec3(1.0, 0.45, 0.12), _e262.xyz, 0.25) * v_3) * (0.5 + (1.2 * _e267))) * (0.3 + uv_6.y)));
} else {
if ((kind == 5)) {
vec3 _e280 = c_4;
vec4 _e283 = _group_0_binding_0_fs.accent;
float _e288 = _group_0_binding_0_fs.time;
float _e305 = band(_e216);
c_4 = (_e280 + (((_e283.xyz * v_3) * pow((0.5 + (0.5 * sin(((_e288 * (1.0 + (2.0 * _e216))) + (_e206 * 40.0))))), 3.0)) * (0.6 + (1.6 * _e305))));
} else {
vec3 _e312 = c_4;
float _e327 = band(_e216);
c_4 = (_e312 + (((vec3(1.0) * v_3) * ((kind == 2) ? 0.6 : 0.34)) * (0.5 + (((kind == 2) ? 0.8 : 1.3) * _e327))));
}
}
}
}
vec3 _e336 = c_4;
return _e336;
}
vec2 glitch(vec2 uv_7, float force) {
float _e4 = _group_0_binding_0_fs.time;
float t_5 = floor((_e4 * 14.0));
float _e11 = hash(vec2(t_5, 1.0));
float y = floor((uv_7.y * (8.0 + (30.0 * _e11))));
float _e19 = hash(vec2(y, t_5));
float _e29 = hash(vec2(y, (t_5 + 5.0)));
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
float hitstop(float t_2, float frames) {
float h_3 = (frames / 60.0);
if ((t_2 < h_3)) {
return 0.0;
}
return (t_2 - (h_3 * exp((-((t_2 - h_3)) * 5.0))));
}
vec2 jolt(float t_3, float fall) {
vec2 _e7 = hash2_(vec2(floor((t_3 * 24.0)), 41.0));
return ((_e7 - vec2(0.5)) * exp((-(t_3) * fall)));
}
float ink(float d, float w) {
return lisse(w, -(w), d);
}
vec2 boil(vec2 p_4, float step_) {
float _e8 = noise(((p_4 * 9.0) + vec2((step_ * 7.3))));
float _e18 = noise((((p_4 * 9.0) + vec2((step_ * 7.3))) + vec2(40.0)));
return (vec2(_e8, _e18) - vec2(0.5));
}
vec2 mark(vec2 q_2, float seed, float step_1) {
float d_1 = 0.0;
int j = 0;
bool local_5 = false;
bool local_6 = false;
float l_2 = length(q_2);
if ((l_2 > 2.3)) {
return vec2(0.0);
}
float _e8 = px();
float w_2 = (_e8 / 0.17);
vec2 _e14 = boil((q_2 * 0.4), (step_1 + seed));
vec2 p_8 = (q_2 + (_e14 * 0.022));
float a_4 = ((atan(p_8.y, p_8.x) / TAU) + 0.5);
float x_2 = (a_4 * 17.0);
float _e29 = hash(vec2(floor(x_2), seed));
float edge = (0.17 + (((0.25 * _e29) * _e29) * pow((1.0 - (2.0 * abs((fract(x_2) - 0.5)))), 1.3)));
float pit = (l_2 - edge);
d_1 = pit;
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e204 = j;
j = (_e204 + 1);
}
loop_init_3 = false;
int _e50 = j;
if ((_e50 < 2)) {
} else {
break;
}
{
int _e53 = j;
float m = ((_e53 == 0) ? 7.0 : 11.0);
int _e61 = j;
float s_3 = ((seed + 3.0) + (20.0 * float(_e61)));
int _e67 = j;
float _e70 = hash(vec2(seed, float(_e67)));
float y_1 = ((a_4 * m) + _e70);
float i_4 = floor(y_1);
float k_4 = (i_4 - (m * floor((i_4 / m))));
vec2 _e78 = hash2_(vec2(k_4, s_3));
vec2 _e82 = hash2_(vec2(k_4, (s_3 + 7.0)));
int _e93 = j;
float long_ = ((_e93 == 0) ? (1.15 + (1.1 * _e78.x)) : (0.45 + (0.45 * _e78.x)));
if ((l_2 > long_)) {
continue;
}
float b1_ = (0.28 + (0.3 * _e82.x));
float b2_ = ((b1_ + 0.3) + (0.3 * _e82.y));
float lean = ((((_e78.y - 0.5) * 0.3) + ((((_e82.x - 0.5) * 0.34) * max((l_2 - b1_), 0.0)) / max(l_2, 0.1))) + ((((_e82.y - 0.5) * 0.6) * max((l_2 - b2_), 0.0)) / max(l_2, 0.1)));
float e_1 = (((((fract(y_1) - 0.5) - lean) * TAU) * l_2) / m);
float thick = ((0.034 * (0.5 + (0.8 * _e78.y))) * (1.0 - (l_2 / long_)));
float _e159 = d_1;
d_1 = min(_e159, (abs(e_1) - thick));
int _e163 = j;
if ((_e163 == 0)) {
local_5 = (_e82.x > 0.45);
} else {
local_5 = false;
}
bool _e172 = local_5;
if (_e172) {
local_6 = (l_2 > b1_);
} else {
local_6 = false;
}
bool _e177 = local_6;
if (_e177) {
float f_6 = (e_1 - ((l_2 - b1_) * ((_e82.y > 0.5) ? 0.45 : -0.45)));
float _e187 = d_1;
d_1 = min(_e187, (abs(f_6) - ((thick * 0.6) * step(l_2, (b1_ + 0.55)))));
if ((l_2 > (b1_ + 0.55))) {
float _e200 = d_1;
d_1 = min(_e200, 9.0);
}
}
}
}
float _e206 = d_1;
float _e207 = ink(_e206, w_2);
float _e208 = d_1;
float _e211 = ink((_e208 - 0.011), w_2);
return vec2(_e207, _e211);
}
float needles(vec2 p_5, float n_1, float r0_, float seed_1) {
float l_3 = length(p_5);
float a_5 = (((atan(p_5.y, p_5.x) / TAU) + 0.5) * n_1);
vec2 _e15 = hash2_(vec2(floor(a_5), seed_1));
float from = (r0_ * (0.7 + (0.95 * _e15.x)));
if ((l_3 < from)) {
return 0.0;
}
float w_3 = ((0.08 + (0.36 * _e15.y)) * min(((l_3 - from) / ((0.45 * r0_) + 0.12)), 1.0));
float _e47 = px();
float _e48 = ink(((((abs((fract(a_5) - 0.5)) - w_3) * TAU) * l_3) / n_1), _e47);
return _e48;
}
vec3 effect(View v_2) {
vec2 uv_10 = vec2(0.0);
vec3 c_5 = vec3(0.0);
bool local_7 = false;
bool local_8 = false;
bool local_9 = false;
bool local_10 = false;
float _e1 = since();
float f_7 = min(v_2.force, 1.3);
float n_3 = _group_0_binding_0_fs.eye.x;
float _e12 = _group_0_binding_0_fs.ahead.y;
float _e16 = _group_0_binding_0_fs.ahead.z;
float hard = (0.6 + (0.4 * max(_e12, _e16)));
float _e25 = _group_0_binding_0_fs.eye.w;
bool first = (_e25 < 0.5);
float stop = (3.0 + (6.0 * hard));
float _e32 = hitstop(_e1, stop);
vec2 _e35 = hash2_(vec2(n_3, 5.0));
float _e39 = _group_0_binding_0_fs.subject.z;
bool own = (_e39 > 0.5);
float _e42 = ratio();
vec2 r2_ = vec2(_e42, 1.0);
float side = (((int(n_3) % 2) == 0) ? 1.0 : -1.0);
vec2 _e56 = heart();
float _e63 = _group_0_binding_0_fs.photo.x;
float _e64 = ratio();
float _e68 = ratio();
float _e72 = _group_0_binding_0_fs.photo.x;
vec2 core = (own ? (((_e56 - vec2(0.5)) * vec2(min((_e63 / _e64), 1.0), min((_e68 / _e72), 1.0))) + vec2(0.5)) : vec2(0.5, 0.46));
float _e88 = ratio();
vec2 mid = clamp((core + vec2((((side * (0.24 + (0.1 * _e35.x))) / _e88) * 1.3), (0.02 + (0.22 * _e35.y)))), vec2(0.14, 0.2), vec2(0.86, 0.8));
float _e108 = until();
float _e109 = slip(0.20833333, 0.0, _e108);
float on = (first ? 0.0 : 1.0);
float push_1 = ((((((0.11 * exp((-(_e32) * 5.0))) * hard) * on) - (0.04 * _e109)) + (0.025 * min(_e32, 3.0))) * f_7);
vec2 _e131 = jolt(_e1, 6.0);
vec2 shake = ((((_e131 * 0.032) * hard) * f_7) * on);
uv_10 = ((mid + ((v_2.uv - mid) / vec2((1.0 + push_1)))) + (shake / r2_));
vec2 p_9 = ((v_2.uv - mid) * r2_);
float l_4 = length(p_9);
vec2 dir = (p_9 / vec2(max(l_4, 0.001)));
float frame_1 = floor((_e1 * 24.0));
float s_4 = max((_e32 - 0.041666668), 0.0);
float ring = (1.35 * (1.0 - exp((-(s_4) * 3.4))));
float thin = (((0.085 * exp((-(s_4) * 2.6))) + 0.006) * hard);
float live = (((on * lisse(0.95, 0.3, s_4)) * step(0.0625, _e1)) * min(f_7, 1.0));
float _e199 = noise(vec2((atan(p_9.y, p_9.x) * 7.0), (n_3 + floor((_e1 * 12.0)))));
float wob = (((_e199 - 0.5) * thin) * 0.7);
float e_2 = ((l_4 - ring) + wob);
float swell = (exp(-(pow((e_2 / (thin * 1.6)), 2.0))) * live);
vec2 _e215 = uv_10;
uv_10 = (_e215 - (((dir * swell) * 0.06) / r2_));
vec2 _e221 = uv_10;
vec3 _e222 = shot(v_2, _e221);
c_5 = _e222;
float _e227 = _group_0_binding_0_fs.side.w;
if ((_e227 > 0.5)) {
local_7 = (swell > 0.03);
} else {
local_7 = false;
}
bool _e235 = local_7;
if (_e235) {
vec2 o_2 = (((dir * swell) * 0.01) / r2_);
vec2 _e241 = uv_10;
vec3 _e243 = shot(v_2, (_e241 + o_2));
c_5.x = _e243.x;
vec2 _e246 = uv_10;
vec3 _e248 = shot(v_2, (_e246 - o_2));
c_5.z = _e248.z;
}
vec3 _e250 = c_5;
c_5 = (_e250 * (1.0 - (0.45 * _e109)));
vec3 _e257 = tint(0.85);
vec3 _e261 = hue(fract((n_3 * 0.381)));
vec3 paint = mix(_e257, _e261, 0.35);
vec3 pale = (mix(paint, vec3(1.0), 0.7) * 0.96);
vec3 dark = vec3(0.01, 0.006, 0.02);
if ((live > 0.0)) {
float _e280 = px();
float _e283 = ink((abs(e_2) - (thin * 0.42)), (_e280 * 1.5));
float _e291 = px();
float _e294 = ink((abs((e_2 + (thin * 0.62))) - (thin * 0.16)), (_e291 * 1.5));
vec3 _e295 = c_5;
c_5 = mix(_e295, dark, ((_e294 * live) * 0.9));
vec3 _e300 = c_5;
c_5 = mix(_e300, pale, ((_e283 * live) * 0.92));
float late = (l_4 - (ring * 0.62));
vec3 _e308 = c_5;
float _e313 = px();
float _e314 = ink((abs(late) - (thin * 0.1)), _e313);
c_5 = mix(_e308, pale, ((_e314 * live) * 0.7));
}
if (!(first)) {
local_8 = (_e1 > 0.104166664);
} else {
local_8 = false;
}
bool _e325 = local_8;
if (_e325) {
float pop = (1.0 + (0.45 * exp((-(max((_e1 - 0.104166664), 0.0)) * 22.0))));
vec2 _e356 = mark(((p_9 * vec2(1.0, -1.0)) / vec2(((0.17 * (0.75 + (0.35 * hard))) * pop))), n_3, floor((min(_e1, 0.5) * 12.0)));
float _e359 = until();
float _e360 = slip(0.1, 0.55, _e359);
vec3 _e361 = c_5;
c_5 = mix(_e361, pale, ((_e356.y * _e360) * 0.92));
vec3 _e367 = c_5;
c_5 = mix(_e367, dark, ((_e356.x * _e360) * 0.97));
}
if ((_e1 < 0.125)) {
local_9 = !(first);
} else {
local_9 = false;
}
bool _e379 = local_9;
if (_e379) {
local_10 = (f_7 > 0.25);
} else {
local_10 = false;
}
bool _e385 = local_10;
if (_e385) {
vec2 _e386 = uv_10;
float _e390 = _group_0_binding_0_fs.photo.x;
Place _e393 = place(_e386, _e390, v_2.zoom, v_2.shift);
vec2 _e394 = uv_10;
vec3 _e395 = shot(v_2, _e394);
float _e396 = luma(_e395);
float _e397 = mean();
float cut = clamp(((_e397 * 1.25) + 0.03), 0.06, 0.8);
float _e406 = edges(_e393, 0.8);
float lines = lisse(0.05, 0.08, _e406);
float hard_1 = lisse((cut * 0.98), (cut * 1.02), _e396);
if ((frame_1 < 0.5)) {
c_5 = mix(dark, pale, max(hard_1, (lines * 0.8)));
} else {
if ((frame_1 < 1.5)) {
float _e427 = needles(p_9, 120.0, 0.26, (n_3 + 1.0));
c_5 = mix(mix(dark, (paint * 1.05), (_e427 * (1.0 - hard_1))), pale, max(hard_1, lines));
} else {
float _e440 = needles(p_9, 84.0, 0.36, (n_3 + 2.0));
c_5 = mix(mix(pale, paint, (hard_1 * 0.55)), dark, clamp(max((_e440 * (1.0 - hard_1)), max(lines, step((cut * 2.1), _e396))), 0.0, 1.0));
}
}
}
vec3 _e456 = c_5;
return _e456;
}
vec3 scene(vec2 uv_11) {
View _e1 = view(uv_11, uv_11);
vec3 _e2 = effect(_e1);
return _e2;
}
vec3 earlier(vec2 uv_12, float zoom_1) {
float _e5 = _group_0_binding_0_fs.ground.w;
if ((_e5 > 0.5)) {
vec2 q_8 = ((((uv_12 - vec2(0.5)) * 1.12) / vec2(zoom_1)) + vec2(0.5));
vec4 _e21 = textureLod(_group_1_binding_1_fs, vec2(q_8), 0.0);
float _e24 = vignette(q_8, 0.35);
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
float t_6 = _group_0_binding_0_fs.look.w;
float e_3 = ((t_6 * t_6) * (3.0 - (2.0 * t_6)));
float k_5 = sin((t_6 * 3.14159));
vec2 uv_13 = in_.uv;
float _e18 = _group_0_binding_0_fs.drift.w;
int kind_1 = ((t_6 < 1.0) ? int((_e18 + 0.5)) : -1);
q = uv_13;
if ((kind_1 == 1)) {
q = (((uv_13 - vec2(0.5)) * (1.0 + (0.5 * (1.0 - e_3)))) + vec2(0.5));
}
if ((kind_1 == 2)) {
vec2 _e44 = glitch(uv_13, k_5);
q = _e44;
}
vec2 _e45 = q;
vec3 _e46 = scene(_e45);
c = _e46;
if ((kind_1 >= 0)) {
vec2 _e50 = q;
vec3 _e62 = earlier(((kind_1 == 2) ? _e50 : uv_13), ((kind_1 == 1) ? (1.12 + (e_3 * 0.9)) : 1.12));
switch(kind_1) {
case 1: {
vec3 _e63 = c;
c = mix(_e62, _e63, lisse(0.35, 0.75, e_3));
break;
}
case 2: {
vec3 _e68 = c;
float _e70 = q.y;
float _e76 = _group_0_binding_0_fs.time;
float _e81 = hash(vec2(floor((_e70 * 18.0)), floor((_e76 * 16.0))));
vec4 _e86 = _group_0_binding_0_fs.accent;
c = (((_e81 < e_3) ? _e68 : _e62) + ((_e86.xyz * k_5) * 0.12));
break;
}
case 3: {
float _e92 = ratio();
float _e101 = _group_0_binding_0_fs.photo.w;
float _e104 = fbm((((uv_13 * vec2(_e92, 1.0)) * 5.0) + vec2(_e101)));
float n_4 = (_e104 * 1.15);
float d_5 = (((e_3 * 1.2) - 0.1) - n_4);
vec3 _e112 = c;
vec4 _e119 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e112, lisse(-0.01, 0.01, d_5)) + ((_e119.xyz * exp((-(abs(d_5)) * 45.0))) * 1.2));
break;
}
case 5: {
float x_3 = ((floor((uv_13.x * 56.0)) + 0.5) / 56.0);
float _e144 = band((abs(((x_3 * 2.0) - 1.0)) * 0.9));
float _e163 = hash(vec2((x_3 * 90.0), 2.0));
float d_6 = ((((uv_13.y - 1.06) + (e_3 * 1.16)) + (k_5 * ((0.5 * _e144) - 0.12))) + ((0.03 * k_5) * _e163));
vec3 _e166 = c;
float _e170 = _group_0_binding_0_fs.size.y;
vec3 _e176 = tint(x_3);
c = (mix(_e62, _e166, clamp((d_6 * _e170), 0.0, 1.0)) + (((_e176 * exp((-(abs(d_6)) * 70.0))) * k_5) * 0.9));
break;
}
case 4: {
float d_7 = ((((e_3 * 1.2) - 0.1) - (uv_13.x * 0.8)) - (uv_13.y * 0.2));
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
c = mix(_e62, _e221, e_3);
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
c = (_e223 + (_e224 * (_e242 ? e_3 : 1.0)));
vec3 _e247 = c;
float _e249 = vignette(uv_13, 0.35);
vec4 _e251 = dither((_e247 * _e249), uv_13);
_fs2p_location0 = _e251;
return;
}
