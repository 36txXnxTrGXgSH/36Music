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
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
uniform highp sampler2D _group_1_binding_0_fs;
uniform highp sampler2D _group_1_binding_1_fs;
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float hash(vec2 p) {
uint h = 0u;
uvec2 q = uvec2(ivec2(floor((p * 16.0))));
h = ((q.x * 1597334677u) ^ (q.y * 3812015801u));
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
vec4 dither(vec3 c, vec2 uv) {
vec2 _e4 = _group_0_binding_0_fs.size;
float _e8 = _group_0_binding_0_fs.time;
float _e11 = hash(((uv * _e4) + vec2(_e8)));
return vec4((c + vec3(((_e11 - 0.5) / 255.0))), 1.0);
}
float ratio() {
float _e3 = _group_0_binding_0_fs.size.x;
float _e7 = _group_0_binding_0_fs.size.y;
return (_e3 / _e7);
}
float luma(vec3 c_1) {
return dot(c_1, vec3(0.3, 0.59, 0.11));
}
vec2 fold(vec2 uv_1) {
vec2 p_1 = vec2(0.0);
bool local = false;
bool local_1 = false;
p_1 = (uv_1 - vec2(0.5));
float _e8 = _group_0_binding_0_fs.shape.x;
int kind = int((_e8 + 0.5));
float _e13 = p_1.x;
float _e17 = _group_0_binding_0_fs.layer.z;
p_1.x = (_e13 - (_e17 * 0.5));
vec2 _e21 = p_1;
float _e25 = _group_0_binding_0_fs.layer.w;
p_1 = (_e21 / vec2(max(_e25, 0.05)));
if (!((kind == 1))) {
local = (kind == 3);
} else {
local = true;
}
bool _e38 = local;
if (_e38) {
float _e41 = p_1.x;
p_1.x = ((abs(_e41) * 2.0) - 0.5);
}
if (!((kind == 2))) {
local_1 = (kind == 3);
} else {
local_1 = true;
}
bool _e55 = local_1;
if (_e55) {
float _e58 = p_1.y;
p_1.y = (0.5 - (abs(_e58) * 2.0));
}
if ((kind == 4)) {
vec2 _e66 = p_1;
float _e67 = ratio();
vec2 q_1 = (_e66 * vec2(_e67, 1.0));
float a = (abs((fract(((atan(q_1.y, q_1.x) / 0.7853982) + 0.5)) - 0.5)) * 0.7853982);
float _e88 = ratio();
p_1 = ((length(q_1) * vec2(cos(a), sin(a))) / vec2(_e88, 1.0));
}
vec2 _e92 = p_1;
return (_e92 + vec2(0.5));
}
vec3 top(vec2 uv_2) {
vec2 _e3 = fold(uv_2);
vec4 _e5 = textureLod(_group_1_binding_1_fs, vec2(_e3), 0.0);
vec3 c_2 = _e5.xyz;
float _e13 = _group_0_binding_0_fs.shape.y;
return ((_e13 > 0.5) ? (vec3(1.0) - c_2) : c_2);
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec3 r = vec3(0.0);
float _e4 = _group_0_binding_0_fs.layer.x;
int kind_1 = int((_e4 + 0.5));
float o = _group_0_binding_0_fs.layer.y;
if ((kind_1 == 6)) {
vec2 _e16 = _group_0_binding_0_fs.size;
vec2 e = (vec2(6.0) / _e16);
vec3 _e25 = top((in_.uv + vec2(e.x, 0.0)));
float _e26 = luma(_e25);
vec3 _e32 = top((in_.uv - vec2(e.x, 0.0)));
float _e33 = luma(_e32);
vec3 _e40 = top((in_.uv + vec2(0.0, e.y)));
float _e41 = luma(_e40);
vec3 _e47 = top((in_.uv - vec2(0.0, e.y)));
float _e48 = luma(_e47);
vec2 d = vec2((_e26 - _e33), (_e41 - _e48));
vec2 push = ((d * o) * 0.22);
vec2 s = (push * 0.18);
vec4 _e62 = textureLod(_group_1_binding_0_fs, vec2(((in_.uv + push) + s)), 0.0);
vec4 _e69 = textureLod(_group_1_binding_0_fs, vec2((in_.uv + push)), 0.0);
vec4 _e77 = textureLod(_group_1_binding_0_fs, vec2(((in_.uv + push) - s)), 0.0);
_fs2p_location0 = vec4(_e62.x, _e69.y, _e77.z, 1.0);
return;
}
vec4 _e85 = textureLod(_group_1_binding_0_fs, vec2(in_.uv), 0.0);
vec3 b = _e85.xyz;
vec3 _e88 = top(in_.uv);
r = _e88;
switch(kind_1) {
case 1: {
r = (b + (_e88 * o));
break;
}
case 2: {
r = (vec3(1.0) - ((vec3(1.0) - b) * (vec3(1.0) - (_e88 * o))));
break;
}
case 3: {
r = (b * mix(vec3(1.0), _e88, o));
break;
}
case 4: {
r = mix(b, _e88, (lisse(0.03, 0.35, max(_e88.x, max(_e88.y, _e88.z))) * o));
break;
}
case 5: {
float _e117 = luma(_e88);
r = (b * mix(1.0, lisse(0.04, 0.55, _e117), o));
break;
}
default: {
r = mix(b, _e88, o);
break;
}
}
vec3 _e125 = r;
vec4 _e130 = dither(min(_e125, vec3(1.0)), in_.uv);
_fs2p_location0 = _e130;
return;
}
