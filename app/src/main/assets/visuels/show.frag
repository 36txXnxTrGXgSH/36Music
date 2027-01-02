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
uniform highp sampler2D _group_1_binding_1_fs;
uniform highp sampler2D _group_2_binding_0_fs;
uniform highp sampler2D _group_2_binding_1_fs;
uniform highp sampler2D _group_2_binding_2_fs;
uniform highp sampler2D _group_2_binding_3_fs;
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
vec4 dither(vec3 c_1, vec2 uv) {
vec2 _e4 = _group_0_binding_0_fs.size;
float _e8 = _group_0_binding_0_fs.time;
float _e11 = hash(((uv * _e4) + vec2(_e8)));
return vec4((c_1 + vec3(((_e11 - 0.5) / 255.0))), 1.0);
}
vec3 wide(highp sampler2D t, vec2 uv_1) {
vec2 e = (vec2(0.5) / vec2(uvec2(textureSize(t, 0).xy)));
vec4 _e10 = textureLod(t, vec2((uv_1 + e)), 0.0);
vec4 _e15 = textureLod(t, vec2((uv_1 - e)), 0.0);
vec4 _e25 = textureLod(t, vec2((uv_1 + vec2(e.x, -(e.y)))), 0.0);
vec4 _e35 = textureLod(t, vec2((uv_1 + vec2(-(e.x), e.y))), 0.0);
return ((((_e10.xyz + _e15.xyz) + _e25.xyz) + _e35.xyz) * 0.25);
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec3 c = vec3(0.0);
bool local = false;
float _e8 = _group_0_binding_0_fs.look.z;
vec2 uv_2 = (((in_.uv - vec2(0.5)) / vec2(_e8)) + vec2(0.5));
float t_1 = _group_0_binding_0_fs.layer.y;
vec4 _e21 = textureLod(_group_1_binding_1_fs, vec2(uv_2), 0.0);
c = _e21.xyz;
if ((t_1 < 1.0)) {
vec4 _e29 = textureLod(_group_1_binding_0_fs, vec2(uv_2), 0.0);
vec3 _e31 = c;
c = mix(_e29.xyz, _e31, ((t_1 * t_1) * (3.0 - (2.0 * t_1))));
}
float _e42 = _group_0_binding_0_fs.shape.x;
if ((_e42 > 0.0)) {
vec3 _e46 = wide(_group_2_binding_0_fs, uv_2);
vec3 _e50 = wide(_group_2_binding_1_fs, uv_2);
vec3 _e55 = wide(_group_2_binding_2_fs, uv_2);
vec3 _e60 = wide(_group_2_binding_3_fs, uv_2);
vec3 g = ((((_e46 * 0.3) + (_e50 * 0.3)) + (_e55 * 0.25)) + (_e60 * 0.2));
vec3 _e64 = c;
float _e74 = _group_0_binding_0_fs.shape.x;
c = (vec3(1.0) - ((vec3(1.0) - min(_e64, vec3(1.0))) * (vec3(1.0) - min(((g * _e74) * 1.3), vec3(1.0)))));
}
float _e91 = _group_0_binding_0_fs.look.x;
if (!((_e91 != 1.0))) {
float _e100 = _group_0_binding_0_fs.look.y;
local = (_e100 != 1.0);
} else {
local = true;
}
bool _e104 = local;
if (_e104) {
vec3 _e105 = c;
float l = dot(_e105, vec3(0.3, 0.59, 0.11));
vec3 _e112 = c;
float _e116 = _group_0_binding_0_fs.look.y;
float _e124 = _group_0_binding_0_fs.look.x;
c = (max(mix(vec3(l), _e112, _e116), vec3(0.0)) * _e124);
}
vec3 _e126 = c;
vec4 _e128 = dither(_e126, in_.uv);
_fs2p_location0 = _e128;
return;
}
