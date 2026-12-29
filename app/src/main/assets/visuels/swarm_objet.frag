#version 300 es
precision highp float;
precision highp int;
struct Point {
vec4 clip;
vec3 at;
vec3 n;
vec2 uv;
vec4 tone;
vec4 mix_;
};
const float TAU = 6.2831855;
const float NEAR = 0.1;
const float FAR = 400.0;
const int PAST = 128;
const uint GRAINS = 160000u;
smooth in vec3 _vs2fs_location0;
smooth in vec3 _vs2fs_location1;
smooth in vec2 _vs2fs_location2;
flat in vec4 _vs2fs_location3;
smooth in vec4 _vs2fs_location4;
layout(location = 0) out vec4 _fs2p_location0;
void main() {
Point in_ = Point(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3, _vs2fs_location4);
float x = max((abs(in_.uv.x) - in_.mix_.x), 0.0);
float d = length(vec2(x, in_.uv.y));
float a = (exp(((-(d) * d) * 3.2)) - 0.04);
if ((a <= 0.0)) {
discard;
}
_fs2p_location0 = vec4((((in_.tone.xyz * a) * in_.tone.w) * in_.mix_.y), 0.0);
return;
}
