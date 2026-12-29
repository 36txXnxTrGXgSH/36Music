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
const float NEAR = 0.1;
const float FAR = 400.0;
const int PAST = 128;
const uint GRAINS = 160000u;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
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
vec2 i_1 = floor(p_1);
vec2 f = fract(p_1);
vec2 s = ((f * f) * (vec2(3.0) - (2.0 * f)));
float _e10 = hash(i_1);
float _e15 = hash((i_1 + vec2(1.0, 0.0)));
float _e22 = hash((i_1 + vec2(0.0, 1.0)));
float _e27 = hash((i_1 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s.x), mix(_e22, _e27, s.x), s.y);
}
float fbm(vec2 q) {
vec2 p_2 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i = 0;
p_2 = q;
float _e9 = _group_0_binding_0_fs.shape.z;
int n_1 = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i;
i = (_e36 + 1);
}
loop_init = false;
int _e17 = i;
if ((_e17 < n_1)) {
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
vec3 c_1 = mix(_e6.xyz, _e10.xyz, k_3);
float l = dot(c_1, vec3(0.3, 0.59, 0.11));
return max(mix(vec3(l), c_1, (1.0 + ((3.2 * k_3) * (1.0 - k_3)))), vec3(0.0));
}
vec2 seeded(float k_1) {
float _e1 = luck(k_1);
float _e4 = luck((k_1 + 9.0));
return (vec2(_e1, _e4) * 400.0);
}
vec3 sky(vec3 d) {
vec3 c = vec3(0.0);
vec2 n = vec2(0.0);
int k_2 = 0;
vec4 _e3 = _group_0_binding_0_fs.back;
vec4 _e16 = _group_0_binding_0_fs.second;
float _e32 = _group_0_binding_0_fs.time;
float _e37 = fbm((((d.xz * 2.2) + vec2((d.y * 2.0), -(d.y))) + vec2((_e32 * 0.02))));
float _e42 = _group_0_binding_0_fs.level1_.x;
c = ((_e3.xyz * (0.22 + (0.25 * lisse(-0.4, 0.8, d.y)))) + (((_e16.xyz * 0.05) * _e37) * (0.5 + _e42)));
int _e48 = variant();
if ((_e48 == 2)) {
vec2 q_2 = ((d.xz * 1.5) + vec2((d.y * 1.9), (-(d.y) * 1.1)));
vec2 _e66 = seeded(9.0);
float _e68 = fbm(((q_2 * 1.6) + _e66));
float arm = exp((-(pow(((d.y * 1.7) + (0.5 * d.x)), 2.0)) * 5.0));
vec3 _e82 = c;
vec3 _e85 = vivid(_e68);
float _e93 = _group_0_binding_0_fs.level1_.x;
return ((_e82 * 0.6) + (((_e85 * pow(_e68, 3.0)) * arm) * (0.55 + (0.7 * _e93))));
}
int _e100 = variant();
if ((_e100 != 0)) {
vec3 _e103 = c;
return _e103;
}
vec3 _e104 = c;
vec4 _e107 = _group_0_binding_0_fs.second;
c = (_e104 + ((_e107.xyz * 0.1) * exp((-(abs(d.y)) * 5.0))));
if ((d.y > -0.004)) {
vec3 _e122 = c;
return _e122;
}
float _e126 = _group_0_binding_0_fs.eye.y;
float t_1 = (-(_e126) / d.y);
vec4 _e132 = _group_0_binding_0_fs.eye;
vec2 p_3 = (_e132.xz + (d.xz * t_1));
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e229 = k_2;
k_2 = (_e229 + 1);
}
loop_init_1 = false;
int _e142 = k_2;
if ((_e142 < 2)) {
} else {
break;
}
{
int _e145 = k_2;
int _e152 = k_2;
vec2 q_3 = ((p_3 * (0.8 + (0.5 * float(_e145)))) + vec2((float(_e152) * 5.3)));
vec2 id = floor(q_3);
int _e161 = k_2;
float _e167 = hash(((id * 1.3) + vec2((float(_e161) * 9.0))));
float _e170 = _group_0_binding_0_fs.time;
float beat = ((_e170 * (0.8 + (0.7 * _e167))) + (_e167 * 9.0));
float r = length((fract(q_3) - vec2(0.5)));
float age = fract(beat);
float _e206 = hash((id + vec2(floor(beat))));
float _e210 = _group_0_binding_0_fs.level1_.z;
float w = (((sin(((r - (age * 0.5)) * 55.0)) * exp((-(abs((r - (age * 0.5)))) * 22.0))) * (1.0 - age)) * step(_e206, (0.25 + (0.75 * _e210))));
vec2 _e217 = n;
n = (_e217 + (normalize(((fract(q_3) - vec2(0.5)) + vec2(0.0001))) * w));
}
}
float _e232 = n.x;
float _e236 = n.y;
vec3 up = normalize(vec3((_e232 * 0.5), 1.0, (_e236 * 0.5)));
vec3 r_1 = reflect(d, up);
vec3 _e251 = vivid((0.5 + (0.5 * sin((p_3.x * 0.4)))));
float _e257 = _group_0_binding_0_fs.time;
float _e283 = _group_0_binding_0_fs.level1_.x;
vec3 lamp = (((_e251 * exp((-(pow(((r_1.x * 2.0) + (0.4 * sin((_e257 * 0.2)))), 2.0)) * 4.0))) * exp((-(abs((r_1.y - 0.22))) * 7.0))) * (0.3 + (1.1 * _e283)));
vec3 _e289 = c;
vec4 _e292 = _group_0_binding_0_fs.back;
vec4 _e299 = _group_0_binding_0_fs.accent;
vec2 _e305 = n;
return mix(_e289, (((_e292.xyz * 0.1) + lamp) + ((mix(_e299.xyz, vec3(1.0), 0.4) * length(_e305)) * 0.35)), exp((-(t_1) * 0.03)));
}
vec3 behind(vec3 d_1) {
vec3 _e1 = sky(d_1);
return _e1;
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec2 q_4 = vec2(((in_.uv.x * 2.0) - 1.0), (1.0 - (in_.uv.y * 2.0)));
vec4 _e16 = _group_0_binding_0_fs.ahead;
vec4 _e20 = _group_0_binding_0_fs.side;
vec4 _e27 = _group_0_binding_0_fs.up;
vec3 _e33 = behind(normalize(((_e16.xyz + (_e20.xyz * q_4.x)) + (_e27.xyz * q_4.y))));
_fs2p_location0 = vec4(_e33, 1.0);
return;
}
