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
struct Pic {
vec3 c;
float h;
float wet;
};
struct Path {
float a;
float c;
bool on;
};
const float TAU = 6.2831855;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f = (clamp(x, 0.0, 1.0) * 63.0);
uint i_2 = uint(f);
uint j_1 = min((i_2 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_2 / 4u)][(i_2 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j_1 / 4u)][(j_1 % 4u)];
return mix(_e19, _e28, fract(f));
}
float hash(vec2 p) {
uint h = 0u;
uvec2 q_1 = uvec2(ivec2(floor((p * 16.0))));
h = ((q_1.x * 1597334677u) ^ (q_1.y * 3812015801u));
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
vec2 f_1 = fract(p_1);
vec2 s_10 = ((f_1 * f_1) * (vec2(3.0) - (2.0 * f_1)));
float _e10 = hash(i_3);
float _e15 = hash((i_3 + vec2(1.0, 0.0)));
float _e22 = hash((i_3 + vec2(0.0, 1.0)));
float _e27 = hash((i_3 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_10.x), mix(_e22, _e27, s_10.x), s_10.y);
}
float fbm(vec2 q) {
vec2 p_2 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i_1 = 0;
p_2 = q;
float _e9 = _group_0_binding_0_fs.shape.z;
int n = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i_1;
i_1 = (_e36 + 1);
}
loop_init = false;
int _e17 = i_1;
if ((_e17 < n)) {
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
int variant() {
float _e3 = _group_0_binding_0_fs.look.x;
return int((_e3 + 0.5));
}
mat2x2 rot(float a_1) {
return mat2x2(vec2(cos(a_1), sin(a_1)), vec2(-(sin(a_1)), cos(a_1)));
}
float ratio() {
float _e3 = _group_0_binding_0_fs.size.x;
float _e7 = _group_0_binding_0_fs.size.y;
return (_e3 / _e7);
}
float vignette(vec2 uv_1, float k) {
return (1.0 - (k * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
float keyhue() {
float k_2 = _group_0_binding_0_fs.track.y;
if ((k_2 < 0.0)) {
float _e9 = _group_0_binding_0_fs.track.x;
return fract(_e9);
}
return fract(((k_2 * 7.0) / 12.0));
}
vec2 centre(vec2 uv_2) {
float _e4 = ratio();
return ((uv_2 - vec2(0.5)) * vec2(_e4, 1.0));
}
float px() {
float _e3 = _group_0_binding_0_fs.size.y;
return (1.0 / _e3);
}
float covered(float d) {
float _e4 = _group_0_binding_0_fs.size.y;
return clamp((0.5 - (d * _e4)), 0.0, 1.0);
}
vec2 hash2_(vec2 p_3) {
uint h_2 = 0u;
uvec2 q_2 = uvec2(ivec2(floor(((p_3 + vec2(0.5)) * 16.0))));
h_2 = ((q_2.x * 1597334677u) ^ (q_2.y * 3812015801u));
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
float t_6 = clamp(((x_1 - a_2) / (b - a_2)), 0.0, 1.0);
return ((t_6 * t_6) * (3.0 - (2.0 * t_6)));
}
vec3 pigment(float h_3) {
if ((h_3 < 0.28)) {
vec4 _e5 = _group_0_binding_0_fs.accent;
return _e5.xyz;
}
if ((h_3 < 0.52)) {
vec4 _e11 = _group_0_binding_0_fs.second;
return _e11.xyz;
}
if ((h_3 < 0.64)) {
vec4 _e17 = _group_0_binding_0_fs.accent;
vec4 _e21 = _group_0_binding_0_fs.second;
return (mix(_e17.xyz, _e21.xyz, 0.5) * 1.05);
}
if ((h_3 < 0.78)) {
return vec3(0.055, 0.055, 0.085);
}
if ((h_3 < 0.9)) {
float _e35 = keyhue();
vec3 _e40 = hue(fract((_e35 + (h_3 * 7.0))));
return (mix(_e40, vec3(0.5), 0.18) * 0.92);
}
return vec3(0.95, 0.93, 0.88);
}
float cloth(vec2 p_4) {
vec2 q_3 = (p_4 * 210.0);
float _e18 = noise((p_4 * 330.0));
return ((0.5 + ((0.28 * sin((q_3.x * 3.1416))) * sin((q_3.y * 3.1416)))) + (0.4 * (_e18 - 0.5)));
}
void lay(inout Pic o_1, vec3 col, float a_3, float h_4, float fresh) {
vec3 _e7 = o_1.c;
o_1.c = mix(_e7, col, a_3);
float _e11 = o_1.h;
o_1.h = mix(_e11, h_4, a_3);
float _e15 = o_1.wet;
o_1.wet = mix(_e15, fresh, a_3);
return;
}
void soak(inout Pic o_2, vec3 col_1, float a_4) {
vec3 _e4 = o_2.c;
o_2.c = (_e4 * mix(vec3(1.0), col_1, a_4));
return;
}
vec4 dice(float s, uint salt) {
uint h_5 = 0u;
h_5 = ((uint(int((s * 4.0))) ^ (salt * 2654435761u)) * 1597334677u);
uint _e12 = h_5;
uint _e13 = h_5;
h_5 = ((_e12 ^ (_e13 >> 16u)) * 2246822519u);
uint _e19 = h_5;
uint _e20 = h_5;
h_5 = ((_e19 ^ (_e20 >> 13u)) * 3266489917u);
uint _e26 = h_5;
uint _e27 = h_5;
uint _e30 = (_e26 ^ (_e27 >> 16u));
return (vec4(_e30 & 0xFFu, _e30 >> 8 & 0xFFu, _e30 >> 16 & 0xFFu, _e30 >> 24) / 255.0);
}
Path gesture(vec2 p_5, float s_1, float long_, float bow, float wide) {
bool local_1 = false;
vec4 _e6 = dice(s_1, 1u);
float _e11 = ratio();
vec2 o_9 = (p_5 - ((_e6.xy - vec2(0.5)) * vec2((_e11 * 0.8), 0.74)));
float far = (long_ + bow);
if ((dot(o_9, o_9) > (far * far))) {
return Path(0.0, 0.0, false);
}
vec2 way = normalize(vec2((0.3 + (0.85 * fract((_e6.x * 7.0)))), ((_e6.z - 0.5) * 2.2)));
vec2 q_4 = vec2(dot(o_9, way), dot(o_9, vec2(-(way.y), way.x)));
if (!((abs(q_4.x) > long_))) {
local_1 = (abs(q_4.y) > ((bow * 1.32) + wide));
} else {
local_1 = true;
}
bool _e61 = local_1;
if (_e61) {
return Path(0.0, 0.0, false);
}
float w = (1.4 + (3.4 * _e6.w));
float k_3 = ((q_4.x * w) + (_e6.x * 6.28));
float y = (bow * (sin(k_3) + (0.35 * sin(((k_3 * 2.1) + 1.0)))));
float d_3 = ((bow * w) * (cos(k_3) + (0.735 * cos(((k_3 * 2.1) + 1.0)))));
return Path((q_4.x / long_), ((q_4.y - y) / sqrt((1.0 + (d_3 * d_3)))), true);
}
void brush(inout Pic o_3, vec2 p_6, float s_2, float t, float keep, float wide_1, float long_1) {
Path _e10 = gesture(p_6, s_2, long_1, 0.1, (wide_1 * 2.2));
if (!(_e10.on)) {
return;
}
float _e15 = slip(0.0, 1.0, t);
float reach = ((_e15 * 2.1) - 1.0);
if ((_e10.a > reach)) {
return;
}
float half_ = (wide_1 * (0.75 + (0.25 * sin(((_e10.a * 3.0) + s_2)))));
float c_2 = (_e10.c / half_);
if ((abs(c_2) > 1.0)) {
return;
}
float _e44 = noise(vec2(((c_2 * 15.0) + s_2), (_e10.a * 3.0)));
float _e52 = noise(vec2(((c_2 * 46.0) + s_2), (_e10.a * 7.0)));
float load = (1.0 - lisse(-0.55, 1.0, _e10.a));
float dry = (mix(-0.15, 0.8, (1.0 - load)) + (0.55 * lisse(0.8, 1.0, abs(c_2))));
float edge = ((min((_e10.a + 1.0), (reach - _e10.a)) * 9.0) - _e44);
float _e96 = px();
float a_6 = ((lisse((dry - 0.1), (dry + 0.1), (((0.62 * _e44) + (0.38 * _e52)) + 0.1)) * lisse(0.0, 0.25, edge)) * lisse(1.0, (1.0 - ((3.0 * _e96) / half_)), abs(c_2)));
if ((a_6 <= 0.0)) {
return;
}
vec2 _e110 = hash2_(vec2(s_2, 4.0));
vec3 _e112 = pigment(_e110.x);
vec3 _e114 = pigment(_e110.y);
float _e122 = noise(vec2(((c_2 * 3.2) + s_2), (_e10.a * 1.5)));
vec3 col_3 = mix(_e112, _e114, (lisse(0.35, 0.75, _e122) * 0.75));
lay(o_3, (col_3 * (0.9 + (0.2 * _e52))), (a_6 * keep), ((0.3 + (0.7 * _e44)) + (0.35 * lisse(0.7, 0.95, abs(c_2)))), lisse(1.0, 0.0, (t - 0.6)));
return;
}
void thread(inout Pic o_4, vec2 p_7, float s_3, float t_1, float keep_1) {
bool local_2 = false;
Path _e8 = gesture(p_7, s_3, 0.95, 0.17, 0.05);
if (!(!(_e8.on))) {
float _e17 = slip(0.0, 0.6, t_1);
local_2 = (_e8.a > ((_e17 * 2.1) - 1.0));
} else {
local_2 = true;
}
bool _e24 = local_2;
if (_e24) {
return;
}
float _e29 = noise(vec2((_e8.a * 22.0), s_3));
float _e41 = noise(vec2((_e8.a * 26.0), (s_3 + 5.0)));
float w_1 = ((0.0022 + ((0.0085 * _e29) * _e29)) + (0.006 * lisse(0.7, 1.0, _e41)));
float d_4 = (abs(_e8.c) - (w_1 * lisse(1.0, 0.85, abs(_e8.a))));
float _e57 = covered(d_4);
if ((_e57 > 0.0)) {
float _e62 = hash(vec2(s_3, 6.0));
vec3 _e63 = pigment(_e62);
lay(o_4, _e63, (_e57 * keep_1), (0.6 + (0.5 * (1.0 - (abs(_e8.c) / w_1)))), lisse(1.4, 0.2, t_1));
return;
} else {
return;
}
}
float loud(float s_4) {
float _e6 = band((fract((s_4 * 0.3719)) * 0.8));
float _e14 = _group_0_binding_0_fs.look.y;
return ((0.55 + (0.75 * _e6)) * _e14);
}
float loopnoise(float a_5, float s_5) {
float x_2 = (a_5 * 9.0);
float i_4 = floor(x_2);
float f_2 = (x_2 - i_4);
float k_4 = ((f_2 * f_2) * (3.0 - (2.0 * f_2)));
float _e15 = hash(vec2((i_4 - 9.0 * trunc(i_4 / 9.0)), s_5));
float _e21 = hash(vec2(((i_4 + 1.0) - 9.0 * trunc((i_4 + 1.0) / 9.0)), s_5));
return mix(_e15, _e21, k_4);
}
void splat(inout Pic o_5, vec2 p_8, float s_6, float t_2, float keep_2, float base) {
bool local_3 = false;
bool local_4 = false;
bool local_5 = false;
float d_1 = 0.0;
float k_1 = 0.0;
float hump = 0.0;
bool local_6 = false;
bool local_7 = false;
vec4 _e7 = dice(s_6, 11u);
vec2 g = _e7.zw;
float _e13 = ratio();
vec2 e = (p_8 - ((_e7.xy - vec2(0.5)) * vec2((_e13 * 0.92), 0.86)));
float l2_ = dot(e, e);
if ((l2_ > ((base * base) * 40.0))) {
return;
}
float l = sqrt(l2_);
float _e26 = loud(s_6);
float r = ((base * _e26) * (0.45 + ((0.9 * g.x) * g.x)));
if ((l > (r * 3.6))) {
if (!((abs(e.x) > r))) {
local_4 = (e.y < 0.0);
} else {
local_4 = true;
}
bool _e51 = local_4;
if (!(_e51)) {
local_5 = (e.y > (r * 6.5));
} else {
local_5 = true;
}
bool _e60 = local_5;
local_3 = _e60;
} else {
local_3 = false;
}
bool _e62 = local_3;
if (_e62) {
return;
}
float grow = (1.0 - exp((-(t_2) * 22.0)));
float a_7 = ((atan(e.y, e.x) / TAU) + 0.5);
float ray = abs((fract((a_7 * 26.0)) - 0.5));
float id = floor((a_7 * 26.0));
vec2 _e85 = hash2_(vec2(id, s_6));
float star = (pow(_e85.x, 3.0) * lisse(0.5, 0.0, ray));
float _e94 = loopnoise(a_7, s_6);
float edge_1 = ((r * grow) * ((0.62 + (0.2 * _e94)) + (0.75 * star)));
d_1 = (l - edge_1);
float far_1 = ((r * grow) * (1.15 + (2.1 * _e85.y)));
vec2 q_5 = vec2(((((fract((a_7 * 26.0)) - 0.5) / 26.0) * TAU) * l), (l - far_1));
float _e122 = d_1;
d_1 = min(_e122, (length((q_5 * vec2(1.0, 0.62))) - (((r * 0.13) * _e85.x) * (1.6 - _e85.y))));
vec3 _e139 = pigment(g.y);
float _e140 = d_1;
float _e141 = covered(_e140);
k_1 = _e141;
float _e145 = d_1;
hump = (0.45 + (0.55 * lisse(0.0, (r * 0.5), -(_e145))));
float c_3 = floor(((e.x / r) * 5.0));
vec2 _e162 = hash2_(vec2(c_3, (s_6 + 3.0)));
float long_2 = ((r * (0.6 + (5.0 * _e162.y))) * (1.0 - exp((-(t_2) * 0.8))));
if ((_e162.x < 0.4)) {
local_6 = (abs((c_3 + 0.5)) < 3.6);
} else {
local_6 = false;
}
bool _e187 = local_6;
if (_e187) {
local_7 = (e.y > 0.0);
} else {
local_7 = false;
}
bool _e194 = local_7;
if (_e194) {
float w_2 = ((r * 0.035) * (0.6 + _e162.y));
float x_3 = (e.x - (((c_3 + 0.5) * r) / 5.0));
float drop = min((length(vec2(x_3, max(((e.y - (r * 0.3)) - long_2), 0.0))) - w_2), (length(vec2(x_3, ((e.y - (r * 0.3)) - long_2))) - (w_2 * 1.7)));
float _e229 = k_1;
float _e230 = covered(drop);
k_1 = max(_e229, _e230);
float _e232 = hump;
hump = max(_e232, (0.7 * step(drop, 0.0)));
}
float _e238 = k_1;
if ((_e238 > 0.0)) {
float _e241 = k_1;
float _e243 = hump;
lay(o_5, _e139, (_e241 * keep_2), _e243, lisse(2.2, 0.3, t_2));
return;
} else {
return;
}
}
void bloom(inout Pic o_6, vec2 p_9, float s_7, float t_3, float keep_3, vec2 warp_1, float base_1) {
bool local_8 = false;
vec3 raw = vec3(0.0);
vec4 _e8 = dice(s_7, 21u);
vec2 g_1 = _e8.zw;
float _e14 = ratio();
vec2 m = ((_e8.xy - vec2(0.5)) * vec2((_e14 * 0.96), 0.92));
vec2 near = ((p_9 - m) + (warp_1 * (0.55 + (0.5 * g_1.x))));
if ((dot(near, near) > ((base_1 * base_1) * 4.4))) {
return;
}
float _e33 = loud(s_7);
float r_1 = (((base_1 * _e33) * (0.55 + (0.9 * g_1.x))) * ((0.45 + (0.55 * (1.0 - exp((-(t_3) * 1.5))))) + ((0.06 * min(t_3, 6.0)) / 6.0)));
float d_5 = (length(near) - r_1);
if ((d_5 > 0.02)) {
return;
}
float body = lisse(0.004, -0.03, d_5);
float rim = exp((-(abs((d_5 + 0.006))) * 95.0));
float _e77 = noise(((p_9 * 9.0) + vec2(s_7)));
float inner = ((0.45 + (0.4 * _e77)) + (0.18 * lisse(-(r_1), 0.0, d_5)));
if ((g_1.y > 0.72)) {
local_8 = (g_1.y < 0.86);
} else {
local_8 = false;
}
bool _e105 = local_8;
vec3 _e107 = pigment((_e105 ? (0.8 + (0.09 * g_1.x)) : (g_1.y * 0.89)));
raw = _e107;
vec3 _e109 = raw;
vec3 col_4 = mix(_e109, vec3(1.0), 0.14);
soak(o_6, mix(vec3(1.0), col_4, clamp(inner, 0.0, 1.0)), (body * keep_3));
soak(o_6, col_4, ((rim * 0.42) * keep_3));
return;
}
void wash(inout Pic o_7, vec2 p_10, float s_8, float t_4, float keep_4, vec2 warp_2) {
bool local_9 = false;
Path _e12 = gesture((p_10 + (warp_2 * 0.2)), s_8, 0.95, 0.08, 0.2);
if (!(!(_e12.on))) {
float _e21 = slip(0.0, 1.6, t_4);
local_9 = (_e12.a > ((_e21 * 2.2) - 1.0));
} else {
local_9 = true;
}
bool _e28 = local_9;
if (_e28) {
return;
}
float _e31 = hash(vec2(s_8, 7.0));
float w_3 = (0.085 + (0.05 * _e31));
float d_6 = (abs(_e12.c) - w_3);
if ((d_6 > 0.0)) {
return;
}
float _e43 = hash(vec2(s_8, 8.0));
vec3 _e46 = pigment((_e43 * 0.62));
float _e58 = noise((vec2((_e12.c * 30.0), (_e12.a * 5.0)) + vec2(s_8)));
soak(o_7, mix(vec3(1.0), _e46, (0.3 + (0.3 * _e58))), ((lisse(0.0, -0.014, d_6) * keep_4) * lisse(1.0, 0.7, abs(_e12.a))));
soak(o_7, _e46, ((exp((-(abs((d_6 + 0.004))) * 170.0)) * 0.3) * keep_4));
return;
}
void shape(inout Pic o_8, vec2 p_11, float s_9, float t_5, float keep_5, float base_2) {
float d_2 = 9.0;
float ink = 1.0;
vec3 col_2 = vec3(0.0);
vec4 _e7 = dice(s_9, 31u);
vec2 g_2 = _e7.zw;
float _e13 = ratio();
vec2 o_10 = (p_11 - ((_e7.xy - vec2(0.5)) * vec2((_e13 * 0.9), 0.84)));
if ((dot(o_10, o_10) > ((base_2 * base_2) * 16.0))) {
return;
}
float _e25 = loud(s_9);
float r_2 = ((base_2 * _e25) * (0.35 + ((1.0 * g_2.x) * g_2.x)));
float pop = (1.0 - (exp((-(t_5) * 9.0)) * cos((t_5 * 24.0))));
float _e50 = _group_0_binding_0_fs.time;
mat2x2 _e58 = rot(((g_2.y * 6.28) + ((_e50 * 0.05) * (g_2.x - 0.5))));
vec2 e_1 = ((_e58 * o_10) / vec2(max(pop, 0.02)));
if ((dot(e_1, e_1) > ((r_2 * r_2) * 5.0))) {
return;
}
int what = (int(((s_9 * 5.0) + (_e7.x * 7.0))) % 6);
float l_1 = length(e_1);
switch(what) {
case 0: {
d_2 = (l_1 - r_2);
float _e86 = px();
float _e90 = px();
ink = (1.0 - ((0.85 * lisse(((r_2 * 0.55) + _e86), ((r_2 * 0.55) - _e90), l_1)) * step(0.5, g_2.y)));
break;
}
case 1: {
d_2 = (abs((l_1 - r_2)) - (r_2 * (0.05 + (0.16 * _e7.y))));
break;
}
case 2: {
d_2 = max((l_1 - (r_2 * 1.35)), (max(-(e_1.x), -(e_1.y)) - 0.0));
break;
}
case 3: {
vec2 q_6 = vec2(abs(e_1.x), e_1.y);
d_2 = (max(((q_6.x * 0.866) + (q_6.y * 0.5)), -(q_6.y)) - (r_2 * 0.62));
break;
}
case 4: {
vec2 q_7 = (abs(e_1) - vec2((r_2 * 0.8)));
d_2 = max(q_7.x, q_7.y);
ink = ((((int(floor((((e_1.x / r_2) * 2.5) + 10.0))) + int(floor((((e_1.y / r_2) * 2.5) + 10.0)))) % 2) == 0) ? 1.0 : 0.06);
break;
}
default: {
float y_1 = ((e_1.y / r_2) * 3.5);
d_2 = max((abs(e_1.x) - (r_2 * 1.7)), (((abs((fract(y_1) - 0.5)) - 0.13) * r_2) / 3.5));
float _e189 = d_2;
d_2 = max(_e189, (abs(e_1.y) - (r_2 * 0.86)));
break;
}
}
float _e196 = d_2;
float shade = ((lisse(0.022, -0.004, _e196) * 0.2) * keep_5);
vec3 _e204 = o_8.c;
float _e205 = d_2;
o_8.c = (_e204 * (1.0 - (shade * step(0.0, _e205))));
float _e212 = d_2;
float _e213 = covered(_e212);
if ((_e213 > 0.0)) {
vec3 _e217 = pigment(_e7.y);
col_2 = _e217;
float _e219 = ink;
if ((_e219 < 0.5)) {
vec3 _e226 = pigment(fract((_e7.y + 0.37)));
col_2 = _e226;
}
vec3 _e227 = col_2;
float _e230 = noise((e_1 * 90.0));
lay(o_8, (_e227 * (0.94 + (0.1 * _e230))), ((_e213 * keep_5) * ((what == 2) ? 0.8 : 0.92)), 0.55, lisse(0.5, 0.0, t_5));
return;
} else {
return;
}
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
Pic o = Pic(vec3(0.0), 0.0, 0.0);
vec2 warp = vec2(0.0);
int i = 9;
bool local = false;
int j = 0;
vec3 c = vec3(0.0);
int _e1 = variant();
vec2 _e3 = centre(in_.uv);
float _e4 = cloth(_e3);
float _e8 = _group_0_binding_0_fs.go.z;
float beat = (60.0 / _e8);
float _e14 = _group_0_binding_0_fs.shape.w;
float part = min((_e14 / beat), 1.0);
o = Pic(vec3(0.86, 0.835, 0.78), _e4, 0.0);
if ((_e1 == 1)) {
vec4 _e34 = _group_0_binding_0_fs.back;
o.c = mix(vec3(0.8, 0.76, 0.68), _e34.xyz, 0.12);
}
if ((_e1 == 2)) {
o.c = vec3(0.93, 0.92, 0.885);
}
vec3 _e46 = o.c;
o.c = (_e46 * (0.88 + (0.2 * _e4)));
float _e56 = _group_0_binding_0_fs.time;
float _e62 = fbm(((_e3 * 1.6) + vec2((_e56 * 0.013), 3.0)));
if ((_e1 != 2)) {
vec3 _e67 = o.c;
vec4 _e70 = _group_0_binding_0_fs.second;
vec4 _e74 = _group_0_binding_0_fs.accent;
o.c = mix(_e67, mix(_e70.xyz, _e74.xyz, _e62), (0.16 * lisse(0.35, 0.65, _e62)));
}
if ((_e1 == 2)) {
float _e93 = fbm(((_e3 * 4.0) + vec2(1.0)));
float _e99 = fbm(((_e3 * 4.0) + vec2(31.0)));
warp = ((vec2(_e93, _e99) - vec2(0.47)) * 0.34);
}
float every = ((_e1 == 2) ? 3.4 : ((_e1 == 1) ? 1.5 : 2.7));
float _e117 = _group_0_binding_0_fs.time;
float turn = floor((_e117 / every));
float _e122 = _group_0_binding_0_fs.time;
float inside = ((_e122 / every) - turn);
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e266 = i;
i = (_e266 - 1);
}
loop_init_1 = false;
int _e127 = i;
if ((_e127 >= 0)) {
} else {
break;
}
{
int _e130 = i;
float n_1 = (turn - float(_e130));
float _e135 = _group_0_binding_0_fs.time;
float t_7 = (_e135 - (n_1 * every));
int _e138 = i;
float keep_6 = lisse(10.0, 8.0, (float(_e138) + inside));
float s_11 = ((n_1 - 977.0 * trunc(n_1 / 977.0)) + 3.0);
float _e150 = hash(vec2(s_11, 5.0));
if ((_e1 == 0)) {
brush(o, _e3, s_11, (t_7 / 1.7), keep_6, (0.035 + (0.075 * _e150)), 0.75);
} else {
if ((_e1 == 1)) {
thread(o, _e3, s_11, t_7, keep_6);
} else {
if ((_e1 == 2)) {
vec2 _e164 = warp;
wash(o, _e3, s_11, t_7, keep_6, _e164);
} else {
Path _e171 = gesture(_e3, s_11, 0.95, (0.05 + (0.16 * _e150)), 0.02);
if (_e171.on) {
float _e178 = slip(0.0, 0.9, t_7);
local = (_e171.a < ((_e178 * 2.1) - 1.0));
} else {
local = false;
}
bool _e185 = local;
if (_e185) {
float _e192 = hash(vec2(s_11, 9.0));
float _e196 = covered(((abs(_e171.c) - 0.0022) - (0.006 * _e192)));
vec3 _e200 = pigment(fract((_e150 * 3.0)));
lay(o, _e200, (_e196 * keep_6), 0.6, 0.0);
}
}
}
}
j = 1;
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e263 = j;
j = (_e263 - 1);
}
loop_init_2 = false;
int _e206 = j;
if ((_e206 >= 0)) {
} else {
break;
}
{
int _e209 = i;
int _e212 = j;
float m_1 = float(((_e209 * 2) + _e212));
float _e218 = _group_0_binding_0_fs.subject.w;
float id_1 = (((_e218 - m_1) + 1024.0) - 1024.0 * trunc(((_e218 - m_1) + 1024.0) / 1024.0));
float _e227 = _group_0_binding_0_fs.shape.w;
float age = (_e227 + (m_1 * beat));
float hold = lisse(20.0, 16.0, (m_1 + part));
if ((_e1 == 0)) {
int _e236 = j;
if ((_e236 == 0)) {
splat(o, _e3, (id_1 + 0.5), age, hold, 0.03);
} else {
brush(o, _e3, (id_1 + 300.5), (age / 0.35), hold, 0.034, 0.3);
}
} else {
if ((_e1 == 1)) {
splat(o, _e3, (id_1 + 0.5), age, hold, 0.07);
} else {
if ((_e1 == 2)) {
vec2 _e257 = warp;
bloom(o, _e3, (id_1 + 0.5), age, hold, _e257, 0.115);
} else {
shape(o, _e3, (id_1 + 0.5), age, hold, 0.12);
}
}
}
}
}
}
}
float _e269 = o.h;
float _e270 = dFdx(_e269);
float _e272 = o.h;
float _e273 = dFdy(_e272);
float _e278 = _group_0_binding_0_fs.size.y;
vec2 slope = ((vec2(_e270, _e273) * _e278) / vec2(1080.0));
float _e285 = _group_0_binding_0_fs.time;
vec2 way_1 = normalize(vec2(cos((_e285 * 0.21)), 0.75));
float lit = dot(slope, way_1);
float strength = ((_e1 == 2) ? 0.16 : ((_e1 == 3) ? 0.4 : 0.55));
vec3 _e303 = o.c;
float _e316 = o.wet;
c = ((_e303 * (1.0 + clamp((lit * strength), -0.3, 0.42))) + (((vec3(1.0, 0.97, 0.92) * _e316) * lisse(0.16, 0.7, lit)) * 0.3));
if ((_e1 == 2)) {
vec3 _e328 = c;
c = (_e328 * (0.965 + (0.06 * _e4)));
}
vec3 _e334 = c;
float _e337 = _group_0_binding_0_fs.energy;
float _e344 = _group_0_binding_0_fs.beat;
c = (_e334 * ((0.92 + (0.05 * _e337)) + (0.06 * _e344)));
vec3 _e349 = c;
float _e352 = vignette(in_.uv, 0.42);
vec4 _e355 = dither((_e349 * _e352), in_.uv);
_fs2p_location0 = _e355;
return;
}
