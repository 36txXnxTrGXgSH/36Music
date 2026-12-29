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
uint i_4 = uint(f);
uint j = min((i_4 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_4 / 4u)][(i_4 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f));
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
vec2 f_1 = fract(p_1);
vec2 s = ((f_1 * f_1) * (vec2(3.0) - (2.0 * f_1)));
float _e10 = hash(i_5);
float _e15 = hash((i_5 + vec2(1.0, 0.0)));
float _e22 = hash((i_5 + vec2(0.0, 1.0)));
float _e27 = hash((i_5 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s.x), mix(_e22, _e27, s.x), s.y);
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
float ratio() {
float _e3 = _group_0_binding_0_fs.size.x;
float _e7 = _group_0_binding_0_fs.size.y;
return (_e3 / _e7);
}
float vignette(vec2 uv_1, float k) {
return (1.0 - (k * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
float note(int i) {
uint k_1 = uint((((i % 12) + 12) % 12));
float _e16 = _group_0_binding_0_fs.notes[(k_1 / 4u)][(k_1 % 4u)];
return _e16;
}
float sub(int i_1) {
uint k_2 = uint(min(max(i_1, 0), 6));
float _e13 = _group_0_binding_0_fs.level2_[(k_2 / 4u)][(k_2 % 4u)];
return _e13;
}
vec2 centre(vec2 uv_2) {
float _e4 = ratio();
return ((uv_2 - vec2(0.5)) * vec2(_e4, 1.0));
}
vec3 cream() {
vec4 _e6 = _group_0_binding_0_fs.accent;
return mix(vec3(0.96, 0.88, 0.72), _e6.xyz, 0.1);
}
vec3 warm(int i_2) {
switch((((i_2 % 4) + 4) % 4)) {
case 0: {
vec4 _e9 = _group_0_binding_0_fs.back;
return _e9.xyz;
}
case 1: {
vec4 _e13 = _group_0_binding_0_fs.second;
return _e13.xyz;
}
case 2: {
vec4 _e17 = _group_0_binding_0_fs.accent;
return _e17.xyz;
}
default: {
vec3 _e19 = cream();
return _e19;
}
}
}
vec3 paper(vec3 c_2, vec2 uv_3) {
vec2 _e4 = _group_0_binding_0_fs.size;
float _e8 = noise(((uv_3 * _e4) * 0.5));
float _e15 = noise((uv_3 * 60.0));
return (c_2 * ((0.94 + (0.09 * _e8)) + (0.03 * _e15)));
}
vec3 rings(vec2 uv_4) {
vec3 c_3 = vec3(0.0);
int i_3 = 0;
vec2 _e1 = centre(uv_4);
vec4 _e4 = _group_0_binding_0_fs.back;
c_3 = _e4.xyz;
vec3 spots[5] = vec3[5](vec3(-0.52, 0.1, 0.46), vec3(0.5, -0.16, 0.5), vec3(0.02, 0.38, 0.3), vec3(-0.1, -0.4, 0.26), vec3(0.86, 0.42, 0.28));
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e122 = i_3;
i_3 = (_e122 + 1);
}
loop_init = false;
int _e30 = i_3;
if ((_e30 < 5)) {
} else {
break;
}
{
int _e33 = i_3;
vec3 s_1 = spots[_e33];
int _e35 = i_3;
float k_3 = float(_e35);
float _e38 = ratio();
float _e47 = _group_0_binding_0_fs.time;
float _e54 = _group_0_binding_0_fs.time;
vec2 q_1 = ((_e1 - (s_1.xy * vec2((_e38 / 1.78), 1.0))) - (0.02 * vec2(sin(((_e47 * 0.3) + k_3)), cos(((_e54 * 0.23) + (k_3 * 2.0))))));
float r_1 = length(q_1);
int _e67 = i_3;
float _e68 = sub(_e67);
float size = (s_1.z * (0.86 + (0.24 * _e68)));
if ((r_1 > size)) {
continue;
}
float t_1 = ((r_1 / size) * 7.0);
int ring = int(floor(t_1));
float _e82 = band((float(ring) / 7.0));
float edge = fract(t_1);
int _e84 = i_3;
vec3 _e88 = warm(((ring + _e84) + 1));
c_3 = _e88;
vec3 _e89 = c_3;
int _e90 = i_3;
vec3 _e94 = warm(((ring + _e90) + 2));
c_3 = mix(_e89, _e94, ((lisse(0.02, 0.0, (edge - (0.1 + (0.75 * _e82)))) * step(edge, (0.1 + (0.75 * _e82)))) * 0.9));
vec3 _e112 = c_3;
c_3 = (_e112 * (0.9 + (0.1 * lisse(size, (size - 0.03), r_1))));
}
}
vec3 _e124 = c_3;
vec3 _e125 = paper(_e124, uv_4);
return _e125;
}
vec3 ribbons(vec2 uv_5) {
vec2 p_2 = vec2(0.0);
float t = 0.0;
vec3 c_4 = vec3(0.0);
bool local = false;
vec2 _e1 = centre(uv_5);
p_2 = _e1;
float _e4 = p_2.x;
float _e9 = _group_0_binding_0_fs.time;
float _e19 = _group_0_binding_0_fs.level1_.y;
float sway = ((0.05 * sin(((_e4 * 3.0) + (_e9 * 0.5)))) * (0.6 + (1.4 * _e19)));
float _e26 = p_2.y;
p_2.y = (_e26 + sway);
float _e31 = _group_0_binding_0_fs.bass;
float w = (0.06 + (0.018 * _e31));
vec2 _e36 = p_2;
vec2 q_2 = (_e36 - vec2(-0.42, -0.1));
if ((q_2.x < 0.0)) {
t = ((q_2.y - 0.34) + ((6.0 * w) * 0.5));
float _e53 = t;
t = ((q_2.y < 0.0) ? 99.0 : _e53);
float l = -(q_2.x);
if ((q_2.y >= 0.0)) {
t = ((q_2.y - 0.34) / w);
} else {
t = 99.0;
}
} else {
if ((q_2.y > 0.0)) {
t = ((length(q_2) - 0.34) / w);
} else {
t = ((q_2.x - 0.34) / w);
}
}
vec3 _e77 = cream();
vec4 _e80 = _group_0_binding_0_fs.accent;
vec3 back = mix(_e77, _e80.xyz, 0.12);
c_4 = back;
float _e85 = t;
float s_2 = (_e85 + (6.0 * 0.5));
if ((s_2 >= 0.0)) {
local = (s_2 < 6.0);
} else {
local = false;
}
bool _e95 = local;
if (_e95) {
int i_6 = int(floor(s_2));
float f_2 = fract(s_2);
float _e103 = band(((float(i_6) + 0.5) / 6.0));
float k_4 = (float(i_6) / (6.0 - 1.0));
vec4 _e110 = _group_0_binding_0_fs.accent;
vec3 _e112 = cream();
vec4 _e117 = _group_0_binding_0_fs.second;
vec4 _e121 = _group_0_binding_0_fs.back;
vec3 col = mix(mix(_e110.xyz, _e112, 0.25), mix(_e117.xyz, _e121.xyz, 0.35), k_4);
float run = (q_2.x + q_2.y);
float _e133 = _group_0_binding_0_fs.time;
float flash = exp((-(pow((fract((((run * 0.35) - (_e133 * 0.25)) + (k_4 * 0.4))) - 0.5), 2.0)) * 60.0));
float _e158 = _group_0_binding_0_fs.onset.y;
c_4 = mix(back, (col * ((0.82 + (0.35 * _e103)) + ((0.25 * flash) * _e158))), (((lisse(0.0, 0.03, f_2) * lisse(1.0, 0.97, f_2)) * 0.98) + 0.02));
}
vec2 _e174 = p_2;
vec2 sun = (_e174 - vec2(0.52, -0.22));
float d = length(sun);
float _e182 = _group_0_binding_0_fs.beat;
float r_2 = (0.17 + (0.02 * _e182));
vec3 _e187 = c_4;
vec4 _e190 = _group_0_binding_0_fs.accent;
c_4 = mix(_e187, _e190.xyz, lisse((r_2 + 0.002), (r_2 - 0.002), d));
vec3 _e198 = c_4;
c_4 = mix(_e198, back, ((step(d, r_2) * step(0.62, fract((sun.y * 22.0)))) * step(0.0, sun.y)));
vec3 _e212 = c_4;
vec3 _e213 = paper(_e212, uv_5);
return _e213;
}
vec3 spiral(vec2 uv_6) {
vec3 c_5 = vec3(0.0);
vec2 _e1 = centre(uv_6);
float r_3 = (length(_e1) + 0.0001);
float a = atan(_e1.y, _e1.x);
float _e12 = _group_0_binding_0_fs.time;
float _e25 = _group_0_binding_0_fs.level1_.y;
float petals = ((0.13 * sin(((a * 8.0) + (sin((_e12 * 0.2)) * 3.0)))) * (0.35 + _e25));
float _e41 = _group_0_binding_0_fs.time;
float _e47 = _group_0_binding_0_fs.beat;
float s_3 = (((((a / TAU) * 4.0) + (log((r_3 + (petals * r_3))) * 2.3)) - (_e41 * 0.28)) - (0.1 * _e47));
int i_7 = int(floor((s_3 * 1.0)));
float f_3 = fract(s_3);
float e = (0.004 / r_3);
float _e63 = band(clamp((r_3 * 1.2), 0.0, 1.0));
vec3 _e64 = warm(i_7);
vec3 _e67 = warm((i_7 + 1));
c_5 = mix(_e64, _e67, lisse(((1.0 - (e * 2.0)) - 0.02), 1.0, f_3));
float rib = (0.18 + (0.34 * _e63));
vec3 _e82 = c_5;
vec3 _e85 = warm((i_7 + 2));
c_5 = mix(_e82, _e85, (lisse((rib + 0.02), rib, abs((f_3 - 0.5))) * 0.85));
float _e97 = _group_0_binding_0_fs.bass;
float heart = (0.055 + (0.035 * _e97));
vec3 _e102 = c_5;
vec3 _e103 = cream();
c_5 = mix(_e102, _e103, lisse((heart + 0.003), (heart - 0.003), r_3));
vec3 _e110 = c_5;
vec4 _e113 = _group_0_binding_0_fs.accent;
c_5 = mix(_e110, _e113.xyz, lisse(((heart * 0.6) + 0.003), ((heart * 0.6) - 0.003), r_3));
vec3 _e125 = c_5;
vec3 _e126 = paper(_e125, uv_6);
return _e126;
}
float soft(vec2 p_3, float b, float r) {
vec2 q_3 = ((abs(p_3) - vec2(b)) + vec2(r));
return ((length(max(q_3, vec2(0.0))) + min(max(q_3.x, q_3.y), 0.0)) - r);
}
vec3 wallpaper(vec2 uv_7) {
vec2 p_4 = vec2(0.0);
vec3 c_6 = vec3(0.0);
vec2 _e2 = centre(uv_7);
float _e6 = _group_0_binding_0_fs.time;
float _e11 = _group_0_binding_0_fs.time;
p_4 = ((_e2 * 4.0) + vec2((_e6 * 0.1), (_e11 * 0.06)));
float _e18 = p_4.y;
float row = floor(_e18);
float _e21 = p_4.x;
p_4.x = (_e21 + (0.5 * (row - 2.0 * trunc(row / 2.0))));
vec2 _e27 = p_4;
vec2 id = floor(_e27);
vec2 _e29 = p_4;
vec2 q_4 = (fract(_e29) - vec2(0.5));
float _e36 = hash((id * 1.7));
int which = int((_e36 * 11.99));
float _e40 = note(which);
float _e41 = hash(id);
float _e45 = band(fract((_e41 * 3.0)));
vec4 _e48 = _group_0_binding_0_fs.back;
c_6 = _e48.xyz;
float _e53 = soft(q_4, 0.47, 0.2);
float e_1 = ((0.006 * 4.0) / 4.0);
vec3 _e58 = c_6;
vec4 _e61 = _group_0_binding_0_fs.second;
c_6 = mix(_e58, _e61.xyz, lisse(e_1, -(e_1), _e53));
float grow = (0.05 * _e40);
vec3 _e68 = c_6;
vec4 _e71 = _group_0_binding_0_fs.accent;
float _e77 = soft(q_4, (0.35 + grow), 0.18);
c_6 = mix(_e68, _e71.xyz, lisse(e_1, -(e_1), _e77));
vec3 _e80 = c_6;
vec3 _e81 = cream();
float _e88 = soft(q_4, (0.23 + (0.09 * _e45)), 0.15);
c_6 = mix(_e80, _e81, lisse(e_1, -(e_1), _e88));
vec3 _e91 = c_6;
vec3 _e92 = warm(which);
c_6 = mix(_e91, _e92, lisse(e_1, -(e_1), ((length(q_4) - 0.06) - (0.12 * _e40))));
vec3 _e102 = c_6;
vec3 _e108 = paper((_e102 * (0.8 + (0.35 * _e40))), uv_7);
return _e108;
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec3 c = vec3(0.0);
float k_5 = _group_0_binding_0_fs.look.y;
int _e6 = variant();
switch(_e6) {
case 1: {
vec3 _e8 = ribbons(in_.uv);
c = _e8;
break;
}
case 2: {
vec3 _e10 = spiral(in_.uv);
c = _e10;
break;
}
case 3: {
vec3 _e12 = wallpaper(in_.uv);
c = _e12;
break;
}
default: {
vec3 _e14 = rings(in_.uv);
c = _e14;
break;
}
}
vec3 _e15 = c;
float _e22 = vignette(in_.uv, 0.28);
vec4 _e25 = dither(((_e15 * mix(1.0, k_5, 0.4)) * _e22), in_.uv);
_fs2p_location0 = _e25;
return;
}
