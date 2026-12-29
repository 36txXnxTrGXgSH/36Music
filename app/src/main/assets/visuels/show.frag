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
float t_1 = _group_0_binding_0_fs.layer.y;
vec4 _e9 = textureLod(_group_1_binding_1_fs, vec2(in_.uv), 0.0);
c = _e9.xyz;
if ((t_1 < 1.0)) {
vec4 _e18 = textureLod(_group_1_binding_0_fs, vec2(in_.uv), 0.0);
vec3 _e20 = c;
c = mix(_e18.xyz, _e20, ((t_1 * t_1) * (3.0 - (2.0 * t_1))));
}
float _e31 = _group_0_binding_0_fs.shape.x;
if ((_e31 > 0.0)) {
vec3 _e36 = wide(_group_2_binding_0_fs, in_.uv);
vec3 _e41 = wide(_group_2_binding_1_fs, in_.uv);
vec3 _e47 = wide(_group_2_binding_2_fs, in_.uv);
vec3 _e53 = wide(_group_2_binding_3_fs, in_.uv);
vec3 g = ((((_e36 * 0.3) + (_e41 * 0.3)) + (_e47 * 0.25)) + (_e53 * 0.2));
vec3 _e57 = c;
float _e67 = _group_0_binding_0_fs.shape.x;
c = (vec3(1.0) - ((vec3(1.0) - min(_e57, vec3(1.0))) * (vec3(1.0) - min(((g * _e67) * 1.3), vec3(1.0)))));
}
vec3 _e81 = c;
vec4 _e83 = dither(_e81, in_.uv);
_fs2p_location0 = _e83;
return;
}
