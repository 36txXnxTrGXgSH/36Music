#version 300 es
precision highp float;
precision highp int;
struct Out {
vec4 pos;
vec2 uv;
};
const float TAU = 6.2831855;
uniform highp sampler2D _group_1_binding_0_fs;
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec3 c = vec3(0.0);
int i = 0;
vec2 e = (vec2(1.3) / vec2(uvec2(textureSize(_group_1_binding_0_fs, 0).xy)));
vec4 _e11 = textureLod(_group_1_binding_0_fs, vec2(in_.uv), 0.0);
c = (_e11.xyz * 2.0);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e43 = i;
i = (_e43 + 1);
}
loop_init = false;
int _e18 = i;
if ((_e18 < 8)) {
} else {
break;
}
{
int _e21 = i;
float a = ((float(_e21) * TAU) / 8.0);
vec3 _e27 = c;
vec4 _e39 = textureLod(_group_1_binding_0_fs, vec2((in_.uv + ((vec2(cos(a), sin(a)) * e) * 1.6))), 0.0);
c = (_e27 + _e39.xyz);
}
}
vec3 _e45 = c;
_fs2p_location0 = vec4((_e45 / vec3(10.0)), 1.0);
return;
}
