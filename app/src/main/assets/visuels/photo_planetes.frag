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
uint i_5 = uint(f_3);
uint j = min((i_5 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_5 / 4u)][(i_5 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f_3));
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
float covered(float d) {
float _e4 = _group_0_binding_0_fs.size.y;
return clamp((0.5 - (d * _e4)), 0.0, 1.0);
}
vec2 hash2_(vec2 p_3) {
uint h_1 = 0u;
uvec2 q_7 = uvec2(ivec2(floor(((p_3 + vec2(0.5)) * 16.0))));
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
vec2 p_7 = (((uv_2 - vec2(0.5)) / vec2(zoom)) + shift);
float _e10 = ratio();
if (!((aspect > _e10))) {
local_2 = (aspect < (_e10 * 0.62));
} else {
local_2 = true;
}
bool _e19 = local_2;
if (_e19) {
return Place((vec2(((p_7.x * _e10) / aspect), p_7.y) + vec2(0.5)), (1.0 / zoom));
}
return Place((vec2(p_7.x, ((p_7.y * aspect) / _e10)) + vec2(0.5)), ((aspect / _e10) / zoom));
}
float lod(vec2 size, float k_1) {
float _e7 = _group_0_binding_0_fs.size.y;
return max(log2(((size.y * k_1) / _e7)), 0.0);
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
float s_1 = 0.0;
float _e4 = _group_0_binding_0_fs.drift.z;
int kind = int((_e4 + 0.5));
if ((kind == 0)) {
return vec3(0.0);
}
float _e12 = ratio();
vec2 p_8 = (uv_3 * vec2(_e12, 1.0));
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
s_1 = 0.0;
if ((kind == 1)) {
float _e51 = _group_0_binding_0_fs.time;
float _e62 = _group_0_binding_0_fs.time;
move = ((vec2((0.012 * sin(((_e51 * 0.2) + k_2))), 0.012) * _e62) * z);
s_1 = 0.0016;
}
if ((kind == 2)) {
float _e70 = _group_0_binding_0_fs.time;
float _e84 = _group_0_binding_0_fs.time;
move = (vec2((0.02 * sin(((_e70 * 0.3) + (k_2 * 2.0)))), (-0.1 * z)) * _e84);
s_1 = 0.003;
n = (6.0 + (4.0 * k_2));
}
if ((kind == 4)) {
float _e95 = _group_0_binding_0_fs.time;
float _e107 = _group_0_binding_0_fs.time;
move = (vec2((0.03 * sin(((_e95 * 0.5) + k_2))), (0.12 * z)) * _e107);
s_1 = 0.002;
}
if ((kind == 5)) {
float _e117 = _group_0_binding_0_fs.time;
move = ((vec2(0.01, 0.006) * _e117) * z);
s_1 = 0.0022;
}
if ((kind == 3)) {
float _e143 = _group_0_binding_0_fs.time;
vec2 q_9 = (((p_8 + vec2((uv_3.y * 0.1), 0.0)) * vec2((38.0 + (14.0 * k_2)), (1.3 + (0.2 * k_2)))) + vec2((k_2 * 7.0), (-(_e143) * (1.9 + (0.5 * k_2)))));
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
vec2 q_10 = (((p_8 + _e197) * _e199) + vec2((k_2 * 17.3)));
vec2 id = floor(q_10);
float _e206 = hash(id);
if ((_e206 < ((kind == 2) ? 0.6 : 0.35))) {
continue;
}
float _e216 = hash((id + vec2(4.0)));
vec2 o = ((vec2(_e206, _e216) - vec2(0.5)) * 0.6);
float _e229 = n;
float d_2 = (length(((fract(q_10) - vec2(0.5)) - o)) / _e229);
float _e231 = s_1;
float r = (((_e231 * (0.5 + _e216)) * z) * push);
if ((d_2 > (r * 9.0))) {
continue;
}
float v_6 = (lisse((r * 1.3), (r * 0.3), d_2) + (0.35 * exp(((-(d_2) / r) * 0.55))));
if ((kind == 4)) {
vec3 _e255 = c_3;
vec4 _e262 = _group_0_binding_0_fs.accent;
float _e267 = band(_e216);
c_3 = (_e255 + (((mix(vec3(1.0, 0.45, 0.12), _e262.xyz, 0.25) * v_6) * (0.5 + (1.2 * _e267))) * (0.3 + uv_3.y)));
} else {
if ((kind == 5)) {
vec3 _e280 = c_3;
vec4 _e283 = _group_0_binding_0_fs.accent;
float _e288 = _group_0_binding_0_fs.time;
float _e305 = band(_e216);
c_3 = (_e280 + (((_e283.xyz * v_6) * pow((0.5 + (0.5 * sin(((_e288 * (1.0 + (2.0 * _e216))) + (_e206 * 40.0))))), 3.0)) * (0.6 + (1.6 * _e305))));
} else {
vec3 _e312 = c_3;
float _e327 = band(_e216);
c_3 = (_e312 + (((vec3(1.0) * v_6) * ((kind == 2) ? 0.6 : 0.34)) * (0.5 + (((kind == 2) ? 0.8 : 1.3) * _e327))));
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
float a_8 = _group_0_binding_0_fs.photo.x;
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2((((q_2 - vec2(0.5)) * min(vec2((1.0 / a_8), a_8), vec2(1.0))) + vec2(0.5))), (l_1 + 1.0));
return _e45.xyz;
}
vec4 _e49 = textureLod(_group_1_binding_5_fs, vec3(q_2, k_3), l_1);
return _e49.xyz;
}
vec2 heart() {
vec4 _e5 = _group_0_binding_0_fs.subject;
float _e10 = _group_0_binding_0_fs.photo.x;
float _e17 = _group_0_binding_0_fs.subject.z;
return ((_e17 > 0.5) ? (_e5.xy / vec2(_e10, 1.0)) : vec2(0.5, 0.44));
}
vec3 cut(highp sampler2D t_1, float a_3, vec2 q_3, float shape, vec2 mid, float span, float tall_1) {
vec2 cut_1 = (vec2(min((shape / a_3), 1.0), min((a_3 / shape), 1.0)) * span);
vec2 at_1 = (clamp(mid, (cut_1 * 0.5), (vec2(1.0) - (cut_1 * 0.5))) + (q_3 * cut_1));
float _e32 = lod(vec2(uvec2(textureSize(t_1, 0).xy)), (cut_1.y / max(tall_1, 0.001)));
vec4 _e33 = textureLod(t_1, vec2(at_1), _e32);
return _e33.xyz;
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
vec3 rz(vec3 v_1, float a_4) {
float c_7 = cos(a_4);
float s_3 = sin(a_4);
return vec3(((c_7 * v_1.x) - (s_3 * v_1.y)), ((s_3 * v_1.x) + (c_7 * v_1.y)), v_1.z);
}
vec3 rx(vec3 v_2, float a_5) {
float c_8 = cos(a_5);
float s_4 = sin(a_5);
return vec3(v_2.x, ((c_8 * v_2.y) - (s_4 * v_2.z)), ((s_4 * v_2.y) + (c_8 * v_2.z)));
}
vec2 onto(vec3 n_1, float a_6, float spin) {
float lon = 0.0;
lon = (atan(n_1.x, n_1.z) + spin);
float _e8 = lon;
float _e10 = lon;
lon = (_e8 - (TAU * floor(((_e10 / TAU) + 0.5))));
float _e18 = lon;
float x_2 = (_e18 / 2.9);
float y_1 = (asin(clamp(n_1.y, -1.0, 1.0)) / 2.75);
return vec2(x_2, -(y_1));
}
float hash3_(vec3 p_4) {
uint h_2 = 0u;
uvec3 q_11 = uvec3(ivec3(p_4));
h_2 = (((q_11.x * 1597334677u) ^ (q_11.y * 3812015801u)) ^ (q_11.z * 2798796415u));
uint _e15 = h_2;
uint _e16 = h_2;
h_2 = ((_e15 ^ (_e16 >> 16u)) * 2246822519u);
uint _e22 = h_2;
uint _e23 = h_2;
h_2 = ((_e22 ^ (_e23 >> 13u)) * 3266489917u);
uint _e29 = h_2;
uint _e30 = h_2;
return (float((_e29 ^ (_e30 >> 16u))) / 4294967300.0);
}
float noise3_(vec3 p_5) {
vec3 i_7 = floor(p_5);
vec3 f_6 = (p_5 - i_7);
vec3 s_5 = ((f_6 * f_6) * (vec3(3.0) - (2.0 * f_6)));
vec2 e = vec2(0.0, 1.0);
float _e13 = hash3_(i_7);
float _e16 = hash3_((i_7 + e.xyx));
float _e19 = hash3_((i_7 + e.xxy));
float _e22 = hash3_((i_7 + e.xyy));
float _e26 = hash3_((i_7 + e.yxx));
float _e29 = hash3_((i_7 + e.yyx));
float _e32 = hash3_((i_7 + e.yxy));
float _e35 = hash3_((i_7 + e.yyy));
vec4 a_9 = mix(vec4(_e13, _e16, _e19, _e22), vec4(_e26, _e29, _e32, _e35), s_5.x);
vec2 b_2 = mix(a_9.xz, a_9.yw, s_5.y);
return mix(b_2.x, b_2.y, s_5.z);
}
vec3 face(vec3 n_2, vec3 sun, vec3 c_4, vec3 glow, float v_3) {
float d_3 = dot(n_2, sun);
float edge = (1.0 - max(n_2.z, 0.0));
return (((c_4 * mix(0.3, 1.1, lisse(-0.35, 0.75, d_3))) * (1.0 - ((0.35 * edge) * edge))) + (((glow * pow(edge, 3.0)) * (0.35 + (0.9 * v_3))) * lisse(-0.7, 0.4, d_3)));
}
float cloud3_(vec3 q_4, int n_3) {
vec3 p_6 = vec3(0.0);
float v_4 = 0.0;
float a_7 = 0.5;
int i_2 = 0;
p_6 = q_4;
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e30 = i_2;
i_2 = (_e30 + 1);
}
loop_init_2 = false;
int _e9 = i_2;
if ((_e9 < n_3)) {
} else {
break;
}
{
float _e11 = v_4;
float _e12 = a_7;
vec3 _e13 = p_6;
float _e14 = noise3_(_e13);
v_4 = (_e11 + (_e12 * _e14));
vec3 _e17 = p_6;
p_6 = ((_e17.yzx * 2.03) + vec3(7.1, 3.7, 5.3));
float _e26 = a_7;
a_7 = (_e26 * 0.5);
}
}
float _e32 = v_4;
return _e32;
}
vec3 stars(vec3 d_1) {
vec3 c_5 = vec3(0.0);
int i_3 = 0;
vec2 q_5 = vec2(0.0);
float side = 0.0;
bool local_3 = false;
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e161 = i_3;
i_3 = (_e161 + 1);
}
loop_init_3 = false;
int _e6 = i_3;
if ((_e6 < 2)) {
} else {
break;
}
{
int _e9 = i_3;
float n_5 = (46.0 + (50.0 * float(_e9)));
vec3 a_10 = abs(d_1);
q_5 = vec2(0.0);
side = 0.0;
if ((a_10.x > a_10.y)) {
local_3 = (a_10.x > a_10.z);
} else {
local_3 = false;
}
bool _e29 = local_3;
if (_e29) {
q_5 = (d_1.yz / vec2(d_1.x));
side = (1.0 * sign(d_1.x));
} else {
if ((a_10.y > a_10.z)) {
q_5 = (d_1.xz / vec2(d_1.y));
side = (3.0 * sign(d_1.y));
} else {
q_5 = (d_1.xy / vec2(d_1.z));
side = (5.0 * sign(d_1.z));
}
}
vec2 _e57 = q_5;
vec2 g = (_e57 * n_5);
vec2 id_1 = floor(g);
float _e60 = side;
vec2 _e65 = hash2_((id_1 + vec2((_e60 * 100.0))));
int _e67 = i_3;
if ((_e65.x < (0.9 - (0.1 * float(_e67))))) {
continue;
}
float _e74 = side;
vec2 _e82 = hash2_(((id_1 + vec2((_e74 * 57.0))) + vec2(9.0)));
float l_2 = (length(((fract(g) - vec2(0.5)) - ((_e82 - vec2(0.5)) * 0.6))) / n_5);
float _e95 = px();
float size_1 = (_e95 * (0.7 + (1.1 * pow(_e65.y, 4.0))));
vec3 _e104 = c_5;
float _e134 = band(_e82.y);
float _e142 = _group_0_binding_0_fs.time;
c_5 = (_e104 + (((mix(vec3(0.7, 0.82, 1.0), vec3(1.0, 0.84, 0.66), _e82.x) * (lisse((size_1 * 1.5), (size_1 * 0.3), l_2) + ((0.1 * exp(((-(l_2) / size_1) * 0.7))) * step(0.9, _e65.y)))) * (0.35 + (0.9 * _e134))) * (0.75 + (0.25 * sin(((_e142 * (1.0 + (3.0 * _e82.y))) + (_e65.y * 60.0)))))));
}
}
float w = dot(d_1, vec3(0.3498426, 0.71967626, -0.5997302));
float milky = exp(((-(w) * w) * 16.0));
if ((milky > 0.02)) {
float _e181 = cloud3_(((d_1 * 4.2) + vec3(3.0)), 4);
vec3 _e182 = c_5;
c_5 = (_e182 + (((mix(vec3(0.1, 0.12, 0.22), vec3(0.26, 0.19, 0.2), _e181) * milky) * lisse(0.3, 0.75, _e181)) * 0.55));
}
vec3 _e200 = c_5;
return _e200;
}
vec3 effect(View v_5) {
bool local_4 = false;
bool local_5 = false;
vec3 c_6 = vec3(0.0);
bool local_6 = false;
vec3 pic = vec3(0.0);
vec3 b_1 = vec3(0.0);
bool local_7 = false;
bool local_8 = false;
bool local_9 = false;
bool local_10 = false;
int i_4 = 0;
bool local_11 = false;
bool local_12 = false;
bool local_13 = false;
bool local_14 = false;
float _e10 = ratio();
vec2 p_9 = (vec2((v_5.uv0_.x - 0.5), (0.5 - v_5.uv0_.y)) * vec2(_e10, 1.0));
float _e14 = px();
float t_4 = _group_0_binding_0_fs.time;
float _e23 = _group_0_binding_0_fs.look.w;
float _e26 = slip(0.0, 1.8, (_e23 * 1.8));
float _e30 = _group_0_binding_0_fs.look.w;
if ((_e30 < 1.0)) {
float _e38 = _group_0_binding_0_fs.drift.w;
local_4 = (_e38 > 5.5);
} else {
local_4 = false;
}
bool _e42 = local_4;
float e_1 = (_e42 ? _e26 : 1.0);
vec3 sun_1 = vec3(-0.6129308, 0.41521114, 0.67224663);
float _e51 = _group_0_binding_0_fs.bass;
float _e57 = _group_0_binding_0_fs.look.y;
float _e63 = _group_0_binding_0_fs.beat;
float _e69 = _group_0_binding_0_fs.look.y;
float _e79 = _group_0_binding_0_fs.look.z;
float _e80 = slip(0.0, 1.2, _e79);
float _e84 = _group_0_binding_0_fs.eye.w;
if ((_e84 < 0.5)) {
float _e92 = _group_0_binding_0_fs.look.z;
local_5 = (_e92 < 1.2);
} else {
local_5 = false;
}
bool _e96 = local_5;
float size_2 = ((0.345 * ((1.0 + ((0.02 * _e51) * _e57)) + ((0.016 * _e63) * _e69))) * (_e96 ? _e80 : 1.0));
vec4 _e102 = _group_0_binding_0_fs.accent;
vec4 _e106 = _group_0_binding_0_fs.second;
vec3 glow_1 = mix(_e102.xyz, _e106.xyz, 0.35);
float l_3 = length(p_9);
float sway = ((0.3 * sin((t_4 * 0.17))) + (0.05 * sin((t_4 * 0.41))));
float main_ = (l_3 - size_2);
vec3 up = vec3(0.30090407, 0.8826519, 0.36108488);
bool on = (main_ < _e14);
if (on) {
vec2 q_12 = (p_9 / vec2(size_2));
vec3 n_6 = vec3(q_12, sqrt(max((1.0 - dot(q_12, q_12)), 0.0)));
vec3 _e142 = rx(n_6, -0.06);
vec3 _e143 = rz(_e142, 0.1);
vec2 _e150 = onto(_e143, 0.0, (sway + (3.14159 * (1.0 - e_1))));
vec2 _e155 = onto(_e143, 0.0, (sway - (3.14159 * e_1)));
if (!((abs(_e150.x) < abs(_e155.x)))) {
local_6 = (e_1 >= 1.0);
} else {
local_6 = true;
}
bool first = local_6;
vec2 z_1 = (first ? _e150 : _e155);
vec2 q2_ = vec2((abs(z_1.x) - 0.5), z_1.y);
vec2 inside_1 = clamp(z_1, vec2(-0.5), vec2(0.5));
if (first) {
float _e185 = _group_0_binding_0_fs.photo.x;
vec2 _e187 = heart();
vec3 _e191 = cut(_group_1_binding_0_fs, _e185, inside_1, 1.06, _e187, 1.0, (size_2 * 2.7));
pic = _e191;
} else {
float _e196 = _group_0_binding_0_fs.photo.y;
vec3 _e204 = cut(_group_1_binding_1_fs, _e196, inside_1, 1.06, vec2(0.5, 0.46), 1.0, (size_2 * 2.7));
pic = _e204;
}
float out_ = lisse(0.0, 0.05, q2_.x);
if ((out_ > 0.0)) {
vec3 _e211 = pic;
vec4 _e220 = textureLod(_group_1_binding_0_fs, vec2((vec2(0.5) + (inside_1 * 0.5))), 7.0);
float _e224 = noise3_((_e143 * 6.0));
pic = mix(_e211, (_e220.xyz * (0.6 + (0.6 * _e224))), out_);
}
vec3 _e231 = pic;
float _e233 = band(0.12);
vec3 _e234 = face(n_6, sun_1, _e231, glow_1, _e233);
c_6 = _e234;
vec2 s_6 = ((z_1 * vec2(3.0, 6.0)) + vec2((t_4 * 0.02), 0.0));
float _e250 = cloud3_(vec3((s_6 * 1.2), (t_4 * 0.02)), 4);
float cl = lisse(0.62, 0.86, _e250);
vec3 _e254 = c_6;
c_6 = mix(_e254, (vec3(1.0) * lisse(-0.3, 0.7, dot(n_6, sun_1))), (cl * 0.22));
}
if ((main_ > -(_e14))) {
mat2x2 _e269 = rot((0.01 * t_4));
vec3 rd = normalize(vec3((_e269 * p_9), 1.2));
vec3 _e274 = stars(rd);
b_1 = _e274;
vec4 _e284 = textureLod(_group_1_binding_0_fs, vec2((vec2(0.5) + (p_9 * 0.1))), 7.0);
vec3 far = _e284.xyz;
float _e295 = cloud3_(((rd * 2.6) + vec3(0.0, 0.0, (t_4 * 0.01))), 4);
vec3 _e296 = b_1;
b_1 = (_e296 + ((far * lisse(0.35, 0.8, _e295)) * 0.42));
vec3 _e304 = b_1;
vec3 _e307 = film((_e304 * 1.2));
b_1 = _e307;
vec3 _e308 = b_1;
float _e318 = _group_0_binding_0_fs.bass;
b_1 = (_e308 + (((glow_1 * exp((-(max(main_, 0.0)) * 13.0))) * (0.1 + (0.32 * _e318))) * lisse(-0.8, 0.6, dot(normalize((p_9 + vec2(0.0001))), sun_1.xy))));
vec3 _e335 = b_1;
vec3 _e336 = c_6;
float _e337 = covered(main_);
c_6 = mix(_e335, _e336, _e337);
}
float side_1 = dot(up, vec3(0.0, 0.0, 1.0));
float z_2 = (-(dot(p_9, up.xy)) / side_1);
vec3 q_13 = vec3(p_9, z_2);
float r_1 = (length(q_13) / size_2);
if ((r_1 > 1.24)) {
local_7 = (r_1 < 2.05);
} else {
local_7 = false;
}
bool _e358 = local_7;
if (_e358) {
if ((l_3 < size_2)) {
local_9 = (z_2 < 0.0);
} else {
local_9 = false;
}
bool _e367 = local_9;
local_8 = !(_e367);
} else {
local_8 = false;
}
bool _e370 = local_8;
if (_e370) {
vec3 x_3 = normalize(cross(up, vec3(0.0, 0.0, 1.0)));
vec3 y_2 = cross(up, x_3);
float a_11 = ((atan(dot(q_13, y_2), dot(q_13, x_3)) / TAU) + (t_4 * 0.01));
float id_2 = ((floor((a_11 * 180.0)) + 0.5) / 180.0);
float _e394 = loopband((id_2 * 2.0));
float _e400 = _group_0_binding_0_fs.look.y;
float tall_2 = (0.05 + ((0.62 * _e394) * _e400));
float bar = ((lisse(0.46, 0.36, abs((fract((a_11 * 180.0)) - 0.5))) * lisse(1.3, 1.31, r_1)) * lisse((1.3 + tall_2), (1.29 + tall_2), r_1));
float _e438 = _group_0_binding_0_fs.beat;
float thin = (lisse(0.01, 0.0, abs((r_1 - 1.275))) + ((0.5 * lisse(0.008, 0.0, abs((r_1 - 1.98)))) * (0.3 + _e438)));
vec3 k_4 = (q_13 / vec3(size_2));
float s_7 = dot(k_4, sun_1);
if ((s_7 < 0.0)) {
local_10 = (length((k_4 - (sun_1 * s_7))) < 1.0);
} else {
local_10 = false;
}
bool _e456 = local_10;
float dark = (_e456 ? 0.25 : 1.0);
vec3 _e470 = tint((1.0 - abs(((fract((id_2 * 2.0)) * 2.0) - 1.0))));
vec3 _e471 = c_6;
c_6 = mix(_e471, ((_e470 * dark) * (0.8 + (0.6 * _e394))), clamp(((bar * 0.92) + (thin * 0.7)), 0.0, 1.0));
vec3 _e487 = c_6;
c_6 = (_e487 + ((((_e470 * exp((-(abs((r_1 - 1.3))) * 16.0))) * 0.08) * dark) * (0.3 + _e394)));
}
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e663 = i_4;
i_4 = (_e663 + 1);
}
loop_init_4 = false;
int _e505 = i_4;
if ((_e505 < 9)) {
} else {
break;
}
{
int _e508 = i_4;
float n_7 = float(_e508);
float a_12 = ((t_4 * (0.115 - (0.0045 * n_7))) + (n_7 * 2.4));
float _e518 = ratio();
float far_1 = ((_e518 * 0.3) + (0.022 * n_7));
vec3 at3_ = vec3((cos(a_12) * far_1), 0.0, (sin(a_12) * far_1));
vec3 _e537 = rx(at3_, (0.3 + (0.09 * sin((n_7 * 3.0)))));
vec3 _e545 = rz(_e537, (-0.12 + (0.16 * sin((n_7 * 2.0)))));
float s_8 = (1.0 / (1.0 - (_e545.z * 0.55)));
vec2 at_2 = (_e545.xy * s_8);
float _e565 = band((n_7 / 10.0));
float _e571 = _group_0_binding_0_fs.look.y;
float r2_ = (((0.052 + (0.012 * sin((n_7 * 5.0)))) * s_8) * (1.0 + ((0.22 * _e565) * _e571)));
vec2 d_4 = (p_9 - at_2);
float k_5 = length(d_4);
if (!((k_5 > (r2_ + _e14)))) {
if ((_e545.z < 0.0)) {
local_12 = (l_3 < size_2);
} else {
local_12 = false;
}
bool _e590 = local_12;
local_11 = _e590;
} else {
local_11 = true;
}
bool _e592 = local_11;
if (_e592) {
continue;
}
vec2 m = (d_4 / vec2(r2_));
vec3 nn = vec3(m, sqrt(max((1.0 - dot(m, m)), 0.0)));
vec2 z2_ = ((vec2((asin(clamp(nn.x, -1.0, 1.0)) / 2.9), (-(asin(clamp(nn.y, -1.0, 1.0))) / 2.9)) * 1.02) + vec2(0.5));
if ((_e545.z < 0.0)) {
local_13 = (at_2.x > 0.0);
} else {
local_13 = false;
}
bool _e632 = local_13;
if (_e632) {
local_14 = (abs(at_2.y) < (size_2 * 0.8));
} else {
local_14 = false;
}
bool _e641 = local_14;
float shadow = (_e641 ? 0.45 : 1.0);
vec3 _e645 = c_6;
vec3 _e650 = tile((n_7 + 2.0), z2_, (r2_ * 2.9));
vec3 _e653 = tint((n_7 / 9.0));
float _e656 = band((n_7 / 10.0));
vec3 _e657 = face(nn, sun_1, _e650, _e653, _e656);
float _e660 = covered((k_5 - r2_));
c_6 = mix(_e645, (_e657 * shadow), _e660);
}
}
vec3 _e665 = c_6;
return _e665;
}
vec3 scene(vec2 uv_6) {
View _e1 = view(uv_6, uv_6);
vec3 _e2 = effect(_e1);
return _e2;
}
vec3 earlier(vec2 uv_7, float zoom_1) {
float _e5 = _group_0_binding_0_fs.ground.w;
if ((_e5 > 0.5)) {
vec2 q_14 = ((((uv_7 - vec2(0.5)) * 1.12) / vec2(zoom_1)) + vec2(0.5));
vec4 _e21 = textureLod(_group_1_binding_1_fs, vec2(q_14), 0.0);
float _e24 = vignette(q_14, 0.35);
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
float t_5 = _group_0_binding_0_fs.look.w;
float e_2 = ((t_5 * t_5) * (3.0 - (2.0 * t_5)));
float k_6 = sin((t_5 * 3.14159));
vec2 uv_8 = in_.uv;
float _e18 = _group_0_binding_0_fs.drift.w;
int kind_1 = ((t_5 < 1.0) ? int((_e18 + 0.5)) : -1);
q = uv_8;
if ((kind_1 == 1)) {
q = (((uv_8 - vec2(0.5)) * (1.0 + (0.5 * (1.0 - e_2)))) + vec2(0.5));
}
if ((kind_1 == 2)) {
vec2 _e44 = glitch(uv_8, k_6);
q = _e44;
}
vec2 _e45 = q;
vec3 _e46 = scene(_e45);
c = _e46;
if ((kind_1 >= 0)) {
vec2 _e50 = q;
vec3 _e62 = earlier(((kind_1 == 2) ? _e50 : uv_8), ((kind_1 == 1) ? (1.12 + (e_2 * 0.9)) : 1.12));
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
c = (((_e81 < e_2) ? _e68 : _e62) + ((_e86.xyz * k_6) * 0.12));
break;
}
case 3: {
float _e92 = ratio();
float _e101 = _group_0_binding_0_fs.photo.w;
float _e104 = fbm((((uv_8 * vec2(_e92, 1.0)) * 5.0) + vec2(_e101)));
float n_8 = (_e104 * 1.15);
float d_5 = (((e_2 * 1.2) - 0.1) - n_8);
vec3 _e112 = c;
vec4 _e119 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e112, lisse(-0.01, 0.01, d_5)) + ((_e119.xyz * exp((-(abs(d_5)) * 45.0))) * 1.2));
break;
}
case 5: {
float x_4 = ((floor((uv_8.x * 56.0)) + 0.5) / 56.0);
float _e144 = band((abs(((x_4 * 2.0) - 1.0)) * 0.9));
float _e163 = hash(vec2((x_4 * 90.0), 2.0));
float d_6 = ((((uv_8.y - 1.06) + (e_2 * 1.16)) + (k_6 * ((0.5 * _e144) - 0.12))) + ((0.03 * k_6) * _e163));
vec3 _e166 = c;
float _e170 = _group_0_binding_0_fs.size.y;
vec3 _e176 = tint(x_4);
c = (mix(_e62, _e166, clamp((d_6 * _e170), 0.0, 1.0)) + (((_e176 * exp((-(abs(d_6)) * 70.0))) * k_6) * 0.9));
break;
}
case 4: {
float d_7 = ((((e_2 * 1.2) - 0.1) - (uv_8.x * 0.8)) - (uv_8.y * 0.2));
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
vec3 _e224 = sparkle(uv_8);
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
float _e249 = vignette(uv_8, 0.35);
vec4 _e251 = dither((_e247 * _e249), uv_8);
_fs2p_location0 = _e251;
return;
}
