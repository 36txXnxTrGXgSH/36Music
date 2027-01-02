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
struct Coat {
vec3 c;
float a;
float h;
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
uint i_4 = uint(f_3);
uint j = min((i_4 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_4 / 4u)][(i_4 % 4u)];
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
vec2 i_5 = floor(p_1);
vec2 f_4 = fract(p_1);
vec2 s_2 = ((f_4 * f_4) * (vec2(3.0) - (2.0 * f_4)));
float _e10 = hash(i_5);
float _e15 = hash((i_5 + vec2(1.0, 0.0)));
float _e22 = hash((i_5 + vec2(0.0, 1.0)));
float _e27 = hash((i_5 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_2.x), mix(_e22, _e27, s_2.x), s_2.y);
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
float slip(float a_1, float b, float x_1) {
float t_4 = clamp(((x_1 - a_1) / (b - a_1)), 0.0, 1.0);
return ((t_4 * t_4) * (3.0 - (2.0 * t_4)));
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
float frame(Place at) {
vec2 d = (abs((at.q - vec2(0.5))) - vec2(0.5));
float _e13 = _group_0_binding_0_fs.photo.x;
return max((d.x * _e13), d.y);
}
vec3 soft(highp sampler2D t_1, float a_2, vec2 uv_3, float level) {
vec3 c_2 = vec3(0.0);
int i_1 = 0;
float _e4 = ratio();
vec2 s_3 = (((a_2 > _e4) ? vec2((_e4 / a_2), 1.0) : vec2(1.0, (a_2 / _e4))) * 0.9);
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
vec4 _e47 = textureLod(t_1, vec2(((((uv_3 - vec2(0.5)) * s_3) + vec2(0.5)) + o)), level);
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
vec4 contour(Place at_1) {
vec4 f = vec4(0.0);
vec2 q_4 = clamp(at_1.q, vec2(0.0), vec2(1.0));
vec4 _e10 = textureLod(_group_1_binding_2_fs, vec2(q_4), 0.0);
f = _e10;
float _e13 = f.x;
float _e19 = _group_0_binding_0_fs.photo.x;
f.x = (_e13 + length(((at_1.q - q_4) * vec2(_e19, 1.0))));
float _e27 = f.x;
f.x = (_e27 / at_1.k);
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
float edges(Place at_2, float wide) {
float _e6 = lod(vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)), at_2.k);
float l_1 = (_e6 + wide);
vec2 e = (vec2(exp2(l_1)) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
vec3 w = vec3(0.3, 0.59, 0.11);
vec4 _e25 = textureLod(_group_1_binding_0_fs, vec2((at_2.q + vec2(e.x, 0.0))), l_1);
vec4 _e34 = textureLod(_group_1_binding_0_fs, vec2((at_2.q - vec2(e.x, 0.0))), l_1);
float a_3 = dot((_e25.xyz - _e34.xyz), w);
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2((at_2.q + vec2(0.0, e.y))), l_1);
vec4 _e54 = textureLod(_group_1_binding_0_fs, vec2((at_2.q - vec2(0.0, e.y))), l_1);
float b_1 = dot((_e45.xyz - _e54.xyz), w);
float _e60 = frame(at_2);
return (length(vec2(a_3, b_1)) * step(_e60, -0.004));
}
vec3 sparkle(vec2 uv_4) {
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
vec2 p_8 = (uv_4 * vec2(_e12, 1.0));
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
vec2 q_5 = (((p_8 + vec2((uv_4.y * 0.1), 0.0)) * vec2((38.0 + (14.0 * k_3)), (1.3 + (0.2 * k_3)))) + vec2((k_3 * 7.0), (-(_e143) * (1.9 + (0.5 * k_3)))));
float _e153 = hash(floor(q_5));
vec2 f_5 = (fract(q_5) - vec2(0.5));
vec3 _e158 = c_3;
float _e184 = band(((_e153 - 0.72) / 0.28));
float _e191 = _group_0_binding_0_fs.beat;
c_3 = (_e158 + (((((vec3(0.75, 0.85, 1.0) * step(0.72, _e153)) * lisse(0.1, 0.0, abs(f_5.x))) * lisse(0.32, 0.0, abs(f_5.y))) * 0.16) * ((0.45 + (1.3 * _e184)) + (0.35 * _e191))));
continue;
}
vec2 _e197 = move;
float _e199 = n;
vec2 q_6 = (((p_8 + _e197) * _e199) + vec2((k_3 * 17.3)));
vec2 id = floor(q_6);
float _e206 = hash(id);
if ((_e206 < ((kind == 2) ? 0.6 : 0.35))) {
continue;
}
float _e216 = hash((id + vec2(4.0)));
vec2 o_1 = ((vec2(_e206, _e216) - vec2(0.5)) * 0.6);
float _e229 = n;
float d_1 = (length(((fract(q_6) - vec2(0.5)) - o_1)) / _e229);
float _e231 = s;
float r = (((_e231 * (0.5 + _e216)) * z) * push);
if ((d_1 > (r * 9.0))) {
continue;
}
float v_2 = (lisse((r * 1.3), (r * 0.3), d_1) + (0.35 * exp(((-(d_1) / r) * 0.55))));
if ((kind == 4)) {
vec3 _e255 = c_3;
vec4 _e262 = _group_0_binding_0_fs.accent;
float _e267 = band(_e216);
c_3 = (_e255 + (((mix(vec3(1.0, 0.45, 0.12), _e262.xyz, 0.25) * v_2) * (0.5 + (1.2 * _e267))) * (0.3 + uv_4.y)));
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
vec2 glitch(vec2 uv_5, float force) {
float _e4 = _group_0_binding_0_fs.time;
float t_5 = floor((_e4 * 14.0));
float _e11 = hash(vec2(t_5, 1.0));
float y = floor((uv_5.y * (8.0 + (30.0 * _e11))));
float _e19 = hash(vec2(y, t_5));
float _e29 = hash(vec2(y, (t_5 + 5.0)));
return (uv_5 + vec2(((((_e19 - 0.5) * step((1.0 - (0.5 * force)), _e29)) * 0.22) * force), 0.0));
}
vec2 heart() {
vec4 _e5 = _group_0_binding_0_fs.subject;
float _e10 = _group_0_binding_0_fs.photo.x;
float _e17 = _group_0_binding_0_fs.subject.z;
return ((_e17 > 0.5) ? (_e5.xy / vec2(_e10, 1.0)) : vec2(0.5, 0.44));
}
vec3 held(highp sampler2D t_2, float aspect_1, vec2 uv_6, float level_1) {
vec3 c_4 = vec3(0.0);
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
float a_4 = ((float(_e48) * 0.785) + 0.4);
vec3 _e54 = c_4;
int _e61 = i_2;
vec4 _e72 = textureLod(t_2, vec2((_e24.q + ((vec2(cos(a_4), sin(a_4)) * reach) * (((_e61 % 2) == 0) ? 1.0 : 0.55)))), max(_e28, level_1));
c_4 = (_e54 + _e72.xyz);
}
}
vec3 _e78 = c_4;
return (_e78 / vec3(8.0));
}
vec3 whole(highp sampler2D t_3, float aspect_2, vec2 uv_7, float level_2) {
vec3 _e4 = held(t_3, aspect_2, uv_7, level_2);
float _e5 = ratio();
if ((aspect_2 > (_e5 * 0.62))) {
return _e4;
}
float half_ = (((0.5 * aspect_2) / _e5) * 1.06);
float d_2 = ((abs((uv_7.x - 0.5)) - half_) * _e5);
float soft_1 = (0.0015 + (0.03 * min(level_2, 1.0)));
if ((d_2 < -(soft_1))) {
return _e4;
}
vec3 _e29 = soft(t_3, aspect_2, uv_7, 5.0);
return mix(_e4, (_e29 * 0.45), lisse(-(soft_1), soft_1, d_2));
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
float toile(vec2 p_4) {
vec2 q_7 = (p_4 * 230.0);
float w_1 = (sin((q_7.x * 3.1416)) * sin((q_7.y * 3.1416)));
float _e16 = noise((q_7 * 0.13));
float _e26 = noise((p_4 * 340.0));
return ((0.5 + ((0.3 * w_1) * (0.6 + (0.4 * _e16)))) + (0.35 * (_e26 - 0.5)));
}
vec3 ground(vec2 p_5) {
float _e5 = toile(p_5);
return (vec3(0.8, 0.775, 0.72) * (0.9 + (0.16 * _e5)));
}
vec3 tone(vec2 uv_9, float level_3) {
float _e5 = _group_0_binding_0_fs.photo.x;
Place _e9 = place(uv_9, _e5, 1.06, vec2(0.0));
vec2 q_8 = clamp(_e9.q, vec2(0.0), vec2(1.0));
vec4 _e18 = textureLod(_group_1_binding_0_fs, vec2(q_8), level_3);
vec3 c_6 = _e18.xyz;
return (c_6 * (any(notEqual(_e9.q, q_8)) ? 0.45 : 1.0));
}
Coat coat(vec2 p_6, float s_1, float from, float to, float go, float seed) {
float top = -1.0;
vec2 best = vec2(0.0);
float al = 0.0;
float ac = 0.0;
float cover = 0.0;
int i_3 = 0;
bool local_4 = false;
if ((go <= from)) {
return Coat(vec3(0.0), 0.0, 0.5);
}
float _e12 = ratio();
vec2 fit = vec2((1.0 / _e12), 1.0);
float size_2 = float(uvec2(textureSize(_group_1_binding_0_fs, 0).xy).y);
float l_2 = log2((s_1 * size_2));
float e_1 = (s_1 * 0.9);
vec3 g = vec3(0.3, 0.59, 0.11);
vec3 _e33 = tone(((p_6 + vec2(e_1, 0.0)) * fit), l_2);
vec3 _e38 = tone(((p_6 - vec2(e_1, 0.0)) * fit), l_2);
float dx = dot((_e33 - _e38), g);
vec3 _e45 = tone(((p_6 + vec2(0.0, e_1)) * fit), l_2);
vec3 _e50 = tone(((p_6 - vec2(0.0, e_1)) * fit), l_2);
float dy = dot((_e45 - _e50), g);
float _e57 = noise(((p_6 * 2.2) + vec2(seed)));
float calm = ((_e57 - 0.5) * 4.5);
vec2 way = normalize((((vec2(-(dy), dx) * sign((dx + 1e-5))) * ((s_1 > 0.1) ? 4.0 : 10.0)) + (vec2(cos(calm), sin(calm)) * 0.5)));
vec2 q_9 = (p_6 / vec2(s_1));
vec2 id_1 = floor(q_9);
vec2 _e95 = heart();
vec2 mid = (_e95 * vec2(_e12, 1.0));
float _e99 = px();
float fine = (_e99 / s_1);
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e218 = i_3;
i_3 = (_e218 + 1);
}
loop_init_4 = false;
int _e103 = i_3;
if ((_e103 < 9)) {
} else {
break;
}
{
int _e106 = i_3;
int _e112 = i_3;
vec2 k_4 = (id_1 + vec2((float((_e106 % 3)) - 1.0), (float((_e112 / 3)) - 1.0)));
vec2 _e122 = hash2_((k_4 + vec2(seed)));
vec2 m = ((k_4 + vec2(0.5)) + ((_e122 - vec2(0.5)) * 0.5));
float _e137 = hash(((k_4 + vec2(seed)) + vec2(9.0)));
float _e138 = top;
if ((_e137 < _e138)) {
continue;
}
float begin = mix(from, to, clamp(((0.55 * _e137) + ((0.45 * length(((m * s_1) - mid))) / _e12)), 0.0, 1.0));
float grown = ((go - begin) / 0.055);
if ((grown <= 0.0)) {
continue;
}
vec2 o_2 = (q_9 - m);
float a_5 = dot(o_2, way);
float c_7 = dot(o_2, vec2(-(way.y), way.x));
float thick = (0.52 + (0.12 * _e122.y));
if (!((abs(a_5) > 0.76))) {
local_4 = (abs(c_7) > thick);
} else {
local_4 = true;
}
bool _e179 = local_4;
if (_e179) {
continue;
}
float _e185 = noise(vec2((c_7 * 21.0), (_e137 * 90.0)));
if ((a_5 > (mix(-(0.76), 0.76, min(grown, 1.0)) - (0.3 * _e185)))) {
continue;
}
float end = ((0.76 - length(o_2)) - (0.26 * _e185));
float _e206 = noise(vec2((a_5 * 9.0), (_e137 * 50.0)));
float side = ((thick - abs(c_7)) - (0.05 * _e206));
float k_5 = clamp((min(end, side) / fine), 0.0, 1.0);
if ((k_5 < 0.5)) {
continue;
}
top = _e137;
best = m;
al = a_5;
ac = c_7;
cover = k_5;
}
}
float _e220 = top;
if ((_e220 < 0.0)) {
return Coat(vec3(0.0), 0.0, 0.5);
}
vec2 _e228 = best;
vec3 _e233 = tone(((_e228 * s_1) * fit), (l_2 - 1.2));
float _e234 = ac;
float _e237 = al;
float _e240 = top;
float _e245 = noise(vec2((_e234 * 26.0), ((_e237 * 1.6) + (_e240 * 60.0))));
float _e246 = top;
float _e251 = hash(vec2((_e246 * 97.0), 2.0));
float v_3 = (_e251 - 0.5);
float _e269 = cover;
float _e274 = ac;
return Coat((((_e233 * (1.0 + (0.16 * v_3))) + vec3((0.03 * v_3))) + vec3(((_e245 - 0.5) * 0.09))), _e269, ((0.35 + (0.65 * _e245)) + (0.3 * lisse(0.25, 0.45, abs(_e274)))));
}
vec3 effect(View v_1) {
vec3 c_5 = vec3(0.0);
bool local_5 = false;
float h_2 = 0.0;
float left = 1.0;
vec3 out_ = vec3(0.0);
float _e1 = ratio();
vec2 p_9 = (v_1.uv * vec2(_e1, 1.0));
float age_1 = _group_0_binding_0_fs.look.z;
float _e13 = _group_0_binding_0_fs.ahead.w;
float stay = (age_1 / max(_e13, 0.0001));
float go_1 = clamp(((age_1 - 0.7) / max(((0.7 * stay) - 0.7), 1.0)), 0.0, 1.0);
float _e29 = toile(p_9);
vec3 _e30 = ground(p_9);
c_5 = _e30;
vec3 g_1 = vec3(0.3, 0.59, 0.11);
float _e36 = relay();
if ((_e36 < 1.0)) {
float _e56 = noise(vec2((p_9.x * 2.0), (p_9.y * 60.0)));
float k_6 = ((((0.5 + (0.5 * sin((p_9.y * 21.0)))) * 0.22) + (0.22 * _e56)) + ((0.56 * p_9.x) / _e1));
float _e69 = _group_0_binding_0_fs.photo.y;
vec3 _e72 = whole(_group_1_binding_1_fs, _e69, v_1.uv, 0.0);
vec3 _e73 = c_5;
float _e74 = relay();
c_5 = mix(_e72, _e73, lisse(0.0, 0.05, ((_e74 * 1.1) - k_6)));
}
float _e86 = _group_0_binding_0_fs.photo.x;
Place _e90 = place(v_1.uv, _e86, 1.06, vec2(0.0));
vec2 _e91 = heart();
float near = (length((p_9 - (_e91 * vec2(_e1, 1.0)))) / _e1);
float drawn = lisse(0.0, 0.1, ((clamp(((age_1 - 0.35) / max((0.2 * stay), 0.6)), 0.0, 1.0) * 1.1) - near));
if ((drawn > 0.0)) {
local_5 = (go_1 < 0.62);
} else {
local_5 = false;
}
bool _e121 = local_5;
if (_e121) {
float _e123 = edges(_e90, 1.0);
float _e129 = noise((p_9 * 260.0));
float ink = (lisse(0.022, 0.13, _e123) * (0.6 + (0.4 * _e129)));
vec3 _e137 = tone(v_1.uv, 5.0);
float _e153 = noise(vec2(((p_9.x + p_9.y) * 210.0), ((p_9.x - p_9.y) * 9.0)));
float hatch = ((lisse(0.62, 0.3, dot(_e137, g_1)) * lisse(0.62, 0.86, _e153)) * 0.22);
vec3 _e160 = c_5;
c_5 = mix(_e160, vec3(0.17, 0.16, 0.19), (clamp((ink + hatch), 0.0, 0.85) * drawn));
}
h_2 = _e29;
float _e179 = slip(0.8, 1.0, go_1);
if ((go_1 > 0.6)) {
Coat _e186 = coat(p_9, 0.026, 0.6, 0.93, go_1, 41.0);
float _e191 = _group_0_binding_0_fs.photo.x;
vec3 _e194 = whole(_group_1_binding_0_fs, _e191, v_1.uv, 0.0);
float a_6 = max(_e186.a, _e179);
vec3 _e197 = out_;
out_ = (_e197 + (mix(_e186.c, _e194, max(0.75, _e179)) * a_6));
float _e204 = left;
left = (_e204 - a_6);
float _e206 = h_2;
h_2 = mix(_e206, _e186.h, (a_6 * (1.0 - (0.75 * _e179))));
}
float _e214 = left;
if ((_e214 > 0.002)) {
Coat _e221 = coat(p_9, 0.052, 0.36, 0.72, go_1, 23.0);
vec3 _e222 = out_;
float _e226 = left;
out_ = (_e222 + ((_e221.c * _e221.a) * _e226));
float _e229 = h_2;
float _e232 = left;
h_2 = mix(_e229, _e221.h, (_e221.a * _e232));
float _e235 = left;
left = (_e235 * (1.0 - _e221.a));
}
float _e240 = left;
if ((_e240 > 0.002)) {
Coat _e247 = coat(p_9, 0.115, 0.16, 0.5, go_1, 11.0);
vec3 _e248 = out_;
float _e252 = left;
out_ = (_e248 + ((_e247.c * _e247.a) * _e252));
float _e255 = h_2;
float _e258 = left;
h_2 = mix(_e255, _e247.h, (_e247.a * _e258));
float _e261 = left;
left = (_e261 * (1.0 - _e247.a));
}
float _e266 = left;
if ((_e266 > 0.002)) {
Coat _e273 = coat(p_9, 0.23, 0.03, 0.3, go_1, 3.0);
vec3 _e274 = out_;
float _e278 = left;
out_ = (_e274 + ((_e273.c * _e273.a) * _e278));
float _e281 = h_2;
float _e284 = left;
h_2 = mix(_e281, _e273.h, (_e273.a * _e284));
float _e287 = left;
left = (_e287 * (1.0 - _e273.a));
}
vec3 _e292 = out_;
vec3 _e293 = c_5;
float _e294 = left;
c_5 = (_e292 + (_e293 * _e294));
float _e297 = h_2;
float _e298 = dFdx(_e297);
float _e299 = h_2;
float _e300 = dFdy(_e299);
float _e305 = _group_0_binding_0_fs.size.y;
vec2 slope = ((vec2(_e298, _e300) * _e305) / vec2(1080.0));
float _e312 = _group_0_binding_0_fs.time;
vec2 lamp = normalize(vec2(cos((_e312 * 0.3)), 0.8));
float _e325 = _group_0_binding_0_fs.beat;
float thick_1 = ((1.0 - (0.62 * _e179)) * (0.3 + ((0.16 * _e325) * v_1.force)));
vec3 _e333 = c_5;
c_5 = (_e333 * (1.0 + clamp(((dot(slope, lamp) * thick_1) * 1.7), -0.22, 0.3)));
vec3 _e344 = c_5;
float grey = dot(_e344, g_1);
vec3 _e347 = c_5;
float _e351 = _group_0_binding_0_fs.up.x;
float _e361 = _group_0_binding_0_fs.bass;
return (mix(vec3(grey), _e347, (1.05 + ((0.22 * _e351) * v_1.force))) * (1.0 + (0.05 * _e361)));
}
vec3 scene(vec2 uv_10) {
View _e1 = view(uv_10, uv_10);
vec3 _e2 = effect(_e1);
return _e2;
}
vec3 earlier(vec2 uv_11, float zoom_1) {
float _e5 = _group_0_binding_0_fs.ground.w;
if ((_e5 > 0.5)) {
vec2 q_10 = ((((uv_11 - vec2(0.5)) * 1.12) / vec2(zoom_1)) + vec2(0.5));
vec4 _e21 = textureLod(_group_1_binding_1_fs, vec2(q_10), 0.0);
float _e24 = vignette(q_10, 0.35);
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
float t_6 = _group_0_binding_0_fs.look.w;
float e_2 = ((t_6 * t_6) * (3.0 - (2.0 * t_6)));
float k_7 = sin((t_6 * 3.14159));
vec2 uv_12 = in_.uv;
float _e18 = _group_0_binding_0_fs.drift.w;
int kind_1 = ((t_6 < 1.0) ? int((_e18 + 0.5)) : -1);
q = uv_12;
if ((kind_1 == 1)) {
q = (((uv_12 - vec2(0.5)) * (1.0 + (0.5 * (1.0 - e_2)))) + vec2(0.5));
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
vec3 _e62 = earlier(((kind_1 == 2) ? _e50 : uv_12), ((kind_1 == 1) ? (1.12 + (e_2 * 0.9)) : 1.12));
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
float _e104 = fbm((((uv_12 * vec2(_e92, 1.0)) * 5.0) + vec2(_e101)));
float n_2 = (_e104 * 1.15);
float d_3 = (((e_2 * 1.2) - 0.1) - n_2);
vec3 _e112 = c;
vec4 _e119 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e112, lisse(-0.01, 0.01, d_3)) + ((_e119.xyz * exp((-(abs(d_3)) * 45.0))) * 1.2));
break;
}
case 5: {
float x_2 = ((floor((uv_12.x * 56.0)) + 0.5) / 56.0);
float _e144 = band((abs(((x_2 * 2.0) - 1.0)) * 0.9));
float _e163 = hash(vec2((x_2 * 90.0), 2.0));
float d_4 = ((((uv_12.y - 1.06) + (e_2 * 1.16)) + (k_7 * ((0.5 * _e144) - 0.12))) + ((0.03 * k_7) * _e163));
vec3 _e166 = c;
float _e170 = _group_0_binding_0_fs.size.y;
vec3 _e176 = tint(x_2);
c = (mix(_e62, _e166, clamp((d_4 * _e170), 0.0, 1.0)) + (((_e176 * exp((-(abs(d_4)) * 70.0))) * k_7) * 0.9));
break;
}
case 4: {
float d_5 = ((((e_2 * 1.2) - 0.1) - (uv_12.x * 0.8)) - (uv_12.y * 0.2));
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
c = mix(_e62, _e221, e_2);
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
c = (_e223 + (_e224 * (_e242 ? e_2 : 1.0)));
vec3 _e247 = c;
float _e249 = vignette(uv_12, 0.35);
vec4 _e251 = dither((_e247 * _e249), uv_12);
_fs2p_location0 = _e251;
return;
}
