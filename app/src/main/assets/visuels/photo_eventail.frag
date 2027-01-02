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
const float OPEN = 0.15;
const vec2 PIVOT = vec2(0.0, 0.86);
const vec2 CARD = vec2(0.2, 0.284);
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
uint j_1 = min((i_5 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_5 / 4u)][(i_5 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j_1 / 4u)][(j_1 % 4u)];
return mix(_e19, _e28, fract(f_3));
}
float hash(vec2 p) {
uint h = 0u;
uvec2 q_8 = uvec2(ivec2(floor((p * 16.0))));
h = ((q_8.x * 1597334677u) ^ (q_8.y * 3812015801u));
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
vec2 s_2 = ((f_4 * f_4) * (vec2(3.0) - (2.0 * f_4)));
float _e10 = hash(i_6);
float _e15 = hash((i_6 + vec2(1.0, 0.0)));
float _e22 = hash((i_6 + vec2(0.0, 1.0)));
float _e27 = hash((i_6 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_2.x), mix(_e22, _e27, s_2.x), s_2.y);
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
float box(vec2 p_3, vec2 half_, float r) {
vec2 q_9 = ((abs(p_3) - half_) + vec2(r));
return ((length(max(q_9, vec2(0.0))) + min(max(q_9.x, q_9.y), 0.0)) - r);
}
float covered(float d) {
float _e4 = _group_0_binding_0_fs.size.y;
return clamp((0.5 - (d * _e4)), 0.0, 1.0);
}
float since() {
float _e3 = _group_0_binding_0_fs.eye.y;
return _e3;
}
float slip(float a_2, float b, float x_1) {
float t_3 = clamp(((x_1 - a_2) / (b - a_2)), 0.0, 1.0);
return ((t_3 * t_3) * (3.0 - (2.0 * t_3)));
}
Place place(vec2 uv_3, float aspect, float zoom, vec2 shift) {
bool local_2 = false;
vec2 p_4 = (((uv_3 - vec2(0.5)) / vec2(zoom)) + shift);
float _e10 = ratio();
if (!((aspect > _e10))) {
local_2 = (aspect < (_e10 * 0.62));
} else {
local_2 = true;
}
bool _e19 = local_2;
if (_e19) {
return Place((vec2(((p_4.x * _e10) / aspect), p_4.y) + vec2(0.5)), (1.0 / zoom));
}
return Place((vec2(p_4.x, ((p_4.y * aspect) / _e10)) + vec2(0.5)), ((aspect / _e10) / zoom));
}
float lod(vec2 size, float k_1) {
float _e7 = _group_0_binding_0_fs.size.y;
return max(log2(((size.y * k_1) / _e7)), 0.0);
}
vec3 soft(highp sampler2D t_1, float a_3, vec2 uv_4, float level) {
vec3 c_2 = vec3(0.0);
int i_1 = 0;
float _e4 = ratio();
vec2 s_3 = (((a_3 > _e4) ? vec2((_e4 / a_3), 1.0) : vec2(1.0, (a_3 / _e4))) * 0.9);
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
vec4 _e47 = textureLod(t_1, vec2(((((uv_4 - vec2(0.5)) * s_3) + vec2(0.5)) + o)), level);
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
vec3 blurry(vec2 uv_5, float level_1) {
float _e2 = relay();
if ((_e2 >= 1.0)) {
float _e9 = _group_0_binding_0_fs.photo.x;
vec3 _e10 = soft(_group_1_binding_0_fs, _e9, uv_5, level_1);
return _e10;
}
float _e15 = _group_0_binding_0_fs.photo.y;
vec3 _e16 = soft(_group_1_binding_1_fs, _e15, uv_5, level_1);
float _e21 = _group_0_binding_0_fs.photo.x;
vec3 _e22 = soft(_group_1_binding_0_fs, _e21, uv_5, level_1);
return mix(_e16, _e22, _e2);
}
vec4 contour(Place at) {
vec4 f = vec4(0.0);
vec2 q_10 = clamp(at.q, vec2(0.0), vec2(1.0));
vec4 _e10 = textureLod(_group_1_binding_2_fs, vec2(q_10), 0.0);
f = _e10;
float _e13 = f.x;
float _e19 = _group_0_binding_0_fs.photo.x;
f.x = (_e13 + length(((at.q - q_10) * vec2(_e19, 1.0))));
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
vec3 sparkle(vec2 uv_6) {
vec3 c_3 = vec3(0.0);
int l = 0;
float n = 0.0;
vec2 move = vec2(0.0);
float s_1 = 0.0;
float _e4 = _group_0_binding_0_fs.drift.z;
int kind = int((_e4 + 0.5));
if ((kind == 0)) {
return vec3(0.0);
}
float _e12 = ratio();
vec2 p_5 = (uv_6 * vec2(_e12, 1.0));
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
s_1 = 0.0;
if ((kind == 1)) {
float _e51 = _group_0_binding_0_fs.time;
float _e62 = _group_0_binding_0_fs.time;
move = ((vec2((0.012 * sin(((_e51 * 0.2) + k_3))), 0.012) * _e62) * z);
s_1 = 0.0016;
}
if ((kind == 2)) {
float _e70 = _group_0_binding_0_fs.time;
float _e84 = _group_0_binding_0_fs.time;
move = (vec2((0.02 * sin(((_e70 * 0.3) + (k_3 * 2.0)))), (-0.1 * z)) * _e84);
s_1 = 0.003;
n = (6.0 + (4.0 * k_3));
}
if ((kind == 4)) {
float _e95 = _group_0_binding_0_fs.time;
float _e107 = _group_0_binding_0_fs.time;
move = (vec2((0.03 * sin(((_e95 * 0.5) + k_3))), (0.12 * z)) * _e107);
s_1 = 0.002;
}
if ((kind == 5)) {
float _e117 = _group_0_binding_0_fs.time;
move = ((vec2(0.01, 0.006) * _e117) * z);
s_1 = 0.0022;
}
if ((kind == 3)) {
float _e143 = _group_0_binding_0_fs.time;
vec2 q_11 = (((p_5 + vec2((uv_6.y * 0.1), 0.0)) * vec2((38.0 + (14.0 * k_3)), (1.3 + (0.2 * k_3)))) + vec2((k_3 * 7.0), (-(_e143) * (1.9 + (0.5 * k_3)))));
float _e153 = hash(floor(q_11));
vec2 f_5 = (fract(q_11) - vec2(0.5));
vec3 _e158 = c_3;
float _e184 = band(((_e153 - 0.72) / 0.28));
float _e191 = _group_0_binding_0_fs.beat;
c_3 = (_e158 + (((((vec3(0.75, 0.85, 1.0) * step(0.72, _e153)) * lisse(0.1, 0.0, abs(f_5.x))) * lisse(0.32, 0.0, abs(f_5.y))) * 0.16) * ((0.45 + (1.3 * _e184)) + (0.35 * _e191))));
continue;
}
vec2 _e197 = move;
float _e199 = n;
vec2 q_12 = (((p_5 + _e197) * _e199) + vec2((k_3 * 17.3)));
vec2 id = floor(q_12);
float _e206 = hash(id);
if ((_e206 < ((kind == 2) ? 0.6 : 0.35))) {
continue;
}
float _e216 = hash((id + vec2(4.0)));
vec2 o_1 = ((vec2(_e206, _e216) - vec2(0.5)) * 0.6);
float _e229 = n;
float d_3 = (length(((fract(q_12) - vec2(0.5)) - o_1)) / _e229);
float _e231 = s_1;
float r_1 = (((_e231 * (0.5 + _e216)) * z) * push);
if ((d_3 > (r_1 * 9.0))) {
continue;
}
float v_2 = (lisse((r_1 * 1.3), (r_1 * 0.3), d_3) + (0.35 * exp(((-(d_3) / r_1) * 0.55))));
if ((kind == 4)) {
vec3 _e255 = c_3;
vec4 _e262 = _group_0_binding_0_fs.accent;
float _e267 = band(_e216);
c_3 = (_e255 + (((mix(vec3(1.0, 0.45, 0.12), _e262.xyz, 0.25) * v_2) * (0.5 + (1.2 * _e267))) * (0.3 + uv_6.y)));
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
vec2 glitch(vec2 uv_7, float force) {
float _e4 = _group_0_binding_0_fs.time;
float t_4 = floor((_e4 * 14.0));
float _e11 = hash(vec2(t_4, 1.0));
float y = floor((uv_7.y * (8.0 + (30.0 * _e11))));
float _e19 = hash(vec2(y, t_4));
float _e29 = hash(vec2(y, (t_4 + 5.0)));
return (uv_7 + vec2(((((_e19 - 0.5) * step((1.0 - (0.5 * force)), _e29)) * 0.22) * force), 0.0));
}
vec3 far(vec2 uv_8) {
vec3 _e2 = blurry(uv_8, 5.0);
return _e2;
}
vec3 tile(float i_2, vec2 q_2, float tall) {
int k_4 = (int((abs(i_2) + 0.5)) % 16);
float _e9 = px();
float l_1 = max((log2((_e9 / max(tall, 0.001))) + 10.0), 0.0);
float _e22 = _group_0_binding_0_fs.ground.y;
if ((float(k_4) >= _e22)) {
float a_5 = _group_0_binding_0_fs.photo.x;
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2((((q_2 - vec2(0.5)) * min(vec2((1.0 / a_5), a_5), vec2(1.0))) + vec2(0.5))), (l_1 + 1.0));
return _e45.xyz;
}
vec4 _e49 = textureLod(_group_1_binding_5_fs, vec3(q_2, k_4), l_1);
return _e49.xyz;
}
vec2 heart() {
vec4 _e5 = _group_0_binding_0_fs.subject;
float _e10 = _group_0_binding_0_fs.photo.x;
float _e17 = _group_0_binding_0_fs.subject.z;
return ((_e17 > 0.5) ? (_e5.xy / vec2(_e10, 1.0)) : vec2(0.5, 0.44));
}
vec3 cut(highp sampler2D t_2, float a_4, vec2 q_3, float shape, vec2 mid, float span, float tall_1) {
vec2 cut_1 = (vec2(min((shape / a_4), 1.0), min((a_4 / shape), 1.0)) * span);
vec2 at_1 = (clamp(mid, (cut_1 * 0.5), (vec2(1.0) - (cut_1 * 0.5))) + (q_3 * cut_1));
float _e32 = lod(vec2(uvec2(textureSize(t_2, 0).xy)), (cut_1.y / max(tall_1, 0.001)));
vec4 _e33 = textureLod(t_2, vec2(at_1), _e32);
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
int who(float n_1) {
return (int((3.0 + (n_1 * 3.0))) % 7);
}
vec2 held_card(vec2 turn0_, float x_2, float up) {
mat2x2 _e4 = rot(-(x_2));
return ((((_e4 * turn0_) + PIVOT) + vec2(0.0, (0.155 * up))) / vec2((1.0 + (0.13 * up))));
}
vec3 face(int i_3, vec2 q_5, float d_1, float lit, float tall_3) {
vec3 pic = vec3(0.0);
float k_5 = float(i_3);
if ((i_3 == 3)) {
vec2 _e14 = heart();
vec3 _e16 = crop((q_5 / vec2(0.392, 0.56)), 0.7, _e14, 1.0, tall_3);
pic = _e16;
} else {
float _e20 = _group_0_binding_0_fs.photo.w;
float _e25 = hash(vec2(k_5, floor((_e20 / 3.0))));
vec3 _e35 = tile(floor((_e25 * 16.0)), ((q_5 / vec2(0.56)) + vec2(0.5)), tall_3);
pic = _e35;
}
float _e43 = since();
float gleam = ((exp(-(pow(((((q_5.x + (q_5.y * 0.6)) + 0.55) - (_e43 * 1.9)) * 7.0), 2.0))) * lit) * 0.35);
float _e56 = px();
float _e59 = px();
float paper = lisse((-0.0085 - _e56), (-0.0085 + _e59), d_1);
vec3 _e63 = pic;
vec3 _e81 = tint((k_5 / 6.0));
return (mix(((_e63 * mix(0.7, 1.04, lit)) + vec3(gleam)), (vec3(0.92, 0.91, 0.88) * mix(0.62, 1.0, lit)), paper) + ((_e81 * exp((-(abs((d_1 + 0.0085))) * 420.0))) * (0.25 + (0.5 * lit))));
}
vec3 halo(vec2 q_6, float up_1) {
bool local_4 = false;
float _e4 = box(q_6, CARD, 0.014);
float d_5 = max((_e4 * (1.0 + (0.13 * up_1))), 0.0);
if (!((d_5 > 0.42))) {
local_4 = (up_1 < 0.01);
} else {
local_4 = true;
}
bool _e20 = local_4;
if (_e20) {
return vec3(0.0);
}
float a_6 = ((atan(q_6.x, -(q_6.y)) / TAU) + 0.5);
float _e31 = loopband(a_6);
float _e38 = _group_0_binding_0_fs.time;
float _e51 = _group_0_binding_0_fs.time;
float near = (0.5 + ((0.5 * sin((((a_6 * TAU) * 3.0) + (_e38 * 0.7)))) * sin((((a_6 * TAU) * 2.0) - (_e51 * 0.45)))));
float force_2 = _group_0_binding_0_fs.look.y;
float _e66 = _group_0_binding_0_fs.level1_.x;
float _e75 = _group_0_binding_0_fs.beat;
float reach = (0.016 + (((((0.03 * _e66) + ((0.052 * _e31) * _e31)) + (0.03 * _e75)) * force_2) * (0.7 + (0.6 * near))));
float _e93 = _group_0_binding_0_fs.level1_.x;
float _e100 = _group_0_binding_0_fs.beat;
float _e115 = _group_0_binding_0_fs.level1_.x;
float glow = ((exp((-(d_5) / reach)) * ((0.55 + (0.55 * _e93)) + ((0.45 * _e100) * force_2))) + ((0.2 * exp((-(d_5) * 9.0))) * (0.35 + _e115)));
float _e123 = _group_0_binding_0_fs.shape.w;
float r_2 = (_e123 * 0.55);
float _e142 = _group_0_binding_0_fs.shape.w;
float wave = (((exp(-(pow(((d_5 - r_2) * mix(70.0, 26.0, min((r_2 * 4.0), 1.0))), 2.0))) * exp((-(_e142) * 4.6))) * 0.55) * force_2);
float _e155 = _group_0_binding_0_fs.time;
vec3 _e164 = tint((0.5 + (0.5 * sin(((a_6 * TAU) + (_e155 * 0.4))))));
vec3 c_5 = mix(_e164, vec3(1.0), (0.55 * exp((-(d_5) * 90.0))));
return ((c_5 * (glow + wave)) * up_1);
}
vec3 effect(View v_1) {
int top = -1;
int below = -1;
vec2 q_7 = vec2(0.0);
vec2 q2_ = vec2(0.0);
float d_2 = 9.0;
float d2_ = 9.0;
float shade = 1.0;
float dim = 1.0;
int j = 8;
int i_4 = 0;
bool local_5 = false;
bool local_6 = false;
bool local_7 = false;
bool local_8 = false;
bool local_9 = false;
bool local_10 = false;
vec3 c_4 = vec3(0.0);
vec3 light = vec3(0.0);
bool local_11 = false;
float _e1 = since();
float n_3 = _group_0_binding_0_fs.eye.w;
int _e6 = who(n_3);
int _e9 = who((n_3 + 6.0));
bool first = (n_3 < 0.5);
float e = (first ? 1.0 : (1.0 - pow((1.0 - clamp((_e1 / 0.62), 0.0, 1.0)), 4.0)));
float _e27 = slip(0.0, 0.3, _e1);
float was = (first ? 0.0 : (1.0 - _e27));
float a_7 = mix(((float(_e9) - 3.0) * OPEN), ((float(_e6) - 3.0) * OPEN), e);
float _e45 = slip(0.0, 0.42, _e1);
float far_1 = (first ? 0.0 : (0.2 * sin((3.14159 * _e45))));
float _e53 = ratio();
float zoom_3 = (min(1.25, (_e53 * 0.8)) * (1.1 - far_1));
mat2x2 _e62 = rot(a_7);
vec2 eye = (PIVOT + (_e62 * vec2(0.0, -1.025)));
float _e73 = _group_0_binding_0_fs.eye.x;
float _e76 = hash(vec2(_e73, 7.0));
mat2x2 _e83 = rot(((a_7 * 0.62) + ((0.03 * (_e76 - 0.5)) * e)));
vec2 _e85 = centre(v_1.uv);
vec2 p_6 = ((_e83 * (_e85 / vec2(zoom_3))) + eye);
vec2 turn0_1 = (p_6 - PIVOT);
vec2 _e99 = q_7;
q2_ = _e99;
float _e109 = px();
float fine = (_e109 / zoom_3);
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e241 = j;
j = (_e241 - 1);
}
loop_init_3 = false;
int _e113 = j;
if ((_e113 >= 0)) {
} else {
break;
}
{
int _e116 = j;
i_4 = _e116;
int _e118 = j;
if ((_e118 == 7)) {
i_4 = _e9;
}
int _e121 = j;
if ((_e121 == 8)) {
i_4 = _e6;
}
int _e124 = i_4;
int _e128 = i_4;
float up_2 = ((_e128 == _e6) ? e : ((_e124 == _e9) ? was : 0.0));
int _e131 = j;
if ((_e131 < 7)) {
int _e136 = i_4;
if (!((_e136 == _e6))) {
int _e141 = i_4;
if ((_e141 == _e9)) {
local_7 = (was > 0.35);
} else {
local_7 = false;
}
bool _e148 = local_7;
local_6 = _e148;
} else {
local_6 = true;
}
bool _e150 = local_6;
local_5 = _e150;
} else {
local_5 = false;
}
bool _e152 = local_5;
if (!(_e152)) {
int _e156 = j;
if ((_e156 == 7)) {
local_9 = (was <= 0.35);
} else {
local_9 = false;
}
bool _e164 = local_9;
local_8 = _e164;
} else {
local_8 = true;
}
bool _e166 = local_8;
if (_e166) {
continue;
}
int _e167 = i_4;
int _e173 = i_4;
int _e180 = i_4;
float x_3 = (((float(_e167) - 3.0) * OPEN) + ((_e180 != _e6) ? ((sign(float((_e173 - _e6))) * 0.055) * e) : 0.0));
float grow = (1.0 + (0.13 * up_2));
vec2 _e189 = held_card(turn0_1, x_3, up_2);
float _e192 = box(_e189, CARD, 0.014);
float gap = (_e192 * grow);
bool hit = (gap < (0.75 * fine));
if (hit) {
int _e199 = top;
local_10 = (_e199 >= 0);
} else {
local_10 = false;
}
bool _e203 = local_10;
if (_e203) {
int _e204 = i_4;
below = _e204;
q2_ = _e189;
d2_ = gap;
break;
}
if (hit) {
int _e205 = i_4;
top = _e205;
q_7 = _e189;
d_2 = gap;
float _e206 = dim;
shade = _e206;
dim = 1.0;
float _e209 = px();
if (((gap * zoom_3) < (-0.5 * _e209))) {
break;
}
}
float _e213 = dim;
float _e227 = box((_e189 - vec2(0.0, (0.012 + (0.02 * up_2)))), CARD, 0.014);
dim = (_e213 * (1.0 - ((0.42 + (0.2 * up_2)) * exp((-(max(_e227, 0.0)) * mix(26.0, 14.0, up_2))))));
}
}
float tall_4 = (0.56 * zoom_3);
float _e248 = d_2;
float _e250 = covered((_e248 * zoom_3));
int _e251 = below;
if ((_e251 >= 0)) {
int _e254 = below;
vec2 _e255 = q2_;
float _e256 = d2_;
int _e257 = below;
vec3 _e261 = face(_e254, _e255, _e256, ((_e257 == _e6) ? e : 0.0), tall_4);
float _e262 = dim;
c_4 = (_e261 * _e262);
} else {
if ((_e250 < 1.0)) {
vec3 _e272 = far((v_1.uv + vec2((a_7 * 0.1), 0.0)));
vec3 _e276 = tint(0.4);
float _e289 = dim;
c_4 = (((_e272 * 0.36) + ((_e276 * exp((-(abs((length(turn0_1) - 1.0))) * 6.0))) * 0.12)) * _e289);
}
}
int _e291 = top;
if ((_e291 >= 0)) {
vec3 _e294 = c_4;
int _e295 = top;
vec2 _e296 = q_7;
float _e297 = d_2;
int _e298 = top;
int _e302 = top;
vec3 _e305 = face(_e295, _e296, _e297, ((_e302 == _e6) ? e : ((_e298 == _e9) ? was : 0.0)), tall_4);
float _e306 = shade;
c_4 = mix(_e294, (_e305 * _e306), _e250);
}
vec2 _e314 = held_card(turn0_1, ((float(_e6) - 3.0) * OPEN), e);
vec3 _e315 = halo(_e314, e);
int _e318 = top;
light = (_e315 * ((_e318 == _e6) ? (1.0 - _e250) : 1.0));
if ((was > 0.01)) {
vec3 _e326 = light;
vec2 _e339 = held_card(turn0_1, (((float(_e9) - 3.0) * OPEN) - ((sign(float((_e6 - _e9))) * 0.055) * e)), was);
vec3 _e340 = halo(_e339, was);
int _e345 = top;
if (!((_e345 == _e6))) {
int _e350 = top;
local_11 = (_e350 == _e9);
} else {
local_11 = true;
}
bool _e353 = local_11;
light = (_e326 + ((_e340 * 0.6) * (_e353 ? (1.0 - _e250) : 1.0)));
}
vec3 _e358 = c_4;
vec3 _e365 = light;
return (vec3(1.0) - ((vec3(1.0) - min(_e358, vec3(1.0))) * exp(-(_e365))));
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
float t_5 = _group_0_binding_0_fs.look.w;
float e_1 = ((t_5 * t_5) * (3.0 - (2.0 * t_5)));
float k_6 = sin((t_5 * 3.14159));
vec2 uv_12 = in_.uv;
float _e18 = _group_0_binding_0_fs.drift.w;
int kind_1 = ((t_5 < 1.0) ? int((_e18 + 0.5)) : -1);
q = uv_12;
if ((kind_1 == 1)) {
q = (((uv_12 - vec2(0.5)) * (1.0 + (0.5 * (1.0 - e_1)))) + vec2(0.5));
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
vec3 _e62 = earlier(((kind_1 == 2) ? _e50 : uv_12), ((kind_1 == 1) ? (1.12 + (e_1 * 0.9)) : 1.12));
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
c = (((_e81 < e_1) ? _e68 : _e62) + ((_e86.xyz * k_6) * 0.12));
break;
}
case 3: {
float _e92 = ratio();
float _e101 = _group_0_binding_0_fs.photo.w;
float _e104 = fbm((((uv_12 * vec2(_e92, 1.0)) * 5.0) + vec2(_e101)));
float n_4 = (_e104 * 1.15);
float d_6 = (((e_1 * 1.2) - 0.1) - n_4);
vec3 _e112 = c;
vec4 _e119 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e112, lisse(-0.01, 0.01, d_6)) + ((_e119.xyz * exp((-(abs(d_6)) * 45.0))) * 1.2));
break;
}
case 5: {
float x_4 = ((floor((uv_12.x * 56.0)) + 0.5) / 56.0);
float _e144 = band((abs(((x_4 * 2.0) - 1.0)) * 0.9));
float _e163 = hash(vec2((x_4 * 90.0), 2.0));
float d_7 = ((((uv_12.y - 1.06) + (e_1 * 1.16)) + (k_6 * ((0.5 * _e144) - 0.12))) + ((0.03 * k_6) * _e163));
vec3 _e166 = c;
float _e170 = _group_0_binding_0_fs.size.y;
vec3 _e176 = tint(x_4);
c = (mix(_e62, _e166, clamp((d_7 * _e170), 0.0, 1.0)) + (((_e176 * exp((-(abs(d_7)) * 70.0))) * k_6) * 0.9));
break;
}
case 4: {
float d_8 = ((((e_1 * 1.2) - 0.1) - (uv_12.x * 0.8)) - (uv_12.y * 0.2));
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
c = mix(_e62, _e221, e_1);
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
c = (_e223 + (_e224 * (_e242 ? e_1 : 1.0)));
vec3 _e247 = c;
float _e249 = vignette(uv_12, 0.35);
vec4 _e251 = dither((_e247 * _e249), uv_12);
_fs2p_location0 = _e251;
return;
}
