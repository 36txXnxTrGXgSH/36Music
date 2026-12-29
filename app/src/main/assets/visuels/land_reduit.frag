#version 300 es
precision highp float;
precision highp int;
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
uniform highp sampler2D _group_1_binding_3_fs;
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec3 c = vec3(0.0);
int i = 0;
vec2 e = (vec2(1.0) / vec2(uvec2(textureSize(_group_1_binding_3_fs, 0).xy)));
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e57 = i;
i = (_e57 + 1);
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
vec2 o = vec2(((float((_e15 % 2)) * 2.0) - 1.0), ((float((_e23 / 2)) * 2.0) - 1.0));
vec4 _e38 = textureLod(_group_1_binding_3_fs, vec2((in_.uv + (o * e))), 0.0);
vec3 s = min(_e38.xyz, vec3(24.0));
vec3 _e43 = c;
c = (_e43 + (s / vec3((1.0 + (0.12 * max(s.x, max(s.y, s.z)))))));
}
}
vec3 _e59 = c;
_fs2p_location0 = vec4((_e59 * 0.25), 1.0);
return;
}
