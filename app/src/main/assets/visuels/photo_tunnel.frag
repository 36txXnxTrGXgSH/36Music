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
uint i_2 = uint(f_3);
uint j = min((i_2 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_2 / 4u)][(i_2 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f_3));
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
vec2 i_3 = floor(p_1);
vec2 f_4 = fract(p_1);
vec2 s_1 = ((f_4 * f_4) * (vec2(3.0) - (2.0 * f_4)));
float _e10 = hash(i_3);
float _e15 = hash((i_3 + vec2(1.0, 0.0)));
float _e22 = hash((i_3 + vec2(0.0, 1.0)));
float _e27 = hash((i_3 + vec2(1.0, 1.0)));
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
Place place(vec2 uv_2, float aspect, float zoom, vec2 shift) {
bool local_2 = false;
vec2 p_3 = (((uv_2 - vec2(0.5)) / vec2(zoom)) + shift);
float _e10 = ratio();
if (!((aspect > _e10))) {
local_2 = (aspect < (_e10 * 0.62));
} else {
local_2 = true;
}
bool _e19 = local_2;
if (_e19) {
return Place((vec2(((p_3.x * _e10) / aspect), p_3.y) + vec2(0.5)), (1.0 / zoom));
}
return Place((vec2(p_3.x, ((p_3.y * aspect) / _e10)) + vec2(0.5)), ((aspect / _e10) / zoom));
}
float lod(vec2 size, float k_1) {
float _e7 = _group_0_binding_0_fs.size.y;
return max(log2(((size.y * k_1) / _e7)), 0.0);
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
vec2 p_4 = (uv_3 * vec2(_e12, 1.0));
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
vec2 q_5 = (((p_4 + vec2((uv_3.y * 0.1), 0.0)) * vec2((38.0 + (14.0 * k_2)), (1.3 + (0.2 * k_2)))) + vec2((k_2 * 7.0), (-(_e143) * (1.9 + (0.5 * k_2)))));
float _e153 = hash(floor(q_5));
vec2 f_5 = (fract(q_5) - vec2(0.5));
vec3 _e158 = c_2;
float _e184 = band(((_e153 - 0.72) / 0.28));
float _e191 = _group_0_binding_0_fs.beat;
c_2 = (_e158 + (((((vec3(0.75, 0.85, 1.0) * step(0.72, _e153)) * lisse(0.1, 0.0, abs(f_5.x))) * lisse(0.32, 0.0, abs(f_5.y))) * 0.16) * ((0.45 + (1.3 * _e184)) + (0.35 * _e191))));
continue;
}
vec2 _e197 = move;
float _e199 = n;
vec2 q_6 = (((p_4 + _e197) * _e199) + vec2((k_2 * 17.3)));
vec2 id = floor(q_6);
float _e206 = hash(id);
if ((_e206 < ((kind == 2) ? 0.6 : 0.35))) {
continue;
}
float _e216 = hash((id + vec2(4.0)));
vec2 o = ((vec2(_e206, _e216) - vec2(0.5)) * 0.6);
float _e229 = n;
float d = (length(((fract(q_6) - vec2(0.5)) - o)) / _e229);
float _e231 = s;
float r = (((_e231 * (0.5 + _e216)) * z) * push);
if ((d > (r * 9.0))) {
continue;
}
float v_2 = (lisse((r * 1.3), (r * 0.3), d) + (0.35 * exp(((-(d) / r) * 0.55))));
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
float l_1 = max((log2((_e9 / max(tall, 0.001))) + 10.0), 0.0);
float _e22 = _group_0_binding_0_fs.ground.y;
if ((float(k_3) >= _e22)) {
float a_2 = _group_0_binding_0_fs.photo.x;
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2((((q_2 - vec2(0.5)) * min(vec2((1.0 / a_2), a_2), vec2(1.0))) + vec2(0.5))), (l_1 + 1.0));
return _e45.xyz;
}
vec4 _e49 = textureLod(_group_1_binding_5_fs, vec3(q_2, k_3), l_1);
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
vec3 effect(View v_1) {
float _e3 = _group_0_binding_0_fs.time;
float _e9 = _group_0_binding_0_fs.time;
vec2 sway = (vec2(sin((_e3 * 0.31)), cos((_e9 * 0.23))) * 0.09);
float _e18 = _group_0_binding_0_fs.time;
mat2x2 _e24 = rot((0.16 * sin((_e18 * 0.13))));
float _e29 = ratio();
vec2 p_5 = (_e24 * (((v_1.uv - vec2(0.5)) * vec2(_e29, 1.0)) - sway));
float _e35 = ratio();
float wide = clamp(_e35, 0.7, 1.7);
vec2 a_3 = vec2((abs(p_5.x) / wide), abs(p_5.y));
float m = max(max(a_3.x, a_3.y), 0.004);
float z_1 = (0.5 / m);
bool wall = (a_3.x > a_3.y);
float _e58 = _group_0_binding_0_fs.go.x;
float away = (z_1 + (_e58 * 0.32));
float along = floor((away * 0.8));
float s_2 = ((wall ? p_5.y : (p_5.x / wide)) / m);
float n_2 = (wall ? 2.0 : 3.0);
float t_2 = (((s_2 * 0.5) + 0.5) * n_2);
float col_1 = min(floor(t_2), (n_2 - 1.0));
float side = (wall ? ((p_5.x > 0.0) ? 3.0 : 2.0) : ((p_5.y > 0.0) ? 1.0 : 0.0));
float _e101 = hash(vec2(((along * 4.0) + side), (col_1 + 1.0)));
vec2 q_7 = vec2(fract((away * 0.8)), (t_2 - col_1));
float _e114 = px();
float foot = (max(((z_1 * z_1) * 1.6), ((z_1 * n_2) * 0.5)) * _e114);
vec2 turned = (wall ? vec2(((p_5.x > 0.0) ? q_7.x : (1.0 - q_7.x)), q_7.y) : vec2(q_7.y, ((p_5.y > 0.0) ? (1.0 - q_7.x) : q_7.x)));
vec2 e = abs((q_7 - vec2(0.5)));
float d_1 = (max(e.x, e.y) - 0.465);
float _e148 = band((_e101 * 0.85));
vec3 _e149 = tint(_e101);
float _e162 = px();
vec3 _e166 = tile(floor((_e101 * 16.0)), (((turned - vec2(0.5)) / vec2(0.93)) + vec2(0.5)), ((1.6 * _e162) / foot));
float _e170 = _group_0_binding_0_fs.shape.w;
float _e183 = _group_0_binding_0_fs.beat;
float ring = (exp((-(abs(((z_1 - (_e170 * 15.0)) - 0.5))) * 1.1)) * _e183);
float fog = exp((-(max((z_1 - 0.5), 0.0)) * 0.24));
float lights = ((0.42 + ((0.75 * _e148) * v_1.force)) + (1.2 * ring));
float edge = lisse((foot * 1.3), (-(foot) * 1.3), d_1);
float _e217 = _group_0_binding_0_fs.level1_.z;
vec3 c_3 = mix((_e149 * ((0.05 + (0.9 * ring)) + ((0.35 * _e148) * _e217))), (_e166 * min(lights, 1.4)), edge);
vec4 _e228 = _group_0_binding_0_fs.accent;
float _e239 = _group_0_binding_0_fs.bass;
return ((c_3 * fog) + (((mix(_e149, _e228.xyz, 0.7) * exp((-(m) * 11.0))) * (0.25 + (0.9 * _e239))) * (0.6 + (0.4 * v_1.force))));
}
vec3 scene(vec2 uv_6) {
View _e1 = view(uv_6, uv_6);
vec3 _e2 = effect(_e1);
return _e2;
}
vec3 earlier(vec2 uv_7, float zoom_1) {
float _e5 = _group_0_binding_0_fs.ground.w;
if ((_e5 > 0.5)) {
vec2 q_8 = ((((uv_7 - vec2(0.5)) * 1.12) / vec2(zoom_1)) + vec2(0.5));
vec4 _e21 = textureLod(_group_1_binding_1_fs, vec2(q_8), 0.0);
float _e24 = vignette(q_8, 0.35);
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
float t_3 = _group_0_binding_0_fs.look.w;
float e_1 = ((t_3 * t_3) * (3.0 - (2.0 * t_3)));
float k_4 = sin((t_3 * 3.14159));
vec2 uv_8 = in_.uv;
float _e18 = _group_0_binding_0_fs.drift.w;
int kind_1 = ((t_3 < 1.0) ? int((_e18 + 0.5)) : -1);
q = uv_8;
if ((kind_1 == 1)) {
q = (((uv_8 - vec2(0.5)) * (1.0 + (0.5 * (1.0 - e_1)))) + vec2(0.5));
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
vec3 _e62 = earlier(((kind_1 == 2) ? _e50 : uv_8), ((kind_1 == 1) ? (1.12 + (e_1 * 0.9)) : 1.12));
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
c = (((_e81 < e_1) ? _e68 : _e62) + ((_e86.xyz * k_4) * 0.12));
break;
}
case 3: {
float _e92 = ratio();
float _e101 = _group_0_binding_0_fs.photo.w;
float _e104 = fbm((((uv_8 * vec2(_e92, 1.0)) * 5.0) + vec2(_e101)));
float n_3 = (_e104 * 1.15);
float d_2 = (((e_1 * 1.2) - 0.1) - n_3);
vec3 _e112 = c;
vec4 _e119 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e112, lisse(-0.01, 0.01, d_2)) + ((_e119.xyz * exp((-(abs(d_2)) * 45.0))) * 1.2));
break;
}
case 5: {
float x_1 = ((floor((uv_8.x * 56.0)) + 0.5) / 56.0);
float _e144 = band((abs(((x_1 * 2.0) - 1.0)) * 0.9));
float _e163 = hash(vec2((x_1 * 90.0), 2.0));
float d_3 = ((((uv_8.y - 1.06) + (e_1 * 1.16)) + (k_4 * ((0.5 * _e144) - 0.12))) + ((0.03 * k_4) * _e163));
vec3 _e166 = c;
float _e170 = _group_0_binding_0_fs.size.y;
vec3 _e176 = tint(x_1);
c = (mix(_e62, _e166, clamp((d_3 * _e170), 0.0, 1.0)) + (((_e176 * exp((-(abs(d_3)) * 70.0))) * k_4) * 0.9));
break;
}
case 4: {
float d_4 = ((((e_1 * 1.2) - 0.1) - (uv_8.x * 0.8)) - (uv_8.y * 0.2));
vec3 _e199 = c;
vec4 _e206 = _group_0_binding_0_fs.accent;
c = (mix(_e62, _e199, lisse(-0.02, 0.02, d_4)) + ((mix(_e206.xyz, vec3(1.0), 0.4) * exp((-(abs(d_4)) * 30.0))) * 0.8));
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
c = (_e223 + (_e224 * (_e242 ? e_1 : 1.0)));
vec3 _e247 = c;
float _e249 = vignette(uv_8, 0.35);
vec4 _e251 = dither((_e247 * _e249), uv_8);
_fs2p_location0 = _e251;
return;
}
