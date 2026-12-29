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
float hash(vec2 p) {
uint h = 0u;
uvec2 q_1 = uvec2(ivec2(floor((p * 16.0))));
h = ((q_1.x * 1597334677u) ^ (q_1.y * 3812015801u));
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
vec2 i_4 = floor(p_1);
vec2 f_1 = fract(p_1);
vec2 s_1 = ((f_1 * f_1) * (vec2(3.0) - (2.0 * f_1)));
float _e10 = hash(i_4);
float _e15 = hash((i_4 + vec2(1.0, 0.0)));
float _e22 = hash((i_4 + vec2(0.0, 1.0)));
float _e27 = hash((i_4 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_1.x), mix(_e22, _e27, s_1.x), s_1.y);
}
vec4 dither(vec3 c_1, vec2 uv) {
vec2 _e4 = _group_0_binding_0_fs.size;
float _e8 = _group_0_binding_0_fs.time;
float _e11 = hash(((uv * _e4) + vec2(_e8)));
return vec4((c_1 + vec3(((_e11 - 0.5) / 255.0))), 1.0);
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
float vignette(vec2 uv_1, float k) {
return (1.0 - (k * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
float sub(int i) {
uint k_1 = uint(min(max(i, 0), 6));
float _e13 = _group_0_binding_0_fs.level2_[(k_1 / 4u)][(k_1 % 4u)];
return _e13;
}
vec2 centre(vec2 uv_2) {
float _e4 = ratio();
return ((uv_2 - vec2(0.5)) * vec2(_e4, 1.0));
}
vec3 palette(float t) {
float k_2 = (fract(t) * 4.0);
vec4 _e6 = _group_0_binding_0_fs.back;
vec4 _e10 = _group_0_binding_0_fs.second;
vec3 deep = mix(_e6.xyz, _e10.xyz, 0.35);
vec4 _e16 = _group_0_binding_0_fs.accent;
vec3 light = mix(_e16.xyz, vec3(1.0), 0.55);
vec4 _e24 = _group_0_binding_0_fs.second;
vec3 a_1 = mix(deep, _e24.xyz, lisse(0.0, 1.0, k_2));
vec4 _e32 = _group_0_binding_0_fs.accent;
vec3 b = mix(a_1, _e32.xyz, lisse(1.0, 2.0, k_2));
vec3 c_4 = mix(b, light, lisse(2.0, 3.0, k_2));
return mix(c_4, deep, lisse(3.0, 4.0, k_2));
}
vec3 mesh(vec2 uv_3) {
vec2 p_2 = vec2(0.0);
vec3 c_2 = vec3(0.0);
float total = 0.0001;
int i_1 = 0;
float _e3 = _group_0_binding_0_fs.time;
float t_1 = (_e3 * 0.12);
vec2 _e6 = centre(uv_3);
p_2 = _e6;
vec2 _e8 = p_2;
float _e10 = p_2.y;
float _e18 = p_2.x;
float _e31 = _group_0_binding_0_fs.level1_.x;
p_2 = (_e8 + ((0.1 * vec2(sin(((_e10 * 4.0) + (t_1 * 3.0))), cos(((_e18 * 3.5) - (t_1 * 2.6))))) * (0.7 + _e31)));
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e113 = i_1;
i_1 = (_e113 + 1);
}
loop_init = false;
int _e43 = i_1;
if ((_e43 < 7)) {
} else {
break;
}
{
int _e46 = i_1;
float k_3 = float(_e46);
float _e59 = _group_0_binding_0_fs.track.x;
vec2 at = vec2((0.75 * sin((((t_1 * (0.7 + (0.13 * k_3))) + (k_3 * 2.4)) + (_e59 * 6.0)))), (0.42 * cos(((t_1 * (0.9 - (0.08 * k_3))) + (k_3 * 1.7)))));
int _e78 = i_1;
float _e79 = sub(_e78);
vec2 _e80 = p_2;
float w = exp((-(pow(distance(_e80, at), 1.6)) * (5.5 - (2.6 * _e79))));
vec3 _e91 = c_2;
float _e96 = _group_0_binding_0_fs.time;
vec3 _e102 = palette(((k_3 / 7.0) + ((0.04 * _e96) * 0.1)));
c_2 = (_e91 + ((_e102 * w) * (0.75 + (0.7 * _e79))));
float _e110 = total;
total = (_e110 + w);
}
}
vec3 _e115 = c_2;
float _e116 = total;
return (_e115 / vec3(_e116));
}
vec3 silk(vec2 uv_4) {
vec3 _e1 = mesh(uv_4);
vec2 _e4 = _group_0_binding_0_fs.size;
float _e10 = _group_0_binding_0_fs.time;
float _e16 = hash((((uv_4 * _e4) * 0.5) + vec2((fract(_e10) * 40.0))));
float g = (_e16 - 0.5);
float _e22 = _group_0_binding_0_fs.track.w;
return (_e1 + vec3((g * (0.035 + (0.06 * _e22)))));
}
vec2 wind(vec2 p_3) {
float _e3 = _group_0_binding_0_fs.time;
float t_2 = (_e3 * 0.1);
float _e11 = noise(((p_3 * 1.7) + vec2(t_2, -(t_2))));
float _e16 = noise(((p_3 * 3.6) - vec2(t_2)));
float _e27 = _group_0_binding_0_fs.track.x;
float a_2 = ((((_e11 + (0.5 * _e16)) * TAU) * 1.25) + (_e27 * 6.0));
return vec2(cos(a_2), sin(a_2));
}
vec3 streams(vec2 uv_5) {
vec2 q = vec2(0.0);
float s = 0.0;
int i_2 = 0;
vec2 _e1 = centre(uv_5);
q = _e1;
float _e9 = _group_0_binding_0_fs.shape.z;
int n = (14 + int((10.0 * _e9)));
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e63 = i_2;
i_2 = (_e63 + 1);
}
loop_init_1 = false;
int _e17 = i_2;
if ((_e17 < n)) {
} else {
break;
}
{
vec2 _e19 = q;
vec2 _e20 = wind(_e19);
vec2 _e21 = q;
q = (_e21 - (_e20 * 0.0052));
vec2 _e25 = q;
float _e30 = hash((floor((_e25 * 210.0)) * 0.7));
float _e31 = s;
float _e36 = _group_0_binding_0_fs.level2_[1].w;
float _e44 = _group_0_binding_0_fs.time;
int _e50 = i_2;
s = (_e31 + (step((0.955 - (0.05 * _e36)), _e30) * (0.4 + (0.6 * sin((((_e44 * 2.4) + (_e30 * 900.0)) - (float(_e50) * 0.42)))))));
}
}
float _e65 = s;
s = ((max(_e65, 0.0) / float(n)) * 7.0);
vec2 _e72 = wind(_e1);
float _e77 = band(fract((length(_e1) * 0.9)));
vec3 _e85 = palette(((atan(_e72.y, _e72.x) / TAU) + 0.5));
vec4 _e88 = _group_0_binding_0_fs.back;
float _e94 = _group_0_binding_0_fs.bass;
float _e105 = s;
vec4 _e115 = _group_0_binding_0_fs.accent;
float _e121 = _group_0_binding_0_fs.beat;
return ((((_e88.xyz * 0.45) + (_e85 * (0.05 + (0.07 * _e94)))) + ((mix(_e85, vec3(1.0), 0.25) * _e105) * (0.3 + (1.1 * _e77)))) + (((_e115.xyz * 0.1) * _e121) * exp((-(length(_e1)) * 2.5))));
}
vec3 halftone(vec2 uv_6) {
mat2x2 _e2 = rot(0.35);
vec2 _e3 = centre(uv_6);
vec2 p_4 = (_e2 * _e3);
vec2 id = floor((p_4 * 34.0));
vec2 q_2 = (fract((p_4 * 34.0)) - vec2(0.5));
vec2 at_1 = ((id + vec2(0.5)) / vec2(34.0));
float r = length(at_1);
float _e22 = _group_0_binding_0_fs.shape.w;
float _e35 = _group_0_binding_0_fs.shape.w;
float ring = (exp(-(pow(((r - (_e22 * 1.4)) * 7.0), 2.0))) * exp((-(_e35) * 2.0)));
float _e46 = band(clamp((r * 1.15), 0.0, 1.0));
float _e56 = _group_0_binding_0_fs.time;
float drift = (0.5 + (0.5 * sin((((at_1.x * 3.0) + (at_1.y * 4.0)) + (_e56 * 0.6)))));
float size = clamp(((0.07 + ((0.36 * _e46) * (0.6 + (0.5 * drift)))) + (0.24 * ring)), 0.0, 0.49);
float d = (length(q_2) - size);
float _e86 = _group_0_binding_0_fs.time;
vec3 _e90 = palette(((r * 0.7) - (_e86 * 0.04)));
vec3 col = mix(_e90, vec3(1.0), (0.3 * ring));
vec4 _e98 = _group_0_binding_0_fs.back;
return mix((_e98.xyz * 0.55), (col * (0.55 + (0.8 * _e46))), lisse(0.045, -0.045, d));
}
vec3 glass(vec2 uv_7) {
vec3 c_3 = vec3(0.0);
float _e1 = ratio();
float n_1 = floor((9.0 * _e1));
float x_1 = (uv_7.x * n_1);
float i_5 = floor(x_1);
float f_2 = (fract(x_1) - 0.5);
float _e14 = band(((i_5 + 0.5) / n_1));
float bend = (((f_2 * (0.45 + (0.9 * _e14))) / n_1) * 5.5);
float _e30 = _group_0_binding_0_fs.time;
vec2 at_2 = vec2((uv_7.x + bend), (uv_7.y + (0.02 * sin(((i_5 * 1.7) + (_e30 * 0.4))))));
vec3 _e39 = mesh(at_2);
c_3 = _e39;
float h_1 = (0.3 + (0.62 * _e14));
float y = (1.0 - uv_7.y);
vec3 _e48 = c_3;
vec3 _e51 = c_3;
c_3 = mix((_e48 * 0.42), (_e51 * 1.12), lisse((h_1 + 0.16), (h_1 - 0.16), y));
float shine = pow((1.0 - abs((f_2 + 0.28))), 14.0);
vec3 _e67 = c_3;
c_3 = (_e67 + ((vec3(1.0) * shine) * 0.16));
vec3 _e74 = c_3;
c_3 = (_e74 * (1.0 - (0.45 * lisse(0.4, 0.5, abs(f_2)))));
vec3 _e84 = c_3;
return _e84;
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec3 c = vec3(0.0);
float k_4 = _group_0_binding_0_fs.look.y;
int _e6 = variant();
switch(_e6) {
case 1: {
vec3 _e8 = streams(in_.uv);
c = _e8;
break;
}
case 2: {
vec3 _e10 = halftone(in_.uv);
c = _e10;
break;
}
case 3: {
vec3 _e12 = glass(in_.uv);
c = _e12;
break;
}
default: {
vec3 _e14 = silk(in_.uv);
c = _e14;
break;
}
}
vec3 _e15 = c;
float _e22 = vignette(in_.uv, 0.25);
vec4 _e25 = dither(((_e15 * mix(1.0, k_4, 0.6)) * _e22), in_.uv);
_fs2p_location0 = _e25;
return;
}
