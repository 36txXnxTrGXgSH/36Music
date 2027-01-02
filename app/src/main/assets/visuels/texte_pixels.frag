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
const float CELL = 0.0667;
const bool PAINTED = false;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
uniform highp sampler2D _group_1_binding_0_fs;
layout(std140) uniform Words_block_1Fragment { Words _group_1_binding_2_fs; };
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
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
vec2 i_4 = floor(p_1);
vec2 f = fract(p_1);
vec2 s = ((f * f) * (vec2(3.0) - (2.0 * f)));
float _e10 = hash(i_4);
float _e15 = hash((i_4 + vec2(1.0, 0.0)));
float _e22 = hash((i_4 + vec2(0.0, 1.0)));
float _e27 = hash((i_4 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s.x), mix(_e22, _e27, s.x), s.y);
}
float fbm(vec2 q_1) {
vec2 p_2 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i_1 = 0;
p_2 = q_1;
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
float vignette(vec2 uv_1, float k_1) {
return (1.0 - (k_1 * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
float kick(float k_2) {
float _e4 = _group_1_binding_2_fs.low.y;
float _e11 = _group_1_binding_2_fs.low.z;
float _e20 = _group_1_binding_2_fs.mode.z;
return ((exp((-(_e4) * k_2)) * (0.5 + (0.5 * _e11))) * _e20);
}
float level() {
float _e3 = _group_1_binding_2_fs.low.w;
return _e3;
}
float steps(float k_3) {
float _e4 = _group_1_binding_2_fs.low.x;
float _e10 = _group_1_binding_2_fs.low.y;
return ((_e4 + 1.0) - exp((-(_e10) * k_3)));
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
float letter(int i_2, vec2 q_2) {
Glyph g = _group_1_binding_2_fs.glyphs[i_2];
vec2 c_8 = clamp(q_2, -(g.at.zw), g.at.zw);
vec2 e = (vec2(0.5) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
vec2 t_1 = clamp((g.source.xy + ((((c_8 / g.at.zw) * 0.5) + vec2(0.5)) * g.source.zw)), (g.source.xy + e), ((g.source.xy + g.source.zw) - e));
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2(t_1), 0.0);
return (_e45.x + length((q_2 - c_8)));
}
int column(int row, float x) {
vec4 r_1 = _group_1_binding_2_fs.rows[row];
int c_9 = ((row * 64) + min(max(int(((x - r_1.z) * r_1.w)), 0), 63));
uint _e27 = _group_1_binding_2_fs.cols[(c_9 / 16)][((c_9 / 4) % 4)];
return int(((_e27 >> uint(((c_9 % 4) * 8))) & 255u));
}
vec4 pose(int i_3) {
float _e4 = _group_1_binding_2_fs.low.y;
float t_2 = (_e4 - (0.045 * float(i_3)));
float _e20 = _group_1_binding_2_fs.low.z;
float _e29 = _group_1_binding_2_fs.mode.z;
float j = ((max(sin(clamp((t_2 * 7.5), 0.0, 3.14159)), 0.0) * (0.1 + (0.2 * _e20))) * _e29);
return vec4(0.0, (-(roundEven((j / CELL))) * CELL), 0.0, 1.0);
}
Hit within(vec2 p_3, float far) {
Hit best = Hit(0.0, 0, vec2(0.0));
int first = 0;
int r = 1;
int l = 0;
int t = 0;
bool local = false;
best = Hit(far, 0, vec2(9.0));
float _e10 = _group_1_binding_2_fs.life.w;
int n_1 = int(_e10);
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e39 = r;
r = (_e39 + 1);
}
loop_init_1 = false;
int _e16 = r;
if ((_e16 < n_1)) {
} else {
break;
}
{
int _e21 = r;
float _e24 = _group_1_binding_2_fs.rows[_e21].x;
int _e30 = first;
float _e33 = _group_1_binding_2_fs.rows[_e30].x;
if ((abs((p_3.y - _e24)) < abs((p_3.y - _e33)))) {
int _e37 = r;
first = _e37;
}
}
}
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e128 = l;
l = (_e128 + 1);
}
loop_init_2 = false;
int _e43 = l;
if ((_e43 < n_1)) {
} else {
break;
}
{
int _e45 = first;
int _e46 = l;
int row_1 = ((_e45 + _e46) % n_1);
vec4 r_2 = _group_1_binding_2_fs.rows[row_1];
float _e62 = best.d;
if ((((abs((p_3.y - r_2.x)) - r_2.y) - 0.2) >= _e62)) {
continue;
}
int _e65 = column(row_1, p_3.x);
t = 0;
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e125 = t;
t = (_e125 + 1);
}
loop_init_3 = false;
int _e68 = t;
if ((_e68 < 3)) {
} else {
break;
}
{
int _e71 = t;
int _e75 = t;
int i_5 = ((_e65 + (_e71 & 1)) - (_e75 >> 1u));
if (!((i_5 < 0))) {
int _e84 = count();
local = (i_5 >= _e84);
} else {
local = true;
}
bool _e87 = local;
if (_e87) {
continue;
}
vec4 g_1 = _group_1_binding_2_fs.glyphs[i_5].at;
vec4 _e93 = pose(i_5);
mat2x2 _e96 = rot(-(_e93.z));
vec2 q_4 = ((_e96 * ((p_3 - g_1.xy) - _e93.xy)) / vec2(_e93.w));
float _e115 = best.d;
if (((length(max((abs(q_4) - g_1.zw), vec2(0.0))) * _e93.w) >= _e115)) {
continue;
}
float _e117 = letter(i_5, q_4);
float d = (_e117 * _e93.w);
float _e121 = best.d;
if ((d < _e121)) {
best = Hit(d, i_5, q_4);
}
}
}
}
}
Hit _e130 = best;
return _e130;
}
Hit word(vec2 p_4) {
Hit _e2 = within(p_4, 100.0);
return _e2;
}
float pool(vec2 uv_2) {
vec2 q_5 = ((uv_2 - vec2(0.5, 0.48)) * vec2(1.0, 1.25));
return exp((-(dot(q_5, q_5)) * 5.0));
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
vec3 stars(vec2 uv_4) {
vec3 c_3 = vec3(0.0);
int l_1 = 0;
vec4 _e3 = _group_0_binding_0_fs.back;
vec3 _e7 = two();
float _e10 = ratio();
float _e19 = fbm((((uv_4 * vec2(_e10, 1.0)) * 3.0) + vec2(4.0)));
float _e21 = level();
c_3 = ((_e3.xyz * 0.1) + (((_e7 * 0.05) * _e19) * (0.6 + (0.8 * _e21))));
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e95 = l_1;
l_1 = (_e95 + 1);
}
loop_init_4 = false;
int _e31 = l_1;
if ((_e31 < 3)) {
} else {
break;
}
{
int _e34 = l_1;
float n_2 = (14.0 + (16.0 * float(_e34)));
float _e43 = ratio();
int _e48 = l_1;
vec2 q_6 = ((((uv_4 - vec2(0.5)) * vec2(_e43, 1.0)) * n_2) + vec2((float(_e48) * 7.3)));
vec2 id = floor(q_6);
float _e55 = hash(id);
if ((_e55 > 0.55)) {
float _e61 = hash((id + vec2(3.0)));
float _e65 = hash((id + vec2(9.0)));
vec2 o = ((vec2(_e61, _e65) - vec2(0.5)) * 0.7);
float d_1 = (length(((fract(q_6) - vec2(0.5)) - o)) / n_2);
vec3 _e79 = c_3;
c_3 = (_e79 + ((vec3(0.8, 0.9, 1.0) * lisse(0.0022, 0.0, d_1)) * (0.3 + (0.7 * _e55))));
}
}
}
vec3 _e97 = c_3;
return _e97;
}
vec3 decor(vec2 uv_5) {
vec3 _e1 = tube(uv_5);
float _e2 = ratio();
float _e12 = ratio();
vec3 _e16 = stars(((floor(((uv_5 * vec2(_e2, 1.0)) * 90.0)) / vec2(90.0)) / vec2(_e12, 1.0)));
return (_e1 + (_e16 * 0.8));
}
vec4 paint(vec3 c_4, float a_2) {
return vec4((c_4 * a_2), a_2);
}
vec4 light(vec3 c_5) {
return vec4(c_5, 0.0);
}
float ground() {
return 9.0;
}
vec2 place(vec2 uv_6) {
vec4 _e3 = _group_1_binding_2_fs.place;
float _e6 = ratio();
float _e13 = _group_1_binding_2_fs.place.z;
return (((uv_6 - _e3.xy) * vec2(_e6, 1.0)) / vec2(_e13));
}
float on(vec2 p_5) {
Hit _e2 = within(p_5, 0.4);
return _e2.d;
}
vec4 effect(vec2 p_6, vec2 uv_7) {
vec3 col = vec3(0.0);
vec2 c_10 = floor((p_6 / vec2(0.0667)));
vec2 q_7 = ((c_10 + vec2(0.5)) * CELL);
Hit _e11 = word(q_7);
float d_2 = _e11.d;
float _e14 = kick(4.0);
vec2 f_1 = (fract((p_6 / vec2(0.0667))) - vec2(0.5));
float _e22 = px();
float e_1 = (_e22 / CELL);
float grid = lisse(0.5, (0.5 - (2.0 * e_1)), max(abs(f_1.x), abs(f_1.y)));
float _e40 = _group_1_binding_2_fs.size.w;
float y = clamp(((q_7.y / max(_e40, 0.5)) + 0.5), 0.0, 1.0);
float band = (floor(((y * 5.0) + 0.5)) / 5.0);
vec3 _e58 = one();
vec3 _e64 = two();
vec3 front = mix(mix(vec3(1.0), _e58, min((band * 1.8), 1.0)), _e64, max(((band * 1.6) - 0.6), 0.0));
float flash = (step(0.55, _e14) * step(0.5, fract(((c_10.x * 0.5) + (c_10.y * 0.5)))));
if ((d_2 < 0.0)) {
float _e91 = on((q_7 - vec2(0.0, 0.0667)));
float _e98 = on((q_7 - vec2(0.0667, 0.0)));
float high = (step(0.0, _e91) + step(0.0, _e98));
float _e106 = on((q_7 + vec2(0.0, 0.0667)));
float _e113 = on((q_7 + vec2(0.0667, 0.0)));
float low = (step(0.0, _e106) + step(0.0, _e113));
float _e122 = _group_0_binding_0_fs.time;
float _e126 = steps(4.0);
float sweep = step(abs(((c_10.x + c_10.y) - floor((-20.0 + (90.0 * fract(((_e122 * 0.16) + (_e126 * 0.125)))))))), 1.0);
float bump = (1.0 + (0.1 * (0.5 - max(f_1.x, f_1.y))));
col = front;
if ((low > 0.5)) {
col = (front * vec3(0.48, 0.4, 0.58));
}
if ((high > 0.5)) {
col = mix(front, vec3(1.0), 0.72);
}
vec3 _e163 = col;
vec4 _e178 = paint(((mix(_e163, vec3(1.0), max((flash * 0.8), (sweep * 0.65))) * bump) * mix(0.8, 1.0, grid)), 1.0);
return _e178;
}
if ((d_2 < 0.070034996)) {
vec4 _e186 = paint(vec3(0.03, 0.02, 0.07), 1.0);
return _e186;
}
float _e191 = on((q_7 - vec2(0.0667, 0.1334)));
if ((_e191 < 0.03335)) {
vec3 _e194 = two();
vec4 _e198 = paint((_e194 * 0.34), 1.0);
return _e198;
}
float _e203 = on((q_7 - vec2(0.1334, 0.20009999)));
if ((_e203 < 0.03335)) {
vec3 _e206 = two();
vec4 _e210 = paint((_e206 * 0.13), 0.92);
return _e210;
}
vec3 _e211 = one();
vec4 _e220 = light((((_e211 * exp((-(d_2) / 0.14))) * 0.25) * _e14));
return _e220;
}
vec4 shown(vec2 uv_8) {
vec4 c_6 = vec4(0.0);
if (PAINTED) {
vec4 _e4 = effect(vec2(0.0), uv_8);
return _e4;
}
float t_3 = _group_1_binding_2_fs.life.x;
float _e20 = _group_1_binding_2_fs.place.w;
float pop = ((1.0 + (0.16 * exp((-(t_3) * 10.0)))) + (0.06 * (1.0 - _e20)));
vec2 _e26 = place(uv_8);
vec4 _e29 = effect((_e26 / vec2(pop)), uv_8);
float _e33 = _group_1_binding_2_fs.place.w;
float _e38 = _group_1_binding_2_fs.place.w;
c_6 = ((_e29 * _e33) * _e38);
vec4 _e41 = c_6;
float _e53 = c_6.w;
c_6 = vec4((_e41.xyz * (1.0 + (0.9 * exp((-(t_3) * 7.0))))), min(_e53, 1.0));
float _e58 = c_6.x;
float _e60 = c_6.y;
float _e62 = c_6.z;
float m = max(_e58, max(_e60, _e62));
if ((m > 1.0)) {
vec4 _e67 = c_6;
float _e83 = c_6.w;
c_6 = vec4(mix((_e67.xyz / vec3(m)), vec3(1.0), (1.0 - exp((-((m - 1.0)) * 0.45)))), _e83);
}
vec4 _e85 = c_6;
return _e85;
}
vec3 shoulder(vec3 c_7) {
vec3 m_1 = max((c_7 - vec3(0.82)), vec3(0.0));
return (min(c_7, vec3(0.82)) + (0.18 * (vec3(1.0) - exp((-(m_1) / vec3(0.18))))));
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
float d_3 = (_e16 - _e7);
float _e19 = q.x;
float _e21 = q.x;
float _e25 = q.y;
float _e30 = _group_0_binding_0_fs.time;
float _e33 = noise(vec2((_e21 * 9.0), ((_e25 * 70.0) - _e30)));
q = vec2((_e19 + (((_e33 - 0.5) * 0.1) * d_3)), (_e7 - (d_3 * 1.15)));
k = (0.42 * exp((-(d_3) * 6.5)));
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
