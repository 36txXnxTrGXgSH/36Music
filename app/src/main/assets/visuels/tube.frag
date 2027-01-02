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
struct Pick {
float ch;
bool over;
float cut;
float tone;
};
const float TAU = 6.2831855;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
uvec2 GLYPHS[64] = uvec2[64](uvec2(4294967295u, 4294967295u), uvec2(3847295804u, 4294967174u), uvec2(1968246976u, 3453728615u), uvec2(3650302229u, 4294967229u), uvec2(3041988800u, 4294954459u), uvec2(1995227138u, 4294967295u), uvec2(4285972482u, 4294967295u), uvec2(3650302229u, 4286090173u), uvec2(4287029952u, 4294967295u), uvec2(4294967249u, 4294967295u), uvec2(4288535474u, 4294967295u), uvec2(4293288640u, 4294967295u), uvec2(4294962368u, 4294967295u), uvec2(3794235404u, 4294967295u), uvec2(4281262092u, 4294967295u), uvec2(3185152817u, 4294907227u), uvec2(1968246796u, 4294967143u), uvec2(3185152817u, 4293530971u), uvec2(1968246796u, 4294960999u), uvec2(3685953813u, 4294967197u), uvec2(4294955296u, 4294967295u), uvec2(733862288u, 4294967295u), uvec2(4294913488u, 4294967295u), uvec2(786922688u, 4294967295u), uvec2(4294951648u, 4294967295u), uvec2(4292309616u, 4294967295u), uvec2(4293706272u, 4294967295u), uvec2(3185152817u, 4294907227u), uvec2(4293710099u, 4294967295u), uvec2(3972354323u, 4294967295u), uvec2(3077918995u, 4294942171u), uvec2(4293035617u, 4294967295u), uvec2(3077988354u, 4294954459u), uvec2(3650302229u, 4284971965u), uvec2(4294955552u, 4294967295u), uvec2(358052657u, 2076039575u), uvec2(358333913u, 4287066929u), uvec2(4294967174u, 4294967295u), uvec2(4294967105u, 4294967295u), uvec2(4294967261u, 4294967295u), uvec2(2505118526u, 4294950361u), uvec2(4294958449u, 4294967295u), uvec2(2809483539u, 4294967261u), uvec2(4294967234u, 4294967295u), uvec2(4294945348u, 4294967295u), uvec2(4292449073u, 4294967295u), uvec2(4292588881u, 4294967295u), uvec2(4294943878u, 4294967295u), uvec2(4294967242u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u));
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f = (clamp(x, 0.0, 1.0) * 63.0);
uint i_6 = uint(f);
uint j = min((i_6 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_6 / 4u)][(i_6 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f));
}
float wave(float x_1) {
float f_1 = (clamp(x_1, 0.0, 1.0) * 255.0);
uint i_7 = uint(f_1);
uint j_1 = min((i_7 + 1u), 255u);
float _e19 = _group_0_binding_0_fs.wave[(i_7 / 4u)][(i_7 % 4u)];
float _e28 = _group_0_binding_0_fs.wave[(j_1 / 4u)][(j_1 % 4u)];
return mix(_e19, _e28, fract(f_1));
}
float hash(vec2 p_1) {
uint h = 0u;
uvec2 q_7 = uvec2(ivec2(floor((p_1 * 16.0))));
h = ((q_7.x * 1597334677u) ^ (q_7.y * 3812015801u));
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
vec2 i_8 = floor(p_2);
vec2 f_2 = fract(p_2);
vec2 s_1 = ((f_2 * f_2) * (vec2(3.0) - (2.0 * f_2)));
float _e10 = hash(i_8);
float _e15 = hash((i_8 + vec2(1.0, 0.0)));
float _e22 = hash((i_8 + vec2(0.0, 1.0)));
float _e27 = hash((i_8 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_1.x), mix(_e22, _e27, s_1.x), s_1.y);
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
vec3 film(vec3 c_2) {
return (vec3(1.0) - exp((-(max(c_2, vec3(0.0))) * 1.3)));
}
float luck(float k) {
float _e4 = _group_0_binding_0_fs.track.x;
float _e13 = hash(vec2(((_e4 * 61.0) + k), ((k * 3.0) + 1.0)));
return _e13;
}
vec2 centre(vec2 uv_1) {
float _e4 = ratio();
return ((uv_1 - vec2(0.5)) * vec2(_e4, 1.0));
}
float box(vec2 p_3, vec2 half_, float r) {
vec2 q_8 = ((abs(p_3) - half_) + vec2(r));
return ((length(max(q_8, vec2(0.0))) + min(max(q_8.x, q_8.y), 0.0)) - r);
}
float covered(float d) {
float _e4 = _group_0_binding_0_fs.size.y;
return clamp((0.5 - (d * _e4)), 0.0, 1.0);
}
vec2 hash2_(vec2 p_4) {
uint h_1 = 0u;
uvec2 q_9 = uvec2(ivec2(floor(((p_4 + vec2(0.5)) * 16.0))));
h_1 = ((q_9.x * 1597334677u) ^ (q_9.y * 3812015801u));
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
float slip(float a_1, float b, float x_2) {
float t = clamp(((x_2 - a_1) / (b - a_1)), 0.0, 1.0);
return ((t * t) * (3.0 - (2.0 * t)));
}
float luma(vec3 c_3) {
return dot(c_3, vec3(0.3, 0.59, 0.11));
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
uint s_2 = ((((_e16 > 3u) ? g.y : g.x) >> ((_e20 % 4u) * 8u)) & 255u);
if ((s_2 == 255u)) {
break;
}
vec2 a_5 = vec2(float(((s_2 & 15u) % 3u)), float(((s_2 & 15u) / 3u)));
vec2 b_2 = vec2(float(((s_2 >> 4u) % 3u)), float(((s_2 >> 4u) / 3u)));
vec2 e_1 = (b_2 - a_5);
vec2 q_10 = (p_5 - a_5);
float _e54 = d_1;
d_1 = min(_e54, length((q_10 - (e_1 * clamp((dot(q_10, e_1) / max(dot(e_1, e_1), 0.0001)), 0.0, 1.0)))));
}
}
float _e70 = d_1;
return _e70;
}
uint spelled(int which, int col, int row) {
int i_9 = ((row * 16) + col);
int k_3 = (i_9 / 16);
int j_2 = ((i_9 / 4) % 4);
float _e16 = _group_0_binding_0_fs.view[k_3][j_2];
float _e23 = _group_0_binding_0_fs.before[(k_3 % 2)][j_2];
uint f_3 = uint(((which == 1) ? _e23 : _e16));
return ((f_3 >> uint(((i_9 % 4) * 6))) & 63u);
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
vec2 c_22 = floor(vec2(((p_6.x + 0.5) / 3.0), ((p_6.y + 1.0) / 6.0)));
if (!((c_22.x < 0.0))) {
local = (c_22.y < 0.0);
} else {
local = true;
}
bool _e24 = local;
if (!(_e24)) {
float _e29 = wide_of(which_3);
local_1 = (c_22.x >= _e29);
} else {
local_1 = true;
}
bool _e32 = local_1;
if (!(_e32)) {
float _e37 = rows_of(which_3);
local_2 = (c_22.y >= _e37);
} else {
local_2 = true;
}
bool _e40 = local_2;
if (_e40) {
return 9.0;
}
uint _e46 = spelled(which_3, int(c_22.x), int(c_22.y));
float _e52 = glyph(_e46, (p_6 - (c_22 * vec2(3.0, 6.0))));
return _e52;
}
float fitted(int which_4, vec2 q, vec2 half_1) {
float _e3 = wide_of(which_4);
float _e8 = rows_of(which_4);
vec2 n_3 = vec2(((_e3 * 3.0) - 1.0), ((_e8 * 6.0) - 2.0));
if ((n_3.y < 1.0)) {
return 9.0;
}
float k_4 = min(((2.0 * half_1.x) / n_3.x), ((2.0 * half_1.y) / n_3.y));
float _e34 = written(which_4, ((q / vec2(k_4)) + (n_3 * 0.5)));
return (_e34 * k_4);
}
float phrase(uvec4 w, int n, vec2 p_7) {
bool local_3 = false;
bool local_4 = false;
bool local_5 = false;
int i_10 = int(floor(((p_7.x + 0.5) / 3.0)));
if (!((i_10 < 0))) {
local_3 = (i_10 >= n);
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
float _e52 = glyph(((w[(i_10 / 5)] >> uint(((i_10 % 5) * 6))) & 63u), (p_7 - vec2((float(i_10) * 3.0), 0.0)));
return _e52;
}
float centred(uvec4 w_1, int n_1, vec2 q_1, float tall) {
float k_5 = (tall / 4.0);
float _e16 = phrase(w_1, n_1, ((q_1 / vec2(k_5)) + vec2(((float(n_1) * 1.5) - 0.5), 2.0)));
return (_e16 * k_5);
}
float rough() {
float _e3 = _group_0_binding_0_fs.up.z;
float _e11 = _group_0_binding_0_fs.up.y;
float _e18 = _group_0_binding_0_fs.ahead.y;
float _e22 = since();
float _e33 = _group_0_binding_0_fs.look.y;
return clamp((((((0.1 + (0.22 * _e3)) + (0.42 * _e11)) + (0.75 * _e18)) + (0.9 * exp((-(_e22) * 5.5)))) * _e33), 0.0, 1.6);
}
float ticks(float rate) {
float _e3 = _group_0_binding_0_fs.time;
return floor((_e3 * rate));
}
float snow(vec2 q_2, float seed) {
vec2 g_1 = floor((q_2 * vec2(312.5, 250.0)));
float _e10 = ticks(24.0);
float _e17 = ticks(24.0);
float _e22 = hash(((g_1 * 0.73) + vec2(((_e10 * 7.0) + (seed * 31.0)), (_e17 * 3.0))));
return _e22;
}
float on(float d_2, float w_2) {
return lisse(w_2, -(w_2), d_2);
}
vec3 bar_colour(int i_1) {
switch(min(max(i_1, 0), 6)) {
case 0: {
return vec3(0.8, 0.8, 0.78);
}
case 1: {
return vec3(0.8, 0.76, 0.1);
}
case 2: {
return vec3(0.1, 0.74, 0.76);
}
case 3: {
return vec3(0.12, 0.7, 0.16);
}
case 4: {
return vec3(0.76, 0.14, 0.72);
}
case 5: {
return vec3(0.78, 0.14, 0.12);
}
default: {
return vec3(0.12, 0.16, 0.74);
}
}
}
float seg(vec2 p_8, vec2 a_2, vec2 b_1) {
vec2 e_2 = (b_1 - a_2);
return length(((p_8 - a_2) - (e_2 * clamp((dot((p_8 - a_2), e_2) / dot(e_2, e_2)), 0.0, 1.0))));
}
vec3 signal(vec2 q_3, float ch) {
vec3 c_4 = vec3(0.0);
vec3 c_5 = vec3(0.0);
vec3 m = vec3(0.05);
vec3 c_6 = vec3(0.0);
vec3 c_7 = vec3(0.0);
vec3 c_8 = vec3(0.0);
vec3 c_9 = vec3(0.0);
vec2 p_20 = ((q_3 - vec2(0.5)) * vec2(1.333, -1.0));
vec4 _e12 = _group_0_binding_0_fs.accent;
vec3 a_6 = _e12.xyz;
vec4 _e16 = _group_0_binding_0_fs.second;
vec3 b_3 = _e16.xyz;
switch((int((ch + 0.5)) % 9)) {
case 0: {
float x_4 = (q_3.x * 14.0);
float i_11 = floor(x_4);
float _e30 = band(((i_11 + 0.5) / 14.0));
float v = (_e30 * 0.8);
float y = (0.9 - q_3.y);
float cell = fract((y * 22.0));
c_4 = mix(vec3(0.02, 0.03, 0.1), vec3(0.1, 0.04, 0.18), q_3.y);
float on_1 = ((step(0.14, fract(x_4)) * step(0.22, cell)) * step(0.0, y));
vec3 _e59 = c_4;
c_4 = (_e59 + ((mix(mix(vec3(0.1, 0.85, 0.35), vec3(0.95, 0.8, 0.15), lisse(0.25, 0.5, y)), vec3(0.98, 0.2, 0.15), lisse(0.52, 0.66, y)) * on_1) * (0.09 + (1.0 * step((floor((y * 22.0)) / 22.0), v)))));
vec3 _e93 = c_4;
return _e93;
}
case 1: {
vec2 g_2 = abs((fract((p_20 * 9.0)) - vec2(0.5)));
c_5 = (vec3(0.2) + vec3((0.42 * lisse(0.455, 0.48, max(g_2.x, g_2.y)))));
float r_2 = length(p_20);
float _e117 = on((r_2 - 0.42), 0.005);
if ((p_20.y > 0.05)) {
vec3 _e133 = bar_colour(int(floor((((p_20.x + 0.42) / 0.84) * 7.0))));
m = _e133;
} else {
if ((p_20.y > -0.12)) {
m = vec3((floor((((p_20.x + 0.42) / 0.84) * 6.0)) / 5.0));
} else {
m = (vec3(0.03) + ((vec3(0.85) * step(0.5, fract((p_20.x * mix(12.0, 46.0, clamp((p_20.x + 0.5), 0.0, 1.0)))))) * step(-0.24, p_20.y)));
}
}
float _e180 = box((p_20 - vec2(0.0, 0.05)), vec2(0.215, 0.052), 0.0);
vec3 _e181 = m;
float _e184 = on(_e180, 0.005);
m = mix(_e181, vec3(0.03), _e184);
vec3 _e186 = m;
float _e201 = centred(uvec4(254034002u, 137088u, 0u, 0u), 8, vec2(p_20.x, (0.05 - p_20.y)), 0.05);
float _e206 = on((_e201 - 0.0052), (0.005 * 0.7));
m = mix(_e186, vec3(0.95), _e206);
vec3 _e208 = c_5;
vec3 _e209 = m;
c_5 = mix(_e208, _e209, _e117);
vec3 _e211 = c_5;
float _e219 = on((abs((r_2 - 0.42)) - 0.006), 0.005);
c_5 = mix(_e211, vec3(0.92), _e219);
vec3 _e221 = c_5;
float _e224 = _group_0_binding_0_fs.beat;
return (_e221 * (0.85 + (0.25 * _e224)));
}
case 2: {
float _e232 = wave(q_3.x);
float y_1 = (p_20.y - (_e232 * 0.36));
vec2 g_3 = abs((fract((p_20 * vec2(6.0, 6.0))) - vec2(0.5)));
float _e269 = on((abs(y_1) - 0.006), 0.006);
return ((vec3(0.01, 0.055, 0.03) + (vec3(0.04, 0.24, 0.1) * lisse(0.47, 0.495, max(g_3.x, g_3.y)))) + (vec3(0.35, 1.0, 0.45) * (_e269 + (0.42 * exp((-(abs(y_1)) * 24.0))))));
}
case 3: {
float turn_1 = _group_0_binding_0_fs.place.x;
float r_3 = length(p_20);
float an = fract(((atan(p_20.x, p_20.y) / TAU) + 1.0));
float _e298 = ticks(18.0);
float _e301 = hash(vec2(_e298, 4.0));
c_6 = (vec3(0.62, 0.58, 0.5) * (0.92 + (0.1 * _e301)));
vec3 _e308 = c_6;
c_6 = (_e308 * (1.0 - (0.3 * step(an, turn_1))));
vec3 _e315 = c_6;
float _e337 = on(min((min(abs((r_3 - 0.4)), abs((r_3 - 0.34))) - 0.004), (min(abs(p_20.x), abs(p_20.y)) - 0.0022)), (0.005 * 0.7));
c_6 = mix(_e315, vec3(0.08), _e337);
float _e343 = _group_0_binding_0_fs.subject.w;
uint k_6 = (3u - uint((int(_e343) % 4)));
vec3 _e349 = c_6;
float _e365 = glyph((27u + k_6), ((vec2(p_20.x, -(p_20.y)) + vec2(0.12, 0.24)) / vec2(0.12)));
float _e370 = on(((_e365 * 0.12) - 0.026), 0.005);
c_6 = mix(_e349, vec3(0.06), _e370);
float _e373 = ticks(9.0);
float _e376 = hash(vec2(_e373, 11.0));
vec3 _e377 = c_6;
float _e390 = on((abs((p_20.x - ((_e376 - 0.5) * 1.3))) - 0.0015), 0.002);
return mix(_e377, vec3(0.15), (0.5 * _e390));
}
case 4: {
float _e405 = _group_0_binding_0_fs.time;
float an_1 = (((atan((p_20.y + 0.05), p_20.x) / TAU) * 18.0) + (_e405 * 0.25));
float _e420 = on((abs((fract(an_1) - 0.5)) - 0.25), 0.03);
float _e424 = _group_0_binding_0_fs.beat;
c_7 = (mix((b_3 * 0.75), (a_6 * 0.9), _e420) * (0.55 + (0.35 * _e424)));
float _e436 = _group_0_binding_0_fs.beat;
vec2 size = (vec2(0.5, 0.24) * (1.0 + (0.05 * _e436)));
float _e449 = fitted(0, vec2(p_20.x, (-(p_20.y) - 0.03)), size);
vec3 _e450 = c_7;
float _e464 = fitted(0, vec2((p_20.x - 0.014), (-(p_20.y) - 0.046)), size);
float _e467 = on((_e464 - 0.022), 0.005);
c_7 = mix(_e450, vec3(0.05, 0.02, 0.08), _e467);
vec3 _e469 = c_7;
float _e476 = on((_e449 - 0.016), 0.005);
c_7 = mix(_e469, vec3(0.99, 0.95, 0.84), _e476);
float _e488 = fitted(1, vec2(p_20.x, (-(p_20.y) - 0.355)), vec2(0.42, 0.04));
vec3 _e489 = c_7;
float _e496 = on((_e488 - 0.007), 0.005);
return mix(_e489, vec3(0.99, 0.9, 0.45), _e496);
}
case 5: {
float _e500 = _group_0_binding_0_fs.beat;
float hop = (0.03 * _e500);
float _e505 = _group_0_binding_0_fs.time;
vec2 e_3 = (p_20 - vec2((0.03 * sin((_e505 * 1.3))), (hop - 0.02)));
float _e530 = _group_0_binding_0_fs.time;
c_8 = (mix(vec3(0.09, 0.22, 0.3), vec3(0.22, 0.4, 0.44), step(0.5, fract((((p_20.x + p_20.y) * 4.0) + (_e530 * 0.15))))) * 0.8);
float _e549 = box((e_3 - vec2(0.0, 0.08)), vec2(0.24, 0.2), 0.05);
float _e558 = box((e_3 + vec2(0.0, 0.17)), vec2(0.07, 0.07), 0.01);
float _e567 = box((e_3 + vec2(0.0, 0.42)), vec2(0.34, 0.2), 0.07);
float _e580 = box(vec2((abs(e_3.x) - 0.265), (e_3.y - 0.08)), vec2(0.03, 0.07), 0.01);
float _e586 = _group_0_binding_0_fs.time;
float _e594 = seg(e_3, vec2(0.0, 0.27), vec2((0.02 * sin((_e586 * 7.0))), 0.37));
float _e599 = _group_0_binding_0_fs.time;
float rod = min((_e594 - 0.008), (length((e_3 - vec2((0.02 * sin((_e599 * 7.0))), 0.38))) - 0.026));
vec3 _e612 = c_8;
float _e618 = on(min(_e558, _e580), 0.005);
c_8 = mix(_e612, vec3(0.35, 0.37, 0.4), _e618);
vec3 _e620 = c_8;
float _e632 = on(min(_e549, _e567), 0.005);
c_8 = mix(_e620, (vec3(0.72, 0.74, 0.76) * (0.8 + (0.6 * e_3.y))), _e632);
vec3 _e634 = c_8;
float _e635 = on(rod, 0.005);
c_8 = mix(_e634, a_6, _e635);
float _e639 = _group_0_binding_0_fs.time;
float blink = step(0.06, fract((_e639 * 0.31)));
float eye = (length(vec2((abs(e_3.x) - 0.105), ((e_3.y - 0.13) / max(blink, 0.12)))) - 0.052);
vec3 _e659 = c_8;
float _e664 = on((eye - 0.012), 0.005);
c_8 = mix(_e659, vec3(0.05), _e664);
vec3 _e666 = c_8;
float _e671 = on(eye, 0.005);
c_8 = mix(_e666, vec3(0.98, 0.92, 0.55), _e671);
vec3 _e673 = c_8;
float _e682 = _group_0_binding_0_fs.time;
float _e696 = on((length(vec2(((abs(e_3.x) - 0.105) - (0.015 * sin((_e682 * 0.9)))), (e_3.y - 0.13))) - 0.018), 0.005);
c_8 = mix(_e673, vec3(0.05), _e696);
float _e705 = _group_0_binding_0_fs.level1_.y;
float _e711 = _group_0_binding_0_fs.ahead.x;
float _e723 = box((e_3 - vec2(0.0, -0.035)), vec2(0.13, (0.012 + (0.05 * clamp(((_e705 * 0.6) + _e711), 0.0, 1.2)))), 0.008);
vec3 _e724 = c_8;
float _e729 = on(_e723, 0.005);
c_8 = mix(_e724, vec3(0.06, 0.04, 0.05), _e729);
vec3 _e731 = c_8;
float _e738 = on((_e723 + 0.006), 0.005);
float _e749 = _group_0_binding_0_fs.beat;
c_8 = (_e731 + (((vec3(0.95, 0.3, 0.2) * _e738) * step(0.4, fract((e_3.x * 22.0)))) * (0.4 + (0.6 * _e749))));
float dial = (length((e_3 - vec2(-0.14, -0.38))) - 0.055);
vec3 _e763 = c_8;
float _e766 = on(dial, 0.005);
c_8 = mix(_e763, vec3(0.05), _e766);
vec3 _e768 = c_8;
float _e775 = wave((0.5 + e_3.x));
float _e782 = on((abs(((e_3.y + 0.38) - (0.1 * _e775))) - 0.006), 0.005);
return mix(_e768, b_3, ((_e782 * step(-0.02, e_3.x)) * step(e_3.x, 0.25)));
}
case 6: {
float r_4 = (max((abs(p_20.x) / 1.333), abs(p_20.y)) * 2.0);
float _e808 = _group_0_binding_0_fs.go.x;
float z = ((0.3 / max(r_4, 0.02)) + (_e808 * 0.16));
float i_12 = floor((z * 3.0));
float _e818 = band(fract((i_12 * 0.137)));
float _e837 = on((abs((fract((z * 3.0)) - 0.5)) - 0.24), 0.05);
return (((mix(a_6, b_3, fract((i_12 * 0.5))) * (0.1 + (1.05 * _e818))) * _e837) * lisse(0.02, 0.5, r_4));
}
case 7: {
float _e852 = _group_0_binding_0_fs.beat;
float sun = ((length((p_20 - vec2(0.12, 0.02))) - 0.17) - (0.012 * _e852));
c_9 = mix(vec3(0.98, 0.56, 0.22), vec3(0.42, 0.12, 0.42), lisse(-0.05, 0.5, p_20.y));
vec3 _e870 = c_9;
float _e875 = on(sun, 0.005);
c_9 = mix(_e870, vec3(1.0, 0.92, 0.55), _e875);
if ((p_20.y < -0.06)) {
float k_7 = (-0.06 - p_20.y);
float _e889 = _group_0_binding_0_fs.time;
float _e900 = _group_0_binding_0_fs.time;
float _e903 = noise(vec2((p_20.x * 7.0), ((k_7 * 30.0) + _e900)));
float rip = step(0.5, fract((((0.35 / (k_7 + 0.06)) + (_e889 * 0.6)) + (0.6 * _e903))));
float _e932 = _group_0_binding_0_fs.bass;
c_9 = mix(vec3(0.3, 0.12, 0.36), vec3(0.98, 0.62, 0.3), ((rip * exp((-(abs((p_20.x - 0.12))) * (3.6 - (4.0 * k_7))))) * (0.7 + (0.5 * _e932))));
}
float bow = (p_20.y * 0.18);
float trunk = max((abs(((p_20.x + 0.44) - bow)) - 0.012), (p_20.y - 0.24));
vec2 l = (p_20 - vec2(-0.395, 0.24));
float t_1 = atan(l.y, l.x);
float _e973 = _group_0_binding_0_fs.time;
float leaf = (length((l + vec2(0.0, ((l.x * l.x) * 1.6)))) - (0.2 * pow(abs(cos(((t_1 * 2.5) + (0.12 * sin((_e973 * 2.0)))))), 0.6)));
vec3 _e987 = c_9;
float _e993 = on(min(trunk, leaf), 0.005);
return mix(_e987, vec3(0.07, 0.03, 0.08), _e993);
}
default: {
float _e999 = box(p_20, vec2(0.44, 0.075), 0.01);
float _e1001 = snow(q_3, 5.0);
float _e1022 = centred(uvec4(5038163u, 20476499u, 12u, 0u), 11, vec2(p_20.x, -(p_20.y)), 0.062);
float _e1027 = on((_e1022 - 0.006), (0.005 * 0.7));
float _e1029 = on(_e999, 0.005);
return mix(vec3((_e1001 * 0.8)), mix(vec3(0.04, 0.05, 0.3), vec3(0.95), _e1027), _e1029);
}
}
}
vec3 received(vec2 q0_, float ch_1, float k_1, float cut) {
vec2 q_4 = vec2(0.0);
vec3 c_10 = vec3(0.0);
q_4 = q0_;
float _e6 = ticks(24.0);
float _e8 = q_4.y;
float line = floor((_e8 * 250.0));
float _e13 = q_4.y;
float _e18 = hash(vec2(_e6, 2.0));
float slab = floor(((_e13 * 9.0) + (3.0 * _e18)));
float _e28 = hash(vec2(slab, _e6));
float _e33 = hash(vec2((slab + 40.0), _e6));
float torn = (step((1.0 - (0.3 * k_1)), _e28) * (_e33 - 0.5));
float _e38 = q_4.x;
float _e40 = hash(vec2(line, _e6));
float _e51 = q_4.y;
float _e56 = _group_0_binding_0_fs.time;
float _e67 = q_4.y;
q_4.x = (_e38 + ((((((_e40 - 0.5) * 0.007) * k_1) + ((torn * 0.13) * k_1)) + (0.004 * sin(((_e51 * 9.0) + (_e56 * 2.0))))) + ((0.05 * k_1) * exp((-((1.0 - _e67)) * 26.0)))));
float _e82 = _group_0_binding_0_fs.ahead.y;
float slip_1 = ((cut * 0.9) + ((0.55 * _e82) * k_1));
float _e88 = q_4.y;
float _e91 = _group_0_binding_0_fs.time;
float y_2 = (_e88 + (slip_1 * (0.7 + (0.3 * sin((_e91 * 9.0))))));
q_4.y = fract(y_2);
float _e104 = q_4.y;
float _e106 = q_4.y;
float bar = (lisse(0.035, 0.01, min(_e104, (1.0 - _e106))) * step(0.02, slip_1));
vec2 _e116 = q_4;
vec3 _e117 = signal(_e116, ch_1);
vec2 _e118 = q_4;
vec3 _e126 = signal((_e118 - vec2((0.01 + (0.022 * k_1)), 0.0)), ch_1);
c_10 = (vec3(mix(_e117.x, _e126.x, 0.75), _e117.y, mix(_e117.z, _e126.z, 0.35)) + (_e126 * 0.1));
float _e141 = snow(q0_, ch_1);
float s_3 = clamp(((0.09 + (0.3 * k_1)) + cut), 0.0, 1.0);
vec3 _e150 = c_10;
c_10 = mix((_e150 * (0.9 + (0.25 * _e141))), vec3(((_e141 * _e141) * 1.05)), ((s_3 * s_3) * 0.95));
float _e167 = _group_0_binding_0_fs.time;
float hum = exp(-(pow(((fract((q0_.y - (_e167 * 0.13))) - 0.5) * 7.0), 2.0)));
vec3 _e180 = c_10;
c_10 = ((_e180 * (1.0 + (0.2 * hum))) + vec3((((0.1 * hum) * _e141) * (0.5 + k_1))));
vec3 _e194 = c_10;
return (_e194 * (1.0 - (0.92 * bar)));
}
vec3 phosphor(vec3 c_11, vec2 q_5, vec2 at, float tall_1) {
float _e7 = _group_0_binding_0_fs.size.y;
float n_4 = min(250.0, floor(((tall_1 * _e7) / 3.0)));
float y_3 = (fract((q_5.y * n_4)) - 0.5);
float _e19 = luma(c_11);
float line_1 = exp(((-(y_3) * y_3) * mix(13.0, 5.0, clamp(_e19, 0.0, 1.0))));
float _e33 = _group_0_binding_0_fs.size.y;
float m_1 = max(1.0, roundEven(((tall_1 * _e33) / 950.0)));
int s_4 = (int(floor((at.x / m_1))) % 3);
vec3 mask = ((s_4 == 0) ? vec3(1.32, 0.72, 0.72) : ((s_4 == 1) ? vec3(0.72, 1.32, 0.72) : vec3(0.72, 0.72, 1.32)));
float _e72 = _group_0_binding_0_fs.time;
return (((c_11 * mask) * (0.42 + (0.95 * line_1))) * (0.97 + (0.03 * sin((_e72 * 75.0)))));
}
vec2 bulge(vec2 p_9, vec2 half_2) {
vec2 s_5 = (p_9 / half_2);
return (s_5 * (vec2(1.0) + ((vec2(0.05, 0.062) * s_5.yx) * s_5.yx)));
}
float tube(vec2 s, vec2 half_3) {
float _e8 = box((s * half_3), half_3, ((0.13 * half_3.y) * 2.0));
return _e8;
}
vec3 lit_tube(vec2 p_10, vec2 half_4, vec2 at_1, float ch_2, float k_2, float cut_1, float power, float glare) {
vec3 c_12 = vec3(0.018, 0.021, 0.022);
vec2 _e8 = bulge(p_10, half_4);
vec2 q_11 = ((vec2(_e8.x, -(_e8.y)) * 0.5) + vec2(0.5));
if ((power > 0.02)) {
float open = lisse(0.0, 1.0, power);
vec2 z_1 = (vec2(0.5, 0.5) + ((q_11 - vec2(0.5)) / vec2(mix(0.6, 1.0, open), mix(0.02, 1.0, (open * open)))));
float in_1 = (step(abs((z_1.x - 0.5)), 0.5) * step(abs((z_1.y - 0.5)), 0.5));
vec3 _e57 = c_12;
vec3 _e63 = received(clamp(z_1, vec2(0.0), vec2(1.0)), ch_2, k_2, cut_1);
vec3 _e67 = phosphor(_e63, q_11, at_1, (half_4.y * 2.0));
c_12 = (_e57 + ((_e67 * in_1) * (1.0 + (2.0 * (1.0 - open)))));
}
float r_5 = length((_e8 * vec2(0.72, 0.72)));
vec3 _e82 = c_12;
c_12 = (_e82 * (1.0 - (0.42 * lisse(0.55, 1.05, r_5))));
vec2 g_4 = (p_10 / vec2(half_4.y));
float win = max((abs(((g_4.x + 0.62) + (0.1 * g_4.y))) - 0.2), (abs(((g_4.y - 0.52) - (0.12 * g_4.x))) - 0.22));
float cross_ = min(abs(((g_4.x + 0.62) + (0.1 * g_4.y))), abs(((g_4.y - 0.52) - (0.12 * g_4.x))));
vec3 _e132 = c_12;
c_12 = (_e132 + ((((vec3(0.55, 0.66, 0.8) * lisse(0.03, -0.02, win)) * lisse(0.01, 0.022, cross_)) * 0.055) * glare));
vec3 _e149 = c_12;
return (_e149 + (((vec3(0.8, 0.86, 0.92) * lisse(0.93, 1.03, max(abs(_e8.x), abs(_e8.y)))) * 0.05) * glare));
}
vec3 wood(vec2 p_11, float seed_1) {
vec2 w_3 = ((p_11 * vec2(1.6, 9.0)) + vec2(seed_1));
float _e12 = noise((w_3 * vec2(1.0, 0.55)));
float _e19 = noise((w_3 * vec2(5.0, 7.0)));
float ring = fract(((_e12 * 4.0) + (0.7 * _e19)));
float _e42 = noise(((p_11 * vec2(12.0, 330.0)) + vec2(seed_1)));
return (mix(vec3(0.3, 0.155, 0.07), vec3(0.5, 0.285, 0.14), lisse(0.1, 0.9, ring)) * (0.86 + (0.22 * _e42)));
}
vec4 knob(vec2 p_12, float r_1, float turn, vec3 light) {
vec3 c_13 = vec3(0.0);
float l_1 = length(p_12);
float _e6 = covered((l_1 - r_1));
if ((l_1 > (r_1 * 1.8))) {
return vec4(0.0);
}
float shade = (lisse((r_1 * 1.7), (r_1 * 0.8), length((p_12 + (vec2(-0.15, 0.3) * r_1)))) * 0.6);
mat2x2 _e26 = rot(-(turn));
vec2 e_4 = (_e26 * p_12);
float ridge = (0.84 + ((0.16 * sin(((atan(p_12.y, p_12.x) * 30.0) - (turn * 30.0)))) * lisse(0.72, 0.8, (l_1 / r_1))));
c_13 = ((vec3(0.8, 0.77, 0.7) * ridge) * ((0.55 + (0.55 * dot((p_12 / vec2(r_1)), vec2(-0.45, 0.75)))) + 0.35));
vec3 _e65 = c_13;
float _e84 = covered((l_1 - (r_1 * 0.7)));
c_13 = mix(_e65, (vec3(0.93, 0.9, 0.82) * (0.78 + (0.35 * dot((p_12 / vec2(r_1)), vec2(0.4, -0.7))))), _e84);
vec3 _e86 = c_13;
float _e100 = box((e_4 - vec2(0.0, (r_1 * 0.42))), vec2((r_1 * 0.055), (r_1 * 0.22)), 0.0);
float _e101 = covered(_e100);
c_13 = mix(_e86, vec3(0.12), _e101);
vec3 _e105 = c_13;
return vec4(mix(vec3(0.0), (_e105 * light), _e6), max(_e6, shade));
}
vec4 cabinet(vec2 p_13, vec2 half_5, float side, vec3 light_1, vec3 glow, float seed_2, vec3 paint, float painted) {
vec3 body = vec3(0.0);
vec3 c_14 = vec3(0.0);
int i_2 = 0;
float rim = (half_5.y * 0.115);
vec2 mid = vec2((side * 0.5), 0.0);
vec2 whole = vec2(((half_5.x + rim) + (side * 0.5)), (half_5.y + rim));
float _e27 = box((p_13 - mid), whole, (half_5.y * 0.13));
if ((_e27 > 0.003)) {
return vec4(0.0);
}
vec2 e_5 = (p_13 - mid);
vec3 _e38 = wood(((p_13 / vec2(half_5.y)) * 0.42), seed_2);
body = mix(_e38, paint, painted);
float gloss = lisse((-(rim) * 0.55), 0.0, _e27);
vec3 _e46 = body;
body = (_e46 * ((0.62 + (0.3 * lisse(-(whole.y), whole.y, e_5.y))) + ((0.55 * gloss) * lisse(0.2, 1.0, (e_5.y / whole.y)))));
vec3 _e67 = body;
vec3 _e69 = body;
c_14 = ((_e67 * light_1) + (((_e69 * 0.55) * lisse(-0.003, -0.0006, _e27)) * light_1));
vec2 _e79 = bulge(p_13, half_5);
float _e80 = tube(_e79, half_5);
float edge = (rim * 0.62);
float _e84 = covered((_e80 - edge));
float depth = clamp((_e80 / edge), 0.0, 1.0);
vec2 slope = normalize(((p_13 / half_5) + vec2(0.0001)));
float lit = (0.3 + (0.6 * clamp(((-(slope.y) * 0.8) + 0.2), 0.0, 1.0)));
vec3 _e107 = c_14;
c_14 = mix(_e107, ((((vec3(0.06, 0.056, 0.052) * (0.45 + lit)) * light_1) * (0.55 + (0.75 * depth))) + (((glow * 0.14) * (1.0 - depth)) * (1.0 - depth))), _e84);
vec3 _e131 = c_14;
float _e148 = covered((abs((_e80 - edge)) - (half_5.y * 0.007)));
c_14 = mix(_e131, ((vec3(0.86, 0.8, 0.64) * light_1) * (0.55 + (0.75 * lit))), _e148);
if ((side > 0.02)) {
vec2 q_12 = (p_13 - vec2(((half_5.x + (rim * 0.75)) + (side * 0.5)), 0.0));
vec2 hb = vec2((side * 0.44), (half_5.y * 0.94));
float _e170 = box(q_12, hb, (side * 0.08));
vec3 _e171 = c_14;
float _e178 = noise((q_12 * 900.0));
float _e185 = covered(_e170);
c_14 = mix(_e171, ((vec3(0.115, 0.095, 0.08) * (0.8 + (0.4 * _e178))) * light_1), _e185);
vec3 _e187 = c_14;
float _e200 = covered((abs(_e170) - (half_5.y * 0.005)));
c_14 = mix(_e187, ((vec3(0.86, 0.8, 0.64) * light_1) * 0.75), _e200);
vec2 g_5 = (q_12 + vec2(0.0, (half_5.y * 0.44)));
float _e216 = box(g_5, vec2((side * 0.34), (half_5.y * 0.38)), (side * 0.04));
float _e220 = _group_0_binding_0_fs.bass;
float _e229 = _group_0_binding_0_fs.time;
float slot = abs((fract((((g_5.y + ((0.0035 * _e220) * sin((((g_5.x / side) * 9.0) + (_e229 * 40.0))))) / half_5.y) * 15.0)) - 0.5));
vec3 _e244 = c_14;
float _e256 = covered(_e216);
c_14 = mix(_e244, (mix(vec3(0.62, 0.5, 0.33), vec3(0.03), lisse(0.3, 0.2, slot)) * light_1), _e256);
float r_6 = (side * 0.3);
float n_5 = _group_0_binding_0_fs.eye.x;
float _e274 = since();
float _e275 = slip(0.0, 0.16, _e274);
vec4 _e279 = knob((q_12 - vec2(0.0, (half_5.y * 0.66))), r_6, (((n_5 - 1.0) + _e275) * 0.785), light_1);
vec3 _e280 = c_14;
c_14 = mix(_e280, _e279.xyz, _e279.w);
float _e294 = _group_0_binding_0_fs.energy;
vec4 _e299 = knob((q_12 - vec2(0.0, (half_5.y * 0.23))), (r_6 * 0.86), ((_e294 - 0.5) * 3.6), light_1);
vec3 _e300 = c_14;
c_14 = mix(_e300, _e299.xyz, _e299.w);
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e339 = i_2;
i_2 = (_e339 + 1);
}
loop_init_1 = false;
int _e306 = i_2;
if ((_e306 < 8)) {
} else {
break;
}
{
int _e309 = i_2;
float a_7 = (float(_e309) * 0.785);
float t_2 = (length(((q_12 - vec2(0.0, (half_5.y * 0.66))) - ((vec2(sin(a_7), cos(a_7)) * r_6) * 1.28))) - (r_6 * 0.055));
vec3 _e330 = c_14;
float _e336 = covered(t_2);
c_14 = mix(_e330, (vec3(0.9, 0.86, 0.74) * light_1), _e336);
}
}
float led = (length((q_12 - vec2(0.0, (half_5.y * 0.005)))) - (side * 0.04));
vec3 _e351 = c_14;
vec4 _e354 = _group_0_binding_0_fs.accent;
float _e358 = _group_0_binding_0_fs.beat;
float _e364 = covered(led);
c_14 = mix(_e351, (_e354.xyz * (0.35 + (0.9 * _e358))), _e364);
vec3 _e366 = c_14;
vec4 _e369 = _group_0_binding_0_fs.accent;
float _e382 = _group_0_binding_0_fs.beat;
c_14 = (_e366 + (((_e369.xyz * exp((-(max(led, 0.0)) * 120.0))) * 0.3) * _e382));
}
vec3 _e385 = c_14;
float _e386 = covered(_e27);
return vec4(_e385, _e386);
}
vec4 antenna(vec2 p_14, float tall_2, vec3 light_2) {
vec3 c_15 = vec3(0.0);
float a_3 = 0.0;
int i_3 = 0;
float _e5 = _group_0_binding_0_fs.time;
float _e13 = _group_0_binding_0_fs.bass;
float sway = ((0.006 * sin((_e5 * 3.0))) * _e13);
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e100 = i_3;
i_3 = (_e100 + 1);
}
loop_init_2 = false;
int _e22 = i_3;
if ((_e22 < 2)) {
} else {
break;
}
{
int _e25 = i_3;
float s_6 = ((_e25 == 1) ? 1.0 : -1.0);
int _e35 = i_3;
vec2 tip = vec2((((s_6 * tall_2) * 0.8) + sway), (tall_2 * ((_e35 == 1) ? 1.05 : 0.92)));
float t_3 = clamp((dot(p_14, tip) / dot(tip, tip)), 0.0, 1.0);
float d_3 = length((p_14 - (tip * t_3)));
float r_7 = mix(0.0036, 0.0016, (floor((t_3 * 4.0)) / 4.0));
float _e61 = covered((d_3 - r_7));
vec3 _e62 = c_15;
c_15 = mix(_e62, ((vec3(0.8, 0.82, 0.85) * light_2) * (0.6 + (0.9 * lisse(r_7, -(r_7), (dot((p_14 - (tip * t_3)), normalize(vec2(tip.y, -(tip.x)))) * s_6))))), _e61);
float _e85 = a_3;
a_3 = max(_e85, _e61);
float _e91 = covered((length((p_14 - tip)) - 0.006));
vec3 _e92 = c_15;
c_15 = mix(_e92, (vec3(0.9) * light_2), _e91);
float _e97 = a_3;
a_3 = max(_e97, _e91);
}
}
float _e112 = covered(max((length((p_14 * vec2(1.0, 1.6))) - 0.045), -(p_14.y)));
vec3 _e113 = c_15;
c_15 = mix(_e113, ((vec3(0.07, 0.065, 0.06) * light_2) * (1.0 + ((1.5 * p_14.y) / 0.04))), _e112);
vec3 _e128 = c_15;
float _e129 = a_3;
return vec4(_e128, max(_e129, _e112));
}
vec4 plant(vec2 p_15, vec3 light_3) {
vec3 c_16 = vec3(0.0);
float a_4 = 0.0;
int i_4 = 0;
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e124 = i_4;
i_4 = (_e124 + 1);
}
loop_init_3 = false;
int _e9 = i_4;
if ((_e9 < 9)) {
} else {
break;
}
{
int _e12 = i_4;
float k_8 = float(_e12);
float s_7 = ((k_8 - 4.0) / 4.0);
float _e20 = _group_0_binding_0_fs.time;
float _e30 = _group_0_binding_0_fs.level1_.y;
float sway_1 = ((0.01 * sin(((_e20 * 0.9) + k_8))) * (0.6 + _e30));
vec2 tip_1 = vec2(((s_7 * 0.17) + sway_1), ((0.31 - ((0.13 * s_7) * s_7)) + (0.02 * fract((k_8 * 0.37)))));
vec2 bend = vec2((s_7 * 0.045), 0.17);
float t_4 = clamp((p_15.y / max(tip_1.y, 0.01)), 0.0, 1.0);
vec2 m_2 = mix(mix(vec2(0.0), bend, t_4), mix(bend, tip_1, t_4), t_4);
float r_8 = (0.021 * sin((3.14159 * pow(t_4, 0.75))));
float d_4 = (abs((p_15.x - m_2.x)) - r_8);
float _e80 = covered((d_4 * 0.9));
float k_9 = ((_e80 * step(0.0, p_15.y)) * step(p_15.y, tip_1.y));
vec3 _e89 = c_16;
c_16 = mix(_e89, (((mix(vec3(0.06, 0.17, 0.08), vec3(0.18, 0.36, 0.13), (0.35 + (0.65 * fract((k_8 * 0.61))))) * (0.55 + (0.75 * t_4))) * light_3) * (0.85 + (0.35 * step(m_2.x, p_15.x)))), k_9);
float _e121 = a_4;
a_4 = max(_e121, k_9);
}
}
float pot = max(((abs(p_15.x) - 0.065) - (0.16 * (p_15.y + 0.13))), max((p_15.y - 0.005), (-0.13 - p_15.y)));
float _e144 = covered(pot);
vec3 _e145 = c_16;
c_16 = mix(_e145, ((vec3(0.62, 0.31, 0.2) * light_3) * (0.7 - (3.4 * p_15.x))), _e144);
vec3 _e158 = c_16;
float _e159 = a_4;
return vec4(_e158, max(_e159, _e144));
}
vec3 parlor(vec2 p_16, vec2 e, vec2 half_6, float side_1, float low, vec3 glow_1) {
vec3 wall = vec3(0.0);
vec3 c_17 = vec3(0.0);
int i_5 = 0;
float rim_1 = (half_6.y * 0.115);
vec2 mid_1 = vec2((side_1 * 0.5), 0.0);
vec2 whole_1 = vec2(((half_6.x + rim_1) + (side_1 * 0.5)), (half_6.y + rim_1));
float _e21 = ratio();
vec2 lamp_at = vec2(((-(_e21) * 0.5) + 0.2), 0.1);
float far = length(max((abs((e - mid_1)) - (whole_1 * 0.9)), vec2(0.0)));
float _e44 = _group_0_binding_0_fs.beat;
vec3 warm = (vec3(1.0, 0.66, 0.34) * (0.34 + (0.05 * _e44)));
float lamp_d = length(((p_16 - lamp_at) * vec2(1.0, 0.85)));
vec3 light_4 = ((vec3(0.03, 0.032, 0.046) + (glow_1 * (0.1 + (0.3 * exp((-(far) * 5.0)))))) + (warm * ((0.95 * exp((-(lamp_d) * 3.6))) + 0.1)));
vec2 g_6 = (p_16 * 7.0);
vec2 cell_1 = vec2(g_6.x, (g_6.y + (0.5 * floor(g_6.x))));
vec2 f_4 = (fract(cell_1) - vec2(0.5));
float petal = ((length(f_4) - 0.3) - (0.1 * cos((atan(f_4.y, f_4.x) * 4.0))));
wall = mix(vec3(0.44, 0.36, 0.26), vec3(0.52, 0.3, 0.17), lisse(0.03, -0.03, petal));
vec3 _e119 = wall;
wall = mix(_e119, vec3(0.66, 0.52, 0.3), lisse(0.03, -0.03, (length(f_4) - 0.13)));
vec3 _e131 = wall;
float _e136 = noise((p_16 * vec2(300.0, 40.0)));
wall = (_e131 * (0.92 + (0.1 * _e136)));
vec3 _e142 = wall;
c_17 = ((_e142 * light_4) * 1.05);
if ((p_16.y < low)) {
float y_4 = (low - p_16.y);
vec3 _e158 = wood(vec2((p_16.x * 0.9), (y_4 * 3.4)), 3.0);
float refl = (exp((-(y_4) * 17.0)) * lisse((half_6.x * 1.42), (half_6.x * 0.7), abs(e.x)));
float _e188 = noise(vec2((p_16.x * 60.0), (y_4 * 14.0)));
c_17 = ((_e158 * ((light_4 * 1.15) + vec3(0.02))) + (((glow_1 * refl) * 0.3) * (0.7 + (0.5 * _e188))));
vec3 _e195 = c_17;
c_17 = (_e195 * (1.0 - ((0.55 * exp((-(y_4) * 50.0))) * lisse((whole_1.x + 0.04), (whole_1.x - 0.12), abs((e.x - mid_1.x))))));
if ((y_4 > 0.062)) {
vec3 _e226 = wood(vec2((p_16.x * 0.7), (y_4 * 1.5)), 8.0);
c_17 = (((_e226 * light_4) * 0.75) * (1.0 - (0.5 * lisse(0.072, 0.062, y_4))));
}
}
vec3 _e238 = c_17;
float _e245 = box(((e - mid_1) - vec2(0.02, -0.02)), whole_1, 0.05);
c_17 = (_e238 * (1.0 - ((0.4 * lisse(0.1, -0.02, _e245)) * step(low, p_16.y))));
vec2 l_2 = (p_16 - lamp_at);
float shade_1 = max(((abs(l_2.x) - 0.082) + (0.34 * l_2.y)), (abs(l_2.y) - 0.082));
float foot = min(max((abs(l_2.x) - 0.0065), max(l_2.y, ((low - lamp_at.y) - l_2.y))), max((length(((l_2 - vec2(0.0, ((low - lamp_at.y) + 0.1))) * vec2(1.0, 0.62))) - 0.062), 0.0));
vec3 _e299 = c_17;
float _e311 = covered(foot);
c_17 = mix(_e299, ((vec3(0.3, 0.34, 0.3) * light_4) * (1.3 - (7.0 * l_2.x))), (_e311 * step(low, p_16.y)));
vec3 _e316 = c_17;
float _e323 = _group_0_binding_0_fs.beat;
float _e342 = covered(shade_1);
c_17 = mix(_e316, (vec3(1.0, 0.7, 0.38) * (((0.95 + (0.14 * _e323)) - (2.6 * abs((l_2.y + 0.01)))) - ((18.0 * l_2.x) * l_2.x))), _e342);
vec3 _e344 = c_17;
c_17 = (_e344 + ((vec3(1.0, 0.62, 0.3) * exp((-(max(shade_1, 0.0)) * 22.0))) * 0.16));
float _e359 = ratio();
vec4 _e370 = plant((p_16 - vec2(((_e359 * 0.5) - 0.17), (low + 0.13))), (light_4 * 1.25));
vec3 _e371 = c_17;
c_17 = mix(_e371, _e370.xyz, _e370.w);
vec4 _e389 = antenna((e - vec2((mid_1.x - 0.025), (whole_1.y - 0.012))), 0.155, ((light_4 * 1.6) + vec3(0.1)));
vec3 _e390 = c_17;
c_17 = mix(_e390, _e389.xyz, _e389.w);
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e436 = i_5;
i_5 = (_e436 + 1);
}
loop_init_4 = false;
int _e396 = i_5;
if ((_e396 < 2)) {
} else {
break;
}
{
int _e400 = i_5;
float x_5 = (mid_1.x + (((_e400 == 1) ? 1.0 : -1.0) * (whole_1.x - 0.09)));
float leg = max((abs((e.x - x_5)) - 0.014), max(((e.y + whole_1.y) - 0.01), ((p_16.y * -1.0) + low)));
vec3 _e427 = c_17;
float _e433 = covered(leg);
c_17 = mix(_e427, (vec3(0.2, 0.11, 0.06) * light_4), _e433);
}
}
vec4 _e450 = cabinet(e, half_6, side_1, (((light_4 * 1.35) + vec3(0.035)) + (warm * 0.16)), glow_1, 2.0, vec3(0.0), 0.0);
vec3 _e451 = c_17;
return mix(_e451, _e450.xyz, _e450.w);
}
float channel(float n_2) {
float _e5 = luck(3.0);
return float((((int(n_2) * 5) + int((_e5 * 9.0))) % 9));
}
Pick pick(vec2 id, vec2 h_2, float x_3) {
float n_6 = _group_0_binding_0_fs.eye.x;
float own = (floor((h_2.y * 9.0)) + (2.0 * id.y));
float _e15 = since();
float ripple = ((_e15 * 2.6) - length((id * vec2(0.55, 0.8))));
float _e32 = since();
float cut_2 = (clamp((1.0 - (abs(ripple) * 1.7)), 0.0, 1.0) * step(_e32, 2.2));
float _e42 = channel((((ripple < 0.0) ? (n_6 - 1.0) : n_6) + own));
switch((int(n_6) % 5)) {
case 1: {
float _e46 = channel(n_6);
return Pick(_e46, true, cut_2, 1.0);
}
case 2: {
float _e61 = band(clamp(((x_3 * 0.8) + 0.05), 0.0, 1.0));
return Pick(6.0, false, 0.0, (((id.y + 1.0) < ((_e61 * 3.4) - 0.15)) ? 1.25 : 0.12));
}
case 3: {
float _e81 = _group_0_binding_0_fs.subject.w;
bool k_10 = ((((int(id.x) + int(id.y)) + int(_e81)) % 2) == 0);
return Pick((k_10 ? 1.0 : 8.0), false, 0.0, (k_10 ? 1.05 : 0.55));
}
case 4: {
float _e100 = _group_0_binding_0_fs.shape.w;
bool k_11 = (_e100 < 0.3);
float _e103 = channel(n_6);
return Pick((k_11 ? _e103 : _e42), k_11, 0.0, 1.0);
}
default: {
return Pick(_e42, false, cut_2, 1.0);
}
}
}
vec3 mood(float ch_3) {
vec3 c_18 = vec3(0.0);
vec4 _e3 = _group_0_binding_0_fs.accent;
vec4 _e7 = _group_0_binding_0_fs.second;
c_18 = mix(_e3.xyz, _e7.xyz, 0.4);
switch((int((ch_3 + 0.5)) % 9)) {
case 1: {
c_18 = vec3(0.62, 0.66, 0.7);
break;
}
case 2: {
c_18 = vec3(0.2, 0.85, 0.36);
break;
}
case 3: {
c_18 = vec3(0.8, 0.74, 0.62);
break;
}
case 5: {
c_18 = vec3(0.4, 0.66, 0.74);
break;
}
case 7: {
c_18 = vec3(1.0, 0.5, 0.3);
break;
}
case 8: {
c_18 = vec3(0.6, 0.66, 0.8);
break;
}
case 0: {
c_18 = vec3(0.42, 0.72, 0.5);
break;
}
default: {
break;
}
}
float _e45 = since();
float cut_3 = exp((-(_e45) * 7.0));
vec3 _e50 = c_18;
float _e58 = _group_0_binding_0_fs.energy;
float _e65 = _group_0_binding_0_fs.beat;
float _e70 = ticks(18.0);
float _e73 = hash(vec2(_e70, 1.0));
return (mix(_e50, vec3(0.75, 0.8, 0.95), cut_3) * (((0.62 + (0.3 * _e58)) + (0.22 * _e65)) + (0.1 * _e73)));
}
vec3 rack(vec2 p_17, vec2 at_2) {
vec3 c_19 = vec3(0.0);
vec2 g_7 = vec2(((p_17.x / 0.428) + 0.5), ((p_17.y / 0.336) + 0.5));
vec2 id_1 = floor(g_7);
vec2 e_6 = (((g_7 - id_1) - vec2(0.5)) * vec2(0.428, 0.336));
vec2 _e23 = hash2_((id_1 + vec2(21.5)));
float side_2 = ((_e23.x > 0.45) ? 0.05 : 0.0);
vec2 half_7 = (vec2((0.189 - (side_2 * 0.52)), 0.1375) * (0.965 + (0.035 * _e23.y)));
vec2 q_13 = (e_6 + vec2((side_2 * 0.5), 0.0));
float _e49 = ratio();
Pick _e53 = pick(id_1, _e23, (((id_1.x * 0.428) / _e49) + 0.5));
vec3 _e55 = mood(_e53.ch);
vec3 glow_2 = (_e55 * _e53.tone);
vec3 light_5 = ((vec3(0.17, 0.16, 0.17) + (glow_2 * 0.2)) + (vec3(0.3, 0.28, 0.3) * (0.35 + (0.5 * p_17.y))));
vec3 paint_1 = mix(((_e23.x > 0.62) ? vec3(0.82, 0.76, 0.62) : vec3(0.62, 0.16, 0.1)), vec3(0.1, 0.1, 0.11), step(0.8, _e23.y));
vec3 _e104 = wood(((p_17 * vec2(0.8, 1.6)) + vec2(id_1.y)), 5.0);
c_19 = ((_e104 * (vec3(0.1) + (glow_2 * 0.16))) * (0.35 + (0.65 * lisse((0.336 * 0.5), (0.336 * 0.44), abs(e_6.y)))));
vec4 _e130 = cabinet(q_13, half_7, side_2, light_5, glow_2, (_e23.x * 40.0), paint_1, step(0.42, _e23.y));
vec3 _e131 = c_19;
c_19 = mix(_e131, _e130.xyz, _e130.w);
vec2 _e135 = bulge(q_13, half_7);
float _e136 = tube(_e135, half_7);
if ((_e136 < 0.004)) {
float _e139 = rough();
float _e148 = _group_0_binding_0_fs.time;
float _e154 = hash((id_1 + vec2(floor((_e148 * 0.5)))));
float k_12 = ((_e139 * (0.5 + (0.8 * _e23.x))) + (0.8 * step(0.95, _e154)));
if (_e53.over) {
vec2 z_2 = ((vec2(_e135.x, -(_e135.y)) * 0.5) + vec2(0.5));
vec2 w_4 = vec2((((id_1.x + z_2.x) - 0.5) * 0.428), (-(((id_1.y - z_2.y) + 0.5)) * 0.336));
vec3 _e196 = received((vec2((w_4.x / 1.333), w_4.y) + vec2(0.5)), _e53.ch, (k_12 * 0.5), _e53.cut);
vec3 _e200 = phosphor(_e196, z_2, at_2, (half_7.y * 2.0));
vec3 _e201 = c_19;
float _e213 = covered(_e136);
c_19 = mix(_e201, ((_e200 * (1.0 - (0.35 * lisse(0.6, 1.1, length(_e135))))) * _e53.tone), _e213);
} else {
vec3 _e215 = c_19;
vec3 _e220 = lit_tube(q_13, half_7, at_2, _e53.ch, k_12, _e53.cut, 1.0, 0.8);
float _e223 = covered(_e136);
c_19 = mix(_e215, (_e220 * _e53.tone), _e223);
}
}
vec3 _e225 = c_19;
return _e225;
}
vec3 salon(vec2 p_18, vec2 at_3) {
vec3 c_20 = vec3(0.0);
vec3 q_6 = vec3(0.0);
float _e5 = _group_0_binding_0_fs.eye.x;
float _e6 = channel(_e5);
float _e7 = since();
float cut_4 = exp((-(_e7) * 6.5));
vec2 half_8 = vec2(0.436, 0.327);
vec3 _e15 = mood(_e6);
vec2 e_7 = (p_18 - vec2(-0.075, 0.005));
vec3 _e22 = parlor(p_18, e_7, half_8, 0.15, -0.415, _e15);
c_20 = _e22;
vec2 _e24 = bulge(e_7, half_8);
float _e25 = tube(_e24, half_8);
if ((_e25 < 0.004)) {
float _e28 = rough();
float _e31 = _group_0_binding_0_fs.time;
vec3 _e38 = lit_tube(e_7, half_8, at_3, _e6, _e28, cut_4, clamp((_e31 * 2.5), 0.0, 1.0), 1.0);
q_6 = _e38;
float _e40 = since();
if ((_e40 < 1.6)) {
vec2 o = (vec2((e_7.x - (half_8.x * 0.52)), ((half_8.y * 0.76) - e_7.y)) / vec2(0.0135));
float _e67 = phrase(uvec4(201646147u, 0u, 0u, 0u), 5, (o + vec2(8.0, 0.0)));
float _e75 = glyph((27u + uint(_e6)), (o - vec2(9.0, 0.0)));
float k_13 = min(_e67, _e75);
vec3 _e77 = q_6;
q_6 = (_e77 + ((vec3(0.25, 1.0, 0.35) * lisse(0.62, 0.38, k_13)) * 0.85));
}
vec3 _e89 = c_20;
vec3 _e90 = q_6;
float _e91 = covered(_e25);
c_20 = mix(_e89, _e90, _e91);
}
vec3 _e93 = c_20;
return (_e93 + (((_e15 * exp((-(max(_e25, 0.0)) * 9.0))) * 0.05) * step(0.0, _e25)));
}
vec3 close_up(vec2 p_19, vec2 at_4) {
vec3 c_21 = vec3(0.0);
float _e5 = _group_0_binding_0_fs.eye.x;
float _e6 = channel(_e5);
float _e7 = ratio();
vec2 half_9 = (vec2((_e7 * 0.5), 0.5) * 0.985);
vec2 _e14 = bulge(p_19, half_9);
float _e15 = tube(_e14, half_9);
float _e16 = since();
float cut_5 = exp((-(_e16) * 6.5));
vec2 q0_1 = ((vec2(_e14.x, -(_e14.y)) * 0.5) + vec2(0.5));
float _e30 = ratio();
float wide = (_e30 / 1.333);
vec2 q_14 = vec2((((q0_1.x - 0.5) * wide) + 0.5), q0_1.y);
float _e41 = rough();
vec3 _e44 = received(q_14, _e6, (_e41 * 1.15), cut_5);
vec3 _e46 = phosphor(_e44, q0_1, at_4, 1.0);
c_21 = _e46;
vec3 _e48 = c_21;
c_21 = (_e48 * (1.0 - (0.55 * lisse(0.62, 1.12, length((_e14 * 0.76))))));
float _e60 = since();
if ((_e60 < 1.6)) {
vec2 o_1 = (vec2((p_19.x - (half_9.x * 0.66)), ((half_9.y * 0.8) - p_19.y)) / vec2(0.017));
float _e87 = phrase(uvec4(201646147u, 0u, 0u, 0u), 5, (o_1 + vec2(8.0, 0.0)));
float _e95 = glyph((27u + uint(_e6)), (o_1 - vec2(9.0, 0.0)));
float k_14 = min(_e87, _e95);
vec3 _e97 = c_21;
c_21 = (_e97 + (vec3(0.25, 1.0, 0.35) * lisse(0.62, 0.38, k_14)));
}
vec3 _e109 = mood(_e6);
vec3 _e120 = c_21;
float _e121 = covered(_e15);
return mix((vec3(0.012) + ((_e109 * 0.05) * exp((-(max(_e15, 0.0)) * 30.0)))), _e120, _e121);
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec2 p = vec2(0.0);
vec3 c = vec3(0.0);
vec2 _e2 = centre(in_.uv);
p = _e2;
float _e6 = p.y;
p.y = -(_e6);
int _e11 = variant();
switch(_e11) {
case 1: {
vec2 _e12 = p;
vec3 _e15 = rack(_e12, in_.pos.xy);
c = _e15;
break;
}
case 2: {
vec2 _e16 = p;
vec3 _e19 = close_up(_e16, in_.pos.xy);
c = _e19;
break;
}
default: {
float _e22 = _group_0_binding_0_fs.beat;
float _e28 = _group_0_binding_0_fs.look.y;
float z_3 = (1.0 - ((0.006 * _e22) * _e28));
vec2 _e32 = p;
vec3 _e36 = salon((_e32 * z_3), in_.pos.xy);
c = _e36;
break;
}
}
vec3 _e37 = c;
vec3 _e40 = film((_e37 * 1.25));
vec4 _e42 = dither(_e40, in_.uv);
_fs2p_location0 = _e42;
return;
}
