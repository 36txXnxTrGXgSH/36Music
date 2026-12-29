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
uint i_1 = uint(f);
uint j = min((i_1 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_1 / 4u)][(i_1 % 4u)];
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
float loopband(float s) {
float _e9 = band((1.0 - abs(((fract(s) * 2.0) - 1.0))));
return _e9;
}
float vignette(vec2 uv_1, float k) {
return (1.0 - (k * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
vec4 segments(Out in_1) {
vec3 c_1 = vec3(0.0);
float _e4 = _group_0_binding_0_fs.size.x;
float n = clamp(floor((_e4 / 14.0)), 24.0, 96.0);
float x_1 = (in_1.uv.x * n);
float id = floor(x_1);
float f_1 = fract(x_1);
float _e19 = band(((id + 0.5) / n));
float bar = (lisse(0.08, 0.14, f_1) * lisse(0.92, 0.86, f_1));
vec4 _e30 = _group_0_binding_0_fs.back;
c_1 = (_e30.xyz * (1.0 - (0.35 * distance(in_1.uv, vec2(0.5)))));
vec4 _e44 = _group_0_binding_0_fs.second;
vec4 _e48 = _group_0_binding_0_fs.accent;
vec3 tint_1 = mix(_e44.xyz, _e48.xyz, ((id + 0.5) / n));
if ((in_1.uv.y < 0.74)) {
float h_1 = ((0.74 - in_1.uv.y) / 0.74);
float top = (_e19 * 0.94);
float lit = step(h_1, top);
float _e67 = _group_0_binding_0_fs.size.y;
float seg = lisse(0.0, 0.25, fract((((h_1 * _e67) * 0.74) / 9.0)));
vec3 _e76 = c_1;
c_1 = (_e76 + ((((tint_1 * bar) * lit) * seg) * (0.45 + ((0.75 * h_1) / max(top, 0.05)))));
vec3 _e89 = c_1;
c_1 = (_e89 + (((tint_1 * exp((-(abs((h_1 - top))) * 26.0))) * _e19) * 0.35));
} else {
float h_2 = ((in_1.uv.y - 0.74) / (1.0 - 0.74));
float lit_1 = step(h_2, (_e19 * 0.9));
vec3 _e110 = c_1;
c_1 = (_e110 + ((((tint_1 * bar) * lit_1) * 0.28) * (1.0 - h_2)));
}
vec3 _e119 = c_1;
vec4 _e122 = _group_0_binding_0_fs.accent;
float _e126 = _group_0_binding_0_fs.beat;
c_1 = (_e119 + ((_e122.xyz * _e126) * 0.05));
vec3 _e131 = c_1;
vec4 _e133 = dither(_e131, in_1.uv);
return _e133;
}
vec3 mirror(vec2 uv_2) {
float _e4 = _group_0_binding_0_fs.size.x;
float n_1 = clamp(floor((_e4 / 16.0)), 20.0, 90.0);
float x_2 = (uv_2.x * n_1);
float id_1 = floor(x_2);
float _e24 = band((abs(((((id_1 + 0.5) / n_1) * 2.0) - 1.0)) * 0.95));
float _e28 = _group_0_binding_0_fs.size.x;
float w = (_e28 / n_1);
float _e35 = _group_0_binding_0_fs.size.y;
float h_3 = max(((_e24 * 0.4) * _e35), (w * 0.2));
float _e50 = _group_0_binding_0_fs.size.y;
vec2 p_1 = vec2(((fract(x_2) - 0.5) * w), ((uv_2.y - 0.5) * _e50));
float d = (length(vec2(p_1.x, max((abs(p_1.y) - h_3), 0.0))) - (w * 0.28));
vec3 _e70 = tint(abs(((uv_2.x * 2.0) - 1.0)));
return (_e70 * ((lisse(1.0, -1.0, d) * (0.6 + (0.6 * _e24))) + ((exp((-(max(d, 0.0)) * 0.12)) * 0.25) * _e24)));
}
vec3 wheel(vec2 uv_3) {
vec3 o = vec3(0.0);
float _e4 = ratio();
float _e8 = ratio();
vec2 p_2 = (((uv_3 - vec2(0.5)) * vec2(_e4, 1.0)) / vec2(min(_e8, 1.0)));
float r = length(p_2);
float a = ((atan(p_2.x, -(p_2.y)) / TAU) + 0.5);
float id_2 = floor((a * 120.0));
float f_2 = abs((fract((a * 120.0)) - 0.5));
float _e33 = loopband(((id_2 + 0.5) / 120.0));
float _e36 = _group_0_binding_0_fs.beat;
float base = (0.2 + (0.012 * _e36));
float _e44 = _group_0_binding_0_fs.size.y;
float px = (1.0 / _e44);
float bar_1 = lisse((0.32 + (px * 40.0)), 0.3, f_2);
float out_ = (step(base, r) * step(r, ((base + 0.006) + (_e33 * 0.24))));
float inner = (step(r, (base - 0.008)) * step(((base - 0.012) - (_e33 * 0.07)), r));
vec4 _e73 = _group_0_binding_0_fs.accent;
vec4 _e77 = _group_0_binding_0_fs.second;
vec3 c_3 = mix(_e73.xyz, _e77.xyz, abs(((a * 2.0) - 1.0)));
o = ((c_3 * bar_1) * ((out_ * (0.7 + ((r - base) * 2.0))) + (inner * 0.35)));
vec3 _e97 = o;
float _e107 = _group_0_binding_0_fs.bass;
o = (_e97 + ((c_3 * exp((-(abs((r - base))) * 26.0))) * (0.1 + (0.3 * _e107))));
vec3 _e114 = o;
vec4 _e117 = _group_0_binding_0_fs.accent;
float _e123 = _group_0_binding_0_fs.beat;
return (_e114 + (((_e117.xyz * 0.1) * _e123) * exp((-(r) * 7.0))));
}
vec3 hills(vec2 uv_4) {
vec3 c_2 = vec3(0.0);
int i = 3;
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e106 = i;
i = (_e106 - 1);
}
loop_init = false;
int _e6 = i;
if ((_e6 >= 0)) {
} else {
break;
}
{
int _e9 = i;
float k_1 = (float(_e9) / 3.0);
float _e20 = _group_0_binding_0_fs.time;
float x_3 = fract((((uv_4.x * 0.5) + 0.25) + (0.04 * sin(((_e20 * 0.2) + (k_1 * 4.0))))));
float _e33 = band((x_3 - 0.012));
float _e34 = band(x_3);
float _e39 = band((x_3 + 0.012));
float v = ((((_e33 + (_e34 * 2.0)) + _e39) * 0.25) * (0.8 - (0.42 * k_1)));
float y = ((0.8 - (0.1 * k_1)) - (v * 0.62));
float _e60 = _group_0_binding_0_fs.size.y;
float d_1 = ((uv_4.y - y) * _e60);
vec3 _e64 = tint((1.0 - k_1));
vec3 _e65 = c_2;
c_2 = mix(_e65, ((_e64 * (0.16 + (0.42 * (1.0 - k_1)))) * (1.0 - clamp(((uv_4.y - y) * 1.5), 0.0, 0.85))), lisse(-1.0, 1.0, d_1));
vec3 _e87 = c_2;
c_2 = (_e87 + (_e64 * ((exp((-(abs(d_1)) * 0.35)) * 0.8) + (exp((-(abs(d_1)) * 0.05)) * 0.12))));
}
}
vec3 _e108 = c_2;
return _e108;
}
vec3 dots(vec2 uv_5) {
float _e4 = _group_0_binding_0_fs.size.y;
float cell = clamp((_e4 / 34.0), 7.0, 22.0);
vec2 _e12 = _group_0_binding_0_fs.size;
vec2 n_2 = floor((_e12 / vec2(cell)));
vec2 q_1 = (uv_5 * n_2);
vec2 id_3 = floor(q_1);
float _e23 = band(((id_3.x + 0.5) / n_2.x));
float v_1 = (_e23 * 0.92);
float h_4 = (1.0 - ((id_3.y + 0.5) / n_2.y));
float d_2 = length((fract(q_1) - vec2(0.5)));
float lit_2 = lisse(0.02, -0.02, (h_4 - v_1));
vec4 _e44 = _group_0_binding_0_fs.second;
vec4 _e48 = _group_0_binding_0_fs.accent;
vec3 c_4 = mix(_e44.xyz, _e48.xyz, (h_4 * 1.2));
float head = exp(((-(abs((h_4 - v_1))) * n_2.y) * 0.8));
return (((c_4 * lisse(0.42, 0.3, d_2)) * ((0.05 + (lit_2 * (0.4 + (0.6 * h_4)))) + (head * 0.9))) + ((c_4 * lit_2) * 0.05));
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec4 _e3 = _group_0_binding_0_fs.back;
float _e7 = vignette(in_.uv, 0.4);
vec3 b = (_e3.xyz * _e7);
int _e9 = variant();
switch(_e9) {
case 1: {
vec3 _e11 = mirror(in_.uv);
float _e15 = _group_0_binding_0_fs.look.y;
vec4 _e19 = dither((b + (_e11 * _e15)), in_.uv);
_fs2p_location0 = _e19;
return;
}
case 2: {
vec3 _e21 = wheel(in_.uv);
float _e25 = _group_0_binding_0_fs.look.y;
vec4 _e29 = dither((b + (_e21 * _e25)), in_.uv);
_fs2p_location0 = _e29;
return;
}
case 3: {
vec3 _e31 = hills(in_.uv);
float _e35 = _group_0_binding_0_fs.look.y;
vec4 _e39 = dither((b + (_e31 * _e35)), in_.uv);
_fs2p_location0 = _e39;
return;
}
case 4: {
vec3 _e41 = dots(in_.uv);
float _e45 = _group_0_binding_0_fs.look.y;
vec4 _e49 = dither((b + (_e41 * _e45)), in_.uv);
_fs2p_location0 = _e49;
return;
}
default: {
vec4 _e50 = segments(in_);
float _e54 = _group_0_binding_0_fs.look.y;
_fs2p_location0 = (_e50 * vec4(vec3(_e54), 1.0));
return;
}
}
}
