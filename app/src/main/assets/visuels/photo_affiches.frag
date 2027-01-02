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
struct Sheet {
vec2 at;
vec2 half_;
float lean;
float id;
float z;
float laid;
float fall;
float lift;
float corner;
};
struct Look {
float d;
vec2 q;
int kind;
float s;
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
float f_5 = (clamp(x, 0.0, 1.0) * 63.0);
uint i_6 = uint(f_5);
uint j = min((i_6 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_6 / 4u)][(i_6 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f_5));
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
vec2 i_7 = floor(p_1);
vec2 f_6 = fract(p_1);
vec2 s_4 = ((f_6 * f_6) * (vec2(3.0) - (2.0 * f_6)));
float _e10 = hash(i_7);
float _e15 = hash((i_7 + vec2(1.0, 0.0)));
float _e22 = hash((i_7 + vec2(0.0, 1.0)));
float _e27 = hash((i_7 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_4.x), mix(_e22, _e27, s_4.x), s_4.y);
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
Place place(vec2 uv_2, float aspect, float zoom, vec2 shift) {
bool local_2 = false;
vec2 p_9 = (((uv_2 - vec2(0.5)) / vec2(zoom)) + shift);
float _e10 = ratio();
if (!((aspect > _e10))) {
local_2 = (aspect < (_e10 * 0.62));
} else {
local_2 = true;
}
bool _e19 = local_2;
if (_e19) {
return Place((vec2(((p_9.x * _e10) / aspect), p_9.y) + vec2(0.5)), (1.0 / zoom));
}
return Place((vec2(p_9.x, ((p_9.y * aspect) / _e10)) + vec2(0.5)), ((aspect / _e10) / zoom));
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
vec3 c_2 = vec3(0.0);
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
vec2 p_10 = (uv_3 * vec2(_e12, 1.0));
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
vec2 q_9 = (((p_10 + vec2((uv_3.y * 0.1), 0.0)) * vec2((38.0 + (14.0 * k_2)), (1.3 + (0.2 * k_2)))) + vec2((k_2 * 7.0), (-(_e143) * (1.9 + (0.5 * k_2)))));
float _e153 = hash(floor(q_9));
vec2 f_7 = (fract(q_9) - vec2(0.5));
vec3 _e158 = c_2;
float _e184 = band(((_e153 - 0.72) / 0.28));
float _e191 = _group_0_binding_0_fs.beat;
c_2 = (_e158 + (((((vec3(0.75, 0.85, 1.0) * step(0.72, _e153)) * lisse(0.1, 0.0, abs(f_7.x))) * lisse(0.32, 0.0, abs(f_7.y))) * 0.16) * ((0.45 + (1.3 * _e184)) + (0.35 * _e191))));
continue;
}
vec2 _e197 = move;
float _e199 = n;
vec2 q_10 = (((p_10 + _e197) * _e199) + vec2((k_2 * 17.3)));
vec2 id_5 = floor(q_10);
float _e206 = hash(id_5);
if ((_e206 < ((kind == 2) ? 0.6 : 0.35))) {
continue;
}
float _e216 = hash((id_5 + vec2(4.0)));
vec2 o = ((vec2(_e206, _e216) - vec2(0.5)) * 0.6);
float _e229 = n;
float d_2 = (length(((fract(q_10) - vec2(0.5)) - o)) / _e229);
float _e231 = s;
float r_1 = (((_e231 * (0.5 + _e216)) * z) * push);
if ((d_2 > (r_1 * 9.0))) {
continue;
}
float v_2 = (lisse((r_1 * 1.3), (r_1 * 0.3), d_2) + (0.35 * exp(((-(d_2) / r_1) * 0.55))));
if ((kind == 4)) {
vec3 _e255 = c_2;
vec4 _e262 = _group_0_binding_0_fs.accent;
float _e267 = band(_e216);
c_2 = (_e255 + (((mix(vec3(1.0, 0.45, 0.12), _e262.xyz, 0.25) * v_2) * (0.5 + (1.2 * _e267))) * (0.3 + uv_3.y)));
} else {
if ((kind == 5)) {
vec3 _e280 = c_2;
vec4 _e283 = _group_0_binding_0_fs.accent;
float _e288 = _group_0_binding_0_fs.time;
float _e305 = band(_e216);
c_2 = (_e280 + (((_e283.xyz * v_2) * pow((0.5 + (0.5 * sin(((_e288 * (1.0 + (2.0 * _e216))) + (_e206 * 40.0))))), 3.0)) * (0.6 + (1.6 * _e305))));
} else {
vec3 _e312 = c_2;
float _e327 = band(_e216);
c_2 = (_e312 + (((vec3(1.0) * v_2) * ((kind == 2) ? 0.6 : 0.34)) * (0.5 + (((kind == 2) ? 0.8 : 1.3) * _e327))));
}
}
}
}
vec3 _e336 = c_2;
return _e336;
}
vec2 glitch(vec2 uv_4, float force) {
float _e4 = _group_0_binding_0_fs.time;
float t_1 = floor((_e4 * 14.0));
float _e11 = hash(vec2(t_1, 1.0));
float y = floor((uv_4.y * (8.0 + (30.0 * _e11))));
float _e19 = hash(vec2(y, t_1));
float _e29 = hash(vec2(y, (t_1 + 5.0)));
return (uv_4 + vec2(((((_e19 - 0.5) * step((1.0 - (0.5 * force)), _e29)) * 0.22) * force), 0.0));
}
vec3 tile(float i_1, vec2 q_2, float tall) {
int k_3 = (int((abs(i_1) + 0.5)) % 16);
float _e9 = px();
float l_2 = max((log2((_e9 / max(tall, 0.001))) + 10.0), 0.0);
float _e22 = _group_0_binding_0_fs.ground.y;
if ((float(k_3) >= _e22)) {
float a_6 = _group_0_binding_0_fs.photo.x;
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2((((q_2 - vec2(0.5)) * min(vec2((1.0 / a_6), a_6), vec2(1.0))) + vec2(0.5))), (l_2 + 1.0));
return _e45.xyz;
}
vec4 _e49 = textureLod(_group_1_binding_5_fs, vec3(q_2, k_3), l_2);
return _e49.xyz;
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
vec2 big(float a_2) {
float _e1 = ratio();
float y_1 = min(0.455, ((_e1 * 0.485) / a_2));
return vec2((y_1 * a_2), y_1);
}
Look peek(vec2 p_5, Sheet a_3) {
vec2 e = vec2(0.0);
float lean = 0.0;
float d_1 = 0.0;
bool local_3 = false;
bool local_4 = false;
e = (p_5 - a_3.at);
lean = a_3.lean;
if ((a_3.fall > 0.0)) {
float t_2 = a_3.fall;
vec2 _e11 = e;
e = (_e11 + vec2(((0.1 * sin(((t_2 * 2.6) + a_3.id))) * t_2), ((0.1 * t_2) + ((1.35 * t_2) * t_2))));
float _e28 = lean;
float _e32 = hash(vec2(a_3.id, 6.0));
lean = (_e28 + (((((_e32 - 0.5) * 2.2) * t_2) * t_2) + (0.1 * sin((t_2 * 8.0)))));
}
float reach = (length(a_3.half_) + 0.08);
vec2 _e50 = e;
vec2 _e51 = e;
if ((dot(_e50, _e51) > (reach * reach))) {
return Look(9.0, vec2(0.0), 1, 0.0);
}
float _e61 = lean;
mat2x2 _e62 = rot(_e61);
vec2 _e63 = e;
e = (_e62 * _e63);
float _e66 = e.x;
float _e68 = e.y;
vec2 q_11 = vec2(_e66, -(_e68));
float _e73 = box(q_11, a_3.half_, 0.0015);
d_1 = _e73;
if ((a_3.laid < 1.0)) {
float y_2 = (-(a_3.half_.y) + ((2.0 * a_3.half_.y) * a_3.laid));
float _e101 = box((q_11 - vec2(0.0, (y_2 + (0.016 * 0.6)))), vec2((a_3.half_.x * 1.01), 0.016), 0.004);
if ((_e101 < 0.0)) {
local_3 = (a_3.laid > 0.0);
} else {
local_3 = false;
}
bool _e110 = local_3;
if (_e110) {
return Look(_e101, vec2(0.5, clamp(((((q_11.y - y_2) / 0.016) * 0.5) + 0.2), 0.0, 1.0)), 3, 0.0);
}
float _e126 = d_1;
d_1 = max(_e126, (q_11.y - y_2));
float _e130 = d_1;
return Look(_e130, (((q_11 / a_3.half_) * 0.5) + vec2(0.5)), 1, 0.0);
}
if ((a_3.lift > 0.004)) {
vec2 c_8 = (vec2(((a_3.corner < 0.5) ? -1.0 : 1.0), ((fract((a_3.corner * 2.0)) < 0.35) ? 1.0 : -1.0)) * a_3.half_);
vec2 n_2 = normalize((-(c_8) * vec2(1.0, (0.75 + (0.5 * a_3.corner)))));
float s_5 = (dot((q_11 - c_8), n_2) - a_3.lift);
if ((s_5 < 0.0)) {
float _e178 = d_1;
return Look(max(_e178, -(s_5)), (((q_11 / a_3.half_) * 0.5) + vec2(0.5)), 1, 0.0);
}
vec2 m = (q_11 - ((2.0 * s_5) * n_2));
float _e197 = box(m, a_3.half_, 0.0015);
if ((_e197 < 0.0)) {
local_4 = (s_5 < (a_3.lift * 1.02));
} else {
local_4 = false;
}
bool _e207 = local_4;
if (_e207) {
return Look(max(_e197, -(s_5)), (((m / a_3.half_) * 0.5) + vec2(0.5)), 2, (s_5 / a_3.lift));
}
float _e221 = d_1;
return Look(_e221, (((q_11 / a_3.half_) * 0.5) + vec2(0.5)), 1, (lisse(0.045, 0.0, max(_e197, 0.0)) * step(s_5, ((a_3.lift * 1.02) + 0.045))));
}
float _e243 = d_1;
return Look(_e243, (((q_11 / a_3.half_) * 0.5) + vec2(0.5)), 1, 0.0);
}
vec2 place_of(vec2 p_6, float row0_, int i_2) {
float row = (row0_ + float((i_2 / 2)));
float odd = (0.5 * float((int(abs(row)) % 2)));
return vec2((ceil((((p_6.x / 0.355) - odd) - 0.69)) + float((i_2 % 2))), row);
}
bool changing(vec2 id, bool falls) {
bool local_5 = false;
bool local_6 = false;
vec2 _e7 = hash2_(((id * 1.7) + vec2(3.0)));
float _e11 = _group_0_binding_0_fs.eye.x;
float n_3 = ((_e11 + floor((_e7.x * 7.0))) + 70.0);
float turn_1 = floor((n_3 / 7.0));
if (((n_3 - (7.0 * turn_1)) < 0.5)) {
if (!(!(falls))) {
vec2 _e40 = hash2_((vec2((turn_1 - 1.0), (_e7.y * 40.0)) + id));
local_6 = (_e40.y > 0.52);
} else {
local_6 = true;
}
bool _e45 = local_6;
local_5 = _e45;
} else {
local_5 = false;
}
bool _e47 = local_5;
return _e47;
}
Sheet slot(vec2 id_1, bool old) {
Sheet s_1 = Sheet(vec2(0.0), vec2(0.0), 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0);
bool local_7 = false;
vec2 _e7 = hash2_(((id_1 * 1.7) + vec2(3.0)));
vec2 _e13 = hash2_(((id_1 * 2.3) + vec2(11.0)));
float _e17 = _group_0_binding_0_fs.eye.x;
float n_4 = ((_e17 + floor((_e7.x * 7.0))) + 70.0);
float age_1 = (n_4 - (7.0 * floor((n_4 / 7.0))));
float turn_2 = (floor((n_4 / 7.0)) - (old ? 1.0 : 0.0));
float who = (((1100.0 + (turn_2 * 3.0)) + (4.0 * id_1.x)) + (5.0 * id_1.y));
vec2 _e55 = hash2_((vec2(turn_2, (_e7.y * 40.0)) + id_1));
vec2 at_1 = vec2((((id_1.x + (0.5 * float((int(abs(id_1.y)) % 2)))) * 0.355) + ((_e55.x - 0.5) * 0.05)), (((id_1.y * 0.475) + 0.235) + ((_e55.y - 0.5) * 0.05)));
vec2 half_2 = (vec2(0.182, 0.26) * (0.9 + (0.2 * _e55.x)));
bool torn = (_e55.y > 0.52);
s_1 = Sheet(at_1, half_2, ((_e55.x - 0.5) * 0.1), who, ((-(age_1) * 2.0) + _e7.y), 9.0, 0.0, 0.0, _e55.x);
float _e114 = since();
if (old) {
float _e116 = s_1.z;
s_1.z = (_e116 - 14.0);
if ((age_1 < 0.5)) {
local_7 = torn;
} else {
local_7 = false;
}
bool _e124 = local_7;
if (_e124) {
s_1.fall = max((_e114 - 0.05), 0.001);
float _e131 = s_1.z;
s_1.z = (_e131 + 40.0);
}
Sheet _e134 = s_1;
return _e134;
}
if ((age_1 < 0.5)) {
float start = (torn ? 0.55 : 0.0);
s_1.laid = clamp(((_e114 - start) / 0.62), 0.0, 1.0);
float _e148 = s_1.laid;
if ((_e148 >= 1.0)) {
s_1.laid = (((1.0 + _e114) - start) - 0.62);
}
float _e158 = s_1.z;
s_1.z = (_e158 + 20.0);
} else {
float _e163 = _group_0_binding_0_fs.time;
float wind = (0.5 + (0.5 * sin(((_e163 * 2.1) + (_e7.x * 30.0)))));
float _e195 = _group_0_binding_0_fs.up.x;
float _e201 = _group_0_binding_0_fs.look.y;
s_1.lift = (((max((age_1 - 2.5), 0.0) * 0.02) * (0.75 + (0.5 * _e55.y))) + ((step(2.5, age_1) * ((0.012 * wind) + ((0.03 * _e195) * _e201))) * (0.4 + (0.2 * age_1))));
}
Sheet _e211 = s_1;
return _e211;
}
vec3 paper(vec3 c_3, vec2 q_3, float id_2, vec2 half_1, float wet) {
vec3 s_2 = vec3(0.0);
vec2 e_1 = ((q_3 * half_1) * 2.0);
float _e16 = noise(((e_1 * vec2(14.0, 5.0)) + vec2((id_2 * 7.0))));
float _e27 = noise(((e_1 * 4.0) + vec2(id_2)));
float crease = (lisse(0.035, 0.0, abs((_e16 - 0.5))) * step(0.45, _e27));
float _e37 = noise(((e_1 * 26.0) + vec2((id_2 * 3.0))));
s_2 = (((c_3 * (0.9 + (0.14 * _e37))) * (1.0 - (0.16 * crease))) + vec3(((0.07 * crease) * lisse(0.47, 0.5, _e16))));
float folds = min((((abs((fract(((q_3.y * 2.0) + 0.5)) - 0.5)) / 2.0) * half_1.y) * 2.0), ((abs((q_3.x - 0.5)) * half_1.x) * 2.0));
vec3 _e81 = s_2;
s_2 = (_e81 * (1.0 - (0.1 * exp((-(folds) * 420.0)))));
vec3 _e91 = s_2;
float _e106 = noise(((e_1 * vec2(9.0, 60.0)) + vec2(id_2)));
s_2 = ((_e91 * (1.0 - (0.18 * wet))) + ((vec3(0.3) * wet) * lisse(0.62, 0.8, _e106)));
vec3 _e112 = s_2;
return (_e112 * (0.9 + (0.1 * lisse(0.0, 0.03, min((min(q_3.x, (1.0 - q_3.x)) * half_1.x), (min(q_3.y, (1.0 - q_3.y)) * half_1.y))))));
}
vec3 sheet(vec2 q_4, float id_3, float f_3) {
vec3 c_4 = vec3(0.0);
if ((id_3 < 4000.0)) {
vec2 e_2 = ((abs((q_4 - vec2(0.5))) * vec2(0.7, 1.0)) * 2.0);
vec3 _e28 = tile(id_3, ((((q_4 - vec2(0.5)) * vec2(0.7, 1.0)) * 1.05) + vec2(0.5)), 0.52);
return mix(_e28, vec3(0.92, 0.9, 0.85), step(0.95, max(((e_2.x / 0.7) * 0.985), e_2.y)));
}
bool on = (id_3 > 5000.5);
float _e48 = _group_0_binding_0_fs.photo.y;
float _e52 = _group_0_binding_0_fs.photo.x;
float a_7 = (on ? _e52 : _e48);
vec2 _e54 = big(a_7);
vec2 rim = (vec2(0.014) / _e54);
vec2 z_1 = ((q_4 - (rim * 0.5)) / (vec2(1.0) - rim));
float k_4 = (0.5 / _e54.y);
if (on) {
float _e74 = lod(vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)), k_4);
vec4 _e75 = textureLod(_group_1_binding_0_fs, vec2(z_1), _e74);
c_4 = _e75.xyz;
} else {
float _e82 = lod(vec2(uvec2(textureSize(_group_1_binding_1_fs, 0).xy)), k_4);
vec4 _e83 = textureLod(_group_1_binding_1_fs, vec2(z_1), _e82);
c_4 = _e83.xyz;
}
float e_3 = max(abs((z_1.x - 0.5)), abs((z_1.y - 0.5)));
vec3 _e94 = c_4;
return mix((_e94 * 1.06), vec3(0.95, 0.94, 0.9), lisse(0.4995, 0.5005, e_3));
}
vec3 face_of(Look l_1, Sheet a_4, float f_4) {
if ((l_1.kind == 3)) {
float y_3 = l_1.q.y;
return (vec3(0.86, 0.83, 0.76) * (0.45 + (0.75 * sin((clamp(y_3, 0.0, 1.0) * 3.14159)))));
}
if ((l_1.kind == 2)) {
float k_5 = clamp(l_1.s, 0.0, 1.0);
float _e52 = noise((l_1.q * 80.0));
return ((vec3(0.8, 0.77, 0.7) * ((0.5 + (0.62 * sin(((3.14159 * pow(k_5, 0.45)) * 0.86)))) + (0.1 * k_5))) * (0.94 + (0.08 * _e52)));
}
float age_2 = clamp(((a_4.laid - 1.0) * 0.4), 0.0, 1.0);
vec3 _e73 = sheet(l_1.q, a_4.id, ((f_4 / a_4.half_.y) * 0.5));
vec3 _e81 = paper(_e73, l_1.q, a_4.id, a_4.half_, exp((-(age_2) * 6.0)));
return (_e81 * (1.0 - (0.45 * l_1.s)));
}
vec3 bricks(vec2 p_7) {
vec3 c_5 = vec3(0.0);
vec2 v_3 = (p_7 * vec2(8.6, 25.0));
float row_1 = floor(v_3.y);
vec2 q_12 = vec2((v_3.x + (0.5 * (row_1 - (2.0 * floor((row_1 * 0.5)))))), v_3.y);
vec2 id_6 = vec2(floor(q_12.x), row_1);
vec2 e_4 = abs((fract(q_12) - vec2(0.5)));
vec2 _e27 = hash2_(id_6);
float joint = lisse(0.455, 0.49, max((e_4.x + 0.03), (e_4.y + 0.0)));
float _e52 = noise((p_7 * vec2(70.0, 110.0)));
c_5 = ((mix(vec3(0.36, 0.17, 0.125), vec3(0.47, 0.25, 0.18), _e27.x) * (0.78 + (0.34 * _e52))) * (0.88 + (0.2 * _e27.y)));
vec3 _e65 = c_5;
float _e72 = noise((p_7 * 160.0));
c_5 = mix(_e65, (vec3(0.42, 0.39, 0.36) * (0.8 + (0.3 * _e72))), joint);
float _e84 = fbm(((p_7 * 2.4) + vec2(7.0)));
float plaster = lisse(0.52, 0.56, _e84);
vec3 _e88 = c_5;
float _e95 = noise((p_7 * 45.0));
c_5 = mix(_e88, (vec3(0.5, 0.48, 0.45) * (0.82 + (0.25 * _e95))), (plaster * 0.85));
float _e111 = noise(((p_7 * vec2(7.0, 5.0)) + vec2(31.0)));
float _e114 = noise((p_7 * 60.0));
float scrap = lisse(0.605, 0.615, (_e111 + (0.1 * _e114)));
vec3 _e121 = c_5;
float _e130 = noise((p_7 * vec2(200.0, 30.0)));
c_5 = mix(_e121, (vec3(0.66, 0.62, 0.54) * (0.85 + (0.2 * _e130))), (scrap * 0.8));
vec3 _e139 = c_5;
float _e147 = noise(vec2((p_7.x * 26.0), (p_7.y * 1.4)));
return (_e139 * (0.8 + (0.28 * _e147)));
}
vec3 street(vec2 p_8) {
Look top = Look(9.0, vec2(0.0), 0, 0.0);
Look next = Look(0.0, vec2(0.0), 0, 0.0);
Sheet a_5 = Sheet(vec2(0.0), vec2(1.0), 0.0, 0.0, -99.0, 9.0, 0.0, 0.0, 0.0);
Sheet b = Sheet(vec2(0.0), vec2(0.0), 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0);
vec2 over[4] = vec2[4](vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0));
bool local_8 = false;
vec2 found[6] = vec2[6](vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0), vec2(0.0));
int many = 0;
int i_3 = 0;
bool local_9 = false;
int i_4 = 0;
vec2 id_4 = vec2(0.0);
float shade = 0.0;
int i_5 = 0;
bool local_10 = false;
vec3 c_6 = vec3(0.0);
vec3 light = vec3(0.0);
float _e1 = px();
Look _e9 = top;
next = _e9;
Sheet _e24 = a_5;
b = _e24;
float row0_1 = ceil(((p_8.y - 0.565) / 0.475));
float _e33 = since();
bool fresh = (_e33 < 1.3);
if (fresh) {
float _e38 = since();
local_8 = (_e38 > 0.25);
} else {
local_8 = false;
}
bool _e42 = local_8;
int count = (fresh ? (_e42 ? 14 : 8) : 4);
if (fresh) {
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e76 = i_3;
i_3 = (_e76 + 1);
}
loop_init_2 = false;
int _e53 = i_3;
if ((_e53 < (count - 4))) {
} else {
break;
}
{
int _e57 = i_3;
vec2 _e58 = place_of(p_8, row0_1, _e57);
int _e59 = many;
if ((_e59 < 6)) {
int _e64 = i_3;
bool _e67 = changing(_e58, (_e64 > 3));
local_9 = _e67;
} else {
local_9 = false;
}
bool _e69 = local_9;
if (_e69) {
int _e70 = many;
found[_e70] = _e58;
int _e73 = many;
many = (_e73 + 1);
}
}
}
}
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e130 = i_4;
i_4 = (_e130 + 1);
}
loop_init_3 = false;
int _e80 = i_4;
int _e81 = many;
if ((_e80 < (4 + _e81))) {
} else {
break;
}
{
int _e85 = i_4;
bool old_2 = (_e85 > 3);
id_4 = vec2(0.0);
if (old_2) {
int _e90 = i_4;
vec2 _e94 = found[(_e90 - 4)];
id_4 = _e94;
} else {
int _e95 = i_4;
vec2 _e96 = place_of(p_8, row0_1, _e95);
id_4 = _e96;
}
vec2 _e97 = id_4;
Sheet _e98 = slot(_e97, old_2);
if ((_e98.laid <= 0.0)) {
if (!(old_2)) {
int _e103 = i_4;
over[_e103] = vec2(-99.0, 9.0);
}
continue;
}
Look _e108 = peek(p_8, _e98);
if (!(old_2)) {
int _e110 = i_4;
over[_e110] = vec2(_e98.z, _e108.d);
}
if ((_e108.d < (_e1 * 0.6))) {
float _e121 = a_5.z;
if ((_e98.z > _e121)) {
Sheet _e123 = a_5;
b = _e123;
Look _e124 = top;
next = _e124;
a_5 = _e98;
top = _e108;
} else {
float _e127 = b.z;
if ((_e98.z > _e127)) {
b = _e98;
next = _e108;
}
}
}
}
}
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e160 = i_5;
i_5 = (_e160 + 1);
}
loop_init_4 = false;
int _e136 = i_5;
if ((_e136 < 4)) {
} else {
break;
}
{
int _e139 = i_5;
float _e142 = over[_e139].x;
float _e144 = a_5.z;
if ((_e142 > (_e144 + 0.01))) {
float _e148 = shade;
int _e149 = i_5;
float _e152 = over[_e149].y;
shade = max(_e148, (lisse(0.022, 0.0, _e152) * 0.42));
}
}
}
float _e163 = a_5.z;
if ((_e163 > -90.0)) {
float _e169 = top.d;
local_10 = (_e169 < -(_e1));
} else {
local_10 = false;
}
bool full = local_10;
if (!(full)) {
float _e179 = b.z;
if ((_e179 > -90.0)) {
Look _e182 = next;
Sheet _e183 = b;
vec3 _e184 = face_of(_e182, _e183, _e1);
c_6 = _e184;
float _e186 = next.d;
if ((_e186 > -(_e1))) {
vec3 _e189 = bricks(p_8);
vec3 _e190 = c_6;
float _e192 = next.d;
float _e193 = covered(_e192);
c_6 = mix(_e189, _e190, _e193);
}
} else {
vec3 _e195 = bricks(p_8);
c_6 = _e195;
}
}
float _e197 = a_5.z;
if ((_e197 > -90.0)) {
vec3 _e200 = c_6;
Look _e201 = top;
Sheet _e202 = a_5;
vec3 _e203 = face_of(_e201, _e202, _e1);
float _e205 = top.d;
float _e206 = covered(_e205);
c_6 = mix(_e200, _e203, (full ? 1.0 : _e206));
}
vec3 _e210 = c_6;
float _e211 = shade;
c_6 = (_e210 * (1.0 - _e211));
vec2 lamp = (p_8 - vec2(-0.3, 0.62));
float _e235 = _group_0_binding_0_fs.beat;
light = (vec3(0.2, 0.22, 0.32) + ((vec3(1.1, 0.88000005, 0.59400004) * exp((-(dot(lamp, lamp)) * 1.15))) * (0.9 + (0.12 * _e235))));
vec3 _e243 = light;
vec4 _e246 = _group_0_binding_0_fs.accent;
vec4 _e250 = _group_0_binding_0_fs.second;
float _e254 = _group_0_binding_0_fs.time;
float _e265 = ratio();
float _e279 = _group_0_binding_0_fs.energy;
light = (_e243 + (((mix(_e246.xyz, _e250.xyz, (0.5 + (0.5 * sin((_e254 * 0.4))))) * 0.3) * exp((-(length((p_8 - vec2((_e265 * 0.45), -0.35)))) * 1.8))) * (0.5 + (0.8 * _e279))));
float _e288 = _group_0_binding_0_fs.time;
float _e296 = ratio();
float car = (((fract((_e288 * 0.045)) * 3.0) - 1.0) * _e296);
vec3 _e298 = light;
light = (_e298 + (vec3(0.42749998, 0.43199998, 0.45) * exp(-(pow((((p_8.x + (p_8.y * 0.35)) - car) * 2.6), 2.0)))));
vec3 _e317 = c_6;
vec3 _e318 = light;
return ((_e317 * _e318) * 1.15);
}
vec3 effect(View v_1) {
bool local_11 = false;
Sheet s_3 = Sheet(vec2(0.0), vec2(0.0), 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0);
Sheet old_1 = Sheet(vec2(0.0), vec2(0.0), 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0);
bool local_12 = false;
bool local_13 = false;
bool local_14 = false;
vec3 c_7 = vec3(0.0);
bool local_15 = false;
float _e10 = ratio();
vec2 p_11 = (vec2((v_1.uv0_.x - 0.5), (0.5 - v_1.uv0_.y)) * vec2(_e10, 1.0));
float _e14 = px();
float _e18 = _group_0_binding_0_fs.look.w;
float _e24 = _group_0_binding_0_fs.look.w;
if ((_e24 < 1.0)) {
float _e32 = _group_0_binding_0_fs.drift.w;
local_11 = (_e32 > 5.5);
} else {
local_11 = false;
}
bool _e36 = local_11;
float t_3 = (_e36 ? (_e18 * 2.2) : 9.0);
float _e42 = _group_0_binding_0_fs.photo.w;
bool falls_1 = (fract((_e42 * 0.5)) < 0.25);
float _e51 = _group_0_binding_0_fs.photo.w;
float _e55 = _group_0_binding_0_fs.photo.w;
float sway = (((_e51 - (4.0 * floor((_e55 * 0.25)))) - 1.5) * 0.008);
float _e71 = _group_0_binding_0_fs.photo.x;
vec2 _e72 = big(_e71);
s_3 = Sheet(vec2(0.0), _e72, sway, 5001.0, 50.0, 9.0, 0.0, 0.0, 0.8);
float _e86 = _group_0_binding_0_fs.photo.y;
vec2 _e87 = big(_e86);
old_1 = Sheet(vec2(0.0), _e87, -(sway), 5000.0, 40.0, 9.0, 0.0, 0.0, 0.8);
float start_1 = (falls_1 ? 0.75 : 0.05);
if ((t_3 < 9.0)) {
s_3.laid = clamp(((t_3 - start_1) / 1.25), 0.0, 1.0);
float _e110 = s_3.laid;
if ((_e110 >= 1.0)) {
s_3.laid = ((1.0 + t_3) - start_1);
}
if (falls_1) {
old_1.fall = max(t_3, 0.001);
}
} else {
float _e123 = _group_0_binding_0_fs.look.z;
if ((_e123 < 1.4)) {
float _e131 = _group_0_binding_0_fs.eye.w;
local_12 = (_e131 < 0.5);
} else {
local_12 = false;
}
bool _e135 = local_12;
if (_e135) {
float _e140 = _group_0_binding_0_fs.look.z;
s_3.laid = (1.0 + _e140);
}
}
float _e147 = _group_0_binding_0_fs.up.x;
float _e153 = _group_0_binding_0_fs.look.y;
float _e160 = _group_0_binding_0_fs.look.z;
s_3.lift = ((0.03 + ((0.05 * _e147) * _e153)) * lisse(1.5, 4.0, _e160));
float _e169 = _group_0_binding_0_fs.photo.w;
s_3.corner = ((fract((_e169 * 0.31)) * 0.98) + 0.01);
float _e179 = _group_0_binding_0_fs.beat;
float light_1 = ((0.86 + (0.1 * _e179)) + (0.1 * exp(-(dot((p_11 - vec2(-0.2, 0.35)), (p_11 - vec2(-0.2, 0.35)))))));
Sheet _e198 = s_3;
Look _e199 = peek(p_11, _e198);
float _e201 = s_3.laid;
if ((_e201 > 0.0)) {
local_13 = (_e199.d < -(_e14));
} else {
local_13 = false;
}
bool _e210 = local_13;
if (_e210) {
local_14 = (_e199.kind == 1);
} else {
local_14 = false;
}
bool hidden = local_14;
if (!(hidden)) {
vec3 _e222 = street(p_11);
c_7 = _e222;
}
if ((t_3 < 2.2)) {
local_15 = !(hidden);
} else {
local_15 = false;
}
bool _e229 = local_15;
if (_e229) {
Sheet _e230 = old_1;
Look _e231 = peek(p_11, _e230);
vec3 _e232 = c_7;
c_7 = (_e232 * (1.0 - (0.5 * lisse(0.035, 0.0, _e231.d))));
vec3 _e242 = c_7;
Sheet _e243 = old_1;
vec3 _e244 = face_of(_e231, _e243, _e14);
float _e247 = covered(_e231.d);
c_7 = mix(_e242, (_e244 * light_1), _e247);
}
float _e250 = s_3.laid;
if ((_e250 > 0.0)) {
vec3 _e253 = c_7;
c_7 = (_e253 * (1.0 - (0.5 * lisse(0.035, 0.0, _e199.d))));
vec3 _e263 = c_7;
Sheet _e264 = s_3;
vec3 _e265 = face_of(_e199, _e264, _e14);
float _e268 = covered(_e199.d);
c_7 = mix(_e263, (_e265 * light_1), _e268);
}
vec3 _e270 = c_7;
return _e270;
}
vec3 scene(vec2 uv_6) {
View _e1 = view(uv_6, uv_6);
vec3 _e2 = effect(_e1);
return _e2;
}
vec3 earlier(vec2 uv_7, float zoom_1) {
float _e5 = _group_0_binding_0_fs.ground.w;
if ((_e5 > 0.5)) {
vec2 q_13 = ((((uv_7 - vec2(0.5)) * 1.12) / vec2(zoom_1)) + vec2(0.5));
vec4 _e21 = textureLod(_group_1_binding_1_fs, vec2(q_13), 0.0);
float _e24 = vignette(q_13, 0.35);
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
float e_5 = ((t_4 * t_4) * (3.0 - (2.0 * t_4)));
float k_6 = sin((t_4 * 3.14159));
vec2 uv_8 = in_.uv;
float _e18 = _group_0_binding_0_fs.drift.w;
int kind_1 = ((t_4 < 1.0) ? int((_e18 + 0.5)) : -1);
q = uv_8;
if ((kind_1 == 1)) {
q = (((uv_8 - vec2(0.5)) * (1.0 + (0.5 * (1.0 - e_5)))) + vec2(0.5));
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
vec3 _e62 = earlier(((kind_1 == 2) ? _e50 : uv_8), ((kind_1 == 1) ? (1.12 + (e_5 * 0.9)) : 1.12));
switch(kind_1) {
case 1: {
vec3 _e63 = c;
c = mix(_e62, _e63, lisse(0.35, 0.75, e_5));
break;
}
case 2: {
vec3 _e68 = c;
float _e70 = q.y;
float _e76 = _group_0_binding_0_fs.time;
float _e81 = hash(vec2(floor((_e70 * 18.0)), floor((_e76 * 16.0))));
vec4 _e86 = _group_0_binding_0_fs.accent;
c = (((_e81 < e_5) ? _e68 : _e62) + ((_e86.xyz * k_6) * 0.12));
break;
}
case 3: {
float _e92 = ratio();
float _e101 = _group_0_binding_0_fs.photo.w;
float _e104 = fbm((((uv_8 * vec2(_e92, 1.0)) * 5.0) + vec2(_e101)));
float n_5 = (_e104 * 1.15);
float d_3 = (((e_5 * 1.2) - 0.1) - n_5);
vec3 _e112 = c;
vec4 _e119 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e112, lisse(-0.01, 0.01, d_3)) + ((_e119.xyz * exp((-(abs(d_3)) * 45.0))) * 1.2));
break;
}
case 5: {
float x_1 = ((floor((uv_8.x * 56.0)) + 0.5) / 56.0);
float _e144 = band((abs(((x_1 * 2.0) - 1.0)) * 0.9));
float _e163 = hash(vec2((x_1 * 90.0), 2.0));
float d_4 = ((((uv_8.y - 1.06) + (e_5 * 1.16)) + (k_6 * ((0.5 * _e144) - 0.12))) + ((0.03 * k_6) * _e163));
vec3 _e166 = c;
float _e170 = _group_0_binding_0_fs.size.y;
vec3 _e176 = tint(x_1);
c = (mix(_e62, _e166, clamp((d_4 * _e170), 0.0, 1.0)) + (((_e176 * exp((-(abs(d_4)) * 70.0))) * k_6) * 0.9));
break;
}
case 4: {
float d_5 = ((((e_5 * 1.2) - 0.1) - (uv_8.x * 0.8)) - (uv_8.y * 0.2));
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
c = mix(_e62, _e221, e_5);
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
c = (_e223 + (_e224 * (_e242 ? e_5 : 1.0)));
vec3 _e247 = c;
float _e249 = vignette(uv_8, 0.35);
vec4 _e251 = dither((_e247 * _e249), uv_8);
_fs2p_location0 = _e251;
return;
}
