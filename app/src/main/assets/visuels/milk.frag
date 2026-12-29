#version 300 es
precision highp float;
precision highp int;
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
uniform highp sampler2D _group_1_binding_0_fs;
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f = (clamp(x, 0.0, 1.0) * 63.0);
uint i_1 = uint(f);
uint j = min((i_1 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_1 / 4u)][(i_1 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f));
}
float wave(float x_1) {
float f_1 = (clamp(x_1, 0.0, 1.0) * 255.0);
uint i_2 = uint(f_1);
uint j_1 = min((i_2 + 1u), 255u);
float _e19 = _group_0_binding_0_fs.wave[(i_2 / 4u)][(i_2 % 4u)];
float _e28 = _group_0_binding_0_fs.wave[(j_1 / 4u)][(j_1 % 4u)];
return mix(_e19, _e28, fract(f_1));
}
float hash(vec2 p_1) {
uint h = 0u;
uvec2 q_2 = uvec2(ivec2(floor((p_1 * 16.0))));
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
float noise(vec2 p_2) {
vec2 i_3 = floor(p_2);
vec2 f_2 = fract(p_2);
vec2 s = ((f_2 * f_2) * (vec2(3.0) - (2.0 * f_2)));
float _e10 = hash(i_3);
float _e15 = hash((i_3 + vec2(1.0, 0.0)));
float _e22 = hash((i_3 + vec2(0.0, 1.0)));
float _e27 = hash((i_3 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s.x), mix(_e22, _e27, s.x), s.y);
}
float fbm(vec2 q_1) {
vec2 p_3 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i = 0;
p_3 = q_1;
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
vec2 _e21 = p_3;
float _e22 = noise(_e21);
v = (_e19 + (_e20 * _e22));
vec2 _e25 = p_3;
p_3 = ((_e25 * 2.03) + vec2(17.0, 9.0));
float _e32 = a;
a = (_e32 * 0.5);
}
}
float _e38 = v;
return _e38;
}
vec3 hue(float h_1) {
return clamp((abs(((fract(vec3(h_1, (h_1 + 0.6667), (h_1 + 0.3333))) * 6.0) - vec3(3.0))) - vec3(1.0)), vec3(0.0), vec3(1.0));
}
int variant() {
float _e3 = _group_0_binding_0_fs.look.x;
return int((_e3 + 0.5));
}
mat2x2 rot(float a_1) {
return mat2x2(vec2(cos(a_1), sin(a_1)), vec2(-(sin(a_1)), cos(a_1)));
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec2 p = vec2(0.0);
vec2 q = vec2(0.0);
vec3 c = vec3(0.0);
float _e4 = _group_0_binding_0_fs.size.x;
float _e8 = _group_0_binding_0_fs.size.y;
float ratio = (_e4 / _e8);
p = ((in_.uv - vec2(0.5)) * vec2(ratio, 1.0));
vec2 _e18 = p;
float r = length(_e18);
float _e22 = _group_0_binding_0_fs.time;
float program = (_e22 * 0.05);
float _e34 = _group_0_binding_0_fs.time;
float _e43 = _group_0_binding_0_fs.bass;
float spin = ((0.012 * sin((program * 1.7))) + ((0.01 * sin(((r * 5.0) - (_e34 * 0.4)))) * (0.4 + _e43)));
float _e50 = _group_0_binding_0_fs.bass;
float zoom = ((0.982 - (0.02 * _e50)) - (0.008 * sin(((program * 2.3) + (r * 3.0)))));
vec2 _e72 = p;
q = ((mat2x2(vec2(cos(spin), sin(spin)), vec2(-(sin(spin)), cos(spin))) * _e72) * zoom);
vec2 _e76 = q;
float _e78 = p.y;
float _e83 = _group_0_binding_0_fs.time;
float _e89 = p.x;
float _e94 = _group_0_binding_0_fs.time;
q = (_e76 + (0.0025 * vec2(sin(((_e78 * 9.0) + (_e83 * 0.7))), cos(((_e89 * 8.0) - (_e94 * 0.6))))));
int _e103 = variant();
if ((_e103 == 1)) {
float _e108 = _group_0_binding_0_fs.bass;
float turn = (0.035 + ((0.05 * _e108) * (1.0 - r)));
mat2x2 _e116 = rot(turn);
vec2 _e117 = p;
float _e121 = _group_0_binding_0_fs.beat;
q = ((_e116 * _e117) * (0.97 - (0.015 * _e121)));
} else {
if ((_e103 == 2)) {
vec2 _e129 = p;
float _e132 = _group_0_binding_0_fs.bass;
float _e139 = p.y;
float _e144 = _group_0_binding_0_fs.time;
float _e148 = p.x;
float _e153 = _group_0_binding_0_fs.time;
q = ((_e129 * (0.985 - (0.02 * _e132))) + (0.004 * vec2(sin(((_e139 * 22.0) + _e144)), cos(((_e148 * 22.0) + (_e153 * 0.8))))));
} else {
if ((_e103 == 3)) {
vec2 _e164 = p;
float _e169 = _group_0_binding_0_fs.time;
float _e174 = fbm(((_e164 * 3.0) + vec2((_e169 * 0.1))));
vec2 _e175 = p;
float _e184 = _group_0_binding_0_fs.time;
float _e189 = fbm((((_e175 * 3.0) + vec2(9.0, 4.0)) - vec2((_e184 * 0.08))));
vec2 n_1 = (vec2(_e174, _e189) - vec2(0.47));
vec2 _e194 = p;
float _e199 = _group_0_binding_0_fs.bass;
q = (((_e194 * 0.997) + (n_1 * (0.01 + (0.014 * _e199)))) + vec2(0.0, 0.0022));
}
}
}
vec2 _e212 = q;
vec4 _e220 = textureLod(_group_1_binding_0_fs, vec2(((_e212 / vec2(ratio, 1.0)) + vec2(0.5))), 0.0);
c = _e220.xyz;
vec3 _e223 = c;
c = max(((_e223 * 0.972) - vec3(0.0012)), vec3(0.0));
float _e234 = _group_0_binding_0_fs.time;
vec3 _e240 = hue(((_e234 * 0.031) + (r * 0.25)));
vec4 _e243 = _group_0_binding_0_fs.accent;
vec3 tint = mix(_e240, _e243.xyz, 0.45);
float _e249 = _group_0_binding_0_fs.time;
vec3 _e254 = hue(((_e249 * 0.031) + 0.45));
vec4 _e257 = _group_0_binding_0_fs.second;
vec3 other = mix(_e254, _e257.xyz, 0.45);
float shape = (0.5 + (0.5 * sin((program * 3.0))));
float _e270 = _group_0_binding_0_fs.time;
float turn_1 = (_e270 * 0.11);
vec2 _e281 = p;
vec2 s_1 = (mat2x2(vec2(cos(turn_1), sin(turn_1)), vec2(-(sin(turn_1)), cos(turn_1))) * _e281);
float _e291 = wave(clamp(((s_1.x / ratio) + 0.5), 0.0, 1.0));
float _e299 = _group_0_binding_0_fs.size.y;
float line = (abs((s_1.y - (_e291 * 0.32))) * _e299);
float angle = ((atan(s_1.y, s_1.x) / 6.28318) + 0.5);
float _e312 = _group_0_binding_0_fs.beat;
float _e316 = wave(angle);
float _e328 = _group_0_binding_0_fs.size.y;
float circle = (abs((((r - 0.2) - (0.05 * _e312)) - ((_e316 * 0.16) * sin((angle * 3.14159))))) * _e328);
vec3 _e330 = c;
c = (_e330 + (((tint * exp((-(line) * 0.55))) * shape) * 0.55));
vec3 _e340 = c;
c = (_e340 + (((other * exp((-(circle) * 0.55))) * (1.0 - shape)) * 0.65));
float _e355 = band(fract((angle * 2.0)));
vec3 _e356 = c;
float _e359 = _group_0_binding_0_fs.beat;
c = (_e356 + (((tint * _e359) * 0.1) * exp((-(abs(((r - 0.33) - (0.12 * _e355)))) * 60.0))));
vec3 _e375 = c;
_fs2p_location0 = vec4(min(_e375, vec3(2.2)), 1.0);
return;
}
