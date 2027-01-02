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
struct Shard {
float id;
float edge;
float deep;
float next;
float rim;
float along;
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
uint j = min((i_6 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_6 / 4u)][(i_6 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f_3));
}
float hash(vec2 p) {
uint h = 0u;
uvec2 q_2 = uvec2(ivec2(floor((p * 16.0))));
h = ((q_2.x * 1597334677u) ^ (q_2.y * 3812015801u));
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
float box(vec2 p_3, vec2 half_, float r) {
vec2 q_3 = ((abs(p_3) - half_) + vec2(r));
return ((length(max(q_3, vec2(0.0))) + min(max(q_3.x, q_3.y), 0.0)) - r);
}
vec2 hash2_(vec2 p_4) {
uint h_2 = 0u;
uvec2 q_4 = uvec2(ivec2(floor(((p_4 + vec2(0.5)) * 16.0))));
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
float slip(float a_2, float b, float x_1) {
float t_2 = clamp(((x_1 - a_2) / (b - a_2)), 0.0, 1.0);
return ((t_2 * t_2) * (3.0 - (2.0 * t_2)));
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
vec2 d = (abs((at.q - vec2(0.5))) - vec2(0.5));
float _e13 = _group_0_binding_0_fs.photo.x;
return max((d.x * _e13), d.y);
}
vec3 soft(highp sampler2D t_1, float a_3, vec2 uv_3, float level) {
vec3 c_3 = vec3(0.0);
int i_1 = 0;
float _e4 = ratio();
vec2 s_6 = (((a_3 > _e4) ? vec2((_e4 / a_3), 1.0) : vec2(1.0, (a_3 / _e4))) * 0.9);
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
vec4 _e47 = textureLod(t_1, vec2(((((uv_3 - vec2(0.5)) * s_6) + vec2(0.5)) + o)), level);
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
float d_1 = ((_e12 / at_1.k) * _e18);
if (!((d_1 < -1.0))) {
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
return mix(c_6, ((_e36 * 0.45) * (1.0 - (0.5 * exp((-(max(d_1, 0.0)) * 0.03))))), lisse(-1.0, 0.0, d_1));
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
float d_2 = (length(((fract(q_7) - vec2(0.5)) - o_1)) / _e229);
float _e231 = s;
float r_1 = (((_e231 * (0.5 + _e216)) * z) * push);
if ((d_2 > (r_1 * 9.0))) {
continue;
}
float v_3 = (lisse((r_1 * 1.3), (r_1 * 0.3), d_2) + (0.35 * exp(((-(d_2) / r_1) * 0.55))));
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
float split(float i_2, float s_1) {
float k_4 = (i_2 - (27.0 * floor((i_2 / 27.0))));
vec2 _e9 = hash2_(vec2(k_4, s_1));
return (((i_2 + 0.5) + ((_e9.x - 0.5) * 0.86)) / 27.0);
}
float bent(float i_3, float l_1, float s_2) {
float k_5 = (i_3 - (27.0 * floor((i_3 / 27.0))));
vec2 _e12 = hash2_(vec2(k_5, (s_2 + 9.0)));
float at_3 = (0.1 + (0.55 * _e12.x));
float _e18 = split(i_3, s_2);
return (_e18 + ((((_e12.y - 0.5) * 0.016) * lisse(0.0, 0.02, (l_1 - at_3))) * (1.0 - (at_3 / max(l_1, at_3)))));
}
float rim(float i_4, float s_3) {
float k_6 = (i_4 - (27.0 * floor((i_4 / 27.0))));
vec2 _e11 = hash2_(vec2(k_6, (s_3 + 21.0)));
return ((0.036 + ((0.052 * _e11.x) * _e11.x)) + (0.034 * step(0.74, _e11.y)));
}
Shard shard(vec2 p_5, float s_4, float level_2) {
float i_5 = 0.0;
float ring = 0.0;
float cross_ = 9.0;
float l_2 = length(p_5);
float a_4 = ((atan(p_5.y, p_5.x) / TAU) + 0.5);
i_5 = floor(((a_4 * 27.0) - 0.5));
float _e17 = i_5;
float _e18 = bent(_e17, l_2, s_4);
if ((a_4 < _e18)) {
float _e20 = i_5;
i_5 = (_e20 - 1.0);
} else {
float _e23 = i_5;
float _e26 = bent((_e23 + 1.0), l_2, s_4);
if ((a_4 >= _e26)) {
float _e28 = i_5;
i_5 = (_e28 + 1.0);
}
}
float _e31 = i_5;
float _e32 = bent(_e31, l_2, s_4);
float _e33 = i_5;
float _e36 = bent((_e33 + 1.0), l_2, s_4);
float d0_ = (((a_4 - _e32) * TAU) * l_2);
float d1_ = (((_e36 - a_4) * TAU) * l_2);
float _e45 = i_5;
float _e46 = i_5;
float k_7 = (_e45 - (27.0 * floor((_e46 / 27.0))));
vec2 _e56 = hash2_(vec2(k_7, (s_4 + 33.0)));
vec2 _e60 = hash2_(vec2(k_7, (s_4 + 47.0)));
float u_1 = ((d0_ / max((d0_ + d1_), 0.0001)) - 0.5);
float r1_ = ((0.15 + (0.13 * _e56.x)) + ((u_1 * 0.1) * (_e60.x - 0.5)));
float r2_ = ((0.36 + (0.34 * _e56.y)) + ((u_1 * 0.34) * (_e60.y - 0.5)));
float one = step(0.66, (_e60.x + (0.1 * level_2)));
float two = step(0.8, (_e60.y + (0.1 * level_2)));
float c1_ = (l_2 - r1_);
float c2_ = (l_2 - r2_);
if ((one > 0.5)) {
float _e111 = ring;
ring = (_e111 + step(0.0, c1_));
cross_ = abs(c1_);
}
if ((two > 0.5)) {
float _e118 = ring;
ring = (_e118 + (2.0 * step(0.0, c2_)));
float _e124 = cross_;
cross_ = min(_e124, abs(c2_));
}
float _e127 = ring;
float id_1 = (k_7 + (_e127 * 40.0));
float _e131 = i_5;
float _e134 = i_5;
float side = ((d0_ < d1_) ? _e134 : (_e131 + 1.0));
float out_ = min(d0_, d1_);
float o_2 = ((d0_ < d1_) ? (k_7 - 1.0) : (k_7 + 1.0));
float _e150 = ring;
float _e154 = ring;
float _e160 = cross_;
float other = ((_e160 < out_) ? (k_7 + ((3.0 - _e154) * 40.0)) : ((o_2 - (27.0 * floor((o_2 / 27.0)))) + (_e150 * 40.0)));
float _e163 = i_5;
float _e164 = rim(_e163, s_4);
float _e165 = i_5;
float _e168 = rim((_e165 + 1.0), s_4);
float hole = mix(_e164, _e168, (u_1 + 0.5));
float _e172 = cross_;
float _e177 = hash(vec2(id_1, (s_4 + 60.0)));
float _e181 = hash(vec2(other, (s_4 + 60.0)));
return Shard(id_1, min(out_, _e172), _e177, _e181, (l_2 - hole), side);
}
vec3 effect(View v_2) {
vec2 uv_10 = vec2(0.0);
vec3 c_5 = vec3(0.0);
float f_6 = min(v_2.force, 1.3);
float _e4 = since();
float n_2 = _group_0_binding_0_fs.eye.w;
float _e12 = _group_0_binding_0_fs.photo.w;
float s_7 = ((_e12 * 3.0) + 1.0);
float _e17 = ratio();
vec2 r2_1 = vec2(_e17, 1.0);
float _e23 = _group_0_binding_0_fs.subject.z;
bool own = (_e23 > 0.5);
vec2 _e28 = hash2_(vec2(s_7, 5.0));
vec2 _e32 = heart();
float _e39 = _group_0_binding_0_fs.photo.x;
float _e40 = ratio();
float _e44 = ratio();
float _e48 = _group_0_binding_0_fs.photo.x;
vec2 core = (own ? (((_e32 - vec2(0.5)) * vec2(min((_e39 / _e40), 1.0), min((_e44 / _e48), 1.0))) + vec2(0.5)) : vec2(0.5, 0.45));
float way = ((core.x < 0.5) ? 1.0 : -1.0);
float _e72 = ratio();
vec2 mid = clamp((core + vec2((((way * (0.15 + (0.08 * _e28.x))) * 1.5) / _e72), (-0.04 + (0.1 * _e28.y)))), vec2(0.2, 0.26), vec2(0.8, 0.7));
bool broken = (n_2 > 0.5);
if (!(broken)) {
vec3 _e92 = shot(v_2, v_2.uv);
float _e95 = until();
float _e96 = slip(0.25, 0.0, _e95);
return ((_e92 * (1.0 - (0.25 * _e96))) * (1.0 - (0.25 * lisse(0.35, 0.95, (length(((v_2.uv - vec2(0.5)) * vec2(1.1, 1.0))) * 1.3)))));
}
vec2 p_8 = ((v_2.uv - mid) * r2_1);
float l_3 = length(p_8);
vec2 dir = (p_8 / vec2(max(l_3, 0.001)));
float hit = exp((-(_e4) * 7.0));
bool first = (n_2 < 1.5);
float level_3 = min((n_2 - 1.0), 3.0);
float front = (first ? (0.06 + (_e4 * 9.0)) : 9.0);
float here = lisse(front, (front - 0.05), l_3);
Shard _e148 = shard(p_8, s_7, level_3);
vec2 _e153 = hash2_(vec2(_e148.id, (s_7 + 71.0)));
vec2 g = (_e153 - vec2(0.5));
float shock = ((hit * (0.55 + (0.9 * _e148.deep))) * (0.35 + (0.65 * f_6)));
float _e170 = _group_0_binding_0_fs.bass;
float breathe = (((0.0022 * _e170) * f_6) * (_e148.deep - 0.3));
float _e180 = _group_0_binding_0_fs.time;
float _e188 = _group_0_binding_0_fs.time;
vec2 sway = (vec2((0.003 * sin((_e180 * 0.43))), (0.0022 * sin((_e188 * 0.31)))) * ((_e148.deep * 2.0) - 1.0));
vec2 settle = ((((g * (0.011 + (0.014 * lisse(0.1, 0.7, l_3)))) * (1.0 + (0.18 * level_3))) + (dir * (((0.006 * (_e148.deep - 0.4)) + (0.03 * shock)) + breathe))) + sway);
float tilt = ((g.x * 0.05) + ((g.y * 0.14) * shock));
vec2 mid_1 = (dir * 0.38);
mat2x2 _e236 = rot(tilt);
vec2 bend = ((((_e236 * (p_8 - mid_1)) + mid_1) - p_8) + settle);
uv_10 = (v_2.uv + ((bend * here) / r2_1));
float _e249 = _group_0_binding_0_fs.time;
float tick = floor((_e249 * 12.0));
float row = floor((v_2.uv.y * 46.0));
vec2 _e259 = hash2_(vec2(row, tick));
float _e267 = _group_0_binding_0_fs.onset.z;
float rare = (step(((0.985 - (0.1 * hit)) - ((0.035 * _e267) * f_6)), _e259.x) * lisse(0.18, 0.42, abs((v_2.uv.x - 0.5))));
float _e284 = uv_10.x;
uv_10.x = (_e284 + (((_e259.y - 0.5) * 0.05) * rare));
float near = exp((-(_e148.edge) * 46.0));
vec2 fringe = (((((dir * (((0.0016 + (0.003 * lisse(0.2, 0.9, l_3))) + ((0.0075 * near) * 0.6)) + (0.01 * hit))) + (vec2(0.01, 0.0) * rare)) * here) * (0.6 + (0.4 * f_6))) / r2_1);
vec2 _e325 = uv_10;
vec3 _e327 = shot(v_2, (_e325 + fringe));
c_5 = vec3(_e327.x, 0.0, 0.0);
vec2 _e333 = uv_10;
vec3 _e334 = shot(v_2, _e333);
c_5.y = _e334.y;
vec2 _e338 = uv_10;
vec3 _e340 = shot(v_2, (_e338 - fringe));
c_5.z = _e340.z;
vec3 _e342 = c_5;
c_5 = (_e342 * mix(1.0, (0.86 + ((0.26 * ((g.x + g.y) + 0.5)) * 0.9)), here));
float over = step((_e148.deep + 0.08), _e148.next);
vec3 _e362 = c_5;
c_5 = (_e362 * (1.0 - (((here * over) * 0.62) * exp((-(_e148.edge) * 62.0)))));
vec3 _e375 = c_5;
c_5 = (_e375 + ((((here * vec3(0.8, 0.9, 1.0)) * 0.06) * lisse(0.1, 0.45, g.x)) * exp((-(abs((fract(((((p_8.x * 0.8) + (p_8.y * 0.6)) * 1.1) + g.y)) - 0.5))) * 9.0))));
float _e413 = hash(vec2(_e148.along, (s_7 + 80.0)));
float w = ((0.0011 + (0.0016 * _e413)) * (1.0 + (0.7 * lisse(0.35, 0.04, l_3))));
float e = _e148.edge;
float _e427 = px();
float soft_1 = (_e427 * 0.8);
float _e436 = hash(vec2(floor((l_3 * 7.0)), (_e148.along + s_7)));
float gleam = ((0.45 + (0.75 * _e436)) + (0.5 * hit));
vec3 _e444 = c_5;
c_5 = mix(_e444, vec3(0.006, 0.007, 0.012), ((here * lisse((w + soft_1), (w - soft_1), e)) * 0.94));
float lip = (lisse((soft_1 * 1.4), 0.0, abs((e - (w * 1.7)))) * (1.0 - over));
vec3 _e467 = c_5;
c_5 = (_e467 + ((((here * lip) * vec3(0.74, 0.86, 0.95)) * gleam) * 0.62));
vec3 hue_1 = ((over > 0.5) ? vec3(0.12, 0.45, 1.0) : vec3(1.0, 0.16, 0.12));
vec3 _e489 = c_5;
float _e505 = luma(_e334);
c_5 = (_e489 + ((((here * hue_1) * exp(-(pow(((e - (w * 3.0)) / ((w * 1.3) + soft_1)), 2.0)))) * 0.26) * lisse(0.02, 0.25, (_e505 + 0.06))));
float _e513 = px();
float _e514 = px();
float open = (lisse(_e513, -(_e514), _e148.rim) * step(0.0, _e4));
float wall = exp((-(max(_e148.rim, 0.0)) * 260.0));
vec3 _e528 = c_5;
float _e539 = hash(vec2(_e148.id, (s_7 + 90.0)));
c_5 = (_e528 + ((((here * vec3(0.7, 0.82, 0.92)) * wall) * (0.16 + (0.5 * step(0.62, _e539)))) * 0.55));
vec3 _e550 = c_5;
c_5 = (_e550 * (1.0 - (((here * 0.55) * exp((-(max((_e148.rim - 0.006), 0.0)) * 44.0))) * (0.5 + _e148.deep))));
vec3 _e570 = c_5;
c_5 = mix(_e570, (vec3(0.008, 0.007, 0.01) + ((vec3(0.05, 0.06, 0.08) * exp((min(_e148.rim, 0.0) * 110.0))) * _e148.deep)), open);
vec2 cell = vec2(34.0, 24.0);
vec2 z_1 = floor((v_2.uv * cell));
float _e599 = hash((z_1 + vec2(3.0)));
vec2 _e607 = hash2_(((z_1 + vec2((tick * step(0.5, _e599)))) + vec2(s_7)));
float lost = (step((0.988 - (0.05 * hit)), _e607.x) * lisse(0.24, 0.48, abs((v_2.uv.x - 0.5))));
if ((lost > 0.0)) {
vec2 o_3 = (((fract((v_2.uv * cell)) - vec2(0.5)) / cell) * r2_1);
vec2 size_1 = vec2((0.0015 + (0.006 * _e607.y)), (0.0012 + (0.003 * fract((_e607.y * 7.0)))));
vec3 _e647 = c_5;
vec3 _e649 = hue(_e607.y);
float _e650 = px();
float _e651 = px();
float _e654 = box(o_3, size_1, 0.0);
float _e663 = px();
float _e664 = px();
float _e671 = box((o_3 - vec2(0.003, 0.0)), size_1, 0.0);
c_5 = (_e647 + (((_e649 * lisse(_e650, -(_e651), _e654)) * 0.55) + ((vec3(1.0, 0.2, 0.2) * lisse(_e663, -(_e664), _e671)) * 0.25)));
}
float flash = ((exp((-(_e4) * 15.0)) * f_6) * (first ? 0.8 : 0.35));
vec3 _e687 = c_5;
c_5 = mix(_e687, (vec3(0.8, 0.9, 1.0) * (0.35 + (0.65 * exp((-(l_3) * 3.2))))), ((flash * (0.3 + (0.7 * exp((-(l_3) * 2.0))))) * (1.0 - (open * 0.85))));
vec3 _e716 = c_5;
return (_e716 * (1.0 - (0.62 * lisse(0.34, 0.92, (length(((v_2.uv - vec2(0.5)) * vec2(1.0, 0.92))) * 1.32)))));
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
float t_4 = _group_0_binding_0_fs.look.w;
float e_1 = ((t_4 * t_4) * (3.0 - (2.0 * t_4)));
float k_8 = sin((t_4 * 3.14159));
vec2 uv_13 = in_.uv;
float _e18 = _group_0_binding_0_fs.drift.w;
int kind_1 = ((t_4 < 1.0) ? int((_e18 + 0.5)) : -1);
q = uv_13;
if ((kind_1 == 1)) {
q = (((uv_13 - vec2(0.5)) * (1.0 + (0.5 * (1.0 - e_1)))) + vec2(0.5));
}
if ((kind_1 == 2)) {
vec2 _e44 = glitch(uv_13, k_8);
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
c = (((_e81 < e_1) ? _e68 : _e62) + ((_e86.xyz * k_8) * 0.12));
break;
}
case 3: {
float _e92 = ratio();
float _e101 = _group_0_binding_0_fs.photo.w;
float _e104 = fbm((((uv_13 * vec2(_e92, 1.0)) * 5.0) + vec2(_e101)));
float n_3 = (_e104 * 1.15);
float d_3 = (((e_1 * 1.2) - 0.1) - n_3);
vec3 _e112 = c;
vec4 _e119 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e112, lisse(-0.01, 0.01, d_3)) + ((_e119.xyz * exp((-(abs(d_3)) * 45.0))) * 1.2));
break;
}
case 5: {
float x_2 = ((floor((uv_13.x * 56.0)) + 0.5) / 56.0);
float _e144 = band((abs(((x_2 * 2.0) - 1.0)) * 0.9));
float _e163 = hash(vec2((x_2 * 90.0), 2.0));
float d_4 = ((((uv_13.y - 1.06) + (e_1 * 1.16)) + (k_8 * ((0.5 * _e144) - 0.12))) + ((0.03 * k_8) * _e163));
vec3 _e166 = c;
float _e170 = _group_0_binding_0_fs.size.y;
vec3 _e176 = tint(x_2);
c = (mix(_e62, _e166, clamp((d_4 * _e170), 0.0, 1.0)) + (((_e176 * exp((-(abs(d_4)) * 70.0))) * k_8) * 0.9));
break;
}
case 4: {
float d_5 = ((((e_1 * 1.2) - 0.1) - (uv_13.x * 0.8)) - (uv_13.y * 0.2));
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
