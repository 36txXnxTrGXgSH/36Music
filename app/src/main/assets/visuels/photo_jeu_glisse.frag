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
float f_7 = (clamp(x, 0.0, 1.0) * 63.0);
uint i_9 = uint(f_7);
uint j_1 = min((i_9 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_9 / 4u)][(i_9 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j_1 / 4u)][(j_1 % 4u)];
return mix(_e19, _e28, fract(f_7));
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
vec2 i_10 = floor(p_1);
vec2 f_8 = fract(p_1);
vec2 s_5 = ((f_8 * f_8) * (vec2(3.0) - (2.0 * f_8)));
float _e10 = hash(i_10);
float _e15 = hash((i_10 + vec2(1.0, 0.0)));
float _e22 = hash((i_10 + vec2(0.0, 1.0)));
float _e27 = hash((i_10 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_5.x), mix(_e22, _e27, s_5.x), s_5.y);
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
vec3 hue(float h_1) {
return clamp((abs(((fract(vec3(h_1, (h_1 + 0.6667), (h_1 + 0.3333))) * 6.0) - vec3(3.0))) - vec3(1.0)), vec3(0.0), vec3(1.0));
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
vec2 hash2_(vec2 p_4) {
uint h_2 = 0u;
uvec2 q_10 = uvec2(ivec2(floor(((p_4 + vec2(0.5)) * 16.0))));
h_2 = ((q_10.x * 1597334677u) ^ (q_10.y * 3812015801u));
uint _e17 = h_2;
uint _e18 = h_2;
h_2 = ((_e17 ^ (_e18 >> 16u)) * 2246822519u);
uint _e24 = h_2;
uint _e25 = h_2;
h_2 = ((_e24 ^ (_e25 >> 13u)) * 3266489917u);
uint _e31 = h_2;
uint _e32 = h_2;
h_2 = (_e31 ^ (_e32 >> 16u));
uint _e36 = h_2;
uint _e40 = h_2;
return (vec2(float((_e36 & 65535u)), float((_e40 >> 16u))) / vec2(65535.0));
}
float slip(float a_2, float b, float x_1) {
float t_2 = clamp(((x_1 - a_2) / (b - a_2)), 0.0, 1.0);
return ((t_2 * t_2) * (3.0 - (2.0 * t_2)));
}
float zigzag(float x_2, float s) {
float i_11 = floor(x_2);
float _e4 = hash(vec2(i_11, s));
float _e8 = hash(vec2((i_11 + 1.0), s));
return (mix(_e4, _e8, (x_2 - i_11)) - 0.5);
}
float luma(vec3 c_2) {
return dot(c_2, vec3(0.3, 0.59, 0.11));
}
Place place(vec2 uv_3, float aspect, float zoom, vec2 shift) {
bool local_2 = false;
vec2 p_8 = (((uv_3 - vec2(0.5)) / vec2(zoom)) + shift);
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
vec2 q_11 = clamp(at.q, vec2(0.0), vec2(1.0));
vec4 _e10 = textureLod(_group_1_binding_2_fs, vec2(q_11), 0.0);
f = _e10;
float _e13 = f.x;
float _e19 = _group_0_binding_0_fs.photo.x;
f.x = (_e13 + length(((at.q - q_11) * vec2(_e19, 1.0))));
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
vec2 p_9 = (uv_4 * vec2(_e12, 1.0));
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
float k_8 = float(_e31);
float z_1 = (0.5 + (0.28 * k_8));
n = (5.0 + (3.0 * k_8));
move = vec2(0.0);
s_1 = 0.0;
if ((kind == 1)) {
float _e51 = _group_0_binding_0_fs.time;
float _e62 = _group_0_binding_0_fs.time;
move = ((vec2((0.012 * sin(((_e51 * 0.2) + k_8))), 0.012) * _e62) * z_1);
s_1 = 0.0016;
}
if ((kind == 2)) {
float _e70 = _group_0_binding_0_fs.time;
float _e84 = _group_0_binding_0_fs.time;
move = (vec2((0.02 * sin(((_e70 * 0.3) + (k_8 * 2.0)))), (-0.1 * z_1)) * _e84);
s_1 = 0.003;
n = (6.0 + (4.0 * k_8));
}
if ((kind == 4)) {
float _e95 = _group_0_binding_0_fs.time;
float _e107 = _group_0_binding_0_fs.time;
move = (vec2((0.03 * sin(((_e95 * 0.5) + k_8))), (0.12 * z_1)) * _e107);
s_1 = 0.002;
}
if ((kind == 5)) {
float _e117 = _group_0_binding_0_fs.time;
move = ((vec2(0.01, 0.006) * _e117) * z_1);
s_1 = 0.0022;
}
if ((kind == 3)) {
float _e143 = _group_0_binding_0_fs.time;
vec2 q_12 = (((p_9 + vec2((uv_4.y * 0.1), 0.0)) * vec2((38.0 + (14.0 * k_8)), (1.3 + (0.2 * k_8)))) + vec2((k_8 * 7.0), (-(_e143) * (1.9 + (0.5 * k_8)))));
float _e153 = hash(floor(q_12));
vec2 f_9 = (fract(q_12) - vec2(0.5));
vec3 _e158 = c_3;
float _e184 = band(((_e153 - 0.72) / 0.28));
float _e191 = _group_0_binding_0_fs.beat;
c_3 = (_e158 + (((((vec3(0.75, 0.85, 1.0) * step(0.72, _e153)) * lisse(0.1, 0.0, abs(f_9.x))) * lisse(0.32, 0.0, abs(f_9.y))) * 0.16) * ((0.45 + (1.3 * _e184)) + (0.35 * _e191))));
continue;
}
vec2 _e197 = move;
float _e199 = n;
vec2 q_13 = (((p_9 + _e197) * _e199) + vec2((k_8 * 17.3)));
vec2 id = floor(q_13);
float _e206 = hash(id);
if ((_e206 < ((kind == 2) ? 0.6 : 0.35))) {
continue;
}
float _e216 = hash((id + vec2(4.0)));
vec2 o = ((vec2(_e206, _e216) - vec2(0.5)) * 0.6);
float _e229 = n;
float d_8 = (length(((fract(q_13) - vec2(0.5)) - o)) / _e229);
float _e231 = s_1;
float r_1 = (((_e231 * (0.5 + _e216)) * z_1) * push);
if ((d_8 > (r_1 * 9.0))) {
continue;
}
float v_3 = (lisse((r_1 * 1.3), (r_1 * 0.3), d_8) + (0.35 * exp(((-(d_8) / r_1) * 0.55))));
if ((kind == 4)) {
vec3 _e255 = c_3;
vec4 _e262 = _group_0_binding_0_fs.accent;
float _e267 = band(_e216);
c_3 = (_e255 + (((mix(vec3(1.0, 0.45, 0.12), _e262.xyz, 0.25) * v_3) * (0.5 + (1.2 * _e267))) * (0.3 + uv_4.y)));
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
vec2 glitch(vec2 uv_5, float force) {
float _e4 = _group_0_binding_0_fs.time;
float t_3 = floor((_e4 * 14.0));
float _e11 = hash(vec2(t_3, 1.0));
float y_1 = floor((uv_5.y * (8.0 + (30.0 * _e11))));
float _e19 = hash(vec2(y_1, t_3));
float _e29 = hash(vec2(y_1, (t_3 + 5.0)));
return (uv_5 + vec2(((((_e19 - 0.5) * step((1.0 - (0.5 * force)), _e29)) * 0.22) * force), 0.0));
}
vec3 tile(float i_1, vec2 q_2, float tall) {
int k_9 = (int((abs(i_1) + 0.5)) % 16);
float _e9 = px();
float l_1 = max((log2((_e9 / max(tall, 0.001))) + 10.0), 0.0);
float _e22 = _group_0_binding_0_fs.ground.y;
if ((float(k_9) >= _e22)) {
float a_9 = _group_0_binding_0_fs.photo.x;
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2((((q_2 - vec2(0.5)) * min(vec2((1.0 / a_9), a_9), vec2(1.0))) + vec2(0.5))), (l_1 + 1.0));
return _e45.xyz;
}
vec4 _e49 = textureLod(_group_1_binding_5_fs, vec3(q_2, k_9), l_1);
return _e49.xyz;
}
vec2 gem(int i_2) {
vec4 v_1 = vec4(0.0);
int c_14 = (i_2 / 2);
vec4 _e8 = _group_0_binding_0_fs.view[(c_14 % 4)];
v_1 = _e8;
if ((c_14 > 3)) {
vec4 _e17 = _group_0_binding_0_fs.before[(c_14 - 4)];
v_1 = _e17;
}
vec4 _e18 = v_1;
vec4 _e20 = v_1;
return (((i_2 % 2) == 0) ? _e20.xy : _e18.zw);
}
vec3 cut(highp sampler2D t_1, float a_3, vec2 q_3, float shape, vec2 mid, float span, float tall_1) {
vec2 cut_1 = (vec2(min((shape / a_3), 1.0), min((a_3 / shape), 1.0)) * span);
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
float d_9 = ((((_e5 * 1.3) - 0.15) - (q_4.x + 0.5)) - (0.1 * q_4.y));
float _e30 = _group_0_binding_0_fs.photo.y;
vec3 _e31 = cut(_group_1_binding_1_fs, _e30, q_4, shape_1, mid_1, span_1, tall_2);
vec4 _e38 = _group_0_binding_0_fs.accent;
return (mix(_e31, _e11, lisse(-0.02, 0.02, d_9)) + ((mix(_e38.xyz, vec3(1.0), 0.5) * exp((-(abs(d_9)) * 34.0))) * 0.7));
}
View view(vec2 uv0_, vec2 uv_6) {
float age = _group_0_binding_0_fs.look.z;
float force_1 = _group_0_binding_0_fs.look.y;
float _e20 = _group_0_binding_0_fs.bass;
float _e25 = _group_0_binding_0_fs.beat;
float zoom_2 = ((1.07 + (0.05 * min((age * 0.06), 1.0))) + (((0.02 * _e20) + (0.014 * _e25)) * force_1));
vec4 _e33 = _group_0_binding_0_fs.drift;
vec2 shift_1 = ((_e33.xy * 0.028) * (min((age * 0.05), 1.5) - 0.5));
float _e47 = _group_0_binding_0_fs.photo.x;
Place _e48 = place(uv_6, _e47, zoom_2, shift_1);
vec4 _e49 = contour(_e48);
vec4 _e52 = _group_0_binding_0_fs.accent;
vec4 _e56 = _group_0_binding_0_fs.second;
float _e58 = turn(_e49);
vec3 col_1 = mix(_e52.xyz, _e56.xyz, (1.0 - abs(((_e58 * 2.0) - 1.0))));
float _e67 = inside(_e49);
return View(uv0_, uv_6, _e48, _e49, _e67, col_1, zoom_2, shift_1, force_1);
}
float bend(float s_2) {
return ((3.4 * sin((s_2 * 0.043))) + (1.5 * sin(((s_2 * 0.097) + 1.3))));
}
float high() {
float _e3 = _group_0_binding_0_fs.sky.x;
return -(cos((_e3 * TAU)));
}
vec2 sun_at(float wide) {
float _e4 = _group_0_binding_0_fs.sky.x;
float _e10 = high();
return vec2((((_e4 - 0.5) * 3.2) * wide), ((_e10 * 0.56) + 0.03));
}
float day() {
float _e0 = high();
return lisse(-0.22, 0.28, _e0);
}
float dusk() {
float _e0 = high();
float h_4 = (_e0 - 0.04);
float _e11 = _group_0_binding_0_fs.sky.y;
return (exp(((-(h_4) * h_4) * 8.0)) * (1.0 - (0.8 * _e11)));
}
vec3 air(float y, float side) {
vec3 c_4 = vec3(0.0);
float k_10 = pow(clamp((1.0 - y), 0.0, 1.0), 2.2);
float _e9 = day();
float _e10 = dusk();
c_4 = mix(mix(vec3(0.013, 0.024, 0.075), vec3(0.07, 0.092, 0.2), k_10), mix(vec3(0.12, 0.35, 0.78), vec3(0.6, 0.81, 0.96), k_10), _e9);
float _e34 = _group_0_binding_0_fs.sky.x;
float morning = step(_e34, 0.5);
vec3 low = mix(vec3(0.98, 0.45, 0.2), vec3(1.0, 0.62, 0.42), morning);
vec3 mid_2 = mix(vec3(0.55, 0.24, 0.42), vec3(0.66, 0.48, 0.62), morning);
vec3 _e55 = c_4;
vec3 _e56 = c_4;
c_4 = mix(_e55, mix(mix(_e56, mid_2, 0.55), low, ((k_10 * k_10) * (0.45 + (0.55 * side)))), (_e10 * lisse(1.25, 0.1, y)));
vec3 _e71 = c_4;
float g_1 = dot(_e71, vec3(0.3, 0.59, 0.11));
vec3 _e77 = c_4;
float _e90 = _group_0_binding_0_fs.sky.y;
return mix(_e77, (vec3(0.9, 0.97, 1.06) * ((g_1 * 0.62) + 0.012)), (_e90 * 0.92));
}
vec3 sunlight() {
float _e0 = high();
float warm = exp((-(max(_e0, 0.0)) * 3.4));
float _e16 = high();
float _e24 = _group_0_binding_0_fs.sky.y;
return ((mix(vec3(1.0, 0.95, 0.86), vec3(1.0, 0.56, 0.28), warm) * lisse(-0.1, 0.22, _e16)) * (1.0 - (0.88 * _e24)));
}
vec2 moon_at(float wide_1) {
float _e4 = _group_0_binding_0_fs.sky.x;
float h_5 = (fract((_e4 + 0.5)) - 0.5);
float _e13 = high();
return vec2(((h_5 * 2.6) * wide_1), ((-(_e13) * 0.42) + 0.03));
}
float bolt_age() {
float _e3 = _group_0_binding_0_fs.sky.w;
return (fract(_e3) * 64.0);
}
float flash() {
bool local_4 = false;
float _e0 = bolt_age();
if ((_e0 > 0.7)) {
return 0.0;
}
if ((_e0 > 0.08)) {
local_4 = (_e0 < 0.13);
} else {
local_4 = false;
}
bool _e15 = local_4;
return (exp((-(_e0) * 7.0)) * (_e15 ? 0.35 : 1.0));
}
float bolt(vec2 d_1, float wide_2) {
bool local_5 = false;
float e = 0.0;
float _e2 = bolt_age();
if (!((_e2 > 0.55))) {
local_5 = (d_1.y < 0.0);
} else {
local_5 = true;
}
bool _e12 = local_5;
if (_e12) {
return 0.0;
}
float _e17 = _group_0_binding_0_fs.sky.w;
float n_2 = floor(_e17);
vec2 _e21 = hash2_(vec2(n_2, 3.0));
float x_5 = (((_e21.x - 0.5) * 1.7) * wide_2);
float _e31 = zigzag((d_1.y * 6.0), n_2);
float _e40 = zigzag((d_1.y * 23.0), (n_2 + 1.0));
float a_10 = ((x_5 + (0.16 * _e31)) + (0.05 * _e40));
e = abs((d_1.x - a_10));
float y_2 = (0.3 + (0.25 * _e21.y));
if ((d_1.y < y_2)) {
float _e55 = e;
float _e72 = zigzag((d_1.y * 19.0), (n_2 + 2.0));
e = min(_e55, (abs((((d_1.x - a_10) - (((y_2 - d_1.y) * (_e21.x - 0.35)) * 1.5)) - (0.06 * _e72))) * 1.7));
}
float _e80 = e;
float _e84 = e;
float _e92 = e;
float _e100 = flash();
return (((lisse(0.0042, 0.0008, _e80) + (0.35 * exp((-(_e84) * 55.0)))) + (0.1 * exp((-(_e92) * 9.0)))) * _e100);
}
vec3 heaven(vec2 d_2, float wide_3, float run) {
vec3 c_5 = vec3(0.0);
bool local_6 = false;
float y_3 = max(d_2.y, 0.0);
vec2 _e6 = sun_at(wide_3);
float to_sun = length((d_2 - _e6));
float side_1 = exp(((-(abs((d_2.x - _e6.x))) * 1.1) / max(wide_3, 0.3)));
vec3 _e20 = air(y_3, side_1);
c_5 = _e20;
float _e22 = day();
float night = (1.0 - _e22);
float _e28 = _group_0_binding_0_fs.sky.y;
float clear = (1.0 - _e28);
if ((night > 0.05)) {
local_6 = (clear > 0.05);
} else {
local_6 = false;
}
bool _e38 = local_6;
if (_e38) {
vec2 q_14 = ((d_2 * 46.0) + vec2((run * 0.15), 0.0));
vec2 id_1 = floor(q_14);
vec2 _e47 = hash2_(id_1);
if ((_e47.x > 0.8)) {
vec2 _e54 = hash2_((id_1 + vec2(5.0)));
vec2 o_1 = ((_e54 - vec2(0.5)) * 0.6);
vec3 _e60 = c_5;
float _e81 = _group_0_binding_0_fs.time;
float _e99 = band(_e47.y);
c_5 = (_e60 + (((((((vec3(0.8, 0.88, 1.0) * lisse((0.02 + (0.09 * _e47.y)), 0.0, length(((fract(q_14) - vec2(0.5)) - o_1)))) * (0.45 + (0.55 * sin(((_e81 * (1.0 + (2.0 * _e47.y))) + (_e47.x * 90.0)))))) * (0.35 + (0.75 * _e99))) * night) * night) * clear) * lisse(0.02, 0.35, y_3)));
}
}
vec3 _e113 = sunlight();
vec3 _e114 = c_5;
float _e123 = high();
float _e135 = high();
c_5 = mix(_e114, mix(vec3(1.12, 1.04, 0.74), vec3(1.15, 0.58, 0.26), exp((-(max(_e123, 0.0)) * 3.4))), ((lisse(0.041, 0.036, to_sun) * clear) * lisse(-0.1, 0.05, _e135)));
vec3 _e141 = c_5;
float _e158 = _group_0_binding_0_fs.beat;
c_5 = (_e141 + (((_e113 * ((0.3 * exp((-(to_sun) * 5.0))) + (0.16 * exp((-(to_sun) * 1.6))))) * (1.0 + (0.08 * _e158))) * clear));
vec2 _e166 = moon_at(wide_3);
vec2 m = (d_2 - _e166);
float l_2 = length(m);
if ((l_2 < 0.6)) {
float bite = length((m - vec2(0.02, 0.012)));
float face = (lisse(0.044, 0.041, l_2) * lisse(0.03, 0.04, (bite + 0.004)));
vec3 _e185 = c_5;
float _e192 = noise((m * 70.0));
float _e210 = _group_0_binding_0_fs.sky.y;
c_5 = (_e185 + (((vec3(0.95, 0.93, 0.84) * ((face * (0.8 + (0.2 * _e192))) + (0.13 * exp((-(l_2) * 9.0))))) * night) * (1.0 - (0.85 * _e210))));
}
float _e230 = _group_0_binding_0_fs.time;
vec2 q_15 = (((vec2(d_2.x, 0.0) / vec2((0.42 + y_3))) * 1.05) + vec2(((run * 0.35) + (_e230 * 0.014)), (y_3 * 3.4)));
float _e243 = fbm(((q_15 * 1.35) + vec2(5.0)));
float _e247 = _group_0_binding_0_fs.sky.y;
float cover = mix(0.66, 0.3, _e247);
float _e259 = _group_0_binding_0_fs.sky.y;
float k_11 = (lisse(cover, (cover + 0.22), _e243) * lisse(0.0, 0.1, ((y_3 + 0.02) + (0.1 * _e259))));
if ((k_11 > 0.0)) {
float _e282 = noise((((q_15 * 2.7) + (normalize(((_e6 - d_2) + vec2(0.001))) * 0.22)) + vec2(5.0)));
float lit = clamp((0.62 + ((_e243 - _e282) * 0.9)), 0.0, 1.3);
float _e299 = day();
vec3 g_2 = mix(vec3(0.045, 0.054, 0.09), vec3(0.93, 0.95, 0.99), _e299);
float _e305 = day();
float _e314 = _group_0_binding_0_fs.sky.y;
float _e318 = _group_0_binding_0_fs.sky.z;
vec3 body = mix(g_2, (vec3(0.42, 0.46, 0.53) * (0.1 + (0.9 * _e305))), (_e314 * (0.55 + (0.45 * _e318))));
vec3 _e325 = c_5;
float _e334 = dusk();
vec3 _e338 = air(0.0, side_1);
float _e339 = dusk();
c_5 = mix(_e325, (((body * (0.62 + (0.46 * lit))) + (((_e113 * 0.35) * lit) * _e334)) + ((_e338 * _e339) * 0.35)), (k_11 * 0.94));
}
float _e347 = bolt(d_2, wide_3);
vec3 _e348 = c_5;
float _e361 = flash();
float _e369 = _group_0_binding_0_fs.sky.w;
vec2 _e373 = hash2_(vec2(floor(_e369), 3.0));
return ((_e348 + ((vec3(0.8, 0.86, 1.0) * _e347) * 1.3)) + ((vec3(0.42, 0.48, 0.7) * _e361) * (0.22 + ((0.45 * k_11) * exp((-(abs((d_2.x - (((_e373.x - 0.5) * 1.7) * wide_3)))) * 1.4))))));
}
float is_night() {
float _e0 = day();
return (1.0 - _e0);
}
vec3 rainbow(vec2 d_3) {
bool local_7 = false;
float _e4 = _group_0_binding_0_fs.land.w;
float _e8 = _group_0_binding_0_fs.sky.z;
float _e12 = day();
float _e17 = _group_0_binding_0_fs.sky.y;
float _e25 = _group_0_binding_0_fs.land.w;
float k_12 = ((((_e4 * (1.0 - _e8)) * _e12) * lisse(0.95, 0.55, _e17)) * lisse(0.02, 0.35, _e25));
if ((k_12 < 0.01)) {
return vec3(0.0);
}
float r_2 = ((length((d_3 - vec2(-0.35, -0.35))) - 0.92) / 0.1);
if (!((r_2 < 0.0))) {
local_7 = (r_2 > 1.0);
} else {
local_7 = true;
}
bool _e51 = local_7;
if (_e51) {
return vec3(0.0);
}
vec3 _e58 = hue((0.8 * (1.0 - r_2)));
return (((_e58 * sin((r_2 * 3.1416))) * 0.26) * k_12);
}
float relief(int k_2, float x_3) {
bool local_8 = false;
switch(k_2) {
case 0: {
float i_12 = floor((x_3 * 11.0));
float _e7 = hash(vec2(i_12, 3.0));
float e_2 = (fract((x_3 * 11.0)) - 0.5);
float _e17 = noise(vec2((x_3 * 1.3), 1.0));
return ((0.03 + (0.07 * _e17)) + (((0.016 * step(0.45, _e7)) * sqrt(max((1.0 - ((4.0 * e_2) * e_2)), 0.0))) * _e7));
}
case 1: {
float c_15 = ((x_3 * 0.42) + 0.3);
float i_13 = floor(c_15);
float _e44 = hash(vec2(i_13, 5.0));
float e_3 = (((fract(c_15) - 0.3) - (0.4 * _e44)) / 0.42);
float _e67 = noise(vec2((x_3 * 14.0), 2.0));
return max(0.004, ((((0.1 + (0.11 * _e44)) * exp((-(abs(e_3)) * 5.5))) + (0.012 * _e67)) - 0.024));
}
case 2: {
float i_14 = floor((x_3 * 7.0));
vec2 _e80 = hash2_(vec2(i_14, 7.0));
float e_4 = abs((fract((x_3 * 7.0)) - 0.5));
return (((0.045 + ((0.17 * _e80.x) * _e80.x)) + ((0.03 * step(0.75, _e80.y)) * step(e_4, 0.03))) + ((0.018 * step(0.6, _e80.y)) * step(e_4, 0.22)));
}
case 3: {
float i_15 = floor((x_3 * 13.0));
float _e117 = hash(vec2(i_15, 9.0));
float e_5 = (1.0 - (2.0 * abs((fract((x_3 * 13.0)) - 0.5))));
float _e132 = noise(vec2((x_3 * 1.9), 4.0));
return ((0.04 + (0.055 * _e132)) + (((0.022 + (0.04 * _e117)) * e_5) * (0.8 + (0.2 * step(0.5, fract((e_5 * 4.0)))))));
}
default: {
float i_16 = floor((x_3 * 4.2));
vec2 _e158 = hash2_(vec2(i_16, 13.0));
float e_6 = abs((fract((x_3 * 4.2)) - 0.5));
float wall = ((0.05 + (0.03 * _e158.y)) + (0.008 * step(0.5, fract((x_3 * 46.0)))));
if (!((_e158.x < 0.45))) {
local_8 = (e_6 > 0.17);
} else {
local_8 = true;
}
bool _e187 = local_8;
if (_e187) {
return wall;
}
float t_4 = (0.075 + (0.085 * _e158.y));
return max(wall, ((t_4 + ((0.17 - e_6) * 0.52)) + (0.01 * step(e_6, 0.012))));
}
}
}
vec3 foliage(int k_3) {
switch(k_3) {
case 0: {
return vec3(0.18, 0.34, 0.13);
}
case 1: {
return vec3(0.12, 0.36, 0.25);
}
case 2: {
return vec3(0.24, 0.27, 0.34);
}
case 3: {
return vec3(0.06, 0.095, 0.085);
}
default: {
return vec3(0.16, 0.13, 0.2);
}
}
}
vec3 ambient() {
vec3 c_6 = vec3(0.0);
float _e0 = day();
c_6 = mix(vec3(0.092, 0.118, 0.215), vec3(0.42, 0.5, 0.6), _e0);
vec3 _e11 = c_6;
float _e16 = dusk();
c_6 = mix(_e11, vec3(0.4, 0.27, 0.3), (0.45 * _e16));
vec3 _e20 = c_6;
float _e24 = _group_0_binding_0_fs.sky.y;
float _e35 = flash();
return ((_e20 * (1.0 - ((0.3 * _e24) * _e0))) + ((vec3(0.5, 0.56, 0.78) * _e35) * 0.9));
}
vec3 bright() {
vec3 _e0 = ambient();
float _e1 = is_night();
vec3 _e7 = sunlight();
return ((_e0 * (1.15 + (1.15 * _e1))) + (_e7 * 0.75));
}
vec3 fog() {
vec3 _e2 = air(0.03, 0.5);
float _e3 = is_night();
return (_e2 * (1.0 + (1.1 * _e3)));
}
vec3 faraway(vec2 d_4, float wide_4, float run_1) {
vec3 c_7 = vec3(0.0);
vec3 g = vec3(0.0);
bool local_9 = false;
vec3 _e5 = heaven(d_4, wide_4, (run_1 * 0.12));
float _e6 = is_night();
vec3 _e12 = rainbow(d_4);
c_7 = ((_e5 * (1.0 + (1.1 * _e6))) + _e12);
if ((d_4.y > 0.33)) {
vec3 _e18 = c_7;
return _e18;
}
float _e24 = _group_0_binding_0_fs.land.z;
float _e25 = slip(13.0, 5.0, _e24);
float x_6 = (d_4.x + (run_1 * 0.22));
float _e33 = _group_0_binding_0_fs.land.x;
int a_11 = int((_e33 + 0.5));
float _e40 = _group_0_binding_0_fs.land.y;
int b_3 = int((_e40 + 0.5));
float _e54 = band((abs(((fract((x_6 * 0.31)) * 2.0) - 1.0)) * 0.8));
float _e60 = _group_0_binding_0_fs.look.y;
float breath = (1.0 + ((0.22 * _e54) * _e60));
float _e64 = relief(a_11, x_6);
float ha = ((_e64 * (1.0 - _e25)) * breath);
float _e71 = relief(b_3, (x_6 + 40.0));
float hb = ((_e71 * _e25) * breath);
int k_13 = ((hb >= ha) ? b_3 : a_11);
float h_6 = max(ha, hb);
float s_6 = lisse(0.0012, -0.0012, (d_4.y - h_6));
if ((s_6 > 0.0)) {
vec3 _e84 = foliage(k_13);
vec3 _e85 = bright();
g = ((_e84 * _e85) * (0.75 + ((0.45 * d_4.y) / h_6)));
vec3 _e95 = g;
vec3 _e96 = fog();
g = mix(_e95, _e96, (0.36 + (0.3 * lisse(h_6, 0.0, d_4.y))));
if (!((k_13 == 2))) {
local_9 = (k_13 == 4);
} else {
local_9 = true;
}
bool _e113 = local_9;
if (_e113) {
vec2 w = vec2((x_6 * ((k_13 == 2) ? 84.0 : 54.0)), (d_4.y * 92.0));
vec2 i_17 = floor(w);
vec2 _e128 = hash2_((i_17 + vec2(3.0)));
vec2 e_7 = abs((fract(w) - vec2(0.5)));
float on = ((step(((k_13 == 2) ? 0.62 : 0.9), _e128.x) * lisse(0.36, 0.26, max(e_7.x, e_7.y))) * step(d_4.y, (h_6 - 0.012)));
vec3 _e153 = g;
vec3 _e159 = tint(_e128.y);
float _e163 = is_night();
float _e170 = band(_e128.y);
g = (_e153 + ((((mix(vec3(1.0, 0.72, 0.38), _e159, 0.45) * on) * (0.15 + (0.85 * _e163))) * (0.15 + (0.9 * _e170))) * 0.7));
}
if ((k_13 >= 3)) {
vec3 _e181 = g;
vec3 _e182 = fog();
g = mix(_e181, (_e182 + vec3(0.02, 0.03, 0.03)), (0.55 * exp((-(d_4.y) * 34.0))));
}
vec3 _e196 = c_7;
vec3 _e197 = g;
c_7 = mix(_e196, _e197, s_6);
}
vec3 _e199 = c_7;
return _e199;
}
vec4 land(int k_4, float x_4, float s_3, float fine) {
vec3 c_8 = vec3(0.0);
float far = lisse(0.5, 0.08, fine);
vec2 g_3 = vec2(x_4, s_3);
switch(k_4) {
case 0: {
float _e15 = noise(((g_3 * vec2(0.16, 0.09)) + vec2(3.0)));
c_8 = mix(vec3(0.2, 0.36, 0.1), vec3(0.62, 0.52, 0.18), lisse(0.52, 0.6, _e15));
vec3 _e29 = c_8;
float _e42 = noise((g_3 * 7.0));
c_8 = (_e29 * ((0.86 + ((0.2 * step(0.5, fract((x_4 * 0.9)))) * far)) + ((0.22 * (_e42 - 0.5)) * far)));
vec2 _e53 = hash2_(floor((g_3 * 2.6)));
float bud = length(((fract((g_3 * 2.6)) - vec2(0.5)) - ((_e53 - vec2(0.5)) * 0.6)));
vec3 _e67 = c_8;
vec3 _e69 = hue(_e53.y);
return vec4(mix(_e67, mix(_e69, vec3(1.0), 0.35), ((lisse(0.16, 0.08, bud) * step(0.72, _e53.x)) * far)), 0.0);
}
case 1: {
float _e96 = _group_0_binding_0_fs.time;
float shore = (((abs(x_4) - 3.5) - (0.7 * sin((s_3 * 0.21)))) - (0.25 * sin(((_e96 * 0.9) + (s_3 * 0.5)))));
float _e112 = noise((g_3 * 9.0));
vec3 sand = (vec3(0.86, 0.74, 0.5) * (0.94 + ((0.12 * (_e112 - 0.5)) * far)));
float _e139 = _group_0_binding_0_fs.time;
float _e145 = noise(((g_3 * vec2(1.1, 2.3)) + (_e139 * vec2(0.4, 0.2))));
vec3 sea = (mix(vec3(0.16, 0.66, 0.66), vec3(0.03, 0.3, 0.5), lisse(0.0, 9.0, shore)) * (0.9 + ((0.35 * lisse(0.62, 0.86, _e145)) * far)));
float w_1 = lisse(-0.05, 0.12, shore);
return vec4(mix(mix(sand, sea, w_1), vec3(0.92, 0.96, 0.95), (lisse(0.22, 0.0, abs((shore - 0.1))) * 0.75)), (0.55 * w_1));
}
case 2: {
vec2 e_8 = abs((fract((g_3 * vec2(0.9, 0.9))) - vec2(0.5)));
float slab = (lisse(0.47, 0.49, max(e_8.x, e_8.y)) * far);
float _e202 = noise((g_3 * 5.0));
return vec4(((vec3(0.27, 0.27, 0.29) * (1.0 - (0.35 * slab))) * (0.94 + (0.1 * _e202))), 0.16);
}
case 3: {
float _e214 = noise((g_3 * vec2(0.7, 0.5)));
vec2 _e221 = hash2_(floor(((g_3 * 1.7) + vec2(7.0))));
float spot = length(((fract(((g_3 * 1.7) + vec2(7.0))) - vec2(0.5)) - ((_e221 - vec2(0.5)) * 0.6)));
float _e249 = noise((g_3 * 6.0));
float _e269 = band(_e221.y);
return vec4(((mix(vec3(0.105, 0.145, 0.095), vec3(0.19, 0.16, 0.12), _e214) * (0.75 + ((0.5 * _e249) * far))) + (((((vec3(0.1, 0.85, 0.7) * lisse(0.13, 0.03, spot)) * step(0.8, _e221.x)) * _e269) * 1.6) * far)), 0.06);
}
default: {
vec2 v_4 = (g_3 * vec2(1.5, 1.2));
float row = floor(v_4.y);
vec2 q_16 = vec2((v_4.x + (0.5 * (row - 2.0 * trunc(row / 2.0)))), v_4.y);
vec2 e_9 = abs((fract(q_16) - vec2(0.5)));
float joint = (lisse(0.38, 0.47, max(e_9.x, e_9.y)) * far);
float _e308 = hash(floor(q_16));
return vec4(((vec3(0.22, 0.2, 0.25) * (0.8 + ((0.35 * _e308) * far))) * (1.0 - (0.45 * joint))), 0.12);
}
}
}
int country(float s_4) {
float _e4 = _group_0_binding_0_fs.land.x;
float _e8 = _group_0_binding_0_fs.land.y;
float _e12 = _group_0_binding_0_fs.land.z;
return int((((s_4 > _e12) ? _e8 : _e4) + 0.5));
}
float cutout(float d_5, float f_3) {
return clamp((0.5 - ((d_5 / f_3) * 0.5)), 0.0, 1.0);
}
float limb(vec2 p_5, vec2 a_4, vec2 b_1, float r0_, float r1_) {
vec2 e_10 = (b_1 - a_4);
float t_5 = clamp((dot((p_5 - a_4), e_10) / dot(e_10, e_10)), 0.0, 1.0);
return (length(((p_5 - a_4) - (e_10 * t_5))) - mix(r0_, r1_, t_5));
}
vec4 landmark(int k_5, vec2 q_5, vec2 h_3, float f_4) {
bool local_10 = false;
bool local_11 = false;
vec3 c_9 = vec3(0.0);
float a_5 = 0.0;
vec2 e_1 = vec2(0.0);
float d_6 = 0.0;
if (!((abs(q_5.x) > 0.5))) {
local_10 = (q_5.y < -(f_4));
} else {
local_10 = true;
}
bool _e15 = local_10;
if (!(_e15)) {
local_11 = (q_5.y > 1.02);
} else {
local_11 = true;
}
bool _e23 = local_11;
if (_e23) {
return vec4(0.0);
}
vec3 _e26 = bright();
float _e27 = is_night();
switch(k_5) {
case 0: {
if ((h_3.x < 0.66)) {
float _e38 = _group_0_binding_0_fs.time;
float _e50 = _group_0_binding_0_fs.bass;
float sway = ((0.012 * sin(((_e38 * 1.4) + (h_3.y * 30.0)))) * (0.4 + _e50));
vec2 e_11 = (q_5 - vec2(sway, 0.6));
float _e62 = noise(((e_11 * 8.0) + (h_3 * 40.0)));
float _e68 = noise(((e_11 * 30.0) + (h_3 * 9.0)));
float crown = (((length((e_11 * vec2(1.0, 0.86))) - 0.27) - (0.14 * (_e62 - 0.5))) - (0.06 * (_e68 - 0.5)));
float _e93 = limb(q_5, vec2(0.0), vec2(0.0, 0.45), 0.034, 0.02);
float _e94 = cutout(_e93, f_4);
a_5 = _e94;
c_9 = (vec3(0.24, 0.16, 0.1) * _e26);
float _e100 = cutout(crown, f_4);
vec3 season = mix(vec3(0.34, 0.5, 0.14), vec3(0.7, 0.46, 0.12), step(0.82, h_3.y));
vec3 _e113 = c_9;
c_9 = mix(_e113, (mix((season * 0.28), season, clamp(((0.5 + (1.1 * e_11.y)) + (0.8 * (_e68 - 0.5))), 0.0, 1.0)) * _e26), _e100);
float _e132 = a_5;
a_5 = max(_e132, _e100);
} else {
if ((h_3.x < 0.83)) {
float _e149 = cutout(max(((abs(q_5.x) - 0.105) + (0.1 * q_5.y)), (q_5.y - 0.56)), f_4);
a_5 = _e149;
c_9 = ((vec3(0.78, 0.74, 0.66) * (0.8 + (0.9 * q_5.x))) * _e26);
float _e169 = box((q_5 - vec2(0.0, 0.07)), vec2(0.026, 0.07), 0.01);
float _e170 = cutout(_e169, f_4);
vec3 _e171 = c_9;
c_9 = mix(_e171, (vec3(0.3, 0.18, 0.1) * _e26), _e170);
float _e181 = _group_0_binding_0_fs.go.x;
mat2x2 _e188 = rot(((_e181 * 0.12) + (h_3.y * 6.0)));
vec2 e_12 = (_e188 * (q_5 - vec2(0.0, 0.56)));
vec2 g_4 = abs(e_12);
float blade = max(((min(g_4.x, g_4.y) - 0.016) - ((0.03 * step(0.1, max(g_4.x, g_4.y))) * step(0.0, ((e_12.x * e_12.y) * (g_4.x - g_4.y))))), (max(g_4.x, g_4.y) - 0.4));
float _e224 = cutout(blade, f_4);
vec3 _e225 = c_9;
c_9 = mix(_e225, (vec3(0.88, 0.83, 0.74) * _e26), _e224);
float _e232 = a_5;
a_5 = max(_e232, _e224);
} else {
float _e242 = box((q_5 - vec2(0.0, 0.13)), vec2(0.25, 0.14), 0.002);
float roof = max((((abs(q_5.x) * 0.62) + q_5.y) - 0.465), (0.255 - q_5.y));
float _e255 = cutout(_e242, f_4);
float _e256 = cutout(roof, f_4);
a_5 = max(_e255, _e256);
c_9 = (mix((vec3(0.6, 0.17, 0.12) * (0.86 + (0.18 * step(0.5, fract((q_5.x * 26.0)))))), vec3(0.3, 0.26, 0.26), step(0.255, q_5.y)) * _e26);
float _e290 = box((q_5 - vec2(0.0, 0.09)), vec2(0.08, 0.09), 0.0);
vec3 _e291 = c_9;
float _e314 = cutout(min((abs(_e290) - 0.007), max((abs((abs(q_5.x) - (abs((q_5.y - 0.09)) * 0.89))) - 0.006), _e290)), f_4);
c_9 = mix(_e291, (vec3(0.92, 0.88, 0.8) * _e26), _e314);
float hole = (length((q_5 - vec2(0.0, 0.32))) - 0.03);
vec3 _e323 = c_9;
float _e334 = _group_0_binding_0_fs.beat;
float _e341 = cutout(hole, f_4);
c_9 = mix(_e323, ((vec3(0.12) * _e26) + ((vec3(1.0, 0.75, 0.4) * _e27) * (0.4 + (0.6 * _e334)))), _e341);
}
}
break;
}
case 1: {
if ((h_3.x < 0.78)) {
float bow = ((h_3.y - 0.5) * 0.36);
float x_7 = (((bow * q_5.y) * q_5.y) / 0.47);
float _e370 = cutout(max(((abs((q_5.x - x_7)) - 0.024) + (0.01 * q_5.y)), (q_5.y - 0.69)), f_4);
a_5 = _e370;
c_9 = (((vec3(0.52, 0.38, 0.24) * (0.8 + (0.25 * step(0.4, fract((q_5.y * 26.0)))))) * (1.0 + (6.0 * (q_5.x - x_7)))) * _e26);
e_1 = (q_5 - vec2(bow, 0.69));
float _e400 = _group_0_binding_0_fs.time;
float _e412 = _group_0_binding_0_fs.bass;
mat2x2 _e416 = rot(((0.1 * sin(((_e400 * 1.1) + (h_3.y * 20.0)))) * (0.5 + _e412)));
vec2 _e417 = e_1;
e_1 = (_e416 * _e417);
float _e420 = e_1.y;
float _e422 = e_1.x;
float _e426 = e_1.x;
e_1.y = (_e420 + ((1.15 * _e422) * _e426));
vec2 _e429 = e_1;
float l_3 = length(_e429);
float _e432 = e_1.y;
float _e434 = e_1.x;
float t_6 = atan(_e432, _e434);
float leaf = ((l_3 - (0.37 * pow(abs(cos(((t_6 * 3.5) + h_3.y))), 0.55))) - (0.03 * (fract((l_3 * 34.0)) - 0.5)));
float _e455 = cutout(leaf, f_4);
float _e457 = e_1.y;
float b_4 = (_e455 * step(-0.24, _e457));
vec3 _e461 = c_9;
float _e471 = e_1.y;
c_9 = mix(_e461, (mix(vec3(0.08, 0.27, 0.12), vec3(0.38, 0.62, 0.2), clamp(((0.55 + (1.5 * _e471)) + (0.5 * (l_3 - 0.2))), 0.0, 1.0)) * _e26), b_4);
float _e487 = a_5;
a_5 = max(_e487, b_4);
float _e501 = cutout((length(vec2((abs((q_5.x - bow)) - 0.022), (q_5.y - 0.665))) - 0.021), f_4);
vec3 _e502 = c_9;
c_9 = mix(_e502, (vec3(0.36, 0.22, 0.12) * _e26), _e501);
float _e509 = a_5;
a_5 = max(_e509, _e501);
} else {
vec2 e_13 = (q_5 - vec2(0.0, 0.36));
float _e523 = cutout(max((abs(q_5.x) - 0.01), (q_5.y - 0.52)), f_4);
a_5 = _e523;
c_9 = (vec3(0.85) * _e26);
float dome = max((length((e_13 * vec2(1.0, 1.35))) - 0.26), -(e_13.y));
float _e537 = cutout(dome, f_4);
vec3 _e538 = c_9;
vec3 _e544 = hue(h_3.y);
c_9 = mix(_e538, (((fract(((atan(e_13.x, (e_13.y + 0.16)) * 2.6) + 0.25)) < 0.5) ? mix(_e544, vec3(1.0), 0.15) : vec3(0.95, 0.93, 0.88)) * _e26), _e537);
float _e564 = a_5;
a_5 = max(_e564, _e537);
float _e574 = box((q_5 - vec2(0.16, 0.022)), vec2(0.15, 0.02), 0.008);
float _e575 = cutout(_e574, f_4);
vec3 _e576 = c_9;
vec3 _e578 = tint(h_3.y);
c_9 = mix(_e576, (_e578 * _e26), _e575);
float _e581 = a_5;
a_5 = max(_e581, _e575);
}
break;
}
case 2: {
float wide_5 = (0.33 + (0.15 * h_3.x));
float tall_3 = (0.42 + (0.54 * h_3.y));
float d_10 = max((abs(q_5.x) - wide_5), (q_5.y - tall_3));
float _e599 = cutout(d_10, f_4);
float _e611 = cutout(max((abs((q_5.x - 0.1)) - 0.006), ((q_5.y - tall_3) - 0.05)), f_4);
a_5 = max(_e599, _e611);
vec2 g_5 = vec2((((q_5.x + wide_5) / wide_5) * 3.5), (q_5.y * 19.0));
vec2 i_18 = floor(g_5);
vec2 e_14 = abs((fract(g_5) - vec2(0.5)));
vec2 _e632 = hash2_((i_18 + floor((h_3 * 90.0))));
float glass = (((lisse((0.37 + (f_4 * 9.0)), 0.31, e_14.x) * lisse((0.36 + (f_4 * 12.0)), 0.28, e_14.y)) * step(0.055, q_5.y)) * step(q_5.y, (tall_3 - 0.03)));
vec3 _e664 = hue((h_3.x * 3.0));
vec3 wall_1 = (mix(vec3(0.44, 0.4, 0.4), _e664, 0.18) * _e26);
float _e672 = band(_e632.y);
float on_1 = ((step(0.42, _e632.x) * (0.18 + (0.95 * _e672))) * (0.1 + (0.95 * _e27)));
vec3 _e689 = air((0.35 + (0.4 * q_5.y)), 0.5);
vec3 _e697 = tint(_e632.y);
c_9 = mix(wall_1, ((_e689 * 0.65) + (mix(vec3(1.0, 0.76, 0.44), _e697, (0.35 * step(0.6, _e632.y))) * on_1)), glass);
float _e719 = box((q_5 - vec2(((h_3.y - 0.5) * wide_5), (tall_3 * 0.62))), vec2(0.03, 0.13), 0.01);
if ((h_3.x > 0.35)) {
float _e737 = hash(floor(vec2((q_5.x * 60.0), (q_5.y * 78.0))));
float glyph = (step(0.35, fract((q_5.y * 26.0))) * step(0.3, _e737));
vec3 _e741 = c_9;
vec3 _e745 = hue(h_3.x);
float _e750 = _group_0_binding_0_fs.beat;
float _e759 = cutout(_e719, f_4);
c_9 = mix(_e741, mix(vec3(0.05), _e745, (0.2 + ((0.8 * glyph) * (0.3 + (0.7 * _e750))))), (_e759 * step(q_5.y, tall_3)));
vec3 _e764 = c_9;
vec3 _e766 = hue(h_3.x);
c_9 = (_e764 + (((_e766 * exp((-(max(_e719, 0.0)) * 26.0))) * 0.3) * _e27));
}
vec3 _e778 = c_9;
vec3 _e782 = tint(h_3.x);
float _e786 = _group_0_binding_0_fs.level1_.y;
c_9 = mix(_e778, mix(vec3(0.06), (_e782 * (0.4 + (0.6 * _e786))), (0.25 + (0.6 * _e27))), (step(q_5.y, 0.045) * step(0.1, fract((q_5.x * 9.0)))));
break;
}
case 3: {
float s_7 = ((h_3.x > 0.5) ? 1.0 : -1.0);
vec2 p_10 = vec2((q_5.x * s_7), q_5.y);
float w_2 = (0.02 * sin(((q_5.y * 14.0) + (h_3.y * 20.0))));
vec2 e_15 = (p_10 - vec2(w_2, 0.0));
float _e838 = limb(e_15, vec2(0.0), vec2(0.03, 0.52), 0.052, 0.026);
d_6 = _e838;
float _e840 = d_6;
float _e849 = limb(e_15, vec2(0.03, 0.5), vec2(-0.1, 0.93), 0.026, 0.004);
d_6 = min(_e840, _e849);
float _e851 = d_6;
float _e860 = limb(e_15, vec2(0.03, 0.5), vec2(0.27, 0.82), 0.024, 0.004);
d_6 = min(_e851, _e860);
float _e862 = d_6;
float _e871 = limb(e_15, vec2(0.02, 0.36), vec2(-0.3, 0.62), 0.022, 0.004);
d_6 = min(_e862, _e871);
float _e873 = d_6;
float _e882 = limb(e_15, vec2(-0.17, 0.52), vec2(-0.2, 0.76), 0.012, 0.003);
d_6 = min(_e873, _e882);
float _e884 = d_6;
float _e893 = limb(e_15, vec2(0.16, 0.67), vec2(0.36, 0.66), 0.012, 0.003);
d_6 = min(_e884, _e893);
float _e895 = d_6;
float _e904 = limb(e_15, vec2(-0.03, 0.71), vec2(0.1, 0.9), 0.012, 0.003);
d_6 = min(_e895, _e904);
float _e906 = d_6;
float _e915 = limb(e_15, vec2(0.0, 0.03), vec2(0.15, -0.01), 0.03, 0.008);
d_6 = min(_e906, _e915);
float _e917 = d_6;
float _e926 = limb(e_15, vec2(0.0, 0.03), vec2(-0.15, -0.01), 0.03, 0.008);
d_6 = min(_e917, _e926);
float _e928 = d_6;
float _e929 = cutout(_e928, f_4);
a_5 = _e929;
float _e938 = noise((q_5 * vec2(60.0, 9.0)));
float _e952 = d_6;
c_9 = (((vec3(0.19, 0.16, 0.15) * (0.6 + (0.8 * _e938))) * (vec3(0.35) + _e26)) + (vec3(0.04, 0.05, 0.08) * lisse(-0.012, 0.0, _e952)));
vec2 o_2 = vec2((abs((e_15.x - 0.012)) - 0.017), (e_15.y - 0.27));
float _e970 = _group_0_binding_0_fs.beat;
float eye = (length((o_2 * vec2(1.0, (1.0 / max((0.25 + (0.9 * _e970)), 0.1))))) - 0.0095);
vec3 _e985 = c_9;
vec3 _e991 = hue(h_3.y);
float _e996 = _group_0_binding_0_fs.beat;
float _e1002 = cutout(eye, f_4);
c_9 = mix(_e985, (mix(vec3(0.55, 1.0, 0.35), _e991, 0.4) * (0.6 + (0.6 * _e996))), (_e1002 * step(0.25, h_3.y)));
float cap = length(((q_5 - vec2((0.24 * s_7), 0.045)) * vec2(1.0, 1.5)));
float _e1024 = cutout(max((cap - 0.04), (0.03 - q_5.y)), f_4);
vec3 _e1025 = c_9;
float _e1033 = _group_0_binding_0_fs.level1_.y;
c_9 = mix(_e1025, (vec3(0.25, 0.95, 0.85) * (0.35 + (0.65 * _e1033))), _e1024);
float _e1040 = a_5;
a_5 = max(_e1040, _e1024);
float _e1051 = box((q_5 - vec2((0.24 * s_7), 0.015)), vec2(0.009, 0.018), 0.0);
float _e1052 = cutout(_e1051, f_4);
vec3 _e1053 = c_9;
c_9 = mix(_e1053, (vec3(0.55, 0.6, 0.55) * (vec3(0.3) + _e26)), (_e1052 * (1.0 - _e1024)));
float _e1066 = a_5;
a_5 = max(_e1066, _e1052);
break;
}
default: {
if ((h_3.x < 0.62)) {
float tall_4 = (0.5 + (0.12 * h_3.y));
float body_1 = max((abs(q_5.x) - 0.135), (q_5.y - tall_4));
float roof_1 = max(((abs(q_5.x) - (((0.98 - q_5.y) * 0.165) / (0.98 - tall_4))) * 0.93), (tall_4 - q_5.y));
vec2 side_2 = vec2((abs(q_5.x) - 0.155), q_5.y);
float pin = min(max((abs(side_2.x) - 0.022), ((side_2.y - tall_4) - 0.02)), max(((abs(side_2.x) - (((tall_4 + 0.17) - side_2.y) * 0.17)) * 0.95), ((tall_4 + 0.02) - side_2.y)));
float d_11 = min(min(body_1, roof_1), pin);
float _e1133 = cutout(d_11, f_4);
float _e1154 = cutout(max(min((abs(q_5.x) - 0.005), max((abs(q_5.x) - 0.018), (abs((q_5.y - 1.0)) - 0.004))), (q_5.y - 1.015)), f_4);
a_5 = max(_e1133, _e1154);
float row_1 = floor((q_5.y * 34.0));
vec2 brick = abs((fract(vec2(((q_5.x * 17.0) + (0.5 * (row_1 - 2.0 * trunc(row_1 / 2.0)))), (q_5.y * 34.0))) - vec2(0.5)));
c_9 = (((mix(vec3(0.34, 0.31, 0.38), vec3(0.17, 0.16, 0.24), step(tall_4, q_5.y)) * (0.86 + (0.14 * step(max(brick.x, brick.y), 0.44)))) * (1.0 + (0.8 * q_5.x))) * _e26);
vec2 g_6 = vec2(abs(q_5.x), (q_5.y - 0.27));
float ogive = ((g_6.y > 0.0) ? (length((g_6 - vec2(-0.052, 0.0))) - 0.104) : max((g_6.x - 0.052), (-(g_6.y) - 0.12)));
vec2 t_7 = floor(vec2((q_5.x * 44.0), (q_5.y * 30.0)));
vec2 _e1242 = hash2_((t_7 + floor((h_3 * 50.0))));
float lead = max(abs((fract((q_5.x * 44.0)) - 0.5)), abs((fract((q_5.y * 30.0)) - 0.5)));
vec3 _e1259 = hue(_e1242.x);
vec3 _e1261 = tint(_e1242.y);
float _e1265 = band(_e1242.y);
vec3 glass_1 = ((mix(_e1259, _e1261, 0.4) * (0.22 + (0.95 * _e1265))) * (0.45 + (0.55 * _e27)));
vec3 _e1276 = c_9;
float _e1281 = cutout((ogive - 0.01), f_4);
c_9 = mix(_e1276, vec3(0.05), _e1281);
vec3 _e1283 = c_9;
float _e1287 = cutout(ogive, f_4);
c_9 = mix(_e1283, (glass_1 * step(lead, 0.42)), _e1287);
vec3 _e1289 = c_9;
c_9 = (_e1289 + (((glass_1 * exp((-(max(ogive, 0.0)) * 30.0))) * 0.22) * _e27));
} else {
float stone = ((q_5.y > 0.17) ? (length((q_5 - vec2(0.0, 0.17))) - 0.085) : max((abs(q_5.x) - 0.085), -(q_5.y)));
float bars = max(min(max(((abs((fract((q_5.x * 13.0)) - 0.5)) / 13.0) - 0.007), ((q_5.y - 0.25) - (0.012 * step(abs((fract((q_5.x * 13.0)) - 0.5)), 0.2)))), (min(abs((q_5.y - 0.2)), abs((q_5.y - 0.06))) - 0.007)), (0.1 - abs(q_5.x)));
float cross_ = min(max((abs((q_5.x - 0.3)) - 0.016), (q_5.y - 0.44)), max((abs((q_5.x - 0.3)) - 0.075), (abs((q_5.y - 0.34)) - 0.016)));
float _e1387 = cutout(stone, f_4);
float _e1388 = cutout(bars, f_4);
float _e1389 = cutout(cross_, f_4);
a_5 = max(_e1387, max(_e1388, _e1389));
float _e1402 = noise((q_5 * 60.0));
float _e1408 = cutout(stone, f_4);
float _e1409 = cutout(cross_, f_4);
c_9 = (mix(vec3(0.08, 0.08, 0.1), (vec3(0.44, 0.44, 0.48) * (0.8 + (0.3 * _e1402))), max(_e1408, _e1409)) * _e26);
float _e1415 = _group_0_binding_0_fs.time;
float flame = (length(((q_5 - vec2(0.0, (0.045 + (0.006 * sin((_e1415 * 9.0)))))) * vec2(1.0, 0.55))) - 0.012);
vec3 _e1433 = c_9;
float _e1438 = cutout(flame, f_4);
c_9 = (_e1433 + ((vec3(1.0, 0.62, 0.22) * ((_e1438 * 1.1) + (0.35 * exp((-(max(flame, 0.0)) * 26.0))))) * (0.4 + (0.6 * _e27))));
}
break;
}
}
vec3 _e1457 = c_9;
float _e1458 = a_5;
return vec4(_e1457, _e1458);
}
vec3 paint(int k_6) {
switch(k_6) {
case 0: {
return vec3(0.42, 0.43, 0.48);
}
case 1: {
return vec3(0.62, 0.28, 0.98);
}
case 2: {
return vec3(0.2, 0.5, 1.0);
}
case 3: {
return vec3(0.2, 0.86, 0.45);
}
case 4: {
return vec3(1.0, 0.86, 0.22);
}
case 5: {
return vec3(1.0, 0.54, 0.14);
}
default: {
return vec3(1.0, 0.24, 0.28);
}
}
}
float rainfall(vec2 p_6) {
float a_6 = 0.0;
int i_3 = 0;
float _e4 = _group_0_binding_0_fs.sky.z;
if ((_e4 < 0.02)) {
return 0.0;
}
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e102 = i_3;
i_3 = (_e102 + 1);
}
loop_init_2 = false;
int _e12 = i_3;
if ((_e12 < 3)) {
} else {
break;
}
{
int _e15 = i_3;
float k_14 = float(_e15);
float z_2 = (1.0 + (0.75 * k_14));
float _e26 = _group_0_binding_0_fs.level1_.x;
float _e44 = _group_0_binding_0_fs.time;
vec2 q_17 = (((vec2((p_6.x + (p_6.y * (0.1 + (0.05 * _e26)))), p_6.y) * vec2(30.0, 1.9)) * z_2) + vec2((k_14 * 17.0), (-(_e44) * (5.2 + (1.3 * k_14)))));
float id_2 = floor(q_17.x);
float _e56 = hash(vec2(id_2, k_14));
float y_4 = (q_17.y + (_e56 * 13.0));
float _e66 = hash(vec2(id_2, (floor(y_4) + (k_14 * 9.0))));
float _e70 = _group_0_binding_0_fs.sky.z;
if ((_e66 < (1.0 - (0.75 * _e70)))) {
continue;
}
float f_10 = fract(y_4);
float _e77 = a_6;
a_6 = (_e77 + (((lisse(0.5, 0.36, (abs((fract(q_17.x) - 0.5)) * (1.9 + z_2))) * lisse(0.0, 0.35, f_10)) * lisse(0.62, 0.4, f_10)) * (0.34 / z_2)));
}
}
float _e104 = a_6;
float _e108 = _group_0_binding_0_fs.sky.z;
return (_e104 * _e108);
}
vec3 rained(vec3 c_10, vec2 p_7) {
float _e2 = rainfall(p_7);
float k_15 = min(_e2, 0.55);
float _e10 = day();
float _e15 = flash();
return (c_10 + (((vec3(0.62, 0.7, 0.82) * k_15) * ((0.3 + (0.55 * _e10)) + (0.9 * _e15))) * (1.0 - clamp(dot(c_10, vec3(0.3, 0.59, 0.11)), 0.0, 0.92))));
}
vec3 gloss(vec3 c_11, float d_7, vec3 col, vec2 q_6, float f_5, vec3 rim, float hard) {
float k_16 = lisse(f_5, -(f_5), d_7);
if ((k_16 <= 0.0)) {
return c_11;
}
float e_16 = lisse(-0.026, -0.001, d_7);
float up = (0.5 + (0.5 * lisse(-0.2, 1.0, q_6.y)));
float side_3 = (0.34 + (0.66 * lisse(-0.1, 0.22, (q_6.x + (0.35 * (q_6.y - 0.55))))));
return mix(c_11, ((col * (0.55 + (0.6 * up))) + (((((rim * e_16) * e_16) * hard) * side_3) * 1.15)), k_16);
}
float blend(float a_7, float b_2, float k_7) {
float h_7 = (max((k_7 - abs((a_7 - b_2))), 0.0) / k_7);
return (min(a_7, b_2) - (((h_7 * h_7) * k_7) * 0.25));
}
vec3 rider(vec3 c0_, vec2 q_7, float lean, float f_6, float light) {
vec3 c_12 = vec3(0.0);
int i_4 = 0;
int i_5 = 0;
vec2 a_8 = vec2(0.0);
float tress = 9.0;
float along = 0.0;
int i_6 = 0;
c_12 = c0_;
vec2 e_17 = vec2(abs(q_7.x), q_7.y);
float t_8 = _group_0_binding_0_fs.time;
float bass = _group_0_binding_0_fs.bass;
vec3 red = vec3(0.9, 0.045, 0.06);
vec3 _e21 = tint(0.85);
vec3 cold = mix(_e21, vec3(0.75, 0.88, 1.0), 0.45);
float _e30 = _group_0_binding_0_fs.beat;
vec3 rim_1 = ((cold * (0.55 + (0.45 * _e30))) + vec3((0.1 * light)));
float _e47 = _group_0_binding_0_fs.beat;
float jolt = ((0.004 * sin((t_8 * 31.0))) + (0.006 * _e47));
float _e55 = noise(vec2((t_8 * 3.1), 4.0));
float gust = (0.6 + (0.4 * _e55));
vec3 black = (vec3(0.024, 0.024, 0.032) * (0.7 + light));
vec3 _e67 = c_12;
c_12 = (_e67 * (1.0 - (0.72 * exp((-(length(((q_7 * vec2(1.0, 3.2)) - vec2((-(lean) * 0.5), -0.05)))) * 5.0)))));
vec3 _e88 = c_12;
c_12 = (_e88 + ((red * exp((-(length(((q_7 * vec2(1.0, 2.6)) - vec2(0.0, -0.1)))) * 6.0))) * (0.12 + (0.3 * bass))));
vec3 _e109 = c_12;
c_12 = (_e109 + ((vec3(0.95, 0.97, 1.0) * exp((-(length(((q_7 - vec2(0.0, 0.62)) * vec2(1.0, 1.7)))) * 3.4))) * 0.1));
vec2 p1_ = vec2(q_7.x, (q_7.y - jolt));
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e272 = i_4;
i_4 = (_e272 + 1);
}
loop_init_3 = false;
int _e137 = i_4;
if ((_e137 < 2)) {
} else {
break;
}
{
int _e140 = i_4;
float s_8 = ((_e140 == 1) ? 1.0 : -1.0);
vec2 m_1 = vec2(((p1_.x * s_8) + ((lean * 0.1) * s_8)), p1_.y);
int _e156 = i_4;
float w1_ = (0.035 * sin(((t_8 * 13.0) + (float(_e156) * 1.9))));
int _e168 = i_4;
float w2_ = (0.055 * sin((((t_8 * 13.0) - 1.4) + (float(_e168) * 1.9))));
vec2 a_12 = vec2(0.075, 0.575);
vec2 b_5 = vec2((0.215 + (0.03 * gust)), (0.545 + w1_));
vec2 tip = vec2((0.345 + (0.06 * gust)), (0.475 + w2_));
float _e195 = limb(m_1, a_12, b_5, 0.085, 0.072);
float _e198 = limb(m_1, b_5, tip, 0.072, 0.012);
float d_12 = min(_e195, _e198);
vec3 _e200 = c_12;
vec3 _e217 = gloss(_e200, d_12, (red * (0.36 + (0.42 * lisse(-0.05, 0.05, (m_1.y - b_5.y))))), q_7, f_6, vec3(0.45, 0.20249999, 0.1575), 0.7);
c_12 = _e217;
float fold = (abs(((m_1.y - mix(a_12.y, tip.y, clamp(((m_1.x - a_12.x) / (tip.x - a_12.x)), 0.0, 1.0))) - 0.016)) - 0.0045);
vec3 _e238 = c_12;
c_12 = mix(_e238, (red * 0.2), lisse(f_6, -(f_6), max(fold, d_12)));
float _e255 = limb(m_1, (a_12 + vec2(-0.01, 0.05)), (b_5 + vec2(0.0, 0.056)), 0.032, 0.022);
float _e266 = limb(m_1, (b_5 + vec2(0.0, 0.056)), (tip + vec2(0.0, 0.014)), 0.022, 0.008);
float hem = min(_e255, _e266);
vec3 _e268 = c_12;
vec3 _e270 = gloss(_e268, hem, black, q_7, f_6, rim_1, 0.55);
c_12 = _e270;
}
}
vec3 _e274 = c_12;
float _e283 = limb(e_17, vec2(0.115, 0.56), vec2(0.285, 0.6), 0.017, 0.013);
vec3 _e287 = gloss(_e274, _e283, vec3(0.1), q_7, f_6, rim_1, 0.9);
c_12 = _e287;
vec3 _e288 = c_12;
float _e297 = limb(e_17, vec2(0.215, 0.605), vec2(0.292, 0.705), 0.006, 0.005);
vec3 _e301 = gloss(_e288, _e297, vec3(0.12), q_7, f_6, rim_1, 0.9);
c_12 = _e301;
mat2x2 _e303 = rot(0.25);
float mir = (length(((_e303 * (e_17 - vec2(0.312, 0.722))) * vec2(0.62, 1.0))) - 0.025);
vec3 _e316 = c_12;
vec3 _e318 = gloss(_e316, mir, black, q_7, f_6, rim_1, 1.0);
c_12 = _e318;
vec3 _e319 = c_12;
c_12 = mix(_e319, ((cold * 0.34) + vec3(0.1, 0.12, 0.16)), lisse(f_6, -(f_6), (mir + 0.009)));
vec3 _e332 = c_12;
float _e352 = limb(e_17, vec2(0.08, 0.5), vec2(0.185, 0.445), 0.07, 0.026);
float _e354 = blend((length(((e_17 - vec2(0.095, 0.545)) * vec2(0.85, 1.0))) - 0.09), _e352, 0.05);
vec3 _e358 = gloss(_e332, _e354, (black * 1.2), q_7, f_6, rim_1, 1.1);
c_12 = _e358;
float _e367 = box((q_7 - vec2(0.0, 0.19)), vec2(0.082, 0.19), 0.07);
vec3 _e368 = c_12;
vec3 _e374 = gloss(_e368, _e367, vec3(0.02, 0.02, 0.024), q_7, f_6, rim_1, 0.35);
c_12 = _e374;
if ((_e367 < 0.0)) {
float y_5 = asin(clamp(((q_7.y - 0.19) / 0.195), -1.0, 1.0));
float groove = abs((fract((((y_5 * 4.2) + (t_8 * 6.5)) + (e_17.x * 5.5))) - 0.5));
vec3 _e399 = c_12;
c_12 = mix(_e399, (vec3(0.075, 0.078, 0.09) + (rim_1 * 0.1)), (((lisse(0.17, 0.1, groove) * lisse(0.004, 0.016, -(_e367))) * step(0.012, e_17.x)) * 0.85));
}
vec3 _e422 = c_12;
c_12 = mix(_e422, (red * 1.05), lisse(f_6, -(f_6), max((abs((e_17.x - 0.089)) - 0.0052), (abs((q_7.y - 0.19)) - 0.105))));
vec3 _e441 = c_12;
float _e450 = limb(e_17, vec2(0.112, 0.165), vec2(0.135, 0.33), 0.02, 0.036);
vec3 _e456 = gloss(_e441, _e450, vec3(0.085, 0.088, 0.1), q_7, f_6, rim_1, 0.9);
c_12 = _e456;
vec3 _e457 = c_12;
float _e466 = box((e_17 - vec2(0.135, 0.345)), vec2(0.062, 0.07), 0.026);
vec3 _e470 = gloss(_e457, _e466, (black * 1.5), q_7, f_6, rim_1, 0.9);
c_12 = _e470;
vec3 _e471 = c_12;
float _e481 = box((e_17 - vec2(0.135, 0.345)), vec2(0.042, 0.048), 0.018);
c_12 = mix(_e471, red, lisse(f_6, -(f_6), max((abs(_e481) - 0.0035), (0.1 - e_17.x))));
vec3 _e491 = c_12;
vec3 _e511 = gloss(_e491, max((abs((q_7.y - 0.402)) - 0.02), ((e_17.x - 0.104) + (0.5 * (0.4 - q_7.y)))), (black * 1.4), q_7, f_6, rim_1, 0.8);
c_12 = _e511;
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e658 = i_5;
i_5 = (_e658 + 1);
}
loop_init_4 = false;
int _e514 = i_5;
if ((_e514 < 2)) {
} else {
break;
}
{
int _e517 = i_5;
int _e523 = i_5;
vec2 o_3 = vec2((0.243 + (0.026 * float(_e517))), (0.3 - (0.108 * float(_e523))));
vec2 m_2 = (e_17 - o_3);
float _e538 = limb(m_2, vec2(-0.09, 0.075), vec2(0.0), 0.036, 0.05);
if ((_e538 < f_6)) {
float x_8 = (dot(m_2, vec2(0.6392015, 0.7690393)) / 0.05);
vec3 metal = ((mix(vec3(0.1, 0.11, 0.14), vec3(0.92, 0.95, 1.0), pow((0.5 + (0.5 * sin(((x_8 * 4.6) + 0.9)))), 2.2)) * (0.5 + (0.55 * light))) + (rim_1 * 0.22));
vec3 _e574 = c_12;
c_12 = mix(_e574, metal, lisse(f_6, -(f_6), _e538));
}
float r_3 = length(m_2);
vec3 _e579 = c_12;
c_12 = mix(_e579, ((vec3(0.8, 0.84, 0.92) * (0.6 + (0.4 * light))) * (0.7 + ((0.5 * m_2.y) / 0.05))), lisse(f_6, -(f_6), (abs((r_3 - 0.045)) - 0.006)));
vec3 _e605 = c_12;
c_12 = mix(_e605, (vec3(0.012) + ((mix(red, vec3(1.0, 0.62, 0.2), 0.5) * (0.12 + (1.0 * bass))) * exp((-(r_3) * 42.0)))), lisse(f_6, -(f_6), (r_3 - 0.039)));
vec3 _e630 = c_12;
vec3 _e636 = tint(0.9);
c_12 = (_e630 + (((mix(vec3(1.0, 0.35, 0.12), _e636, 0.35) * exp((-(length(((m_2 + vec2(0.0, 0.05)) * vec2(1.0, 0.55)))) * 16.0))) * bass) * 0.38));
}
}
vec2 hip = vec2(0.055, 0.52);
vec2 knee = vec2(0.18, 0.462);
vec2 heel = vec2(0.14, 0.258);
vec3 _e669 = c_12;
float _e672 = limb(e_17, hip, knee, 0.07, 0.058);
vec3 _e683 = gloss(_e669, _e672, (vec3(0.62, 0.45, 0.38) * (0.45 + (0.5 * light))), q_7, f_6, rim_1, 0.35);
c_12 = _e683;
float _e688 = limb(e_17, mix(hip, knee, 0.48), knee, 0.066, 0.059);
float _e691 = limb(e_17, knee, heel, 0.058, 0.033);
float _e698 = limb(e_17, heel, (heel + vec2(0.022, -0.03)), 0.033, 0.024);
float boot = min(_e688, min(_e691, _e698));
vec3 _e701 = c_12;
vec3 _e707 = gloss(_e701, boot, vec3(0.018, 0.018, 0.026), q_7, f_6, rim_1, 1.25);
c_12 = _e707;
float shine_1 = (abs(((e_17.x - mix(heel.x, knee.x, clamp(((q_7.y - heel.y) / (knee.y - heel.y)), 0.0, 1.0))) - 0.02)) - 0.004);
vec3 _e728 = c_12;
c_12 = mix(_e728, (rim_1 * 0.75), (lisse(f_6, -(f_6), max(shine_1, max((0.275 - q_7.y), (q_7.y - 0.435)))) * 0.7));
vec3 _e744 = c_12;
float _e761 = limb(e_17, hip, knee, 0.069, 0.059);
c_12 = mix(_e744, (red * 0.9), lisse(f_6, -(f_6), max((abs((dot((e_17 - mix(hip, knee, 0.48)), normalize((knee - hip))) + 0.018)) - 0.004), _e761)));
float tail = max(max(((e_17.x - 0.066) - (0.34 * max((q_7.y - 0.415), 0.0))), (0.392 - q_7.y)), (q_7.y - 0.5));
vec3 _e784 = c_12;
vec3 _e790 = gloss(_e784, (tail - 0.01), (black * 1.5), q_7, f_6, rim_1, 1.0);
c_12 = _e790;
float lamp = max((abs(((q_7.y - 0.44) - (0.16 * e_17.x))) - 0.0095), (e_17.x - 0.06));
float _e808 = _group_0_binding_0_fs.up.x;
float brake = (0.6 + (0.8 * _e808));
vec3 _e813 = c_12;
c_12 = mix(_e813, ((red * brake) + (vec3(0.35, 0.12, 0.08) * brake)), lisse(f_6, -(f_6), lamp));
vec3 _e824 = c_12;
c_12 = (_e824 + (((red * exp((-(max(lamp, 0.0)) * 17.0))) * 0.36) * brake));
vec3 _e836 = c_12;
float _e845 = box((q_7 - vec2(0.0, 0.352)), vec2(0.046, 0.026), 0.005);
vec3 _e851 = gloss(_e836, _e845, vec3(0.3, 0.31, 0.34), q_7, f_6, rim_1, 0.3);
c_12 = _e851;
vec2 p2_ = vec2((q_7.x + ((lean * 0.1) * lisse(0.45, 0.95, q_7.y))), (q_7.y - jolt));
vec2 g_7 = vec2(abs(p2_.x), p2_.y);
float _e876 = limb(p2_, vec2(0.0, 0.525), vec2(0.0, 0.725), 0.094, 0.116);
float _e885 = limb(g_7, vec2(0.03, 0.765), vec2(0.108, 0.748), 0.064, 0.056);
float _e887 = blend(_e876, _e885, 0.05);
vec2 elbow = vec2(0.232, 0.655);
float _e896 = limb(g_7, vec2(0.112, 0.748), elbow, 0.055, 0.044);
float _e902 = limb(g_7, elbow, vec2(0.268, 0.602), 0.043, 0.027);
float arm = min(_e896, _e902);
vec3 _e904 = c_12;
vec3 _e908 = gloss(_e904, arm, (black * 1.1), q_7, f_6, rim_1, 1.0);
c_12 = _e908;
vec3 _e909 = c_12;
c_12 = mix(_e909, (red * 0.8), lisse(f_6, -(f_6), max((abs(dot((g_7 - vec2(0.262, 0.612)), vec2(0.5523804, -0.8335922))) - 0.0045), arm)));
vec3 _e927 = c_12;
vec3 _e931 = gloss(_e927, _e887, (black * 1.25), q_7, f_6, rim_1, 0.95);
c_12 = _e931;
if ((_e887 < 0.0)) {
float seam = (abs(((g_7.x - 0.055) - (0.16 * (p2_.y - 0.55)))) - 0.0014);
vec3 _e946 = c_12;
c_12 = mix(_e946, (vec3(0.075, 0.078, 0.092) + (rim_1 * 0.1)), (lisse(f_6, -(f_6), seam) * 0.8));
float crease = abs((fract((((p2_.y + (((0.25 * g_7.x) * g_7.x) * 9.0)) * 15.0) + (0.12 * sin((t_8 * 9.0))))) - 0.5));
vec3 _e980 = c_12;
c_12 = (_e980 * (1.0 - ((0.3 * lisse(0.3, 0.0, crease)) * lisse(0.66, 0.54, p2_.y))));
}
vec3 _e994 = c_12;
float _e997 = _group_0_binding_0_fs.beat;
c_12 = mix(_e994, (red * (0.55 + (0.35 * _e997))), lisse(f_6, -(f_6), max((abs((((p2_.y - 0.47) - (0.2 * g_7.x)) - (0.006 * sin(((p2_.x * 40.0) + (t_8 * 14.0)))))) - 0.011), (g_7.x - 0.105))));
float _e1049 = limb(p2_, vec2(0.0, 0.79), vec2(0.0, 0.7), 0.056, 0.012);
float _e1051 = blend((length(((p2_ - vec2(0.0, 0.8)) * vec2(0.82, 1.15))) - 0.088), _e1049, 0.04);
vec3 _e1052 = c_12;
vec3 _e1056 = gloss(_e1052, _e1051, (black * 1.35), q_7, f_6, rim_1, 0.9);
c_12 = _e1056;
vec3 _e1057 = c_12;
c_12 = mix(_e1057, (red * 0.62), lisse(f_6, -(f_6), max((abs((length(((p2_ - vec2(0.0, 0.838)) * vec2(0.8, 1.7))) - 0.066)) - 0.007), _e1051)));
float _e1083 = _group_0_binding_0_fs.beat;
vec2 head = (p2_ - vec2((-(lean) * 0.05), (0.925 + (0.004 * _e1083))));
vec3 hair = ((vec3(0.98, 0.89, 0.72) * (0.58 + (0.5 * light))) + (cold * 0.05));
float _e1127 = limb(vec2(abs(head.x), head.y), vec2(0.05, -0.015), vec2((0.066 + (0.006 * sin((t_8 * 9.0)))), -0.082), 0.024, 0.006);
float _e1129 = blend((length((head * vec2(1.06, 0.94))) - 0.076), _e1127, 0.02);
vec3 _e1130 = c_12;
vec3 _e1132 = gloss(_e1130, _e1129, hair, q_7, f_6, rim_1, 0.75);
c_12 = _e1132;
if ((_e1129 < 0.0)) {
float part = sin(((head.x / (0.05 + (abs((head.y - 0.055)) * 0.9))) * 9.0));
vec3 _e1148 = c_12;
c_12 = (_e1148 * (0.92 + (0.1 * part)));
}
vec2 knot = (head - vec2(0.0, 0.058));
float blow = ((0.55 + (0.45 * sin((t_8 * 0.9)))) - (lean * 1.3));
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e1257 = i_6;
i_6 = (_e1257 + 1);
}
loop_init_5 = false;
int _e1177 = i_6;
if ((_e1177 < 7)) {
} else {
break;
}
{
int _e1180 = i_6;
float j_2 = float(_e1180);
vec2 _e1182 = a_8;
vec2 b_6 = (_e1182 + vec2(((blow * (0.004 + (0.0125 * j_2))) + ((0.013 * sin(((t_8 * 7.5) - (j_2 * 0.9)))) * (0.4 + (0.3 * j_2)))), ((-0.056 + ((0.0045 * j_2) * (0.5 + gust))) + (0.008 * sin((((t_8 * 7.5) - (j_2 * 0.9)) + 1.0))))));
float ra = ((0.03 + (0.016 * sin((min((j_2 / 7.0), 1.0) * 3.14159)))) - (0.003 * j_2));
float rb = ((0.03 + (0.016 * sin((((j_2 + 1.0) / 7.0) * 3.14159)))) - (0.003 * (j_2 + 1.0)));
vec2 _e1252 = a_8;
float _e1253 = limb(knot, _e1252, b_6, ra, rb);
float _e1254 = tress;
if ((_e1253 < _e1254)) {
tress = _e1253;
along = j_2;
}
a_8 = b_6;
}
}
float _e1259 = tress;
if ((_e1259 < 0.05)) {
float _e1262 = tress;
float _e1263 = along;
float wisp = (_e1262 + ((0.01 * lisse(1.0, 6.0, _e1263)) * sin((((knot.x * 120.0) + (knot.y * 60.0)) + (t_8 * 6.0)))));
float dark = (lisse(0.022, 0.0, wisp) * min((step(0.0, wisp) * 0.75), 1.0));
vec3 _e1292 = c_12;
c_12 = mix(_e1292, vec3(0.012, 0.01, 0.016), (dark * lisse(0.02, -0.02, min(_e887, min(_e1129, _e1051)))));
float k_17 = lisse(f_6, -(f_6), wisp);
float edge = lisse(-0.02, 0.0, wisp);
float lock = ((0.8 + (0.22 * sin(((knot.x * 190.0) + (4.0 * sin(((knot.y * 24.0) + (t_8 * 5.0)))))))) + (0.1 * sin(((knot.x * 410.0) + (knot.y * 90.0)))));
vec3 _e1338 = c_12;
float _e1340 = along;
c_12 = mix(_e1338, ((((hair * lock) * (1.08 - (0.03 * _e1340))) * (1.0 - (0.42 * edge))) + (((rim_1 * edge) * 0.3) * lisse(-0.03, 0.05, knot.x))), k_17);
}
vec2 w_3 = vec2(abs(knot.x), knot.y);
float sw = (0.006 * sin((t_8 * 12.0)));
float _e1378 = limb(w_3, vec2(0.0), vec2(0.052, (0.026 + sw)), 0.006, 0.02);
float _e1388 = limb(w_3, vec2(0.052, (0.026 + sw)), vec2(0.04, 0.004), 0.02, 0.008);
float loop = min(_e1378, _e1388);
float _e1406 = limb(knot, vec2(0.0), vec2((0.075 + (blow * 0.03)), (-0.048 + (0.014 * sin((t_8 * 11.0))))), 0.006, 0.01);
float _e1425 = limb(knot, vec2(0.0), vec2((-0.07 + (blow * 0.03)), (-0.058 + (0.014 * sin(((t_8 * 11.0) + 1.5))))), 0.006, 0.01);
float ends = min(_e1406, _e1425);
float ribbon = min(min(loop, ends), (length(knot) - 0.014));
vec3 _e1432 = c_12;
c_12 = mix(_e1432, ((vec3(0.02, 0.019, 0.026) + ((rim_1 * 0.16) * lisse(-0.008, 0.0, ribbon))) + vec3((0.05 * lisse(0.006, 0.0, abs(((w_3.y - (0.45 * w_3.x)) - 0.004)))))), lisse(f_6, -(f_6), ribbon));
vec3 _e1462 = c_12;
return _e1462;
}
vec3 effect(View v_2) {
vec3 c_13 = vec3(0.0);
float z = 400.0;
float road = 0.0;
float near = 0.0;
vec3 soil = vec3(0.0);
vec3 shine = vec3(0.0);
vec3 tar = vec3(0.0);
vec3 over = vec3(0.0);
float left = 1.0;
int i_7 = 0;
bool local_12 = false;
bool local_13 = false;
int j = 0;
bool local_14 = false;
bool local_15 = false;
bool local_16 = false;
bool local_17 = false;
int i_8 = 0;
bool local_18 = false;
bool local_19 = false;
bool local_20 = false;
bool local_21 = false;
bool local_22 = false;
bool local_23 = false;
bool local_24 = false;
float f_11 = v_2.force;
float _e4 = _group_0_binding_0_fs.time;
float go = (_e4 * 8.5);
float _e9 = bend((go + 2.5));
float _e14 = bend(((go + 2.5) + 1.0));
float slope = (_e14 - _e9);
float _e19 = _group_0_binding_0_fs.side.x;
float ship = ((_e19 - 1.0) * 0.66);
float _e27 = _group_0_binding_0_fs.up.x;
float hop = ((0.01 * _e27) * f_11);
vec2 _e32 = centre(v_2.uv);
float roll = clamp((slope * 0.16), -0.1, 0.1);
float _e40 = _group_0_binding_0_fs.time;
float sky = ((0.035 + (0.012 * sin((_e40 * 0.23)))) + hop);
mat2x2 _e49 = rot(roll);
vec2 p_11 = (_e49 * _e32);
float y_6 = (p_11.y - sky);
float k0_ = ((_e9 - (slope * 2.5)) - (ship * 0.35));
if ((y_6 <= 0.004)) {
float _e72 = ratio();
vec3 _e76 = faraway(vec2((p_11.x + (slope * 0.55)), max(-(y_6), 0.0)), (_e72 * 0.5), 0.0);
vec3 _e78 = tint(0.65);
float _e87 = _group_0_binding_0_fs.bass;
c_13 = (_e76 + ((((_e78 * exp((y_6 * 13.0))) * 0.12) * _e87) * f_11));
}
float _e91 = aspect_1();
float a_13 = clamp(_e91, 0.75, 2.1);
float _e103 = _group_0_binding_0_fs.beat;
float tall_5 = ((0.225 * min(1.0, (1.75 / a_13))) * (1.0 + ((0.03 * _e103) * f_11)));
vec2 half_1 = (vec2(a_13, 1.0) * tall_5);
float _e115 = bend((go + 26.0));
vec2 mid_3 = vec2(clamp((-(((_e115 - k0_) - (slope * 26.0))) * -0.018), -0.16, 0.16), -0.25);
vec2 o_4 = ((p_11 - mid_3) - vec2(0.0, sky));
float _e133 = box(o_4, half_1, 0.012);
vec3 _e142 = crop(((o_4 / half_1) * 0.5), a_13, vec2(0.5), 1.0, (tall_5 * 2.0));
vec3 _e143 = c_13;
float _e146 = _group_0_binding_0_fs.beat;
float _e152 = covered(_e133);
vec3 _e157 = tint((0.5 + o_4.x));
float _e167 = _group_0_binding_0_fs.size.y;
float _e174 = _group_0_binding_0_fs.beat;
c_13 = (mix(_e143, (_e142 * (1.0 + (0.08 * _e146))), _e152) + (mix(_e157, vec3(1.0), 0.3) * ((exp(((-(abs(_e133)) * _e167) * 0.3)) * (0.5 + (0.7 * _e174))) + (exp((-(max(_e133, 0.0)) * 14.0)) * 0.12))));
if ((y_6 > 0.0005)) {
z = (1.02 / y_6);
float _e202 = z;
float _e204 = z;
float _e206 = bend((go + _e204));
float _e208 = z;
float x_9 = ((p_11.x * _e202) - ((_e206 - k0_) - (slope * _e208)));
float _e212 = z;
float fog_1 = exp((-(_e212) * 0.03));
float _e217 = z;
float _e218 = px();
float fine_1 = (_e217 * _e218);
near = fog_1;
float edge_1 = (abs(x_9) - 1.02);
road = lisse(fine_1, -(fine_1), edge_1);
vec3 _e225 = fog();
vec3 _e226 = bright();
float _e232 = z;
float _e237 = noise(vec2((x_9 * 1.6), ((_e232 + go) * 1.1)));
float _e242 = z;
float rip = (((_e237 - 0.5) * 0.045) * min((_e242 * 0.2), 1.4));
vec2 m_3 = (vec2((p_11.x + (rip * 0.6)), ((-(y_6) * 0.92) + rip)) - mid_3);
float _e259 = box(m_3, half_1, 0.012);
vec3 _e266 = air(clamp((y_6 * 1.6), 0.0, 1.0), 0.5);
shine = _e266;
if ((_e259 < 0.05)) {
vec3 _e270 = shine;
vec3 _e284 = crop((clamp((m_3 / half_1), vec2(-1.0), vec2(1.0)) * 0.5), a_13, vec2(0.5), 1.0, (tall_5 * 0.3));
shine = mix(_e270, _e284, lisse(0.03, -0.03, _e259));
}
float _e289 = road;
if ((_e289 < 1.0)) {
float _e292 = z;
int _e301 = country(((_e292 / 8.5) + (0.25 * sin((x_9 * 1.7)))));
float _e302 = z;
vec4 _e306 = land(_e301, x_9, ((_e302 + go) - 4096.0 * trunc((_e302 + go) / 4096.0)), fine_1);
vec3 _e309 = shine;
float _e314 = _group_0_binding_0_fs.land.w;
float _e317 = z;
float _e322 = noise((vec2(x_9, (_e317 + go)) * 0.8));
soil = mix((_e306.xyz * _e226), _e309, clamp((_e306.w + ((0.32 * _e314) * _e322)), 0.0, 0.75));
float _e329 = z;
float gl = (abs((fract(((_e329 + go) / 3.0)) - 0.5)) * 3.0);
vec3 _e339 = soil;
vec3 _e341 = tint(0.3);
float _e350 = is_night();
soil = (_e339 + ((((_e341 * exp((-(gl) * 16.0))) * 0.07) * fog_1) * _e350));
}
float _e363 = z;
float _e368 = noise(vec2((x_9 * 30.0), ((_e363 + go) * 9.0)));
tar = ((vec3(0.115, 0.115, 0.13) * (vec3(0.35) + _e226)) * (0.9 + ((0.16 * _e368) * fog_1)));
vec3 _e376 = tar;
vec3 _e377 = shine;
float _e381 = _group_0_binding_0_fs.land.w;
tar = mix(_e376, _e377, (0.05 + (0.33 * _e381)));
vec3 _e387 = tar;
vec3 _e389 = tint(0.75);
float _e393 = _group_0_binding_0_fs.level1_.x;
tar = (_e387 + ((_e389 * _e393) * 0.05));
float lane = (abs((fract(((x_9 + 1.02) / 0.68)) - 0.5)) * 0.68);
float _e408 = z;
float dash = step(0.45, fract(((_e408 + go) * 0.42)));
vec3 _e415 = tar;
tar = (_e415 + ((((vec3(0.55) * lisse((0.014 + fine_1), 0.014, (0.34 - lane))) * dash) * fog_1) * step(edge_1, -0.12)));
float _e431 = z;
float _e437 = _group_0_binding_0_fs.shape.w;
float _e449 = _group_0_binding_0_fs.shape.w;
float wave = (exp((-(abs(((_e431 - 2.5) - (_e437 * 34.0)))) * 0.7)) * exp((-(_e449) * 2.2)));
vec3 _e455 = tar;
vec3 _e457 = tint(0.85);
tar = (_e455 + (((_e457 * wave) * 0.55) * f_11));
vec3 _e463 = soil;
vec3 _e464 = tar;
float _e465 = road;
c_13 = mix(_e463, _e464, _e465);
float rail = (exp((-(abs(edge_1)) * 26.0)) + lisse((0.03 + fine_1), (0.03 - fine_1), abs(edge_1)));
vec3 _e479 = c_13;
float _e480 = z;
vec3 _e485 = tint(fract(((_e480 + go) * 0.02)));
float _e491 = z;
float _e497 = band(clamp((_e491 * 0.03), 0.0, 0.9));
float _e505 = _group_0_binding_0_fs.beat;
c_13 = (_e479 + (((mix(_e485, vec3(1.0), 0.25) * rail) * ((0.42 + ((0.8 * _e497) * f_11)) + (0.4 * _e505))) * fog_1));
vec3 _e512 = c_13;
c_13 = mix(_e225, _e512, ((fog_1 * 0.94) + 0.06));
}
vec3 _e523 = fog();
bool loop_init_6 = true;
while(true) {
if (!loop_init_6) {
int _e836 = i_7;
i_7 = (_e836 + 1);
}
loop_init_6 = false;
int _e527 = i_7;
if ((_e527 < 7)) {
float _e532 = left;
local_12 = (_e532 > 0.02);
} else {
local_12 = false;
}
bool _e536 = local_12;
if (_e536) {
} else {
break;
}
{
int _e539 = i_7;
float n_3 = ((floor((go / 6.5)) + float(_e539)) + 1.0);
float pz = ((n_3 * 6.5) - go);
if ((pz >= 1.5)) {
int _e550 = i_7;
local_13 = (_e550 < 6);
} else {
local_13 = false;
}
bool _e554 = local_13;
if (_e554) {
float _e556 = bend((go + pz));
float cx = ((_e556 - k0_) - (slope * pz));
j = 0;
bool loop_init_7 = true;
while(true) {
if (!loop_init_7) {
int _e719 = j;
j = (_e719 + 1);
}
loop_init_7 = false;
int _e562 = j;
if ((_e562 < 2)) {
} else {
break;
}
{
int _e565 = j;
float s_9 = ((_e565 == 1) ? 1.0 : -1.0);
vec2 foot = vec2((cx + (s_9 * 2.75)), pz);
vec2 way = vec2((0.9 * s_9), -0.436);
vec2 nor = vec2(way.y, -(way.x));
float t_9 = (dot(foot, nor) / dot(vec2(p_11.x, 1.0), nor));
if ((t_9 < 0.8)) {
continue;
}
vec2 h_8 = ((vec2(p_11.x, 1.0) * t_9) - foot);
vec2 q_18 = vec2((dot(h_8, way) * s_9), (((y_6 * t_9) - 1.02) + 1.42));
float _e607 = box(q_18, vec2(1.15), 0.04);
float _e608 = px();
float fine_2 = (t_9 * _e608);
float g_8 = fract((((n_3 * 0.3125) + (s_9 * 0.22)) + 0.5));
float _e620 = slip(1.4, 2.4, t_9);
float _e623 = slip(40.0, 33.0, t_9);
float haze = (_e620 * _e623);
float thin = exp((-(t_9) * 0.022));
if ((_e607 < fine_2)) {
float _e632 = band((g_8 * 0.9));
vec3 _e644 = tile(floor((g_8 * 16.0)), ((q_18 / vec2(2.24)) + vec2(0.5)), (2.3 / t_9));
float _e652 = _group_0_binding_0_fs.beat;
vec3 pic = (_e644 * ((0.52 + ((0.65 * _e632) * f_11)) + (0.2 * _e652)));
float rim_2 = lisse((-0.055 - fine_2), (-0.055 + fine_2), _e607);
float _e669 = left;
float o_5 = ((clamp((0.5 - (_e607 / fine_2)), 0.0, 1.0) * haze) * _e669);
vec3 _e671 = over;
vec3 _e672 = tint(g_8);
float _e675 = _group_0_binding_0_fs.beat;
over = (_e671 + (mix(_e523, mix(pic, (_e672 * (0.7 + (0.8 * _e675))), rim_2), thin) * o_5));
float _e685 = left;
left = (_e685 - o_5);
} else {
if ((abs(q_18.x) < 0.05)) {
local_14 = (q_18.y > 1.1);
} else {
local_14 = false;
}
bool _e697 = local_14;
if (_e697) {
local_15 = ((y_6 * t_9) < 1.02);
} else {
local_15 = false;
}
bool _e704 = local_15;
if (_e704) {
vec3 _e705 = over;
vec3 _e706 = tint(g_8);
float _e711 = left;
over = (_e705 + ((mix(_e523, (_e706 * 0.35), thin) * haze) * _e711));
float _e714 = left;
left = (_e714 * (1.0 - haze));
}
}
}
}
}
float dz = (pz + (6.5 * 0.5));
if (!((dz < 1.6))) {
local_16 = ((y_6 * dz) > 1.22);
} else {
local_16 = true;
}
bool _e733 = local_16;
if (_e733) {
continue;
}
int _e736 = country((dz / 8.5));
float size_1 = ((_e736 == 0) ? 3.0 : ((_e736 == 1) ? 3.6 : ((_e736 == 2) ? 6.4 : ((_e736 == 3) ? 3.3 : 5.4))));
float _e757 = bend((go + dz));
float s_10 = (((p_11.x * dz) > ((_e757 - k0_) - (slope * dz))) ? 1.0 : -1.0);
vec2 _e772 = hash2_(vec2((n_3 - 512.0 * trunc(n_3 / 512.0)), ((s_10 * 3.0) + 5.0)));
float _e774 = bend((go + dz));
float at_2 = (((_e774 - k0_) - (slope * dz)) + (s_10 * ((4.0 + (size_1 * 0.5)) + (0.9 * _e772.y))));
vec2 q_19 = (vec2(((p_11.x * dz) - at_2), (1.02 - (y_6 * dz))) / vec2(size_1));
if (!((abs(q_19.x) > 0.5))) {
local_17 = (q_19.y > 1.02);
} else {
local_17 = true;
}
bool _e808 = local_17;
if (_e808) {
continue;
}
float _e809 = px();
vec4 _e812 = landmark(_e736, q_19, _e772, ((dz * _e809) / size_1));
float _e816 = slip(1.6, 3.2, dz);
float _e822 = left;
float w_4 = (((_e812.w * _e816) * lisse(50.0, 38.0, dz)) * _e822);
vec3 _e824 = over;
over = (_e824 + (mix(_e523, _e812.xyz, exp((-(dz) * 0.024))) * w_4));
float _e833 = left;
left = (_e833 - w_4);
}
}
vec3 _e838 = c_13;
float _e839 = left;
vec3 _e841 = over;
c_13 = ((_e838 * _e839) + _e841);
vec3 ray = vec3(p_11.x, y_6, 1.0);
float _e847 = z;
float _e849 = z;
float _e851 = bend((go + _e849));
float _e853 = z;
float across = ((p_11.x * _e847) - ((_e851 - k0_) - (slope * _e853)));
bool loop_init_8 = true;
while(true) {
if (!loop_init_8) {
int _e1133 = i_8;
i_8 = (_e1133 + 1);
}
loop_init_8 = false;
int _e859 = i_8;
if ((_e859 < 16)) {
local_18 = (y_6 > 0.0005);
} else {
local_18 = false;
}
bool _e867 = local_18;
if (_e867) {
local_19 = (abs(across) < 2.4);
} else {
local_19 = false;
}
bool _e874 = local_19;
if (_e874) {
} else {
break;
}
{
int _e875 = i_8;
vec2 _e876 = gem(_e875);
if ((_e876.x > 50.0)) {
break;
}
int w_5 = (int(_e876.y) % 64);
float bz = (2.5 + (_e876.x * 8.5));
if ((_e876.x >= 0.0)) {
float _e894 = z;
if (!((_e894 < (bz - 2.2)))) {
float _e901 = z;
local_21 = (_e901 > max((bz + 2.2), ((1.55 * bz) + 0.5)));
} else {
local_21 = true;
}
bool _e911 = local_21;
local_20 = _e911;
} else {
local_20 = false;
}
bool _e913 = local_20;
if (_e913) {
continue;
}
float _e922 = bend((go + bz));
float x_10 = (((((float((w_5 % 4)) - 1.0) * 0.68) + _e922) - k0_) - (slope * bz));
vec3 _e929 = paint((w_5 / 4));
if ((_e876.x < 0.0)) {
float t_10 = -(_e876.x);
float _e944 = bend((go + 2.5));
vec2 m_4 = (vec2((((((float((w_5 % 4)) - 1.0) * 0.68) + _e944) - k0_) - (slope * 2.5)), 0.82) / vec2(2.5));
float l_4 = length((vec2(p_11.x, y_6) - m_4));
vec3 _e959 = c_13;
c_13 = (_e959 + ((mix(_e929, vec3(1.0), 0.4) * ((exp((-(abs(((l_4 - 0.05) - (t_10 * 0.55)))) * 60.0)) * exp((-(t_10) * 7.0))) + ((exp((-(l_4) * 20.0)) * exp((-(t_10) * 11.0))) * 0.8))) * f_11));
continue;
}
vec3 mid3_ = vec3(x_10, 0.81, bz);
vec3 h3_ = vec3(0.245, 0.15, 0.26);
vec3 n0_ = ((mid3_ - h3_) / ray);
vec3 n1_ = ((mid3_ + h3_) / ray);
vec3 lo = min(n0_, n1_);
vec3 hi = max(n0_, n1_);
float t0_ = max(max(lo.x, lo.y), lo.z);
float t1_ = min(min(hi.x, hi.y), hi.z);
float _e1017 = z;
float _e1019 = z;
float sh = length(((vec2((p_11.x * _e1017), _e1019) - vec2(x_10, bz)) * vec2(1.0, 0.8)));
if ((y_6 > 0.0)) {
vec3 _e1030 = c_13;
float _e1037 = road;
c_13 = (_e1030 * (1.0 - ((0.45 * exp((-(sh) * 5.0))) * _e1037)));
vec3 _e1042 = c_13;
float _e1050 = road;
c_13 = (_e1042 + (((_e929 * exp((-(sh) * 3.2))) * 0.22) * _e1050));
}
if ((t0_ < t1_)) {
local_22 = (t1_ > 0.0);
} else {
local_22 = false;
}
bool _e1059 = local_22;
if (_e1059) {
vec3 hit = ((ray * t0_) - mid3_);
vec3 q_20 = (abs(hit) / h3_);
float top = step(max(lo.x, lo.z), lo.y);
float e_18 = ((top > 0.5) ? max(min(q_20.x, q_20.z), 0.0) : max(min(q_20.x, q_20.y), min(max(q_20.x, q_20.y), q_20.z)));
float rim_3 = lisse(0.8, 0.94, e_18);
vec3 face_1 = (_e929 * ((top > 0.5) ? 1.12 : (0.62 + (0.3 * (0.5 - ((hit.y / h3_.y) * 0.5))))));
vec3 _e1105 = c_13;
float _e1113 = _group_0_binding_0_fs.beat;
float _e1124 = _group_0_binding_0_fs.beat;
c_13 = mix(_e1105, ((face_1 + ((mix(_e929, vec3(1.0), 0.6) * rim_3) * (0.6 + (0.5 * _e1113)))) + ((_e929 * 0.25) * _e1124)), exp((-(bz) * 0.018)));
break;
}
}
}
vec3 _e1135 = c_13;
vec3 _e1136 = rained(_e1135, p_11);
c_13 = _e1136;
float _e1140 = _group_0_binding_0_fs.side.x;
float _e1144 = _group_0_binding_0_fs.side.x;
float lane_1 = (_e1140 - roundEven(_e1144));
float _e1149 = bend((go + 2.5));
float sx = ((((_e1149 - k0_) - (slope * 2.5)) + ship) / 2.5);
float lean_1 = clamp(((-(slope) * 0.55) - (lane_1 * 0.85)), -0.55, 0.55);
vec2 foot_1 = vec2(sx, 0.394);
mat2x2 _e1168 = rot(lean_1);
vec2 q_21 = ((_e1168 * vec2((p_11.x - foot_1.x), (foot_1.y - y_6))) / vec2(0.335));
if (!((abs(q_21.x) > 0.95))) {
local_23 = (q_21.y < -0.25);
} else {
local_23 = true;
}
bool _e1190 = local_23;
if (!(_e1190)) {
local_24 = (q_21.y > 1.35);
} else {
local_24 = true;
}
bool _e1198 = local_24;
if (_e1198) {
vec3 _e1199 = c_13;
return _e1199;
}
vec3 _e1200 = c_13;
float _e1201 = px();
vec3 _e1206 = bright();
float _e1208 = luma((vec3(1.0) * _e1206));
vec3 _e1209 = rider(_e1200, q_21, lean_1, (_e1201 / 0.335), _e1208);
return _e1209;
}
vec3 scene(vec2 uv_7) {
View _e1 = view(uv_7, uv_7);
vec3 _e2 = effect(_e1);
return _e2;
}
vec3 earlier(vec2 uv_8, float zoom_1) {
float _e5 = _group_0_binding_0_fs.ground.w;
if ((_e5 > 0.5)) {
vec2 q_22 = ((((uv_8 - vec2(0.5)) * 1.12) / vec2(zoom_1)) + vec2(0.5));
vec4 _e21 = textureLod(_group_1_binding_1_fs, vec2(q_22), 0.0);
float _e24 = vignette(q_22, 0.35);
return (_e21.xyz / vec3(_e24));
}
float _e30 = _group_0_binding_0_fs.photo.y;
Place _e33 = place(uv_8, _e30, zoom_1, vec2(0.0));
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
float t_11 = _group_0_binding_0_fs.look.w;
float e_19 = ((t_11 * t_11) * (3.0 - (2.0 * t_11)));
float k_18 = sin((t_11 * 3.14159));
vec2 uv_9 = in_.uv;
float _e18 = _group_0_binding_0_fs.drift.w;
int kind_1 = ((t_11 < 1.0) ? int((_e18 + 0.5)) : -1);
q = uv_9;
if ((kind_1 == 1)) {
q = (((uv_9 - vec2(0.5)) * (1.0 + (0.5 * (1.0 - e_19)))) + vec2(0.5));
}
if ((kind_1 == 2)) {
vec2 _e44 = glitch(uv_9, k_18);
q = _e44;
}
vec2 _e45 = q;
vec3 _e46 = scene(_e45);
c = _e46;
if ((kind_1 >= 0)) {
vec2 _e50 = q;
vec3 _e62 = earlier(((kind_1 == 2) ? _e50 : uv_9), ((kind_1 == 1) ? (1.12 + (e_19 * 0.9)) : 1.12));
switch(kind_1) {
case 1: {
vec3 _e63 = c;
c = mix(_e62, _e63, lisse(0.35, 0.75, e_19));
break;
}
case 2: {
vec3 _e68 = c;
float _e70 = q.y;
float _e76 = _group_0_binding_0_fs.time;
float _e81 = hash(vec2(floor((_e70 * 18.0)), floor((_e76 * 16.0))));
vec4 _e86 = _group_0_binding_0_fs.accent;
c = (((_e81 < e_19) ? _e68 : _e62) + ((_e86.xyz * k_18) * 0.12));
break;
}
case 3: {
float _e92 = ratio();
float _e101 = _group_0_binding_0_fs.photo.w;
float _e104 = fbm((((uv_9 * vec2(_e92, 1.0)) * 5.0) + vec2(_e101)));
float n_4 = (_e104 * 1.15);
float d_13 = (((e_19 * 1.2) - 0.1) - n_4);
vec3 _e112 = c;
vec4 _e119 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e112, lisse(-0.01, 0.01, d_13)) + ((_e119.xyz * exp((-(abs(d_13)) * 45.0))) * 1.2));
break;
}
case 5: {
float x_11 = ((floor((uv_9.x * 56.0)) + 0.5) / 56.0);
float _e144 = band((abs(((x_11 * 2.0) - 1.0)) * 0.9));
float _e163 = hash(vec2((x_11 * 90.0), 2.0));
float d_14 = ((((uv_9.y - 1.06) + (e_19 * 1.16)) + (k_18 * ((0.5 * _e144) - 0.12))) + ((0.03 * k_18) * _e163));
vec3 _e166 = c;
float _e170 = _group_0_binding_0_fs.size.y;
vec3 _e176 = tint(x_11);
c = (mix(_e62, _e166, clamp((d_14 * _e170), 0.0, 1.0)) + (((_e176 * exp((-(abs(d_14)) * 70.0))) * k_18) * 0.9));
break;
}
case 4: {
float d_15 = ((((e_19 * 1.2) - 0.1) - (uv_9.x * 0.8)) - (uv_9.y * 0.2));
vec3 _e199 = c;
vec4 _e206 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e199, lisse(-0.02, 0.02, d_15)) + ((mix(_e206.xyz, vec3(1.0), 0.4) * exp((-(abs(d_15)) * 30.0))) * 0.8));
break;
}
case 6: {
break;
}
default: {
vec3 _e221 = c;
c = mix(_e62, _e221, e_19);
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
c = (_e223 + (_e224 * (_e242 ? e_19 : 1.0)));
vec3 _e247 = c;
float _e249 = vignette(uv_9, 0.35);
vec4 _e251 = dither((_e247 * _e249), uv_9);
_fs2p_location0 = _e251;
return;
}
