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
const int W = 192;
const int D = 256;
const float CELL = 0.55;
const int BLOCK = 5;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
smooth in vec3 _vs2fs_location0;
smooth in vec3 _vs2fs_location1;
smooth in vec2 _vs2fs_location2;
flat in vec4 _vs2fs_location3;
smooth in vec4 _vs2fs_location4;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f = (clamp(x, 0.0, 1.0) * 63.0);
uint i_1 = uint(f);
uint j = min((i_1 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_1 / 4u)][(i_1 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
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
vec2 i_2 = floor(p_1);
vec2 f_1 = fract(p_1);
vec2 s = ((f_1 * f_1) * (vec2(3.0) - (2.0 * f_1)));
float _e10 = hash(i_2);
float _e15 = hash((i_2 + vec2(1.0, 0.0)));
float _e22 = hash((i_2 + vec2(0.0, 1.0)));
float _e27 = hash((i_2 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s.x), mix(_e22, _e27, s.x), s.y);
}
float fbm(vec2 q) {
vec2 p_2 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i = 0;
p_2 = q;
float _e9 = _group_0_binding_0_fs.shape.z;
int n_3 = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i;
i = (_e36 + 1);
}
loop_init = false;
int _e17 = i;
if ((_e17 < n_3)) {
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
int variant() {
float _e3 = _group_0_binding_0_fs.look.x;
return int((_e3 + 0.5));
}
float luck(float k) {
float _e4 = _group_0_binding_0_fs.track.x;
float _e13 = hash(vec2(((_e4 * 61.0) + k), ((k * 3.0) + 1.0)));
return _e13;
}
vec3 vivid(float t) {
float k_3 = clamp(t, 0.0, 1.0);
vec4 _e6 = _group_0_binding_0_fs.second;
vec4 _e10 = _group_0_binding_0_fs.accent;
vec3 c_3 = mix(_e6.xyz, _e10.xyz, k_3);
float l_2 = dot(c_3, vec3(0.3, 0.59, 0.11));
return max(mix(vec3(l_2), c_3, (1.0 + ((3.2 * k_3) * (1.0 - k_3)))), vec3(0.0));
}
vec2 seeded(float k_1) {
float _e1 = luck(k_1);
float _e4 = luck((k_1 + 9.0));
return (vec2(_e1, _e4) * 400.0);
}
vec3 shine(vec3 n_1, vec3 v_1, vec3 l, float rough, vec3 f0_) {
vec3 h_1 = normalize((v_1 + l));
float a_1 = (rough * rough);
float nh = max(dot(n_1, h_1), 0.0);
float d_1 = (((nh * nh) * ((a_1 * a_1) - 1.0)) + 1.0);
float nl = max(dot(n_1, l), 0.0);
float nv = max(dot(n_1, v_1), 0.02);
float k_4 = (((rough + 1.0) * (rough + 1.0)) / 8.0);
float g = (1.0 / (((nl * (1.0 - k_4)) + k_4) * ((nv * (1.0 - k_4)) + k_4)));
return ((((((a_1 * a_1) / ((3.14159 * d_1) * d_1)) * g) * (f0_ + ((vec3(1.0) - f0_) * pow((1.0 - max(dot(h_1, v_1), 0.0)), 5.0)))) * 0.25) * nl);
}
vec3 around() {
vec4 _e2 = _group_0_binding_0_fs.back;
vec4 _e6 = _group_0_binding_0_fs.second;
return (mix(_e2.xyz, _e6.xyz, 0.35) * 0.55);
}
vec3 sun() {
float _e1 = luck(3.0);
float a_2 = ((_e1 - 0.5) * 0.9);
float _e8 = luck(4.0);
return normalize(vec3(sin(a_2), (0.1 + (0.16 * _e8)), -(cos(a_2))));
}
vec3 sky(vec3 d) {
vec3 c_1 = vec3(0.0);
vec3 _e1 = sun();
float up = max(d.y, 0.0);
float toward = max(dot(d, _e1), 0.0);
int _e8 = variant();
vec4 _e11 = _group_0_binding_0_fs.second;
vec4 _e15 = _group_0_binding_0_fs.accent;
vec3 low = mix(_e11.xyz, _e15.xyz, pow(toward, 3.0));
float _e23 = _group_0_binding_0_fs.level1_.x;
vec4 _e31 = _group_0_binding_0_fs.back;
vec4 _e37 = _group_0_binding_0_fs.second;
c_1 = mix((low * (0.45 + (0.35 * _e23))), ((_e31.xyz * 0.55) + (_e37.xyz * 0.04)), (1.0 - exp((-(up) * 5.5))));
vec3 _e50 = c_1;
vec4 _e53 = _group_0_binding_0_fs.accent;
float _e75 = _group_0_binding_0_fs.beat;
c_1 = (_e50 + (mix(_e53.xyz, vec3(1.0, 0.86, 0.62), 0.6) * (((lisse(0.99925, 0.99965, toward) * 9.0) + (pow(toward, 420.0) * 1.6)) + (pow(toward, 28.0) * (0.2 + (0.25 * _e75))))));
vec2 g_1 = (d.xz / vec2((up + 0.12)));
vec2 _e92 = seeded(5.0);
float _e96 = _group_0_binding_0_fs.time;
float _e101 = fbm((((g_1 * 0.9) + _e92) + vec2((_e96 * 0.01))));
vec3 _e102 = c_1;
c_1 = (_e102 + (((low * lisse(0.48, 0.85, _e101)) * 0.35) * lisse(0.0, 0.1, up)));
vec3 cell = floor((d * 190.0));
float _e125 = hash(((cell.xy * 1.3) + vec2((cell.z * 7.1))));
vec3 _e126 = c_1;
float _e137 = _group_0_binding_0_fs.level2_[1].z;
c_1 = (_e126 + vec3(((step(0.9972, _e125) * lisse(0.08, 0.4, up)) * (0.5 + (0.7 * _e137)))));
if ((_e8 == 2)) {
vec3 _e147 = c_1;
vec4 _e150 = _group_0_binding_0_fs.back;
c_1 = mix(_e147, (_e150.xyz * 0.35), 0.45);
}
vec3 _e156 = c_1;
return _e156;
}
vec3 matter(vec3 at, vec3 n_2, vec3 albedo_1, float metal, float rough_1, vec3 l_1, vec3 light) {
vec4 _e9 = _group_0_binding_0_fs.eye;
vec3 v_2 = normalize((_e9.xyz - at));
vec3 f0_1 = mix(vec3(0.04), albedo_1, metal);
float nl_1 = max(dot(n_2, l_1), 0.0);
vec3 r_1 = reflect(-(v_2), n_2);
vec3 fresnel = (f0_1 + ((max(vec3((1.0 - rough_1)), f0_1) - f0_1) * pow((1.0 - max(dot(n_2, v_2), 0.0)), 5.0)));
vec3 _e41 = around();
vec3 _e50 = shine(n_2, v_2, l_1, rough_1, f0_1);
vec3 _e53 = sky(r_1);
vec3 _e54 = around();
return ((((albedo_1 * (1.0 - metal)) * (((light * nl_1) * 0.32) + (_e41 * (0.65 + (0.35 * n_2.y))))) + (_e50 * light)) + ((fresnel * mix(_e53, _e54, rough_1)) * (1.0 - (0.5 * rough_1))));
}
vec3 mist(vec3 c_2, vec3 at_1, float k_2) {
vec4 _e5 = _group_0_binding_0_fs.eye;
vec3 way = (at_1 - _e5.xyz);
float d_2 = length(way);
vec3 flat_ = normalize(vec3(way.x, ((max(way.y, 0.0) * 0.4) + (0.02 * d_2)), way.z));
vec3 _e21 = sky(flat_);
return mix(_e21, c_2, exp(-(pow((d_2 * k_2), 1.5))));
}
float wave_ring(vec3 at_2) {
float d_3 = length(at_2.xz);
float _e6 = _group_0_binding_0_fs.shape.w;
float _e19 = _group_0_binding_0_fs.shape.w;
return (exp(-(pow(((d_3 - (_e6 * 70.0)) * 0.22), 2.0))) * exp((-(_e19) * 2.2)));
}
void main() {
Point in_ = Point(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3, _vs2fs_location4);
vec3 n = vec3(0.0);
vec3 c = vec3(0.0);
bool local = false;
vec3 r = vec3(0.0);
vec3 albedo = vec3(0.0);
vec3 _e1 = sun();
vec4 _e4 = _group_0_binding_0_fs.accent;
vec3 light_1 = (mix(_e4.xyz, vec3(1.0, 0.9, 0.75), 0.6) * 4.5);
n = normalize(in_.n);
float _e19 = wave_ring(in_.at);
int _e20 = variant();
if ((_e20 == 2)) {
if ((in_.tone.w > 0.5)) {
vec2 e = abs((abs(in_.uv) - vec2(1.375)));
float near = exp((-(min(e.x, e.y)) * 22.0));
vec4 _e42 = _group_0_binding_0_fs.back;
vec3 _e52 = vivid((0.5 + (in_.at.x * 0.02)));
float _e60 = _group_0_binding_0_fs.beat;
c = ((_e42.xyz * 0.1) + ((_e52 * near) * ((0.35 + (2.4 * _e19)) + (0.4 * _e60))));
float lane = (lisse(0.1, 0.03, abs(in_.at.x)) * step(0.5, fract(((in_.uv.y + 1.375) * 0.73))));
vec3 _e82 = c;
vec4 _e85 = _group_0_binding_0_fs.accent;
c = (_e82 + ((_e85.xyz * lane) * 1.6));
vec3 _e91 = c;
vec3 _e94 = mist(_e91, in_.at, 0.0135);
_fs2p_location0 = vec4(_e94, 1.0);
return;
}
float w = in_.mix_.y;
float e_1 = min((0.5 - abs(in_.uv.x)), ((abs(in_.n.y) > 0.5) ? (0.5 - abs((in_.uv.y - 0.5))) : (min(in_.mix_.x, (in_.tone.x - in_.mix_.x)) / w)));
float _e127 = fwidth(e_1);
float px = (_e127 + 0.004);
float edge = (1.0 - lisse(0.012, (0.012 + (px * 1.6)), e_1));
vec3 _e140 = vivid(in_.tone.z);
float floor_ = (in_.mix_.x * 2.2);
float lit = (step((in_.mix_.x / in_.tone.x), in_.tone.y) * step(abs(in_.n.y), 0.5));
float rows = (lisse(0.35, 0.5, abs((fract(floor_) - 0.5))) * lit);
float _e179 = hash(vec2((floor((in_.uv.x * 7.0)) + (in_.tone.z * 90.0)), floor(floor_)));
float win = ((step(0.5, _e179) * step(0.22, ((abs((fract((in_.uv.x * 7.0)) - 0.5)) * -1.0) + 0.5))) * step(abs(in_.n.y), 0.5));
vec3 _e204 = n;
vec4 _e207 = _group_0_binding_0_fs.back;
vec3 _e218 = matter(in_.at, _e204, ((_e207.xyz * 0.5) + vec3(0.012)), 0.2, 0.35, _e1, (light_1 * 0.25));
c = (((_e218 + ((_e140 * edge) * ((0.9 + (2.6 * in_.tone.y)) + (2.0 * _e19)))) + (((_e140 * rows) * 0.3) * (0.3 + in_.tone.y))) + (((mix(_e140, vec3(1.0, 0.85, 0.6), 0.5) * win) * lit) * 0.55));
vec3 _e251 = c;
vec3 _e254 = mist(_e251, in_.at, 0.0125);
_fs2p_location0 = vec4(_e254, 1.0);
return;
}
if ((_e20 == 1)) {
local = (in_.at.y > (in_.mix_.x + 0.02));
} else {
local = false;
}
bool _e269 = local;
if (_e269) {
vec2 q_2 = in_.uv;
float t_1 = _group_0_binding_0_fs.time;
float _e278 = _group_0_binding_0_fs.level1_.z;
float fine = ((0.045 * (0.35 + (1.4 * _e278))) * exp((-(length(in_.at.xz)) * 0.03)));
float _e302 = noise(((q_2 * 2.3) + vec2(((t_1 * 0.8) + 0.05), (t_1 * 0.5))));
float _e312 = noise(((q_2 * 2.3) + vec2(((t_1 * 0.8) - 0.05), (t_1 * 0.5))));
float dx = (_e302 - _e312);
float _e323 = noise(((q_2 * 2.3) + vec2((t_1 * 0.8), ((t_1 * 0.5) + 0.05))));
float _e333 = noise(((q_2 * 2.3) + vec2((t_1 * 0.8), ((t_1 * 0.5) - 0.05))));
float dz = (_e323 - _e333);
vec3 _e335 = n;
n = normalize((_e335 + ((vec3(dx, 0.0, dz) * fine) * 60.0)));
vec4 _e345 = _group_0_binding_0_fs.eye;
vec3 eye = normalize((_e345.xyz - in_.at));
vec3 _e350 = n;
float f_2 = (0.03 + (0.97 * pow((1.0 - max(dot(_e350, eye), 0.0)), 5.0)));
vec3 _e363 = n;
r = reflect(-(eye), _e363);
float _e368 = r.y;
r.y = abs(_e368);
vec4 _e372 = _group_0_binding_0_fs.back;
vec4 _e378 = _group_0_binding_0_fs.second;
vec3 deep = mix((_e372.xyz * 0.35), (_e378.xyz * 0.45), clamp((0.35 + (in_.at.y * 0.6)), 0.0, 1.0));
float _e393 = n.y;
vec3 _e399 = r;
vec3 _e401 = sky(normalize(_e399));
vec3 _e408 = r;
c = (((deep * (0.5 + (0.5 * _e393))) + ((_e401 * f_2) * 1.15)) + ((light_1 * 2.2) * pow(max(dot(normalize(_e408), _e1), 0.0), 260.0)));
float shore = (exp((-(max((in_.at.y - in_.mix_.x), 0.0)) * 3.2)) + (lisse(0.55, 1.0, (in_.at.y + 0.35)) * 0.4));
vec3 _e438 = c;
vec4 _e441 = _group_0_binding_0_fs.accent;
float _e454 = noise(((q_2 * 3.0) + vec2((t_1 * 0.4))));
c = (_e438 + (((mix(_e441.xyz, vec3(1.0), 0.6) * shore) * lisse(0.35, 0.75, _e454)) * 0.55));
vec3 _e462 = c;
vec4 _e465 = _group_0_binding_0_fs.accent;
c = (_e462 + ((_e465.xyz * _e19) * 0.5));
vec3 _e471 = c;
vec3 _e474 = mist(_e471, in_.at, 0.0115);
_fs2p_location0 = vec4(_e474, 1.0);
return;
}
float _e478 = n.y;
float steep = (1.0 - _e478);
float _e484 = noise((in_.uv * 3.1));
float _e490 = noise((in_.uv * 9.0));
float grain = ((_e484 * 0.6) + (_e490 * 0.4));
float h_2 = in_.at.y;
vec4 _e498 = _group_0_binding_0_fs.back;
vec4 _e507 = _group_0_binding_0_fs.second;
vec3 rock = (mix(((_e498.xyz * 1.2) + vec3(0.03)), (_e507.xyz * 0.55), (0.35 + (0.4 * in_.mix_.z))) * (0.55 + (0.7 * grain)));
vec4 _e525 = _group_0_binding_0_fs.second;
vec4 _e529 = _group_0_binding_0_fs.back;
vec3 grass = (mix(_e525.xyz, _e529.xyz, 0.55) * (0.5 + (0.6 * grain)));
vec4 _e544 = _group_0_binding_0_fs.accent;
vec3 snow = mix(vec3(0.92, 0.95, 1.0), _e544.xyz, 0.1);
float line = ((_e20 == 1) ? 3.4 : 7.0);
float cap = (lisse(line, (line + 2.5), ((h_2 + (grain * 2.0)) - (steep * 4.0))) * lisse(0.62, 0.38, steep));
albedo = mix(grass, rock, lisse(0.18, 0.42, (steep + (0.12 * grain))));
if ((_e20 == 1)) {
vec3 _e580 = albedo;
albedo = mix(vec3(0.62, 0.52, 0.38), _e580, lisse(0.2, 1.3, (h_2 + (0.4 * grain))));
}
vec3 _e588 = albedo;
albedo = mix(_e588, snow, cap);
vec3 _e591 = n;
vec3 _e592 = albedo;
vec3 _e597 = matter(in_.at, _e591, _e592, 0.0, mix(0.85, 0.45, cap), _e1, light_1);
c = (_e597 * clamp((1.0 - (in_.mix_.w * 0.35)), 0.35, 1.2));
float level = (h_2 * 1.4);
float f_3 = abs((fract(level) - 0.5));
float w_1 = fwidth(level);
float line_1 = (lisse((0.5 - (w_1 * 1.6)), 0.5, f_3) * lisse(0.9, 0.3, w_1));
vec3 _e625 = c;
vec3 _e628 = vivid(in_.mix_.y);
float _e636 = band(in_.mix_.z);
c = (_e625 + (((_e628 * line_1) * ((0.05 + ((1.5 * in_.mix_.y) * _e636)) + (2.2 * _e19))) * (1.0 - (0.6 * cap))));
vec3 _e650 = c;
vec4 _e653 = _group_0_binding_0_fs.accent;
c = (_e650 + ((_e653.xyz * _e19) * 0.22));
vec3 _e659 = c;
vec3 _e662 = mist(_e659, in_.at, 0.0115);
_fs2p_location0 = vec4(_e662, 1.0);
return;
}
