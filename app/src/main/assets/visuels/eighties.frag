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
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f = (clamp(x, 0.0, 1.0) * 63.0);
uint i_3 = uint(f);
uint j = min((i_3 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_3 / 4u)][(i_3 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f));
}
float peak(float x_1) {
uint i_4 = uint((clamp(x_1, 0.0, 1.0) * 63.0));
float _e15 = _group_0_binding_0_fs.peaks[(i_4 / 4u)][(i_4 % 4u)];
return _e15;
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
vec2 f_1 = fract(p_1);
vec2 s_1 = ((f_1 * f_1) * (vec2(3.0) - (2.0 * f_1)));
float _e10 = hash(i_5);
float _e15 = hash((i_5 + vec2(1.0, 0.0)));
float _e22 = hash((i_5 + vec2(0.0, 1.0)));
float _e27 = hash((i_5 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_1.x), mix(_e22, _e27, s_1.x), s_1.y);
}
float fbm(vec2 q) {
vec2 p_2 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i = 0;
p_2 = q;
float _e9 = _group_0_binding_0_fs.shape.z;
int n = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i;
i = (_e36 + 1);
}
loop_init = false;
int _e17 = i;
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
vec3 tint(float t) {
vec4 _e3 = _group_0_binding_0_fs.second;
vec4 _e7 = _group_0_binding_0_fs.accent;
return mix(_e3.xyz, _e7.xyz, clamp(t, 0.0, 1.0));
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
float scan(vec2 uv_3) {
float _e5 = _group_0_binding_0_fs.size.y;
return (0.93 + (0.07 * sin(((uv_3.y * _e5) * 1.4))));
}
vec3 sunset(vec2 uv_4) {
vec3 c_3 = vec3(0.0);
float _e5 = ratio();
vec2 p_5 = vec2(((uv_4.x - 0.5) * _e5), (uv_4.y - 0.6));
if ((p_5.y < 0.0)) {
float h_1 = clamp((-(p_5.y) / 0.6), 0.0, 1.0);
vec4 _e22 = _group_0_binding_0_fs.accent;
vec4 _e26 = _group_0_binding_0_fs.second;
vec4 _e34 = _group_0_binding_0_fs.back;
c_3 = mix((mix(_e22.xyz, _e26.xyz, 0.15) * 0.75), _e34.xyz, pow(h_1, 0.55));
vec2 _e41 = _group_0_binding_0_fs.size;
float _e49 = hash((floor(((uv_4 * _e41) / vec2(2.0))) * 0.37));
float star = (step(0.9965, _e49) * h_1);
vec3 _e53 = c_3;
float _e56 = _group_0_binding_0_fs.time;
c_3 = (_e53 + vec3((star * (0.5 + (0.5 * sin(((_e56 * 3.0) + (uv_4.x * 90.0))))))));
vec2 q_3 = (p_5 - vec2(0.0, -0.2));
float d = length(q_3);
float _e78 = _group_0_binding_0_fs.beat;
float rr = (0.215 + (0.012 * _e78));
float s_2 = ((q_3.y + rr) / (2.0 * rr));
float _e91 = _group_0_binding_0_fs.time;
float cut = (step(0.5, fract(((q_3.y - (_e91 * 0.012)) * 26.0))) + step(s_2, (0.42 + (0.12 * (1.0 - s_2)))));
float sun = (lisse((rr + 0.002), (rr - 0.002), d) * clamp(cut, 0.0, 1.0));
vec3 _e117 = c_3;
vec4 _e124 = _group_0_binding_0_fs.accent;
c_3 = mix(_e117, mix(vec3(1.0, 0.92, 0.45), _e124.xyz, lisse(0.1, 0.95, s_2)), sun);
vec3 _e131 = c_3;
vec4 _e134 = _group_0_binding_0_fs.accent;
float _e142 = _group_0_binding_0_fs.beat;
c_3 = (_e131 + ((_e134.xyz * exp((-(max((d - rr), 0.0)) * (9.0 - (5.0 * _e142))))) * 0.42));
float x_2 = abs(((uv_4.x * 2.0) - 1.0));
float _e161 = band((1.0 - x_2));
float _e174 = noise(vec2((x_2 * 34.0), 3.0));
float ridge = ((0.03 + ((0.24 * _e161) * lisse(0.02, 0.35, x_2))) * (0.65 + (0.7 * _e174)));
float e = (-(p_5.y) - ridge);
vec4 _e185 = _group_0_binding_0_fs.back;
vec3 _e189 = c_3;
c_3 = mix((_e185.xyz * 0.7), _e189, lisse(-0.0015, 0.0015, e));
vec3 _e194 = c_3;
vec4 _e197 = _group_0_binding_0_fs.second;
c_3 = (_e194 + (_e197.xyz * (exp((-(abs(e)) * 260.0)) + (0.25 * exp((-(abs(e)) * 40.0))))));
vec3 _e214 = c_3;
vec4 _e217 = _group_0_binding_0_fs.accent;
c_3 = (_e214 + ((mix(_e217.xyz, vec3(1.0), 0.4) * exp((p_5.y * 70.0))) * 0.5));
} else {
float z = (0.22 / (p_5.y + 0.012));
float _e238 = _group_0_binding_0_fs.time;
float drive = (_e238 * 1.6);
vec2 g = vec2(((p_5.x * z) * 2.6), ((z * 2.2) + drive));
vec2 w = (vec2(0.03, 0.045) * (0.6 + (z * 0.55)));
vec2 f_2 = abs((fract(g) - vec2(0.5)));
float near = exp((-(z) * 0.13));
float l = max(lisse((0.5 - w.x), 0.5, f_2.x), lisse((0.5 - w.y), 0.5, f_2.y));
float _e287 = band(clamp(fract((floor(g.y) * 0.137)), 0.0, 1.0));
vec4 _e290 = _group_0_binding_0_fs.back;
vec4 _e296 = _group_0_binding_0_fs.second;
vec4 _e300 = _group_0_binding_0_fs.accent;
float _e316 = _group_0_binding_0_fs.beat;
c_3 = ((_e290.xyz * 0.55) + (((mix(_e296.xyz, _e300.xyz, clamp((z * 0.12), 0.0, 1.0)) * l) * near) * ((0.55 + (1.1 * _e287)) + (0.5 * _e316))));
vec3 _e322 = c_3;
vec4 _e325 = _group_0_binding_0_fs.accent;
c_3 = (_e322 + ((_e325.xyz * exp((-(p_5.y) * 16.0))) * 0.45));
vec3 _e336 = c_3;
vec4 _e343 = _group_0_binding_0_fs.accent;
float _e367 = _group_0_binding_0_fs.time;
c_3 = (_e336 + ((((mix(vec3(1.0, 0.8, 0.4), _e343.xyz, 0.5) * exp((-(abs(p_5.x)) * 5.0))) * exp((-(p_5.y) * 3.0))) * 0.28) * (0.6 + (0.4 * sin(((p_5.y * 240.0) - (_e367 * 5.0)))))));
}
vec3 _e378 = c_3;
float _e379 = scan(uv_4);
return (_e378 * _e379);
}
float tri(vec2 p_3, float r) {
vec2 q_1 = vec2(0.0);
q_1 = vec2((abs(p_3.x) - r), (p_3.y + (r / 1.7320508)));
float _e12 = q_1.x;
float _e14 = q_1.y;
if (((_e12 + (1.7320508 * _e14)) > 0.0)) {
float _e20 = q_1.x;
float _e22 = q_1.y;
float _e27 = q_1.x;
float _e30 = q_1.y;
q_1 = (vec2((_e20 - (1.7320508 * _e22)), ((-(1.7320508) * _e27) - _e30)) / vec2(2.0));
}
float _e37 = q_1.x;
float _e39 = q_1.x;
q_1.x = (_e37 - clamp(_e39, (-2.0 * r), 0.0));
vec2 _e45 = q_1;
float _e49 = q_1.y;
return (-(length(_e45)) * sign(_e49));
}
vec3 neon(vec2 uv_5) {
vec2 p_4 = vec2(0.0);
vec3 c_4 = vec3(0.0);
int i_1 = 0;
vec2 _e1 = centre(uv_5);
p_4 = _e1;
float _e5 = p_4.y;
p_4.y = (-(_e5) - 0.03);
vec2 _e9 = p_4;
float _e14 = _group_0_binding_0_fs.time;
float _e19 = _group_0_binding_0_fs.time;
float _e25 = fbm(((_e9 * 2.2) + vec2((_e14 * 0.08), (-(_e19) * 0.05))));
vec4 _e28 = _group_0_binding_0_fs.back;
vec4 _e35 = _group_0_binding_0_fs.second;
c_4 = ((_e28.xyz * (0.5 + _e25)) + ((_e35.xyz * _e25) * 0.1));
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e135 = i_1;
i_1 = (_e135 + 1);
}
loop_init_1 = false;
int _e44 = i_1;
if ((_e44 < 7)) {
} else {
break;
}
{
int _e47 = i_1;
float k_1 = float(_e47);
float _e53 = _group_0_binding_0_fs.time;
float _e59 = _group_0_binding_0_fs.beat;
float z_1 = fract((((k_1 / 7.0) - (_e53 * 0.045)) - (0.03 * _e59)));
float r_1 = (0.1 + ((0.95 * z_1) * z_1));
float _e71 = _group_0_binding_0_fs.time;
mat2x2 _e80 = rot((0.45 * sin(((_e71 * 0.11) + (z_1 * 2.0)))));
vec2 _e81 = p_4;
vec2 q_4 = (_e80 * _e81);
float _e85 = band((1.0 - z_1));
float _e86 = tri(q_4, r_1);
float d_1 = abs(_e86);
float fade = (lisse(0.0, 0.15, z_1) * lisse(1.0, 0.6, z_1));
vec3 _e100 = tint(fract(((k_1 * 0.37) + 0.1)));
vec3 _e101 = c_4;
c_4 = (_e101 + (((((mix(_e100, vec3(1.0), 0.75) * exp((-(d_1) * 420.0))) + ((_e100 * exp((-(d_1) * 48.0))) * 0.55)) + ((_e100 * exp((-(d_1) * 9.0))) * 0.1)) * fade) * (0.35 + (1.25 * _e85))));
}
}
vec3 _e137 = c_4;
vec3 _e140 = film((_e137 * 1.15));
float _e141 = scan(uv_5);
return (_e140 * _e141);
}
float sprite(uint kind, uint pose, ivec2 at) {
bool local = false;
bool local_1 = false;
bool local_2 = false;
uint rows[48] = uint[48](260u, 136u, 508u, 886u, 2047u, 1533u, 1285u, 216u, 260u, 1161u, 1533u, 1911u, 2047u, 1022u, 260u, 514u, 112u, 1022u, 2047u, 1651u, 2047u, 216u, 428u, 1539u, 112u, 1022u, 2047u, 1651u, 2047u, 396u, 886u, 396u, 32u, 112u, 248u, 428u, 508u, 80u, 168u, 340u, 32u, 112u, 248u, 428u, 508u, 136u, 260u, 136u);
if (!((at.x < 0))) {
local = (at.x > 10);
} else {
local = true;
}
bool _e13 = local;
if (!(_e13)) {
local_1 = (at.y < 0);
} else {
local_1 = true;
}
bool _e21 = local_1;
if (!(_e21)) {
local_2 = (at.y > 7);
} else {
local_2 = true;
}
bool _e29 = local_2;
if (_e29) {
return 0.0;
}
uint _e90 = rows[(((kind * 16u) + (pose * 8u)) + uint(at.y))];
return float(((_e90 >> uint((10 - at.x))) & 1u));
}
vec3 arcade(vec2 uv_6) {
vec3 c_5 = vec3(0.0);
bool local_3 = false;
bool local_4 = false;
bool local_5 = false;
bool local_6 = false;
bool local_7 = false;
bool local_8 = false;
bool local_9 = false;
float _e1 = ratio();
vec2 px = vec2(floor((_e1 * 150.0)), 150.0);
ivec2 id = ivec2(floor((uv_6 * px)));
float _e13 = _group_0_binding_0_fs.subject.w;
int beats = int(_e13);
vec4 _e17 = _group_0_binding_0_fs.back;
c_5 = (_e17.xyz * 0.35);
float _e27 = _group_0_binding_0_fs.time;
float _e38 = hash((vec2(float(id.x), float(((id.y + int((_e27 * 14.0))) % 150))) * 0.61));
vec3 _e39 = c_5;
c_5 = (_e39 + vec3((step(0.9975, _e38) * 0.6)));
int across = int(px.x);
int columns = ((across - 30) / 17);
int side = ((across - (columns * 17)) / 2);
int step_ = (abs(((beats % 16) - 8)) - 4);
ivec2 q_5 = (id - ivec2((side + (step_ * 2)), 14));
ivec2 cell = ivec2((q_5.x / 17), (q_5.y / 14));
if ((q_5.x >= 0)) {
local_3 = (q_5.y >= 0);
} else {
local_3 = false;
}
bool _e86 = local_3;
if (_e86) {
local_4 = (cell.x < columns);
} else {
local_4 = false;
}
bool _e92 = local_4;
if (_e92) {
local_5 = (cell.y < 5);
} else {
local_5 = false;
}
bool _e99 = local_5;
if (_e99) {
float _e104 = band((float(cell.x) / float(columns)));
uint kind_1 = (uint(((cell.y + 1) / 2)) % 3u);
int hop = int((_e104 * 3.0));
float _e131 = sprite(kind_1, uint((beats % 2)), ivec2(((q_5.x % 17) - 3), (((q_5.y % 14) - 3) + hop)));
vec3 _e132 = c_5;
vec3 _e137 = tint((float(cell.y) / 4.0));
c_5 = mix(_e132, (_e137 * (0.55 + (0.9 * _e104))), _e131);
}
int y = (144 - id.y);
int bar = (id.x / 6);
float cb = (((float(bar) + 0.5) * 6.0) / px.x);
float _e157 = band(cb);
int h_2 = int((_e157 * 46.0));
if (((id.x % 6) < 5)) {
local_6 = (y >= 0);
} else {
local_6 = false;
}
bool _e171 = local_6;
if (_e171) {
local_7 = ((y % 3) < 2);
} else {
local_7 = false;
}
bool _e179 = local_7;
if (_e179) {
if ((y < h_2)) {
vec4 _e183 = _group_0_binding_0_fs.second;
vec4 _e187 = _group_0_binding_0_fs.accent;
c_5 = (mix(_e183.xyz, _e187.xyz, (float(y) / 46.0)) * 1.1);
} else {
float _e195 = peak(cb);
if ((abs((y - int((_e195 * 46.0)))) < 2)) {
c_5 = vec3(0.95);
}
}
}
float _e209 = hash(vec2(float(beats), 3.0));
int shot = int((px.x * (0.15 + (0.7 * _e209))));
float _e219 = _group_0_binding_0_fs.shape.w;
int sy = (100 - int((_e219 * 220.0)));
if ((abs((id.x - shot)) < 1)) {
local_8 = (id.y > sy);
} else {
local_8 = false;
}
bool _e235 = local_8;
if (_e235) {
local_9 = (id.y < (sy + 7));
} else {
local_9 = false;
}
bool _e243 = local_9;
if (_e243) {
c_5 = vec3(1.0);
}
vec2 f_3 = abs((fract((uv_6 * px)) - vec2(0.5)));
vec3 _e252 = c_5;
float _e264 = scan(uv_6);
return ((_e252 * (0.8 + (0.35 * lisse(0.5, 0.2, max(f_3.x, f_3.y))))) * _e264);
}
vec3 lasers(vec2 uv_7) {
vec3 c_6 = vec3(0.0);
int s = 0;
int i_2 = 0;
vec2 _e1 = centre(uv_7);
float _e8 = _group_0_binding_0_fs.time;
float _e13 = _group_0_binding_0_fs.time;
float _e18 = fbm(((_e1 * vec2(2.4, 3.4)) + vec2((_e8 * 0.22), (_e13 * 0.05))));
float fog = (0.35 + (0.9 * _e18));
vec4 _e25 = _group_0_binding_0_fs.back;
c_6 = (_e25.xyz * (0.4 + (0.5 * fog)));
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e153 = s;
s = (_e153 + 1);
}
loop_init_2 = false;
int _e35 = s;
if ((_e35 < 3)) {
} else {
break;
}
{
int _e38 = s;
float side_1 = (float(_e38) - 1.0);
float _e44 = ratio();
vec2 from = vec2((((side_1 * 0.62) * _e44) * 0.8), 0.56);
vec2 q_6 = (_e1 - from);
float r_2 = length(q_6);
float a_2 = atan(q_6.x, -(q_6.y));
float _e61 = _group_0_binding_0_fs.time;
int _e62 = s;
int _e69 = s;
float swing = ((-(side_1) * 0.55) + (0.35 * sin(((_e61 * (0.5 + (0.13 * float(_e62)))) + (float(_e69) * 2.0)))));
i_2 = 0;
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e150 = i_2;
i_2 = (_e150 + 1);
}
loop_init_3 = false;
int _e80 = i_2;
if ((_e80 < 6)) {
} else {
break;
}
{
int _e83 = i_2;
float k_2 = (float(_e83) - 2.5);
float _e90 = _group_0_binding_0_fs.level1_.y;
float open = (0.05 + (0.16 * _e90));
float d_2 = (abs(((a_2 - swing) - (k_2 * open))) * r_2);
int _e100 = i_2;
int _e104 = s;
float _e111 = band((((float(_e100) + 0.5) + (6.0 * float(_e104))) / 18.0));
vec3 _e112 = c_6;
int _e113 = i_2;
int _e117 = s;
vec3 _e123 = tint(fract(((float(_e113) * 0.31) + (float(_e117) * 0.4))));
c_6 = (_e112 + ((((_e123 * ((exp((-(d_2) * 420.0)) * 1.8) + (exp((-(d_2) * 34.0)) * 0.38))) * fog) * (0.18 + (1.5 * _e111))) * lisse(1.7, 0.3, r_2)));
}
}
}
}
float floor_ = lisse(0.36, 0.5, _e1.y);
vec3 _e159 = c_6;
vec3 _e161 = tint(uv_7.x);
float _e167 = _group_0_binding_0_fs.beat;
c_6 = (_e159 + (((_e161 * floor_) * 0.12) * (0.4 + _e167)));
vec3 _e172 = c_6;
vec3 _e175 = film((_e172 * 1.5));
return _e175;
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec3 c = vec3(0.0);
float k_3 = _group_0_binding_0_fs.look.y;
int _e6 = variant();
switch(_e6) {
case 1: {
vec3 _e8 = neon(in_.uv);
c = _e8;
break;
}
case 2: {
vec3 _e10 = arcade(in_.uv);
c = _e10;
break;
}
case 3: {
vec3 _e12 = lasers(in_.uv);
c = _e12;
break;
}
default: {
vec3 _e14 = sunset(in_.uv);
c = _e14;
break;
}
}
vec3 _e15 = c;
float _e22 = vignette(in_.uv, 0.38);
vec4 _e25 = dither(((_e15 * mix(1.0, k_3, 0.6)) * _e22), in_.uv);
_fs2p_location0 = _e25;
return;
}
