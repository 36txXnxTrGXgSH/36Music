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
const vec3 GOLD = vec3(1.0, 0.7, 0.28);
const vec3 BLUES = vec3(0.58, 0.8, 1.2);
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
uniform highp sampler2D _group_1_binding_0_fs;
uniform highp sampler2D _group_1_binding_1_fs;
uniform highp sampler2D _group_1_binding_2_fs;
uniform highp sampler2D _group_0_binding_3_fs;
uniform highp sampler3D _group_0_binding_1_fs;
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f_5 = (clamp(x, 0.0, 1.0) * 63.0);
uint i_6 = uint(f_5);
uint j = min((i_6 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_6 / 4u)][(i_6 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f_5));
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
vec2 i_7 = floor(p_1);
vec2 f_6 = fract(p_1);
vec2 s_1 = ((f_6 * f_6) * (vec2(3.0) - (2.0 * f_6)));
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
vec2 q_4 = ((abs(p_3) - half_) + vec2(r));
return ((length(max(q_4, vec2(0.0))) + min(max(q_4.x, q_4.y), 0.0)) - r);
}
vec2 hash2_(vec2 p_4) {
uint h_1 = 0u;
uvec2 q_5 = uvec2(ivec2(floor(((p_4 + vec2(0.5)) * 16.0))));
h_1 = ((q_5.x * 1597334677u) ^ (q_5.y * 3812015801u));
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
float slip(float a_1, float b, float x_1) {
float t_2 = clamp(((x_1 - a_1) / (b - a_1)), 0.0, 1.0);
return ((t_2 * t_2) * (3.0 - (2.0 * t_2)));
}
float luma(vec3 c_2) {
return dot(c_2, vec3(0.3, 0.59, 0.11));
}
Place place(vec2 uv_2, float aspect, float zoom, vec2 shift) {
bool local_2 = false;
vec2 p_10 = (((uv_2 - vec2(0.5)) / vec2(zoom)) + shift);
float _e10 = ratio();
if (!((aspect > _e10))) {
local_2 = (aspect < (_e10 * 0.62));
} else {
local_2 = true;
}
bool _e19 = local_2;
if (_e19) {
return Place((vec2(((p_10.x * _e10) / aspect), p_10.y) + vec2(0.5)), (1.0 / zoom));
}
return Place((vec2(p_10.x, ((p_10.y * aspect) / _e10)) + vec2(0.5)), ((aspect / _e10) / zoom));
}
float lod(vec2 size, float k_1) {
float _e7 = _group_0_binding_0_fs.size.y;
return max(log2(((size.y * k_1) / _e7)), 0.0);
}
vec4 contour(Place at) {
vec4 f = vec4(0.0);
vec2 q_6 = clamp(at.q, vec2(0.0), vec2(1.0));
vec4 _e10 = textureLod(_group_1_binding_2_fs, vec2(q_6), 0.0);
f = _e10;
float _e13 = f.x;
float _e19 = _group_0_binding_0_fs.photo.x;
f.x = (_e13 + length(((at.q - q_6) * vec2(_e19, 1.0))));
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
float s = 0.0;
float _e4 = _group_0_binding_0_fs.drift.z;
int kind = int((_e4 + 0.5));
if ((kind == 0)) {
return vec3(0.0);
}
float _e12 = ratio();
vec2 p_11 = (uv_3 * vec2(_e12, 1.0));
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
vec2 q_7 = (((p_11 + vec2((uv_3.y * 0.1), 0.0)) * vec2((38.0 + (14.0 * k_3)), (1.3 + (0.2 * k_3)))) + vec2((k_3 * 7.0), (-(_e143) * (1.9 + (0.5 * k_3)))));
float _e153 = hash(floor(q_7));
vec2 f_7 = (fract(q_7) - vec2(0.5));
vec3 _e158 = c_3;
float _e184 = band(((_e153 - 0.72) / 0.28));
float _e191 = _group_0_binding_0_fs.beat;
c_3 = (_e158 + (((((vec3(0.75, 0.85, 1.0) * step(0.72, _e153)) * lisse(0.1, 0.0, abs(f_7.x))) * lisse(0.32, 0.0, abs(f_7.y))) * 0.16) * ((0.45 + (1.3 * _e184)) + (0.35 * _e191))));
continue;
}
vec2 _e197 = move;
float _e199 = n;
vec2 q_8 = (((p_11 + _e197) * _e199) + vec2((k_3 * 17.3)));
vec2 id = floor(q_8);
float _e206 = hash(id);
if ((_e206 < ((kind == 2) ? 0.6 : 0.35))) {
continue;
}
float _e216 = hash((id + vec2(4.0)));
vec2 o_2 = ((vec2(_e206, _e216) - vec2(0.5)) * 0.6);
float _e229 = n;
float d_1 = (length(((fract(q_8) - vec2(0.5)) - o_2)) / _e229);
float _e231 = s;
float r_1 = (((_e231 * (0.5 + _e216)) * z) * push);
if ((d_1 > (r_1 * 9.0))) {
continue;
}
float v_3 = (lisse((r_1 * 1.3), (r_1 * 0.3), d_1) + (0.35 * exp(((-(d_1) / r_1) * 0.55))));
if ((kind == 4)) {
vec3 _e255 = c_3;
vec4 _e262 = _group_0_binding_0_fs.accent;
float _e267 = band(_e216);
c_3 = (_e255 + (((mix(vec3(1.0, 0.45, 0.12), _e262.xyz, 0.25) * v_3) * (0.5 + (1.2 * _e267))) * (0.3 + uv_3.y)));
} else {
if ((kind == 5)) {
vec3 _e280 = c_3;
vec4 _e283 = _group_0_binding_0_fs.accent;
float _e288 = _group_0_binding_0_fs.time;
float _e305 = band(_e216);
c_3 = (_e280 + (((_e283.xyz * v_3) * pow((0.5 + (0.5 * sin(((_e288 * (1.0 + (2.0 * _e216))) + (_e206 * 40.0))))), 3.0)) * (0.6 + (1.6 * _e305))));
} else {
vec3 _e312 = c_3;
float _e327 = band(_e216);
c_3 = (_e312 + (((vec3(1.0) * v_3) * ((kind == 2) ? 0.6 : 0.34)) * (0.5 + (((kind == 2) ? 0.8 : 1.3) * _e327))));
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
float y = floor((uv_4.y * (8.0 + (30.0 * _e11))));
float _e19 = hash(vec2(y, t_3));
float _e29 = hash(vec2(y, (t_3 + 5.0)));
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
vec3 col = mix(_e52.xyz, _e56.xyz, (1.0 - abs(((_e58 * 2.0) - 1.0))));
float _e67 = inside(_e49);
return View(uv0_, uv_5, _e48, _e49, _e67, col, zoom_2, shift_1, force_1);
}
vec4 sheet(vec2 uv_6) {
vec4 _e9 = textureLod(_group_0_binding_3_fs, vec2(clamp(uv_6, vec2(0.001), vec2(0.999))), 0.0);
return _e9;
}
vec3 board(vec2 q_2, float tall, float level) {
vec3 c_4 = vec3(0.0);
int i_1 = 0;
vec2 size_1 = vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy));
float _e8 = lod(size_1, (1.0 / tall));
vec2 at_1 = clamp((q_2 + vec2(0.5)), vec2(0.0), vec2(1.0));
if ((level < 0.15)) {
vec4 _e21 = textureLod(_group_1_binding_0_fs, vec2(at_1), _e8);
return _e21.xyz;
}
vec2 reach = (vec2((exp2((level + _e8)) * 0.95)) / size_1);
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e65 = i_1;
i_1 = (_e65 + 1);
}
loop_init_2 = false;
int _e34 = i_1;
if ((_e34 < 8)) {
} else {
break;
}
{
int _e37 = i_1;
float a_2 = ((float(_e37) * 0.785) + 0.4);
vec3 _e43 = c_4;
int _e50 = i_1;
vec4 _e61 = textureLod(_group_1_binding_0_fs, vec2((at_1 + ((vec2(cos(a_2), sin(a_2)) * reach) * (((_e50 % 2) == 0) ? 1.0 : 0.55)))), (_e8 + level));
c_4 = (_e43 + _e61.xyz);
}
}
vec3 _e67 = c_4;
return (_e67 / vec3(8.0));
}
float ink(float d, float w) {
return lisse(w, -(w), d);
}
vec3 lit(vec3 c_5, vec3 light) {
vec3 o_3 = (c_5 * light);
float _e3 = luma(o_3);
return (o_3 / vec3((1.0 + (max((_e3 - 0.8), 0.0) * 0.75))));
}
vec4 puffs(vec3 p_5) {
vec4 _e4 = textureLod(_group_0_binding_1_fs, vec3(p_5), 0.0);
return _e4;
}
float beam(vec2 p_6, vec2 from, vec2 to, float r0_, float r1_) {
vec2 e = (to - from);
float n_6 = length(e);
vec2 d_2 = (e / vec2(max(n_6, 0.0001)));
vec2 q_9 = (p_6 - from);
float x_2 = dot(q_9, d_2);
if ((x_2 < 0.0)) {
return 0.0;
}
float k_4 = (x_2 / n_6);
float w_1 = mix(r0_, r1_, min(k_4, 1.0));
float y_1 = abs(((q_9.x * d_2.y) - (q_9.y * d_2.x)));
return ((exp((-(pow((y_1 / max(w_1, 0.0001)), 2.0)) * 2.4)) * lisse(1.25, 0.6, k_4)) * (0.45 + (0.55 / (1.0 + (2.5 * k_4)))));
}
float motes(vec2 p_7, float n_1) {
float o = 0.0;
int i_2 = 0;
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e89 = i_2;
i_2 = (_e89 + 1);
}
loop_init_3 = false;
int _e6 = i_2;
if ((_e6 < 3)) {
} else {
break;
}
{
int _e9 = i_2;
float k_5 = float(_e9);
float _e19 = _group_0_binding_0_fs.time;
float _e29 = _group_0_binding_0_fs.time;
vec2 q_10 = ((((p_7 * n_1) * (1.0 + (0.6 * k_5))) + vec2(((0.05 * _e19) * (1.0 + (0.3 * k_5))), (0.09 * _e29))) + vec2((k_5 * 13.0)));
vec2 id_1 = floor(q_10);
vec2 _e39 = hash2_(id_1);
if ((_e39.x < 0.62)) {
continue;
}
vec2 g = ((fract(q_10) - vec2(0.5)) - ((vec2(_e39.y, fract((_e39.x * 17.0))) - vec2(0.5)) * 0.7));
float l_4 = length(g);
if ((l_4 > 0.12)) {
continue;
}
float _e62 = o;
float _e72 = _group_0_binding_0_fs.time;
o = (_e62 + (lisse(((0.1 * _e39.y) + 0.02), 0.0, l_4) * (0.35 + (0.65 * sin(((_e72 * (0.7 + _e39.y)) + (_e39.x * 30.0)))))));
}
}
float _e91 = o;
return max(_e91, 0.0);
}
vec3 stage(vec2 p0_, float wide, float on, float shown, float blur, float f_3) {
vec3 c_6 = vec3(0.0);
int i_3 = 1;
int i_4 = 0;
float _e8 = _group_0_binding_0_fs.time;
float _e16 = _group_0_binding_0_fs.time;
vec2 cam = vec2((0.017 * sin((_e8 * 0.23))), (0.004 * sin((_e16 * 0.31))));
vec2 p_12 = (p0_ + cam);
float a_3 = _group_0_binding_0_fs.photo.x;
float tall_1 = min(0.665, ((wide * 1.5) / a_3));
vec2 half_1 = (vec2((tall_1 * a_3), tall_1) * 0.5);
vec2 mid = vec2(0.0, ((-0.248 + half_1.y) + ((0.5 * (0.665 - tall_1)) * 0.55)));
float _e51 = _group_0_binding_0_fs.beat;
float beat = (1.0 + ((0.16 * _e51) * f_3));
vec3 warm = vec3(1.0, 0.86, 0.66);
vec4 _e66 = textureLod(_group_1_binding_0_fs, vec2(vec2(0.5)), 16.0);
vec3 avg = (_e66.xyz * shown);
vec2 e_1 = (p_12 - mid);
float _e71 = box(e_1, half_1, 0.004);
vec3 _e73 = tint(0.8);
vec3 col_1 = mix(warm, _e73, 0.4);
vec3 _e81 = tint(0.25);
vec3 cold = mix(vec3(0.55, 0.7, 1.0), _e81, 0.45);
float pool = (exp((-(length(((p_12 - vec2((-(wide) * 0.72), 0.05)) * vec2(1.5, 1.0)))) * 3.2)) + exp((-(length(((p_12 - vec2((wide * 0.72), 0.05)) * vec2(1.5, 1.0)))) * 3.2)));
c_6 = (((vec3(0.02, 0.018, 0.026) * (0.7 + (0.3 * sin((p_12.x * 70.0))))) + ((((cold * 0.24) * pool) * on) * beat)) + ((avg * 0.2) * exp((-(max(_e71, 0.0)) * 6.0))));
if ((p_12.y < -0.262)) {
float z_1 = ((-0.262 - 0.06) / (p_12.y - 0.06));
float x_3 = (p_12.x * z_1);
float plank = floor((x_3 * 9.0));
float _e160 = hash(vec2(plank, 3.0));
float _e172 = noise(vec2(((x_3 * 60.0) + (_e160 * 9.0)), ((z_1 * 9.0) + (_e160 * 30.0))));
vec3 wood = (vec3(0.3, 0.155, 0.075) * ((0.62 + (0.45 * _e172)) + (0.3 * _e160)));
float seam = (lisse(0.47, 0.5, abs((fract((x_3 * 9.0)) - 0.5))) + (lisse(0.012, 0.0, (abs((fract(((z_1 * 3.0) + _e160)) - 0.5)) * 0.5)) * 0.6));
vec2 m = vec2(((e_1.x / (half_1.x * 2.0)) * mix(1.0, z_1, 0.25)), ((-((((-0.262 - p_12.y) * 1.3) + 0.014)) / tall_1) + 0.5));
float gone = (lisse(0.52, 0.47, abs(m.x)) * lisse(-0.5, -0.4, m.y));
vec3 _e256 = board(vec2(m.x, (0.5 - ((((-0.262 - p_12.y) * 1.3) + 0.014) / tall_1))), tall_1, (3.6 + (blur * 0.4)));
vec3 back = ((_e256 * shown) * gone);
float round_1 = exp((-(pow(length(((p_12 - vec2(0.0, -0.36)) * vec2((0.75 / wide), 3.4))), 2.0)) * 1.5));
c_6 = (((wood * (vec3(0.05) + (((((0.38 * round_1) * warm) + (0.12 * cold)) * on) * beat))) * (1.0 - (0.75 * min(seam, 1.0)))) + (((back * (0.34 + ((0.5 * z_1) * z_1))) * (1.0 - (0.5 * min(seam, 1.0)))) * (0.8 + (0.3 * _e172))));
vec3 _e313 = c_6;
c_6 = (_e313 * (1.0 - ((0.55 * exp((-((-0.262 - p_12.y)) * 42.0))) * lisse((half_1.x + 0.05), half_1.x, abs(p_12.x)))));
}
{
float _e344 = box((p_12 - vec2(0.0, -0.258)), vec2((half_1.x + 0.06), 0.013), 0.002);
vec3 _e345 = c_6;
float _e363 = _group_0_binding_0_fs.beat;
float _e372 = px();
float _e373 = ink(_e344, _e372);
c_6 = mix(_e345, ((vec3(0.06, 0.04, 0.032) + (((warm * 0.16) * on) * lisse(0.008, 0.016, (p_12.y - -0.262)))) * ((0.6 + ((0.4 * _e363) * f_3)) + 0.4)), _e373);
float strip = (abs(((p_12.y - -0.262) + 0.0035)) - 0.0012);
float _e389 = band((abs(p_12.x) / (half_1.x + 0.06)));
vec3 _e390 = c_6;
vec3 _e392 = tint(_e389);
float _e402 = px();
float _e403 = ink(max(strip, ((abs(p_12.x) - half_1.x) - 0.055)), _e402);
c_6 = (_e390 + ((mix(GOLD, _e392, 0.35) * ((_e403 * (0.3 + ((1.1 * _e389) * f_3))) + ((((0.05 * _e389) * f_3) * exp((-(abs((p_12.y - -0.262))) * 55.0))) * step(abs(p_12.x), (half_1.x + 0.055))))) * on));
}
if ((_e71 < 0.03)) {
vec3 _e435 = c_6;
float _e437 = ink(_e71, 0.018);
c_6 = (_e435 * (1.0 - (0.5 * _e437)));
vec3 _e443 = c_6;
float _e472 = px();
float _e473 = ink((_e71 - 0.0075), _e472);
c_6 = mix(_e443, (vec3(0.05, 0.042, 0.04) + ((((warm * on) * 0.2) * lisse(0.0, 0.007, ((e_1.y + half_1.y) - (abs(e_1.x) * 0.0)))) * lisse(0.004, 0.009, (_e71 + 0.004)))), _e473);
}
if ((_e71 < 0.0)) {
vec3 _e484 = board((vec2(e_1.x, -(e_1.y)) / (half_1 * 2.0)), tall_1, blur);
float near = (0.86 + ((0.16 * exp((-(dot(e_1, e_1)) * 5.0))) * beat));
vec3 _e503 = lit(_e484, (vec3(near) + (warm * 0.05)));
float _e504 = px();
float _e505 = ink(_e71, _e504);
c_6 = mix(vec3(0.018, 0.017, 0.022), _e503, (shown * _e505));
}
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e592 = i_3;
i_3 = (_e592 - 1);
}
loop_init_4 = false;
int _e510 = i_3;
if ((_e510 >= 0)) {
} else {
break;
}
{
int _e513 = i_3;
float j_1 = float(_e513);
vec2 q_11 = (p0_ + (cam * (0.35 + (0.35 * j_1))));
float _e534 = _group_0_binding_0_fs.time;
float x_4 = ((abs(q_11.x) - (wide * (0.795 - (0.06 * j_1)))) - (0.006 * sin((((q_11.y * 7.0) + (_e534 * 0.5)) + j_1))));
if ((x_4 > -0.06)) {
vec3 _e545 = c_6;
c_6 = (_e545 * (1.0 - (0.5 * lisse(-0.055, 0.0, x_4))));
float w_2 = (0.5 + (0.5 * cos(((x_4 * 95.0) + (j_1 * 2.0)))));
vec3 _e564 = c_6;
float _e585 = px();
float _e589 = ink(-(x_4), (_e585 * (1.5 + blur)));
c_6 = mix(_e564, ((vec3(0.03, 0.022, 0.028) * (0.4 + w_2)) + ((((cold * 0.055) * pow(w_2, 5.0)) * on) * lisse(0.4, -0.3, q_11.y))), _e589);
}
}
}
float _e598 = _group_0_binding_0_fs.time;
float _e603 = _group_0_binding_0_fs.time;
float _e611 = _group_0_binding_0_fs.time;
vec4 _e615 = puffs(vec3(((p0_ * 0.85) + vec2((_e598 * 0.016), (-(_e603) * 0.006))), (_e611 * 0.02)));
float _e625 = _group_0_binding_0_fs.time;
vec4 _e632 = puffs(vec3(((p0_ * 2.3) - vec2((_e625 * 0.02))), 0.4));
float haze = ((0.3 + (1.25 * _e615.x)) + (0.35 * _e632.z));
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e775 = i_4;
i_4 = (_e775 + 1);
}
loop_init_5 = false;
int _e639 = i_4;
if ((_e639 < 4)) {
} else {
break;
}
{
int _e642 = i_4;
float j_2 = float(_e642);
int _e644 = i_4;
float side = (((_e644 % 2) == 0) ? 1.0 : -1.0);
int _e652 = i_4;
float outer = float((_e652 / 2));
vec2 from_1 = ((p0_ - vec2(((side * wide) * (0.34 + (0.4 * outer))), 0.395)) + (cam * 0.5));
float _e670 = _group_0_binding_0_fs.time;
float swing = (0.16 * sin(((_e670 * (0.37 + (0.08 * j_2))) + (j_2 * 2.0))));
vec2 to_1 = vec2((((-(side) * wide) * (0.3 - (0.1 * outer))) + swing), -0.72);
float _e696 = beam(from_1, vec2(0.0), to_1, 0.013, 0.135);
int _e697 = i_4;
vec3 tone = ((_e697 > 1) ? cold : col_1);
float _e705 = band((0.15 + (0.22 * j_2)));
vec3 _e706 = c_6;
float _e718 = ink(_e71, 0.02);
c_6 = (_e706 + ((((((tone * _e696) * haze) * (0.2 + ((0.22 * _e705) * f_3))) * on) * beat) * (1.0 - (0.45 * _e718))));
float lamp = length((from_1 * vec2(1.0, 1.3)));
vec3 _e730 = c_6;
float _e741 = box((from_1 - vec2(0.0, 0.01)), vec2(0.015, 0.014), 0.004);
float _e742 = px();
float _e743 = ink(_e741, _e742);
c_6 = mix(_e730, vec3(0.012), _e743);
vec3 _e745 = c_6;
float _e753 = px();
float _e756 = ink((lamp - 0.0085), (_e753 * 2.0));
c_6 = (_e745 + (((((tone * 0.5) + vec3(0.5)) * ((_e756 * 1.1) + (0.16 * exp((-(lamp) * 26.0))))) * on) * (0.7 + (0.5 * _e705))));
}
}
vec3 _e777 = c_6;
float _e779 = motes(p0_, 9.0);
return (_e777 + (((warm * _e779) * 0.1) * on));
}
float sheen(vec3 n_2, vec3 l_1, float rough) {
vec3 h_2 = normalize((l_1 + vec3(0.0, 0.0, 1.0)));
float nl = max(dot(n_2, l_1), 0.0);
float c_10 = dot(n_2, h_2);
float d_3 = (((2.0 + (1.0 / rough)) * pow(max((1.0 - (c_10 * c_10)), 0.0001), (0.5 / rough))) / TAU);
return ((d_3 * nl) / ((4.0 * ((nl + n_2.z) - (nl * n_2.z))) + 0.001));
}
vec3 plush(vec3 n_3, vec3 l_2, vec3 base, float nap) {
float _e21 = sheen(n_3, l_2, 0.34);
return (((base * max(dot(n_3, l_2), 0.0)) * (0.5 + (0.25 * nap))) + ((((base * 1.5) + vec3(0.1, 0.045, 0.05)) * _e21) * (0.7 + (0.6 * nap))));
}
vec3 thread(vec3 n_4, float k_2, vec3 l_3) {
vec3 m_1 = normalize(vec3((n_4.x + (k_2 * 0.9)), n_4.y, (n_4.z + 0.25)));
vec3 h_3 = normalize((l_3 + vec3(0.0, 0.0, 1.0)));
return ((GOLD * (0.1 + (0.42 * max(dot(m_1, l_3), 0.0)))) + ((vec3(1.0, 0.78999996, 0.496) * pow(max(dot(m_1, h_3), 0.0), 38.0)) * 1.5));
}
vec3 swag(vec2 p_8, vec3 base_1, float glow, vec3 c0_) {
vec3 c_7 = vec3(0.0);
float _e4 = ratio();
float n_7 = max(roundEven((_e4 * 2.8)), 3.0);
float _e11 = ratio();
float x_5 = (((p_8.x / _e11) * n_7) + (0.5 * n_7));
float s_2 = ((fract(x_5) * 2.0) - 1.0);
float drop = ((0.428 - (0.046 * (1.0 - (s_2 * s_2)))) - (0.014 * lisse(0.8, 1.0, abs(s_2))));
float _e40 = _group_0_binding_0_fs.time;
float y_2 = ((p_8.y - drop) - (0.0015 * sin(((_e40 * 0.8) + x_5))));
c_7 = (c0_ * (1.0 - (0.6 * lisse(-0.06, 0.0, y_2))));
if ((y_2 < -0.022)) {
vec3 _e59 = c_7;
return _e59;
}
float t_4 = (y_2 / max((0.5 - drop), 0.01));
float fold = ((t_4 * 5.5) + ((0.35 * s_2) * s_2));
float w_3 = cos((fold * TAU));
vec3 n3_ = normalize(vec3((s_2 * 0.3), (-(sin((fold * TAU))) * 0.85), 1.0));
vec3 l_5 = vec3(0.0, -0.7071068, 0.7071068);
float _e94 = noise(vec2((x_5 * 60.0), (t_4 * 40.0)));
vec3 _e95 = plush(n3_, l_5, base_1, _e94);
vec3 body = (((_e95 * (0.45 + (0.55 * (0.5 + (0.5 * w_3))))) * glow) * (1.0 - (0.45 * lisse(0.86, 1.0, abs(s_2)))));
vec3 _e115 = c_7;
float _e117 = px();
float _e118 = ink(-(y_2), _e117);
c_7 = mix(_e115, body, _e118);
float k_6 = ((fract((x_5 * 44.0)) * 2.0) - 1.0);
float _e132 = hash(vec2(floor((x_5 * 44.0)), 1.0));
float long_ = (0.017 + (0.003 * _e132));
vec3 _e141 = thread(vec3(0.0, 0.0, 1.0), k_6, l_5);
vec3 gold = (_e141 * glow);
vec3 _e143 = c_7;
float _e155 = px();
float _e156 = ink(max(y_2, (-(long_) - y_2)), _e155);
c_7 = mix(_e143, (gold * (0.55 + (0.45 * step(abs(k_6), 0.75)))), (_e156 * 0.95));
vec3 _e160 = c_7;
vec3 _e171 = thread(vec3(0.0, 0.0, 1.0), sin(((x_5 * 200.0) + (y_2 * 900.0))), l_5);
float _e178 = px();
float _e179 = ink((abs((y_2 - 0.004)) - 0.0042), _e178);
return mix(_e160, (_e171 * glow), _e179);
}
vec3 earlier(vec2 uv_7, float zoom_1) {
float _e5 = _group_0_binding_0_fs.ground.w;
if ((_e5 > 0.5)) {
vec2 q_12 = ((((uv_7 - vec2(0.5)) * 1.12) / vec2(zoom_1)) + vec2(0.5));
vec4 _e21 = textureLod(_group_1_binding_1_fs, vec2(q_12), 0.0);
float _e24 = vignette(q_12, 0.35);
return (_e21.xyz / vec3(_e24));
}
float _e30 = _group_0_binding_0_fs.photo.y;
Place _e33 = place(uv_7, _e30, zoom_1, vec2(0.0));
float _e41 = lod(vec2(uvec2(textureSize(_group_1_binding_1_fs, 0).xy)), _e33.k);
vec4 _e42 = textureLod(_group_1_binding_1_fs, vec2(_e33.q), _e41);
return (_e42.xyz * step(max(abs((_e33.q.x - 0.5)), abs((_e33.q.y - 0.5))), 0.5));
}
vec3 last(vec3 c0_1, vec2 p_9, View v_1, vec3 base_2, float t_1, bool own, float foot, float on_1, float f_4) {
vec3 c_8 = vec3(0.0);
bool local_3 = false;
c_8 = c0_1;
if ((p_9.y > 0.3)) {
vec3 _e20 = c_8;
vec3 _e21 = swag(p_9, base_2, (((0.35 * foot) + (0.95 * on_1)) + 0.18), _e20);
c_8 = _e21;
}
if ((p_9.y < (-0.47 + 0.006))) {
float _e34 = noise(vec2((p_9.x * 8.0), (p_9.y * 190.0)));
vec3 _e35 = c_8;
float _e56 = px();
float _e57 = ink((p_9.y - -0.47), _e56);
c_8 = mix(_e35, (((vec3(0.115, 0.055, 0.03) * (0.6 + (0.6 * _e34))) * (0.35 + (0.8 * foot))) * lisse(-0.52, -0.47, p_9.y)), _e57);
vec3 _e59 = c_8;
float _e71 = px();
float _e72 = ink((abs((p_9.y - -0.47)) - 0.0014), _e71);
c_8 = mix(_e59, (GOLD * (0.2 + (0.5 * foot))), _e72);
}
float _e76 = ratio();
float i_8 = floor((((p_9.x / _e76) * 19.0) + 0.5));
float _e83 = ratio();
vec2 at_2 = vec2(((i_8 / 19.0) * _e83), (-0.47 - 0.004));
float _e95 = band(clamp(((abs(i_8) / 19.0) * 2.0), 0.0, 1.0));
float d_4 = length(((p_9 - at_2) * vec2(0.9, 1.0)));
vec3 _e107 = tint(0.9);
vec3 glow_1 = ((mix(vec3(1.0, 0.72, 0.36), _e107, 0.2) * foot) * (0.45 + ((0.75 * _e95) * f_4)));
vec3 _e117 = c_8;
c_8 = (_e117 + (glow_1 * ((exp((-(d_4) * 36.0)) * 0.42) + (lisse(0.0105, 0.006, d_4) * 0.9))));
if (own) {
local_3 = (t_1 < 0.6);
} else {
local_3 = false;
}
bool _e137 = local_3;
if (_e137) {
vec3 _e140 = earlier(v_1.uv0_, 1.12);
vec3 _e149 = c_8;
c_8 = mix((_e140 * (1.0 - (0.6 * lisse(0.0, 0.5, t_1)))), _e149, lisse(0.1, 0.55, t_1));
}
vec3 _e154 = c_8;
return _e154;
}
vec3 effect(View v_2) {
bool local_4 = false;
vec3 c_9 = vec3(0.0);
bool local_5 = false;
bool local_6 = false;
float hide = 0.0;
int i_5 = 1;
vec3 o_1 = vec3(0.0);
float f_8 = min(v_2.force, 1.3);
float _e13 = ratio();
vec2 p_13 = (vec2((v_2.uv0_.x - 0.5), (0.5 - v_2.uv0_.y)) * vec2(_e13, 1.0));
float _e17 = ratio();
float wide_1 = (_e17 * 0.5);
float t_5 = _group_0_binding_0_fs.look.z;
float _e27 = _group_0_binding_0_fs.look.w;
if ((_e27 < 1.0)) {
float _e35 = _group_0_binding_0_fs.drift.w;
local_4 = (_e35 > 5.5);
} else {
local_4 = false;
}
bool own_1 = local_4;
float _e45 = _group_0_binding_0_fs.ahead.w;
float _e46 = slip(0.9, 0.98, _e45);
float _e50 = _group_0_binding_0_fs.ahead.w;
float leave = ((_e50 > 0.001) ? _e46 : 0.0);
float _e57 = slip(0.9, 2.2, t_5);
float on_2 = (_e57 * (1.0 - leave));
float _e63 = slip(1.15, 2.9, t_5);
float shown_1 = (_e63 * (1.0 - leave));
float _e69 = slip(1.5, 3.3, t_5);
float blur_1 = ((5.0 * (1.0 - _e69)) + (3.0 * leave));
float _e79 = slip(0.0, 0.5, t_5);
float y_3 = ((0.465 - p_13.y) / 0.915);
vec4 _e88 = sheet(vec2(v_2.uv0_.x, y_3));
float edge = (_e88.w * wide_1);
float hem = (-0.439 - (_e88.y * 0.17));
bool under = (p_13.y < (hem - 0.028));
if (!((edge < 0.004))) {
local_5 = under;
} else {
local_5 = true;
}
bool _e109 = local_5;
if (_e109) {
vec3 _e110 = stage(p_13, wide_1, on_2, shown_1, blur_1, f_8);
c_9 = _e110;
vec3 _e111 = c_9;
c_9 = (_e111 * (1.0 - (0.6 * exp((-(max(-(edge), 0.0)) * 13.0)))));
if (under) {
vec3 _e124 = c_9;
c_9 = (_e124 * (1.0 - ((0.7 * lisse(-0.004, 0.02, edge)) * exp((((p_13.y - hem) + 0.028) * 30.0)))));
}
}
vec3 _e146 = tint(0.85);
vec3 base_3 = mix(vec3(0.36, 0.01, 0.026), (_e146 * vec3(0.45, 0.12, 0.16)), 0.18);
float _e154 = px();
float _e156 = px();
float cover = lisse(-(_e154), _e156, edge);
float _e160 = slip(0.9, 2.0, t_5);
float round_2 = (0.3 + (0.35 * _e160));
float _e167 = _group_0_binding_0_fs.time;
vec2 at_3 = vec2((0.05 * sin((_e167 * 0.7))), 0.01);
float _e177 = slip(1.2, 2.6, t_5);
float _e184 = slip(0.05, 0.35, t_5);
float follow = (((1.0 - (0.8 * _e177)) * _e184) + (leave * 0.8));
float pool_1 = lisse((round_2 * 1.05), (round_2 * 0.8), length(((p_13 - at_3) * vec2(0.92, 1.0))));
float _e210 = _group_0_binding_0_fs.bass;
float low = ((exp((-((p_13.y + 0.5)) * 2.5)) * _e79) * (0.75 + ((0.35 * _e210) * f_8)));
float room = (0.06 + (0.2 * on_2));
if ((cover > 0.0)) {
local_6 = !(under);
} else {
local_6 = false;
}
bool _e227 = local_6;
if (_e227) {
vec2 du = vec2(0.0, 0.03);
vec4 _e235 = sheet((vec2(v_2.uv0_.x, y_3) + du));
vec4 _e241 = sheet((vec2(v_2.uv0_.x, y_3) - du));
float bend = ((_e235.y - _e241.y) / 0.0549);
vec3 n_8 = normalize(vec3((_e88.x * 1.05), clamp(bend, -0.5, 0.5), sqrt(max((1.0 - (_e88.x * _e88.x)), 0.02))));
bool loop_init_6 = true;
while(true) {
if (!loop_init_6) {
int _e299 = i_5;
i_5 = (_e299 + 1);
}
loop_init_6 = false;
int _e266 = i_5;
if ((_e266 < 4)) {
} else {
break;
}
{
int _e269 = i_5;
vec2 o_4 = vec2((float(_e269) * 0.007), 0.0);
float _e275 = hide;
vec4 _e280 = sheet((vec2(v_2.uv0_.x, y_3) + o_4));
vec4 _e290 = sheet((vec2(v_2.uv0_.x, y_3) - o_4));
hide = (_e275 + (max((_e280.y - _e88.y), 0.0) + max((_e290.y - _e88.y), 0.0)));
}
}
float _e301 = hide;
float ao = (clamp((1.0 - (_e301 * 3.6)), 0.22, 1.0) * (0.55 + (0.45 * lisse(0.0, 0.05, _e88.y))));
float _e325 = noise(vec2((_e88.z * 420.0), (p_13.y * 190.0)));
float _e335 = noise(vec2((_e88.z * 26.0), (p_13.y * 5.0)));
float nap_1 = (((0.5 * _e325) + (0.7 * _e335)) - 0.1);
vec3 front = vec3(-0.43967876, 0.34197238, 0.83050436);
vec3 other = vec3(0.7301527, 0.11233119, 0.67398715);
vec3 up = normalize(vec3((-(p_13.x) * 0.3), -0.8, 0.65));
vec3 warm_1 = vec3(1.0, 0.9, 0.76);
vec3 _e361 = plush(n_8, front, base_3, nap_1);
vec3 _e370 = plush(n_8, other, base_3, nap_1);
vec3 _e392 = plush(n_8, up, base_3, nap_1);
o_1 = ((((((_e361 * warm_1) * (((pool_1 * follow) * 2.3) + (room * 1.5))) + ((_e370 * vec3(0.85, 0.8, 1.0)) * (((pool_1 * follow) * 1.3) + (room * 1.3)))) + (base_3 * (((pool_1 * follow) * 0.14) + (0.05 * _e79)))) + (((_e392 * vec3(1.0, 0.72, 0.42)) * low) * 2.1)) * ao);
float s_3 = (_e88.z * 150.0);
float cell = ((fract(s_3) * 2.0) - 1.0);
float flat_ = lisse(0.2, 0.55, n_8.z);
float h_4 = (p_13.y - hem);
float light_1 = (((((pool_1 * follow) * 0.9) + (room * 1.5)) + (low * 0.8)) * (0.2 + (0.8 * ao)));
if ((h_4 < 0.024)) {
vec3 _e440 = thread(n_8, mix(0.0, cell, flat_), vec3(-0.31448546, -0.104828484, 0.94345635));
float r_2 = clamp(((h_4 - 0.011) / 0.0062), -1.0, 1.0);
vec3 braid = normalize(vec3((n_8.x + (0.25 * sin(((_e88.z * 300.0) + (r_2 * 1.6))))), (r_2 * 0.9), (n_8.z + 0.2)));
vec3 twist = ((GOLD * (0.08 + (0.46 * max(dot(braid, front), 0.0)))) + (vec3(0.9, 0.71099997, 0.4464) * pow(max(dot(braid, normalize((front + vec3(0.0, 0.0, 1.0)))), 0.0), 30.0)));
float strand = mix(0.75, (0.45 + (0.55 * lisse(1.0, 0.55, abs(cell)))), flat_);
float _e505 = hash(vec2(floor(s_3), 5.0));
float long_1 = (-0.022 - (0.006 * _e505));
if ((h_4 < 0.004)) {
float _e512 = px();
float _e514 = px();
float m_2 = lisse(-(_e512), _e514, (h_4 - long_1));
o_1 = ((_e440 * strand) * light_1);
vec3 _e519 = c_9;
vec3 _e520 = o_1;
c_9 = mix(_e519, _e520, (cover * m_2));
vec3 _e523 = c_9;
vec3 _e524 = last(_e523, p_13, v_2, base_3, t_5, own_1, _e79, on_2, f_8);
return _e524;
}
vec3 _e525 = o_1;
float _e532 = px();
float _e533 = ink((abs((h_4 - 0.011)) - 0.006), _e532);
o_1 = mix(_e525, (twist * light_1), _e533);
}
vec3 _e535 = c_9;
vec3 _e536 = o_1;
c_9 = mix(_e535, _e536, cover);
}
vec3 _e538 = c_9;
vec3 _e539 = last(_e538, p_13, v_2, base_3, t_5, own_1, _e79, on_2, f_8);
return _e539;
}
vec3 scene(vec2 uv_8) {
View _e1 = view(uv_8, uv_8);
vec3 _e2 = effect(_e1);
return _e2;
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec2 q = vec2(0.0);
vec3 c = vec3(0.0);
bool local = false;
bool local_1 = false;
float t_6 = _group_0_binding_0_fs.look.w;
float e_2 = ((t_6 * t_6) * (3.0 - (2.0 * t_6)));
float k_7 = sin((t_6 * 3.14159));
vec2 uv_9 = in_.uv;
float _e18 = _group_0_binding_0_fs.drift.w;
int kind_1 = ((t_6 < 1.0) ? int((_e18 + 0.5)) : -1);
q = uv_9;
if ((kind_1 == 1)) {
q = (((uv_9 - vec2(0.5)) * (1.0 + (0.5 * (1.0 - e_2)))) + vec2(0.5));
}
if ((kind_1 == 2)) {
vec2 _e44 = glitch(uv_9, k_7);
q = _e44;
}
vec2 _e45 = q;
vec3 _e46 = scene(_e45);
c = _e46;
if ((kind_1 >= 0)) {
vec2 _e50 = q;
vec3 _e62 = earlier(((kind_1 == 2) ? _e50 : uv_9), ((kind_1 == 1) ? (1.12 + (e_2 * 0.9)) : 1.12));
switch(kind_1) {
case 1: {
vec3 _e63 = c;
c = mix(_e62, _e63, lisse(0.35, 0.75, e_2));
break;
}
case 2: {
vec3 _e68 = c;
float _e70 = q.y;
float _e76 = _group_0_binding_0_fs.time;
float _e81 = hash(vec2(floor((_e70 * 18.0)), floor((_e76 * 16.0))));
vec4 _e86 = _group_0_binding_0_fs.accent;
c = (((_e81 < e_2) ? _e68 : _e62) + ((_e86.xyz * k_7) * 0.12));
break;
}
case 3: {
float _e92 = ratio();
float _e101 = _group_0_binding_0_fs.photo.w;
float _e104 = fbm((((uv_9 * vec2(_e92, 1.0)) * 5.0) + vec2(_e101)));
float n_9 = (_e104 * 1.15);
float d_5 = (((e_2 * 1.2) - 0.1) - n_9);
vec3 _e112 = c;
vec4 _e119 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e112, lisse(-0.01, 0.01, d_5)) + ((_e119.xyz * exp((-(abs(d_5)) * 45.0))) * 1.2));
break;
}
case 5: {
float x_6 = ((floor((uv_9.x * 56.0)) + 0.5) / 56.0);
float _e144 = band((abs(((x_6 * 2.0) - 1.0)) * 0.9));
float _e163 = hash(vec2((x_6 * 90.0), 2.0));
float d_6 = ((((uv_9.y - 1.06) + (e_2 * 1.16)) + (k_7 * ((0.5 * _e144) - 0.12))) + ((0.03 * k_7) * _e163));
vec3 _e166 = c;
float _e170 = _group_0_binding_0_fs.size.y;
vec3 _e176 = tint(x_6);
c = (mix(_e62, _e166, clamp((d_6 * _e170), 0.0, 1.0)) + (((_e176 * exp((-(abs(d_6)) * 70.0))) * k_7) * 0.9));
break;
}
case 4: {
float d_7 = ((((e_2 * 1.2) - 0.1) - (uv_9.x * 0.8)) - (uv_9.y * 0.2));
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
c = mix(_e62, _e221, e_2);
break;
}
}
}
vec3 _e223 = c;
vec3 _e224 = sparkle(uv_9);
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
c = (_e223 + (_e224 * (_e242 ? e_2 : 1.0)));
vec3 _e247 = c;
float _e249 = vignette(uv_9, 0.35);
vec4 _e251 = dither((_e247 * _e249), uv_9);
_fs2p_location0 = _e251;
return;
}
