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
uint i = uint(f);
uint j = min((i + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i / 4u)][(i % 4u)];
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
float loopband(float s) {
float _e9 = band((1.0 - abs(((fract(s) * 2.0) - 1.0))));
return _e9;
}
vec3 film(vec3 c_2) {
return (vec3(1.0) - exp((-(max(c_2, vec3(0.0))) * 1.3)));
}
vec3 code(vec2 uv_1) {
float _e4 = _group_0_binding_0_fs.size.y;
float cell = max(floor((_e4 / 34.0)), 9.0);
vec2 _e12 = _group_0_binding_0_fs.size;
vec2 n = floor((_e12 / vec2(cell)));
vec2 _e18 = _group_0_binding_0_fs.size;
vec2 q_1 = ((uv_1 * _e18) / vec2(cell));
vec2 id = floor(q_1);
vec2 f_1 = fract(q_1);
float _e27 = hash(vec2(id.x, 3.0));
float _e31 = band(fract((_e27 * 5.0)));
float _e34 = _group_0_binding_0_fs.time;
float head = (fract((_e27 + (_e34 * (0.09 + (0.16 * _e27))))) * 1.6);
float y = (id.y / n.y);
float trail = ((y < head) ? exp((-((head - y)) * (6.0 - (3.5 * _e31)))) : 0.0);
vec2 g = floor((f_1 * vec2(6.0, 8.0)));
float _e65 = _group_0_binding_0_fs.time;
float _e66 = hash(id);
float _e77 = hash((id + vec2((floor((_e65 * (1.0 + (5.0 * _e66)))) * 3.0))));
float _e90 = hash(vec2((min(g.x, (4.0 - g.x)) + ((9.0 * _e77) * 40.0)), g.y));
float on = ((step(0.5, _e90) * step(g.x, 4.5)) * step(g.y, 6.5));
float first = step(abs((head - y)), (1.2 / n.y));
vec3 _e111 = tint((0.3 + (0.7 * _e31)));
return (on * (((_e111 * trail) * (0.35 + (1.3 * _e31))) + (vec3(0.9) * first)));
}
vec3 screen(vec2 uv0_) {
vec2 p_1 = vec2(0.0);
vec3 c_3 = vec3(0.0);
p_1 = ((uv0_ * 2.0) - vec2(1.0));
vec2 _e7 = p_1;
float _e9 = p_1.y;
float _e11 = p_1.y;
float _e14 = p_1.x;
float _e16 = p_1.x;
p_1 = (_e7 * (vec2(1.0) + (0.09 * vec2((_e9 * _e11), (_e14 * _e16)))));
vec2 _e25 = p_1;
vec2 uv_3 = ((_e25 * 0.5) + vec2(0.5));
float _e32 = p_1.x;
float _e35 = p_1.y;
if ((max(abs(_e32), abs(_e35)) > 1.0)) {
return vec3(0.0);
}
float _e42 = ratio();
vec2 n_1 = vec2(floor((28.0 * _e42)), 28.0);
vec2 id_1 = floor((uv_3 * n_1));
vec2 f_2 = fract((uv_3 * n_1));
float _e57 = band(((id_1.x + 0.5) / n_1.x));
float h_1 = (1.0 - ((id_1.y + 0.5) / n_1.y));
vec3 _e67 = tint((h_1 * 1.3));
c_3 = (((_e67 * step(h_1, (_e57 * 0.9))) * step(0.12, f_2.x)) * step(0.14, f_2.y));
vec3 _e81 = c_3;
vec4 _e84 = _group_0_binding_0_fs.accent;
c_3 = (_e81 + ((((_e84.xyz * 0.9) * step(abs(((floor((h_1 * n_1.y)) - floor(((_e57 * 0.9) * n_1.y))) - 1.0)), 0.1)) * step(0.12, f_2.x)) * step(0.14, f_2.y)));
float _e119 = _group_0_binding_0_fs.size.x;
vec3 px = (vec3(0.0, 1.0, 2.0) - vec3(((_e119 * uv0_.x) - 3.0 * trunc((_e119 * uv0_.x) / 3.0))));
vec3 _e126 = c_3;
float _e131 = _group_0_binding_0_fs.size.y;
c_3 = (_e126 * (0.75 + ((0.35 * sin(((uv_3.y * _e131) * 1.6))) * 0.5)));
vec3 _e143 = c_3;
c_3 = (_e143 * (vec3(1.0) + (0.22 * cos((px * 2.094)))));
float _e156 = _group_0_binding_0_fs.time;
float roll = exp((-(abs((fract((uv_3.y + (_e156 * 0.11))) - 0.5))) * 18.0));
vec3 _e168 = c_3;
vec4 _e173 = _group_0_binding_0_fs.accent;
vec2 _e185 = _group_0_binding_0_fs.size;
float _e189 = _group_0_binding_0_fs.time;
float _e194 = hash(((uv0_ * _e185) + vec2((_e189 * 60.0))));
return ((((_e168 * 1.5) + (_e173.xyz * 0.05)) * (1.0 + (0.25 * roll))) + vec3((0.03 * _e194)));
}
vec3 radar(vec2 uv_2) {
vec3 c_4 = vec3(0.0);
float _e4 = ratio();
float _e8 = ratio();
vec2 p_2 = (((uv_2 - vec2(0.5)) * vec2(_e4, 1.0)) / vec2(min(_e8, 1.0)));
float r = length(p_2);
vec4 _e16 = _group_0_binding_0_fs.accent;
vec3 c0_ = _e16.xyz;
if ((r > 0.47)) {
return ((c0_ * exp((-((r - 0.47)) * 30.0))) * 0.15);
}
float a = fract(((atan(p_2.y, p_2.x) / TAU) + 1.0));
float _e39 = _group_0_binding_0_fs.time;
float sweep = fract((_e39 * 0.16));
float after = fract((sweep - a));
c_4 = (((c0_ * exp((-(after) * 7.0))) * 0.32) + (c0_ * 0.04));
vec3 _e56 = c_4;
c_4 = (_e56 + (((c0_ * 0.35) * lisse(0.004, 0.0, (abs((fract((r * 8.51)) - 0.5)) / 8.51))) + ((c0_ * 0.22) * lisse(0.003, 0.0, min(abs(p_2.x), abs(p_2.y))))));
float id_2 = floor((a * 72.0));
float _e90 = loopband(((id_2 + 0.5) / 72.0));
float d = abs(((r - 0.1) - (_e90 * 0.33)));
vec3 _e97 = c_4;
vec4 _e100 = _group_0_binding_0_fs.second;
c_4 = (_e97 + ((((mix(_e100.xyz, vec3(1.0), 0.3) * lisse(0.012, 0.0, d)) * lisse(0.5, 0.3, abs((fract((a * 72.0)) - 0.5)))) * exp((-(fract((sweep - ((id_2 + 0.5) / 72.0)))) * 2.0))) * 1.8));
vec3 _e132 = c_4;
return (_e132 + ((c0_ * lisse(0.006, 0.0, abs((r - 0.466)))) * 0.8));
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec3 c = vec3(0.0);
int _e4 = variant();
switch(_e4) {
case 1: {
vec3 _e6 = screen(in_.uv);
c = _e6;
break;
}
case 2: {
vec3 _e8 = radar(in_.uv);
c = _e8;
break;
}
default: {
vec3 _e10 = code(in_.uv);
c = _e10;
break;
}
}
vec3 _e11 = c;
float _e15 = _group_0_binding_0_fs.look.y;
vec4 _e19 = _group_0_binding_0_fs.back;
vec3 _e24 = film(((_e11 * _e15) + (_e19.xyz * 0.1)));
vec4 _e26 = dither(_e24, in_.uv);
_fs2p_location0 = _e26;
return;
}
