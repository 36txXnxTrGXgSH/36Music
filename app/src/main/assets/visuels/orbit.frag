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
const float TAU = 6.2831855;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
uvec2 GLYPHS[64] = uvec2[64](uvec2(4294967295u, 4294967295u), uvec2(3847295804u, 4294967174u), uvec2(1968246976u, 3453728615u), uvec2(3650302229u, 4294967229u), uvec2(3041988800u, 4294954459u), uvec2(1995227138u, 4294967295u), uvec2(4285972482u, 4294967295u), uvec2(3650302229u, 4286090173u), uvec2(4287029952u, 4294967295u), uvec2(4294967249u, 4294967295u), uvec2(4288535474u, 4294967295u), uvec2(4293288640u, 4294967295u), uvec2(4294962368u, 4294967295u), uvec2(3794235404u, 4294967295u), uvec2(4281262092u, 4294967295u), uvec2(3185152817u, 4294907227u), uvec2(1968246796u, 4294967143u), uvec2(3185152817u, 4293530971u), uvec2(1968246796u, 4294960999u), uvec2(3685953813u, 4294967197u), uvec2(4294955296u, 4294967295u), uvec2(733862288u, 4294967295u), uvec2(4294913488u, 4294967295u), uvec2(786922688u, 4294967295u), uvec2(4294951648u, 4294967295u), uvec2(4292309616u, 4294967295u), uvec2(4293706272u, 4294967295u), uvec2(3185152817u, 4294907227u), uvec2(4293710099u, 4294967295u), uvec2(3972354323u, 4294967295u), uvec2(3077918995u, 4294942171u), uvec2(4293035617u, 4294967295u), uvec2(3077988354u, 4294954459u), uvec2(3650302229u, 4284971965u), uvec2(4294955552u, 4294967295u), uvec2(358052657u, 2076039575u), uvec2(358333913u, 4287066929u), uvec2(4294967174u, 4294967295u), uvec2(4294967105u, 4294967295u), uvec2(4294967261u, 4294967295u), uvec2(2505118526u, 4294950361u), uvec2(4294958449u, 4294967295u), uvec2(2809483539u, 4294967261u), uvec2(4294967234u, 4294967295u), uvec2(4294945348u, 4294967295u), uvec2(4292449073u, 4294967295u), uvec2(4292588881u, 4294967295u), uvec2(4294943878u, 4294967295u), uvec2(4294967242u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u));
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f = (clamp(x, 0.0, 1.0) * 63.0);
uint i_4 = uint(f);
uint j = min((i_4 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_4 / 4u)][(i_4 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f));
}
float wave(float x_1) {
float f_1 = (clamp(x_1, 0.0, 1.0) * 255.0);
uint i_5 = uint(f_1);
uint j_1 = min((i_5 + 1u), 255u);
float _e19 = _group_0_binding_0_fs.wave[(i_5 / 4u)][(i_5 % 4u)];
float _e28 = _group_0_binding_0_fs.wave[(j_1 / 4u)][(j_1 % 4u)];
return mix(_e19, _e28, fract(f_1));
}
float hash(vec2 p_1) {
uint h = 0u;
uvec2 q_4 = uvec2(ivec2(floor((p_1 * 16.0))));
h = ((q_4.x * 1597334677u) ^ (q_4.y * 3812015801u));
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
float noise(vec2 p_2) {
vec2 i_6 = floor(p_2);
vec2 f_2 = fract(p_2);
vec2 s_4 = ((f_2 * f_2) * (vec2(3.0) - (2.0 * f_2)));
float _e10 = hash(i_6);
float _e15 = hash((i_6 + vec2(1.0, 0.0)));
float _e22 = hash((i_6 + vec2(0.0, 1.0)));
float _e27 = hash((i_6 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_4.x), mix(_e22, _e27, s_4.x), s_4.y);
}
vec4 dither(vec3 c_1, vec2 uv) {
vec2 _e4 = _group_0_binding_0_fs.size;
float _e8 = _group_0_binding_0_fs.time;
float _e11 = hash(((uv * _e4) + vec2(_e8)));
return vec4((c_1 + vec3(((_e11 - 0.5) / 255.0))), 1.0);
}
int variant() {
float _e3 = _group_0_binding_0_fs.look.x;
return int((_e3 + 0.5));
}
mat2x2 rot(float a) {
return mat2x2(vec2(cos(a), sin(a)), vec2(-(sin(a)), cos(a)));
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
vec2 centre(vec2 uv_2) {
float _e4 = ratio();
return ((uv_2 - vec2(0.5)) * vec2(_e4, 1.0));
}
float px() {
float _e3 = _group_0_binding_0_fs.size.y;
return (1.0 / _e3);
}
float box(vec2 p_3, vec2 half_, float r) {
vec2 q_5 = ((abs(p_3) - half_) + vec2(r));
return ((length(max(q_5, vec2(0.0))) + min(max(q_5.x, q_5.y), 0.0)) - r);
}
float covered(float d) {
float _e4 = _group_0_binding_0_fs.size.y;
return clamp((0.5 - (d * _e4)), 0.0, 1.0);
}
vec2 hash2_(vec2 p_4) {
uint h_1 = 0u;
uvec2 q_6 = uvec2(ivec2(floor(((p_4 + vec2(0.5)) * 16.0))));
h_1 = ((q_6.x * 1597334677u) ^ (q_6.y * 3812015801u));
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
float glyph(uint code, vec2 p_5) {
float d_1 = 9.0;
uint i = 0u;
uvec2 g = GLYPHS[(code & 63u)];
bool loop_init = true;
while(true) {
if (!loop_init) {
uint _e68 = i;
i = (_e68 + 1u);
}
loop_init = false;
uint _e11 = i;
if ((_e11 < 8u)) {
} else {
break;
}
{
uint _e16 = i;
uint _e20 = i;
uint s_5 = ((((_e16 > 3u) ? g.y : g.x) >> ((_e20 % 4u) * 8u)) & 255u);
if ((s_5 == 255u)) {
break;
}
vec2 a_9 = vec2(float(((s_5 & 15u) % 3u)), float(((s_5 & 15u) / 3u)));
vec2 b_3 = vec2(float(((s_5 >> 4u) % 3u)), float(((s_5 >> 4u) / 3u)));
vec2 e = (b_3 - a_9);
vec2 q_7 = (p_5 - a_9);
float _e54 = d_1;
d_1 = min(_e54, length((q_7 - (e * clamp((dot(q_7, e) / max(dot(e, e), 0.0001)), 0.0, 1.0)))));
}
}
float _e70 = d_1;
return _e70;
}
uint spelled(int which, int col, int row) {
int i_7 = ((row * 16) + col);
int k_2 = (i_7 / 16);
int j_2 = ((i_7 / 4) % 4);
float _e16 = _group_0_binding_0_fs.view[k_2][j_2];
float _e23 = _group_0_binding_0_fs.before[(k_2 % 2)][j_2];
uint f_3 = uint(((which == 1) ? _e23 : _e16));
return ((f_3 >> uint(((i_7 % 4) * 6))) & 63u);
}
float rows_of(int which_1) {
float _e5 = _group_0_binding_0_fs.before[2][0];
float _e10 = _group_0_binding_0_fs.before[2][1];
return ((which_1 == 1) ? _e10 : _e5);
}
float wide_of(int which_2) {
float _e5 = _group_0_binding_0_fs.before[2][2];
float _e10 = _group_0_binding_0_fs.before[2][3];
return ((which_2 == 1) ? _e10 : _e5);
}
float written(int which_3, vec2 p_6) {
bool local = false;
bool local_1 = false;
bool local_2 = false;
vec2 c_12 = floor(vec2(((p_6.x + 0.5) / 3.0), ((p_6.y + 1.0) / 6.0)));
if (!((c_12.x < 0.0))) {
local = (c_12.y < 0.0);
} else {
local = true;
}
bool _e24 = local;
if (!(_e24)) {
float _e29 = wide_of(which_3);
local_1 = (c_12.x >= _e29);
} else {
local_1 = true;
}
bool _e32 = local_1;
if (!(_e32)) {
float _e37 = rows_of(which_3);
local_2 = (c_12.y >= _e37);
} else {
local_2 = true;
}
bool _e40 = local_2;
if (_e40) {
return 9.0;
}
uint _e46 = spelled(which_3, int(c_12.x), int(c_12.y));
float _e52 = glyph(_e46, (p_6 - (c_12 * vec2(3.0, 6.0))));
return _e52;
}
float fitted(int which_4, vec2 q, vec2 half_1) {
float _e3 = wide_of(which_4);
float _e8 = rows_of(which_4);
vec2 n_4 = vec2(((_e3 * 3.0) - 1.0), ((_e8 * 6.0) - 2.0));
if ((n_4.y < 1.0)) {
return 9.0;
}
float k_3 = min(((2.0 * half_1.x) / n_4.x), ((2.0 * half_1.y) / n_4.y));
float _e34 = written(which_4, ((q / vec2(k_3)) + (n_4 * 0.5)));
return (_e34 * k_3);
}
float phrase(uvec4 w, int n, vec2 p_7) {
bool local_3 = false;
bool local_4 = false;
bool local_5 = false;
int i_8 = int(floor(((p_7.x + 0.5) / 3.0)));
if (!((i_8 < 0))) {
local_3 = (i_8 >= n);
} else {
local_3 = true;
}
bool _e17 = local_3;
if (!(_e17)) {
local_4 = (p_7.y < -1.0);
} else {
local_4 = true;
}
bool _e25 = local_4;
if (!(_e25)) {
local_5 = (p_7.y > 5.0);
} else {
local_5 = true;
}
bool _e33 = local_5;
if (_e33) {
return 9.0;
}
float _e52 = glyph(((w[(i_8 / 5)] >> uint(((i_8 % 5) * 6))) & 63u), (p_7 - vec2((float(i_8) * 3.0), 0.0)));
return _e52;
}
float centred(uvec4 w_1, int n_1, vec2 q_1, float tall) {
float k_4 = (tall / 4.0);
float _e16 = phrase(w_1, n_1, ((q_1 / vec2(k_4)) + vec2(((float(n_1) * 1.5) - 0.5), 2.0)));
return (_e16 * k_4);
}
float hash3_(vec3 p_8) {
uint h_2 = 0u;
uvec3 q_8 = uvec3(ivec3(p_8));
h_2 = (((q_8.x * 1597334677u) ^ (q_8.y * 3812015801u)) ^ (q_8.z * 2798796415u));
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
float noise3_(vec3 p_9) {
vec3 i_9 = floor(p_9);
vec3 f_4 = (p_9 - i_9);
vec3 s_6 = ((f_4 * f_4) * (vec3(3.0) - (2.0 * f_4)));
vec2 e_1 = vec2(0.0, 1.0);
float _e13 = hash3_(i_9);
float _e16 = hash3_((i_9 + e_1.xyx));
float _e19 = hash3_((i_9 + e_1.xxy));
float _e22 = hash3_((i_9 + e_1.xyy));
float _e26 = hash3_((i_9 + e_1.yxx));
float _e29 = hash3_((i_9 + e_1.yyx));
float _e32 = hash3_((i_9 + e_1.yxy));
float _e35 = hash3_((i_9 + e_1.yyy));
vec4 a_10 = mix(vec4(_e13, _e16, _e19, _e22), vec4(_e26, _e29, _e32, _e35), s_6.x);
vec2 b_4 = mix(a_10.xz, a_10.yw, s_6.y);
return mix(b_4.x, b_4.y, s_6.z);
}
float cloud3_(vec3 q_2, int n_2) {
vec3 p_10 = vec3(0.0);
float v = 0.0;
float a_1 = 0.5;
int i_1 = 0;
p_10 = q_2;
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e30 = i_1;
i_1 = (_e30 + 1);
}
loop_init_1 = false;
int _e9 = i_1;
if ((_e9 < n_2)) {
} else {
break;
}
{
float _e11 = v;
float _e12 = a_1;
vec3 _e13 = p_10;
float _e14 = noise3_(_e13);
v = (_e11 + (_e12 * _e14));
vec3 _e17 = p_10;
p_10 = ((_e17.yzx * 2.03) + vec3(7.1, 3.7, 5.3));
float _e26 = a_1;
a_1 = (_e26 * 0.5);
}
}
float _e32 = v;
return _e32;
}
vec3 rx(vec3 v_1, float a_2) {
float c_13 = cos(a_2);
float s_7 = sin(a_2);
return vec3(v_1.x, ((c_13 * v_1.y) - (s_7 * v_1.z)), ((s_7 * v_1.y) + (c_13 * v_1.z)));
}
vec3 ry(vec3 v_2, float a_3) {
float c_14 = cos(a_3);
float s_8 = sin(a_3);
return vec3(((c_14 * v_2.x) + (s_8 * v_2.z)), v_2.y, ((c_14 * v_2.z) - (s_8 * v_2.x)));
}
vec3 rz(vec3 v_3, float a_4) {
float c_15 = cos(a_4);
float s_9 = sin(a_4);
return vec3(((c_15 * v_3.x) - (s_9 * v_3.y)), ((s_9 * v_3.x) + (c_15 * v_3.y)), v_3.z);
}
float ball(vec3 ro, vec3 rd, vec3 at, float r_1) {
vec3 e_2 = (ro - at);
float b_5 = dot(e_2, rd);
float k_5 = (((b_5 * b_5) - dot(e_2, e_2)) + (r_1 * r_1));
if ((k_5 < 0.0)) {
return -1.0;
}
return (-(b_5) - sqrt(k_5));
}
vec3 stars(vec3 d_2) {
vec3 c_3 = vec3(0.0);
int i_2 = 0;
vec2 q_3 = vec2(0.0);
float side = 0.0;
bool local_6 = false;
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e161 = i_2;
i_2 = (_e161 + 1);
}
loop_init_2 = false;
int _e6 = i_2;
if ((_e6 < 2)) {
} else {
break;
}
{
int _e9 = i_2;
float n_5 = (46.0 + (50.0 * float(_e9)));
vec3 a_11 = abs(d_2);
q_3 = vec2(0.0);
side = 0.0;
if ((a_11.x > a_11.y)) {
local_6 = (a_11.x > a_11.z);
} else {
local_6 = false;
}
bool _e29 = local_6;
if (_e29) {
q_3 = (d_2.yz / vec2(d_2.x));
side = (1.0 * sign(d_2.x));
} else {
if ((a_11.y > a_11.z)) {
q_3 = (d_2.xz / vec2(d_2.y));
side = (3.0 * sign(d_2.y));
} else {
q_3 = (d_2.xy / vec2(d_2.z));
side = (5.0 * sign(d_2.z));
}
}
vec2 _e57 = q_3;
vec2 g_1 = (_e57 * n_5);
vec2 id = floor(g_1);
float _e60 = side;
vec2 _e65 = hash2_((id + vec2((_e60 * 100.0))));
int _e67 = i_2;
if ((_e65.x < (0.9 - (0.1 * float(_e67))))) {
continue;
}
float _e74 = side;
vec2 _e82 = hash2_(((id + vec2((_e74 * 57.0))) + vec2(9.0)));
float l = (length(((fract(g_1) - vec2(0.5)) - ((_e82 - vec2(0.5)) * 0.6))) / n_5);
float _e95 = px();
float size = (_e95 * (0.7 + (1.1 * pow(_e65.y, 4.0))));
vec3 _e104 = c_3;
float _e134 = band(_e82.y);
float _e142 = _group_0_binding_0_fs.time;
c_3 = (_e104 + (((mix(vec3(0.7, 0.82, 1.0), vec3(1.0, 0.84, 0.66), _e82.x) * (lisse((size * 1.5), (size * 0.3), l) + ((0.1 * exp(((-(l) / size) * 0.7))) * step(0.9, _e65.y)))) * (0.35 + (0.9 * _e134))) * (0.75 + (0.25 * sin(((_e142 * (1.0 + (3.0 * _e82.y))) + (_e65.y * 60.0)))))));
}
}
float w_3 = dot(d_2, vec3(0.3498426, 0.71967626, -0.5997302));
float milky = exp(((-(w_3) * w_3) * 16.0));
if ((milky > 0.02)) {
float _e181 = cloud3_(((d_2 * 4.2) + vec3(3.0)), 4);
vec3 _e182 = c_3;
c_3 = (_e182 + (((mix(vec3(0.1, 0.12, 0.22), vec3(0.26, 0.19, 0.2), _e181) * milky) * lisse(0.3, 0.75, _e181)) * 0.55));
}
vec3 _e200 = c_3;
return _e200;
}
vec3 globe(vec3 n_3, vec3 sun, vec3 eye, int fine) {
vec3 c_4 = vec3(0.0);
vec3 soil = vec3(0.0);
vec3 sea = vec3(0.0);
float dots = 0.0;
float puff = 0.5;
float shade = 0.5;
bool local_7 = false;
bool near = (fine > 4);
float _e11 = noise3_(((n_3 * 2.1) + vec3(4.0)));
float _e17 = noise3_(((n_3 * 2.1) + vec3(9.0)));
float _e23 = noise3_(((n_3 * 2.1) + vec3(14.0)));
vec3 warp = (vec3(_e11, _e17, _e23) - vec3(0.5));
float _e38 = cloud3_((((n_3 * 1.9) + (warp * 0.85)) + vec3(20.0)), (fine + 1));
float land = lisse(0.497, 0.501, _e38);
float lat = abs(n_3.y);
float light_2 = dot(n_3, sun);
float lit = lisse(-0.06, 0.3, light_2);
float face = max(dot(n_3, eye), 0.0);
float _e63 = cloud3_((((n_3 * 13.0) + (warp * 3.0)) + vec3(31.0)), max((fine - 2), 2));
float _e70 = noise3_(((n_3 * 38.0) + vec3((_e63 * 2.2))));
float ridge = (1.0 - abs(((2.0 * _e70) - 1.0)));
float _e80 = noise3_((n_3 * 210.0));
float _e85 = noise3_((n_3 * 520.0));
float grain = (near ? ((_e80 * 0.6) + (_e85 * 0.4)) : 0.5);
float ice = lisse(0.8, 0.86, (lat + (0.14 * (_e63 - 0.5))));
if ((land > 0.0)) {
float _e109 = noise3_(((n_3 * 3.4) + vec3(11.0)));
float dry = (_e109 + (0.35 * (_e63 - 0.5)));
soil = mix(vec3(0.028, 0.085, 0.026), vec3(0.14, 0.165, 0.07), lisse(0.36, 0.62, _e63));
vec3 _e128 = soil;
soil = mix(_e128, mix(vec3(0.52, 0.34, 0.18), vec3(0.62, 0.47, 0.3), _e63), lisse(0.5, 0.68, dry));
float high = lisse(0.54, 0.66, (_e38 + (0.1 * (ridge - 0.5))));
vec3 _e150 = soil;
soil = mix(_e150, (vec3(0.26, 0.21, 0.17) * (0.55 + (0.9 * ridge))), (high * 0.8));
vec3 _e163 = soil;
soil = (_e163 * ((0.62 + ((0.55 * ridge) * (0.4 + _e63))) * (0.72 + (0.56 * grain))));
vec3 _e177 = soil;
c_4 = mix(_e177, (vec3(0.8, 0.86, 0.92) * (0.75 + (0.3 * ridge))), max(ice, ((lisse(0.6, 0.7, _e38) * lisse(0.66, 0.92, ridge)) * 0.85)));
}
if ((land < 1.0)) {
sea = mix(vec3(0.005, 0.026, 0.085), vec3(0.012, 0.075, 0.15), lisse(0.36, 0.48, _e38));
vec3 _e213 = sea;
sea = mix(_e213, vec3(0.03, 0.26, 0.3), (lisse(0.482, 0.499, _e38) * (0.5 + (0.7 * grain))));
vec3 _e227 = sea;
sea = mix(_e227, vec3(0.7, 0.8, 0.88), lisse(0.9, 0.94, (lat + (0.08 * (_e63 - 0.5)))));
vec3 _e241 = sea;
vec3 _e242 = c_4;
c_4 = mix(_e241, _e242, land);
}
vec3 _e244 = c_4;
c_4 = (_e244 * (lit * 1.4));
vec3 half_2 = normalize((sun + eye));
float gleam = max(dot(n_3, half_2), 0.0);
vec3 _e253 = c_4;
c_4 = (_e253 + ((((((vec3(1.0, 0.86, 0.66) * pow(gleam, 260.0)) * (0.7 + (0.8 * grain))) * 1.2) + ((vec3(0.42, 0.46, 0.48) * pow(gleam, 26.0)) * 0.2)) * (1.0 - land)) * lit));
float night = lisse(0.08, -0.12, light_2);
if ((night > 0.0)) {
float _e293 = noise3_(((n_3 * 9.0) + vec3(3.0)));
float _e296 = noise3_((n_3 * 46.0));
float hub = lisse(0.55, 0.86, (_e296 + (0.28 * (_e293 - 0.4))));
float far = lisse(0.05, 0.35, face);
dots = (hub * 0.9);
if (near) {
float _e316 = noise3_(((n_3 * 64.0) + vec3(5.0)));
float road = (lisse(0.9, 0.995, (1.0 - abs(((2.0 * _e316) - 1.0)))) * lisse(0.38, 0.6, _e293));
float _e333 = noise3_((n_3 * 330.0));
float _e336 = noise3_((n_3 * 760.0));
float core = lisse(0.55, 1.0, hub);
dots = mix((hub * 0.4), ((((hub * (0.1 + (2.0 * lisse((0.6 - (0.16 * core)), (0.92 - (0.1 * core)), ((_e333 * 0.55) + (_e336 * 0.55)))))) + (core * 0.35)) + ((road * (0.08 + (0.9 * lisse(0.55, 0.85, _e336)))) * 0.6)) + ((lisse(0.8, 0.93, _e333) * lisse(0.4, 0.65, _e293)) * 0.7)), far);
}
float coast = (1.0 + (1.2 * lisse(0.53, 0.5, _e38)));
vec3 _e393 = c_4;
float _e403 = dots;
float _e413 = noise3_((n_3 * 14.0));
float _e417 = band(fract((_e413 * 2.0)));
c_4 = (_e393 + (((((((mix(vec3(1.0, 0.58, 0.22), vec3(1.0, 0.84, 0.6), hub) * _e403) * coast) * land) * (1.0 - ice)) * night) * (0.45 + (1.4 * _e417))) + ((vec3(0.005, 0.009, 0.02) * night) * (1.0 + (land * _e63)))));
}
float _e436 = _group_0_binding_0_fs.time;
vec3 _e439 = ry(n_3, (_e436 * 0.006));
float _e452 = cloud3_((((_e439 * vec3(2.4, 4.4, 2.4)) + (warp * 1.6)) + vec3(40.0)), 4);
if (near) {
local_7 = (_e452 > 0.36);
} else {
local_7 = false;
}
bool _e462 = local_7;
if (_e462) {
vec3 q_9 = ((_e439 * vec3(26.0, 34.0, 26.0)) + (warp * 9.0));
float _e472 = cloud3_(q_9, 5);
puff = _e472;
float _e476 = noise3_((q_9 + (sun * 0.55)));
shade = ((_e476 * 0.6) + 0.2);
}
float _e483 = puff;
float mass = ((_e452 * 0.62) + (_e483 * 0.42));
float k_6 = lisse(0.525, 0.64, mass);
float dusk = exp(-(pow(((light_2 - 0.02) * 7.0), 2.0)));
vec3 _e498 = c_4;
float _e501 = shade;
c_4 = (_e498 * (1.0 - ((0.5 * lisse(0.5, 0.6, ((_e452 * 0.62) + (_e501 * 0.42)))) * lit)));
vec3 _e514 = c_4;
c_4 = mix(_e514, (mix(vec3(0.88, 0.92, 0.97), vec3(1.0, 0.55, 0.32), (dusk * 0.75)) * ((lit * (0.52 + (0.75 * lisse(0.54, 0.74, mass)))) + 0.008)), (k_6 * 0.95));
if ((night > 0.2)) {
vec3 g_2 = (n_3 * 9.0);
vec3 id_1 = floor(g_2);
vec3 f_5 = (fract(g_2) - vec3(0.5));
float _e552 = _group_0_binding_0_fs.subject.w;
float _e558 = hash3_((id_1 + vec3((floor(_e552) * 3.0))));
vec3 _e559 = c_4;
float _e571 = _group_0_binding_0_fs.shape.w;
float _e589 = _group_0_binding_0_fs.look.y;
c_4 = (_e559 + (((((((vec3(0.62, 0.72, 1.0) * k_6) * step(0.9, _e558)) * exp((-(_e571) * 9.0))) * night) * exp((-(dot(f_5, f_5)) * 11.0))) * 2.4) * _e589));
}
vec3 _e592 = c_4;
return _e592;
}
vec3 outside(vec3 rd_1, vec3 at_1, float r_2, vec3 sun_1, float spin, int fine_1) {
vec3 c_5 = vec3(0.0);
vec3 c_6 = vec3(0.0);
bool local_8 = false;
bool local_9 = false;
float _e8 = ball(vec3(0.0), rd_1, at_1, r_2);
float to = dot(at_1, rd_1);
vec3 near_1 = ((rd_1 * to) - at_1);
float miss = (length(near_1) - r_2);
vec3 rim = normalize(near_1);
float lit_1 = lisse(-0.3, 0.25, dot(rim, sun_1));
float warm = exp(-(pow(((dot(rim, sun_1) + 0.02) * 5.0), 2.0)));
if ((_e8 > 0.0)) {
vec3 hit = ((rd_1 * _e8) - at_1);
vec3 n_6 = (hit / vec3(r_2));
vec3 _e34 = rx(n_6, spin);
vec3 _e36 = rz(_e34, 0.85);
vec3 _e37 = rx(sun_1, spin);
vec3 _e39 = rz(_e37, 0.85);
vec3 _e41 = rx(-(rd_1), spin);
vec3 _e43 = rz(_e41, 0.85);
vec3 _e44 = globe(_e36, _e39, _e43, fine_1);
c_5 = _e44;
float f_6 = pow((1.0 - max(dot(n_6, -(rd_1)), 0.0)), 3.0);
float day = lisse(-0.12, 0.25, dot(n_6, sun_1));
vec3 _e58 = c_5;
return (mix(_e58, (mix(vec3(0.2, 0.46, 0.92), vec3(0.95, 0.5, 0.3), (exp(-(pow(((dot(n_6, sun_1) - 0.02) * 8.0), 2.0))) * 0.6)) * day), (clamp(((f_6 * 0.85) + 0.05), 0.0, 0.92) * (0.15 + (0.85 * day)))) + (((vec3(0.1, 0.32, 0.16) * pow(f_6, 3.0)) * (1.0 - day)) * 0.25));
}
vec3 _e110 = rx(rd_1, ((spin * 1.0) + 1.0));
vec3 _e111 = stars(_e110);
c_6 = _e111;
float sd = max(dot(rd_1, sun_1), 0.0);
float a_12 = acos(min(sd, 1.0));
float air = lisse(0.0, 0.03, (miss / r_2));
vec3 _e123 = c_6;
c_6 = (_e123 + ((vec3(1.0, 0.95, 0.86) * (((lisse(0.034, 0.028, a_12) * 6.0) + (0.55 * exp((-(a_12) * 26.0)))) + (0.16 * exp((-(a_12) * 6.0))))) * mix(0.5, 1.0, air)));
vec3 moon = vec3(-0.41874564, 0.29910403, 0.8574316);
vec3 md = (rd_1 - (moon * dot(rd_1, moon)));
float ml = length(md);
if ((ml < 0.03)) {
local_8 = (dot(rd_1, moon) > 0.0);
} else {
local_8 = false;
}
bool _e169 = local_8;
if (_e169) {
float z = sqrt(max((1.0 - ((ml * ml) / 0.0009)), 0.0));
vec3 mn = normalize(((md / vec3(0.03)) - (moon * z)));
float _e193 = noise3_(((mn * 5.0) + vec3(2.0)));
c_6 = ((((vec3(0.62, 0.61, 0.58) * (0.7 + (0.5 * _e193))) * max(dot(mn, sun_1), 0.0)) * 1.1) + vec3(0.012));
}
if ((to > 0.0)) {
local_9 = (miss < (r_2 * 0.3));
} else {
local_9 = false;
}
bool _e216 = local_9;
if (_e216) {
float h_3 = (miss / r_2);
vec3 _e218 = c_6;
c_6 = (_e218 + ((mix(vec3(0.16, 0.44, 1.0), vec3(1.0, 0.46, 0.2), (warm * exp((-(h_3) * 160.0)))) * ((exp((-(h_3) * 62.0)) * 0.95) + (exp((-(h_3) * 200.0)) * 0.6))) * lit_1));
float dark = (1.0 - lit_1);
vec3 _e251 = c_6;
c_6 = (_e251 + ((vec3(0.26, 0.8, 0.36) * ((0.3 * exp(-(pow(((h_3 - 0.0165) * 420.0), 2.0)))) + (0.1 * exp((-(h_3) * 90.0))))) * dark));
float x_2 = (atan(rim.x, ((rim.z * 0.6) + (rim.y * 0.8))) * 6.0);
float _e291 = _group_0_binding_0_fs.time;
float _e295 = noise(vec2((x_2 * 0.8), (_e291 * 0.1)));
float bend = (1.6 * _e295);
float _e303 = _group_0_binding_0_fs.time;
float _e307 = noise(vec2(((x_2 + bend) * 9.0), (_e303 * 0.35)));
float _e315 = _group_0_binding_0_fs.time;
float _e319 = noise(vec2(((x_2 + bend) * 27.0), (_e315 * 0.8)));
float ray = ((_e307 * 0.6) + (0.4 * _e319));
float _e330 = noise(vec2(((x_2 * 0.55) + (spin * 3.0)), 3.0));
float where = lisse(0.42, 0.72, _e330);
float _e339 = band(fract((x_2 * 0.12)));
float _e348 = _group_0_binding_0_fs.level1_.z;
float tall_1 = (0.02 + (((0.06 * ray) * (0.35 + (0.9 * _e339))) * (0.7 + (0.6 * _e348))));
float v_4 = (h_3 - 0.006);
if ((v_4 > 0.0)) {
vec3 _e360 = c_6;
vec4 _e371 = _group_0_binding_0_fs.accent;
float _e402 = _group_0_binding_0_fs.look.y;
c_6 = (_e360 + (((((((mix(vec3(0.12, 0.95, 0.42), mix(vec3(0.75, 0.2, 0.9), _e371.xyz, 0.4), lisse(0.2, 1.1, (v_4 / tall_1))) * exp(((-(v_4) / tall_1) * 1.7))) * lisse(0.0, 0.004, v_4)) * (0.35 + (0.9 * ray))) * where) * dark) * 0.8) * _e402));
}
}
vec3 _e405 = c_6;
return _e405;
}
float seg(vec2 p_11, vec2 a_5, vec2 b) {
vec2 e_3 = (b - a_5);
return length(((p_11 - a_5) - (e_3 * clamp((dot((p_11 - a_5), e_3) / dot(e_3, e_3)), 0.0, 1.0))));
}
float ink(float d_3, float w_2) {
return lisse(w_2, -(w_2), d_3);
}
float orbit() {
float _e2 = _group_0_binding_0_fs.time;
return ((_e2 * 0.05) + 0.6);
}
float drift() {
float _e2 = _group_0_binding_0_fs.time;
float _e8 = _group_0_binding_0_fs.go.x;
return ((_e2 * 0.0125) + (_e8 * 0.001));
}
vec3 sun_2() {
float _e0 = orbit();
return normalize(vec3(0.42, sin(_e0), cos(_e0)));
}
float sunny() {
float _e0 = orbit();
return lisse(-0.1, 0.35, sin(_e0));
}
vec3 cabin() {
vec4 _e6 = _group_0_binding_0_fs.accent;
vec4 _e10 = _group_0_binding_0_fs.second;
float _e16 = _group_0_binding_0_fs.beat;
float _e27 = sunny();
return mix((vec3(0.055, 0.06, 0.085) + (mix(_e6.xyz, _e10.xyz, 0.5) * (0.05 + (0.06 * _e16)))), vec3(0.44, 0.52, 0.64), _e27);
}
vec4 bolt(vec2 p_12, float r_3, float a_6, vec3 light) {
vec3 c_7 = vec3(0.0);
float l_1 = length(p_12);
if ((l_1 > (r_3 * 1.5))) {
return vec4(0.0);
}
mat2x2 _e10 = rot(a_6);
vec2 e_4 = (_e10 * p_12);
float hex = (max(((abs(e_4.x) * 0.866) + (abs(e_4.y) * 0.5)), abs(e_4.y)) - (r_3 * 0.52));
c_7 = (vec3(0.62, 0.64, 0.68) * (0.75 + (0.45 * dot((p_12 / vec2(r_3)), vec2(-0.4, 0.8)))));
vec3 _e43 = c_7;
float _e59 = covered(hex);
c_7 = mix(_e43, (vec3(0.22, 0.23, 0.26) * (1.0 - (0.6 * dot((p_12 / vec2(r_3)), vec2(-0.4, 0.8))))), _e59);
vec3 _e63 = c_7;
float _e68 = covered((l_1 - r_3));
float _e71 = covered((l_1 - r_3));
return vec4(mix(vec3(0.0), ((_e63 * light) * 1.6), _e68), max(_e71, (0.5 * lisse((r_3 * 1.45), (r_3 * 0.9), l_1))));
}
vec3 wall(vec2 p_13, vec3 light_1) {
vec3 c_8 = vec3(0.0);
bool local_10 = false;
vec2 g_3 = vec2(((p_13.x * 2.35) + 0.5), ((p_13.y * 2.9) + 0.5));
vec2 id_2 = floor(g_3);
vec2 f_7 = (fract(g_3) - vec2(0.5));
vec2 _e21 = hash2_((id_2 + vec2(33.5)));
float _e26 = box(f_7, vec2(0.485, 0.482), 0.05);
float _e41 = noise((p_13 * vec2(160.0, 160.0)));
float _e49 = noise((p_13 * 9.0));
c_8 = ((mix(vec3(0.62, 0.63, 0.64), vec3(0.5, 0.53, 0.58), _e21.x) * (0.9 + (0.1 * _e41))) * (1.0 - (0.1 * _e49)));
vec3 _e56 = c_8;
c_8 = (_e56 * ((1.0 - (0.55 * lisse(-0.02, 0.0, _e26))) + ((0.16 * lisse(-0.05, -0.025, _e26)) * step(0.0, f_7.y))));
float stitch = (abs((_e26 + 0.035)) - 0.003);
vec3 _e80 = c_8;
c_8 = (_e80 * (1.0 - ((0.2 * lisse(0.006, 0.0, stitch)) * step(0.4, fract(((f_7.x + f_7.y) * 40.0))))));
if ((_e21.y > 0.7)) {
vec2 q_10 = (f_7 * vec2(1.0, 1.0));
float x_3 = floor(((q_10.x + 0.3) * 20.0));
if ((x_3 >= 0.0)) {
local_10 = (x_3 < 12.0);
} else {
local_10 = false;
}
bool _e118 = local_10;
if (_e118) {
vec2 o = vec2((fract(((q_10.x + 0.3) * 20.0)) - 0.5), ((q_10.y + 0.3) * 16.0));
float _e141 = band((((x_3 + 0.5) / 13.0) + (0.05 * _e21.x)));
float d_5 = (length(o) - 0.26);
vec3 _e145 = c_8;
float _e151 = ink((d_5 - 0.1), 0.06);
c_8 = mix(_e145, vec3(0.07), _e151);
vec3 _e153 = c_8;
vec4 _e156 = _group_0_binding_0_fs.accent;
vec4 _e160 = _group_0_binding_0_fs.second;
float _e176 = ink(d_5, 0.06);
c_8 = mix(_e153, ((mix(_e156.xyz, _e160.xyz, (x_3 / 12.0)) * (0.15 + ((1.5 * _e141) * _e141))) / max(light_1, vec3(0.08))), _e176);
}
} else {
if ((_e21.y < 0.22)) {
vec2 q_11 = (f_7 - vec2(-0.05, 0.3));
float _e189 = box(q_11, vec2(0.24, 0.055), 0.01);
vec3 _e190 = c_8;
float _e196 = ink(_e189, 0.006);
c_8 = mix(_e190, vec3(0.8, 0.3, 0.16), _e196);
vec3 _e198 = c_8;
float _e212 = centred(uvec4(254034002u, 137088u, 0u, 0u), 8, vec2(q_11.x, -(q_11.y)), 0.05);
float _e216 = ink((_e212 - 0.0048), 0.004);
c_8 = mix(_e198, vec3(0.95), _e216);
float _e226 = box((f_7 - vec2(0.0, -0.1)), vec2(0.05, 0.36), 0.01);
vec3 _e227 = c_8;
float _e244 = ink(_e226, 0.008);
c_8 = mix(_e227, (vec3(0.18, 0.24, 0.4) * (0.8 + (0.3 * step(0.5, fract((f_7.y * 50.0)))))), _e244);
} else {
if ((_e21.x > 0.55)) {
float _e257 = box((f_7 - vec2(0.0, -0.06)), vec2(0.3, 0.2), 0.03);
float slot = step(0.45, fract((f_7.y * 24.0)));
vec3 _e264 = c_8;
vec3 _e271 = c_8;
float _e275 = ink(_e257, 0.01);
c_8 = mix(_e264, (vec3(0.12, 0.13, 0.15) + ((0.3 * slot) * _e271)), _e275);
}
}
}
vec3 _e277 = c_8;
return (_e277 * light_1);
}
vec4 drop(vec2 p_14, vec2 at_2, float r_4) {
vec2 e_5 = (p_14 - at_2);
float _e11 = _group_0_binding_0_fs.time;
float _e20 = _group_0_binding_0_fs.bass;
float _e33 = _group_0_binding_0_fs.time;
float wob = ((1.0 + ((0.07 * sin(((atan(e_5.y, e_5.x) * 2.0) + (_e11 * 2.2)))) * (0.5 + _e20))) + (0.03 * sin(((atan(e_5.y, e_5.x) * 3.0) - (_e33 * 3.0)))));
float l_2 = (length(e_5) / (r_4 * wob));
float _e49 = covered(((l_2 - 1.0) * r_4));
return vec4((e_5 / vec2(r_4)), l_2, _e49);
}
vec3 view_round(vec2 p_15) {
float _e3 = _group_0_binding_0_fs.time;
mat2x2 _e11 = rot((0.16 + (0.05 * sin((_e3 * 0.07)))));
float _e14 = _group_0_binding_0_fs.time;
float _e22 = _group_0_binding_0_fs.time;
vec2 q_12 = (_e11 * (p_15 + vec2((0.006 * sin((_e14 * 0.4))), (0.008 * sin((_e22 * 0.31))))));
return normalize(vec3(q_12, 1.02));
}
vec3 porthole(vec2 p_16) {
vec3 c_9 = vec3(0.0);
int i_3 = 0;
bool local_11 = false;
vec3 s_1 = vec3(0.01, 0.03, 0.045);
vec3 s_2 = vec3(0.0);
vec3 _e1 = cabin();
vec2 mid = vec2(-0.04, 0.0);
vec2 e_6 = (p_16 - mid);
float l_3 = length(e_6);
vec3 at_3 = vec3(0.0, -0.88, 0.69);
vec3 _e12 = sun_2();
float an = atan(e_6.y, e_6.x);
if ((l_3 < (0.405 + 0.002))) {
vec3 _e20 = view_round(e_6);
float _e22 = drift();
vec3 _e24 = outside(_e20, at_3, 1.0, _e12, _e22, 7);
c_9 = _e24;
mat2x2 _e26 = rot(-0.52);
vec2 w_4 = (_e26 * (e_6 - vec2(0.33, 0.24)));
float _e36 = box(w_4, vec2(0.055, 0.24), 0.002);
if ((_e36 < 0.002)) {
vec2 g_4 = abs((fract((w_4 * vec2(36.0, 26.0))) - vec2(0.5)));
float _e59 = orbit();
vec3 cell = mix(vec3(0.03, 0.045, 0.12), vec3(0.34, 0.2, 0.06), (0.5 + (0.5 * sin(((w_4.y * 13.0) + (_e59 * 3.0))))));
float _e69 = sunny();
float _e84 = sunny();
vec3 s_10 = ((cell * (0.25 + (1.4 * _e69))) + ((vec3(0.5) * lisse(0.42, 0.48, max(g_4.x, g_4.y))) * (0.05 + (0.45 * _e84))));
vec3 _e91 = c_9;
float _e92 = covered(_e36);
c_9 = mix(_e91, s_10, (_e92 * step(0.006, abs(w_4.x))));
}
mat2x2 _e100 = rot(0.7);
float glare = (exp(-(pow((((_e100 * e_6).x * 7.0) + 1.35), 2.0))) * 0.055);
vec3 _e113 = c_9;
c_9 = (_e113 + ((_e1 * glare) + (vec3(0.030000001, 0.040000003, 0.05) * lisse(0.34, 0.405, l_3))));
vec2 s_11 = ((_e12.xy / vec2(max(_e12.z, 0.2))) * 1.02);
if ((_e12.z > 0.0)) {
float d_6 = length((e_6 - s_11));
vec3 _e138 = c_9;
float _e161 = sunny();
c_9 = (_e138 + ((vec3(1.0, 0.85, 0.65) * ((0.1 * exp((-(d_6) * 3.0))) + ((0.3 * lisse(0.02, 0.0, abs((d_6 - 0.21)))) * 0.12))) * _e161));
}
vec3 _e164 = c_9;
c_9 = (_e164 * (1.0 - (0.75 * lisse((0.405 - 0.03), 0.405, (l_3 + ((0.012 * e_6.y) / 0.405))))));
} else {
float shine = (0.5 + (0.5 * cos((an - 1.9))));
float _e189 = sunny();
vec3 earth_glow = (((vec3(0.3, 0.45, 0.7) * _e189) * 0.5) * lisse(0.2, -1.0, (e_6.y / l_3)));
if ((l_3 < (0.405 + 0.02))) {
float k_7 = ((l_3 - 0.405) / 0.02);
c_9 = ((vec3(0.045) * (vec3(0.5) + (_e1 * 2.0))) * (0.6 + (0.8 * sin((k_7 * 3.14)))));
} else {
if ((l_3 < (0.405 + 0.086))) {
float k_8 = (((l_3 - 0.405) - 0.02) / 0.066);
float _e234 = noise(vec2((an * 60.0), (l_3 * 900.0)));
float brushed = (0.93 + (0.1 * _e234));
c_9 = (((((vec3(0.6, 0.62, 0.66) * brushed) * _e1) * (0.62 + (0.55 * shine))) * (0.72 + (0.5 * sin((k_8 * 3.14))))) + (earth_glow * 0.3));
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e292 = i_3;
i_3 = (_e292 + 1);
}
loop_init_3 = false;
int _e263 = i_3;
if ((_e263 < 1)) {
} else {
break;
}
{
float a_13 = ((floor((((an / TAU) * 16.0) + 0.5)) / 16.0) * TAU);
vec4 _e286 = bolt((e_6 - (vec2(cos(a_13), sin(a_13)) * (0.405 + 0.053))), 0.0135, (a_13 * 3.0), _e1);
vec3 _e287 = c_9;
c_9 = mix(_e287, _e286.xyz, _e286.w);
}
}
vec3 _e294 = c_9;
vec4 _e297 = _group_0_binding_0_fs.accent;
vec4 _e301 = _group_0_binding_0_fs.second;
float _e305 = loopband((an / TAU));
float _e317 = loopband((an / TAU));
c_9 = (_e294 + ((mix(_e297.xyz, _e301.xyz, _e305) * lisse(0.0045, 0.0, abs(((l_3 - 0.405) - 0.0265)))) * (0.25 + (1.1 * _e317))));
} else {
vec3 _e324 = wall(p_16, _e1);
c_9 = _e324;
float d_7 = ((l_3 - 0.405) - 0.086);
vec3 _e328 = c_9;
c_9 = (_e328 * (1.0 - (0.5 * exp((-(d_7) * 34.0)))));
float _e338 = orbit();
float _e344 = orbit();
float beam = lisse(0.16, 0.0, (length(((p_16 - vec2((-0.62 - (0.1 * sin(_e338))), (-0.18 + (0.3 * cos(_e344))))) * vec2(1.0, 0.7))) - 0.15));
vec3 _e362 = c_9;
float _e370 = sunny();
c_9 = (_e362 + (((vec3(1.0, 0.86, 0.66) * beam) * 0.22) * _e370));
vec3 _e373 = c_9;
vec4 _e376 = _group_0_binding_0_fs.accent;
vec4 _e380 = _group_0_binding_0_fs.second;
float _e384 = loopband((an / TAU));
float _e395 = _group_0_binding_0_fs.beat;
c_9 = (_e373 + (((mix(_e376.xyz, _e380.xyz, _e384) * exp((-(d_7) * 16.0))) * 0.1) * _e395));
}
}
}
float _e398 = ratio();
float _e406 = ratio();
float _e414 = seg(p_16, vec2(((-(_e398) * 0.5) + 0.1), -0.33), vec2(((-(_e406) * 0.5) + 0.1), 0.33));
float _e415 = ratio();
if ((_e415 > 1.4)) {
vec3 _e418 = c_9;
float _e419 = ratio();
c_9 = (_e418 * (1.0 - (0.35 * lisse(0.045, 0.0, (length((p_16 - vec2(((-(_e419) * 0.5) + 0.118), clamp(p_16.y, -0.34, 0.32)))) - 0.01)))));
vec3 _e442 = c_9;
float _e449 = ratio();
float _e463 = covered((_e414 - 0.013));
c_9 = mix(_e442, ((vec3(0.2, 0.34, 0.62) * _e1) * (1.5 - (60.0 * abs(((p_16.x + (_e449 * 0.5)) - 0.096))))), _e463);
}
float _e465 = ratio();
float _e472 = _group_0_binding_0_fs.time;
vec2 sc = (p_16 - vec2(((_e465 * 0.5) - 0.215), (0.06 + (0.004 * sin((_e472 * 0.6))))));
vec2 half_3 = vec2(0.165, 0.125);
float _e489 = box(sc, (half_3 + vec2(0.012)), 0.016);
if ((_e489 < 0.03)) {
float _e494 = ratio();
local_11 = (_e494 > 1.5);
} else {
local_11 = false;
}
bool _e498 = local_11;
if (_e498) {
vec3 _e499 = c_9;
c_9 = (_e499 * (1.0 - (0.4 * lisse(0.03, 0.0, _e489))));
vec3 _e508 = c_9;
float _e517 = covered(_e489);
c_9 = mix(_e508, (vec3(0.1, 0.11, 0.13) * (vec3(0.5) + _e1)), _e517);
float _e520 = box(sc, half_3, 0.008);
float _e536 = wave((((sc.x / half_3.x) * 0.5) + 0.5));
float y = ((sc.y - 0.028) - (_e536 * 0.05));
vec3 _e540 = s_1;
vec4 _e543 = _group_0_binding_0_fs.accent;
float _e549 = ink((abs(y) - 0.0014), 0.0014);
s_1 = (_e540 + (_e543.xyz * (_e549 + (0.25 * exp((-(abs(y)) * 90.0))))));
float bx = floor(((((sc.x / half_3.x) * 0.5) + 0.5) * 22.0));
float _e572 = band((bx / 22.0));
float bv = (_e572 * 0.06);
vec3 _e575 = s_1;
vec4 _e578 = _group_0_binding_0_fs.second;
s_1 = (_e575 + ((((_e578.xyz * 0.8) * step(sc.y, ((-(half_3.y) + 0.012) + bv))) * step((-(half_3.y) + 0.012), sc.y)) * step(0.22, fract(((((sc.x / half_3.x) * 0.5) + 0.5) * 22.0)))));
vec3 _e611 = s_1;
float _e625 = fitted(0, vec2(sc.x, (0.098 - sc.y)), vec2(0.145, 0.015));
float _e629 = ink((_e625 - 0.0018), 0.0012);
s_1 = mix(_e611, vec3(0.85, 0.95, 1.0), _e629);
float map = (abs((sc.y + 0.024)) - 0.0006);
vec3 _e637 = s_1;
float _e643 = ink(map, 0.0008);
s_1 = (_e637 + (vec3(0.2, 0.5, 0.6) * _e643));
vec3 _e646 = c_9;
vec3 _e647 = s_1;
float _e650 = covered(_e520);
c_9 = mix(_e646, (_e647 * 1.2), _e650);
vec3 _e652 = c_9;
vec4 _e655 = _group_0_binding_0_fs.accent;
c_9 = (_e652 + ((_e655.xyz * 0.05) * exp((-(max(_e489, 0.0)) * 14.0))));
}
float t_1 = _group_0_binding_0_fs.time;
vec2 a1_ = vec2((-0.52 + (0.09 * sin((t_1 * 0.13)))), (-0.26 + (0.06 * sin(((t_1 * 0.17) + 1.0)))));
vec4 _e688 = drop(p_16, a1_, 0.034);
if ((_e688.z < 1.02)) {
vec2 n_7 = _e688.xy;
float z_1 = (1.0 - ((_e688.z * _e688.z) * 0.8));
vec2 q_13 = (-(n_7) * 0.33);
vec3 _e705 = view_round((q_13 * 1.2));
float _e707 = drift();
vec3 _e709 = outside(_e705, at_3, 1.0, _e12, _e707, 3);
s_2 = ((_e709 * 0.9) + ((_e1 * 0.14) * (1.0 - z_1)));
vec3 _e719 = s_2;
float _e731 = sunny();
s_2 = (_e719 + ((vec3(1.0) * lisse(0.24, 0.1, length((n_7 - vec2(-0.35, 0.42))))) * (0.3 + (0.6 * _e731))));
vec3 _e738 = c_9;
vec3 _e739 = s_2;
c_9 = mix(_e738, mix(_e739, (_e1 * 0.7), (lisse(0.72, 1.0, _e688.z) * 0.6)), _e688.w);
}
mat2x2 _e753 = rot((t_1 * 0.23));
vec2 pen = (_e753 * (p_16 - vec2((0.5 + (0.03 * sin((t_1 * 0.21)))), (-0.34 + (0.03 * sin((t_1 * 0.27)))))));
float _e777 = seg(pen, vec2(-0.045, 0.0), vec2(0.045, 0.0));
float pd = (_e777 - 0.0062);
vec3 _e780 = c_9;
c_9 = (_e780 * (1.0 - (0.25 * lisse(0.02, 0.0, pd))));
vec3 _e789 = c_9;
float _e820 = covered(pd);
c_9 = mix(_e789, ((((pen.x < -0.038) ? vec3(0.12) : ((pen.x < 0.018) ? vec3(0.8, 0.2, 0.12) : vec3(0.75, 0.78, 0.82))) * ((_e1 * 1.2) + vec3(0.03))) * (1.1 + (60.0 * pen.y))), _e820);
vec3 _e822 = c_9;
return _e822;
}
vec3 cupola(vec2 p_17) {
vec3 c_10 = vec3(0.0);
vec3 _e1 = cabin();
vec3 light_3 = (_e1 * 0.55);
float l_4 = length(p_17);
float an_1 = (atan(p_17.y, p_17.x) + 0.5236);
float k_9 = floor(((an_1 / 1.0472) + 0.5));
float a_14 = (an_1 - (k_9 * 1.0472));
vec2 q_14 = (l_4 * vec2(cos(a_14), sin(a_14)));
vec3 _e22 = sun_2();
vec3 at_4 = vec3(0.1, -0.42, 1.13);
float inner = (l_4 - 0.176);
float hexd = max((0.236 - q_14.x), (q_14.x - 0.452));
float side_1 = (((abs(q_14.y) - (q_14.x * 0.5774)) + 0.024) * 0.866);
float outer = max(hexd, side_1);
float pane = min(inner, ((length(max((vec2(hexd, side_1) + vec2(0.022)), vec2(0.0))) + min((max(hexd, side_1) + 0.022), 0.0)) - 0.022));
float wide = (1.55 + (0.35 * lisse(0.17, 0.24, l_4)));
if ((pane < 0.002)) {
float _e76 = _group_0_binding_0_fs.time;
mat2x2 _e84 = rot((0.3 + (0.04 * sin((_e76 * 0.05)))));
vec3 rd_2 = normalize(vec3(((_e84 * p_17) * wide), 1.0));
vec3 _e92 = rx(_e22, -1.15);
float _e93 = drift();
vec3 _e95 = outside(rd_2, at_4, 1.0, _e92, _e93, 7);
c_10 = _e95;
vec3 _e96 = c_10;
c_10 = (_e96 * (1.0 - (0.65 * lisse(-0.016, 0.0, pane))));
vec3 _e105 = c_10;
c_10 = (_e105 + ((light_3 * 0.05) * (0.5 + (0.5 * sin(((k_9 * 2.0) + 1.0))))));
} else {
float shine_1 = (0.55 + (0.45 * cos((atan(p_17.y, p_17.x) - 1.7))));
float bevel = exp((-(pane) * 90.0));
float _e147 = noise((p_17 * vec2(240.0, 240.0)));
c_10 = (((vec3(0.42, 0.43, 0.46) * light_3) * (0.7 + (0.65 * shine_1))) * (0.9 + (0.12 * _e147)));
vec3 _e153 = c_10;
c_10 = (_e153 * (1.0 - (0.6 * lisse(0.012, 0.0, pane))));
vec3 _e162 = c_10;
float _e168 = sunny();
c_10 = (_e162 + ((vec3(0.3, 0.46, 0.72) * bevel) * (0.06 + (0.42 * _e168))));
float ring = (abs((l_4 - 0.206)) - 0.0016);
vec3 _e180 = c_10;
float _e182 = ink(ring, 0.001);
c_10 = (_e180 * (1.0 - (0.4 * _e182)));
float b0_ = (((floor((((an_1 / TAU) * 24.0) + 0.5)) / 24.0) * TAU) - 0.5236);
vec4 _e209 = bolt((p_17 - (vec2(cos(b0_), sin(b0_)) * 0.206)), 0.0068, b0_, (light_3 * 1.3));
vec3 _e210 = c_10;
c_10 = mix(_e210, _e209.xyz, _e209.w);
if ((l_4 > 0.44)) {
float hx = (q_14.x - 0.478);
vec3 _e219 = c_10;
c_10 = (_e219 * (0.75 + (0.35 * step(0.0, hx))));
vec3 _e227 = c_10;
float _e232 = ink((abs(hx) - 0.002), 0.0015);
c_10 = (_e227 * (1.0 - (0.6 * _e232)));
float n2_ = (floor(((q_14.y * 20.0) + 0.5)) / 20.0);
vec4 _e256 = bolt(vec2((hx - 0.022), (q_14.y - n2_)), 0.0085, (n2_ * 9.0), (light_3 * 1.3));
vec3 _e257 = c_10;
c_10 = mix(_e257, _e256.xyz, _e256.w);
if ((hx > 0.05)) {
vec3 _e267 = wall((p_17 * 0.92), (light_3 * 1.1));
c_10 = (_e267 * lisse(0.03, 0.12, (hx + 0.02)));
float strip = (abs((hx - 0.062)) - 0.004);
float _e287 = band(clamp(((q_14.y * 0.95) + 0.5), 0.0, 1.0));
vec3 _e288 = c_10;
vec3 _e289 = tint(_e287);
float _e296 = ink(strip, 0.001);
c_10 = mix(_e288, (_e289 * (0.12 + (1.5 * _e287))), _e296);
vec3 _e298 = c_10;
vec3 _e299 = tint(_e287);
c_10 = (_e298 + (((_e299 * exp((-(abs((hx - 0.062))) * 40.0))) * 0.12) * _e287));
}
}
vec2 m = (l_4 * vec2(cos((abs(a_14) - 0.5236)), sin((abs(a_14) - 0.5236))));
float kn = (length((m - vec2(0.345, 0.0))) - 0.0115);
vec3 _e329 = c_10;
float _e341 = covered(kn);
c_10 = mix(_e329, (((vec3(0.16) * light_3) * 2.0) * (1.2 - (30.0 * m.y))), _e341);
float led = (length((m - vec2(0.3, 0.0))) - 0.004);
vec3 _e350 = c_10;
vec3 _e354 = tint(fract((k_9 * 0.17)));
float _e360 = band(fract(((k_9 * 0.166) + 0.05)));
float _e366 = covered(led);
c_10 = mix(_e350, (_e354 * (0.2 + (1.4 * _e360))), _e366);
}
vec3 _e368 = c_10;
return _e368;
}
float limb(vec2 p_18, vec2 a_7, vec2 b_1, float r0_, float r1_) {
vec2 e_7 = (b_1 - a_7);
float t_2 = clamp((dot((p_18 - a_7), e_7) / dot(e_7, e_7)), 0.0, 1.0);
return (length(((p_18 - a_7) - (e_7 * t_2))) - mix(r0_, r1_, t_2));
}
float joined(float a_8, float b_2, float k_1) {
float h_4 = (max((k_1 - abs((a_8 - b_2))), 0.0) / k_1);
return (min(a_8, b_2) - (((h_4 * h_4) * k_1) * 0.25));
}
float floater(vec2 p_19, float s_3) {
float d_4 = 0.0;
float t_3 = _group_0_binding_0_fs.time;
float k_10 = (0.5 + (0.5 * sin((t_3 * 0.5))));
vec2 q_15 = (p_19 / vec2(s_3));
float _e21 = _group_0_binding_0_fs.bass;
float w_5 = ((0.03 * sin((t_3 * 0.9))) + (0.03 * _e21));
vec2 hip = vec2(0.01, -0.08);
vec2 k1_ = vec2(0.17, (-0.27 + (0.03 * k_10)));
vec2 f1_ = vec2(0.03, (-0.49 + (0.04 * k_10)));
vec2 k2_ = vec2(-0.07, -0.34);
vec2 f2_ = vec2(-0.21, (-0.53 - (0.02 * k_10)));
vec2 e1_ = vec2(0.23, (0.13 + w_5));
vec2 h1_ = vec2(0.37, (0.27 + (w_5 * 2.0)));
vec2 e2_ = vec2(-0.21, (0.1 - w_5));
vec2 h2_ = vec2(-0.3, (0.26 - (w_5 * 2.0)));
float _e77 = limb(q_15, vec2(0.0, 0.245), vec2(0.005, 0.06), 0.085, 0.072);
float _e83 = limb(q_15, vec2(0.004, 0.05), hip, 0.072, 0.088);
float _e85 = joined(_e77, _e83, 0.05);
d_4 = _e85;
float _e87 = d_4;
float _e96 = limb(q_15, vec2(-0.085, 0.25), vec2(0.085, 0.25), 0.046, 0.046);
float _e98 = joined(_e87, _e96, 0.05);
d_4 = _e98;
float _e99 = d_4;
float _e108 = limb(q_15, vec2(0.0, 0.28), vec2(0.012, 0.36), 0.036, 0.034);
float _e110 = joined(_e99, _e108, 0.05);
d_4 = _e110;
vec2 head = (q_15 - vec2(0.018, 0.425));
float _e115 = d_4;
float _e124 = joined(_e115, (length((head * vec2(1.12, 0.94))) - 0.076), 0.02);
d_4 = _e124;
vec2 knot = vec2(-0.045, 0.475);
float _e135 = _group_0_binding_0_fs.bass;
float sw = ((0.05 * sin((t_3 * 0.8))) + (0.05 * _e135));
vec2 m1_ = (knot + vec2(-0.075, (0.055 + (sw * 0.5))));
vec2 m2_ = (m1_ + vec2(-0.085, (0.005 + sw)));
float _e151 = d_4;
float _e154 = limb(q_15, knot, m1_, 0.024, 0.036);
float _e156 = joined(_e151, _e154, 0.02);
d_4 = _e156;
float _e157 = d_4;
float _e160 = limb(q_15, m1_, m2_, 0.036, 0.01);
float _e162 = joined(_e157, _e160, 0.02);
d_4 = _e162;
float _e163 = d_4;
float _e169 = limb(q_15, vec2(0.105, 0.245), e1_, 0.041, 0.031);
float _e171 = joined(_e163, _e169, 0.03);
d_4 = _e171;
float _e172 = d_4;
float _e175 = limb(q_15, e1_, h1_, 0.031, 0.021);
float _e177 = joined(_e172, _e175, 0.012);
d_4 = _e177;
float _e178 = d_4;
float _e185 = limb(q_15, h1_, (h1_ + vec2(0.03, 0.045)), 0.022, 0.012);
float _e187 = joined(_e178, _e185, 0.012);
d_4 = _e187;
float _e188 = d_4;
float _e194 = limb(q_15, vec2(-0.105, 0.24), e2_, 0.041, 0.031);
float _e196 = joined(_e188, _e194, 0.03);
d_4 = _e196;
float _e197 = d_4;
float _e200 = limb(q_15, e2_, h2_, 0.031, 0.021);
float _e202 = joined(_e197, _e200, 0.012);
d_4 = _e202;
float _e203 = d_4;
float _e210 = limb(q_15, h2_, (h2_ + vec2(-0.012, 0.05)), 0.022, 0.012);
float _e212 = joined(_e203, _e210, 0.012);
d_4 = _e212;
float _e213 = d_4;
float _e220 = limb(q_15, (hip + vec2(0.04, -0.02)), k1_, 0.07, 0.045);
float _e222 = joined(_e213, _e220, 0.04);
d_4 = _e222;
float _e223 = d_4;
float _e226 = limb(q_15, k1_, f1_, 0.046, 0.027);
float _e228 = joined(_e223, _e226, 0.015);
d_4 = _e228;
float _e229 = d_4;
float _e236 = limb(q_15, f1_, (f1_ + vec2(-0.02, -0.075)), 0.027, 0.015);
float _e238 = joined(_e229, _e236, 0.012);
d_4 = _e238;
float _e239 = d_4;
float _e246 = limb(q_15, (hip + vec2(-0.04, -0.02)), k2_, 0.07, 0.045);
float _e248 = joined(_e239, _e246, 0.04);
d_4 = _e248;
float _e249 = d_4;
float _e252 = limb(q_15, k2_, f2_, 0.046, 0.027);
float _e254 = joined(_e249, _e252, 0.015);
d_4 = _e254;
float _e255 = d_4;
float _e262 = limb(q_15, f2_, (f2_ + vec2(-0.06, -0.045)), 0.027, 0.015);
float _e264 = joined(_e255, _e262, 0.012);
d_4 = _e264;
float _e265 = d_4;
return (_e265 * s_3);
}
vec3 bay(vec2 p_20) {
vec3 c_11 = vec3(0.0);
vec3 _e1 = cabin();
vec3 light_4 = (_e1 * 0.4);
vec3 _e4 = sun_2();
float _e5 = ratio();
float wide_1 = (_e5 * 0.5);
vec2 e_8 = (p_20 - vec2(0.0, 0.055));
vec2 half_4 = vec2((wide_1 - 0.05), 0.375);
float _e17 = box(e_8, half_4, 0.06);
float w_6 = ((2.0 * half_4.x) / 3.0);
float i_10 = floor(((e_8.x / w_6) + (3.0 * 0.5)));
float x_4 = (e_8.x - (((i_10 - (3.0 * 0.5)) + 0.5) * w_6));
float pane_1 = max(_e17, ((abs(x_4) - (w_6 * 0.5)) + 0.011));
if ((pane_1 < 0.002)) {
float _e49 = _group_0_binding_0_fs.time;
mat2x2 _e57 = rot((-0.1 + (0.03 * sin((_e49 * 0.06)))));
vec3 rd_3 = normalize(vec3(((_e57 * e_8) * vec2(1.0, 1.0)), 0.86));
float _e71 = drift();
vec3 _e73 = outside(rd_3, vec3(0.0, -0.93, 0.655), 1.0, _e4, _e71, 7);
c_11 = _e73;
vec3 _e74 = c_11;
c_11 = (_e74 * (1.0 - (0.6 * lisse(-0.014, 0.0, pane_1))));
vec3 _e83 = c_11;
c_11 = (_e83 + ((light_4 * 0.1) * exp(-(pow((((x_4 + (e_8.y * 0.5)) * 9.0) - 1.0), 2.0)))));
} else {
float up = (0.55 + (0.45 * lisse(-0.3, 0.3, e_8.y)));
float _e131 = sunny();
c_11 = ((((vec3(0.36, 0.38, 0.42) * light_4) * up) * (1.0 - (0.5 * lisse(0.01, 0.0, pane_1)))) + ((vec3(0.3, 0.46, 0.72) * exp((-(pane_1) * 60.0))) * (0.03 + (0.24 * _e131))));
if ((_e17 > 0.016)) {
vec3 _e142 = wall(p_20, (light_4 * 1.3));
c_11 = (_e142 * lisse(0.0, 0.03, (_e17 - 0.012)));
}
float strip_1 = (abs((_e17 - 0.0125)) - 0.0028);
float _e160 = band(clamp((abs(e_8.x) / wide_1), 0.0, 1.0));
vec3 _e161 = c_11;
vec3 _e162 = tint(_e160);
float _e169 = ink(strip_1, 0.001);
c_11 = mix(_e161, (_e162 * (0.1 + (1.5 * _e160))), _e169);
}
float _e173 = _group_0_binding_0_fs.time;
mat2x2 _e181 = rot((0.35 + (0.12 * sin((_e173 * 0.11)))));
float _e184 = _group_0_binding_0_fs.time;
float _e194 = _group_0_binding_0_fs.time;
float _e206 = floater((_e181 * (p_20 - vec2((-0.36 + (0.05 * sin((_e184 * 0.09)))), (0.02 + (0.03 * sin((_e194 * 0.14))))))), 0.4);
float edge = lisse(-0.016, 0.0, _e206);
vec3 _e210 = c_11;
float _e219 = sunny();
vec3 _e226 = tint(0.5);
float _e231 = _group_0_binding_0_fs.beat;
float _e239 = covered(_e206);
c_11 = mix(_e210, (vec3(0.022, 0.026, 0.04) + (((((vec3(0.3, 0.45, 0.7) * (0.22 + (0.75 * _e219))) + ((_e226 * 0.12) * _e231)) * edge) * edge) * 0.55)), _e239);
float y_1 = (-0.368 + (0.03 * cos((p_20.x * 1.6))));
float desk = (p_20.y - y_1);
if ((desk < 0.0)) {
vec2 g_5 = vec2((p_20.x * 13.0), (desk * 26.0));
vec2 id_3 = floor(g_5);
vec2 _e263 = hash2_((id_3 + vec2(71.0)));
float _e272 = box((fract(g_5) - vec2(0.5)), vec2(0.34, 0.3), 0.1);
c_11 = ((vec3(0.075, 0.08, 0.095) * ((light_4 * 2.2) + vec3(0.1))) * (1.0 + (0.8 * exp((desk * 40.0)))));
if ((desk < -0.022)) {
float _e294 = band(_e263.y);
float on = step(0.35, _e263.x);
vec3 _e298 = c_11;
vec3 _e304 = tint(_e263.y);
float _e323 = ink(_e272, 0.05);
c_11 = mix(_e298, mix(vec3(0.045, 0.05, 0.06), (mix(_e304, vec3(1.0, 0.75, 0.4), (0.25 * step(0.8, _e263.x))) * (0.1 + ((1.4 * _e294) * _e294))), on), _e323);
}
vec3 _e325 = c_11;
float _e334 = sunny();
c_11 = (_e325 + ((vec3(0.3, 0.46, 0.72) * exp((desk * 120.0))) * (0.05 + (0.35 * _e334))));
}
vec3 _e341 = c_11;
return _e341;
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec2 p = vec2(0.0);
vec3 c = vec3(0.0);
vec2 _e2 = centre(in_.uv);
p = _e2;
float _e6 = p.y;
p.y = -(_e6);
float _e13 = _group_0_binding_0_fs.time;
float _e21 = _group_0_binding_0_fs.time;
vec2 sway = vec2((0.004 * sin((_e13 * 0.23))), (0.004 * sin((_e21 * 0.19))));
vec2 _e28 = p;
float _e32 = _group_0_binding_0_fs.beat;
float _e38 = _group_0_binding_0_fs.look.y;
p = ((_e28 + sway) * (1.0 - ((0.005 * _e32) * _e38)));
int _e43 = variant();
switch(_e43) {
case 1: {
vec2 _e44 = p;
vec3 _e45 = cupola(_e44);
c = _e45;
break;
}
case 2: {
vec2 _e46 = p;
vec3 _e47 = bay(_e46);
c = _e47;
break;
}
default: {
vec2 _e48 = p;
vec3 _e49 = porthole(_e48);
c = _e49;
break;
}
}
vec3 _e50 = c;
vec3 _e53 = film((_e50 * 1.35));
float _e56 = vignette(in_.uv, 0.28);
vec4 _e59 = dither((_e53 * _e56), in_.uv);
_fs2p_location0 = _e59;
return;
}
