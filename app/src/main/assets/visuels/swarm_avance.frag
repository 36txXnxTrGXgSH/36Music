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
struct Grain {
vec4 p;
vec4 s;
};
const float TAU = 6.2831855;
const float NEAR = 0.1;
const float FAR = 400.0;
const int PAST = 128;
const uint GRAINS = 160000u;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
uniform highp sampler2D _group_1_binding_0_fs;
uniform highp sampler2D _group_1_binding_1_fs;
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
layout(location = 1) out vec4 _fs2p_location1;
float hash(vec2 p_1) {
uint h = 0u;
uvec2 q = uvec2(ivec2(floor((p_1 * 16.0))));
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
int variant() {
float _e3 = _group_0_binding_0_fs.look.x;
return int((_e3 + 0.5));
}
float luck(float k) {
float _e4 = _group_0_binding_0_fs.track.x;
float _e13 = hash(vec2(((_e4 * 61.0) + k), ((k * 3.0) + 1.0)));
return _e13;
}
vec4 cell(uint i) {
uint k_3 = (i / 2u);
uint w = uvec2(textureSize(_group_1_binding_1_fs, 0).xy).x;
uvec2 at = uvec2((k_3 % w), (k_3 / w));
if (((i % 2u) == 0u)) {
vec4 _e15 = texelFetch(_group_1_binding_1_fs, ivec2(at), 0);
return _e15;
}
vec4 _e18 = texelFetch(_group_1_binding_0_fs, ivec2(at), 0);
return _e18;
}
float rnd(uint i_1, uint k_1) {
uint h_1 = 0u;
h_1 = ((i_1 * 1597334677u) ^ ((k_1 + 1u) * 3812015801u));
uint _e10 = h_1;
uint _e11 = h_1;
h_1 = ((_e10 ^ (_e11 >> 16u)) * 2246822519u);
uint _e17 = h_1;
uint _e18 = h_1;
h_1 = ((_e17 ^ (_e18 >> 13u)) * 3266489917u);
uint _e24 = h_1;
uint _e25 = h_1;
return (float((_e24 ^ (_e25 >> 16u))) / 4294967300.0);
}
vec3 ball(uint i_2, uint k_2) {
float _e2 = rnd(i_2, k_2);
float z = ((_e2 * 2.0) - 1.0);
float _e9 = rnd(i_2, (k_2 + 1u));
float a = (_e9 * TAU);
float r = sqrt(max((1.0 - (z * z)), 0.0));
return vec3((r * cos(a)), z, (r * sin(a)));
}
vec3 curl(vec3 p_2) {
float _e2 = luck(6.0);
vec3 q_1 = (p_2 + vec3((_e2 * 30.0)));
float _e12 = _group_0_binding_0_fs.time;
float _e22 = _group_0_binding_0_fs.time;
float _e33 = _group_0_binding_0_fs.time;
float _e43 = _group_0_binding_0_fs.time;
float _e54 = _group_0_binding_0_fs.time;
float _e64 = _group_0_binding_0_fs.time;
return (vec3((sin(((q_1.y * 1.3) + (_e12 * 0.21))) + cos(((q_1.z * 1.1) - (_e22 * 0.13)))), (sin(((q_1.z * 1.2) + (_e33 * 0.17))) + cos(((q_1.x * 1.4) + (_e43 * 0.11)))), (sin(((q_1.x * 1.1) - (_e54 * 0.19))) + cos(((q_1.y * 1.5) + (_e64 * 0.15))))) + (0.5 * vec3(sin(((q_1.y * 3.1) + q_1.z)), sin(((q_1.z * 2.9) + q_1.x)), sin(((q_1.x * 3.3) + q_1.y)))));
}
vec3 home(uint i_3) {
uint fig = (i_3 % 12u);
float a_1 = ((float(fig) / 12.0) * TAU);
float _e15 = luck(8.0);
vec3 centre = vec3((cos(a_1) * 7.0), (2.6 * sin(((float(fig) * 2.4) + (_e15 * 6.0)))), (sin(a_1) * 7.0));
if ((i_3 < 288u)) {
uint s_1 = (i_3 / 12u);
float _e34 = luck(7.0);
vec3 _e40 = ball((((fig * 97u) + s_1) + uint((_e34 * 5000.0))), 3u);
float _e47 = rnd(i_3, 9u);
return (centre + ((_e40 * vec3(2.6, 3.0, 2.6)) * (0.35 + (0.65 * _e47))));
}
vec3 _e55 = ball(i_3, 3u);
float _e57 = rnd(i_3, 5u);
return (_e55 * (5.0 + (26.0 * pow(_e57, 0.6))));
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec4 p = vec4(0.0);
vec4 s = vec4(0.0);
bool local = false;
bool local_1 = false;
bool local_2 = false;
bool local_3 = false;
bool local_4 = false;
bool local_5 = false;
uint i_4 = ((uint(in_.pos.y) * uvec2(textureSize(_group_1_binding_1_fs, 0).xy).x) + uint(in_.pos.x));
vec4 _e14 = cell((i_4 * 2u));
p = _e14;
vec4 _e20 = cell(((i_4 * 2u) + 1u));
s = _e20;
int _e22 = variant();
float _e26 = _group_0_binding_0_fs.go.y;
float dt = min(_e26, 0.05);
float _e32 = _group_0_binding_0_fs.ground.w;
bool fresh = (_e32 > 0.5);
float _e38 = _group_0_binding_0_fs.ground.x;
uint turn = (uint(_e38) + (i_4 * 7u));
float _e46 = _group_0_binding_0_fs.go.z;
float push = (_e46 / 120.0);
if ((_e22 == 0)) {
if (!(fresh)) {
float _e55 = p.y;
local = (_e55 < 0.0);
} else {
local = true;
}
bool _e59 = local;
if (_e59) {
float _e61 = rnd(turn, 1u);
float _e67 = rnd(i_4, 4u);
float _e73 = rnd(turn, 2u);
float _e79 = rnd(i_4, 6u);
p = vec4(((_e61 - 0.5) * 34.0), (fresh ? (_e67 * 13.0) : 13.0), ((_e73 - 0.5) * 34.0), _e79);
float _e82 = rnd(i_4, 7u);
float _e88 = rnd(i_4, 8u);
s = vec4(0.0, (-9.0 - (5.0 * _e82)), 0.0, _e88);
}
float _e94 = _group_0_binding_0_fs.time;
float _e102 = _group_0_binding_0_fs.beat;
float _e106 = p.z;
float _e114 = _group_0_binding_0_fs.time;
vec3 gust = vec3(((sin((_e94 * 0.31)) * 2.5) + ((3.5 * _e102) * sin((_e106 * 0.3)))), 0.0, (1.5 * cos((_e114 * 0.23))));
vec4 _e122 = s;
float _e126 = p.w;
float _e147 = s.w;
s = vec4(mix(_e122.xyz, vec3(gust.x, (-((7.0 + (7.0 * _e126))) * (0.55 + ((0.75 * push) * 0.8))), gust.z), min((dt * 2.5), 1.0)), _e147);
vec4 _e149 = p;
vec4 _e151 = s;
float _e156 = p.w;
p = vec4((_e149.xyz + (_e151.xyz * dt)), _e156);
} else {
if ((_e22 == 1)) {
float _e163 = _group_0_binding_0_fs.shape.w;
if (!((_e163 < (dt * 1.5)))) {
float _e173 = _group_0_binding_0_fs.onset.x;
local_1 = (_e173 > 0.92);
} else {
local_1 = true;
}
bool due = local_1;
float _e181 = _group_0_binding_0_fs.subject.w;
uint burst = uint(_e181);
if (fresh) {
vec3 _e184 = ball(i_4, 1u);
float _e188 = rnd(i_4, 2u);
p = vec4((_e184 * 5.0), (_e188 * 0.4));
float _e193 = rnd(i_4, 3u);
s = vec4(0.0, 0.0, 0.0, _e193);
}
float _e199 = p.w;
if ((_e199 <= 0.0)) {
local_2 = due;
} else {
local_2 = false;
}
bool _e205 = local_2;
if (_e205) {
float _e209 = rnd(turn, 4u);
float _e213 = _group_0_binding_0_fs.level1_.x;
local_3 = (_e209 < (0.1 + (0.34 * _e213)));
} else {
local_3 = false;
}
bool _e220 = local_3;
if (_e220) {
vec3 _e227 = ball(((burst * 3u) + (i_4 % 2u)), 11u);
vec3 c = ((_e227 * vec3(6.5, 2.6, 4.0)) + vec3(0.0, 1.2, 0.0));
float _e239 = rnd(i_4, 5u);
float shell = mix(1.0, pow(_e239, 0.4), 0.5);
float b = _group_0_binding_0_fs.bands[((i_4 % 64u) / 4u)][(i_4 % 4u)];
float _e257 = rnd(turn, 6u);
p = vec4(c, (0.8 + (1.5 * _e257)));
vec3 _e264 = ball(turn, 7u);
float _e272 = _group_0_binding_0_fs.bass;
s = vec4(((_e264 * shell) * ((4.0 + (7.0 * b)) + (5.0 * _e272))), (float((i_4 % 64u)) / 64.0));
}
vec4 _e283 = s;
vec4 _e285 = p;
vec3 _e289 = curl((_e285.xyz * 0.5));
float _e305 = s.w;
s = vec4(((_e283.xyz + (((_e289 * 0.9) + vec3(0.0, -2.3, 0.0)) * dt)) * exp((-(dt) * 1.35))), _e305);
vec4 _e307 = p;
vec4 _e309 = s;
float _e314 = p.w;
p = vec4((_e307.xyz + (_e309.xyz * dt)), (_e314 - (dt * 0.75)));
} else {
if ((_e22 == 2)) {
vec3 _e321 = home(i_4);
if (fresh) {
float _e325 = rnd(i_4, 6u);
p = vec4((_e321 * 0.2), _e325);
float _e328 = rnd(i_4, 8u);
s = vec4(0.0, 0.0, 0.0, _e328);
}
vec3 _e335 = curl((_e321 * 0.25));
vec3 r_1 = (_e321 + (_e335 * 0.1));
vec4 _e339 = s;
vec4 _e341 = p;
vec4 _e348 = p;
float _e357 = _group_0_binding_0_fs.onset.x;
float _e362 = _group_0_binding_0_fs.onset.x;
float _e374 = s.w;
s = vec4((((_e339.xyz + (((r_1 - _e341.xyz) * dt) * 5.0)) + ((((normalize((_e348.xyz + vec3(0.0001))) * _e357) * _e362) * dt) * 5.0)) * exp((-(dt) * 3.0))), _e374);
vec4 _e376 = p;
vec4 _e378 = s;
float _e383 = p.w;
p = vec4((_e376.xyz + (_e378.xyz * dt)), _e383);
} else {
if (!(fresh)) {
float _e389 = p.w;
local_4 = (_e389 <= 0.0);
} else {
local_4 = true;
}
bool _e393 = local_4;
if (!(_e393)) {
vec4 _e397 = p;
local_5 = (length(_e397.xyz) > 11.0);
} else {
local_5 = true;
}
bool _e403 = local_5;
if (_e403) {
float _e405 = rnd(turn, 1u);
float a_2 = (_e405 * TAU);
float _e409 = rnd(turn, 2u);
float r_2 = (2.2 + (3.6 * sqrt(_e409)));
float _e418 = rnd(turn, 3u);
float _e426 = rnd(turn, 4u);
p = vec4((cos(a_2) * r_2), ((_e418 - 0.5) * 2.4), (sin(a_2) * r_2), (2.0 + (7.0 * _e426)));
float _e433 = rnd(i_4, 8u);
s = vec4(0.0, 0.0, 0.0, _e433);
}
vec4 _e438 = p;
vec3 q_2 = _e438.xyz;
vec3 spin = ((vec3(-(q_2.z), 0.0, q_2.x) / vec3((1.0 + (0.25 * dot(q_2.xz, q_2.xz))))) * 2.4);
float _e459 = _group_0_binding_0_fs.onset.w;
vec3 _e465 = curl((q_2 * (0.42 + (0.3 * _e459))));
float _e469 = _group_0_binding_0_fs.level1_.y;
float _e483 = _group_0_binding_0_fs.onset.x;
float _e489 = _group_0_binding_0_fs.onset.x;
vec3 want = ((((_e465 * (0.5 + (1.1 * _e469))) + spin) + (normalize((q_2 + vec3(0.0001))) * (((2.4 * _e483) * _e489) - ((0.25 * length(q_2)) * 0.4)))) * (0.5 + (0.7 * push)));
vec4 _e504 = s;
float _e512 = s.w;
s = vec4(mix(_e504.xyz, want, min((dt * 3.0), 1.0)), _e512);
vec4 _e514 = s;
float _e519 = p.w;
p = vec4((q_2 + (_e514.xyz * dt)), (_e519 - dt));
}
}
}
vec4 _e522 = p;
vec4 _e523 = s;
Grain _tmp_return = Grain(_e522, _e523);
_fs2p_location0 = _tmp_return.p;
_fs2p_location1 = _tmp_return.s;
return;
}
