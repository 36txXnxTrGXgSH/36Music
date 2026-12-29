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
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
float band(float x) {
float f = (clamp(x, 0.0, 1.0) * 63.0);
uint i_3 = uint(f);
uint j = min((i_3 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_3 / 4u)][(i_3 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f));
}
float wave(float x_1) {
float f_1 = (clamp(x_1, 0.0, 1.0) * 255.0);
uint i_4 = uint(f_1);
uint j_1 = min((i_4 + 1u), 255u);
float _e19 = _group_0_binding_0_fs.wave[(i_4 / 4u)][(i_4 % 4u)];
float _e28 = _group_0_binding_0_fs.wave[(j_1 / 4u)][(j_1 % 4u)];
return mix(_e19, _e28, fract(f_1));
}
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
float noise(vec2 p_1) {
vec2 i_5 = floor(p_1);
vec2 f_2 = fract(p_1);
vec2 s = ((f_2 * f_2) * (vec2(3.0) - (2.0 * f_2)));
float _e10 = hash(i_5);
float _e15 = hash((i_5 + vec2(1.0, 0.0)));
float _e22 = hash((i_5 + vec2(0.0, 1.0)));
float _e27 = hash((i_5 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s.x), mix(_e22, _e27, s.x), s.y);
}
vec4 dither(vec3 c, vec2 uv) {
vec2 _e4 = _group_0_binding_0_fs.size;
float _e8 = _group_0_binding_0_fs.time;
float _e11 = hash(((uv * _e4) + vec2(_e8)));
return vec4((c + vec3(((_e11 - 0.5) / 255.0))), 1.0);
}
int variant() {
float _e3 = _group_0_binding_0_fs.look.x;
return int((_e3 + 0.5));
}
mat2x2 rot(float a) {
return mat2x2(vec2(cos(a), sin(a)), vec2(-(sin(a)), cos(a)));
}
float ratio() {
float _e3 = _group_0_binding_0_fs.size.x;
float _e7 = _group_0_binding_0_fs.size.y;
return (_e3 / _e7);
}
vec3 tint(float t) {
vec4 _e3 = _group_0_binding_0_fs.second;
vec4 _e7 = _group_0_binding_0_fs.accent;
return mix(_e3.xyz, _e7.xyz, clamp(t, 0.0, 1.0));
}
float vignette(vec2 uv_1, float k) {
return (1.0 - (k * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
vec4 ribbons(Out in_1) {
vec3 c_1 = vec3(0.0);
int i = 0;
vec4 _e3 = _group_0_binding_0_fs.back;
c_1 = (_e3.xyz * 0.7);
float edge = sin((in_1.uv.x * 3.14159));
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e113 = i;
i = (_e113 + 1);
}
loop_init = false;
int _e15 = i;
if ((_e15 < 6)) {
} else {
break;
}
{
int _e18 = i;
float k_1 = (float(_e18) / 5.0);
float _e24 = _group_0_binding_0_fs.time;
float phase = ((_e24 * (0.35 + (k_1 * 0.25))) + (k_1 * 2.4));
float _e44 = _group_0_binding_0_fs.bass;
float swell = (sin(((in_1.uv.x * (3.0 + (k_1 * 2.0))) + phase)) * (0.05 + (0.1 * _e44)));
float _e54 = wave(in_1.uv.x);
float y = (((0.5 + swell) + ((_e54 * edge) * (0.42 - (0.3 * k_1)))) + ((k_1 - 0.5) * 0.1));
float _e74 = _group_0_binding_0_fs.size.y;
float d = (abs((in_1.uv.y - y)) * _e74);
vec4 _e78 = _group_0_binding_0_fs.accent;
vec4 _e82 = _group_0_binding_0_fs.second;
vec3 tint_1 = mix(_e78.xyz, _e82.xyz, k_1);
vec3 _e85 = c_1;
float _e100 = _group_0_binding_0_fs.energy;
c_1 = (_e85 + ((tint_1 * ((1.6 / (1.0 + (d * 0.9))) + ((exp((-(d) * 0.025)) * 0.1) * (0.5 + _e100)))) * (1.0 - (k_1 * 0.45))));
}
}
vec3 _e115 = c_1;
c_1 = (_e115 * (0.75 + (0.25 * edge)));
vec3 _e121 = c_1;
vec4 _e124 = _group_0_binding_0_fs.accent;
float _e128 = _group_0_binding_0_fs.beat;
vec4 _e134 = dither((_e121 + ((_e124.xyz * _e128) * 0.03)), in_1.uv);
return _e134;
}
vec3 scope(vec2 uv_2) {
vec2 _e12 = _group_0_binding_0_fs.size;
vec2 g = ((abs((fract((uv_2 * vec2(10.0, 8.0))) - vec2(0.5))) * _e12) / vec2(10.0, 8.0));
float _e21 = _group_0_binding_0_fs.size.x;
float _e29 = _group_0_binding_0_fs.size.y;
float grid = lisse(1.2, 0.0, min(((_e21 / 20.0) - g.x), ((_e29 / 16.0) - g.y)));
float _e41 = _group_0_binding_0_fs.size.x;
float e = (1.5 / _e41);
float _e45 = wave(uv_2.x);
float y_1 = (_e45 * 0.4);
float _e50 = wave((uv_2.x + e));
float _e53 = wave((uv_2.x - e));
float _e60 = _group_0_binding_0_fs.size.y;
float slope = ((((_e50 - _e53) * 0.4) * _e60) / 3.0);
float _e72 = _group_0_binding_0_fs.size.y;
float d_1 = ((abs(((uv_2.y - 0.5) - y_1)) * _e72) / sqrt((1.0 + (slope * slope))));
vec4 _e81 = _group_0_binding_0_fs.accent;
vec3 c_4 = _e81.xyz;
return ((((c_4 * grid) * 0.12) + (c_4 * ((exp(((-(d_1) * d_1) * 0.25)) * 1.3) + (exp((-(d_1) * 0.1)) * 0.3)))) + (vec3(exp(((-(d_1) * d_1) * 0.9))) * 0.6));
}
vec3 ridges(vec2 uv_3) {
vec3 c_2 = vec3(0.0);
int i_1 = 0;
vec4 _e3 = _group_0_binding_0_fs.back;
c_2 = (_e3.xyz * 0.3);
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e126 = i_1;
i_1 = (_e126 + 1);
}
loop_init_1 = false;
int _e10 = i_1;
if ((_e10 < 26)) {
} else {
break;
}
{
int _e13 = i_1;
float k_2 = (float(_e13) / 25.0);
float x_2 = ((uv_3.x - 0.5) * (1.55 - (0.45 * k_2)));
float w = exp(((-(x_2) * x_2) * 16.0));
float _e37 = hash(vec2((k_2 * 40.0), 3.0));
float _e42 = band(fract(((abs(x_2) * 1.4) + (_e37 * 0.35))));
float _e50 = _group_0_binding_0_fs.time;
float _e57 = noise(vec2(((x_2 * 26.0) + (k_2 * 91.0)), ((_e50 * 0.6) + (k_2 * 7.0))));
float y_2 = (((0.2 + (0.68 * k_2)) - (w * (0.03 + ((0.26 * _e42) * (0.35 + _e57))))) - ((0.012 * _e57) * w));
float _e80 = _group_0_binding_0_fs.size.y;
float d_2 = ((uv_3.y - y_2) * _e80);
float edge_1 = lisse(0.62, 0.5, abs(x_2));
vec3 _e86 = c_2;
vec4 _e89 = _group_0_binding_0_fs.back;
c_2 = mix(_e86, (_e89.xyz * 0.3), (lisse(0.0, 1.5, d_2) * edge_1));
vec3 _e98 = c_2;
vec3 _e103 = tint((k_2 + ((_e42 * w) * 0.4)));
c_2 = (_e98 + (((_e103 * (exp(((-(d_2) * d_2) * 0.45)) + (exp((-(abs(d_2)) * 0.13)) * 0.12))) * edge_1) * (0.45 + (0.9 * w))));
}
}
vec3 _e128 = c_2;
return _e128;
}
vec3 rings(vec2 uv_4) {
vec3 c_3 = vec3(0.0);
int i_2 = 0;
float _e4 = ratio();
float _e8 = ratio();
vec2 p_2 = (((uv_4 - vec2(0.5)) * vec2(_e4, 1.0)) / vec2(min(_e8, 1.0)));
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e109 = i_2;
i_2 = (_e109 + 1);
}
loop_init_2 = false;
int _e18 = i_2;
if ((_e18 < 5)) {
} else {
break;
}
{
int _e21 = i_2;
float k_3 = (float(_e21) / 5.0);
float _e27 = _group_0_binding_0_fs.time;
int _e33 = i_2;
mat2x2 _e42 = rot(((_e27 * (0.1 + (0.08 * k_3))) * (1.0 - (2.0 * float((_e33 % 2))))));
vec2 q_1 = (_e42 * p_2);
float a_1 = ((atan(q_1.y, q_1.x) / TAU) + 0.5);
int _e51 = i_2;
float _e59 = _group_0_binding_0_fs.beat;
float _e63 = wave(a_1);
int _e68 = i_2;
float r = (((0.15 + (0.055 * float(_e51))) + (0.02 * _e59)) + ((_e63 * sin((a_1 * 3.14159))) * (0.09 - (0.012 * float(_e68)))));
float _e82 = _group_0_binding_0_fs.size.y;
float d_3 = (abs((length(p_2) - r)) * _e82);
vec3 _e84 = c_3;
vec3 _e87 = tint((1.0 - k_3));
c_3 = (_e84 + ((_e87 * ((1.5 / (1.0 + (d_3 * 0.8))) + (exp((-(d_3) * 0.05)) * 0.14))) * (1.0 - (0.5 * k_3))));
}
}
vec3 _e111 = c_3;
return _e111;
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec4 _e3 = _group_0_binding_0_fs.back;
float _e9 = vignette(in_.uv, 0.5);
vec3 b = ((_e3.xyz * 0.6) * _e9);
int _e11 = variant();
switch(_e11) {
case 1: {
vec3 _e13 = scope(in_.uv);
float _e17 = _group_0_binding_0_fs.look.y;
vec4 _e21 = dither((b + (_e13 * _e17)), in_.uv);
_fs2p_location0 = _e21;
return;
}
case 2: {
vec3 _e23 = ridges(in_.uv);
float _e27 = _group_0_binding_0_fs.look.y;
vec4 _e30 = dither((_e23 * _e27), in_.uv);
_fs2p_location0 = _e30;
return;
}
case 3: {
vec3 _e32 = rings(in_.uv);
float _e36 = _group_0_binding_0_fs.look.y;
vec4 _e40 = dither((b + (_e32 * _e36)), in_.uv);
_fs2p_location0 = _e40;
return;
}
default: {
vec4 _e41 = ribbons(in_);
float _e45 = _group_0_binding_0_fs.look.y;
_fs2p_location0 = (_e41 * vec4(vec3(_e45), 1.0));
return;
}
}
}
