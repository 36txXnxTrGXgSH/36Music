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
const float LOW = -1.45;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
vec3 behind(vec3 d) {
float _e4 = _group_0_binding_0_fs.ahead.x;
float _e8 = _group_0_binding_0_fs.ahead.z;
float spot = pow(max(dot(d, normalize(vec3(_e4, 0.02, _e8))), 0.0), 5.0);
float low = lisse(0.02, -0.25, d.y);
vec4 _e23 = _group_0_binding_0_fs.back;
vec4 _e29 = _group_0_binding_0_fs.back;
vec4 _e33 = _group_0_binding_0_fs.second;
float _e40 = _group_0_binding_0_fs.level1_.x;
vec3 c = (mix((_e23.xyz * 0.25), (mix(_e29.xyz, _e33.xyz, 0.45) * (0.45 + (0.35 * _e40))), spot) * (1.0 - (0.72 * low)));
vec4 _e54 = _group_0_binding_0_fs.second;
vec4 _e58 = _group_0_binding_0_fs.accent;
float _e75 = _group_0_binding_0_fs.beat;
return (c + (((mix(_e54.xyz, _e58.xyz, 0.5) * exp((-(abs((d.y + 0.1))) * 26.0))) * 0.14) * (0.5 + _e75)));
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec2 q = vec2(((in_.uv.x * 2.0) - 1.0), (1.0 - (in_.uv.y * 2.0)));
vec4 _e16 = _group_0_binding_0_fs.ahead;
vec4 _e20 = _group_0_binding_0_fs.side;
vec4 _e27 = _group_0_binding_0_fs.up;
vec3 _e33 = behind(normalize(((_e16.xyz + (_e20.xyz * q.x)) + (_e27.xyz * q.y))));
_fs2p_location0 = vec4(_e33, 1.0);
return;
}
