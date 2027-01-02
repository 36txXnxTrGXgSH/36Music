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
struct Hit {
float t;
int who;
vec4 at;
};
const float TAU = 6.2831855;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
uvec2 GLYPHS[64] = uvec2[64](uvec2(4294967295u, 4294967295u), uvec2(3847295804u, 4294967174u), uvec2(1968246976u, 3453728615u), uvec2(3650302229u, 4294967229u), uvec2(3041988800u, 4294954459u), uvec2(1995227138u, 4294967295u), uvec2(4285972482u, 4294967295u), uvec2(3650302229u, 4286090173u), uvec2(4287029952u, 4294967295u), uvec2(4294967249u, 4294967295u), uvec2(4288535474u, 4294967295u), uvec2(4293288640u, 4294967295u), uvec2(4294962368u, 4294967295u), uvec2(3794235404u, 4294967295u), uvec2(4281262092u, 4294967295u), uvec2(3185152817u, 4294907227u), uvec2(1968246796u, 4294967143u), uvec2(3185152817u, 4293530971u), uvec2(1968246796u, 4294960999u), uvec2(3685953813u, 4294967197u), uvec2(4294955296u, 4294967295u), uvec2(733862288u, 4294967295u), uvec2(4294913488u, 4294967295u), uvec2(786922688u, 4294967295u), uvec2(4294951648u, 4294967295u), uvec2(4292309616u, 4294967295u), uvec2(4293706272u, 4294967295u), uvec2(3185152817u, 4294907227u), uvec2(4293710099u, 4294967295u), uvec2(3972354323u, 4294967295u), uvec2(3077918995u, 4294942171u), uvec2(4293035617u, 4294967295u), uvec2(3077988354u, 4294954459u), uvec2(3650302229u, 4284971965u), uvec2(4294955552u, 4294967295u), uvec2(358052657u, 2076039575u), uvec2(358333913u, 4287066929u), uvec2(4294967174u, 4294967295u), uvec2(4294967105u, 4294967295u), uvec2(4294967261u, 4294967295u), uvec2(2505118526u, 4294950361u), uvec2(4294958449u, 4294967295u), uvec2(2809483539u, 4294967261u), uvec2(4294967234u, 4294967295u), uvec2(4294945348u, 4294967295u), uvec2(4292449073u, 4294967295u), uvec2(4292588881u, 4294967295u), uvec2(4294943878u, 4294967295u), uvec2(4294967242u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u), uvec2(4294967295u, 4294967295u));
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f = (clamp(x, 0.0, 1.0) * 63.0);
uint i_5 = uint(f);
uint j = min((i_5 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_5 / 4u)][(i_5 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f));
}
float wave(float x_1) {
float f_1 = (clamp(x_1, 0.0, 1.0) * 255.0);
uint i_6 = uint(f_1);
uint j_1 = min((i_6 + 1u), 255u);
float _e19 = _group_0_binding_0_fs.wave[(i_6 / 4u)][(i_6 % 4u)];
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
vec2 i_7 = floor(p_2);
vec2 f_2 = fract(p_2);
vec2 s_4 = ((f_2 * f_2) * (vec2(3.0) - (2.0 * f_2)));
float _e10 = hash(i_7);
float _e15 = hash((i_7 + vec2(1.0, 0.0)));
float _e22 = hash((i_7 + vec2(0.0, 1.0)));
float _e27 = hash((i_7 + vec2(1.0, 1.0)));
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
vec2 hash2_(vec2 p_3) {
uint h_1 = 0u;
uvec2 q_5 = uvec2(ivec2(floor(((p_3 + vec2(0.5)) * 16.0))));
h_1 = ((q_5.x * 1597334677u) ^ (q_5.y * 3812015801u));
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
float glyph(uint code, vec2 p_4) {
float d = 9.0;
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
vec2 a_8 = vec2(float(((s_5 & 15u) % 3u)), float(((s_5 & 15u) / 3u)));
vec2 b_4 = vec2(float(((s_5 >> 4u) % 3u)), float(((s_5 >> 4u) / 3u)));
vec2 e = (b_4 - a_8);
vec2 q_6 = (p_4 - a_8);
float _e54 = d;
d = min(_e54, length((q_6 - (e * clamp((dot(q_6, e) / max(dot(e, e), 0.0001)), 0.0, 1.0)))));
}
}
float _e70 = d;
return _e70;
}
float phrase(uvec4 w, int n, vec2 p_5) {
bool local = false;
bool local_1 = false;
bool local_2 = false;
int i_8 = int(floor(((p_5.x + 0.5) / 3.0)));
if (!((i_8 < 0))) {
local = (i_8 >= n);
} else {
local = true;
}
bool _e17 = local;
if (!(_e17)) {
local_1 = (p_5.y < -1.0);
} else {
local_1 = true;
}
bool _e25 = local_1;
if (!(_e25)) {
local_2 = (p_5.y > 5.0);
} else {
local_2 = true;
}
bool _e33 = local_2;
if (_e33) {
return 9.0;
}
float _e52 = glyph(((w[(i_8 / 5)] >> uint(((i_8 % 5) * 6))) & 63u), (p_5 - vec2((float(i_8) * 3.0), 0.0)));
return _e52;
}
float centred(uvec4 w_1, int n_1, vec2 q, float tall) {
float k_17 = (tall / 4.0);
float _e16 = phrase(w_1, n_1, ((q / vec2(k_17)) + vec2(((float(n_1) * 1.5) - 0.5), 2.0)));
return (_e16 * k_17);
}
float hash3_(vec3 p_6) {
uint h_2 = 0u;
uvec3 q_7 = uvec3(ivec3(p_6));
h_2 = (((q_7.x * 1597334677u) ^ (q_7.y * 3812015801u)) ^ (q_7.z * 2798796415u));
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
float noise3_(vec3 p_7) {
vec3 i_9 = floor(p_7);
vec3 f_3 = (p_7 - i_9);
vec3 s_6 = ((f_3 * f_3) * (vec3(3.0) - (2.0 * f_3)));
vec2 e_1 = vec2(0.0, 1.0);
float _e13 = hash3_(i_9);
float _e16 = hash3_((i_9 + e_1.xyx));
float _e19 = hash3_((i_9 + e_1.xxy));
float _e22 = hash3_((i_9 + e_1.xyy));
float _e26 = hash3_((i_9 + e_1.yxx));
float _e29 = hash3_((i_9 + e_1.yyx));
float _e32 = hash3_((i_9 + e_1.yxy));
float _e35 = hash3_((i_9 + e_1.yyy));
vec4 a_9 = mix(vec4(_e13, _e16, _e19, _e22), vec4(_e26, _e29, _e32, _e35), s_6.x);
vec2 b_5 = mix(a_9.xz, a_9.yw, s_6.y);
return mix(b_5.x, b_5.y, s_6.z);
}
float cloud3_(vec3 q_1, int n_2) {
vec3 p_8 = vec3(0.0);
float v = 0.0;
float a_1 = 0.5;
int i_1 = 0;
p_8 = q_1;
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
vec3 _e13 = p_8;
float _e14 = noise3_(_e13);
v = (_e11 + (_e12 * _e14));
vec3 _e17 = p_8;
p_8 = ((_e17.yzx * 2.03) + vec3(7.1, 3.7, 5.3));
float _e26 = a_1;
a_1 = (_e26 * 0.5);
}
}
float _e32 = v;
return _e32;
}
vec3 rx(vec3 v_1, float a_2) {
float c_15 = cos(a_2);
float s_7 = sin(a_2);
return vec3(v_1.x, ((c_15 * v_1.y) - (s_7 * v_1.z)), ((s_7 * v_1.y) + (c_15 * v_1.z)));
}
vec3 ry(vec3 v_2, float a_3) {
float c_16 = cos(a_3);
float s_8 = sin(a_3);
return vec3(((c_16 * v_2.x) + (s_8 * v_2.z)), v_2.y, ((c_16 * v_2.z) - (s_8 * v_2.x)));
}
vec3 rz(vec3 v_3, float a_4) {
float c_17 = cos(a_4);
float s_9 = sin(a_4);
return vec3(((c_17 * v_3.x) - (s_9 * v_3.y)), ((s_9 * v_3.x) + (c_17 * v_3.y)), v_3.z);
}
float ball(vec3 ro, vec3 rd, vec3 at, float r) {
vec3 e_2 = (ro - at);
float b_6 = dot(e_2, rd);
float k_18 = (((b_6 * b_6) - dot(e_2, e_2)) + (r * r));
if ((k_18 < 0.0)) {
return -1.0;
}
return (-(b_6) - sqrt(k_18));
}
vec3 stars(vec3 d_1) {
vec3 c_3 = vec3(0.0);
int i_2 = 0;
vec2 q_2 = vec2(0.0);
float side = 0.0;
bool local_3 = false;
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
float n_9 = (46.0 + (50.0 * float(_e9)));
vec3 a_10 = abs(d_1);
q_2 = vec2(0.0);
side = 0.0;
if ((a_10.x > a_10.y)) {
local_3 = (a_10.x > a_10.z);
} else {
local_3 = false;
}
bool _e29 = local_3;
if (_e29) {
q_2 = (d_1.yz / vec2(d_1.x));
side = (1.0 * sign(d_1.x));
} else {
if ((a_10.y > a_10.z)) {
q_2 = (d_1.xz / vec2(d_1.y));
side = (3.0 * sign(d_1.y));
} else {
q_2 = (d_1.xy / vec2(d_1.z));
side = (5.0 * sign(d_1.z));
}
}
vec2 _e57 = q_2;
vec2 g_1 = (_e57 * n_9);
vec2 id = floor(g_1);
float _e60 = side;
vec2 _e65 = hash2_((id + vec2((_e60 * 100.0))));
int _e67 = i_2;
if ((_e65.x < (0.9 - (0.1 * float(_e67))))) {
continue;
}
float _e74 = side;
vec2 _e82 = hash2_(((id + vec2((_e74 * 57.0))) + vec2(9.0)));
float l_1 = (length(((fract(g_1) - vec2(0.5)) - ((_e82 - vec2(0.5)) * 0.6))) / n_9);
float _e95 = px();
float size = (_e95 * (0.7 + (1.1 * pow(_e65.y, 4.0))));
vec3 _e104 = c_3;
float _e134 = band(_e82.y);
float _e142 = _group_0_binding_0_fs.time;
c_3 = (_e104 + (((mix(vec3(0.7, 0.82, 1.0), vec3(1.0, 0.84, 0.66), _e82.x) * (lisse((size * 1.5), (size * 0.3), l_1) + ((0.1 * exp(((-(l_1) / size) * 0.7))) * step(0.9, _e65.y)))) * (0.35 + (0.9 * _e134))) * (0.75 + (0.25 * sin(((_e142 * (1.0 + (3.0 * _e82.y))) + (_e65.y * 60.0)))))));
}
}
float w_3 = dot(d_1, vec3(0.3498426, 0.71967626, -0.5997302));
float milky = exp(((-(w_3) * w_3) * 16.0));
if ((milky > 0.02)) {
float _e181 = cloud3_(((d_1 * 4.2) + vec3(3.0)), 4);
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
bool local_4 = false;
bool near = (fine > 4);
float _e11 = noise3_(((n_3 * 2.1) + vec3(4.0)));
float _e17 = noise3_(((n_3 * 2.1) + vec3(9.0)));
float _e23 = noise3_(((n_3 * 2.1) + vec3(14.0)));
vec3 warp = (vec3(_e11, _e17, _e23) - vec3(0.5));
float _e38 = cloud3_((((n_3 * 1.9) + (warp * 0.85)) + vec3(20.0)), (fine + 1));
float land = lisse(0.497, 0.501, _e38);
float lat = abs(n_3.y);
float light = dot(n_3, sun);
float lit = lisse(-0.06, 0.3, light);
float face_1 = max(dot(n_3, eye), 0.0);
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
vec3 half_ = normalize((sun + eye));
float gleam = max(dot(n_3, half_), 0.0);
vec3 _e253 = c_4;
c_4 = (_e253 + ((((((vec3(1.0, 0.86, 0.66) * pow(gleam, 260.0)) * (0.7 + (0.8 * grain))) * 1.2) + ((vec3(0.42, 0.46, 0.48) * pow(gleam, 26.0)) * 0.2)) * (1.0 - land)) * lit));
float night = lisse(0.08, -0.12, light);
if ((night > 0.0)) {
float _e293 = noise3_(((n_3 * 9.0) + vec3(3.0)));
float _e296 = noise3_((n_3 * 46.0));
float hub = lisse(0.55, 0.86, (_e296 + (0.28 * (_e293 - 0.4))));
float far_2 = lisse(0.05, 0.35, face_1);
dots = (hub * 0.9);
if (near) {
float _e316 = noise3_(((n_3 * 64.0) + vec3(5.0)));
float road = (lisse(0.9, 0.995, (1.0 - abs(((2.0 * _e316) - 1.0)))) * lisse(0.38, 0.6, _e293));
float _e333 = noise3_((n_3 * 330.0));
float _e336 = noise3_((n_3 * 760.0));
float core = lisse(0.55, 1.0, hub);
dots = mix((hub * 0.4), ((((hub * (0.1 + (2.0 * lisse((0.6 - (0.16 * core)), (0.92 - (0.1 * core)), ((_e333 * 0.55) + (_e336 * 0.55)))))) + (core * 0.35)) + ((road * (0.08 + (0.9 * lisse(0.55, 0.85, _e336)))) * 0.6)) + ((lisse(0.8, 0.93, _e333) * lisse(0.4, 0.65, _e293)) * 0.7)), far_2);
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
local_4 = (_e452 > 0.36);
} else {
local_4 = false;
}
bool _e462 = local_4;
if (_e462) {
vec3 q_8 = ((_e439 * vec3(26.0, 34.0, 26.0)) + (warp * 9.0));
float _e472 = cloud3_(q_8, 5);
puff = _e472;
float _e476 = noise3_((q_8 + (sun * 0.55)));
shade = ((_e476 * 0.6) + 0.2);
}
float _e483 = puff;
float mass = ((_e452 * 0.62) + (_e483 * 0.42));
float k_19 = lisse(0.525, 0.64, mass);
float dusk = exp(-(pow(((light - 0.02) * 7.0), 2.0)));
vec3 _e498 = c_4;
float _e501 = shade;
c_4 = (_e498 * (1.0 - ((0.5 * lisse(0.5, 0.6, ((_e452 * 0.62) + (_e501 * 0.42)))) * lit)));
vec3 _e514 = c_4;
c_4 = mix(_e514, (mix(vec3(0.88, 0.92, 0.97), vec3(1.0, 0.55, 0.32), (dusk * 0.75)) * ((lit * (0.52 + (0.75 * lisse(0.54, 0.74, mass)))) + 0.008)), (k_19 * 0.95));
if ((night > 0.2)) {
vec3 g_2 = (n_3 * 9.0);
vec3 id_1 = floor(g_2);
vec3 f_4 = (fract(g_2) - vec3(0.5));
float _e552 = _group_0_binding_0_fs.subject.w;
float _e558 = hash3_((id_1 + vec3((floor(_e552) * 3.0))));
vec3 _e559 = c_4;
float _e571 = _group_0_binding_0_fs.shape.w;
float _e589 = _group_0_binding_0_fs.look.y;
c_4 = (_e559 + (((((((vec3(0.62, 0.72, 1.0) * k_19) * step(0.9, _e558)) * exp((-(_e571) * 9.0))) * night) * exp((-(dot(f_4, f_4)) * 11.0))) * 2.4) * _e589));
}
vec3 _e592 = c_4;
return _e592;
}
float ink(float d_2, float w_2) {
return lisse(w_2, -(w_2), d_2);
}
vec2 seg(vec2 p_9, vec2 a_5, vec2 b) {
vec2 e_3 = (b - a_5);
float t_1 = clamp((dot((p_9 - a_5), e_3) / max(dot(e_3, e_3), 1e-6)), 0.0, 1.0);
return vec2(length(((p_9 - a_5) - (e_3 * t_1))), t_1);
}
float tilt(int k_1) {
switch(k_1) {
case 3: {
return 0.41;
}
case 4: {
return 0.44;
}
case 5: {
return 0.07;
}
case 6: {
return 0.42;
}
case 7: {
return 1.45;
}
case 8: {
return 0.49;
}
case 9: {
return 0.9;
}
default: {
return 0.03;
}
}
}
float named(int k_2, vec2 q_3, float tall_1) {
switch(k_2) {
case 0: {
float _e9 = centred(uvec4(152355795u, 12u, 0u, 0u), 6, q_3, tall_1);
return _e9;
}
case 1: {
float _e16 = centred(uvec4(353182029u, 338u, 0u, 0u), 7, q_3, tall_1);
return _e16;
}
case 2: {
float _e23 = centred(uvec4(324329814u, 0u, 0u, 0u), 5, q_3, tall_1);
return _e23;
}
case 3: {
float _e30 = centred(uvec4(88678740u, 0u, 0u, 0u), 5, q_3, tall_1);
return _e30;
}
case 4: {
float _e37 = centred(uvec4(5054541u, 0u, 0u, 0u), 4, q_3, tall_1);
return _e37;
}
case 5: {
float _e44 = centred(uvec4(337970506u, 1157u, 0u, 0u), 7, q_3, tall_1);
return _e44;
}
case 6: {
float _e51 = centred(uvec4(307576915u, 334u, 0u, 0u), 7, q_3, tall_1);
return _e51;
}
case 7: {
float _e58 = centred(uvec4(355996821u, 19u, 0u, 0u), 6, q_3, tall_1);
return _e58;
}
case 8: {
float _e65 = centred(uvec4(357630286u, 334u, 0u, 0u), 7, q_3, tall_1);
return _e65;
}
default: {
float _e72 = centred(uvec4(256987920u, 14u, 0u, 0u), 6, q_3, tall_1);
return _e72;
}
}
}
vec3 pits(vec3 n_4, float s_1) {
vec3 g_3 = (n_4 * s_1);
vec3 id_2 = floor(g_3);
float _e6 = hash3_((id_2 + vec3(s_1)));
if ((_e6 < 0.35)) {
return vec3(0.0);
}
float _e15 = hash3_((id_2 + vec3(11.0)));
float _e19 = hash3_((id_2 + vec3(23.0)));
float _e23 = hash3_((id_2 + vec3(37.0)));
vec3 e_4 = ((fract(g_3) - (vec3(_e15, _e19, _e23) * 0.4)) - vec3(0.3));
float d_3 = (length(e_4) / (0.1 + (0.18 * _e6)));
vec3 v_4 = (e_4 / vec3(max(length(e_4), 0.001)));
return (v_4 * (((-0.75 * d_3) * lisse(1.0, 0.86, d_3)) + ((0.55 * lisse(0.86, 1.02, d_3)) * lisse(1.5, 1.05, d_3))));
}
vec3 rough(vec3 n_5, int k_3) {
bool local_5 = false;
bool local_6 = false;
bool local_7 = false;
if (!((k_3 == 1))) {
local_5 = (k_3 == 10);
} else {
local_5 = true;
}
bool _e10 = local_5;
if (!(_e10)) {
local_6 = (k_3 > 10);
} else {
local_6 = true;
}
bool _e17 = local_6;
if (_e17) {
vec3 _e19 = pits(n_5, 5.0);
vec3 _e24 = pits((n_5 + vec3(0.31)), 11.0);
vec3 _e32 = pits((n_5 + vec3(0.17)), 23.0);
return normalize((n_5 + (((_e19 + (_e24 * 0.8)) + (_e32 * 0.6)) * 0.8)));
}
if (!((k_3 == 4))) {
local_7 = (k_3 == 9);
} else {
local_7 = true;
}
bool _e48 = local_7;
if (_e48) {
vec3 _e50 = pits(n_5, 9.0);
vec3 _e55 = pits((n_5 + vec3(0.3)), 19.0);
float _e62 = noise3_((n_5 * 14.0));
float _e68 = noise3_(((n_5 * 14.0) + vec3(7.0)));
float _e74 = noise3_(((n_5 * 14.0) + vec3(13.0)));
return normalize(((n_5 + ((_e50 + _e55) * 0.3)) + ((vec3(_e62, _e68, _e74) - vec3(0.5)) * 0.35)));
}
return n_5;
}
vec3 skin(int k_4, vec3 n_6) {
vec3 c_5 = vec3(0.0);
vec3 c_6 = vec3(0.0);
vec3 c_7 = vec3(0.0);
vec3 c_8 = vec3(0.0);
float t_2 = _group_0_binding_0_fs.time;
switch(k_4) {
case 1: {
float _e8 = cloud3_((n_6 * 5.0), 5);
float _e20 = noise3_((n_6 * 40.0));
return (mix(vec3(0.24, 0.21, 0.19), vec3(0.62, 0.56, 0.5), _e8) * (0.8 + (0.5 * _e20)));
}
case 2: {
vec3 _e34 = ry(n_6, ((t_2 * 0.05) + ((n_6.y * n_6.y) * 1.2)));
float _e43 = cloud3_((_e34 * 4.0), 3);
float _e49 = cloud3_(((_e34 * vec3(3.0, 6.0, 3.0)) + vec3((_e43 * 1.6))), 5);
return mix(vec3(0.66, 0.4, 0.17), vec3(1.0, 0.88, 0.62), lisse(0.28, 0.72, _e49));
}
case 4: {
float _e68 = cloud3_(((n_6 * 2.6) + vec3(5.0)), 6);
float _e75 = cloud3_(((n_6 * 9.0) + vec3(2.0)), 5);
c_5 = mix(vec3(0.62, 0.27, 0.12), vec3(0.86, 0.5, 0.27), _e75);
float _e88 = noise3_((n_6 * 60.0));
vec3 _e89 = c_5;
c_5 = (mix(_e89, vec3(0.23, 0.12, 0.09), (lisse(0.51, 0.6, ((_e68 + (0.16 * (_e75 - 0.5))) + (0.05 * (_e88 - 0.5)))) * 0.72)) * (0.86 + (0.28 * _e88)));
vec3 _e115 = c_5;
c_5 = mix(_e115, vec3(0.94, 0.95, 0.97), lisse(0.9, 0.93, (abs(n_6.y) + (0.06 * (_e75 - 0.5)))));
vec3 _e131 = c_5;
vec3 _e138 = ry(n_6, (t_2 * 0.04));
float _e148 = cloud3_(((_e138 * vec3(3.0, 7.0, 3.0)) + vec3(9.0)), 4);
return mix(_e131, vec3(0.92, 0.7, 0.5), (lisse(0.55, 0.75, _e148) * 0.35));
}
case 5: {
vec3 _e169 = ry(n_6, ((0.1 * sin((n_6.y * 21.0))) + ((t_2 * 0.02) * sin((n_6.y * 13.0)))));
float _e176 = cloud3_((_e169 * vec3(5.0, 19.0, 5.0)), 5);
float a_11 = (_e176 - 0.5);
float _e189 = cloud3_(((_e169 * vec3(13.0, 26.0, 13.0)) + vec3((a_11 * 3.0))), 4);
float e_5 = (_e189 - 0.5);
float y = ((n_6.y + (a_11 * 0.06)) + (e_5 * 0.026));
float _e205 = noise(vec2(((y * 8.0) + 20.0), 1.0));
float _e212 = noise(vec2(((y * 31.0) + 9.0), 5.0));
c_6 = mix(vec3(0.93, 0.86, 0.74), vec3(0.62, 0.38, 0.22), lisse(0.38, 0.66, _e205));
vec3 _e226 = c_6;
c_6 = mix(_e226, vec3(0.8, 0.55, 0.36), (lisse(0.55, 0.9, _e212) * 0.45));
vec3 _e237 = c_6;
c_6 = mix(_e237, vec3(0.46, 0.27, 0.18), ((exp(-(pow(((y - 0.17) * 17.0), 2.0))) * 0.8) + (exp(-(pow(((y + 0.2) * 15.0), 2.0))) * 0.7)));
vec3 _e264 = c_6;
c_6 = mix(_e264, vec3(0.55, 0.52, 0.52), (lisse(0.66, 0.95, abs(y)) * 0.6));
vec3 _e276 = c_6;
c_6 = (_e276 * ((0.86 + (0.5 * e_5)) + (0.18 * a_11)));
vec2 s_10 = vec2((atan(n_6.x, n_6.z) * 0.86), ((n_6.y + 0.36) * 1.9));
float l_2 = length(s_10);
if ((l_2 < 0.42)) {
mat2x2 _e308 = rot(((6.0 * exp((-(l_2) * 7.0))) - (t_2 * 0.25)));
vec2 sw = (_e308 * s_10);
float _e312 = noise((sw * 24.0));
float _e317 = noise((sw * 50.0));
float v_5 = ((_e312 * 0.6) + (_e317 * 0.4));
vec3 _e321 = c_6;
c_6 = mix(_e321, vec3(0.92, 0.84, 0.74), (lisse(0.4, 0.26, l_2) * 0.7));
vec3 _e332 = c_6;
c_6 = mix(_e332, mix(vec3(0.62, 0.2, 0.1), vec3(0.88, 0.42, 0.24), v_5), lisse(0.25, 0.19, l_2));
}
vec3 _e346 = c_6;
return _e346;
}
case 6: {
vec3 _e349 = ry(n_6, (t_2 * 0.03));
float _e356 = cloud3_((_e349 * vec3(4.0, 24.0, 4.0)), 4);
float a_12 = (_e356 - 0.5);
float y_1 = (n_6.y + (a_12 * 0.025));
float _e369 = noise(vec2(((y_1 * 9.0) + 4.0), 2.0));
float _e374 = noise(vec2((y_1 * 36.0), 7.0));
vec3 c_18 = mix(vec3(0.96, 0.86, 0.64), vec3(0.76, 0.58, 0.37), lisse(0.3, 0.7, _e369));
return (mix(c_18, vec3(0.62, 0.6, 0.52), (lisse(0.75, 0.98, y_1) * 0.7)) * ((0.9 + (0.18 * _e374)) + (0.3 * a_12)));
}
case 7: {
float y_2 = n_6.y;
float _e424 = noise(vec2((y_2 * 9.0), 3.0));
float _e435 = cloud3_((n_6 * vec3(4.0, 16.0, 4.0)), 3);
return (mix(vec3(0.5, 0.82, 0.86), vec3(0.78, 0.95, 0.95), ((lisse(0.2, 0.95, abs(y_2)) * 0.8) + (0.12 * _e424))) * (0.95 + (0.08 * _e435)));
}
case 8: {
vec3 _e445 = ry(n_6, ((t_2 * 0.05) + n_6.y));
float _e452 = cloud3_((_e445 * vec3(4.0, 15.0, 4.0)), 5);
float _e466 = noise(vec2((n_6.y * 9.0), 2.0));
c_7 = mix(vec3(0.07, 0.18, 0.62), vec3(0.22, 0.46, 0.95), (_e452 + (0.25 * _e466)));
vec2 s_11 = vec2((atan(n_6.x, n_6.z) * 0.9), ((n_6.y + 0.3) * 2.0));
vec3 _e483 = c_7;
c_7 = mix(_e483, vec3(0.03, 0.08, 0.32), (lisse(0.26, 0.15, length(s_11)) * 0.85));
vec3 _e495 = c_7;
float _e509 = cloud3_(((_e445 * vec3(3.0, 30.0, 3.0)) + vec3(4.0)), 5);
float _e538 = noise((s_11 * 30.0));
return mix(_e495, vec3(0.93, 0.97, 1.0), ((lisse(0.62, 0.78, _e509) * 0.8) + (((0.7 * lisse(0.05, 0.0, abs((length(((s_11 * vec2(1.0, 1.1)) - vec2(0.0, 0.05))) - 0.25)))) * step(0.02, s_11.y)) * _e538)));
}
case 9: {
float _e548 = cloud3_(((n_6 * 5.0) + vec3(3.0)), 5);
c_8 = mix(vec3(0.42, 0.3, 0.22), vec3(0.84, 0.74, 0.62), _e548);
vec2 q_9 = (vec2(atan(n_6.x, n_6.z), (n_6.y + 0.02)) * 1.5);
float h_8 = (length(vec2(q_9.x, ((q_9.y - (0.55 * abs(q_9.x))) + 0.1))) - 0.52);
vec3 _e581 = c_8;
float _e597 = ink((h_8 + (0.12 * (_e548 - 0.5))), 0.05);
c_8 = mix(_e581, (vec3(0.95, 0.9, 0.82) * (0.9 + (0.15 * _e548))), _e597);
vec3 _e599 = c_8;
return mix(_e599, vec3(0.3, 0.15, 0.1), (lisse(0.62, 0.5, (n_6.y + 1.0)) * 0.8));
}
case 11: {
float _e624 = cloud3_((n_6 * 5.0), 4);
return mix(vec3(0.95, 0.82, 0.32), vec3(0.55, 0.28, 0.12), lisse(0.45, 0.7, _e624));
}
case 12: {
float _e641 = noise3_((n_6 * 9.0));
float _e644 = noise3_(((n_6 * 6.0) + vec3(_e641)));
return mix(vec3(0.9, 0.88, 0.82), vec3(0.62, 0.42, 0.3), lisse(0.8, 0.97, (1.0 - abs(((2.0 * _e644) - 1.0)))));
}
default: {
float _e662 = cloud3_(((n_6 * 2.4) + vec3(12.0)), 5);
float _e677 = noise3_((n_6 * 30.0));
return (mix(vec3(0.68, 0.67, 0.64), vec3(0.3, 0.3, 0.31), lisse(0.48, 0.6, _e662)) * (0.86 + (0.3 * _e677)));
}
}
}
vec3 fire(vec3 n_7, float face) {
vec3 c_9 = vec3(0.0);
float t_3 = _group_0_binding_0_fs.time;
vec3 _e7 = ry(n_7, (t_3 * 0.02));
float _e17 = cloud3_(((_e7 * 4.0) + vec3(0.0, (t_3 * 0.05), 0.0)), 4);
float _e29 = cloud3_((((_e7 * 17.0) + vec3((_e17 * 4.0))) + vec3((t_3 * 0.1))), 4);
float _e40 = noise3_((((_e7 * 8.0) + vec3((_e17 * 3.0))) - vec3((t_3 * 0.06))));
float vein = (1.0 - abs(((2.0 * _e40) - 1.0)));
float _e60 = _group_0_binding_0_fs.bass;
float v_6 = ((((0.45 * _e17) + (0.55 * _e29)) + (0.22 * pow(vein, 6.0))) + (0.1 * _e60));
c_9 = mix(vec3(0.9, 0.2, 0.02), vec3(1.0, 0.62, 0.14), lisse(0.32, 0.56, v_6));
vec3 _e77 = c_9;
c_9 = mix(_e77, vec3(1.0, 0.93, 0.66), lisse(0.55, 0.8, v_6));
vec3 _e86 = c_9;
c_9 = (_e86 * mix(0.35, 1.0, lisse(0.33, 0.4, (_e17 + (0.1 * (_e29 - 0.5))))));
vec3 _e99 = c_9;
float _e109 = _group_0_binding_0_fs.bass;
float _e115 = _group_0_binding_0_fs.look.y;
return (((_e99 * (0.62 + (0.9 * pow(face, 0.55)))) * (1.5 + ((0.5 * _e109) * _e115))) + ((vec3(1.0, 0.34, 0.06) * pow((1.0 - face), 3.0)) * 1.2));
}
vec3 corona(float x_2, float a_6) {
float k_20 = max((x_2 - 1.0), 0.0);
float t_4 = _group_0_binding_0_fs.time;
float _e14 = loopband(((a_6 / TAU) + (0.02 * t_4)));
float _e25 = noise(vec2(((a_6 * 5.0) + 9.0), ((t_4 * 0.3) - (k_20 * 1.2))));
float _e36 = noise(vec2((a_6 * 13.0), ((t_4 * 0.5) - (k_20 * 2.0))));
float ray = ((_e25 * 0.6) + (_e36 * 0.4));
float _e45 = _group_0_binding_0_fs.look.y;
float _e51 = _group_0_binding_0_fs.beat;
float long_ = ((0.3 + ((0.55 * _e14) * _e45)) + (0.25 * _e51));
float _e62 = _group_0_binding_0_fs.bass;
return ((vec3(1.0, 0.52, 0.18) * ((exp((-(k_20) / (0.09 + (0.05 * _e62)))) * 0.9) + (((exp(((-(k_20) / long_) * 1.6)) * ray) * ray) * 0.95))) + (vec3(0.2, 0.14400001, 0.084) / vec3((1.0 + ((k_20 * k_20) * 3.5)))));
}
vec2 hoops(float x_3, int k_5) {
bool local_8 = false;
float a_7 = 0.0;
if ((k_5 == 7)) {
float d_4 = min(min(abs((x_3 - 1.72)), abs((x_3 - 1.86))), (abs((x_3 - 2.02)) * 0.6));
return vec2((lisse(0.014, 0.004, d_4) * 0.55), 0.7);
}
if (!((x_3 < 1.22))) {
local_8 = (x_3 > 2.32);
} else {
local_8 = true;
}
bool _e32 = local_8;
if (_e32) {
return vec2(0.0);
}
float _e39 = noise(vec2((x_3 * 46.0), 3.0));
float _e48 = noise(vec2((x_3 * 150.0), 8.0));
float grain_1 = ((0.55 + (0.45 * _e39)) - (0.2 * _e48));
a_7 = (0.3 * lisse(1.22, 1.3, x_3));
float _e58 = a_7;
a_7 = mix(_e58, 0.95, lisse(1.5, 1.55, x_3));
float _e64 = a_7;
a_7 = (_e64 * (1.0 - ((0.94 * lisse(1.935, 1.955, x_3)) * lisse(2.035, 2.015, x_3))));
float _e77 = a_7;
float _e78 = a_7;
a_7 = mix(_e77, (_e78 * 0.72), lisse(2.02, 2.04, x_3));
float _e85 = a_7;
a_7 = (_e85 * (lisse(2.3, 2.26, x_3) * (1.0 - (0.8 * lisse(0.012, 0.004, abs((x_3 - 2.21)))))));
float _e101 = a_7;
float _e115 = band(((x_3 - 1.22) / 1.1));
float _e121 = _group_0_binding_0_fs.look.y;
return vec2((_e101 * (0.55 + (0.55 * grain_1))), ((0.55 + (0.55 * grain_1)) + ((0.55 * _e115) * _e121)));
}
vec3 pole(int k_6) {
vec3 _e10 = rx(vec3(0.0, 1.0, 0.0), ((k_6 == 7) ? 0.25 : 0.3));
float _e11 = tilt(k_6);
vec3 _e12 = rz(_e10, _e11);
return _e12;
}
vec4 ringed(vec3 ro_1, vec3 rd_1, vec4 b_1, int k_7, vec3 sun_1) {
vec3 _e5 = pole(k_7);
float s_12 = dot(rd_1, _e5);
float t_5 = (dot((b_1.xyz - ro_1), _e5) / ((abs(s_12) < 0.0001) ? 0.0001 : s_12));
if ((t_5 < 0.0)) {
return vec4(0.0, 0.0, 0.0, -1.0);
}
vec3 q_10 = ((ro_1 + (rd_1 * t_5)) - b_1.xyz);
vec2 _e30 = hoops((length(q_10) / b_1.w), k_7);
if ((_e30.x < 0.004)) {
return vec4(0.0, 0.0, 0.0, -1.0);
}
float e_6 = dot(q_10, sun_1);
float miss = (length((q_10 - (sun_1 * e_6))) / b_1.w);
float dark = ((e_6 < 0.0) ? lisse(0.96, 1.04, miss) : 1.0);
return vec4(((_e30.y * (0.05 + (0.95 * dark))) * (0.55 + (0.5 * abs(dot(sun_1, _e5))))), _e30.x, (length(q_10) / b_1.w), t_5);
}
Hit nearer(Hit h_3, vec3 ro_2, vec3 rd_2, int k_8, vec4 b_2) {
bool local_9 = false;
if ((b_2.w <= 0.0)) {
return h_3;
}
float _e10 = ball(ro_2, rd_2, b_2.xyz, b_2.w);
if ((_e10 > 0.0)) {
local_9 = (_e10 < h_3.t);
} else {
local_9 = false;
}
bool _e18 = local_9;
if (_e18) {
return Hit(_e10, k_8, b_2);
}
return h_3;
}
vec3 circled(vec3 c_10, vec3 ro_3, vec3 rd_3, float best, vec4 b_3, int k_9, vec4 s_2, bool far, vec3 sun_2) {
bool local_10 = false;
vec3 e_7 = (ro_3 - b_3.xyz);
if ((length((e_7 - (rd_3 * dot(e_7, rd_3)))) > (b_3.w * 2.4))) {
return c_10;
}
vec4 _e24 = ringed(ro_3, rd_3, b_3, k_9, (far ? sun_2 : normalize((s_2.xyz - b_3.xyz))));
if (!((_e24.w < 0.0))) {
local_10 = (_e24.w > best);
} else {
local_10 = true;
}
bool _e34 = local_10;
if (_e34) {
return c_10;
}
return mix(c_10, (((k_9 == 7) ? vec3(0.7, 0.8, 0.85) : mix(vec3(0.66, 0.54, 0.4), vec3(1.0, 0.9, 0.72), lisse(1.4, 2.0, _e24.z))) * _e24.x), _e24.y);
}
vec3 cosmos(vec3 ro_4, vec3 rd_4, vec3 back, Hit h_4, vec4 s_3, vec4 r6_, vec4 r7_, bool far_1, vec3 sun_3, int fine_1) {
vec3 c_11 = vec3(0.0);
bool local_11 = false;
bool local_12 = false;
bool local_13 = false;
float l = 0.0;
bool local_14 = false;
bool local_15 = false;
bool local_16 = false;
vec3 air = vec3(0.0);
c_11 = back;
int who = h_4.who;
float best_1 = h_4.t;
if ((s_3.w > 0.0)) {
local_11 = (who != 0);
} else {
local_11 = false;
}
bool _e21 = local_11;
if (_e21) {
vec3 e_8 = (ro_4 - s_3.xyz);
float b_7 = dot(e_8, rd_4);
if ((b_7 < 0.0)) {
local_12 = (best_1 > (-(b_7) - s_3.w));
} else {
local_12 = false;
}
bool _e34 = local_12;
if (_e34) {
vec3 v_7 = (e_8 - (rd_4 * b_7));
float l_3 = (length(v_7) / s_3.w);
if ((l_3 < 9.0)) {
vec3 _e42 = c_11;
vec3 _e52 = corona(l_3, atan(v_7.y, dot(v_7, normalize(cross(rd_4, vec3(0.0, 1.0, 0.0))))));
c_11 = (_e42 + (_e52 * lisse(9.0, 5.0, l_3)));
}
}
}
if ((who >= 0)) {
vec4 b_8 = h_4.at;
vec3 n_10 = (((ro_4 + (rd_4 * best_1)) - b_8.xyz) / vec3(b_8.w));
float face_2 = max(dot(n_10, -(rd_4)), 0.0);
if ((who == 0)) {
vec3 _e74 = fire(n_10, face_2);
c_11 = _e74;
} else {
vec3 sun_4 = (far_1 ? sun_3 : normalize((s_3.xyz - b_8.xyz)));
float _e82 = _group_0_binding_0_fs.time;
if (!((who == 5))) {
local_13 = (who == 6);
} else {
local_13 = true;
}
bool _e91 = local_13;
float roll = ((_e82 * (_e91 ? 0.12 : 0.05)) + float(who));
float _e98 = tilt(who);
vec3 _e100 = rz(n_10, -(_e98));
vec3 _e101 = ry(_e100, roll);
l = dot(n_10, sun_4);
if ((who == 3)) {
vec3 _e107 = rz(sun_4, -0.41);
vec3 _e108 = ry(_e107, roll);
vec3 _e111 = rz(-(rd_4), -0.41);
vec3 _e112 = ry(_e111, roll);
vec3 _e113 = globe(_e101, _e108, _e112, fine_1);
c_11 = _e113;
} else {
vec3 _e114 = rough(_e101, who);
float _e115 = tilt(who);
vec3 _e117 = rz(sun_4, -(_e115));
vec3 _e118 = ry(_e117, roll);
float d_5 = dot(_e114, _e118);
if (!((who == 2))) {
if ((who > 4)) {
local_15 = (who < 9);
} else {
local_15 = false;
}
bool _e132 = local_15;
local_14 = _e132;
} else {
local_14 = true;
}
bool _e134 = local_14;
float soft = (_e134 ? 0.22 : 0.0);
float _e146 = l;
float lit_1 = (lisse((-(soft) - 0.02), 1.0, d_5) * lisse((-(soft) - 0.06), 0.12, _e146));
vec3 _e150 = skin(who, _e101);
c_11 = (_e150 * ((lit_1 * 1.45) + 0.022));
if (!((who == 6))) {
local_16 = (who == 7);
} else {
local_16 = true;
}
bool _e164 = local_16;
if (_e164) {
vec3 _e165 = pole(who);
vec3 q_11 = (n_10 - (_e165 * dot(n_10, _e165)));
float h_9 = dot(n_10, _e165);
float z = (-(h_9) / dot(sun_4, _e165));
if ((z > 0.0)) {
vec3 _e175 = c_11;
vec2 _e179 = hoops(length((n_10 + (sun_4 * z))), who);
c_11 = (_e175 * (1.0 - (0.8 * _e179.x)));
}
}
}
switch(who) {
case 2: {
air = vec3(1.0, 0.8, 0.45);
break;
}
case 3: {
air = vec3(0.35, 0.77, 1.4);
break;
}
case 4: {
air = vec3(0.475, 0.275, 0.175);
break;
}
case 5: {
air = vec3(0.475, 0.375, 0.275);
break;
}
case 6: {
air = vec3(0.5, 0.43, 0.3);
break;
}
case 7: {
air = vec3(0.55, 0.95, 1.0);
break;
}
case 8: {
air = vec3(0.36, 0.66, 1.2);
break;
}
default: {
break;
}
}
float _e220 = band((float(who) / 10.5));
vec3 _e221 = c_11;
vec3 _e222 = air;
float _e228 = l;
c_11 = (_e221 + (((_e222 * pow((1.0 - face_2), 3.0)) * lisse(-0.25, 0.5, _e228)) * (0.45 + (0.9 * _e220))));
vec3 _e239 = c_11;
c_11 = (_e239 * ((lisse(0.0, 0.1, face_2) * 0.35) + 0.65));
}
}
if ((r6_.w > 0.0)) {
vec3 _e251 = c_11;
vec3 _e253 = circled(_e251, ro_4, rd_4, best_1, r6_, 6, s_3, far_1, sun_3);
c_11 = _e253;
}
if ((r7_.w > 0.0)) {
vec3 _e257 = c_11;
vec3 _e259 = circled(_e257, ro_4, rd_4, best_1, r7_, 7, s_3, far_1, sun_3);
c_11 = _e259;
}
vec3 _e260 = c_11;
return _e260;
}
float size_of(int k_10) {
switch(k_10) {
case 0: {
return 0.62;
}
case 1: {
return 0.085;
}
case 2: {
return 0.14;
}
case 3: {
return 0.15;
}
case 4: {
return 0.11;
}
case 5: {
return 0.44;
}
case 6: {
return 0.35;
}
case 7: {
return 0.24;
}
case 8: {
return 0.23;
}
case 9: {
return 0.075;
}
default: {
return 0.042;
}
}
}
float path_of(int k_11) {
switch(k_11) {
case 1: {
return 1.12;
}
case 2: {
return 1.55;
}
case 3: {
return 2.05;
}
case 4: {
return 2.55;
}
case 5: {
return 3.95;
}
case 6: {
return 5.15;
}
case 7: {
return 6.3;
}
case 8: {
return 7.25;
}
default: {
return 8.05;
}
}
}
float turn_of(int k_12) {
float _e1 = path_of(k_12);
float _e9 = _group_0_binding_0_fs.time;
return (((float(k_12) * 2.4) + 0.7) + ((_e9 * 0.2) / pow(_e1, 1.1)));
}
vec4 planet(int k_13) {
float _e4 = band((float(k_13) / 10.5));
float _e5 = turn_of(k_13);
float _e6 = path_of(k_13);
float _e18 = size_of(k_13);
float _e24 = _group_0_binding_0_fs.look.y;
return vec4((cos(_e5) * _e6), ((k_13 == 9) ? (sin(_e5) * 1.3) : 0.0), (sin(_e5) * _e6), (_e18 * (1.0 + ((0.1 * _e4) * _e24))));
}
vec3 overview(vec2 p_10) {
vec3 c_12 = vec3(0.0);
Hit h_5 = Hit(0.0, 0, vec4(0.0));
vec4 r6_1 = vec4(0.0);
vec4 r7_1 = vec4(0.0);
int k_14 = 1;
vec3 over = vec3(0.0);
int k_15 = 1;
bool local_17 = false;
int i_3 = 0;
bool local_18 = false;
bool local_19 = false;
bool local_20 = false;
float t_6 = _group_0_binding_0_fs.time;
float turn = ((t_6 * 0.025) + 0.4);
float high_1 = (0.42 + (0.16 * sin((t_6 * 0.043))));
float _e24 = _group_0_binding_0_fs.beat;
float _e30 = _group_0_binding_0_fs.look.y;
float far_3 = ((9.6 + (0.9 * sin((t_6 * 0.031)))) - ((0.12 * _e24) * _e30));
vec3 ro_5 = (far_3 * vec3((cos(turn) * cos(high_1)), sin(high_1), (sin(turn) * cos(high_1))));
vec3 w_4 = normalize((vec3(0.0, -0.1, 0.0) - ro_5));
vec3 x_5 = normalize(cross(w_4, vec3(0.0, 1.0, 0.0)));
vec3 y_3 = cross(x_5, w_4);
mat2x2 _e60 = rot((0.05 * sin((t_6 * 0.06))));
vec2 q_12 = (_e60 * p_10);
vec3 rd_5 = normalize((((w_4 * 1.28) + (x_5 * q_12.x)) + (y_3 * q_12.y)));
vec3 _e71 = stars(rd_5);
c_12 = (_e71 * 0.9);
float _e76 = size_of(0);
float _e79 = _group_0_binding_0_fs.beat;
float _e85 = _group_0_binding_0_fs.look.y;
vec4 s_13 = vec4(0.0, 0.0, 0.0, (_e76 * (1.0 + ((0.035 * _e79) * _e85))));
Hit _e100 = nearer(Hit(1000000.0, -1, vec4(0.0)), ro_5, rd_5, 0, s_13);
h_5 = _e100;
r6_1 = s_13;
r7_1 = s_13;
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e141 = k_14;
k_14 = (_e141 + 1);
}
loop_init_3 = false;
int _e106 = k_14;
if ((_e106 < 10)) {
} else {
break;
}
{
int _e109 = k_14;
vec4 _e110 = planet(_e109);
Hit _e111 = h_5;
int _e112 = k_14;
Hit _e113 = nearer(_e111, ro_5, rd_5, _e112, _e110);
h_5 = _e113;
int _e114 = k_14;
if ((_e114 == 3)) {
float m = (t_6 * 0.9);
Hit _e119 = h_5;
Hit _e133 = nearer(_e119, ro_5, rd_5, 10, vec4((_e110.xyz + (vec3(cos(m), (0.25 * sin(m)), sin(m)) * 0.27)), 0.04));
h_5 = _e133;
}
int _e134 = k_14;
if ((_e134 == 6)) {
r6_1 = _e110;
}
int _e137 = k_14;
if ((_e137 == 7)) {
r7_1 = _e110;
}
}
}
float hit = (-(ro_5.y) / rd_5.y);
float near_1 = h_5.t;
if ((hit > 0.0)) {
vec3 g_4 = (ro_5 + (rd_5 * hit));
float r_2 = length(g_4.xz);
float a_13 = atan(g_4.z, g_4.x);
float slope = abs(dot((g_4.xz / vec2(max(r_2, 0.01))), normalize(rd_5.xz)));
float _e170 = px();
float f_5 = (((hit * _e170) / 1.28) * mix(1.0, (1.0 / max(abs(rd_5.y), 0.08)), slope));
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e199 = k_15;
k_15 = (_e199 + 1);
}
loop_init_4 = false;
int _e185 = k_15;
if ((_e185 < 8)) {
} else {
break;
}
{
int _e188 = k_15;
float _e189 = path_of(_e188);
int _e190 = k_15;
float _e193 = path_of((_e190 + 1));
if ((r_2 < ((_e189 + _e193) * 0.5))) {
break;
}
}
}
{
int _e201 = k_15;
float _e205 = band((float(_e201) / 10.5));
int _e208 = k_15;
float _e223 = _group_0_binding_0_fs.look.y;
int _e226 = k_15;
float _e227 = path_of(_e226);
float d_6 = abs(((r_2 + (((0.016 * _e205) * sin(((a_13 * float((9 + (_e208 * 3)))) + (t_6 * 7.0)))) * _e223)) - _e227));
int _e230 = k_15;
float _e231 = turn_of(_e230);
float back_1 = fract(((_e231 - a_13) / TAU));
float tail = exp((-(back_1) * 5.0));
int _e240 = k_15;
vec3 _e246 = tint((float((_e240 - 1)) / 7.0));
vec3 _e247 = over;
over = (_e247 + (_e246 * (((lisse((f_5 * 1.8), (f_5 * 0.3), d_6) * min(1.0, ((0.012 / f_5) + 0.25))) * ((0.14 + (0.55 * _e205)) + (0.75 * tail))) + ((exp((-(d_6) * 26.0)) * 0.16) * ((_e205 * _e205) + (tail * 0.6))))));
}
if ((r_2 > 2.8)) {
local_17 = (r_2 < 3.45);
} else {
local_17 = false;
}
bool _e289 = local_17;
if (_e289) {
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e396 = i_3;
i_3 = (_e396 + 1);
}
loop_init_5 = false;
int _e292 = i_3;
if ((_e292 < 2)) {
} else {
break;
}
{
int _e295 = i_3;
float n_11 = (150.0 + (90.0 * float(_e295)));
float z_1 = (fract(((a_13 / TAU) + (t_6 * 0.0045))) * n_11);
int _e310 = i_3;
float ring = ((r_2 * 13.0) + (float(_e310) * 0.5));
int _e317 = i_3;
vec2 id_3 = vec2(floor(z_1), (floor(ring) + (60.0 * float(_e317))));
vec2 _e323 = hash2_(id_3);
vec2 o = vec2((((((fract(z_1) - 0.5) - ((_e323.x - 0.5) * 0.6)) * TAU) * r_2) / n_11), (((fract(ring) - 0.5) - ((_e323.y - 0.5) * 0.6)) / 13.0));
float size_1 = (0.006 + ((0.012 * _e323.x) * _e323.y));
float l_4 = length(o);
vec3 _e357 = over;
float _e376 = band(_e323.x);
float _e382 = _group_0_binding_0_fs.look.y;
over = (_e357 + (((((vec3(0.78, 0.7, 0.6) * lisse((size_1 + f_5), (size_1 - f_5), l_4)) * step(0.35, _e323.y)) * ((0.25 + (0.5 * _e323.x)) + ((1.1 * _e376) * _e382))) * lisse(2.8, 2.95, r_2)) * lisse(3.45, 3.3, r_2)));
}
}
}
float _e401 = _group_0_binding_0_fs.shape.w;
float wave_1 = (_e401 * 5.0);
vec3 _e404 = over;
vec4 _e407 = _group_0_binding_0_fs.accent;
vec4 _e411 = _group_0_binding_0_fs.second;
float _e427 = _group_0_binding_0_fs.shape.w;
float _e438 = _group_0_binding_0_fs.look.y;
float _e450 = noise(vec2((a_13 * 9.0), ((r_2 * 2.0) - t_6)));
over = (_e404 + ((((((mix(_e407.xyz, _e411.xyz, 0.4) * exp((-(abs(((r_2 - wave_1) - 0.6))) * 5.0))) * exp((-(_e427) * 2.4))) * 0.2) * _e438) * lisse(9.0, 6.0, r_2)) * (0.6 + (0.8 * _e450))));
}
float leg = ((fract((t_6 / 31.0)) * 2.4) - 0.6);
if ((leg > 0.0)) {
local_18 = (leg < 1.0);
} else {
local_18 = false;
}
bool _e471 = local_18;
if (_e471) {
float n_12 = floor((t_6 / 31.0));
float b_9 = (n_12 * 2.4);
float s_14 = ((leg - 0.5) * 2.0);
vec3 _e493 = ry(vec3((1.5 + ((0.8 * s_14) * s_14)), (1.1 - (0.5 * s_14)), (s_14 * 9.0)), b_9);
vec3 e_9 = (_e493 - ro_5);
float z_2 = dot(e_9, w_4);
vec3 tip = (_e493 + (normalize(_e493) * (0.9 + (1.6 * exp((-(abs(s_14)) * 2.0))))));
vec3 e2_ = (tip - ro_5);
float z2_ = dot(e2_, w_4);
if ((z_2 > 0.3)) {
local_19 = (z2_ > 0.3);
} else {
local_19 = false;
}
bool _e517 = local_19;
if (_e517) {
vec2 h_10 = ((vec2(dot(e_9, x_5), dot(e_9, y_3)) / vec2(z_2)) * 1.28);
vec2 h2_ = ((vec2(dot(e2_, x_5), dot(e2_, y_3)) / vec2(z2_)) * 1.28);
vec2 _e532 = seg(q_12, h_10, h2_);
float fade = (lisse(0.0, 0.12, leg) * lisse(1.0, 0.88, leg));
vec3 _e540 = over;
float _e579 = _group_0_binding_0_fs.level1_.z;
over = (_e540 + ((((((vec3(0.55, 0.8, 1.0) * exp(((-(_e532.x) / (0.004 + (0.03 * _e532.y))) * 1.4))) * (1.0 - _e532.y)) * 0.55) + ((vec3(1.0) * exp((-(length((q_12 - h_10))) * 190.0))) * 1.6)) * fade) * (0.7 + (0.6 * _e579))));
}
}
if ((hit > 0.0)) {
local_20 = (hit < near_1);
} else {
local_20 = false;
}
bool _e592 = local_20;
if (_e592) {
vec3 _e593 = c_12;
Hit _e594 = h_5;
vec4 _e595 = r6_1;
vec4 _e596 = r7_1;
vec3 _e601 = cosmos(ro_5, rd_5, _e593, _e594, s_13, _e595, _e596, false, vec3(0.0), 4);
vec3 _e602 = over;
c_12 = (_e601 + _e602);
} else {
vec3 _e604 = c_12;
vec3 _e605 = over;
Hit _e607 = h_5;
vec4 _e608 = r6_1;
vec4 _e609 = r7_1;
vec3 _e614 = cosmos(ro_5, rd_5, (_e604 + _e605), _e607, s_13, _e608, _e609, false, vec3(0.0), 4);
c_12 = _e614;
}
vec3 _e615 = c_12;
return _e615;
}
vec3 stop_at(float n_8) {
bool local_21 = false;
float k_21 = (n_8 - (10.0 * floor((n_8 / 10.0))));
if (!((k_21 == 6.0))) {
local_21 = (k_21 == 0.0);
} else {
local_21 = true;
}
bool _e23 = local_21;
return vec3((((fract((n_8 * 0.5)) < 0.25) ? 1.0 : -1.0) * (_e23 ? 3.3 : 2.25)), (0.34 * sin((n_8 * 1.7))), (30.0 * n_8));
}
vec3 voyage(vec2 p_11) {
Hit h_6 = Hit(0.0, 0, vec4(0.0));
bool local_22 = false;
bool local_23 = false;
int i_4 = 0;
vec3 c_13 = vec3(0.0);
bool local_24 = false;
bool local_25 = false;
bool local_26 = false;
float t_7 = _group_0_binding_0_fs.time;
float s_15 = ((t_7 / 14.0) + 0.92);
float n_13 = floor(s_15);
float f_6 = (s_15 - n_13);
float along = ((n_13 + f_6) - ((0.9 * sin((TAU * f_6))) / TAU));
float _e35 = _group_0_binding_0_fs.beat;
float _e41 = _group_0_binding_0_fs.look.y;
vec3 ro_6 = vec3((0.3 * sin((t_7 * 0.21))), (0.2 * sin((t_7 * 0.17))), (((30.0 * along) - 1.0) - ((0.1 * _e35) * _e41)));
vec3 _e45 = stop_at(n_13);
vec3 _e48 = stop_at((n_13 + 1.0));
int ka = int((n_13 - (10.0 * floor((n_13 / 10.0)))));
int kb = ((ka + 1) % 10);
float look = lisse(0.13, 0.42, f_6);
vec3 w_5 = normalize((mix(normalize((_e45 - ro_6)), normalize((_e48 - ro_6)), look) + vec3((((_e45.x > 0.0) ? -0.24 : 0.24) * (1.0 - look)), 0.0, 0.0)));
vec3 x_6 = normalize(cross(w_5, vec3(0.0, 1.0, 0.0)));
vec3 y_4 = cross(x_6, w_5);
mat2x2 _e94 = rot((0.1 * sin((t_7 * 0.11))));
vec2 q_13 = (_e94 * p_11);
vec3 rd_6 = normalize((((w_5 * 1.05) + (x_6 * q_13.x)) + (y_4 * q_13.y)));
float _e112 = _group_0_binding_0_fs.beat;
vec4 one = vec4(_e45, (((ka == 0) ? 1.5 : 1.0) * (1.0 + (0.012 * _e112))));
float _e126 = _group_0_binding_0_fs.beat;
vec4 two = vec4(_e48, (((kb == 0) ? 1.5 : 1.0) * (1.0 + (0.012 * _e126))));
vec4 none = vec4(0.0);
Hit _e138 = nearer(Hit(1000000.0, -1, none), ro_6, rd_6, ka, one);
Hit _e139 = nearer(_e138, ro_6, rd_6, kb, two);
h_6 = _e139;
float m_1 = (t_7 * 0.1);
if (!((ka == 3))) {
local_22 = (kb == 3);
} else {
local_22 = true;
}
bool _e151 = local_22;
if (_e151) {
vec3 e_10 = ((ka == 3) ? _e45 : _e48);
Hit _e155 = h_6;
Hit _e168 = nearer(_e155, ro_6, rd_6, 10, vec4((e_10 + vec3((cos(m_1) * 2.1), 0.35, (sin(m_1) * 2.1))), 0.2));
h_6 = _e168;
}
if (!((ka == 5))) {
local_23 = (kb == 5);
} else {
local_23 = true;
}
bool _e177 = local_23;
if (_e177) {
vec3 e_11 = ((ka == 5) ? _e45 : _e48);
bool loop_init_6 = true;
while(true) {
if (!loop_init_6) {
int _e226 = i_4;
i_4 = (_e226 + 1);
}
loop_init_6 = false;
int _e183 = i_4;
if ((_e183 < 4)) {
} else {
break;
}
{
int _e186 = i_4;
float r_3 = (1.45 + (0.38 * float(_e186)));
int _e195 = i_4;
float g_5 = ((((t_7 * 0.22) / r_3) + (float(_e195) * 1.9)) + 1.0);
Hit _e202 = h_6;
int _e203 = i_4;
int _e207 = i_4;
int _e215 = i_4;
Hit _e224 = nearer(_e202, ro_6, rd_6, (11 + _e203), vec4((e_11 + (vec3(cos(g_5), (0.04 * float(_e207)), sin(g_5)) * r_3)), (0.05 + (0.012 * float((_e215 % 3))))));
h_6 = _e224;
}
}
}
vec3 sun_5 = normalize(vec3((((-0.75 * sign(_e45.x)) * (1.0 - look)) - ((0.75 * sign(_e48.x)) * look)), 0.38, -0.62));
vec3 _e245 = stars(rd_6);
c_13 = _e245;
vec3 _e247 = c_13;
if ((ka == 0)) {
local_24 = (look < 0.5);
} else {
local_24 = false;
}
bool _e283 = local_24;
c_13 = (_e247 + ((vec3(1.0, 0.92, 0.8) * ((exp((-(acos(clamp(dot(rd_6, sun_5), -1.0, 1.0))) * 34.0)) * 1.8) + (0.1 * exp((-(acos(clamp(dot(rd_6, sun_5), -1.0, 1.0))) * 5.0))))) * (_e283 ? 0.0 : 1.0)));
vec3 _e289 = c_13;
Hit _e290 = h_6;
vec3 _e311 = cosmos(ro_6, rd_6, _e289, _e290, ((ka == 0) ? one : ((kb == 0) ? two : none)), ((ka == 6) ? one : ((kb == 6) ? two : none)), ((ka == 7) ? one : ((kb == 7) ? two : none)), true, sun_5, 6);
c_13 = _e311;
float speed = (1.0 - (0.9 * cos((TAU * f_6))));
vec2 v_8 = ((vec2(dot(vec3(0.0, 0.0, 1.0), x_6), dot(vec3(0.0, 0.0, 1.0), y_4)) / vec2(max(w_5.z, 0.15))) * 1.05);
if ((w_5.z > 0.2)) {
vec2 e_12 = (q_13 - v_8);
float l_5 = length(e_12);
float g_6 = ((atan(e_12.y, e_12.x) / TAU) * 90.0);
vec2 _e352 = hash2_(vec2(floor(g_6), 3.0));
float z_3 = fract((_e352.x - ((t_7 * (0.1 + (0.22 * speed))) * (0.5 + _e352.y))));
float at_1 = (0.05 / max(z_3, 0.03));
float long_1 = (0.02 + (((0.16 * speed) * speed) * at_1));
float d_7 = max((abs((l_5 - at_1)) - long_1), 0.0);
vec3 _e380 = c_13;
vec3 _e382 = tint(_e352.y);
float _e406 = _group_0_binding_0_fs.level1_.z;
float _e413 = _group_0_binding_0_fs.beat;
c_13 = (_e380 + (((((((_e382 * lisse(0.35, 0.0, abs((fract(g_6) - 0.5)))) * exp((-(d_7) * 60.0))) * (1.0 - z_3)) * step(0.45, _e352.y)) * ((0.1 + (0.55 * _e406)) + (0.3 * _e413))) * lisse(0.04, 0.2, l_5)) * lisse(0.35, 1.2, speed)));
}
int who_1 = ((f_6 > 0.5) ? kb : ka);
float show = (lisse(0.86, 0.95, f_6) + lisse(0.22, 0.12, f_6));
float _e437 = ratio();
vec2 tag = (p_11 - vec2(((-(_e437) * 0.5) + 0.3), -0.4));
if ((show > 0.0)) {
local_25 = (abs(tag.x) < 0.3);
} else {
local_25 = false;
}
bool _e455 = local_25;
if (_e455) {
local_26 = (abs(tag.y) < 0.06);
} else {
local_26 = false;
}
bool _e463 = local_26;
if (_e463) {
float _e469 = named(who_1, vec2(tag.x, -(tag.y)), 0.055);
vec3 _e470 = c_13;
float _e477 = px();
float _e478 = ink((_e469 - 0.0036), _e477);
vec3 _e482 = tint(0.3);
c_13 = (mix(_e470, vec3(0.94, 0.97, 1.0), (_e478 * show)) + (((_e482 * exp((-(max(_e469, 0.0)) * 60.0))) * 0.16) * show));
float line = (abs((tag.y + 0.046)) - 0.0008);
float _e508 = band(clamp(((tag.x * 1.7) + 0.5), 0.0, 1.0));
vec3 _e509 = c_13;
vec3 _e511 = tint(0.6);
float _e515 = px();
float _e516 = ink((line - (0.004 * _e508)), _e515);
c_13 = (_e509 + ((((_e511 * _e516) * show) * step(abs(tag.x), 0.2)) * 0.8));
}
vec3 _e527 = c_13;
return _e527;
}
vec3 lineup(vec2 p_12) {
vec3 c_14 = vec3(0.0);
Hit h_7 = Hit(0.0, 0, vec4(0.0));
int name = -1;
vec2 spot = vec2(0.0);
vec4 r6_2 = vec4(0.0);
vec4 r7_2 = vec4(0.0);
vec2 cord = vec2(9.0, 0.0);
int k_16 = 1;
float x_4 = 0.0;
float r_1 = 0.0;
bool local_27 = false;
float t_8 = _group_0_binding_0_fs.time;
float _e4 = ratio();
float k0_ = (_e4 / 1.778);
float _e7 = ratio();
float edge = (-(_e7) * 0.5);
mat2x2 _e13 = rot((t_8 * 0.006));
vec3 _e18 = stars(normalize(vec3((_e13 * p_12), 1.3)));
c_14 = (_e18 * 0.9);
float _e26 = _group_0_binding_0_fs.beat;
float _e32 = _group_0_binding_0_fs.look.y;
vec4 sun_6 = vec4((edge - 0.86), 0.0, 0.0, (1.02 * (1.0 + ((0.01 * _e26) * _e32))));
vec3 ro_7 = vec3(p_12, 5.0);
vec3 rd_7 = vec3(0.0, 0.0, -1.0);
Hit _e51 = nearer(Hit(1000000.0, -1, sun_6), ro_7, rd_7, 0, sun_6);
h_7 = _e51;
r6_2 = sun_6;
r7_2 = sun_6;
vec2 e_13 = (p_12 - sun_6.xy);
float away = length(e_13);
bool loop_init_7 = true;
while(true) {
if (!loop_init_7) {
int _e214 = k_16;
k_16 = (_e214 + 1);
}
loop_init_7 = false;
int _e69 = k_16;
if ((_e69 < 10)) {
} else {
break;
}
{
x_4 = 0.0;
r_1 = 0.0;
int _e76 = k_16;
switch(_e76) {
case 1: {
x_4 = 0.265;
r_1 = 0.02;
break;
}
case 2: {
x_4 = 0.35;
r_1 = 0.034;
break;
}
case 3: {
x_4 = 0.452;
r_1 = 0.036;
break;
}
case 4: {
x_4 = 0.548;
r_1 = 0.026;
break;
}
case 5: {
x_4 = 0.765;
r_1 = 0.15;
break;
}
case 6: {
x_4 = 1.09;
r_1 = 0.11;
break;
}
case 7: {
x_4 = 1.37;
r_1 = 0.068;
break;
}
case 8: {
x_4 = 1.555;
r_1 = 0.064;
break;
}
default: {
x_4 = 1.69;
r_1 = 0.016;
break;
}
}
int _e95 = k_16;
float _e101 = band((float((_e95 - 1)) / 9.5));
int _e104 = k_16;
float _e117 = _group_0_binding_0_fs.look.y;
int _e119 = k_16;
float y_5 = ((0.03 * sin(((t_8 * 0.5) + (float(_e104) * 1.3)))) + (((0.05 * _e101) * _e117) * (((_e119 % 2) == 0) ? -1.0 : 1.0)));
float _e129 = x_4;
vec2 at_2 = vec2((edge + (_e129 * k0_)), y_5);
float _e133 = r_1;
float _e139 = _group_0_binding_0_fs.look.y;
vec4 b_10 = vec4(at_2, 0.0, (_e133 * (1.0 + ((0.1 * _e101) * _e139))));
Hit _e146 = h_7;
int _e147 = k_16;
Hit _e148 = nearer(_e146, ro_7, rd_7, _e147, b_10);
h_7 = _e148;
int _e149 = k_16;
if ((_e149 == 6)) {
r6_2 = b_10;
}
int _e152 = k_16;
if ((_e152 == 7)) {
r7_2 = b_10;
}
int _e155 = k_16;
if ((_e155 == 3)) {
float m_2 = (t_8 * 0.35);
Hit _e160 = h_7;
Hit _e174 = nearer(_e160, ro_7, rd_7, 10, vec4((b_10.xyz + (vec3(cos(m_2), (0.3 * sin(m_2)), sin(m_2)) * 0.062)), 0.01));
h_7 = _e174;
}
int _e175 = k_16;
float base = (-0.235 - (0.05 * float((_e175 % 2))));
if ((abs((p_12.x - at_2.x)) < 0.085)) {
local_27 = (abs((p_12.y - base)) < 0.022);
} else {
local_27 = false;
}
bool _e197 = local_27;
if (_e197) {
int _e198 = k_16;
name = _e198;
spot = vec2(at_2.x, base);
}
float big = (away - (at_2.x - sun_6.x));
float _e207 = cord.x;
if ((abs(big) < abs(_e207))) {
int _e210 = k_16;
cord = vec2(big, float(_e210));
}
}
}
float _e217 = cord.x;
if ((abs(_e217) < 0.1)) {
float _e222 = cord.y;
float _e227 = band(((_e222 - 1.0) / 9.5));
float bow = cos((e_13.y * 3.1));
float _e233 = cord.x;
float _e237 = _group_0_binding_0_fs.look.y;
float _e243 = cord.y;
float _e254 = wave(fract((p_12.y + 0.5)));
float d_8 = abs(((_e233 - ((((_e227 * _e237) * 0.016) * bow) * sin((t_8 * (9.0 + _e243))))) - ((0.004 * _e254) * bow)));
vec3 _e260 = c_14;
float _e262 = cord.y;
vec3 _e267 = tint(((_e262 - 1.0) / 8.0));
float _e270 = px();
float _e271 = ink((d_8 - 0.0006), _e270);
c_14 = (_e260 + (_e267 * ((_e271 * (0.2 + (0.75 * _e227))) + ((exp((-(d_8) * 120.0)) * 0.18) * _e227))));
}
vec3 _e287 = c_14;
Hit _e288 = h_7;
vec4 _e289 = r6_2;
vec4 _e290 = r7_2;
vec3 _e297 = cosmos(ro_7, rd_7, _e287, _e288, sun_6, _e289, _e290, true, vec3(-0.79920113, 0.15984023, 0.5794208), 5);
c_14 = _e297;
int _e298 = name;
if ((_e298 > 0)) {
vec2 _e301 = spot;
vec2 q_14 = (p_12 - _e301);
int _e303 = name;
float _e309 = named(_e303, vec2(q_14.x, -(q_14.y)), 0.02);
int _e310 = name;
float _e316 = band((float((_e310 - 1)) / 9.5));
vec3 _e317 = c_14;
c_14 = (_e317 * (1.0 - (0.65 * lisse(0.012, 0.0, _e309))));
vec3 _e326 = c_14;
int _e331 = name;
vec3 _e337 = tint((float((_e331 - 1)) / 8.0));
float _e345 = px();
float _e346 = ink((_e309 - 0.0015), _e345);
c_14 = mix(_e326, mix(vec3(0.88, 0.92, 0.97), (_e337 * 1.4), (_e316 * 0.5)), _e346);
}
vec3 _e348 = c_14;
return _e348;
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec2 p = vec2(0.0);
vec3 c = vec3(0.0);
vec2 _e2 = centre(in_.uv);
p = _e2;
float _e6 = p.y;
p.y = -(_e6);
int _e9 = variant();
switch(_e9) {
case 1: {
vec2 _e10 = p;
vec3 _e11 = voyage(_e10);
c = _e11;
break;
}
case 2: {
vec2 _e12 = p;
vec3 _e13 = lineup(_e12);
c = _e13;
break;
}
default: {
vec2 _e14 = p;
vec3 _e15 = overview(_e14);
c = _e15;
break;
}
}
vec3 _e16 = c;
vec3 _e19 = film((_e16 * 1.25));
float _e22 = vignette(in_.uv, 0.25);
vec4 _e25 = dither((_e19 * _e22), in_.uv);
_fs2p_location0 = _e25;
return;
}
