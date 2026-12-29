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
float f_1 = (clamp(x, 0.0, 1.0) * 63.0);
uint i_2 = uint(f_1);
uint j = min((i_2 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_2 / 4u)][(i_2 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f_1));
}
float peak(float x_1) {
uint i_3 = uint((clamp(x_1, 0.0, 1.0) * 63.0));
float _e15 = _group_0_binding_0_fs.peaks[(i_3 / 4u)][(i_3 % 4u)];
return _e15;
}
float wave(float x_2) {
float f_2 = (clamp(x_2, 0.0, 1.0) * 255.0);
uint i_4 = uint(f_2);
uint j_1 = min((i_4 + 1u), 255u);
float _e19 = _group_0_binding_0_fs.wave[(i_4 / 4u)][(i_4 % 4u)];
float _e28 = _group_0_binding_0_fs.wave[(j_1 / 4u)][(j_1 % 4u)];
return mix(_e19, _e28, fract(f_2));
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
vec2 f_3 = fract(p_1);
vec2 s = ((f_3 * f_3) * (vec2(3.0) - (2.0 * f_3)));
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
vec3 tint(float t) {
vec4 _e3 = _group_0_binding_0_fs.second;
vec4 _e7 = _group_0_binding_0_fs.accent;
return mix(_e3.xyz, _e7.xyz, clamp(t, 0.0, 1.0));
}
vec3 film(vec3 c_2) {
return (vec3(1.0) - exp((-(max(c_2, vec3(0.0))) * 1.3)));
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
float gloss(float f) {
return (((0.55 + (0.45 * lisse(0.0, 0.35, f))) - (0.35 * lisse(0.35, 0.4, f))) + (0.1 * f));
}
vec3 bars(vec2 uv_3) {
vec3 back = vec3(0.0);
vec3 r = vec3(0.0);
float x_3 = abs(((uv_3.x * 2.0) - 1.0));
float i_6 = floor((x_3 * 40.0));
float f_4 = fract((x_3 * 40.0));
float c_5 = (((i_6 + 0.5) / 40.0) * 0.94);
float up = (0.7 - uv_3.y);
float y = ((up < 0.0) ? (-(up) * 1.9) : up);
float dim = ((up < 0.0) ? (0.3 * exp((up * 7.0))) : 1.0);
float _e35 = band(c_5);
float h_1 = (0.012 + (_e35 * 0.6));
float _e40 = peak(c_5);
float top = (0.018 + (_e40 * 0.6));
float wide = lisse(0.44, 0.4, abs((f_4 - 0.5)));
vec4 _e53 = _group_0_binding_0_fs.back;
vec4 _e59 = _group_0_binding_0_fs.back;
back = mix((_e53.xyz * 1.6), (_e59.xyz * 0.4), (distance(uv_3, vec2(0.5, 0.7)) * 1.3));
vec3 _e70 = back;
vec4 _e73 = _group_0_binding_0_fs.second;
float _e85 = _group_0_binding_0_fs.bass;
back = (_e70 + (((_e73.xyz * 0.16) * exp((-(abs(up)) * 9.0))) * (0.6 + _e85)));
vec4 _e92 = _group_0_binding_0_fs.second;
vec4 _e96 = _group_0_binding_0_fs.accent;
vec3 col_1 = mix(_e92.xyz, _e96.xyz, clamp((y / 0.55), 0.0, 1.0));
vec3 _e104 = back;
r = _e104;
float body = (wide * lisse((h_1 + 0.002), (h_1 - 0.002), y));
vec3 _e112 = r;
float _e113 = gloss(f_4);
r = mix(_e112, (col_1 * (0.5 + (0.75 * _e113))), (body * dim));
float cap = (wide * lisse(0.0055, 0.0035, abs((y - top))));
vec3 _e127 = r;
vec4 _e132 = _group_0_binding_0_fs.accent;
r = mix(_e127, mix(vec3(1.0), _e132.xyz, 0.25), (cap * dim));
vec3 _e138 = r;
float _e150 = _group_0_binding_0_fs.onset.x;
r = (_e138 + ((((col_1 * exp((-(max((y - h_1), 0.0)) * 16.0))) * (0.1 + (0.28 * _e150))) * dim) * (1.0 - body)));
vec3 _e161 = r;
return _e161;
}
vec3 display(vec2 uv_4) {
float on = 0.0;
float _e1 = ratio();
vec2 px = vec2(floor((_e1 * 72.0)), 72.0);
vec2 id = floor((uv_4 * px));
vec2 f_5 = fract((uv_4 * px));
vec2 q_1 = ((id + vec2(0.5)) / px);
float dot_ = lisse(0.5, 0.4, max(abs((f_5.x - 0.5)), abs((f_5.y - 0.5))));
float _e30 = wave(q_1.x);
float w = (0.25 - (_e30 * 0.2));
float _e40 = wave((q_1.x + (1.0 / px.x)));
float w2_ = (0.25 - (_e40 * 0.2));
float _e45 = on;
on = max(_e45, (step((min(w, w2_) - (0.6 / px.y)), q_1.y) * step(q_1.y, (max(w, w2_) + (0.6 / px.y)))));
float n = floor((px.x / 5.0));
float i_7 = floor((q_1.x * n));
float gap = step(1.0, (id.x - floor(((i_7 * px.x) / n))));
float c_6 = (((i_7 + 0.5) / n) * 0.95);
float y_1 = (0.95 - q_1.y);
float _e85 = band(c_6);
float bar = (step(y_1, (_e85 * 0.42)) * step(0.0, y_1));
float _e92 = peak(c_6);
float cap_1 = step(abs(((y_1 - (_e92 * 0.42)) - 0.014)), (0.5 / px.y));
float _e103 = on;
on = max(_e103, (gap * max((bar * step(1.0, ((id.y - 2.0 * trunc(id.y / 2.0)) + step(0.3, y_1)))), cap_1)));
float _e116 = on;
on = max(_e116, (step(abs((q_1.y - 0.5)), (0.4 / px.y)) * step(1.0, (id.x - 3.0 * trunc(id.x / 3.0)))));
vec4 _e134 = _group_0_binding_0_fs.accent;
vec4 _e138 = _group_0_binding_0_fs.second;
vec3 hot = mix(_e134.xyz, _e138.xyz, (lisse(0.22, 0.42, y_1) * step(0.52, q_1.y)));
float glass = (0.05 * lisse(0.55, 0.0, distance(uv_4, vec2(0.25, 0.1))));
vec4 _e159 = _group_0_binding_0_fs.back;
vec4 _e165 = _group_0_binding_0_fs.accent;
float _e171 = on;
float _e176 = _group_0_binding_0_fs.beat;
float _e183 = on;
return (((((_e159.xyz * 0.7) + ((_e165.xyz * 0.035) * dot_)) + (((hot * _e171) * dot_) * (0.85 + (0.35 * _e176)))) + ((hot * _e183) * 0.12)) + vec3(glass));
}
vec4 bubble(vec2 p_2, float r_1, vec3 col) {
float d = (length(p_2) / r_1);
if ((d > 1.0)) {
return vec4(0.0);
}
float rim = pow(d, 5.0);
float shine = lisse(0.42, 0.1, length((((p_2 / vec2(r_1)) - vec2(-0.32, -0.42)) * vec2(1.0, 1.7))));
float low = lisse(0.65, 0.1, length((((p_2 / vec2(r_1)) - vec2(0.15, 0.55)) * vec2(0.8, 1.6))));
vec3 c_7 = (((col * (0.35 + (0.8 * rim))) + ((vec3(1.0) * shine) * 0.95)) + ((mix(col, vec3(1.0), 0.6) * low) * 0.45));
return vec4(c_7, ((((0.22 + (0.65 * rim)) + (shine * 0.8)) + (low * 0.3)) * lisse(1.0, 0.96, d)));
}
vec3 water(vec2 uv_5) {
vec3 c_3 = vec3(0.0);
int l = 0;
vec2 _e1 = centre(uv_5);
vec4 _e4 = _group_0_binding_0_fs.second;
vec4 _e12 = _group_0_binding_0_fs.second;
vec3 sky = mix(mix(_e4.xyz, vec3(1.0), 0.55), (_e12.xyz * 0.55), lisse(0.0, 0.9, uv_5.y));
float _e36 = _group_0_binding_0_fs.time;
float hill = ((0.24 + (0.05 * sin(((_e1.x * 2.2) + 0.7)))) + (0.05 * sin(((_e1.x * 4.1) + (_e36 * 0.05)))));
float wet = lisse(-0.004, 0.004, (_e1.y - hill));
vec4 _e51 = _group_0_binding_0_fs.accent;
c_3 = mix(sky, (mix(_e51.xyz, vec3(1.0), 0.25) * (1.0 - (0.8 * (_e1.y - hill)))), wet);
vec3 _e66 = c_3;
float _e79 = _group_0_binding_0_fs.beat;
c_3 = (_e66 + (vec3(0.3, 0.3, 0.3) * exp((-(length((_e1 - vec2(0.55, -0.42)))) * (3.2 - _e79)))));
vec2 flare = (_e1 - vec2(0.55, -0.42));
vec3 _e90 = c_3;
float _e98 = _group_0_binding_0_fs.time;
c_3 = (_e90 + vec3(((0.12 * pow(max(sin(((atan(flare.y, flare.x) * 9.0) + (_e98 * 0.1))), 0.0), 6.0)) * exp((-(length(flare)) * 1.6)))));
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e212 = l;
l = (_e212 + 1);
}
loop_init = false;
int _e119 = l;
if ((_e119 < 4)) {
} else {
break;
}
{
int _e122 = l;
float k_2 = float(_e122);
float s_1 = (3.0 + (k_2 * 1.6));
float _e130 = _group_0_binding_0_fs.time;
float _e139 = _group_0_binding_0_fs.time;
vec2 move = vec2((sin(((_e130 * 0.2) + k_2)) * 0.1), (_e139 * (0.1 + (0.035 * k_2))));
vec2 g = (((_e1 * s_1) + move) + vec2((k_2 * 7.3)));
vec2 id_1 = floor(g);
float _e157 = hash((id_1 + vec2((k_2 * 31.0))));
if ((_e157 < 0.45)) {
continue;
}
float _e163 = band(fract((_e157 * 7.0)));
float pulse = (0.55 + (0.75 * _e163));
float r_2 = ((0.36 * pulse) * (0.5 + (0.5 * _e157)));
float _e181 = _group_0_binding_0_fs.time;
vec2 at = ((fract(g) - vec2(0.5)) - vec2((0.14 * sin(((_e181 * 0.9) + (_e157 * 40.0)))), 0.0));
vec3 _e196 = tint(fract((_e157 * 5.0)));
vec4 _e201 = bubble(at, r_2, mix(_e196, vec3(1.0), 0.25));
vec3 _e202 = c_3;
c_3 = mix(_e202, _e201.xyz, (_e201.w * (0.9 - (0.14 * k_2))));
}
}
vec3 _e214 = c_3;
return _e214;
}
vec3 swirl(vec2 uv_6) {
vec3 c_4 = vec3(0.0);
int i_1 = 0;
vec2 _e1 = centre(uv_6);
float r_3 = (length(_e1) + 0.0001);
float a = atan(_e1.y, _e1.x);
vec4 _e10 = _group_0_binding_0_fs.back;
c_4 = (_e10.xyz * 0.5);
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e104 = i_1;
i_1 = (_e104 + 1);
}
loop_init_1 = false;
int _e17 = i_1;
if ((_e17 < 5)) {
} else {
break;
}
{
int _e20 = i_1;
float k_3 = float(_e20);
float _e31 = _group_0_binding_0_fs.time;
float turn = (((a + (log(r_3) * (1.6 + (0.3 * k_3)))) - (_e31 * (0.35 + (0.1 * k_3)))) + (k_3 * 1.3));
float arms = (3.0 + k_3);
int _e43 = i_1;
float _e44 = sub(_e43);
float s_2 = pow((0.5 + (0.5 * cos((turn * arms)))), (10.0 - (6.0 * _e44)));
float _e67 = _group_0_binding_0_fs.time;
float _e70 = noise(vec2((((turn * 9.0) / TAU) * 3.0), ((log(r_3) * 3.0) - _e67)));
float ray = (0.5 + (0.5 * _e70));
vec3 _e75 = c_4;
vec3 _e82 = tint(fract(((k_3 * 0.29) + (0.2 * r_3))));
c_4 = (_e75 + (((((_e82 * s_2) * ray) * (0.25 + (1.1 * _e44))) * exp((-(r_3) * (2.6 - (1.2 * _e44))))) * lisse(0.02, 0.18, r_3)));
}
}
vec3 _e106 = c_4;
vec4 _e109 = _group_0_binding_0_fs.accent;
float _e118 = _group_0_binding_0_fs.beat;
float _e128 = _group_0_binding_0_fs.bass;
c_4 = (_e106 + ((mix(_e109.xyz, vec3(1.0), 0.6) * exp((-(r_3) * (16.0 - (9.0 * _e118))))) * (0.6 + _e128)));
vec3 _e133 = c_4;
vec3 _e136 = film((_e133 * 1.25));
return _e136;
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec3 c = vec3(0.0);
float k_4 = _group_0_binding_0_fs.look.y;
int _e6 = variant();
switch(_e6) {
case 1: {
vec3 _e8 = display(in_.uv);
c = _e8;
break;
}
case 2: {
vec3 _e10 = water(in_.uv);
c = _e10;
break;
}
case 3: {
vec3 _e12 = swirl(in_.uv);
c = _e12;
break;
}
default: {
vec3 _e14 = bars(in_.uv);
c = _e14;
break;
}
}
vec3 _e15 = c;
float _e22 = vignette(in_.uv, 0.3);
vec4 _e25 = dither(((_e15 * mix(1.0, k_4, 0.6)) * _e22), in_.uv);
_fs2p_location0 = _e25;
return;
}
