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
uniform highp sampler2D _group_1_binding_3_fs;
uniform highp sampler2D _group_1_binding_4_fs;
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
mat2x2 rot(float a) {
return mat2x2(vec2(cos(a), sin(a)), vec2(-(sin(a)), cos(a)));
}
float ratio() {
float _e3 = _group_0_binding_0_fs.size.x;
float _e7 = _group_0_binding_0_fs.size.y;
return (_e3 / _e7);
}
float kick(float k) {
float _e4 = _group_1_binding_2_fs.low.y;
float _e11 = _group_1_binding_2_fs.low.z;
float _e20 = _group_1_binding_2_fs.mode.z;
return ((exp((-(_e4) * k)) * (0.5 + (0.5 * _e11))) * _e20);
}
float steps(float k_1) {
float _e4 = _group_1_binding_2_fs.low.x;
float _e10 = _group_1_binding_2_fs.low.y;
return ((_e4 + 1.0) - exp((-(_e10) * k_1)));
}
int count() {
float _e3 = _group_1_binding_2_fs.size.x;
return int(_e3);
}
float luma(vec3 c_1) {
return dot(c_1, vec3(0.3, 0.59, 0.11));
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
float letter(int i, vec2 q) {
Glyph g = _group_1_binding_2_fs.glyphs[i];
vec2 c_7 = clamp(q, -(g.at.zw), g.at.zw);
vec2 e = (vec2(0.5) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
vec2 t_1 = clamp((g.source.xy + ((((c_7 / g.at.zw) * 0.5) + vec2(0.5)) * g.source.zw)), (g.source.xy + e), ((g.source.xy + g.source.zw) - e));
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2(t_1), 0.0);
return (_e45.x + length((q - c_7)));
}
int column(int row, float x) {
vec4 r_1 = _group_1_binding_2_fs.rows[row];
int c_8 = ((row * 64) + min(max(int(((x - r_1.z) * r_1.w)), 0), 63));
uint _e27 = _group_1_binding_2_fs.cols[(c_8 / 16)][((c_8 / 4) % 4)];
return int(((_e27 >> uint(((c_8 % 4) * 8))) & 255u));
}
vec4 pose(int i_1) {
return vec4(0.0, 0.0, 0.0, 1.0);
}
Hit within(vec2 p_1, float far) {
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
if ((abs((p_1.y - _e24)) < abs((p_1.y - _e33)))) {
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
vec4 r_2 = _group_1_binding_2_fs.rows[row_1];
float _e62 = best.d;
if ((((abs((p_1.y - r_2.x)) - r_2.y) - 0.2) >= _e62)) {
continue;
}
int _e65 = column(row_1, p_1.x);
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
int i_4 = ((_e65 + (_e71 & 1)) - (_e75 >> 1u));
if (!((i_4 < 0))) {
int _e84 = count();
local = (i_4 >= _e84);
} else {
local = true;
}
bool _e87 = local;
if (_e87) {
continue;
}
vec4 g_1 = _group_1_binding_2_fs.glyphs[i_4].at;
vec4 _e93 = pose(i_4);
mat2x2 _e96 = rot(-(_e93.z));
vec2 q_3 = ((_e96 * ((p_1 - g_1.xy) - _e93.xy)) / vec2(_e93.w));
float _e115 = best.d;
if (((length(max((abs(q_3) - g_1.zw), vec2(0.0))) * _e93.w) >= _e115)) {
continue;
}
float _e117 = letter(i_4, q_3);
float d_1 = (_e117 * _e93.w);
float _e121 = best.d;
if ((d_1 < _e121)) {
best = Hit(d_1, i_4, q_3);
}
}
}
}
}
Hit _e130 = best;
return _e130;
}
Hit word(vec2 p_2) {
Hit _e2 = within(p_2, 100.0);
return _e2;
}
vec4 paint(vec3 c_3, float a_1) {
return vec4((c_3 * a_1), a_1);
}
vec4 light(vec3 c_4) {
return vec4(c_4, 0.0);
}
vec4 upon(vec4 top, vec4 under) {
return (top + (under * (1.0 - top.w)));
}
vec2 place(vec2 uv) {
vec4 _e3 = _group_1_binding_2_fs.place;
float _e6 = ratio();
float _e13 = _group_1_binding_2_fs.place.z;
return (((uv - _e3.xy) * vec2(_e6, 1.0)) / vec2(_e13));
}
float ring(vec2 q_1, float radius, float most, float turn) {
float _e7 = _group_1_binding_2_fs.size.z;
float unit = (_e7 + 0.7);
float tall = min(most, ((TAU * radius) / unit));
float n_1 = max(floor(((TAU * radius) / (unit * tall))), 1.0);
float wide = (((TAU * radius) / n_1) / unit);
float a_2 = (fract((((atan(q_1.x, -(q_1.y)) / TAU) + turn) * n_1)) - 0.5);
Hit _e43 = word(vec2((((a_2 * unit) * wide) / tall), ((radius - length(q_1)) / tall)));
return (_e43.d * tall);
}
vec4 effect(vec2 p_3, vec2 uv_1) {
vec2 mid = vec2(0.0);
bool local_1 = false;
float d = 9.0;
vec4 _e4 = _group_1_binding_2_fs.place;
mid = _e4.xy;
float _e10 = _group_1_binding_2_fs.mode.x;
bool framed = (_e10 > 2.5);
if (framed) {
vec4 _e15 = _group_1_binding_2_fs.card;
vec4 _e19 = _group_1_binding_2_fs.card;
mid = (_e15.xy + (_e19.zw * 0.5));
} else {
float _e27 = _group_1_binding_2_fs.mode.x;
if ((_e27 > 1.5)) {
float _e35 = _group_0_binding_0_fs.subject.z;
local_1 = (_e35 > 0.5);
} else {
local_1 = false;
}
bool _e39 = local_1;
if (_e39) {
vec4 _e42 = _group_0_binding_0_fs.subject;
float _e47 = _group_0_binding_0_fs.photo.x;
mid = clamp((_e42.xy / vec2(_e47, 1.0)), vec2(0.3), vec2(0.7));
}
}
float _e57 = kick(3.5);
vec2 _e58 = mid;
float _e60 = ratio();
vec2 q_4 = ((uv_1 - _e58) * vec2(_e60, 1.0));
float r_3 = length(q_4);
float _e68 = _group_1_binding_2_fs.place.z;
float size = (clamp((_e68 * 0.42), 0.065, 0.105) * (1.0 + (0.05 * _e57)));
float _e80 = steps(5.0);
float _e85 = _group_0_binding_0_fs.time;
float go = ((_e80 / 32.0) + (_e85 * 0.012));
float a_3 = ((framed ? 0.385 : 0.25) + (0.01 * _e57));
float b = (a_3 + (size * 1.35));
if ((abs((r_3 - a_3)) < (size * 1.2))) {
float _e105 = ring(q_4, a_3, size, go);
d = _e105;
}
if ((abs((r_3 - b)) < (size * 1.2))) {
float _e111 = d;
float _e115 = ring(q_4, b, (size * 0.8), -(go));
d = min(_e111, _e115);
}
float outer = step(((a_3 + b) * 0.5), r_3);
float band = (abs((r_3 - mix(a_3, b, outer))) - (size * mix(0.62, 0.52, outer)));
float _e132 = _group_0_binding_0_fs.size.y;
float e_1 = (1.0 / _e132);
vec3 _e137 = one();
vec3 c_9 = mix(vec3(1.0), _e137, (0.25 + (0.35 * outer)));
float turn_1 = atan(q_4.y, q_4.x);
float sheen = (pow(max(cos((turn_1 + 2.2)), 0.0), 14.0) + (0.6 * pow(max(cos((turn_1 - 0.9)), 0.0), 20.0)));
float glass = clamp((0.5 - (band / e_1)), 0.0, 1.0);
float line = clamp((1.0 - (abs((band + 0.003)) / (1.4 * e_1))), 0.0, 1.0);
float _e180 = d;
float near = min(_e180, 0.2);
float glow = ((exp((-(max(near, 0.0)) / (size * (0.08 + (0.1 * _e57))))) * (0.3 + (0.45 * _e57))) * glass);
vec3 _e199 = two();
vec3 _e200 = one();
vec3 _e217 = two();
vec4 body = (vec4((((mix(_e199, _e200, outer) * (0.035 + (0.05 * _e57))) + ((vec3(0.3) * sheen) * lisse(0.0, (-(size) * 0.9), band))) + ((mix(c_9, _e217, 0.3) * line) * ((0.35 + (0.5 * _e57)) + sheen))), 0.62) * glass);
vec4 _e237 = paint(c_9, clamp((0.5 - (near / e_1)), 0.0, 1.0));
vec4 _e250 = upon(body, vec4(0.0, 0.0, 0.0, (0.34 * exp((-(max(band, 0.0)) * 22.0)))));
vec4 _e251 = upon(_e237, _e250);
vec3 _e252 = two();
vec3 _e256 = two();
vec3 _e257 = one();
vec4 _e275 = light(((mix(c_9, _e252, 0.35) * glow) + (((mix(_e256, _e257, outer) * exp((-(max(band, 0.0)) / 0.02))) * (1.0 - glass)) * (0.1 + (0.75 * _e57)))));
return (_e251 + _e275);
}
vec4 shown(vec2 uv_2) {
vec4 c_5 = vec4(0.0);
if (PAINTED) {
vec4 _e4 = effect(vec2(0.0), uv_2);
return _e4;
}
float t_2 = _group_1_binding_2_fs.life.x;
float _e20 = _group_1_binding_2_fs.place.w;
float pop = ((1.0 + (0.16 * exp((-(t_2) * 10.0)))) + (0.06 * (1.0 - _e20)));
vec2 _e26 = place(uv_2);
vec4 _e29 = effect((_e26 / vec2(pop)), uv_2);
float _e33 = _group_1_binding_2_fs.place.w;
float _e38 = _group_1_binding_2_fs.place.w;
c_5 = ((_e29 * _e33) * _e38);
vec4 _e41 = c_5;
float _e53 = c_5.w;
c_5 = vec4((_e41.xyz * (1.0 + (0.9 * exp((-(t_2) * 7.0))))), min(_e53, 1.0));
float _e58 = c_5.x;
float _e60 = c_5.y;
float _e62 = c_5.z;
float m = max(_e58, max(_e60, _e62));
if ((m > 1.0)) {
vec4 _e67 = c_5;
float _e83 = c_5.w;
c_5 = vec4(mix((_e67.xyz / vec3(m)), vec3(1.0), (1.0 - exp((-((m - 1.0)) * 0.45)))), _e83);
}
vec4 _e85 = c_5;
return _e85;
}
float nearby(vec2 uv_3) {
float y = 0.0;
int i_2 = 0;
float n_2 = min(floor(log2(float(max(uvec2(textureSize(_group_1_binding_4_fs, 0).xy).x, uvec2(textureSize(_group_1_binding_4_fs, 0).xy).y)))), 5.0);
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e53 = i_2;
i_2 = (_e53 + 1);
}
loop_init_3 = false;
int _e17 = i_2;
if ((_e17 < 9)) {
} else {
break;
}
{
int _e20 = i_2;
int _e26 = i_2;
vec2 e_2 = (vec2((float((_e20 % 3)) - 1.0), (float((_e26 / 3)) - 1.0)) * 0.07);
float _e35 = y;
float _e38 = ratio();
vec4 _e45 = textureLod(_group_1_binding_4_fs, vec2((uv_3 + (e_2 * vec2((1.0 / _e38), 1.0)))), n_2);
float _e50 = luma(min(_e45.xyz, vec3(1.0)));
y = (_e35 + _e50);
}
}
float _e55 = y;
return (_e55 / 9.0);
}
vec4 inverse_(vec2 uv_4, vec4 c_6) {
vec3 i_3 = vec3(0.0);
vec4 _e5 = textureLod(_group_1_binding_4_fs, vec2(uv_4), 0.0);
vec3 s = min(_e5.xyz, vec3(1.0));
float _e10 = luma(s);
i_3 = (vec3(1.0) - s);
vec3 _e15 = i_3;
float _e16 = luma(_e15);
vec3 _e18 = i_3;
i_3 = max(mix(vec3(_e16), _e18, 1.9), vec3(0.0));
float _e24 = nearby(uv_4);
float up = lisse(0.52, 0.42, mix(_e10, _e24, 0.88));
vec3 _e30 = i_3;
vec3 _e33 = i_3;
float _e34 = luma(_e33);
vec3 light_1 = min((_e30 + vec3(max(((_e10 + 0.56) - _e34), 0.0))), vec3(1.0));
vec3 _e43 = i_3;
vec3 _e48 = i_3;
float _e49 = luma(_e48);
vec3 dark = (_e43 * clamp((max((_e10 - 0.44), 0.05) / max(_e49, 0.05)), 0.0, 1.0));
float m_1 = clamp(max(c_6.x, max(c_6.y, c_6.z)), 0.0, 1.0);
float a_4 = max(clamp(c_6.w, 0.0, 1.0), m_1);
vec3 edge = mix(vec3(0.96), vec3(0.02), up);
return vec4((mix(edge, mix(dark, light_1, up), lisse(0.08, 0.4, (m_1 / max(a_4, 0.001)))) * a_4), a_4);
}
bool inverted() {
float _e3 = _group_1_binding_2_fs.mode.y;
return (_e3 > 1.5);
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec4 c = vec4(0.0);
vec4 _e2 = shown(in_.uv);
c = _e2;
float _e5 = c.w;
float _e7 = c.x;
float _e9 = c.y;
float _e11 = c.z;
if ((max(_e5, max(_e7, max(_e9, _e11))) < 0.002)) {
discard;
}
bool _e17 = inverted();
if (_e17) {
vec4 _e19 = c;
vec4 _e20 = inverse_(in_.uv, _e19);
c = _e20;
}
float _e24 = _group_1_binding_2_fs.mode.y;
if (((uint((_e24 + 0.5)) % 2u) == 1u)) {
vec4 _e36 = textureLod(_group_1_binding_3_fs, vec2(in_.uv), 0.0);
float d_2 = _e36.x;
float k_2 = lisse(-0.0015, 0.0025, d_2);
vec4 _e41 = c;
float _e56 = c.w;
c = vec4((_e41.xyz * (k_2 + (((1.0 - k_2) * 0.2) * exp((min(d_2, 0.0) * 45.0))))), (_e56 * k_2));
}
vec4 _e59 = c;
vec2 _e64 = _group_0_binding_0_fs.size;
float _e68 = _group_0_binding_0_fs.time;
float _e71 = hash(((in_.uv * _e64) + vec2(_e68)));
float _e82 = c.w;
_fs2p_location0 = vec4(max((_e59.xyz + vec3(((_e71 - 0.5) / 255.0))), vec3(0.0)), _e82);
return;
}
