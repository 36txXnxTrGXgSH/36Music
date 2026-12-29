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
int variant() {
float _e3 = _group_0_binding_0_fs.look.x;
return int((_e3 + 0.5));
}
float ratio() {
float _e3 = _group_0_binding_0_fs.size.x;
float _e7 = _group_0_binding_0_fs.size.y;
return (_e3 / _e7);
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec2 at = vec2(0.0);
at = in_.uv;
int _e3 = variant();
if ((_e3 == 2)) {
float _e10 = ratio();
vec2 p_1 = ((in_.uv - vec2(0.5)) * vec2(_e10, 1.0));
float _e23 = _group_0_binding_0_fs.time;
float a = (abs((fract((((atan(p_1.y, p_1.x) / 1.0471976) + 0.5) + (_e23 * 0.012))) - 0.5)) * 1.0471976);
float _e37 = ratio();
at = (((length(p_1) * vec2(cos(a), sin(a))) / vec2(_e37, 1.0)) + vec2(0.5));
}
vec2 _e46 = at;
vec4 _e48 = textureLod(_group_1_binding_0_fs, vec2(_e46), 0.0);
vec3 c_1 = _e48.xyz;
vec2 _e52 = _group_0_binding_0_fs.size;
vec2 e = (vec2(2.0) / _e52);
vec2 _e58 = at;
vec4 _e61 = textureLod(_group_1_binding_0_fs, vec2((_e58 + e)), 0.0);
vec2 _e65 = at;
vec4 _e68 = textureLod(_group_1_binding_0_fs, vec2((_e65 - e)), 0.0);
vec3 glow = (_e61.xyz + _e68.xyz);
float v = (1.0 - (0.5 * pow((distance(in_.uv, vec2(0.5)) * 1.35), 2.0)));
float _e92 = _group_0_binding_0_fs.look.y;
vec4 _e101 = _group_0_binding_0_fs.back;
vec4 _e107 = dither((((vec3(1.0) - exp(((-((c_1 + (glow * 0.25))) * 1.3) * _e92))) * v) + (_e101.xyz * 0.1)), in_.uv);
_fs2p_location0 = _e107;
return;
}
