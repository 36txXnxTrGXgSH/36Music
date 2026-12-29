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
smooth out vec2 _vs2fs_location0;
void main() {
uint i = uint(gl_VertexID);
vec2 p = vec2(float(((i << 1u) & 2u)), float((i & 2u)));
Out _tmp_return = Out(vec4(((p * 2.0) - vec2(1.0)), 0.0, 1.0), vec2(p.x, (1.0 - p.y)));
gl_Position = _tmp_return.pos;
_vs2fs_location0 = _tmp_return.uv;
gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
return;
}
