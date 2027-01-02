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
vec4 _e5 = textureLod(_group_1_binding_0_fs, vec2(in_.uv), 0.0);
_fs2p_location0 = _e5;
return;
}
