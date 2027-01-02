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
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
vec3 three(ivec3 c, int n, uint s) {
uint h = 0u;
uvec3 p_2 = uvec3((((c % ivec3(n)) + ivec3(n)) % ivec3(n)));
h = ((((p_2.x * 1597334677u) ^ (p_2.y * 3812015801u)) ^ (p_2.z * 2798796415u)) ^ (s * 2654435761u));
uint _e25 = h;
uint _e26 = h;
h = ((_e25 ^ (_e26 >> 16u)) * 2246822519u);
uint _e32 = h;
uint _e33 = h;
h = ((_e32 ^ (_e33 >> 13u)) * 3266489917u);
uint _e39 = h;
uint _e40 = h;
h = (_e39 ^ (_e40 >> 16u));
uint _e44 = h;
uint _e45 = h;
uint _e48 = h;
return (vec3((uvec3(_e44, (_e45 >> 10u), (_e48 >> 20u)) & uvec3(1023u))) / vec3(1023.0));
}
float slope(ivec3 c_1, int n_1, uint s_1, vec3 d) {
vec3 _e4 = three(c_1, n_1, s_1);
return dot(normalize((((_e4 * 2.0) - vec3(1.0)) + vec3(0.001))), d);
}
float perlin(vec3 p, int n_2, uint s_2) {
float v[8] = float[8](0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0);
int j = 0;
vec3 q = (p * float(n_2));
ivec3 i = ivec3(floor(q));
vec3 f = fract(q);
vec3 k = (((f * f) * f) * ((f * ((f * 6.0) - vec3(15.0))) + vec3(10.0)));
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e45 = j;
j = (_e45 + 1);
}
loop_init = false;
int _e23 = j;
if ((_e23 < 8)) {
} else {
break;
}
{
int _e26 = j;
int _e29 = j;
int _e34 = j;
ivec3 o = ivec3((_e26 & 1), ((_e29 >> 1u) & 1), (_e34 >> 2u));
int _e38 = j;
float _e43 = slope((i + o), n_2, s_2, (f - vec3(o)));
v[_e38] = _e43;
}
}
float _e48 = v[0];
float _e50 = v[1];
float _e54 = v[2];
float _e56 = v[3];
float _e62 = v[4];
float _e64 = v[5];
float _e68 = v[6];
float _e70 = v[7];
return mix(mix(mix(_e48, _e50, k.x), mix(_e54, _e56, k.x), k.y), mix(mix(_e62, _e64, k.x), mix(_e68, _e70, k.x), k.y), k.z);
}
float worley(vec3 p_1, int n_3, uint s_3) {
float best = 9.0;
int j_1 = 0;
vec3 q_1 = (p_1 * float(n_3));
ivec3 i_1 = ivec3(floor(q_1));
vec3 f_1 = fract(q_1);
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e39 = j_1;
j_1 = (_e39 + 1);
}
loop_init_1 = false;
int _e12 = j_1;
if ((_e12 < 27)) {
} else {
break;
}
{
int _e15 = j_1;
int _e18 = j_1;
int _e23 = j_1;
ivec3 o_1 = (ivec3((_e15 % 3), ((_e18 / 3) % 3), (_e23 / 9)) - ivec3(1));
vec3 _e32 = three((i_1 + o_1), n_3, s_3);
vec3 d_1 = ((vec3(o_1) + _e32) - f_1);
float _e35 = best;
best = min(_e35, dot(d_1, d_1));
}
}
float _e41 = best;
return clamp((1.0 - sqrt(_e41)), 0.0, 1.0);
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
float _e6 = _group_0_binding_0_fs.look.x;
vec3 p_3 = (vec3(in_.pos.xy, (_e6 + 0.5)) / vec3(64.0));
float _e15 = perlin(p_3, 3, 1u);
float _e20 = perlin(p_3, 6, 2u);
float _e26 = perlin(p_3, 12, 3u);
float soft = (0.5 + ((0.5 * (((_e15 * 0.6) + (_e20 * 0.34)) + (_e26 * 0.18))) * 1.5));
float _e38 = worley(p_3, 4, 4u);
float _e43 = worley(p_3, 8, 5u);
float _e49 = worley(p_3, 16, 6u);
float big = (((_e38 * 0.625) + (_e43 * 0.25)) + (_e49 * 0.125));
float _e55 = worley(p_3, 8, 7u);
float _e60 = worley(p_3, 14, 8u);
float _e66 = worley(p_3, 24, 9u);
float fine = (((_e55 * 0.6) + (_e60 * 0.28)) + (_e66 * 0.12));
float mass = clamp(((((soft - ((1.0 - big) * 0.72)) / (1.0 - ((1.0 - big) * 0.72))) * 1.1) + 0.08), 0.0, 1.0);
float _e91 = perlin(p_3, 8, 10u);
float _e96 = perlin(p_3, 16, 11u);
float curl = (0.5 + ((0.5 * ((_e91 * 0.65) + (_e96 * 0.35))) * 1.5));
float _e108 = perlin(p_3, 2, 12u);
float _e113 = perlin(p_3, 4, 13u);
float wide = (0.5 + ((0.5 * ((_e108 * 0.75) + (_e113 * 0.25))) * 1.6));
_fs2p_location0 = vec4(mass, fine, clamp(curl, 0.0, 1.0), clamp(wide, 0.0, 1.0));
return;
}
