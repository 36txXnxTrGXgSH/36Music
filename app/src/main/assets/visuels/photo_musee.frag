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
uniform highp sampler2DArray _group_1_binding_5_fs;
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f_3 = (clamp(x, 0.0, 1.0) * 63.0);
uint i_3 = uint(f_3);
uint j = min((i_3 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_3 / 4u)][(i_3 % 4u)];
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
vec2 i_4 = floor(p_1);
vec2 f_4 = fract(p_1);
vec2 s_1 = ((f_4 * f_4) * (vec2(3.0) - (2.0 * f_4)));
float _e10 = hash(i_4);
float _e15 = hash((i_4 + vec2(1.0, 0.0)));
float _e22 = hash((i_4 + vec2(0.0, 1.0)));
float _e27 = hash((i_4 + vec2(1.0, 1.0)));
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
float since() {
float _e3 = _group_0_binding_0_fs.eye.y;
return _e3;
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
vec2 p_8 = (((uv_2 - vec2(0.5)) / vec2(zoom)) + shift);
float _e10 = ratio();
if (!((aspect > _e10))) {
local_2 = (aspect < (_e10 * 0.62));
} else {
local_2 = true;
}
bool _e19 = local_2;
if (_e19) {
return Place((vec2(((p_8.x * _e10) / aspect), p_8.y) + vec2(0.5)), (1.0 / zoom));
}
return Place((vec2(p_8.x, ((p_8.y * aspect) / _e10)) + vec2(0.5)), ((aspect / _e10) / zoom));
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
vec2 p_9 = (uv_3 * vec2(_e12, 1.0));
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
float k_2 = float(_e31);
float z = (0.5 + (0.28 * k_2));
n = (5.0 + (3.0 * k_2));
move = vec2(0.0);
s = 0.0;
if ((kind == 1)) {
float _e51 = _group_0_binding_0_fs.time;
float _e62 = _group_0_binding_0_fs.time;
move = ((vec2((0.012 * sin(((_e51 * 0.2) + k_2))), 0.012) * _e62) * z);
s = 0.0016;
}
if ((kind == 2)) {
float _e70 = _group_0_binding_0_fs.time;
float _e84 = _group_0_binding_0_fs.time;
move = (vec2((0.02 * sin(((_e70 * 0.3) + (k_2 * 2.0)))), (-0.1 * z)) * _e84);
s = 0.003;
n = (6.0 + (4.0 * k_2));
}
if ((kind == 4)) {
float _e95 = _group_0_binding_0_fs.time;
float _e107 = _group_0_binding_0_fs.time;
move = (vec2((0.03 * sin(((_e95 * 0.5) + k_2))), (0.12 * z)) * _e107);
s = 0.002;
}
if ((kind == 5)) {
float _e117 = _group_0_binding_0_fs.time;
move = ((vec2(0.01, 0.006) * _e117) * z);
s = 0.0022;
}
if ((kind == 3)) {
float _e143 = _group_0_binding_0_fs.time;
vec2 q_9 = (((p_9 + vec2((uv_3.y * 0.1), 0.0)) * vec2((38.0 + (14.0 * k_2)), (1.3 + (0.2 * k_2)))) + vec2((k_2 * 7.0), (-(_e143) * (1.9 + (0.5 * k_2)))));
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
vec2 q_10 = (((p_9 + _e197) * _e199) + vec2((k_2 * 17.3)));
vec2 id = floor(q_10);
float _e206 = hash(id);
if ((_e206 < ((kind == 2) ? 0.6 : 0.35))) {
continue;
}
float _e216 = hash((id + vec2(4.0)));
vec2 o_2 = ((vec2(_e206, _e216) - vec2(0.5)) * 0.6);
float _e229 = n;
float d_3 = (length(((fract(q_10) - vec2(0.5)) - o_2)) / _e229);
float _e231 = s;
float r_1 = (((_e231 * (0.5 + _e216)) * z) * push);
if ((d_3 > (r_1 * 9.0))) {
continue;
}
float v_2 = (lisse((r_1 * 1.3), (r_1 * 0.3), d_3) + (0.35 * exp(((-(d_3) / r_1) * 0.55))));
if ((kind == 4)) {
vec3 _e255 = c_3;
vec4 _e262 = _group_0_binding_0_fs.accent;
float _e267 = band(_e216);
c_3 = (_e255 + (((mix(vec3(1.0, 0.45, 0.12), _e262.xyz, 0.25) * v_2) * (0.5 + (1.2 * _e267))) * (0.3 + uv_3.y)));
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
vec2 glitch(vec2 uv_4, float force) {
float _e4 = _group_0_binding_0_fs.time;
float t_3 = floor((_e4 * 14.0));
float _e11 = hash(vec2(t_3, 1.0));
float y = floor((uv_4.y * (8.0 + (30.0 * _e11))));
float _e19 = hash(vec2(y, t_3));
float _e29 = hash(vec2(y, (t_3 + 5.0)));
return (uv_4 + vec2(((((_e19 - 0.5) * step((1.0 - (0.5 * force)), _e29)) * 0.22) * force), 0.0));
}
vec3 tile(float i_1, vec2 q_2, float tall) {
int k_3 = (int((abs(i_1) + 0.5)) % 16);
float _e9 = px();
float l_1 = max((log2((_e9 / max(tall, 0.001))) + 10.0), 0.0);
float _e22 = _group_0_binding_0_fs.ground.y;
if ((float(k_3) >= _e22)) {
float a_3 = _group_0_binding_0_fs.photo.x;
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2((((q_2 - vec2(0.5)) * min(vec2((1.0 / a_3), a_3), vec2(1.0))) + vec2(0.5))), (l_1 + 1.0));
return _e45.xyz;
}
vec4 _e49 = textureLod(_group_1_binding_5_fs, vec3(q_2, k_3), l_1);
return _e49.xyz;
}
vec3 cut(highp sampler2D t_1, float a_2, vec2 q_3, float shape, vec2 mid, float span, float tall_1) {
vec2 cut_1 = (vec2(min((shape / a_2), 1.0), min((a_2 / shape), 1.0)) * span);
vec2 at_1 = (clamp(mid, (cut_1 * 0.5), (vec2(1.0) - (cut_1 * 0.5))) + (q_3 * cut_1));
float _e32 = lod(vec2(uvec2(textureSize(t_1, 0).xy)), (cut_1.y / max(tall_1, 0.001)));
vec4 _e33 = textureLod(t_1, vec2(at_1), _e32);
return _e33.xyz;
}
vec3 crop(vec2 q_4, float shape_1, vec2 mid_1, float span_1, float tall_2) {
float _e5 = relay();
float _e10 = _group_0_binding_0_fs.photo.x;
vec3 _e11 = cut(_group_1_binding_0_fs, _e10, q_4, shape_1, mid_1, span_1, tall_2);
if ((_e5 >= 1.0)) {
return _e11;
}
float d_4 = ((((_e5 * 1.3) - 0.15) - (q_4.x + 0.5)) - (0.1 * q_4.y));
float _e30 = _group_0_binding_0_fs.photo.y;
vec3 _e31 = cut(_group_1_binding_1_fs, _e30, q_4, shape_1, mid_1, span_1, tall_2);
vec4 _e38 = _group_0_binding_0_fs.accent;
return (mix(_e31, _e11, lisse(-0.02, 0.02, d_4)) + ((mix(_e38.xyz, vec3(1.0), 0.5) * exp((-(abs(d_4)) * 34.0))) * 0.7));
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
float turn_off() {
bool local_4 = false;
float _e3 = _group_0_binding_0_fs.look.w;
if (!((_e3 >= 1.0))) {
float _e12 = _group_0_binding_0_fs.drift.w;
local_4 = (_e12 < 5.5);
} else {
local_4 = true;
}
bool _e16 = local_4;
if (_e16) {
return 0.0;
}
float _e21 = _group_0_binding_0_fs.look.w;
return lisse(0.0, 0.8, (1.0 - abs(((_e21 * 2.0) - 1.0))));
}
vec2 spot(float d_1, float soft) {
return vec2((lisse(soft, -(soft), d_1) * (0.82 + (0.18 * exp((-(max((d_1 + soft), 0.0)) * 9.0))))), (exp((-(max(d_1, 0.0)) * 7.0)) * 0.16));
}
vec3 painting(vec2 p_5, vec2 half_1, vec3 pic, float d_2) {
if ((d_2 < 0.0)) {
return pic;
}
float e = (d_2 / 0.03);
vec3 gold = mix(vec3(0.52, 0.34, 0.12), vec3(0.98, 0.8, 0.44), (0.5 + (0.5 * sin(((e * 9.0) + 0.8)))));
vec2 q_11 = (abs(p_5) - half_1);
float _e39 = noise(vec2((((q_11.x > q_11.y) ? p_5.y : p_5.x) * 60.0), (e * 4.0)));
float carve = (0.86 + (0.22 * _e39));
return ((gold * carve) * (((p_5.y > ((p_5.x * half_1.y) / half_1.x)) == (p_5.y > ((-(p_5.x) * half_1.y) / half_1.x))) ? 1.0 : 0.78));
}
vec3 lit(vec3 c_4, vec3 light) {
vec3 o_3 = (c_4 * light);
float _e3 = luma(o_3);
return (o_3 / vec3((1.0 + (max((_e3 - 0.8), 0.0) * 0.75))));
}
float beam(vec2 p_6, vec2 from, vec2 to, float r0_, float r1_) {
vec2 e_1 = (to - from);
float n_3 = length(e_1);
vec2 d_5 = (e_1 / vec2(max(n_3, 0.0001)));
vec2 q_12 = (p_6 - from);
float x_2 = dot(q_12, d_5);
if ((x_2 < 0.0)) {
return 0.0;
}
float k_4 = (x_2 / n_3);
float w = mix(r0_, r1_, min(k_4, 1.0));
float y_1 = abs(((q_12.x * d_5.y) - (q_12.y * d_5.x)));
return ((exp((-(pow((y_1 / max(w, 0.0001)), 2.0)) * 2.4)) * lisse(1.25, 0.6, k_4)) * (0.45 + (0.55 / (1.0 + (2.5 * k_4)))));
}
float motes(vec2 p_7, float n_1) {
float o = 0.0;
int i_2 = 0;
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e89 = i_2;
i_2 = (_e89 + 1);
}
loop_init_2 = false;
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
vec2 q_13 = ((((p_7 * n_1) * (1.0 + (0.6 * k_5))) + vec2(((0.05 * _e19) * (1.0 + (0.3 * k_5))), (0.09 * _e29))) + vec2((k_5 * 13.0)));
vec2 id_1 = floor(q_13);
vec2 _e39 = hash2_(id_1);
if ((_e39.x < 0.62)) {
continue;
}
vec2 g = ((fract(q_13) - vec2(0.5)) - ((vec2(_e39.y, fract((_e39.x * 17.0))) - vec2(0.5)) * 0.7));
float l_2 = length(g);
if ((l_2 > 0.12)) {
continue;
}
float _e62 = o;
float _e72 = _group_0_binding_0_fs.time;
o = (_e62 + (lisse(((0.1 * _e39.y) + 0.02), 0.0, l_2) * (0.35 + (0.65 * sin(((_e72 * (0.7 + _e39.y)) + (_e39.x * 30.0)))))));
}
}
float _e91 = o;
return max(_e91, 0.0);
}
vec3 effect(View v_1) {
bool local_5 = false;
vec3 wall = vec3(0.0);
float ground = 0.0;
vec3 o_1 = vec3(0.0);
vec3 pic_1 = vec3(0.0);
vec3 res = vec3(0.0);
float f_6 = v_1.force;
float turn_1 = _group_0_binding_0_fs.eye.w;
float _e10 = _group_0_binding_0_fs.look.z;
if ((_e10 < 0.3)) {
local_5 = (turn_1 < 0.5);
} else {
local_5 = false;
}
bool big = local_5;
float mid_2 = (floor(((turn_1 + 1.0) * 0.5)) * (((int(turn_1) % 2) == 1) ? 1.0 : -1.0));
float was = (floor((turn_1 * 0.5)) * (((int(turn_1) % 2) == 1) ? -1.0 : 1.0));
float _e47 = since();
float _e48 = slip(0.0, 1.5, _e47);
float s_2 = ((turn_1 < 0.5) ? 1.0 : _e48);
float here = clamp(mid_2, -2.0, 2.0);
float before_1 = clamp(was, -2.0, 2.0);
float spot_x = (mix(before_1, here, s_2) * 1.62);
float _e63 = since();
float _e64 = slip(0.12, 1.9, _e63);
float look = ((mix(before_1, here, _e64) * 1.62) * (big ? 0.0 : 1.0));
float far = (1.16 + ((0.1 * sin((s_2 * 3.14159))) * ((turn_1 < 0.5) ? 0.0 : 1.0)));
float _e93 = ratio();
vec2 p0_ = ((vec2((v_1.uv0_.x - 0.5), (0.5 - v_1.uv0_.y)) * vec2(_e93, 1.0)) * far);
vec2 p_10 = (p0_ + vec2(look, 0.02));
float c_5 = floor(((p_10.x + (1.62 * 0.5)) / 1.62));
float x_3 = (p_10.x - (c_5 * 1.62));
float _e111 = turn_off();
float dark = (1.0 - _e111);
vec2 g_1 = (p_10 * vec2(8.0, 8.0));
vec2 k_6 = (fract((g_1 + vec2((0.5 * (floor(g_1.y) - 2.0 * trunc(floor(g_1.y) / 2.0))), 0.0))) - vec2(0.5));
float motif = (lisse(0.02, -0.02, (abs((length((k_6 * vec2(1.3, 0.9))) - 0.27)) - 0.05)) + lisse(0.02, -0.02, (length(k_6) - 0.1)));
vec3 _e156 = tint(0.2);
vec3 paper = mix(vec3(0.17, 0.055, 0.07), (_e156 * 0.3), 0.3);
float _e168 = noise((p_10 * 70.0));
wall = ((paper * (0.8 + (0.3 * motif))) * (0.92 + (0.12 * _e168)));
float _e192 = box(vec2((abs((fract((p_10.x * 1.85)) - 0.5)) / 1.85), (p_10.y + 0.385)), vec2(0.2, 0.045), 0.004);
if ((p_10.y < -0.32)) {
float _e204 = noise((p_10 * vec2(6.0, 90.0)));
wall = (((vec3(0.115, 0.062, 0.036) * (0.8 + (0.5 * _e204))) * (1.0 - (0.45 * lisse(0.006, 0.0, abs(_e192))))) + (vec3(0.05, 0.03, 0.02) * lisse(0.004, 0.0, abs((p_10.y + 0.323)))));
}
vec2 light_at = vec2(spot_x, 0.045);
float _e237 = _group_0_binding_0_fs.level1_.x;
float radius = (0.42 + ((0.06 * _e237) * f_6));
float l_3 = (length(((p_10 - light_at) * vec2(0.8, 1.0))) - radius);
vec2 _e251 = spot(l_3, 0.14);
float _e254 = _group_0_binding_0_fs.beat;
float strength = ((1.05 + ((0.25 * _e254) * f_6)) * dark);
vec3 warm = vec3(1.0, 0.9, 0.72);
vec3 _e267 = wall;
o_1 = _e267;
if ((p_10.y < -0.455)) {
float z_1 = (0.16 / ((-0.455 + 0.012) - p_10.y));
vec2 q_14 = vec2((((p0_.x * z_1) * 0.9) + (look * 1.2)), z_1);
vec2 e_2 = fract((q_14 * vec2(3.0, 1.4)));
float _e299 = hash(floor((q_14 * vec2(3.0, 1.4))));
float _e309 = noise((q_14 * vec2(60.0, 5.0)));
o_1 = (((vec3(0.2, 0.115, 0.06) * (0.7 + (0.5 * _e299))) * (0.85 + (0.3 * _e309))) * (1.0 - (0.5 * step(0.96, max(e_2.x, e_2.y)))));
ground = 1.0;
}
float _e332 = ground;
vec2 mir = ((_e332 > 0.5) ? vec2(p_10.x, ((2.0 * -0.455) - p_10.y)) : p_10);
bool main_ = (abs(c_5) < 0.5);
float _e341 = hash(vec2(c_5, 7.0));
float _e347 = aspect_1();
float a_4 = (main_ ? _e347 : ((_e341 > 0.5) ? 0.8 : 1.25));
float tall_3 = (main_ ? min(0.3, (0.66 / a_4)) : 0.225);
vec2 half_2 = (vec2(a_4, 1.0) * tall_3);
vec2 at_2 = vec2(x_3, (mir.y - 0.045));
float _e363 = box(at_2, half_2, 0.0);
float _e379 = box((at_2 - vec2(clamp((((x_3 + (c_5 * 1.62)) - spot_x) * 0.05), -0.03, 0.03), -0.028)), (half_2 + vec2(0.03)), 0.01);
float _e380 = ground;
if ((_e380 < 0.5)) {
vec3 _e383 = o_1;
o_1 = (_e383 * (1.0 - (0.62 * lisse(0.03, -0.01, _e379))));
}
if ((_e363 < 0.031)) {
vec2 uv_8 = ((at_2 / half_2) * vec2(0.5, -0.5));
if (main_) {
vec3 _e407 = crop(uv_8, a_4, vec2(0.5), 1.0, (tall_3 * 2.0));
pic_1 = _e407;
} else {
float _e413 = _group_0_binding_0_fs.photo.w;
vec3 _e431 = tile(((c_5 + 8.0) + floor(_e413)), ((uv_8 * min(vec2(a_4, (1.0 / a_4)), vec2(1.0))) + vec2(0.5)), ((tall_3 * 2.0) / min(a_4, 1.0)));
pic_1 = _e431;
}
vec3 _e432 = pic_1;
vec3 _e433 = painting(at_2, half_2, _e432, _e363);
vec3 _e434 = o_1;
float _e444 = ground;
o_1 = ((_e444 > 0.5) ? mix(_e434, _e433, (0.2 * exp((-((-0.455 - p_10.y)) * 7.0)))) : _e433);
}
float _e448 = ground;
if ((_e448 < 0.5)) {
float _e462 = box((at_2 - vec2(0.0, (-(half_2.y) - 0.062))), vec2(0.036, 0.01), 0.002);
vec3 _e463 = o_1;
float _e477 = covered((_e462 / far));
o_1 = mix(_e463, (vec3(0.78, 0.62, 0.32) * (0.8 + ((0.3 * at_2.x) * 20.0))), _e477);
}
float _e479 = ground;
float gleam = ((_e479 > 0.5) ? 0.75 : 1.0);
vec3 _e485 = o_1;
vec3 _e499 = lit(_e485, ((((warm * ((_e251.x * 1.0) + _e251.y)) * strength) * gleam) + vec3(0.05, 0.06, 0.095)));
res = _e499;
vec2 from_1 = vec2((spot_x + 0.1), 0.72);
vec3 _e505 = res;
float _e509 = beam(p_10, from_1, light_at, 0.012, (radius * 0.9));
float _e518 = _group_0_binding_0_fs.time;
float _e523 = noise(((p_10 * 4.0) - vec2((_e518 * 0.08))));
float _e530 = motes(p_10, 15.0);
float _e535 = beam(p_10, from_1, light_at, 0.02, (radius * 0.8));
float _e542 = _group_0_binding_0_fs.level1_.z;
res = (_e505 + (((((warm * _e509) * 0.055) * strength) * (0.7 + (0.6 * _e523))) + (((((warm * _e530) * _e535) * 0.3) * (0.4 + _e542)) * strength)));
vec3 _e549 = res;
return _e549;
}
vec3 scene(vec2 uv_6) {
View _e1 = view(uv_6, uv_6);
vec3 _e2 = effect(_e1);
return _e2;
}
vec3 earlier(vec2 uv_7, float zoom_1) {
float _e5 = _group_0_binding_0_fs.ground.w;
if ((_e5 > 0.5)) {
vec2 q_15 = ((((uv_7 - vec2(0.5)) * 1.12) / vec2(zoom_1)) + vec2(0.5));
vec4 _e21 = textureLod(_group_1_binding_1_fs, vec2(q_15), 0.0);
float _e24 = vignette(q_15, 0.35);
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
float t_4 = _group_0_binding_0_fs.look.w;
float e_3 = ((t_4 * t_4) * (3.0 - (2.0 * t_4)));
float k_7 = sin((t_4 * 3.14159));
vec2 uv_9 = in_.uv;
float _e18 = _group_0_binding_0_fs.drift.w;
int kind_1 = ((t_4 < 1.0) ? int((_e18 + 0.5)) : -1);
q = uv_9;
if ((kind_1 == 1)) {
q = (((uv_9 - vec2(0.5)) * (1.0 + (0.5 * (1.0 - e_3)))) + vec2(0.5));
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
vec3 _e62 = earlier(((kind_1 == 2) ? _e50 : uv_9), ((kind_1 == 1) ? (1.12 + (e_3 * 0.9)) : 1.12));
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
c = (((_e81 < e_3) ? _e68 : _e62) + ((_e86.xyz * k_7) * 0.12));
break;
}
case 3: {
float _e92 = ratio();
float _e101 = _group_0_binding_0_fs.photo.w;
float _e104 = fbm((((uv_9 * vec2(_e92, 1.0)) * 5.0) + vec2(_e101)));
float n_4 = (_e104 * 1.15);
float d_6 = (((e_3 * 1.2) - 0.1) - n_4);
vec3 _e112 = c;
vec4 _e119 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e112, lisse(-0.01, 0.01, d_6)) + ((_e119.xyz * exp((-(abs(d_6)) * 45.0))) * 1.2));
break;
}
case 5: {
float x_4 = ((floor((uv_9.x * 56.0)) + 0.5) / 56.0);
float _e144 = band((abs(((x_4 * 2.0) - 1.0)) * 0.9));
float _e163 = hash(vec2((x_4 * 90.0), 2.0));
float d_7 = ((((uv_9.y - 1.06) + (e_3 * 1.16)) + (k_7 * ((0.5 * _e144) - 0.12))) + ((0.03 * k_7) * _e163));
vec3 _e166 = c;
float _e170 = _group_0_binding_0_fs.size.y;
vec3 _e176 = tint(x_4);
c = (mix(_e62, _e166, clamp((d_7 * _e170), 0.0, 1.0)) + (((_e176 * exp((-(abs(d_7)) * 70.0))) * k_7) * 0.9));
break;
}
case 4: {
float d_8 = ((((e_3 * 1.2) - 0.1) - (uv_9.x * 0.8)) - (uv_9.y * 0.2));
vec3 _e199 = c;
vec4 _e206 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e199, lisse(-0.02, 0.02, d_8)) + ((mix(_e206.xyz, vec3(1.0), 0.4) * exp((-(abs(d_8)) * 30.0))) * 0.8));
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
c = (_e223 + (_e224 * (_e242 ? e_3 : 1.0)));
vec3 _e247 = c;
float _e249 = vignette(uv_9, 0.35);
vec4 _e251 = dither((_e247 * _e249), uv_9);
_fs2p_location0 = _e251;
return;
}
