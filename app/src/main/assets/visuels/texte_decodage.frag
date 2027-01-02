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
struct Glyph {
vec4 at;
vec4 source;
};
struct Words {
vec4 size;
vec4 place;
vec4 life;
vec4 low;
vec4 mode;
vec4 card;
vec4 rows[3];
uvec4 cols[12];
Glyph glyphs[40];
};
struct Hit {
float d;
int i;
vec2 q;
};
const float TAU = 6.2831855;
const bool PAINTED = false;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
uniform highp sampler2D _group_1_binding_0_fs;
layout(std140) uniform Words_block_1Fragment { Words _group_1_binding_2_fs; };
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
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
vec2 f = fract(p_1);
vec2 s = ((f * f) * (vec2(3.0) - (2.0 * f)));
float _e10 = hash(i_5);
float _e15 = hash((i_5 + vec2(1.0, 0.0)));
float _e22 = hash((i_5 + vec2(0.0, 1.0)));
float _e27 = hash((i_5 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s.x), mix(_e22, _e27, s.x), s.y);
}
vec4 dither(vec3 c_1, vec2 uv) {
vec2 _e4 = _group_0_binding_0_fs.size;
float _e8 = _group_0_binding_0_fs.time;
float _e11 = hash(((uv * _e4) + vec2(_e8)));
return vec4((c_1 + vec3(((_e11 - 0.5) / 255.0))), 1.0);
}
mat2x2 rot(float a) {
return mat2x2(vec2(cos(a), sin(a)), vec2(-(sin(a)), cos(a)));
}
float ratio() {
float _e3 = _group_0_binding_0_fs.size.x;
float _e7 = _group_0_binding_0_fs.size.y;
return (_e3 / _e7);
}
float vignette(vec2 uv_1, float k_1) {
return (1.0 - (k_1 * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
float kick(float k_2) {
float _e4 = _group_1_binding_2_fs.low.y;
float _e11 = _group_1_binding_2_fs.low.z;
float _e20 = _group_1_binding_2_fs.mode.z;
return ((exp((-(_e4) * k_2)) * (0.5 + (0.5 * _e11))) * _e20);
}
int count() {
float _e3 = _group_1_binding_2_fs.size.x;
return int(_e3);
}
vec3 lively(vec3 c_2) {
return (c_2 / vec3(max(max(c_2.x, max(c_2.y, c_2.z)), 0.02)));
}
vec3 one() {
vec4 _e2 = _group_0_binding_0_fs.accent;
vec3 _e4 = lively(_e2.xyz);
return _e4;
}
vec3 two() {
vec4 _e2 = _group_0_binding_0_fs.second;
vec3 _e4 = lively(_e2.xyz);
return _e4;
}
float px() {
float _e3 = _group_0_binding_0_fs.size.y;
float _e7 = _group_1_binding_2_fs.place.z;
return (1.0 / (_e3 * _e7));
}
float letter(int i_1, vec2 q_1) {
Glyph g = _group_1_binding_2_fs.glyphs[i_1];
vec2 c_6 = clamp(q_1, -(g.at.zw), g.at.zw);
vec2 e = (vec2(0.5) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
vec2 t_1 = clamp((g.source.xy + ((((c_6 / g.at.zw) * 0.5) + vec2(0.5)) * g.source.zw)), (g.source.xy + e), ((g.source.xy + g.source.zw) - e));
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2(t_1), 0.0);
return (_e45.x + length((q_1 - c_6)));
}
int column(int row, float x) {
vec4 r_2 = _group_1_binding_2_fs.rows[row];
int c_7 = ((row * 64) + min(max(int(((x - r_2.z) * r_2.w)), 0), 63));
uint _e27 = _group_1_binding_2_fs.cols[(c_7 / 16)][((c_7 / 4) % 4)];
return int(((_e27 >> uint(((c_7 % 4) * 8))) & 255u));
}
vec4 pose(int i_2) {
return vec4(0.0, 0.0, 0.0, 1.0);
}
Hit within(vec2 p_2, float far) {
Hit best = Hit(0.0, 0, vec2(0.0));
int first = 0;
int r = 1;
int l = 0;
int t = 0;
bool local = false;
best = Hit(far, 0, vec2(9.0));
float _e10 = _group_1_binding_2_fs.life.w;
int n = int(_e10);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e39 = r;
r = (_e39 + 1);
}
loop_init = false;
int _e16 = r;
if ((_e16 < n)) {
} else {
break;
}
{
int _e21 = r;
float _e24 = _group_1_binding_2_fs.rows[_e21].x;
int _e30 = first;
float _e33 = _group_1_binding_2_fs.rows[_e30].x;
if ((abs((p_2.y - _e24)) < abs((p_2.y - _e33)))) {
int _e37 = r;
first = _e37;
}
}
}
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e128 = l;
l = (_e128 + 1);
}
loop_init_1 = false;
int _e43 = l;
if ((_e43 < n)) {
} else {
break;
}
{
int _e45 = first;
int _e46 = l;
int row_1 = ((_e45 + _e46) % n);
vec4 r_3 = _group_1_binding_2_fs.rows[row_1];
float _e62 = best.d;
if ((((abs((p_2.y - r_3.x)) - r_3.y) - 0.2) >= _e62)) {
continue;
}
int _e65 = column(row_1, p_2.x);
t = 0;
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e125 = t;
t = (_e125 + 1);
}
loop_init_2 = false;
int _e68 = t;
if ((_e68 < 3)) {
} else {
break;
}
{
int _e71 = t;
int _e75 = t;
int i_6 = ((_e65 + (_e71 & 1)) - (_e75 >> 1u));
if (!((i_6 < 0))) {
int _e84 = count();
local = (i_6 >= _e84);
} else {
local = true;
}
bool _e87 = local;
if (_e87) {
continue;
}
vec4 g_1 = _group_1_binding_2_fs.glyphs[i_6].at;
vec4 _e93 = pose(i_6);
mat2x2 _e96 = rot(-(_e93.z));
vec2 q_3 = ((_e96 * ((p_2 - g_1.xy) - _e93.xy)) / vec2(_e93.w));
float _e115 = best.d;
if (((length(max((abs(q_3) - g_1.zw), vec2(0.0))) * _e93.w) >= _e115)) {
continue;
}
float _e117 = letter(i_6, q_3);
float d_4 = (_e117 * _e93.w);
float _e121 = best.d;
if ((d_4 < _e121)) {
best = Hit(d_4, i_6, q_3);
}
}
}
}
}
Hit _e130 = best;
return _e130;
}
Hit word(vec2 p_3) {
Hit _e2 = within(p_3, 100.0);
return _e2;
}
float swapped(vec2 p_4, int i_3, float k_3) {
float _e6 = _group_1_binding_2_fs.size.y;
int n_1 = max(int(_e6), 1);
int _e10 = count();
int j = (_e10 + (int((k_3 * float(n_1))) % n_1));
vec4 _e20 = _group_1_binding_2_fs.glyphs[i_3].at;
float _e23 = letter(j, (p_4 - _e20.xy));
return _e23;
}
float pool(vec2 uv_2) {
vec2 q_4 = ((uv_2 - vec2(0.5, 0.48)) * vec2(1.0, 1.25));
return exp((-(dot(q_4, q_4)) * 5.0));
}
vec3 tube(vec2 uv_3) {
float _e5 = _group_0_binding_0_fs.size.y;
float lines = (0.72 + (0.28 * sin(((uv_3.y * _e5) * 0.9))));
float _e17 = _group_0_binding_0_fs.time;
float roll = exp((-(abs((fract((uv_3.y - (_e17 * 0.08))) - 0.5))) * 9.0));
vec4 _e31 = _group_0_binding_0_fs.back;
vec3 _e35 = one();
float _e36 = pool(uv_3);
float _e45 = kick(5.0);
float _e48 = pool(uv_3);
return (((_e31.xyz * 0.2) + (_e35 * (((0.012 + (0.03 * _e36)) + (0.012 * roll)) + ((0.05 * _e45) * _e48)))) * lines);
}
vec3 decor(vec2 uv_4) {
float d = 9.0;
bool local_1 = false;
float _e1 = ratio();
vec2 q_5 = ((uv_4 * vec2(_e1, 1.0)) * 17.0);
float col = floor(q_5.x);
float _e11 = hash(vec2(col, 1.0));
float speed = (1.2 + (2.6 * _e11));
float _e19 = _group_0_binding_0_fs.time;
float y = (q_5.y - ((_e19 * speed) * 0.5));
float row_2 = floor(y);
float _e28 = _group_1_binding_2_fs.size.y;
int n_2 = max(int(_e28), 1);
int _e32 = count();
float _e35 = _group_0_binding_0_fs.time;
float _e40 = hash(vec2(col, 4.0));
float _e45 = hash(vec2(col, (row_2 + floor(((_e35 * 1.5) + _e40)))));
int j_1 = (_e32 + (int((_e45 * float(n_2))) % n_2));
float _e58 = _group_0_binding_0_fs.time;
float _e65 = hash(vec2(col, 2.0));
float head = fract(((((q_5.y / 17.0) * 0.5) - ((_e58 * speed) * 0.0147)) + _e65));
float _e72 = hash(vec2(col, 3.0));
float trail = (pow(head, 4.0) * step(0.35, _e72));
float _e79 = _group_0_binding_0_fs.size.y;
float e_1 = (25.5 / _e79);
if ((trail > 0.01)) {
float _e91 = _group_1_binding_2_fs.size.y;
local_1 = (_e91 > 0.5);
} else {
local_1 = false;
}
bool _e95 = local_1;
if (_e95) {
float _e104 = letter(j_1, ((fract(vec2(q_5.x, y)) - vec2(0.5)) * 1.25));
d = _e104;
}
vec3 _e105 = tube(uv_4);
vec3 _e106 = one();
float _e108 = d;
float _e113 = kick(3.0);
float _e119 = pool(uv_4);
return (_e105 + ((((_e106 * lisse(e_1, -(e_1), _e108)) * trail) * (0.1 + (0.1 * _e113))) * (1.0 - (0.6 * _e119))));
}
float ink(float d_1) {
float _e1 = px();
return clamp((0.5 - (d_1 / _e1)), 0.0, 1.0);
}
vec4 light(vec3 c_3) {
return vec4(c_3, 0.0);
}
vec4 upon(vec4 top, vec4 under) {
return (top + (under * (1.0 - top.w)));
}
vec4 dusk(float d_2, float r_1, float k_4) {
return vec4(0.0, 0.0, 0.0, (k_4 * exp((-(max(d_2, 0.0)) / r_1))));
}
float ground() {
return 9.0;
}
vec2 place(vec2 uv_5) {
vec4 _e3 = _group_1_binding_2_fs.place;
float _e6 = ratio();
float _e13 = _group_1_binding_2_fs.place.z;
return (((uv_5 - _e3.xy) * vec2(_e6, 1.0)) / vec2(_e13));
}
vec4 effect(vec2 p_5, vec2 uv_6) {
bool local_2 = false;
vec4 o = vec4(0.0);
float box = 0.0;
int i_4 = 0;
bool local_3 = false;
float d_3 = 0.0;
float _e3 = kick(5.0);
float _e7 = _group_1_binding_2_fs.mode.w;
if ((_e7 >= 4.0)) {
float _e15 = _group_1_binding_2_fs.mode.w;
local_2 = ((uint(_e15) % 4u) == 0u);
} else {
local_2 = false;
}
bool again = local_2;
float _e26 = _group_1_binding_2_fs.life.x;
float _e30 = _group_1_binding_2_fs.low.y;
float t_2 = (again ? _e30 : _e26);
float _e35 = _group_1_binding_2_fs.life.x;
float since = (!(again) ? min(_e35, 9.0) : t_2);
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e224 = i_4;
i_4 = (_e224 + 1);
}
loop_init_3 = false;
int _e47 = i_4;
int _e48 = count();
if ((_e47 < _e48)) {
} else {
break;
}
{
int _e52 = i_4;
vec4 g_2 = _group_1_binding_2_fs.glyphs[_e52].at;
vec2 q_6 = abs((p_5 - g_2.xy));
if (!((q_6.x > (max(g_2.z, 0.5) + 0.35)))) {
local_3 = (q_6.y > 0.9);
} else {
local_3 = true;
}
bool _e73 = local_3;
if (_e73) {
continue;
}
int _e74 = i_4;
float _e83 = _group_1_binding_2_fs.size.x;
int _e89 = i_4;
float _e93 = hash(vec2(float(_e89), 3.0));
float lock = ((0.12 + (((0.1 * float(_e74)) * 8.0) / max(_e83, 8.0))) + (0.28 * _e93));
bool done = (since > lock);
float _e100 = _group_0_binding_0_fs.time;
int _e103 = i_4;
float n_3 = floor(((_e100 * 17.0) + (float(_e103) * 0.37)));
int _e109 = i_4;
float _e112 = letter(_e109, (p_5 - g_2.xy));
d_3 = _e112;
if (!(done)) {
int _e115 = i_4;
int _e116 = i_4;
float _e119 = hash(vec2(n_3, float(_e116)));
float _e120 = swapped(p_5, _e115, _e119);
d_3 = _e120;
}
float fresh = (exp((-(max((since - lock), 0.0)) * 6.0)) * float(done));
vec3 _e130 = two();
vec3 _e133 = one();
vec3 c_8 = (done ? mix(_e133, vec3(1.0), (0.25 + (0.6 * fresh))) : (_e130 * 0.75));
float rows = (done ? 1.0 : (0.55 + (0.45 * step(0.5, fract((p_5.y * 15.0))))));
float _e154 = d_3;
float core = (0.8 + (0.3 * lisse(0.0, -0.06, _e154)));
float _e162 = d_3;
float _e163 = ink(_e162);
float _e171 = d_3;
float _e188 = d_3;
float _e189 = ink(_e188);
vec4 _e191 = o;
vec4 _e192 = upon(vec4((c_8 * ((((_e163 * core) * rows) * (0.9 + (0.4 * _e3))) + (exp((-(max(_e171, 0.0)) / 0.07)) * ((0.16 + (0.5 * _e3)) + (0.9 * fresh))))), _e189), _e191);
o = _e192;
vec2 e_2 = (q_6 - vec2(max((g_2.z - 0.06), 0.24), 0.46));
float bracket = ((step(max(e_2.x, e_2.y), 0.012) * step(-0.006, max(e_2.x, e_2.y))) * step(-0.13, min(e_2.x, e_2.y)));
float _e218 = box;
box = max(_e218, (bracket * (done ? fresh : 0.7)));
}
}
Hit _e226 = word(p_5);
float h_1 = _e226.d;
float _e233 = _group_0_binding_0_fs.time;
float _e239 = hash((floor((p_5 * 9.0)) + vec2(floor((_e233 * 6.0)))));
float bit = (step(0.93, _e239) * exp((-(max(h_1, 0.0)) / 0.25)));
vec4 _e249 = o;
vec4 _e252 = dusk(h_1, 0.4, 0.5);
vec4 _e253 = upon(_e249, _e252);
vec3 _e254 = one();
float _e279 = box;
vec4 _e284 = light((_e254 * (((bit * 0.22) * step(max((abs((fract((p_5.x * 9.0)) - 0.5)) - 0.16), (abs((fract((p_5.y * 9.0)) - 0.5)) - 0.03)), 0.0)) + (_e279 * 0.75))));
return (_e253 + _e284);
}
vec4 shown(vec2 uv_7) {
vec4 c_4 = vec4(0.0);
if (PAINTED) {
vec4 _e4 = effect(vec2(0.0), uv_7);
return _e4;
}
float t_3 = _group_1_binding_2_fs.life.x;
float _e20 = _group_1_binding_2_fs.place.w;
float pop = ((1.0 + (0.16 * exp((-(t_3) * 10.0)))) + (0.06 * (1.0 - _e20)));
vec2 _e26 = place(uv_7);
vec4 _e29 = effect((_e26 / vec2(pop)), uv_7);
float _e33 = _group_1_binding_2_fs.place.w;
float _e38 = _group_1_binding_2_fs.place.w;
c_4 = ((_e29 * _e33) * _e38);
vec4 _e41 = c_4;
float _e53 = c_4.w;
c_4 = vec4((_e41.xyz * (1.0 + (0.9 * exp((-(t_3) * 7.0))))), min(_e53, 1.0));
float _e58 = c_4.x;
float _e60 = c_4.y;
float _e62 = c_4.z;
float m = max(_e58, max(_e60, _e62));
if ((m > 1.0)) {
vec4 _e67 = c_4;
float _e83 = c_4.w;
c_4 = vec4(mix((_e67.xyz / vec3(m)), vec3(1.0), (1.0 - exp((-((m - 1.0)) * 0.45)))), _e83);
}
vec4 _e85 = c_4;
return _e85;
}
vec3 shoulder(vec3 c_5) {
vec3 m_1 = max((c_5 - vec3(0.82)), vec3(0.0));
return (min(c_5, vec3(0.82)) + (0.18 * (vec3(1.0) - exp((-(m_1) / vec3(0.18))))));
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec2 q = vec2(0.0);
float k = 1.0;
vec4 i = vec4(0.0);
vec3 c = vec3(0.0);
if (PAINTED) {
vec4 _e3 = shown(in_.uv);
_fs2p_location0 = vec4(_e3.xyz, 1.0);
return;
}
float _e7 = ground();
q = in_.uv;
float _e13 = q.y;
if ((_e13 > _e7)) {
float _e16 = q.y;
float d_5 = (_e16 - _e7);
float _e19 = q.x;
float _e21 = q.x;
float _e25 = q.y;
float _e30 = _group_0_binding_0_fs.time;
float _e33 = noise(vec2((_e21 * 9.0), ((_e25 * 70.0) - _e30)));
q = vec2((_e19 + (((_e33 - 0.5) * 0.1) * d_5)), (_e7 - (d_5 * 1.15)));
k = (0.42 * exp((-(d_5) * 6.5)));
}
int _e53 = count();
if ((_e53 > 0)) {
vec2 _e56 = q;
vec4 _e57 = shown(_e56);
float _e58 = k;
i = (_e57 * _e58);
}
vec4 _e60 = i;
c = _e60.xyz;
float _e64 = i.w;
if ((_e64 < 0.998)) {
vec3 _e67 = c;
vec3 _e69 = decor(in_.uv);
float _e71 = i.w;
c = (_e67 + (_e69 * (1.0 - _e71)));
}
vec3 _e76 = c;
vec3 _e77 = shoulder(_e76);
float _e80 = vignette(in_.uv, 0.3);
vec4 _e83 = dither((_e77 * _e80), in_.uv);
_fs2p_location0 = _e83;
return;
}
