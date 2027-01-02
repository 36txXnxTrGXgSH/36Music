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
vec2 s_1 = ((f_4 * f_4) * (vec2(3.0) - (2.0 * f_4)));
float _e10 = hash(i_5);
float _e15 = hash((i_5 + vec2(1.0, 0.0)));
float _e22 = hash((i_5 + vec2(0.0, 1.0)));
float _e27 = hash((i_5 + vec2(1.0, 1.0)));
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
float t_3 = clamp(((x_1 - a_1) / (b - a_1)), 0.0, 1.0);
return ((t_3 * t_3) * (3.0 - (2.0 * t_3)));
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
vec2 d_1 = (abs((at.q - vec2(0.5))) - vec2(0.5));
float _e13 = _group_0_binding_0_fs.photo.x;
return max((d_1.x * _e13), d_1.y);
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
float k_5 = (float(_e23) * 0.785);
vec2 o_1 = (((vec2(cos(k_5), sin(k_5)) * exp2(level)) * 0.9) / vec2(uvec2(textureSize(t_1, 0).xy)));
vec3 _e37 = c_3;
vec4 _e47 = textureLod(t_1, vec2(((((uv_3 - vec2(0.5)) * s_2) + vec2(0.5)) + o_1)), level);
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
float d_2 = ((_e12 / at_1.k) * _e18);
if (!((d_2 < -1.0))) {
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
return mix(c_7, ((_e36 * 0.45) * (1.0 - (0.5 * exp((-(max(d_2, 0.0)) * 0.03))))), lisse(-1.0, 0.0, d_2));
}
vec4 contour(Place at_2) {
vec4 f = vec4(0.0);
vec2 q_4 = clamp(at_2.q, vec2(0.0), vec2(1.0));
vec4 _e10 = textureLod(_group_1_binding_2_fs, vec2(q_4), 0.0);
f = _e10;
float _e13 = f.x;
float _e19 = _group_0_binding_0_fs.photo.x;
f.x = (_e13 + length(((at_2.q - q_4) * vec2(_e19, 1.0))));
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
vec2 q_5 = (((p_7 + vec2((uv_6.y * 0.1), 0.0)) * vec2((38.0 + (14.0 * k_6)), (1.3 + (0.2 * k_6)))) + vec2((k_6 * 7.0), (-(_e143) * (1.9 + (0.5 * k_6)))));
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
vec2 q_6 = (((p_7 + _e197) * _e199) + vec2((k_6 * 17.3)));
vec2 id = floor(q_6);
float _e206 = hash(id);
if ((_e206 < ((kind == 2) ? 0.6 : 0.35))) {
continue;
}
float _e216 = hash((id + vec2(4.0)));
vec2 o_2 = ((vec2(_e206, _e216) - vec2(0.5)) * 0.6);
float _e229 = n;
float d_3 = (length(((fract(q_6) - vec2(0.5)) - o_2)) / _e229);
float _e231 = s;
float r = (((_e231 * (0.5 + _e216)) * z) * push);
if ((d_3 > (r * 9.0))) {
continue;
}
float v_4 = (lisse((r * 1.3), (r * 0.3), d_3) + (0.35 * exp(((-(d_3) / r) * 0.55))));
if ((kind == 4)) {
vec3 _e255 = c_4;
vec4 _e262 = _group_0_binding_0_fs.accent;
float _e267 = band(_e216);
c_4 = (_e255 + (((mix(vec3(1.0, 0.45, 0.12), _e262.xyz, 0.25) * v_4) * (0.5 + (1.2 * _e267))) * (0.3 + uv_6.y)));
} else {
if ((kind == 5)) {
vec3 _e280 = c_4;
vec4 _e283 = _group_0_binding_0_fs.accent;
float _e288 = _group_0_binding_0_fs.time;
float _e305 = band(_e216);
c_4 = (_e280 + (((_e283.xyz * v_4) * pow((0.5 + (0.5 * sin(((_e288 * (1.0 + (2.0 * _e216))) + (_e206 * 40.0))))), 3.0)) * (0.6 + (1.6 * _e305))));
} else {
vec3 _e312 = c_4;
float _e327 = band(_e216);
c_4 = (_e312 + (((vec3(1.0) * v_4) * ((kind == 2) ? 0.6 : 0.34)) * (0.5 + (((kind == 2) ? 0.8 : 1.3) * _e327))));
}
}
}
}
vec3 _e336 = c_4;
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
vec3 earlier(vec2 uv_10, float zoom_1) {
float _e5 = _group_0_binding_0_fs.ground.w;
if ((_e5 > 0.5)) {
vec2 q_7 = ((((uv_10 - vec2(0.5)) * 1.12) / vec2(zoom_1)) + vec2(0.5));
vec4 _e21 = textureLod(_group_1_binding_1_fs, vec2(q_7), 0.0);
float _e24 = vignette(q_7, 0.35);
return (_e21.xyz / vec3(_e24));
}
float _e30 = _group_0_binding_0_fs.photo.y;
Place _e33 = place(uv_10, _e30, zoom_1, vec2(0.0));
float _e41 = lod(vec2(uvec2(textureSize(_group_1_binding_1_fs, 0).xy)), _e33.k);
vec4 _e42 = textureLod(_group_1_binding_1_fs, vec2(_e33.q), _e41);
return (_e42.xyz * step(max(abs((_e33.q.x - 0.5)), abs((_e33.q.y - 0.5))), 0.5));
}
vec3 scene(View v_2) {
bool local_5 = false;
float _e4 = _group_0_binding_0_fs.look.w;
if ((_e4 < 0.5)) {
float _e12 = _group_0_binding_0_fs.drift.w;
local_5 = (_e12 > 5.5);
} else {
local_5 = false;
}
bool _e16 = local_5;
if (_e16) {
vec3 _e19 = earlier(v_2.uv, 1.12);
return _e19;
}
vec3 _e21 = shot(v_2, v_2.uv);
return _e21;
}
float turn_off() {
bool local_6 = false;
float _e3 = _group_0_binding_0_fs.look.w;
if (!((_e3 >= 1.0))) {
float _e12 = _group_0_binding_0_fs.drift.w;
local_6 = (_e12 < 5.5);
} else {
local_6 = true;
}
bool _e16 = local_6;
if (_e16) {
return 0.0;
}
float _e21 = _group_0_binding_0_fs.look.w;
return lisse(0.0, 0.8, (1.0 - abs(((_e21 * 2.0) - 1.0))));
}
vec2 stroll(float t_2, float k_2) {
return (vec2((sin(((t_2 * 0.83) + (k_2 * 2.1))) + (0.35 * sin(((t_2 * 1.91) + k_2)))), ((sin(((t_2 * 1.17) + (k_2 * 1.3))) * 0.8) + (0.3 * sin(((t_2 * 0.53) + (k_2 * 4.0)))))) * vec2(0.72, 0.8));
}
vec2 hop(float k_3, float every) {
float _e5 = _group_0_binding_0_fs.subject.w;
float b_1 = floor((_e5 / every));
float _e11 = _group_0_binding_0_fs.subject.w;
float _e17 = _group_0_binding_0_fs.shape.w;
float t_5 = ((_e11 - (b_1 * every)) + min((_e17 * 2.0), 1.0));
float e = clamp(((t_5 / min(every, 1.0)) * 1.5), 0.0, 1.0);
float s_3 = (1.0 - (pow((1.0 - e), 3.0) * cos((e * 4.0))));
vec2 _e48 = hash2_(vec2((b_1 - 1.0), ((k_3 * 7.0) + 3.0)));
vec2 _e54 = hash2_(vec2(b_1, ((k_3 * 7.0) + 3.0)));
return ((mix(_e48, _e54, s_3) * 2.0) - vec2(1.0));
}
vec2 spot(float d, float soft_1) {
return vec2((lisse(soft_1, -(soft_1), d) * (0.82 + (0.18 * exp((-(max((d + soft_1), 0.0)) * 9.0))))), (exp((-(max(d, 0.0)) * 7.0)) * 0.16));
}
float beam(vec2 p_4, vec2 from, vec2 to, float r0_, float r1_) {
vec2 e_1 = (to - from);
float n_3 = length(e_1);
vec2 d_4 = (e_1 / vec2(max(n_3, 0.0001)));
vec2 q_8 = (p_4 - from);
float x_2 = dot(q_8, d_4);
if ((x_2 < 0.0)) {
return 0.0;
}
float k_7 = (x_2 / n_3);
float w = mix(r0_, r1_, min(k_7, 1.0));
float y_1 = abs(((q_8.x * d_4.y) - (q_8.y * d_4.x)));
return ((exp((-(pow((y_1 / max(w, 0.0001)), 2.0)) * 2.4)) * lisse(1.25, 0.6, k_7)) * (0.45 + (0.55 / (1.0 + (2.5 * k_7)))));
}
float motes(vec2 p_5, float n_1) {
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
float k_8 = float(_e9);
float _e19 = _group_0_binding_0_fs.time;
float _e29 = _group_0_binding_0_fs.time;
vec2 q_9 = ((((p_5 * n_1) * (1.0 + (0.6 * k_8))) + vec2(((0.05 * _e19) * (1.0 + (0.3 * k_8))), (0.09 * _e29))) + vec2((k_8 * 13.0)));
vec2 id_1 = floor(q_9);
vec2 _e39 = hash2_(id_1);
if ((_e39.x < 0.62)) {
continue;
}
vec2 g = ((fract(q_9) - vec2(0.5)) - ((vec2(_e39.y, fract((_e39.x * 17.0))) - vec2(0.5)) * 0.7));
float l_1 = length(g);
if ((l_1 > 0.12)) {
continue;
}
float _e62 = o;
float _e72 = _group_0_binding_0_fs.time;
o = (_e62 + (lisse(((0.1 * _e39.y) + 0.02), 0.0, l_1) * (0.35 + (0.65 * sin(((_e72 * (0.7 + _e39.y)) + (_e39.x * 30.0)))))));
}
}
float _e91 = o;
return max(_e91, 0.0);
}
vec3 lit(vec3 c_5, vec3 light) {
vec3 o_3 = (c_5 * light);
float _e3 = luma(o_3);
return (o_3 / vec3((1.0 + (max((_e3 - 0.8), 0.0) * 0.75))));
}
vec3 dim(vec3 c_6, float k_4) {
float _e2 = luma(c_6);
return ((mix(vec3(_e2), c_6, 0.45) * vec3(0.62, 0.74, 1.0)) * k_4);
}
vec3 effect(View v_3) {
vec3 light_1 = vec3(0.0);
vec3 air = vec3(0.0);
int i_3 = 0;
vec2 at_3 = vec2(0.0);
float f_6 = v_3.force;
float _e11 = ratio();
vec2 p_8 = (vec2((v_3.uv.x - 0.5), (0.5 - v_3.uv.y)) * vec2(_e11, 1.0));
vec3 _e15 = scene(v_3);
float _e16 = ratio();
float wide = (_e16 * 0.5);
float _e21 = _group_0_binding_0_fs.energy;
float _e24 = _group_0_binding_0_fs.bass;
float awake = lisse(0.02, 0.1, (_e21 + (_e24 * 0.5)));
float _e36 = _group_0_binding_0_fs.look.z;
float _e37 = slip(0.0, 0.8, _e36);
float _e38 = turn_off();
float dark = (1.0 - _e38);
vec2 _e41 = heart();
float _e52 = _group_0_binding_0_fs.photo.x;
float _e53 = ratio();
vec2 own = (((_e41 - vec2(0.5)) * vec2(1.0, -1.0)) * vec2(min(_e52, _e53), 1.0));
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e307 = i_3;
i_3 = (_e307 + 1);
}
loop_init_4 = false;
int _e66 = i_3;
if ((_e66 < 3)) {
} else {
break;
}
{
int _e69 = i_3;
float k_9 = float(_e69);
float _e74 = _group_0_binding_0_fs.level1_.z;
float _e78 = _group_0_binding_0_fs.level1_.y;
int _e79 = i_3;
float _e86 = _group_0_binding_0_fs.level1_.x;
int _e87 = i_3;
float level_2 = ((_e87 == 0) ? _e86 : ((_e79 == 1) ? _e78 : _e74));
vec3 _e92 = tint(0.05);
vec3 _e94 = tint(0.5);
int _e95 = i_3;
int _e103 = i_3;
vec3 col_1 = mix(((_e103 == 0) ? vec3(1.0, 0.95, 0.86) : ((_e95 == 1) ? _e94 : _e92)), vec3(1.0), 0.42);
float _e113 = _group_0_binding_0_fs.time;
float _e122 = _group_0_binding_0_fs.photo.w;
vec2 _e124 = stroll((_e113 * (0.42 + (0.1 * k_9))), (k_9 + _e122));
vec2 _e127 = hop(1.0, 2.0);
int _e130 = i_3;
at_3 = ((((_e130 == 0) ? (_e127 * 0.72) : _e124) * vec2(wide, 0.5)) * 0.8);
int _e140 = i_3;
if ((_e140 == 0)) {
vec2 _e143 = at_3;
float _e147 = _group_0_binding_0_fs.subject.w;
at_3 = mix(_e143, own, (((int((_e147 / 2.0)) % 3) == 0) ? 0.85 : 0.0));
}
vec2 _e159 = at_3;
float _e162 = _group_0_binding_0_fs.time;
float _e166 = noise(vec2((_e162 * 17.0), k_9));
float _e169 = _group_0_binding_0_fs.time;
float _e175 = noise(vec2((_e169 * 19.0), (k_9 + 9.0)));
float _e184 = _group_0_binding_0_fs.bass;
at_3 = (_e159 + ((((vec2(_e166, _e175) - vec2(0.5)) * 0.02) * _e184) * f_6));
float _e195 = _group_0_binding_0_fs.beat;
int _e198 = i_3;
float _e207 = _group_0_binding_0_fs.ahead.y;
float r_1 = (((0.135 + ((0.1 * level_2) * f_6)) + ((_e198 == 0) ? (0.065 * _e195) : 0.02)) * mix(1.0, 1.35, _e207));
vec2 from_1 = vec2((((k_9 - 1.0) * wide) * 0.78), 0.62);
vec2 _e219 = at_3;
vec2 way = normalize((_e219 - from_1));
vec2 _e222 = at_3;
vec2 q_10 = (p_8 - _e222);
float e_2 = (length(vec2((dot(q_10, way) * 0.8), ((q_10.x * way.y) - (q_10.y * way.x)))) - r_1);
vec2 _e238 = spot(e_2, 0.05);
float on = ((((0.55 + ((0.75 * level_2) * f_6)) * awake) * _e37) * dark);
vec3 _e247 = light_1;
light_1 = (_e247 + ((col_1 * ((_e238.x * 1.15) + _e238.y)) * on));
vec3 _e256 = air;
vec2 _e257 = at_3;
float _e261 = beam(p_8, from_1, _e257, 0.012, (r_1 * 0.95));
float _e273 = _group_0_binding_0_fs.time;
float _e278 = noise(((p_8 * 5.0) - vec2((_e273 * 0.15))));
float _e293 = motes((p_8 + vec2(k_9)), 16.0);
vec2 _e295 = at_3;
float _e299 = beam(p_8, from_1, _e295, 0.012, (r_1 * 0.95));
air = (_e256 + ((((((col_1 * _e261) * (0.075 + (0.1 * level_2))) * on) * (0.75 + (0.5 * _e278))) * (1.0 - (_e238.x * 0.8))) + ((((col_1 * _e293) * _e299) * 0.5) * on)));
}
}
vec3 _e309 = light_1;
vec3 _e310 = lit(_e15, _e309);
float _e313 = _group_0_binding_0_fs.beat;
vec3 _e319 = dim(_e15, (0.055 + ((0.03 * _e313) * f_6)));
vec3 _e321 = air;
return ((_e310 + _e319) + _e321);
}
vec3 scene_1(vec2 uv_11) {
View _e1 = view(uv_11, uv_11);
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
float e_3 = ((t_6 * t_6) * (3.0 - (2.0 * t_6)));
float k_10 = sin((t_6 * 3.14159));
vec2 uv_12 = in_.uv;
float _e18 = _group_0_binding_0_fs.drift.w;
int kind_1 = ((t_6 < 1.0) ? int((_e18 + 0.5)) : -1);
q = uv_12;
if ((kind_1 == 1)) {
q = (((uv_12 - vec2(0.5)) * (1.0 + (0.5 * (1.0 - e_3)))) + vec2(0.5));
}
if ((kind_1 == 2)) {
vec2 _e44 = glitch(uv_12, k_10);
q = _e44;
}
vec2 _e45 = q;
vec3 _e46 = scene_1(_e45);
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
c = (((_e81 < e_3) ? _e68 : _e62) + ((_e86.xyz * k_10) * 0.12));
break;
}
case 3: {
float _e92 = ratio();
float _e101 = _group_0_binding_0_fs.photo.w;
float _e104 = fbm((((uv_12 * vec2(_e92, 1.0)) * 5.0) + vec2(_e101)));
float n_4 = (_e104 * 1.15);
float d_5 = (((e_3 * 1.2) - 0.1) - n_4);
vec3 _e112 = c;
vec4 _e119 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e112, lisse(-0.01, 0.01, d_5)) + ((_e119.xyz * exp((-(abs(d_5)) * 45.0))) * 1.2));
break;
}
case 5: {
float x_3 = ((floor((uv_12.x * 56.0)) + 0.5) / 56.0);
float _e144 = band((abs(((x_3 * 2.0) - 1.0)) * 0.9));
float _e163 = hash(vec2((x_3 * 90.0), 2.0));
float d_6 = ((((uv_12.y - 1.06) + (e_3 * 1.16)) + (k_10 * ((0.5 * _e144) - 0.12))) + ((0.03 * k_10) * _e163));
vec3 _e166 = c;
float _e170 = _group_0_binding_0_fs.size.y;
vec3 _e176 = tint(x_3);
c = (mix(_e62, _e166, clamp((d_6 * _e170), 0.0, 1.0)) + (((_e176 * exp((-(abs(d_6)) * 70.0))) * k_10) * 0.9));
break;
}
case 4: {
float d_7 = ((((e_3 * 1.2) - 0.1) - (uv_12.x * 0.8)) - (uv_12.y * 0.2));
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
