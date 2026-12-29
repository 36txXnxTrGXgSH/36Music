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
struct Point {
vec4 clip;
vec3 at;
vec3 n;
vec2 uv;
vec4 tone;
vec4 mix_;
};
const float TAU = 6.2831855;
const float NEAR = 0.1;
const float FAR = 400.0;
const int PAST = 128;
const float LOW = -1.45;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
uniform highp sampler2D _group_1_binding_1_fs;
smooth in vec3 _vs2fs_location0;
smooth in vec3 _vs2fs_location1;
smooth in vec2 _vs2fs_location2;
flat in vec4 _vs2fs_location3;
smooth in vec4 _vs2fs_location4;
layout(location = 0) out vec4 _fs2p_location0;
vec3 hue(float h) {
return clamp((abs(((fract(vec3(h, (h + 0.6667), (h + 0.3333))) * 6.0) - vec3(3.0))) - vec3(1.0)), vec3(0.0), vec3(1.0));
}
int variant() {
float _e3 = _group_0_binding_0_fs.look.x;
return int((_e3 + 0.5));
}
float note(int i) {
uint k = uint((((i % 12) + 12) % 12));
float _e16 = _group_0_binding_0_fs.notes[(k / 4u)][(k % 4u)];
return _e16;
}
float keyhue() {
float k_1 = _group_0_binding_0_fs.track.y;
if ((k_1 < 0.0)) {
float _e9 = _group_0_binding_0_fs.track.x;
return fract(_e9);
}
return fract(((k_1 * 7.0) / 12.0));
}
vec4 cell(uint i_1) {
uint w = uvec2(textureSize(_group_1_binding_1_fs, 0).xy).x;
vec4 _e9 = texelFetch(_group_1_binding_1_fs, ivec2(uvec2((i_1 % w), (i_1 / w))), 0);
return _e9;
}
float told(int age, int b) {
float _e5 = _group_0_binding_0_fs.ground.x;
int row = (int(_e5) - min(max(age, 0), 126));
int at_1 = (((row % PAST) + PAST) % PAST);
int k_2 = min(max(b, 0), 63);
vec4 _e26 = cell(uint(((at_1 * 16) + (k_2 / 4))));
return _e26[uint((k_2 % 4))];
}
float past(float age_1, float x) {
float _e5 = _group_0_binding_0_fs.ground.y;
float a = max((age_1 + _e5), 0.0);
int i_2 = int(floor(a));
float b_1 = (clamp(x, 0.0, 1.0) * 63.0);
int k_3 = int(floor(b_1));
float _e18 = told(i_2, k_3);
float _e21 = told(i_2, (k_3 + 1));
float _e26 = told((i_2 + 1), k_3);
float _e31 = told((i_2 + 1), (k_3 + 1));
return mix(mix(_e18, _e21, fract(b_1)), mix(_e26, _e31, fract(b_1)), fract(a));
}
vec3 vivid(float t) {
float k_4 = clamp(t, 0.0, 1.0);
vec4 _e6 = _group_0_binding_0_fs.second;
vec4 _e10 = _group_0_binding_0_fs.accent;
vec3 c_2 = mix(_e6.xyz, _e10.xyz, k_4);
float l_2 = dot(c_2, vec3(0.3, 0.59, 0.11));
return max(mix(vec3(l_2), c_2, (1.0 + ((3.2 * k_4) * (1.0 - k_4)))), vec3(0.0));
}
vec3 shine(vec3 n_1, vec3 v, vec3 l, float rough, vec3 f0_) {
vec3 h_1 = normalize((v + l));
float a_1 = (rough * rough);
float nh = max(dot(n_1, h_1), 0.0);
float d_1 = (((nh * nh) * ((a_1 * a_1) - 1.0)) + 1.0);
float nl = max(dot(n_1, l), 0.0);
float nv = max(dot(n_1, v), 0.02);
float k_5 = (((rough + 1.0) * (rough + 1.0)) / 8.0);
float g = (1.0 / (((nl * (1.0 - k_5)) + k_5) * ((nv * (1.0 - k_5)) + k_5)));
return ((((((a_1 * a_1) / ((3.14159 * d_1) * d_1)) * g) * (f0_ + ((vec3(1.0) - f0_) * pow((1.0 - max(dot(h_1, v), 0.0)), 5.0)))) * 0.25) * nl);
}
vec3 around() {
vec4 _e2 = _group_0_binding_0_fs.back;
vec4 _e6 = _group_0_binding_0_fs.second;
return (mix(_e2.xyz, _e6.xyz, 0.35) * 0.55);
}
vec3 sky(vec3 d) {
vec3 c_1 = vec3(0.0);
float _e6 = _group_0_binding_0_fs.time;
float a_2 = (atan(d.z, d.x) + (_e6 * 0.05));
vec4 _e12 = _group_0_binding_0_fs.back;
vec4 _e18 = _group_0_binding_0_fs.second;
c_1 = mix((_e12.xyz * 0.22), (_e18.xyz * 0.3), lisse(-0.6, 0.9, d.y));
vec3 key = vec3(0.55700666, 0.6582806, 0.5063697);
vec3 side = vec3(-0.9459053, 0.16692446, 0.27820745);
vec3 _e36 = c_1;
vec4 _e39 = _group_0_binding_0_fs.accent;
c_1 = (_e36 + ((mix(_e39.xyz, vec3(1.0), 0.7) * lisse(0.86, 0.93, dot(d, key))) * 3.2));
vec3 _e53 = c_1;
vec4 _e56 = _group_0_binding_0_fs.accent;
float _e66 = _group_0_binding_0_fs.level1_.y;
c_1 = (_e53 + ((_e56.xyz * lisse(0.78, 0.95, dot(d, side))) * (0.7 + (1.4 * _e66))));
vec3 _e73 = c_1;
vec4 _e76 = _group_0_binding_0_fs.second;
float _e90 = _group_0_binding_0_fs.level1_.x;
c_1 = (_e73 + ((_e76.xyz * lisse(0.75, 0.98, dot(d, vec3(0.75, 0.05, -0.65)))) * (0.8 + _e90)));
float strip = (lisse(0.93, 1.0, sin((a_2 * 6.0))) * exp(-(pow(((d.y - 0.25) * 3.0), 2.0))));
vec3 _e111 = c_1;
vec4 _e114 = _group_0_binding_0_fs.accent;
return (_e111 + ((mix(_e114.xyz, vec3(1.0), 0.5) * strip) * 0.8));
}
vec3 matter(vec3 at, vec3 n_2, vec3 albedo, float metal, float rough_1, vec3 l_1, vec3 light) {
vec4 _e9 = _group_0_binding_0_fs.eye;
vec3 v_1 = normalize((_e9.xyz - at));
vec3 f0_1 = mix(vec3(0.04), albedo, metal);
float nl_1 = max(dot(n_2, l_1), 0.0);
vec3 r = reflect(-(v_1), n_2);
vec3 fresnel = (f0_1 + ((max(vec3((1.0 - rough_1)), f0_1) - f0_1) * pow((1.0 - max(dot(n_2, v_1), 0.0)), 5.0)));
vec3 _e41 = around();
vec3 _e50 = shine(n_2, v_1, l_1, rough_1, f0_1);
vec3 _e53 = sky(r);
vec3 _e54 = around();
return ((((albedo * (1.0 - metal)) * (((light * nl_1) * 0.32) + (_e41 * (0.65 + (0.35 * n_2.y))))) + (_e50 * light)) + ((fresnel * mix(_e53, _e54, rough_1)) * (1.0 - (0.5 * rough_1))));
}
void main() {
Point in_ = Point(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3, _vs2fs_location4);
vec3 n = vec3(0.0);
bool local = false;
vec3 c = vec3(0.0);
vec3 l_3 = vec3(0.55700666, 0.6582806, 0.5063697);
vec4 _e7 = _group_0_binding_0_fs.accent;
vec3 light_1 = (mix(_e7.xyz, vec3(1.0), 0.7) * 3.5);
float k_6 = in_.tone.x;
int _e17 = variant();
vec4 _e20 = _group_0_binding_0_fs.eye;
vec3 eye = normalize((_e20.xyz - in_.at));
n = normalize(in_.n);
vec3 _e28 = n;
if ((dot(_e28, eye) < 0.0)) {
local = (_e17 != 1);
} else {
local = false;
}
bool _e37 = local;
if (_e37) {
vec3 _e38 = n;
n = -(_e38);
}
if ((_e17 == 1)) {
float r_1 = (0.06 + (1.62 * in_.uv.y));
float a_3 = in_.uv.x;
float label = lisse(0.52, 0.51, r_1);
float e = abs(((fract((a_3 * 2.0)) * 2.0) - 1.0));
float _e70 = past(((1.62 - r_1) * 70.0), (0.02 + (0.9 * e)));
float fine = (0.5 + (0.5 * sin((r_1 * 420.0))));
vec3 t_1 = normalize(vec3(-(in_.at.z), 0.0, in_.at.x));
vec3 hv = normalize((eye + l_3));
float sheen = pow(max((1.0 - pow(dot(t_1, hv), 2.0)), 0.0), 24.0);
vec3 _e98 = n;
vec4 _e103 = _group_0_binding_0_fs.back;
vec3 _e110 = matter(in_.at, _e98, (vec3(0.018) + (_e103.xyz * 0.05)), 0.1, 0.3, l_3, light_1);
vec3 _e113 = vivid(r_1);
vec3 _e124 = vivid(_e70);
vec3 black = ((_e110 + (((vec3(0.35) + (_e113 * 0.5)) * sheen) * (0.16 + (0.22 * fine)))) + ((_e124 * lisse(0.5, 1.0, _e70)) * (0.35 + (0.65 * fine))));
float part = floor((a_3 * 12.0));
float _e139 = note(int(part));
vec3 _e141 = n;
vec4 _e144 = _group_0_binding_0_fs.accent;
vec4 _e148 = _group_0_binding_0_fs.second;
vec3 _e157 = matter(in_.at, _e141, (mix(_e144.xyz, _e148.xyz, step(0.34, r_1)) * 0.8), 0.0, 0.6, l_3, light_1);
vec4 _e173 = _group_0_binding_0_fs.accent;
vec3 paper = ((_e157 * (0.6 + (0.4 * lisse(0.02, 0.0, (abs((r_1 - 0.43)) - 0.008))))) + (((_e173.xyz * _e139) * lisse(0.03, 0.02, abs((r_1 - 0.43)))) * 1.8));
c = mix(black, paper, label);
if ((r_1 < 0.085)) {
c = vec3(0.02);
}
} else {
if ((_e17 == 2)) {
int part_1 = int(floor((in_.uv.x * 12.0)));
float _e199 = note(part_1);
vec3 _e205 = vivid(fract((in_.uv.x * 3.0)));
float _e206 = keyhue();
vec3 _e212 = hue(fract((_e206 + (float(part_1) / 12.0))));
vec3 col = mix(_e205, _e212, 0.25);
vec3 _e216 = n;
float _e225 = _group_0_binding_0_fs.track.w;
vec3 _e230 = matter(in_.at, _e216, mix(col, vec3(0.9), 0.15), 0.9, (0.2 + (0.25 * _e225)), l_3, light_1);
vec3 _e233 = n;
c = (_e230 + (((col * _e199) * _e199) * (0.25 + (1.5 * pow((1.0 - max(dot(_e233, eye), 0.0)), 2.0)))));
} else {
float r_2 = in_.mix_.x;
float hot = lisse(1.0, 1.75, r_2);
vec3 _e252 = vivid(hot);
vec3 _e253 = n;
float rim = pow((1.0 - max(dot(_e253, eye), 0.0)), 3.0);
vec3 _e262 = n;
float _e271 = _group_0_binding_0_fs.onset.w;
vec3 _e275 = matter(in_.at, _e262, mix(_e252, vec3(0.85), 0.12), 0.75, mix(0.38, 0.14, _e271), l_3, light_1);
vec4 _e282 = _group_0_binding_0_fs.accent;
float _e287 = _group_0_binding_0_fs.beat;
c = ((_e275 + ((_e252 * hot) * 1.6)) + ((_e282.xyz * rim) * (0.35 + (1.2 * _e287))));
}
}
if ((k_6 > 0.5)) {
float sink = exp((-((LOW - in_.at.y)) * 1.1));
vec3 _e304 = c;
c = (_e304 * (0.34 * sink));
if ((in_.at.y > LOW)) {
discard;
}
}
vec3 _e312 = c;
_fs2p_location0 = vec4(_e312, 1.0);
return;
}
