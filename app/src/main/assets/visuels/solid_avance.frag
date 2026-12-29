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
const float NEAR = 0.1;
const float FAR = 400.0;
const int PAST = 128;
const float LOW = -1.45;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
vec4 keep(vec4 pos) {
bool local = false;
bool local_1 = false;
ivec2 g = ivec2(pos.xy);
float _e6 = _group_0_binding_0_fs.ground.x;
int now = int(_e6);
int age = ((((now - g.y) % PAST) + PAST) % PAST);
float _e20 = _group_0_binding_0_fs.ground.z;
if (((now - age) < int(_e20))) {
float _e28 = _group_0_binding_0_fs.ground.w;
local = (_e28 < 0.5);
} else {
local = false;
}
bool _e32 = local;
if (_e32) {
discard;
}
vec4 _e37 = _group_0_binding_0_fs.bands[g.x];
float _e43 = _group_0_binding_0_fs.ground.w;
if ((_e43 > 0.5)) {
local_1 = (age > 0);
} else {
local_1 = false;
}
bool _e51 = local_1;
return (_e51 ? vec4(0.0) : _e37);
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec4 _e2 = keep(in_.pos);
_fs2p_location0 = _e2;
return;
}
