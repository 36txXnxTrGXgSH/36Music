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
struct Wet {
vec2 off;
float cover;
float shine;
float trail;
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
uint i_5 = uint(f_3);
uint j = min((i_5 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_5 / 4u)][(i_5 % 4u)];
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
vec2 i_6 = floor(p_1);
vec2 f_4 = fract(p_1);
vec2 s_3 = ((f_4 * f_4) * (vec2(3.0) - (2.0 * f_4)));
float _e10 = hash(i_6);
float _e15 = hash((i_6 + vec2(1.0, 0.0)));
float _e22 = hash((i_6 + vec2(0.0, 1.0)));
float _e27 = hash((i_6 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_3.x), mix(_e22, _e27, s_3.x), s_3.y);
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
uint h_1 = 0u;
uvec2 q_3 = uvec2(ivec2(floor(((p_3 + vec2(0.5)) * 16.0))));
h_1 = ((q_3.x * 1597334677u) ^ (q_3.y * 3812015801u));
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
float t_5 = clamp(((x_1 - a_1) / (b - a_1)), 0.0, 1.0);
return ((t_5 * t_5) * (3.0 - (2.0 * t_5)));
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
vec3 soft(highp sampler2D t_1, float a_2, vec2 uv_3, float level) {
vec3 c_3 = vec3(0.0);
int i_1 = 0;
float _e4 = ratio();
vec2 s_4 = (((a_2 > _e4) ? vec2((_e4 / a_2), 1.0) : vec2(1.0, (a_2 / _e4))) * 0.9);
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
vec2 o_1 = (((vec2(cos(k_2), sin(k_2)) * exp2(level)) * 0.9) / vec2(uvec2(textureSize(t_1, 0).xy)));
vec3 _e37 = c_3;
vec4 _e47 = textureLod(t_1, vec2(((((uv_3 - vec2(0.5)) * s_4) + vec2(0.5)) + o_1)), level);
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
vec4 contour(Place at) {
vec4 f = vec4(0.0);
vec2 q_4 = clamp(at.q, vec2(0.0), vec2(1.0));
vec4 _e10 = textureLod(_group_1_binding_2_fs, vec2(q_4), 0.0);
f = _e10;
float _e13 = f.x;
float _e19 = _group_0_binding_0_fs.photo.x;
f.x = (_e13 + length(((at.q - q_4) * vec2(_e19, 1.0))));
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
vec3 sparkle(vec2 uv_4) {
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
vec2 p_9 = (uv_4 * vec2(_e12, 1.0));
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
vec2 q_5 = (((p_9 + vec2((uv_4.y * 0.1), 0.0)) * vec2((38.0 + (14.0 * k_3)), (1.3 + (0.2 * k_3)))) + vec2((k_3 * 7.0), (-(_e143) * (1.9 + (0.5 * k_3)))));
float _e153 = hash(floor(q_5));
vec2 f_5 = (fract(q_5) - vec2(0.5));
vec3 _e158 = c_4;
float _e184 = band(((_e153 - 0.72) / 0.28));
float _e191 = _group_0_binding_0_fs.beat;
c_4 = (_e158 + (((((vec3(0.75, 0.85, 1.0) * step(0.72, _e153)) * lisse(0.1, 0.0, abs(f_5.x))) * lisse(0.32, 0.0, abs(f_5.y))) * 0.16) * ((0.45 + (1.3 * _e184)) + (0.35 * _e191))));
continue;
}
vec2 _e197 = move;
float _e199 = n;
vec2 q_6 = (((p_9 + _e197) * _e199) + vec2((k_3 * 17.3)));
vec2 id = floor(q_6);
float _e206 = hash(id);
if ((_e206 < ((kind == 2) ? 0.6 : 0.35))) {
continue;
}
float _e216 = hash((id + vec2(4.0)));
vec2 o_2 = ((vec2(_e206, _e216) - vec2(0.5)) * 0.6);
float _e229 = n;
float d = (length(((fract(q_6) - vec2(0.5)) - o_2)) / _e229);
float _e231 = s;
float r_1 = (((_e231 * (0.5 + _e216)) * z) * push);
if ((d > (r_1 * 9.0))) {
continue;
}
float v_2 = (lisse((r_1 * 1.3), (r_1 * 0.3), d) + (0.35 * exp(((-(d) / r_1) * 0.55))));
if ((kind == 4)) {
vec3 _e255 = c_4;
vec4 _e262 = _group_0_binding_0_fs.accent;
float _e267 = band(_e216);
c_4 = (_e255 + (((mix(vec3(1.0, 0.45, 0.12), _e262.xyz, 0.25) * v_2) * (0.5 + (1.2 * _e267))) * (0.3 + uv_4.y)));
} else {
if ((kind == 5)) {
vec3 _e280 = c_4;
vec4 _e283 = _group_0_binding_0_fs.accent;
float _e288 = _group_0_binding_0_fs.time;
float _e305 = band(_e216);
c_4 = (_e280 + (((_e283.xyz * v_2) * pow((0.5 + (0.5 * sin(((_e288 * (1.0 + (2.0 * _e216))) + (_e206 * 40.0))))), 3.0)) * (0.6 + (1.6 * _e305))));
} else {
vec3 _e312 = c_4;
float _e327 = band(_e216);
c_4 = (_e312 + (((vec3(1.0) * v_2) * ((kind == 2) ? 0.6 : 0.34)) * (0.5 + (((kind == 2) ? 0.8 : 1.3) * _e327))));
}
}
}
}
vec3 _e336 = c_4;
return _e336;
}
vec2 glitch(vec2 uv_5, float force) {
float _e4 = _group_0_binding_0_fs.time;
float t_6 = floor((_e4 * 14.0));
float _e11 = hash(vec2(t_6, 1.0));
float y = floor((uv_5.y * (8.0 + (30.0 * _e11))));
float _e19 = hash(vec2(y, t_6));
float _e29 = hash(vec2(y, (t_6 + 5.0)));
return (uv_5 + vec2(((((_e19 - 0.5) * step((1.0 - (0.5 * force)), _e29)) * 0.22) * force), 0.0));
}
float mean() {
vec4 _e5 = textureLod(_group_1_binding_0_fs, vec2(vec2(0.5)), 16.0);
float _e7 = luma(_e5.xyz);
return _e7;
}
vec3 held(highp sampler2D t_2, float aspect_1, vec2 uv_6, float level_1) {
vec3 c_5 = vec3(0.0);
int i_2 = 0;
float _e6 = _group_0_binding_0_fs.bass;
float _e11 = _group_0_binding_0_fs.beat;
float _e18 = _group_0_binding_0_fs.look.y;
Place _e24 = place(uv_6, aspect_1, (1.06 + (((0.012 * _e6) + (0.01 * _e11)) * _e18)), vec2(0.0));
vec2 size_1 = vec2(uvec2(textureSize(t_2, 0).xy));
float _e28 = lod(size_1, _e24.k);
if ((level_1 < 0.15)) {
vec4 _e33 = textureLod(t_2, vec2(_e24.q), _e28);
return _e33.xyz;
}
vec2 reach = (vec2((exp2(level_1) * 0.95)) / size_1);
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e76 = i_2;
i_2 = (_e76 + 1);
}
loop_init_3 = false;
int _e45 = i_2;
if ((_e45 < 8)) {
} else {
break;
}
{
int _e48 = i_2;
float a_3 = ((float(_e48) * 0.785) + 0.4);
vec3 _e54 = c_5;
int _e61 = i_2;
vec4 _e72 = textureLod(t_2, vec2((_e24.q + ((vec2(cos(a_3), sin(a_3)) * reach) * (((_e61 % 2) == 0) ? 1.0 : 0.55)))), max(_e28, level_1));
c_5 = (_e54 + _e72.xyz);
}
}
vec3 _e78 = c_5;
return (_e78 / vec3(8.0));
}
vec3 whole(highp sampler2D t_3, float aspect_2, vec2 uv_7, float level_2) {
vec3 _e4 = held(t_3, aspect_2, uv_7, level_2);
float _e5 = ratio();
if ((aspect_2 > (_e5 * 0.62))) {
return _e4;
}
float half_ = (((0.5 * aspect_2) / _e5) * 1.06);
float d_1 = ((abs((uv_7.x - 0.5)) - half_) * _e5);
float soft_1 = (0.0015 + (0.03 * min(level_2, 1.0)));
if ((d_1 < -(soft_1))) {
return _e4;
}
vec3 _e29 = soft(t_3, aspect_2, uv_7, 5.0);
return mix(_e4, (_e29 * 0.45), lisse(-(soft_1), soft_1, d_1));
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
void lens(vec2 e, float r, inout Wet w) {
vec2 d_2 = (e / vec2(r));
float far = length(d_2);
if ((far > 1.45)) {
return;
}
vec2 n_5 = (d_2 / vec2(max(far, 0.0001)));
float odd = ((fract((r * 7919.0)) * 2.0) - 1.0);
float l_1 = (far * (((1.0 + ((0.085 * odd) * ((n_5.x * n_5.x) - (n_5.y * n_5.y)))) + ((0.07 * n_5.x) * n_5.y)) + (((0.045 * odd) * n_5.y) * (3.0 - ((4.0 * n_5.y) * n_5.y)))));
if ((l_1 > 1.0)) {
float _e54 = w.cover;
if ((_e54 <= 0.0)) {
float _e59 = w.shine;
w.shine = min(_e59, ((-0.34 * lisse(1.42, 1.0, l_1)) * lisse(-0.25, 0.9, n_5.y)));
}
return;
}
float _e71 = px();
float k_4 = lisse(1.0, (1.0 - ((2.5 * _e71) / r)), l_1);
float dome = sqrt(max((1.0 - (l_1 * l_1)), 0.0));
vec2 slope = (d_2 / vec2((dome + 0.42)));
w.off = ((-(slope) * (0.045 + (2.2 * r))) - (e * 0.8));
float _e101 = w.cover;
w.cover = max(_e101, k_4);
float edge = (1.0 - dome);
float lamp = (lisse(0.34, 0.12, length(((d_2 - vec2(-0.34, -0.44)) * vec2(1.0, 1.25)))) + (0.45 * lisse(0.15, 0.06, length((d_2 - vec2(-0.02, -0.62))))));
float pooled = ((lisse(0.35, 0.86, l_1) * lisse(1.0, 0.9, l_1)) * lisse(0.15, 0.95, n_5.y));
float rim = (pow(edge, 2.2) * (0.95 - (0.55 * n_5.y)));
w.shine = (k_4 * (((1.15 * lamp) + (0.6 * pooled)) - (0.62 * rim)));
return;
}
void beads(vec2 p_4, float n_1, float some, float s_1, inout Wet w_1) {
vec2 q_7 = (p_4 * n_1);
vec2 id_1 = floor(q_7);
vec2 _e9 = hash2_((id_1 + vec2(s_1)));
if ((_e9.x > some)) {
return;
}
vec2 _e17 = hash2_(((id_1 + vec2(s_1)) + vec2(37.0)));
float _e28 = _group_0_binding_0_fs.time;
float r_2 = (((0.1 + ((0.26 * _e17.y) * _e17.y)) / n_1) * (0.88 + (0.12 * sin(((_e28 * 0.4) + (_e9.y * 40.0))))));
vec2 m = (((id_1 + vec2(0.5)) + ((_e17 - vec2(0.5)) * 0.44)) / vec2(n_1));
lens(((p_4 - m) * vec2(1.0, (0.9 + (0.2 * _e9.y)))), r_2, w_1);
return;
}
void runs(vec2 p_5, float n_2, float s_2, float some_1, inout Wet w_2) {
float x_2 = (p_5.x * n_2);
float id_2 = floor(x_2);
vec2 _e9 = hash2_(vec2(id_2, s_2));
vec2 _e13 = hash2_(vec2(id_2, (s_2 + 11.0)));
float pace = (0.045 + (0.075 * _e9.y));
float _e21 = _group_0_binding_0_fs.time;
float t_7 = ((_e21 * pace) + (_e9.x * 9.0));
float turn_1 = floor(t_7);
float _e32 = hash(vec2((id_2 + 0.5), (turn_1 + s_2)));
if ((_e32 > some_1)) {
return;
}
float k_5 = fract(t_7);
float y_1 = (-0.1 + (1.32 * (k_5 + ((0.055 * sin(((k_5 * 31.0) + (_e13.x * 6.0)))) * (1.0 - k_5)))));
float r_3 = ((0.13 + (0.09 * _e13.y)) / n_2);
float sway = ((((_e13.x - 0.5) * 0.42) + (0.1 * sin(((p_5.y * 13.0) + (_e13.y * 20.0))))) + (0.05 * sin(((p_5.y * 37.0) + (_e13.x * 9.0)))));
float mid = (((id_2 + 0.5) + sway) / n_2);
vec2 e_1 = vec2((p_5.x - mid), (p_5.y - y_1));
if ((e_1.y < 0.0)) {
float old = (-(e_1.y) / 0.62);
float wide = (r_3 * mix(0.85, 0.35, clamp(old, 0.0, 1.0)));
float line = (lisse(wide, (wide * 0.45), abs(e_1.x)) * clamp((1.0 - old), 0.0, 1.0));
float _e121 = w_2.trail;
w_2.trail = max(_e121, line);
float _e124 = w_2.cover;
if ((_e124 <= 0.0)) {
w_2.off = (vec2((-(e_1.x) * 3.0), 0.0) * line);
}
float c_7 = floor((p_5.y * 46.0));
vec2 _e143 = hash2_(vec2(c_7, (id_2 + (turn_1 * 7.0))));
if ((_e143.x < (0.55 * (1.0 - old)))) {
lens(vec2((e_1.x - (((_e143.y - 0.5) * r_3) * 0.6)), ((fract((p_5.y * 46.0)) - 0.5) / 46.0)), (r_3 * (0.22 + (0.25 * _e143.y))), w_2);
}
}
lens((e_1 * vec2(1.0, ((e_1.y > 0.0) ? 1.0 : 0.62))), r_3, w_2);
return;
}
void thrown(vec2 p_6, float t_4, float n_3, inout Wet w_3) {
int i_3 = 0;
bool local_4 = false;
bool local_5 = false;
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e164 = i_3;
i_3 = (_e164 + 1);
}
loop_init_4 = false;
int _e6 = i_3;
if ((_e6 < 9)) {
} else {
break;
}
{
int _e9 = i_3;
float j_1 = float(_e9);
vec2 _e14 = hash2_(vec2(n_3, (j_1 + 2.0)));
vec2 _e18 = hash2_(vec2(n_3, (j_1 + 40.0)));
float age_1 = (t_4 - (0.05 * j_1));
if ((age_1 < 0.0)) {
continue;
}
float r_4 = (((0.011 + ((0.02 * _e18.x) * _e18.x)) * (1.0 + ((0.55 * exp((-(age_1) * 7.0))) * cos((age_1 * 26.0))))) * lisse(7.5, 5.5, age_1));
if ((r_4 < 0.001)) {
continue;
}
float go = max(((age_1 - 1.1) - (2.0 * _e18.y)), 0.0);
float fall = (((0.1 * go) * go) * (0.4 + _e14.x));
float _e66 = ratio();
vec2 at_1 = vec2(((_e14.x * _e66) + (0.006 * sin(((fall * 34.0) + j_1)))), ((0.04 + (0.8 * _e14.y)) + fall));
vec2 e_2 = (p_6 - at_1);
if ((abs(e_2.x) > 0.05)) {
continue;
}
if ((fall > 0.004)) {
local_4 = (e_2.y < 0.0);
} else {
local_4 = false;
}
bool _e95 = local_4;
if (_e95) {
local_5 = (e_2.y > -(fall));
} else {
local_5 = false;
}
bool _e102 = local_5;
if (_e102) {
float _e109 = ratio();
float line_1 = (lisse((r_4 * 0.62), (r_4 * 0.25), abs(((p_6.x - (_e14.x * _e109)) - (0.006 * sin(((((p_6.y - 0.04) - (0.8 * _e14.y)) * 34.0) + j_1)))))) * lisse(-0.55, 0.0, e_2.y));
float _e135 = w_3.trail;
w_3.trail = max(_e135, line_1);
float _e138 = w_3.cover;
if ((_e138 <= 0.0)) {
w_3.off = (vec2((-(e_2.x) * 3.0), 0.0) * line_1);
}
}
lens((e_2 * vec2(1.0, ((e_2.y > 0.0) ? 1.0 : (1.0 - (0.35 * min(go, 1.0)))))), r_4, w_3);
}
}
return;
}
float falls(vec2 p_7) {
float o = 0.0;
int i_4 = 0;
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e98 = i_4;
i_4 = (_e98 + 1);
}
loop_init_5 = false;
int _e5 = i_4;
if ((_e5 < 3)) {
} else {
break;
}
{
int _e8 = i_4;
float k_6 = float(_e8);
float n_6 = (26.0 + (22.0 * k_6));
vec2 lean = (p_7 + vec2((0.055 * p_7.y), 0.0));
float col_1 = floor((lean.x * n_6));
vec2 _e26 = hash2_(vec2(col_1, (k_6 + 5.0)));
float _e35 = _group_0_binding_0_fs.time;
float y_2 = (((lean.y * (1.25 + (0.55 * k_6))) - ((_e35 * (2.9 - (0.55 * k_6))) * (0.85 + (0.3 * _e26.x)))) + (_e26.y * 9.0));
float _e57 = hash(vec2(col_1, (floor(y_2) + (k_6 * 31.0))));
float _e60 = _group_0_binding_0_fs.energy;
if ((_e57 > (0.34 + (0.2 * _e60)))) {
continue;
}
float x_3 = abs(((fract((lean.x * n_6)) - 0.5) - ((_e26.x - 0.5) * 0.6)));
float long_ = fract(y_2);
float _e79 = o;
o = (_e79 + (((lisse(0.1, 0.0, x_3) * lisse(0.0, 0.1, long_)) * lisse(0.42, 0.2, long_)) * (0.3 - (0.07 * k_6))));
}
}
float _e100 = o;
return _e100;
}
vec3 effect(View v_1) {
Wet w_4 = Wet(vec2(0.0), 0.0, 0.0, 0.0);
vec3 c_6 = vec3(0.0);
float _e1 = ratio();
vec2 r2_ = vec2(_e1, 1.0);
vec2 p_10 = (v_1.uv0_ * r2_);
float f_6 = min(v_1.force, 1.3);
float _e9 = since();
float n_7 = _group_0_binding_0_fs.eye.x;
beads(p_10, 46.0, 0.34, 3.0, w_4);
float _e25 = w_4.cover;
if ((_e25 <= 0.0)) {
beads((p_10 + vec2(0.37)), 21.0, 0.34, 1.0, w_4);
}
runs(p_10, 6.0, 4.0, 0.7, w_4);
runs((p_10 + vec2(0.083, 0.3)), 11.0, 9.0, 0.5, w_4);
float _e47 = _group_0_binding_0_fs.eye.w;
if ((_e47 > 0.5)) {
thrown(p_10, (_e9 + 2.6), (n_7 - 1.0), w_4);
thrown(p_10, _e9, n_7, w_4);
}
float _e54 = relay();
float _e67 = noise(vec2((p_10.x * 4.0), 3.0));
float front = ((v_1.uv0_.y - ((_e54 * 1.5) - 0.25)) + (0.07 * (_e67 - 0.5)));
float pour = ((_e54 < 1.0) ? exp(((-(front) * front) * 26.0)) : 0.0);
float _e91 = _group_0_binding_0_fs.time;
vec2 s_5 = vec2((p_10.x * 3.2), ((p_10.y * 1.5) - (_e91 * 0.42)));
float _e96 = noise(s_5);
float _e100 = noise((s_5 + vec2(0.03, 0.0)));
float _e105 = noise((s_5 + vec2(0.0, 0.03)));
vec2 bend = (vec2((_e100 - _e96), (_e105 - _e96)) / vec2(0.03));
float _e112 = _group_0_binding_0_fs.bass;
vec2 film = (bend * ((0.0022 + ((0.0016 * _e112) * f_6)) + (0.05 * pour)));
float _e123 = w_4.trail;
float _e125 = w_4.cover;
float wet = clamp((_e123 * (1.0 - _e125)), 0.0, 1.0);
vec2 _e134 = w_4.off;
float _e136 = w_4.cover;
float _e140 = w_4.cover;
vec2 uv_11 = (v_1.uv + (((_e134 * max(_e136, wet)) + (film * (1.0 - _e140))) / r2_));
float _e152 = noise(((p_10 * 9.0) + vec2(3.0)));
float _e157 = noise((p_10 * 23.0));
float halo = lisse(0.36, 0.72, ((_e152 * 0.55) + (_e157 * 0.45)));
float _e173 = w_4.cover;
float _e178 = w_4.cover;
float level_3 = (((((0.9 * halo) + (1.6 * wet)) + (3.5 * pour)) * (1.0 - _e173)) + (1.2 * _e178));
float swap = ((_e54 < 1.0) ? lisse(0.075, -0.075, front) : 1.0);
if ((swap > 0.0)) {
float _e196 = _group_0_binding_0_fs.photo.x;
vec3 _e197 = whole(_group_1_binding_0_fs, _e196, uv_11, level_3);
c_6 = _e197;
}
if ((swap < 1.0)) {
float _e204 = _group_0_binding_0_fs.photo.y;
vec3 _e205 = whole(_group_1_binding_1_fs, _e204, uv_11, level_3);
vec3 _e206 = c_6;
c_6 = mix(_e205, _e206, swap);
}
float _e212 = mean();
vec3 _e220 = tint(v_1.uv.x);
vec3 air = mix((vec3(0.62, 0.7, 0.8) * (0.25 + (0.9 * _e212))), _e220, 0.15);
vec3 _e223 = c_6;
float _e226 = falls(p_10);
float _e230 = _group_0_binding_0_fs.energy;
float _e237 = w_4.cover;
c_6 = ((_e223 * 0.93) + (((air * _e226) * (0.65 + (0.35 * _e230))) * (1.0 - (0.8 * _e237))));
vec3 _e244 = c_6;
c_6 = (_e244 + (air * ((wet * 0.1) + ((pour * 0.1) * (0.5 + (1.5 * max((bend.x + bend.y), 0.0)))))));
vec3 _e262 = c_6;
float _e264 = w_4.shine;
vec3 _e271 = tint(v_1.uv.x);
float _e278 = _group_0_binding_0_fs.level1_.z;
return (_e262 + ((_e264 * mix(vec3(0.92, 0.96, 1.0), _e271, 0.18)) * (0.46 + ((0.3 * _e278) * f_6))));
}
vec3 scene(vec2 uv_9) {
View _e1 = view(uv_9, uv_9);
vec3 _e2 = effect(_e1);
return _e2;
}
vec3 earlier(vec2 uv_10, float zoom_1) {
float _e5 = _group_0_binding_0_fs.ground.w;
if ((_e5 > 0.5)) {
vec2 q_8 = ((((uv_10 - vec2(0.5)) * 1.12) / vec2(zoom_1)) + vec2(0.5));
vec4 _e21 = textureLod(_group_1_binding_1_fs, vec2(q_8), 0.0);
float _e24 = vignette(q_8, 0.35);
return (_e21.xyz / vec3(_e24));
}
float _e30 = _group_0_binding_0_fs.photo.y;
Place _e33 = place(uv_10, _e30, zoom_1, vec2(0.0));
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
float e_3 = ((t_8 * t_8) * (3.0 - (2.0 * t_8)));
float k_7 = sin((t_8 * 3.14159));
vec2 uv_12 = in_.uv;
float _e18 = _group_0_binding_0_fs.drift.w;
int kind_1 = ((t_8 < 1.0) ? int((_e18 + 0.5)) : -1);
q = uv_12;
if ((kind_1 == 1)) {
q = (((uv_12 - vec2(0.5)) * (1.0 + (0.5 * (1.0 - e_3)))) + vec2(0.5));
}
if ((kind_1 == 2)) {
vec2 _e44 = glitch(uv_12, k_7);
q = _e44;
}
vec2 _e45 = q;
vec3 _e46 = scene(_e45);
c = _e46;
if ((kind_1 >= 0)) {
vec2 _e50 = q;
vec3 _e62 = earlier(((kind_1 == 2) ? _e50 : uv_12), ((kind_1 == 1) ? (1.12 + (e_3 * 0.9)) : 1.12));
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
float _e104 = fbm((((uv_12 * vec2(_e92, 1.0)) * 5.0) + vec2(_e101)));
float n_8 = (_e104 * 1.15);
float d_3 = (((e_3 * 1.2) - 0.1) - n_8);
vec3 _e112 = c;
vec4 _e119 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e112, lisse(-0.01, 0.01, d_3)) + ((_e119.xyz * exp((-(abs(d_3)) * 45.0))) * 1.2));
break;
}
case 5: {
float x_4 = ((floor((uv_12.x * 56.0)) + 0.5) / 56.0);
float _e144 = band((abs(((x_4 * 2.0) - 1.0)) * 0.9));
float _e163 = hash(vec2((x_4 * 90.0), 2.0));
float d_4 = ((((uv_12.y - 1.06) + (e_3 * 1.16)) + (k_7 * ((0.5 * _e144) - 0.12))) + ((0.03 * k_7) * _e163));
vec3 _e166 = c;
float _e170 = _group_0_binding_0_fs.size.y;
vec3 _e176 = tint(x_4);
c = (mix(_e62, _e166, clamp((d_4 * _e170), 0.0, 1.0)) + (((_e176 * exp((-(abs(d_4)) * 70.0))) * k_7) * 0.9));
break;
}
case 4: {
float d_5 = ((((e_3 * 1.2) - 0.1) - (uv_12.x * 0.8)) - (uv_12.y * 0.2));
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
c = mix(_e62, _e221, e_3);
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
c = (_e223 + (_e224 * (_e242 ? e_3 : 1.0)));
vec3 _e247 = c;
float _e249 = vignette(uv_12, 0.35);
vec4 _e251 = dither((_e247 * _e249), uv_12);
_fs2p_location0 = _e251;
return;
}
