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
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec3 c = vec3(0.0);
int i = 0;
vec2 e = (vec2(1.0) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e55 = i;
i = (_e55 + 1);
}
loop_init = false;
int _e12 = i;
if ((_e12 < 4)) {
} else {
break;
}
{
int _e15 = i;
int _e23 = i;
vec2 o = (vec2(((float((_e15 & 1)) * 2.0) - 1.0), ((float((_e23 >> 1u)) * 2.0) - 1.0)) * e);
vec3 _e33 = c;
vec4 _e39 = textureLod(_group_1_binding_0_fs, vec2((in_.uv + o)), 0.0);
vec4 _e46 = textureLod(_group_1_binding_1_fs, vec2((in_.uv + o)), 0.0);
float _e51 = _group_0_binding_0_fs.layer.y;
c = (_e33 + mix(_e39.xyz, _e46.xyz, _e51));
}
}
vec3 _e57 = c;
c = (_e57 * 0.25);
float _e61 = c.x;
float _e63 = c.y;
float _e65 = c.z;
float l = max(_e61, max(_e63, _e65));
vec3 _e68 = c;
_fs2p_location0 = vec4((_e68 * lisse(0.45, 0.95, l)), 1.0);
return;
}
