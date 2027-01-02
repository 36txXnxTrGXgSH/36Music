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
uint i_5 = uint(f_3);
uint j = min((i_5 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_5 / 4u)][(i_5 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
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
float luma(vec3 c_2) {
return dot(c_2, vec3(0.3, 0.59, 0.11));
}
Place place(vec2 uv_2, float aspect, float zoom, vec2 shift) {
bool local_2 = false;
vec2 p_12 = (((uv_2 - vec2(0.5)) / vec2(zoom)) + shift);
float _e10 = ratio();
if (!((aspect > _e10))) {
local_2 = (aspect < (_e10 * 0.62));
} else {
local_2 = true;
}
bool _e19 = local_2;
if (_e19) {
return Place((vec2(((p_12.x * _e10) / aspect), p_12.y) + vec2(0.5)), (1.0 / zoom));
}
return Place((vec2(p_12.x, ((p_12.y * aspect) / _e10)) + vec2(0.5)), ((aspect / _e10) / zoom));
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
vec2 p_13 = (uv_3 * vec2(_e12, 1.0));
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
float k_4 = float(_e31);
float z = (0.5 + (0.28 * k_4));
n = (5.0 + (3.0 * k_4));
move = vec2(0.0);
s = 0.0;
if ((kind == 1)) {
float _e51 = _group_0_binding_0_fs.time;
float _e62 = _group_0_binding_0_fs.time;
move = ((vec2((0.012 * sin(((_e51 * 0.2) + k_4))), 0.012) * _e62) * z);
s = 0.0016;
}
if ((kind == 2)) {
float _e70 = _group_0_binding_0_fs.time;
float _e84 = _group_0_binding_0_fs.time;
move = (vec2((0.02 * sin(((_e70 * 0.3) + (k_4 * 2.0)))), (-0.1 * z)) * _e84);
s = 0.003;
n = (6.0 + (4.0 * k_4));
}
if ((kind == 4)) {
float _e95 = _group_0_binding_0_fs.time;
float _e107 = _group_0_binding_0_fs.time;
move = (vec2((0.03 * sin(((_e95 * 0.5) + k_4))), (0.12 * z)) * _e107);
s = 0.002;
}
if ((kind == 5)) {
float _e117 = _group_0_binding_0_fs.time;
move = ((vec2(0.01, 0.006) * _e117) * z);
s = 0.0022;
}
if ((kind == 3)) {
float _e143 = _group_0_binding_0_fs.time;
vec2 q_11 = (((p_13 + vec2((uv_3.y * 0.1), 0.0)) * vec2((38.0 + (14.0 * k_4)), (1.3 + (0.2 * k_4)))) + vec2((k_4 * 7.0), (-(_e143) * (1.9 + (0.5 * k_4)))));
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
vec2 q_12 = (((p_13 + _e197) * _e199) + vec2((k_4 * 17.3)));
vec2 id = floor(q_12);
float _e206 = hash(id);
if ((_e206 < ((kind == 2) ? 0.6 : 0.35))) {
continue;
}
float _e216 = hash((id + vec2(4.0)));
vec2 o = ((vec2(_e206, _e216) - vec2(0.5)) * 0.6);
float _e229 = n;
float d_1 = (length(((fract(q_12) - vec2(0.5)) - o)) / _e229);
float _e231 = s;
float r_2 = (((_e231 * (0.5 + _e216)) * z) * push);
if ((d_1 > (r_2 * 9.0))) {
continue;
}
float v_2 = (lisse((r_2 * 1.3), (r_2 * 0.3), d_1) + (0.35 * exp(((-(d_1) / r_2) * 0.55))));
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
float t_4 = floor((_e4 * 14.0));
float _e11 = hash(vec2(t_4, 1.0));
float y = floor((uv_4.y * (8.0 + (30.0 * _e11))));
float _e19 = hash(vec2(y, t_4));
float _e29 = hash(vec2(y, (t_4 + 5.0)));
return (uv_4 + vec2(((((_e19 - 0.5) * step((1.0 - (0.5 * force)), _e29)) * 0.22) * force), 0.0));
}
vec2 heart() {
vec4 _e5 = _group_0_binding_0_fs.subject;
float _e10 = _group_0_binding_0_fs.photo.x;
float _e17 = _group_0_binding_0_fs.subject.z;
return ((_e17 > 0.5) ? (_e5.xy / vec2(_e10, 1.0)) : vec2(0.5, 0.44));
}
vec3 cut(highp sampler2D t_1, float a_3, vec2 q_2, float shape, vec2 mid, float span, float tall) {
vec2 cut_3 = (vec2(min((shape / a_3), 1.0), min((a_3 / shape), 1.0)) * span);
vec2 at_3 = (clamp(mid, (cut_3 * 0.5), (vec2(1.0) - (cut_3 * 0.5))) + (q_2 * cut_3));
float _e32 = lod(vec2(uvec2(textureSize(t_1, 0).xy)), (cut_3.y / max(tall, 0.001)));
vec4 _e33 = textureLod(t_1, vec2(at_3), _e32);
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
vec3 mood(float ch) {
vec4 _e6 = textureLod(_group_1_binding_0_fs, vec2(vec2(0.5)), 16.0);
vec3 a_7 = _e6.xyz;
vec4 _e13 = textureLod(_group_1_binding_1_fs, vec2(vec2(0.5)), 16.0);
vec3 b_1 = _e13.xyz;
float _e15 = relay();
float _e24 = _group_0_binding_0_fs.energy;
float _e31 = _group_0_binding_0_fs.beat;
return (((mix(b_1, a_7, _e15) * 1.1) + vec3(0.1)) * ((0.72 + (0.25 * _e24)) + (0.22 * _e31)));
}
vec3 wood(vec2 p_4, float seed) {
vec2 w = ((p_4 * vec2(1.6, 9.0)) + vec2(seed));
float _e12 = noise((w * vec2(1.0, 0.55)));
float _e19 = noise((w * vec2(5.0, 7.0)));
float ring = fract(((_e12 * 4.0) + (0.7 * _e19)));
float _e42 = noise(((p_4 * vec2(12.0, 330.0)) + vec2(seed)));
return (mix(vec3(0.3, 0.155, 0.07), vec3(0.5, 0.285, 0.14), lisse(0.1, 0.9, ring)) * (0.86 + (0.22 * _e42)));
}
vec4 plant(vec2 p_5, vec3 light) {
vec3 c_4 = vec3(0.0);
float a_4 = 0.0;
int i_1 = 0;
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e124 = i_1;
i_1 = (_e124 + 1);
}
loop_init_2 = false;
int _e9 = i_1;
if ((_e9 < 9)) {
} else {
break;
}
{
int _e12 = i_1;
float k_5 = float(_e12);
float s_3 = ((k_5 - 4.0) / 4.0);
float _e20 = _group_0_binding_0_fs.time;
float _e30 = _group_0_binding_0_fs.level1_.y;
float sway = ((0.01 * sin(((_e20 * 0.9) + k_5))) * (0.6 + _e30));
vec2 tip = vec2(((s_3 * 0.17) + sway), ((0.31 - ((0.13 * s_3) * s_3)) + (0.02 * fract((k_5 * 0.37)))));
vec2 bend = vec2((s_3 * 0.045), 0.17);
float t_5 = clamp((p_5.y / max(tip.y, 0.01)), 0.0, 1.0);
vec2 m = mix(mix(vec2(0.0), bend, t_5), mix(bend, tip, t_5), t_5);
float r_3 = (0.021 * sin((3.14159 * pow(t_5, 0.75))));
float d_2 = (abs((p_5.x - m.x)) - r_3);
float _e80 = covered((d_2 * 0.9));
float k_6 = ((_e80 * step(0.0, p_5.y)) * step(p_5.y, tip.y));
vec3 _e89 = c_4;
c_4 = mix(_e89, (((mix(vec3(0.06, 0.17, 0.08), vec3(0.18, 0.36, 0.13), (0.35 + (0.65 * fract((k_5 * 0.61))))) * (0.55 + (0.75 * t_5))) * light) * (0.85 + (0.35 * step(m.x, p_5.x)))), k_6);
float _e121 = a_4;
a_4 = max(_e121, k_6);
}
}
float pot = max(((abs(p_5.x) - 0.065) - (0.16 * (p_5.y + 0.13))), max((p_5.y - 0.005), (-0.13 - p_5.y)));
float _e144 = covered(pot);
vec3 _e145 = c_4;
c_4 = mix(_e145, ((vec3(0.62, 0.31, 0.2) * light) * (0.7 - (3.4 * p_5.x))), _e144);
vec3 _e158 = c_4;
float _e159 = a_4;
return vec4(_e158, max(_e159, _e144));
}
vec4 antenna(vec2 p_6, float tall_1, vec3 light_1) {
vec3 c_5 = vec3(0.0);
float a_5 = 0.0;
int i_2 = 0;
float _e5 = _group_0_binding_0_fs.time;
float _e13 = _group_0_binding_0_fs.bass;
float sway_1 = ((0.006 * sin((_e5 * 3.0))) * _e13);
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e100 = i_2;
i_2 = (_e100 + 1);
}
loop_init_3 = false;
int _e22 = i_2;
if ((_e22 < 2)) {
} else {
break;
}
{
int _e25 = i_2;
float s_4 = ((_e25 == 1) ? 1.0 : -1.0);
int _e35 = i_2;
vec2 tip_1 = vec2((((s_4 * tall_1) * 0.8) + sway_1), (tall_1 * ((_e35 == 1) ? 1.05 : 0.92)));
float t_6 = clamp((dot(p_6, tip_1) / dot(tip_1, tip_1)), 0.0, 1.0);
float d_3 = length((p_6 - (tip_1 * t_6)));
float r_4 = mix(0.0036, 0.0016, (floor((t_6 * 4.0)) / 4.0));
float _e61 = covered((d_3 - r_4));
vec3 _e62 = c_5;
c_5 = mix(_e62, ((vec3(0.8, 0.82, 0.85) * light_1) * (0.6 + (0.9 * lisse(r_4, -(r_4), (dot((p_6 - (tip_1 * t_6)), normalize(vec2(tip_1.y, -(tip_1.x)))) * s_4))))), _e61);
float _e85 = a_5;
a_5 = max(_e85, _e61);
float _e91 = covered((length((p_6 - tip_1)) - 0.006));
vec3 _e92 = c_5;
c_5 = mix(_e92, (vec3(0.9) * light_1), _e91);
float _e97 = a_5;
a_5 = max(_e97, _e91);
}
}
float _e112 = covered(max((length((p_6 * vec2(1.0, 1.6))) - 0.045), -(p_6.y)));
vec3 _e113 = c_5;
c_5 = mix(_e113, ((vec3(0.07, 0.065, 0.06) * light_1) * (1.0 + ((1.5 * p_6.y) / 0.04))), _e112);
vec3 _e128 = c_5;
float _e129 = a_5;
return vec4(_e128, max(_e129, _e112));
}
vec2 bulge(vec2 p_7, vec2 half_1) {
vec2 s_5 = (p_7 / half_1);
return (s_5 * (vec2(1.0) + ((vec2(0.05, 0.062) * s_5.yx) * s_5.yx)));
}
float tube(vec2 s_1, vec2 half_2) {
float _e8 = box((s_1 * half_2), half_2, ((0.13 * half_2.y) * 2.0));
return _e8;
}
vec4 knob(vec2 p_8, float r_1, float turn_1, vec3 light_2) {
vec3 c_6 = vec3(0.0);
float l_1 = length(p_8);
float _e6 = covered((l_1 - r_1));
if ((l_1 > (r_1 * 1.8))) {
return vec4(0.0);
}
float shade = (lisse((r_1 * 1.7), (r_1 * 0.8), length((p_8 + (vec2(-0.15, 0.3) * r_1)))) * 0.6);
mat2x2 _e26 = rot(-(turn_1));
vec2 e_1 = (_e26 * p_8);
float ridge = (0.84 + ((0.16 * sin(((atan(p_8.y, p_8.x) * 30.0) - (turn_1 * 30.0)))) * lisse(0.72, 0.8, (l_1 / r_1))));
c_6 = ((vec3(0.8, 0.77, 0.7) * ridge) * ((0.55 + (0.55 * dot((p_8 / vec2(r_1)), vec2(-0.45, 0.75)))) + 0.35));
vec3 _e65 = c_6;
float _e84 = covered((l_1 - (r_1 * 0.7)));
c_6 = mix(_e65, (vec3(0.93, 0.9, 0.82) * (0.78 + (0.35 * dot((p_8 / vec2(r_1)), vec2(0.4, -0.7))))), _e84);
vec3 _e86 = c_6;
float _e100 = box((e_1 - vec2(0.0, (r_1 * 0.42))), vec2((r_1 * 0.055), (r_1 * 0.22)), 0.0);
float _e101 = covered(_e100);
c_6 = mix(_e86, vec3(0.12), _e101);
vec3 _e105 = c_6;
return vec4(mix(vec3(0.0), (_e105 * light_2), _e6), max(_e6, shade));
}
vec4 cabinet(vec2 p_9, vec2 half_3, float side, vec3 light_3, vec3 glow, float seed_1, vec3 paint, float painted) {
vec3 body = vec3(0.0);
vec3 c_7 = vec3(0.0);
int i_3 = 0;
float rim = (half_3.y * 0.115);
vec2 mid_1 = vec2((side * 0.5), 0.0);
vec2 whole = vec2(((half_3.x + rim) + (side * 0.5)), (half_3.y + rim));
float _e27 = box((p_9 - mid_1), whole, (half_3.y * 0.13));
if ((_e27 > 0.003)) {
return vec4(0.0);
}
vec2 e_2 = (p_9 - mid_1);
vec3 _e38 = wood(((p_9 / vec2(half_3.y)) * 0.42), seed_1);
body = mix(_e38, paint, painted);
float gloss = lisse((-(rim) * 0.55), 0.0, _e27);
vec3 _e46 = body;
body = (_e46 * ((0.62 + (0.3 * lisse(-(whole.y), whole.y, e_2.y))) + ((0.55 * gloss) * lisse(0.2, 1.0, (e_2.y / whole.y)))));
vec3 _e67 = body;
vec3 _e69 = body;
c_7 = ((_e67 * light_3) + (((_e69 * 0.55) * lisse(-0.003, -0.0006, _e27)) * light_3));
vec2 _e79 = bulge(p_9, half_3);
float _e80 = tube(_e79, half_3);
float edge = (rim * 0.62);
float _e84 = covered((_e80 - edge));
float depth = clamp((_e80 / edge), 0.0, 1.0);
vec2 slope = normalize(((p_9 / half_3) + vec2(0.0001)));
float lit = (0.3 + (0.6 * clamp(((-(slope.y) * 0.8) + 0.2), 0.0, 1.0)));
vec3 _e107 = c_7;
c_7 = mix(_e107, ((((vec3(0.06, 0.056, 0.052) * (0.45 + lit)) * light_3) * (0.55 + (0.75 * depth))) + (((glow * 0.14) * (1.0 - depth)) * (1.0 - depth))), _e84);
vec3 _e131 = c_7;
float _e148 = covered((abs((_e80 - edge)) - (half_3.y * 0.007)));
c_7 = mix(_e131, ((vec3(0.86, 0.8, 0.64) * light_3) * (0.55 + (0.75 * lit))), _e148);
if ((side > 0.02)) {
vec2 q_13 = (p_9 - vec2(((half_3.x + (rim * 0.75)) + (side * 0.5)), 0.0));
vec2 hb = vec2((side * 0.44), (half_3.y * 0.94));
float _e170 = box(q_13, hb, (side * 0.08));
vec3 _e171 = c_7;
float _e178 = noise((q_13 * 900.0));
float _e185 = covered(_e170);
c_7 = mix(_e171, ((vec3(0.115, 0.095, 0.08) * (0.8 + (0.4 * _e178))) * light_3), _e185);
vec3 _e187 = c_7;
float _e200 = covered((abs(_e170) - (half_3.y * 0.005)));
c_7 = mix(_e187, ((vec3(0.86, 0.8, 0.64) * light_3) * 0.75), _e200);
vec2 g = (q_13 + vec2(0.0, (half_3.y * 0.44)));
float _e216 = box(g, vec2((side * 0.34), (half_3.y * 0.38)), (side * 0.04));
float _e220 = _group_0_binding_0_fs.bass;
float _e229 = _group_0_binding_0_fs.time;
float slot = abs((fract((((g.y + ((0.0035 * _e220) * sin((((g.x / side) * 9.0) + (_e229 * 40.0))))) / half_3.y) * 15.0)) - 0.5));
vec3 _e244 = c_7;
float _e256 = covered(_e216);
c_7 = mix(_e244, (mix(vec3(0.62, 0.5, 0.33), vec3(0.03), lisse(0.3, 0.2, slot)) * light_3), _e256);
float r_5 = (side * 0.3);
float n_2 = _group_0_binding_0_fs.eye.x;
float _e274 = since();
float _e275 = slip(0.0, 0.16, _e274);
vec4 _e279 = knob((q_13 - vec2(0.0, (half_3.y * 0.66))), r_5, (((n_2 - 1.0) + _e275) * 0.785), light_3);
vec3 _e280 = c_7;
c_7 = mix(_e280, _e279.xyz, _e279.w);
float _e294 = _group_0_binding_0_fs.energy;
vec4 _e299 = knob((q_13 - vec2(0.0, (half_3.y * 0.23))), (r_5 * 0.86), ((_e294 - 0.5) * 3.6), light_3);
vec3 _e300 = c_7;
c_7 = mix(_e300, _e299.xyz, _e299.w);
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e339 = i_3;
i_3 = (_e339 + 1);
}
loop_init_4 = false;
int _e306 = i_3;
if ((_e306 < 8)) {
} else {
break;
}
{
int _e309 = i_3;
float a_8 = (float(_e309) * 0.785);
float t_7 = (length(((q_13 - vec2(0.0, (half_3.y * 0.66))) - ((vec2(sin(a_8), cos(a_8)) * r_5) * 1.28))) - (r_5 * 0.055));
vec3 _e330 = c_7;
float _e336 = covered(t_7);
c_7 = mix(_e330, (vec3(0.9, 0.86, 0.74) * light_3), _e336);
}
}
float led = (length((q_13 - vec2(0.0, (half_3.y * 0.005)))) - (side * 0.04));
vec3 _e351 = c_7;
vec4 _e354 = _group_0_binding_0_fs.accent;
float _e358 = _group_0_binding_0_fs.beat;
float _e364 = covered(led);
c_7 = mix(_e351, (_e354.xyz * (0.35 + (0.9 * _e358))), _e364);
vec3 _e366 = c_7;
vec4 _e369 = _group_0_binding_0_fs.accent;
float _e382 = _group_0_binding_0_fs.beat;
c_7 = (_e366 + (((_e369.xyz * exp((-(max(led, 0.0)) * 120.0))) * 0.3) * _e382));
}
vec3 _e385 = c_7;
float _e386 = covered(_e27);
return vec4(_e385, _e386);
}
vec3 parlor(vec2 p_10, vec2 e, vec2 half_4, float side_1, float low, vec3 glow_1) {
vec3 wall = vec3(0.0);
vec3 c_8 = vec3(0.0);
int i_4 = 0;
float rim_1 = (half_4.y * 0.115);
vec2 mid_2 = vec2((side_1 * 0.5), 0.0);
vec2 whole_1 = vec2(((half_4.x + rim_1) + (side_1 * 0.5)), (half_4.y + rim_1));
float _e21 = ratio();
vec2 lamp_at = vec2(((-(_e21) * 0.5) + 0.2), 0.1);
float far = length(max((abs((e - mid_2)) - (whole_1 * 0.9)), vec2(0.0)));
float _e44 = _group_0_binding_0_fs.beat;
vec3 warm = (vec3(1.0, 0.66, 0.34) * (0.34 + (0.05 * _e44)));
float lamp_d = length(((p_10 - lamp_at) * vec2(1.0, 0.85)));
vec3 light_4 = ((vec3(0.03, 0.032, 0.046) + (glow_1 * (0.1 + (0.3 * exp((-(far) * 5.0)))))) + (warm * ((0.95 * exp((-(lamp_d) * 3.6))) + 0.1)));
vec2 g_1 = (p_10 * 7.0);
vec2 cell = vec2(g_1.x, (g_1.y + (0.5 * floor(g_1.x))));
vec2 f_6 = (fract(cell) - vec2(0.5));
float petal = ((length(f_6) - 0.3) - (0.1 * cos((atan(f_6.y, f_6.x) * 4.0))));
wall = mix(vec3(0.44, 0.36, 0.26), vec3(0.52, 0.3, 0.17), lisse(0.03, -0.03, petal));
vec3 _e119 = wall;
wall = mix(_e119, vec3(0.66, 0.52, 0.3), lisse(0.03, -0.03, (length(f_6) - 0.13)));
vec3 _e131 = wall;
float _e136 = noise((p_10 * vec2(300.0, 40.0)));
wall = (_e131 * (0.92 + (0.1 * _e136)));
vec3 _e142 = wall;
c_8 = ((_e142 * light_4) * 1.05);
if ((p_10.y < low)) {
float y_1 = (low - p_10.y);
vec3 _e158 = wood(vec2((p_10.x * 0.9), (y_1 * 3.4)), 3.0);
float refl = (exp((-(y_1) * 17.0)) * lisse((half_4.x * 1.42), (half_4.x * 0.7), abs(e.x)));
float _e188 = noise(vec2((p_10.x * 60.0), (y_1 * 14.0)));
c_8 = ((_e158 * ((light_4 * 1.15) + vec3(0.02))) + (((glow_1 * refl) * 0.3) * (0.7 + (0.5 * _e188))));
vec3 _e195 = c_8;
c_8 = (_e195 * (1.0 - ((0.55 * exp((-(y_1) * 50.0))) * lisse((whole_1.x + 0.04), (whole_1.x - 0.12), abs((e.x - mid_2.x))))));
if ((y_1 > 0.062)) {
vec3 _e226 = wood(vec2((p_10.x * 0.7), (y_1 * 1.5)), 8.0);
c_8 = (((_e226 * light_4) * 0.75) * (1.0 - (0.5 * lisse(0.072, 0.062, y_1))));
}
}
vec3 _e238 = c_8;
float _e245 = box(((e - mid_2) - vec2(0.02, -0.02)), whole_1, 0.05);
c_8 = (_e238 * (1.0 - ((0.4 * lisse(0.1, -0.02, _e245)) * step(low, p_10.y))));
vec2 l_2 = (p_10 - lamp_at);
float shade_1 = max(((abs(l_2.x) - 0.082) + (0.34 * l_2.y)), (abs(l_2.y) - 0.082));
float foot = min(max((abs(l_2.x) - 0.0065), max(l_2.y, ((low - lamp_at.y) - l_2.y))), max((length(((l_2 - vec2(0.0, ((low - lamp_at.y) + 0.1))) * vec2(1.0, 0.62))) - 0.062), 0.0));
vec3 _e299 = c_8;
float _e311 = covered(foot);
c_8 = mix(_e299, ((vec3(0.3, 0.34, 0.3) * light_4) * (1.3 - (7.0 * l_2.x))), (_e311 * step(low, p_10.y)));
vec3 _e316 = c_8;
float _e323 = _group_0_binding_0_fs.beat;
float _e342 = covered(shade_1);
c_8 = mix(_e316, (vec3(1.0, 0.7, 0.38) * (((0.95 + (0.14 * _e323)) - (2.6 * abs((l_2.y + 0.01)))) - ((18.0 * l_2.x) * l_2.x))), _e342);
vec3 _e344 = c_8;
c_8 = (_e344 + ((vec3(1.0, 0.62, 0.3) * exp((-(max(shade_1, 0.0)) * 22.0))) * 0.16));
float _e359 = ratio();
vec4 _e370 = plant((p_10 - vec2(((_e359 * 0.5) - 0.17), (low + 0.13))), (light_4 * 1.25));
vec3 _e371 = c_8;
c_8 = mix(_e371, _e370.xyz, _e370.w);
vec4 _e389 = antenna((e - vec2((mid_2.x - 0.025), (whole_1.y - 0.012))), 0.155, ((light_4 * 1.6) + vec3(0.1)));
vec3 _e390 = c_8;
c_8 = mix(_e390, _e389.xyz, _e389.w);
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e436 = i_4;
i_4 = (_e436 + 1);
}
loop_init_5 = false;
int _e396 = i_4;
if ((_e396 < 2)) {
} else {
break;
}
{
int _e400 = i_4;
float x_2 = (mid_2.x + (((_e400 == 1) ? 1.0 : -1.0) * (whole_1.x - 0.09)));
float leg = max((abs((e.x - x_2)) - 0.014), max(((e.y + whole_1.y) - 0.01), ((p_10.y * -1.0) + low)));
vec3 _e427 = c_8;
float _e433 = covered(leg);
c_8 = mix(_e427, (vec3(0.2, 0.11, 0.06) * light_4), _e433);
}
}
vec4 _e450 = cabinet(e, half_4, side_1, (((light_4 * 1.35) + vec3(0.035)) + (warm * 0.16)), glow_1, 2.0, vec3(0.0), 0.0);
vec3 _e451 = c_8;
return mix(_e451, _e450.xyz, _e450.w);
}
vec3 phosphor(vec3 c_9, vec2 q_3, vec2 at_1, float tall_2) {
float _e7 = _group_0_binding_0_fs.size.y;
float n_3 = min(250.0, floor(((tall_2 * _e7) / 3.0)));
float y_2 = (fract((q_3.y * n_3)) - 0.5);
float _e19 = luma(c_9);
float line = exp(((-(y_2) * y_2) * mix(13.0, 5.0, clamp(_e19, 0.0, 1.0))));
float _e33 = _group_0_binding_0_fs.size.y;
float m_1 = max(1.0, roundEven(((tall_2 * _e33) / 950.0)));
int s_6 = (int(floor((at_1.x / m_1))) % 3);
vec3 mask = ((s_6 == 0) ? vec3(1.32, 0.72, 0.72) : ((s_6 == 1) ? vec3(0.72, 1.32, 0.72) : vec3(0.72, 0.72, 1.32)));
float _e72 = _group_0_binding_0_fs.time;
return (((c_9 * mask) * (0.42 + (0.95 * line))) * (0.97 + (0.03 * sin((_e72 * 75.0)))));
}
float ticks(float rate) {
float _e3 = _group_0_binding_0_fs.time;
return floor((_e3 * rate));
}
vec3 shown(highp sampler2D t_2, float a_6, vec2 q_4) {
float _e6 = _group_0_binding_0_fs.look.z;
float _e17 = _group_0_binding_0_fs.bass;
float _e23 = _group_0_binding_0_fs.look.y;
float zoom_3 = ((1.0 - (0.05 * min((_e6 * 0.08), 1.0))) - ((0.012 * _e17) * _e23));
if ((a_6 >= 0.95)) {
vec2 _e32 = heart();
vec3 _e34 = cut(t_2, a_6, (q_4 - vec2(0.5)), 1.333, _e32, zoom_3, 0.81);
return _e34;
}
float wide = (a_6 / 1.333);
float x_3 = ((q_4.x - 0.5) / wide);
float side_2 = lisse(0.497, 0.503, abs(x_3));
float _e53 = lod(vec2(uvec2(textureSize(t_2, 0).xy)), 1.2);
vec4 _e54 = textureLod(t_2, vec2(vec2((x_3 + 0.5), q_4.y)), _e53);
vec3 c_13 = _e54.xyz;
vec4 _e65 = textureLod(t_2, vec2(vec2(q_4.x, ((q_4.y * 0.6) + 0.2))), 6.0);
return mix(c_13, (_e65.xyz * 0.45), side_2);
}
vec3 signal(vec2 q_5, float ch_1) {
float _e2 = relay();
if ((_e2 < 0.5)) {
float _e9 = _group_0_binding_0_fs.photo.y;
vec3 _e10 = shown(_group_1_binding_1_fs, _e9, q_5);
return _e10;
}
float _e15 = _group_0_binding_0_fs.photo.x;
vec3 _e16 = shown(_group_1_binding_0_fs, _e15, q_5);
return _e16;
}
float snow(vec2 q_6, float seed_2) {
vec2 g_2 = floor((q_6 * vec2(312.5, 250.0)));
float _e10 = ticks(24.0);
float _e17 = ticks(24.0);
float _e22 = hash(((g_2 * 0.73) + vec2(((_e10 * 7.0) + (seed_2 * 31.0)), (_e17 * 3.0))));
return _e22;
}
vec3 received(vec2 q0_, float ch_2, float k_2, float cut_1) {
vec2 q_7 = vec2(0.0);
vec3 c_10 = vec3(0.0);
q_7 = q0_;
float _e6 = ticks(24.0);
float _e8 = q_7.y;
float line_1 = floor((_e8 * 250.0));
float _e13 = q_7.y;
float _e18 = hash(vec2(_e6, 2.0));
float slab = floor(((_e13 * 9.0) + (3.0 * _e18)));
float _e28 = hash(vec2(slab, _e6));
float _e33 = hash(vec2((slab + 40.0), _e6));
float torn = (step((1.0 - (0.3 * k_2)), _e28) * (_e33 - 0.5));
float _e38 = q_7.x;
float _e40 = hash(vec2(line_1, _e6));
float _e51 = q_7.y;
float _e56 = _group_0_binding_0_fs.time;
float _e67 = q_7.y;
q_7.x = (_e38 + ((((((_e40 - 0.5) * 0.007) * k_2) + ((torn * 0.13) * k_2)) + (0.004 * sin(((_e51 * 9.0) + (_e56 * 2.0))))) + ((0.05 * k_2) * exp((-((1.0 - _e67)) * 26.0)))));
float _e82 = _group_0_binding_0_fs.ahead.y;
float slip_1 = ((cut_1 * 0.9) + ((0.55 * _e82) * k_2));
float _e88 = q_7.y;
float _e91 = _group_0_binding_0_fs.time;
float y_3 = (_e88 + (slip_1 * (0.7 + (0.3 * sin((_e91 * 9.0))))));
q_7.y = fract(y_3);
float _e104 = q_7.y;
float _e106 = q_7.y;
float bar = (lisse(0.035, 0.01, min(_e104, (1.0 - _e106))) * step(0.02, slip_1));
vec2 _e116 = q_7;
vec3 _e117 = signal(_e116, ch_2);
vec2 _e118 = q_7;
vec3 _e126 = signal((_e118 - vec2((0.01 + (0.022 * k_2)), 0.0)), ch_2);
c_10 = (vec3(mix(_e117.x, _e126.x, 0.75), _e117.y, mix(_e117.z, _e126.z, 0.35)) + (_e126 * 0.1));
float _e141 = snow(q0_, ch_2);
float s_7 = clamp(((0.09 + (0.3 * k_2)) + cut_1), 0.0, 1.0);
vec3 _e150 = c_10;
c_10 = mix((_e150 * (0.9 + (0.25 * _e141))), vec3(((_e141 * _e141) * 1.05)), ((s_7 * s_7) * 0.95));
float _e167 = _group_0_binding_0_fs.time;
float hum = exp(-(pow(((fract((q0_.y - (_e167 * 0.13))) - 0.5) * 7.0), 2.0)));
vec3 _e180 = c_10;
c_10 = ((_e180 * (1.0 + (0.2 * hum))) + vec3((((0.1 * hum) * _e141) * (0.5 + k_2))));
vec3 _e194 = c_10;
return (_e194 * (1.0 - (0.92 * bar)));
}
vec3 lit_tube(vec2 p_11, vec2 half_5, vec2 at_2, float ch_3, float k_3, float cut_2, float power, float glare) {
vec3 c_11 = vec3(0.018, 0.021, 0.022);
vec2 _e8 = bulge(p_11, half_5);
vec2 q_14 = ((vec2(_e8.x, -(_e8.y)) * 0.5) + vec2(0.5));
if ((power > 0.02)) {
float open = lisse(0.0, 1.0, power);
vec2 z_1 = (vec2(0.5, 0.5) + ((q_14 - vec2(0.5)) / vec2(mix(0.6, 1.0, open), mix(0.02, 1.0, (open * open)))));
float in_1 = (step(abs((z_1.x - 0.5)), 0.5) * step(abs((z_1.y - 0.5)), 0.5));
vec3 _e57 = c_11;
vec3 _e63 = received(clamp(z_1, vec2(0.0), vec2(1.0)), ch_3, k_3, cut_2);
vec3 _e67 = phosphor(_e63, q_14, at_2, (half_5.y * 2.0));
c_11 = (_e57 + ((_e67 * in_1) * (1.0 + (2.0 * (1.0 - open)))));
}
float r_6 = length((_e8 * vec2(0.72, 0.72)));
vec3 _e82 = c_11;
c_11 = (_e82 * (1.0 - (0.42 * lisse(0.55, 1.05, r_6))));
vec2 g_3 = (p_11 / vec2(half_5.y));
float win = max((abs(((g_3.x + 0.62) + (0.1 * g_3.y))) - 0.2), (abs(((g_3.y - 0.52) - (0.12 * g_3.x))) - 0.22));
float cross_ = min(abs(((g_3.x + 0.62) + (0.1 * g_3.y))), abs(((g_3.y - 0.52) - (0.12 * g_3.x))));
vec3 _e132 = c_11;
c_11 = (_e132 + ((((vec3(0.55, 0.66, 0.8) * lisse(0.03, -0.02, win)) * lisse(0.01, 0.022, cross_)) * 0.055) * glare));
vec3 _e149 = c_11;
return (_e149 + (((vec3(0.8, 0.86, 0.92) * lisse(0.93, 1.03, max(abs(_e8.x), abs(_e8.y)))) * 0.05) * glare));
}
float rough() {
float _e3 = _group_0_binding_0_fs.up.z;
float _e11 = _group_0_binding_0_fs.up.y;
float _e18 = _group_0_binding_0_fs.ahead.y;
float _e22 = since();
float _e33 = _group_0_binding_0_fs.look.y;
return clamp((((((0.1 + (0.22 * _e3)) + (0.42 * _e11)) + (0.75 * _e18)) + (0.9 * exp((-(_e22) * 5.5)))) * _e33), 0.0, 1.6);
}
vec3 effect(View v_1) {
vec3 c_12 = vec3(0.0);
bool local_4 = false;
float _e10 = ratio();
float _e16 = _group_0_binding_0_fs.beat;
float _e22 = _group_0_binding_0_fs.look.y;
vec2 p_14 = ((vec2((v_1.uv0_.x - 0.5), (0.5 - v_1.uv0_.y)) * vec2(_e10, 1.0)) * (1.0 - ((0.006 * _e16) * _e22)));
float _e27 = ratio();
float k_7 = min(1.0, ((_e27 - 0.1) / 1.32));
vec2 half_6 = (vec2(0.54, 0.405) * k_7);
float side_3 = (0.13 * k_7);
vec2 e_3 = (p_14 - vec2((-(side_3) * 0.5), 0.012));
vec3 _e47 = mood(0.0);
vec3 glow_2 = (_e47 + vec3(0.06));
vec3 _e57 = parlor(p_14, e_3, half_6, side_3, ((-(half_6.y) * 1.115) + 0.004), glow_2);
c_12 = (_e57 * 1.35);
vec2 _e61 = bulge(e_3, half_6);
float _e62 = tube(_e61, half_6);
float _e63 = relay();
float cut_4 = max((1.0 - abs(((_e63 * 2.0) - 1.0))), 0.0);
if ((_e62 < 0.004)) {
vec3 _e75 = c_12;
vec2 _e79 = _group_0_binding_0_fs.size;
float _e82 = rough();
float _e88 = _group_0_binding_0_fs.look.z;
if (!((_e63 < 1.0))) {
float _e102 = _group_0_binding_0_fs.look.z;
local_4 = (_e102 > 1.0);
} else {
local_4 = true;
}
bool _e106 = local_4;
vec3 _e110 = lit_tube(e_3, half_6, (v_1.uv0_ * _e79), 0.0, (_e82 * 0.6), cut_4, (_e106 ? 1.0 : clamp((_e88 * 1.8), 0.0, 1.0)), 0.8);
float _e113 = covered(_e62);
c_12 = mix(_e75, (_e110 * 1.55), _e113);
}
vec3 _e115 = c_12;
return (_e115 + (((glow_2 * exp((-(max(_e62, 0.0)) * 9.0))) * 0.05) * step(0.0, _e62)));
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
float t_8 = _group_0_binding_0_fs.look.w;
float e_4 = ((t_8 * t_8) * (3.0 - (2.0 * t_8)));
float k_8 = sin((t_8 * 3.14159));
vec2 uv_8 = in_.uv;
float _e18 = _group_0_binding_0_fs.drift.w;
int kind_1 = ((t_8 < 1.0) ? int((_e18 + 0.5)) : -1);
q = uv_8;
if ((kind_1 == 1)) {
q = (((uv_8 - vec2(0.5)) * (1.0 + (0.5 * (1.0 - e_4)))) + vec2(0.5));
}
if ((kind_1 == 2)) {
vec2 _e44 = glitch(uv_8, k_8);
q = _e44;
}
vec2 _e45 = q;
vec3 _e46 = scene(_e45);
c = _e46;
if ((kind_1 >= 0)) {
vec2 _e50 = q;
vec3 _e62 = earlier(((kind_1 == 2) ? _e50 : uv_8), ((kind_1 == 1) ? (1.12 + (e_4 * 0.9)) : 1.12));
switch(kind_1) {
case 1: {
vec3 _e63 = c;
c = mix(_e62, _e63, lisse(0.35, 0.75, e_4));
break;
}
case 2: {
vec3 _e68 = c;
float _e70 = q.y;
float _e76 = _group_0_binding_0_fs.time;
float _e81 = hash(vec2(floor((_e70 * 18.0)), floor((_e76 * 16.0))));
vec4 _e86 = _group_0_binding_0_fs.accent;
c = (((_e81 < e_4) ? _e68 : _e62) + ((_e86.xyz * k_8) * 0.12));
break;
}
case 3: {
float _e92 = ratio();
float _e101 = _group_0_binding_0_fs.photo.w;
float _e104 = fbm((((uv_8 * vec2(_e92, 1.0)) * 5.0) + vec2(_e101)));
float n_4 = (_e104 * 1.15);
float d_4 = (((e_4 * 1.2) - 0.1) - n_4);
vec3 _e112 = c;
vec4 _e119 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e112, lisse(-0.01, 0.01, d_4)) + ((_e119.xyz * exp((-(abs(d_4)) * 45.0))) * 1.2));
break;
}
case 5: {
float x_4 = ((floor((uv_8.x * 56.0)) + 0.5) / 56.0);
float _e144 = band((abs(((x_4 * 2.0) - 1.0)) * 0.9));
float _e163 = hash(vec2((x_4 * 90.0), 2.0));
float d_5 = ((((uv_8.y - 1.06) + (e_4 * 1.16)) + (k_8 * ((0.5 * _e144) - 0.12))) + ((0.03 * k_8) * _e163));
vec3 _e166 = c;
float _e170 = _group_0_binding_0_fs.size.y;
vec3 _e176 = tint(x_4);
c = (mix(_e62, _e166, clamp((d_5 * _e170), 0.0, 1.0)) + (((_e176 * exp((-(abs(d_5)) * 70.0))) * k_8) * 0.9));
break;
}
case 4: {
float d_6 = ((((e_4 * 1.2) - 0.1) - (uv_8.x * 0.8)) - (uv_8.y * 0.2));
vec3 _e199 = c;
vec4 _e206 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e199, lisse(-0.02, 0.02, d_6)) + ((mix(_e206.xyz, vec3(1.0), 0.4) * exp((-(abs(d_6)) * 30.0))) * 0.8));
break;
}
case 6: {
break;
}
default: {
vec3 _e221 = c;
c = mix(_e62, _e221, e_4);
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
c = (_e223 + (_e224 * (_e242 ? e_4 : 1.0)));
vec3 _e247 = c;
float _e249 = vignette(uv_8, 0.35);
vec4 _e251 = dither((_e247 * _e249), uv_8);
_fs2p_location0 = _e251;
return;
}
