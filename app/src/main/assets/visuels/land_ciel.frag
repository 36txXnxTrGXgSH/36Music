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
const int W = 192;
const int D = 256;
const float CELL = 0.55;
const int BLOCK = 5;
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
int variant() {
float _e3 = _group_0_binding_0_fs.look.x;
return int((_e3 + 0.5));
}
float luck(float k) {
float _e4 = _group_0_binding_0_fs.track.x;
float _e13 = hash(vec2(((_e4 * 61.0) + k), ((k * 3.0) + 1.0)));
return _e13;
}
vec2 seeded(float k_1) {
float _e1 = luck(k_1);
float _e4 = luck((k_1 + 9.0));
return (vec2(_e1, _e4) * 400.0);
}
vec3 sun() {
float _e1 = luck(3.0);
float a_1 = ((_e1 - 0.5) * 0.9);
float _e8 = luck(4.0);
return normalize(vec3(sin(a_1), (0.1 + (0.16 * _e8)), -(cos(a_1))));
}
vec3 sky(vec3 d) {
vec3 c = vec3(0.0);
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
c = mix((low * (0.45 + (0.35 * _e23))), ((_e31.xyz * 0.55) + (_e37.xyz * 0.04)), (1.0 - exp((-(up) * 5.5))));
vec3 _e50 = c;
vec4 _e53 = _group_0_binding_0_fs.accent;
float _e75 = _group_0_binding_0_fs.beat;
c = (_e50 + (mix(_e53.xyz, vec3(1.0, 0.86, 0.62), 0.6) * (((lisse(0.99925, 0.99965, toward) * 9.0) + (pow(toward, 420.0) * 1.6)) + (pow(toward, 28.0) * (0.2 + (0.25 * _e75))))));
vec2 g = (d.xz / vec2((up + 0.12)));
vec2 _e92 = seeded(5.0);
float _e96 = _group_0_binding_0_fs.time;
float _e101 = fbm((((g * 0.9) + _e92) + vec2((_e96 * 0.01))));
vec3 _e102 = c;
c = (_e102 + (((low * lisse(0.48, 0.85, _e101)) * 0.35) * lisse(0.0, 0.1, up)));
vec3 cell = floor((d * 190.0));
float _e125 = hash(((cell.xy * 1.3) + vec2((cell.z * 7.1))));
vec3 _e126 = c;
float _e137 = _group_0_binding_0_fs.level2_[1].z;
c = (_e126 + vec3(((step(0.9972, _e125) * lisse(0.08, 0.4, up)) * (0.5 + (0.7 * _e137)))));
if ((_e8 == 2)) {
vec3 _e147 = c;
vec4 _e150 = _group_0_binding_0_fs.back;
c = mix(_e147, (_e150.xyz * 0.35), 0.45);
}
vec3 _e156 = c;
return _e156;
}
vec3 behind(vec3 d_1) {
vec3 _e1 = sky(d_1);
return _e1;
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec2 q_2 = vec2(((in_.uv.x * 2.0) - 1.0), (1.0 - (in_.uv.y * 2.0)));
vec4 _e16 = _group_0_binding_0_fs.ahead;
vec4 _e20 = _group_0_binding_0_fs.side;
vec4 _e27 = _group_0_binding_0_fs.up;
vec3 _e33 = behind(normalize(((_e16.xyz + (_e20.xyz * q_2.x)) + (_e27.xyz * q_2.y))));
_fs2p_location0 = vec4(_e33, 1.0);
return;
}
