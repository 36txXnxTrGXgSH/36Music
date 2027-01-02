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
float letter(int i_2, vec2 q_2) {
Glyph g = _group_1_binding_2_fs.glyphs[i_2];
vec2 c_7 = clamp(q_2, -(g.at.zw), g.at.zw);
vec2 e = (vec2(0.5) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
vec2 t_1 = clamp((g.source.xy + ((((c_7 / g.at.zw) * 0.5) + vec2(0.5)) * g.source.zw)), (g.source.xy + e), ((g.source.xy + g.source.zw) - e));
vec4 _e45 = textureLod(_group_1_binding_0_fs, vec2(t_1), 0.0);
return (_e45.x + length((q_2 - c_7)));
}
int column(int row, float x) {
vec4 r_1 = _group_1_binding_2_fs.rows[row];
int c_8 = ((row * 64) + min(max(int(((x - r_1.z) * r_1.w)), 0), 63));
uint _e27 = _group_1_binding_2_fs.cols[(c_8 / 16)][((c_8 / 4) % 4)];
return int(((_e27 >> uint(((c_8 % 4) * 8))) & 255u));
}
vec4 pose(int i_3) {
return vec4(0.0, 0.0, 0.0, 1.0);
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
vec3 paper(vec2 uv_2) {
vec4 _e3 = _group_0_binding_0_fs.back;
vec3 _e5 = two();
vec3 _e8 = lively(mix(_e3.xyz, _e5, 0.35));
vec3 c_9 = (mix(_e8, vec3(1.0), 0.1) * 0.62);
mat2x2 _e16 = rot(0.5);
float _e20 = ratio();
vec2 q_5 = ((_e16 * ((uv_2 - vec2(0.5)) * vec2(_e20, 1.0))) * 46.0);
float _e38 = kick(4.0);
float r_3 = ((0.12 + (0.34 * lisse(0.1, 0.8, distance(uv_2, vec2(0.5))))) + (0.05 * _e38));
float d_1 = length((fract(q_5) - vec2(0.5)));
return mix(c_9, (c_9 * 0.72), lisse((r_3 + 0.06), (r_3 - 0.06), d_1));
}
vec3 decor(vec2 uv_3) {
vec3 _e1 = paper(uv_3);
return (_e1 * 0.3);
}
vec4 paint(vec3 c_3, float a_2) {
return vec4((c_3 * a_2), a_2);
}
vec4 light(vec3 c_4) {
return vec4(c_4, 0.0);
}
vec4 upon(vec4 top, vec4 under) {
return (top + (under * (1.0 - top.w)));
}
float ground() {
return 9.0;
}
vec2 place(vec2 uv_4) {
vec4 _e3 = _group_1_binding_2_fs.place;
float _e6 = ratio();
float _e13 = _group_1_binding_2_fs.place.z;
return (((uv_4 - _e3.xy) * vec2(_e6, 1.0)) / vec2(_e13));
}
vec4 effect(vec2 p_5, vec2 uv_5) {
vec4 o = vec4(0.0);
float _e3 = kick(3.5);
mat2x2 _e5 = rot(-0.1);
float _e9 = ratio();
vec2 q_6 = (_e5 * ((uv_5 - vec2(0.5)) * vec2(_e9, 1.0)));
float tall = (1.18 / 5.0);
float y0_ = (q_6.y / tall);
float y = (y0_ / (1.0 + ((0.28 * _e3) * exp(((-(y0_) * y0_) * 0.6)))));
float row_2 = floor((y + 0.5));
float f_1 = (((y + 0.5) - row_2) - 0.5);
float _e41 = _group_1_binding_2_fs.size.w;
float e_1 = (tall / (_e41 + 0.16));
float side = (((int(abs(row_2)) % 2) == 0) ? 1.0 : -1.0);
float _e57 = _group_1_binding_2_fs.size.z;
float unit = (_e57 + 0.45);
float _e63 = steps(5.0);
float _e68 = _group_0_binding_0_fs.time;
float x_1 = (((q_6.x / e_1) + (side * ((_e63 * 0.9) + (_e68 * 0.35)))) + (row_2 * 1.7));
float _e85 = _group_1_binding_2_fs.size.w;
vec2 at = vec2(((fract((x_1 / unit)) - 0.5) * unit), (f_1 * (_e85 + 0.16)));
Hit _e90 = word(at);
float d_2 = _e90.d;
float _e95 = _group_0_binding_0_fs.size.y;
float grain = (1.0 / (_e95 * e_1));
float main_ = float((row_2 == 0.0));
float _e104 = fbm((q_6 * 34.0));
float ink = (0.84 + (0.16 * lisse(0.3, 0.45, _e104)));
float full = clamp((0.5 - (d_2 / grain)), 0.0, 1.0);
float line = clamp((0.5 - ((abs(d_2) - 0.014) / grain)), 0.0, 1.0);
vec3 _e127 = two();
vec3 _e128 = one();
vec3 c_10 = mix(_e127, _e128, main_);
float band = (main_ * lisse(0.5, 0.48, abs(f_1)));
Hit _e140 = within((at - vec2(0.045, 0.055)), 0.2);
float drop = (clamp((0.5 - (_e140.d / grain)), 0.0, 1.0) * main_);
float near = exp((-(abs(row_2)) * 0.35));
o = vec4(0.0, 0.0, 0.0, (0.3 * (1.0 - (main_ * full))));
vec3 _e164 = two();
vec4 _e170 = paint(((_e164 * 0.16) * ink), (0.8 * band));
vec4 _e171 = o;
vec4 _e172 = upon(_e170, _e171);
o = _e172;
vec3 _e173 = two();
vec4 _e179 = paint((_e173 * (0.75 + (0.4 * _e3))), drop);
vec4 _e180 = o;
vec4 _e181 = upon(_e179, _e180);
o = _e181;
vec4 _e194 = paint((((c_10 * (0.8 + (0.4 * _e3))) * ink) * mix(near, 1.0, main_)), mix((line * 0.85), full, main_));
vec4 _e195 = o;
vec4 _e196 = upon(_e194, _e195);
o = _e196;
vec4 _e197 = o;
vec4 _e209 = light(((((c_10 * main_) * exp((-(max(d_2, 0.0)) / 0.12))) * 0.3) * _e3));
return (_e197 + _e209);
}
vec4 shown(vec2 uv_6) {
vec4 c_5 = vec4(0.0);
if (PAINTED) {
vec4 _e4 = effect(vec2(0.0), uv_6);
return _e4;
}
float t_2 = _group_1_binding_2_fs.life.x;
float _e20 = _group_1_binding_2_fs.place.w;
float pop = ((1.0 + (0.16 * exp((-(t_2) * 10.0)))) + (0.06 * (1.0 - _e20)));
vec2 _e26 = place(uv_6);
vec4 _e29 = effect((_e26 / vec2(pop)), uv_6);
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
vec3 shoulder(vec3 c_6) {
vec3 m_1 = max((c_6 - vec3(0.82)), vec3(0.0));
return (min(c_6, vec3(0.82)) + (0.18 * (vec3(1.0) - exp((-(m_1) / vec3(0.18))))));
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
