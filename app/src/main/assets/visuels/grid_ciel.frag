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
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
uniform highp sampler2D _group_1_binding_1_fs;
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
vec2 i_2 = floor(p_1);
vec2 f = fract(p_1);
vec2 s = ((f * f) * (vec2(3.0) - (2.0 * f)));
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
vec4 cell(uint i_1) {
uint w = uvec2(textureSize(_group_1_binding_1_fs, 0).xy).x;
vec4 _e9 = texelFetch(_group_1_binding_1_fs, ivec2(uvec2((i_1 % w), (i_1 / w))), 0);
return _e9;
}
float told(int age, int b) {
float _e5 = _group_0_binding_0_fs.ground.x;
int row = (int(_e5) - min(max(age, 0), 126));
int at = (((row % PAST) + PAST) % PAST);
int k = min(max(b, 0), 63);
vec4 _e26 = cell(uint(((at * 16) + (k / 4))));
return _e26[uint((k % 4))];
}
float past(float age_1, float x) {
float _e5 = _group_0_binding_0_fs.ground.y;
float a_1 = max((age_1 + _e5), 0.0);
int i_3 = int(floor(a_1));
float b_1 = (clamp(x, 0.0, 1.0) * 63.0);
int k_1 = int(floor(b_1));
float _e18 = told(i_3, k_1);
float _e21 = told(i_3, (k_1 + 1));
float _e26 = told((i_3 + 1), k_1);
float _e31 = told((i_3 + 1), (k_1 + 1));
return mix(mix(_e18, _e21, fract(b_1)), mix(_e26, _e31, fract(b_1)), fract(a_1));
}
vec3 vivid(float t) {
float k_2 = clamp(t, 0.0, 1.0);
vec4 _e6 = _group_0_binding_0_fs.second;
vec4 _e10 = _group_0_binding_0_fs.accent;
vec3 c_2 = mix(_e6.xyz, _e10.xyz, k_2);
float l = dot(c_2, vec3(0.3, 0.59, 0.11));
return max(mix(vec3(l), c_2, (1.0 + ((3.2 * k_2) * (1.0 - k_2)))), vec3(0.0));
}
vec3 sky(vec3 d) {
vec3 c = vec3(0.0);
float up = d.y;
float _e14 = _group_0_binding_0_fs.time;
float _e19 = fbm((((d.xz * 1.9) + vec2((d.y * 2.0), -(d.y))) + vec2((_e14 * 0.03))));
vec4 _e22 = _group_0_binding_0_fs.back;
vec4 _e28 = _group_0_binding_0_fs.second;
c = mix((_e22.xyz * 0.3), (_e28.xyz * 0.1), _e19);
vec3 _e34 = c;
vec4 _e37 = _group_0_binding_0_fs.second;
vec4 _e41 = _group_0_binding_0_fs.accent;
float _e58 = _group_0_binding_0_fs.level1_.x;
c = (_e34 + ((mix(_e37.xyz, _e41.xyz, (0.5 + (0.5 * d.x))) * exp((-(abs(up)) * 7.0))) * (0.1 + (0.22 * _e58))));
float lamp = (lisse(0.93, 0.99, dot(d, vec3(0.44376016, 0.8320503, 0.33282015))) + lisse(0.95, 0.99, dot(d, vec3(-0.6469967, 0.5391639, -0.5391639))));
vec3 _e82 = c;
vec4 _e85 = _group_0_binding_0_fs.accent;
return (_e82 + ((mix(_e85.xyz, vec3(1.0), 0.6) * lamp) * 1.1));
}
vec3 behind(vec3 d_1) {
vec3 c_1 = vec3(0.0);
bool local = false;
vec3 _e1 = sky(d_1);
c_1 = _e1;
int _e3 = variant();
if (!((_e3 != 2))) {
local = (d_1.y > -0.01);
} else {
local = true;
}
bool _e13 = local;
if (_e13) {
vec3 _e14 = c_1;
return _e14;
}
vec4 _e17 = _group_0_binding_0_fs.eye;
float _e23 = _group_0_binding_0_fs.eye.y;
vec2 p_3 = (_e17.xz - ((d_1.xz * _e23) / vec2(d_1.y)));
float r = length((p_3 / vec2(1.15, 1.0)));
if ((r > 12.0)) {
vec3 _e36 = c_1;
return _e36;
}
float a_2 = (abs(atan(p_3.y, p_3.x)) / 3.14159);
float _e51 = past(((11.0 - r) * 5.0), (0.05 + (0.4 * a_2)));
float line = lisse(0.1, 0.0, (abs((fract((r * 1.5)) - 0.5)) - 0.02));
vec3 _e63 = c_1;
vec3 _e68 = vivid((r / 11.0));
vec4 _e79 = _group_0_binding_0_fs.accent;
float _e88 = _group_0_binding_0_fs.beat;
return (((_e63 * 0.5) + (((_e68 * _e51) * _e51) * (0.1 + (0.9 * line)))) + ((_e79.xyz * exp((-(r) * 0.9))) * (0.15 + (0.8 * _e88))));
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
