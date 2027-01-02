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
uniform highp sampler2D _group_1_binding_4_fs;
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f_4 = (clamp(x, 0.0, 1.0) * 63.0);
uint i_1 = uint(f_4);
uint j = min((i_1 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_1 / 4u)][(i_1 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f_4));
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
vec2 i_2 = floor(p_1);
vec2 f_5 = fract(p_1);
vec2 s_1 = ((f_5 * f_5) * (vec2(3.0) - (2.0 * f_5)));
float _e10 = hash(i_2);
float _e15 = hash((i_2 + vec2(1.0, 0.0)));
float _e22 = hash((i_2 + vec2(0.0, 1.0)));
float _e27 = hash((i_2 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_1.x), mix(_e22, _e27, s_1.x), s_1.y);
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
float box(vec2 p_3, vec2 half_, float r) {
vec2 q_4 = ((abs(p_3) - half_) + vec2(r));
return ((length(max(q_4, vec2(0.0))) + min(max(q_4.x, q_4.y), 0.0)) - r);
}
float covered(float d) {
float _e4 = _group_0_binding_0_fs.size.y;
return clamp((0.5 - (d * _e4)), 0.0, 1.0);
}
float slip(float a_1, float b, float x_1) {
float t_3 = clamp(((x_1 - a_1) / (b - a_1)), 0.0, 1.0);
return ((t_3 * t_3) * (3.0 - (2.0 * t_3)));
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
vec2 q_5 = clamp(at.q, vec2(0.0), vec2(1.0));
vec4 _e10 = textureLod(_group_1_binding_2_fs, vec2(q_5), 0.0);
f = _e10;
float _e13 = f.x;
float _e19 = _group_0_binding_0_fs.photo.x;
f.x = (_e13 + length(((at.q - q_5) * vec2(_e19, 1.0))));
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
vec2 q_6 = (((p_11 + vec2((uv_3.y * 0.1), 0.0)) * vec2((38.0 + (14.0 * k_2)), (1.3 + (0.2 * k_2)))) + vec2((k_2 * 7.0), (-(_e143) * (1.9 + (0.5 * k_2)))));
float _e153 = hash(floor(q_6));
vec2 f_6 = (fract(q_6) - vec2(0.5));
vec3 _e158 = c_2;
float _e184 = band(((_e153 - 0.72) / 0.28));
float _e191 = _group_0_binding_0_fs.beat;
c_2 = (_e158 + (((((vec3(0.75, 0.85, 1.0) * step(0.72, _e153)) * lisse(0.1, 0.0, abs(f_6.x))) * lisse(0.32, 0.0, abs(f_6.y))) * 0.16) * ((0.45 + (1.3 * _e184)) + (0.35 * _e191))));
continue;
}
vec2 _e197 = move;
float _e199 = n;
vec2 q_7 = (((p_11 + _e197) * _e199) + vec2((k_2 * 17.3)));
vec2 id = floor(q_7);
float _e206 = hash(id);
if ((_e206 < ((kind == 2) ? 0.6 : 0.35))) {
continue;
}
float _e216 = hash((id + vec2(4.0)));
vec2 o = ((vec2(_e206, _e216) - vec2(0.5)) * 0.6);
float _e229 = n;
float d_1 = (length(((fract(q_7) - vec2(0.5)) - o)) / _e229);
float _e231 = s;
float r_1 = (((_e231 * (0.5 + _e216)) * z) * push);
if ((d_1 > (r_1 * 9.0))) {
continue;
}
float v_2 = (lisse((r_1 * 1.3), (r_1 * 0.3), d_1) + (0.35 * exp(((-(d_1) / r_1) * 0.55))));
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
float t_4 = floor((_e4 * 14.0));
float _e11 = hash(vec2(t_4, 1.0));
float y = floor((uv_4.y * (8.0 + (30.0 * _e11))));
float _e19 = hash(vec2(y, t_4));
float _e29 = hash(vec2(y, (t_4 + 5.0)));
return (uv_4 + vec2(((((_e19 - 0.5) * step((1.0 - (0.5 * force)), _e29)) * 0.22) * force), 0.0));
}
vec3 cut(highp sampler2D t_1, float a_2, vec2 q_2, float shape, vec2 mid, float span, float tall) {
vec2 cut_1 = (vec2(min((shape / a_2), 1.0), min((a_2 / shape), 1.0)) * span);
vec2 at_1 = (clamp(mid, (cut_1 * 0.5), (vec2(1.0) - (cut_1 * 0.5))) + (q_2 * cut_1));
float _e32 = lod(vec2(uvec2(textureSize(t_1, 0).xy)), (cut_1.y / max(tall, 0.001)));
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
vec3 paper(vec2 p_4) {
float _e5 = noise((p_4 * vec2(420.0, 90.0)));
float _e15 = noise(((p_4 * vec2(110.0, 380.0)) + vec2(7.0)));
float fibre = ((_e5 * 0.5) + (_e15 * 0.5));
float _e29 = noise((p_4 * 6.0));
return (vec3(0.875, 0.85, 0.79) * ((0.94 + (0.09 * fibre)) + (0.05 * (_e29 - 0.5))));
}
vec3 sheet(highp sampler2D t_2, float a_3, vec2 p_5) {
vec2 half_1 = vec2(0.0);
float _e3 = ratio();
half_1 = vec2(((_e3 * 0.5) - 0.026), 0.474);
float _e12 = half_1.x;
float _e14 = half_1.y;
float full = (_e12 / _e14);
float _e18 = half_1.x;
float _e20 = half_1.y;
half_1.x = min(_e18, (_e20 * ((a_3 < (full * 0.72)) ? a_3 : 9.0)));
float _e30 = half_1.y;
float _e32 = half_1.x;
half_1.y = min(_e30, (_e32 / ((a_3 > (full * 1.45)) ? a_3 : 0.01)));
vec2 o_1 = (p_5 - vec2((_e3 * 0.5), 0.5));
vec2 _e45 = half_1;
float _e47 = box(o_1, _e45, 0.003);
float _e51 = _group_0_binding_0_fs.up.x;
float _e56 = _group_0_binding_0_fs.bass;
float _e63 = _group_0_binding_0_fs.look.y;
float beat = (1.0 - (((0.028 * _e51) + (0.018 * _e56)) * _e63));
if ((_e47 > 0.012)) {
vec3 _e69 = paper(p_5);
return _e69;
}
vec2 _e70 = half_1;
float _e75 = half_1.x;
float _e77 = half_1.y;
float _e82 = half_1.y;
vec3 _e85 = cut(t_2, a_3, ((o_1 / _e70) * 0.5), (_e75 / _e77), vec2(0.5), beat, (_e82 * 2.0));
vec3 _e86 = paper(p_5);
float _e98 = covered(_e47);
return mix((_e86 * (1.0 - (0.3 * exp((-(max(_e47, 0.0)) * 420.0))))), _e85, _e98);
}
vec3 next_sheet(vec2 p_6) {
float _e5 = _group_0_binding_0_fs.ground.x;
vec3 _e6 = sheet(_group_1_binding_4_fs, _e5, p_6);
float _e10 = _group_0_binding_0_fs.ground.z;
if ((_e10 >= 1.0)) {
return _e6;
}
vec3 _e13 = paper(p_6);
float _e19 = _group_0_binding_0_fs.ground.z;
return mix((_e13 * 0.8), _e6, _e19);
}
float lamp(vec2 p_7) {
float _e1 = ratio();
float _e9 = _group_0_binding_0_fs.time;
float g = ((p_7.x + (0.35 * p_7.y)) - (_e1 * (0.5 + (0.62 * sin((_e9 * 0.23))))));
float _e21 = _group_0_binding_0_fs.beat;
return (((1.0 + ((0.07 + (0.1 * _e21)) * exp(((-(g) * g) * 9.0)))) - (0.34 * exp((-(p_7.x) * 11.0)))) - (0.05 * exp((-(abs((p_7.x - 0.13))) * 30.0))));
}
float on_page(vec2 p_8) {
float _e1 = ratio();
float d_2 = max((abs((p_8.x - (_e1 * 0.5))) - (_e1 * 0.5)), (abs((p_8.y - 0.5)) - 0.5));
float _e17 = covered(d_2);
return _e17;
}
vec3 old_sheet(vec2 p_9) {
float _e4 = _group_0_binding_0_fs.ground.w;
if ((_e4 > 0.5)) {
float _e7 = ratio();
vec2 q_8 = (p_9 / vec2(_e7, 1.0));
vec4 _e14 = textureLod(_group_1_binding_1_fs, vec2(q_8), 0.0);
float _e17 = vignette(q_8, 0.35);
return (_e14.xyz / vec3(_e17));
}
float _e24 = _group_0_binding_0_fs.photo.y;
vec3 _e25 = sheet(_group_1_binding_1_fs, _e24, p_9);
return _e25;
}
vec3 effect(View v_1) {
vec3 c_3 = vec3(0.0);
vec3 f_3 = vec3(0.0);
vec3 ghost = vec3(0.0);
bool local_3 = false;
float _e1 = ratio();
vec2 p_12 = (v_1.uv * vec2(_e1, 1.0));
float _e9 = _group_0_binding_0_fs.look.w;
bool turning = (_e9 < 1.0);
float t_5 = _group_0_binding_0_fs.look.w;
float _e18 = slip(0.0, 1.0, t_5);
float _e22 = _group_0_binding_0_fs.ahead.w;
float near = lisse(0.55, 1.0, _e22);
float _e37 = _group_0_binding_0_fs.up.x;
float _e44 = _group_0_binding_0_fs.bass;
float _e50 = _group_0_binding_0_fs.time;
float _e62 = _group_0_binding_0_fs.look.z;
float _e63 = slip(1.5, 2.6, _e62);
float peek = (((((0.19 + (0.1 * near)) + (((0.06 + (0.04 * near)) * _e37) * v_1.force)) + (0.02 * _e44)) + (0.012 * sin((_e50 * 1.3)))) * _e63);
float _e67 = slip(0.0, 0.75, t_5);
float lean = (turning ? mix(0.72, 0.04, _e67) : 0.8);
vec2 n_2 = vec2(cos(lean), sin(lean));
float big = (turning ? (0.055 + (0.125 * sin((min((t_5 * 1.15), 1.0) * 3.14159)))) : (0.03 + (peek * 0.16)));
float corner = dot(vec2(_e1, 1.0), n_2);
float _e98 = _group_0_binding_0_fs.ground.w;
float lift = (turning ? mix(((_e98 > 0.5) ? 0.0 : 0.19), (corner + (3.3 * big)), _e18) : peek);
float s_2 = (dot(p_12, n_2) - (corner - lift));
float _e118 = _group_0_binding_0_fs.time;
float _e127 = _group_0_binding_0_fs.bass;
float wind = ((((0.0022 * sin(((p_12.x * 5.0) - (_e118 * 1.7)))) * _e127) * v_1.force) * lisse(0.1, _e1, p_12.x));
if ((s_2 > 0.0)) {
if (turning) {
float _e141 = _group_0_binding_0_fs.photo.x;
vec3 _e142 = sheet(_group_1_binding_0_fs, _e141, p_12);
c_3 = _e142;
} else {
vec3 _e143 = next_sheet(p_12);
c_3 = _e143;
}
vec3 _e144 = c_3;
float _e145 = lamp(p_12);
c_3 = (_e144 * _e145);
float shade = max((s_2 - big), 0.0);
vec3 _e150 = c_3;
c_3 = (_e150 * ((1.0 - (0.62 * exp((-(shade) / (0.035 + (big * 0.65)))))) - (0.12 * exp((-(shade) * 2.2)))));
}
float k_3 = clamp((s_2 / big), 0.0, 1.0);
float up = (asin(k_3) * big);
vec2 q_9 = ((p_12 + (n_2 * (up - max(s_2, 0.0)))) + vec2(0.0, wind));
if ((s_2 < big)) {
float _e185 = on_page(q_9);
if ((_e185 > 0.0)) {
if (turning) {
vec3 _e189 = old_sheet(q_9);
f_3 = _e189;
} else {
float _e194 = _group_0_binding_0_fs.photo.x;
vec3 _e195 = sheet(_group_1_binding_0_fs, _e194, q_9);
f_3 = _e195;
}
vec3 _e196 = f_3;
float _e197 = lamp(q_9);
f_3 = (_e196 * _e197);
vec3 _e199 = f_3;
f_3 = (_e199 * ((1.0 - ((0.5 * k_3) * k_3)) + (((0.1 * k_3) * (1.0 - k_3)) * 4.0)));
vec3 _e214 = c_3;
vec3 _e215 = f_3;
c_3 = mix(_e214, _e215, _e185);
}
float long_ = ((s_2 < 0.0) ? ((3.14159 * big) - s_2) : (big * (3.14159 - asin(k_3))));
vec2 b_1 = (p_12 + (n_2 * (long_ - s_2)));
float _e230 = on_page(b_1);
float edge = max(max((b_1.x - _e1), (b_1.y - 1.0)), max(-(b_1.x), -(b_1.y)));
if ((s_2 < 0.0)) {
vec3 _e245 = c_3;
c_3 = (_e245 * (1.0 - ((0.42 * exp((-(max(edge, 0.0)) * (11.0 + (40.0 * (1.0 - (_e18 * (turning ? 1.0 : 0.0)))))))) * step(0.0, edge))));
}
if ((_e230 > 0.0)) {
if (turning) {
float _e277 = _group_0_binding_0_fs.ground.w;
local_3 = (_e277 > 0.5);
} else {
local_3 = false;
}
bool _e281 = local_3;
if (_e281) {
vec3 _e282 = old_sheet(b_1);
ghost = _e282;
} else {
if (turning) {
float _e287 = _group_0_binding_0_fs.photo.y;
vec3 _e288 = sheet(_group_1_binding_1_fs, _e287, b_1);
ghost = _e288;
} else {
float _e293 = _group_0_binding_0_fs.photo.x;
vec3 _e294 = sheet(_group_1_binding_0_fs, _e293, b_1);
ghost = _e294;
}
}
float round_ = ((s_2 < 0.0) ? 1.0 : sqrt(max((1.0 - (k_3 * k_3)), 0.0)));
float light = (((0.55 + (0.42 * round_)) + (0.16 * exp(-(pow(((k_3 - 0.45) * 4.0), 2.0))))) - (0.1 * exp((-(max(-(s_2), 0.0)) * 9.0))));
vec3 _e330 = paper(b_1);
vec3 _e331 = ghost;
float _e337 = _group_0_binding_0_fs.beat;
vec3 f_7 = ((mix(_e330, _e331, 0.17) * light) * (1.0 + (0.06 * _e337)));
vec3 _e343 = c_3;
c_3 = mix(_e343, f_7, _e230);
vec3 _e345 = c_3;
float _e355 = _group_0_binding_0_fs.size.y;
c_3 = (_e345 + ((vec3(1.0, 0.97, 0.9) * exp(((-(abs(edge)) * _e355) * 0.55))) * 0.22));
}
}
vec3 _e364 = c_3;
return _e364;
}
vec3 scene(vec2 uv_6) {
View _e1 = view(uv_6, uv_6);
vec3 _e2 = effect(_e1);
return _e2;
}
vec3 earlier(vec2 uv_7, float zoom_1) {
float _e5 = _group_0_binding_0_fs.ground.w;
if ((_e5 > 0.5)) {
vec2 q_10 = ((((uv_7 - vec2(0.5)) * 1.12) / vec2(zoom_1)) + vec2(0.5));
vec4 _e21 = textureLod(_group_1_binding_1_fs, vec2(q_10), 0.0);
float _e24 = vignette(q_10, 0.35);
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
float t_6 = _group_0_binding_0_fs.look.w;
float e = ((t_6 * t_6) * (3.0 - (2.0 * t_6)));
float k_4 = sin((t_6 * 3.14159));
vec2 uv_8 = in_.uv;
float _e18 = _group_0_binding_0_fs.drift.w;
int kind_1 = ((t_6 < 1.0) ? int((_e18 + 0.5)) : -1);
q = uv_8;
if ((kind_1 == 1)) {
q = (((uv_8 - vec2(0.5)) * (1.0 + (0.5 * (1.0 - e)))) + vec2(0.5));
}
if ((kind_1 == 2)) {
vec2 _e44 = glitch(uv_8, k_4);
q = _e44;
}
vec2 _e45 = q;
vec3 _e46 = scene(_e45);
c = _e46;
if ((kind_1 >= 0)) {
vec2 _e50 = q;
vec3 _e62 = earlier(((kind_1 == 2) ? _e50 : uv_8), ((kind_1 == 1) ? (1.12 + (e * 0.9)) : 1.12));
switch(kind_1) {
case 1: {
vec3 _e63 = c;
c = mix(_e62, _e63, lisse(0.35, 0.75, e));
break;
}
case 2: {
vec3 _e68 = c;
float _e70 = q.y;
float _e76 = _group_0_binding_0_fs.time;
float _e81 = hash(vec2(floor((_e70 * 18.0)), floor((_e76 * 16.0))));
vec4 _e86 = _group_0_binding_0_fs.accent;
c = (((_e81 < e) ? _e68 : _e62) + ((_e86.xyz * k_4) * 0.12));
break;
}
case 3: {
float _e92 = ratio();
float _e101 = _group_0_binding_0_fs.photo.w;
float _e104 = fbm((((uv_8 * vec2(_e92, 1.0)) * 5.0) + vec2(_e101)));
float n_3 = (_e104 * 1.15);
float d_3 = (((e * 1.2) - 0.1) - n_3);
vec3 _e112 = c;
vec4 _e119 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e112, lisse(-0.01, 0.01, d_3)) + ((_e119.xyz * exp((-(abs(d_3)) * 45.0))) * 1.2));
break;
}
case 5: {
float x_2 = ((floor((uv_8.x * 56.0)) + 0.5) / 56.0);
float _e144 = band((abs(((x_2 * 2.0) - 1.0)) * 0.9));
float _e163 = hash(vec2((x_2 * 90.0), 2.0));
float d_4 = ((((uv_8.y - 1.06) + (e * 1.16)) + (k_4 * ((0.5 * _e144) - 0.12))) + ((0.03 * k_4) * _e163));
vec3 _e166 = c;
float _e170 = _group_0_binding_0_fs.size.y;
vec3 _e176 = tint(x_2);
c = (mix(_e62, _e166, clamp((d_4 * _e170), 0.0, 1.0)) + (((_e176 * exp((-(abs(d_4)) * 70.0))) * k_4) * 0.9));
break;
}
case 4: {
float d_5 = ((((e * 1.2) - 0.1) - (uv_8.x * 0.8)) - (uv_8.y * 0.2));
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
c = mix(_e62, _e221, e);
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
c = (_e223 + (_e224 * (_e242 ? e : 1.0)));
vec3 _e247 = c;
float _e249 = vignette(uv_8, 0.35);
vec4 _e251 = dither((_e247 * _e249), uv_8);
_fs2p_location0 = _e251;
return;
}
