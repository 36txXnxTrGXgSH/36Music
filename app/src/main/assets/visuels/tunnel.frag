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
float hash(vec2 p_1) {
uint h = 0u;
uvec2 q_1 = uvec2(ivec2(floor((p_1 * 16.0))));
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
float noise(vec2 p_2) {
vec2 i_2 = floor(p_2);
vec2 f_1 = fract(p_2);
vec2 s = ((f_1 * f_1) * (vec2(3.0) - (2.0 * f_1)));
float _e10 = hash(i_2);
float _e15 = hash((i_2 + vec2(1.0, 0.0)));
float _e22 = hash((i_2 + vec2(0.0, 1.0)));
float _e27 = hash((i_2 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s.x), mix(_e22, _e27, s.x), s.y);
}
float fbm(vec2 q) {
vec2 p_3 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i = 0;
p_3 = q;
float _e9 = _group_0_binding_0_fs.shape.z;
int n = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i;
i = (_e36 + 1);
}
loop_init = false;
int _e17 = i;
if ((_e17 < n)) {
} else {
break;
}
{
float _e19 = v;
float _e20 = a;
vec2 _e21 = p_3;
float _e22 = noise(_e21);
v = (_e19 + (_e20 * _e22));
vec2 _e25 = p_3;
p_3 = ((_e25 * 2.03) + vec2(17.0, 9.0));
float _e32 = a;
a = (_e32 * 0.5);
}
}
float _e38 = v;
return _e38;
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
mat2x2 rot(float a_1) {
return mat2x2(vec2(cos(a_1), sin(a_1)), vec2(-(sin(a_1)), cos(a_1)));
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
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec2 p = vec2(0.0);
float r = 0.0;
vec3 c = vec3(0.0);
int _e1 = variant();
float _e6 = ratio();
p = ((in_.uv - vec2(0.5)) * vec2(_e6, 1.0));
vec2 _e11 = p;
float _e14 = _group_0_binding_0_fs.time;
float _e20 = _group_0_binding_0_fs.time;
p = (_e11 + (0.1 * vec2(sin((_e14 * 0.37)), cos((_e20 * 0.29)))));
float _e30 = _group_0_binding_0_fs.time;
mat2x2 _e33 = rot((_e30 * 0.08));
vec2 _e34 = p;
p = (_e33 * _e34);
vec2 _e36 = p;
r = length(_e36);
float _e40 = p.y;
float _e42 = p.x;
float a_2 = atan(_e40, _e42);
if ((_e1 == 1)) {
float s_1 = ((fract(((a_2 / 1.0471976) + 0.5)) - 0.5) * 1.0471976);
float _e54 = r;
r = (_e54 * cos(s_1));
}
float twist = ((_e1 == 2) ? 0.55 : 0.0);
float _e62 = r;
float z = (0.32 / max(_e62, 0.004));
float _e69 = _group_0_binding_0_fs.time;
float depth = (z + (_e69 * 1.6));
float turn = ((a_2 / TAU) + ((twist * z) * 0.35));
float fog = exp((-(z) * 0.1));
if ((_e1 == 2)) {
float _e102 = fbm(((vec2(cos((turn * TAU)), sin((turn * TAU))) * 2.2) + vec2((depth * 0.55), 0.0)));
float _e115 = fbm(vec2(((sin(((turn * TAU) * 2.0)) * 1.5) + 7.0), (depth * 0.9)));
vec4 _e118 = _group_0_binding_0_fs.second;
vec4 _e122 = _group_0_binding_0_fs.accent;
float _e134 = _group_0_binding_0_fs.bass;
c = ((mix(_e118.xyz, _e122.xyz, (_e102 * 1.4)) * pow((_e102 * 1.5), 2.6)) * (0.7 + (1.6 * _e134)));
vec3 _e140 = c;
float _e150 = _group_0_binding_0_fs.energy;
c = (_e140 + (((vec3(1.0) * pow(_e115, 7.0)) * 9.0) * (0.4 + _e150)));
} else {
float sides = ((_e1 == 1) ? 6.0 : 24.0);
float id = floor((depth * 1.5));
float f_2 = fract((depth * 1.5));
float sec = floor((fract(turn) * sides));
float g = fract((fract(turn) * sides));
float _e173 = hash(vec2(sec, id));
float _e174 = band(_e173);
float w = (0.02 + (0.01 * z));
float ring = lisse(w, 0.0, min(f_2, (1.0 - f_2)));
float rail = lisse((w * 2.0), 0.0, min(g, (1.0 - g)));
float panel = (((_e174 * _e174) * lisse(0.02, 0.12, min(f_2, (1.0 - f_2)))) * lisse(0.03, 0.12, min(g, (1.0 - g))));
float _e210 = hash((vec2(sec, id) + vec2(5.0)));
vec3 _e211 = tint(_e210);
float _e216 = _group_0_binding_0_fs.beat;
c = (_e211 * (((panel * 1.5) + (ring * (0.7 + _e216))) + (rail * 0.35)));
vec3 _e225 = c;
vec4 _e228 = _group_0_binding_0_fs.accent;
float _e232 = _group_0_binding_0_fs.beat;
float _e246 = _group_0_binding_0_fs.beat;
c = (_e225 + (((_e228.xyz * exp((-(abs((z - ((1.0 - _e232) * 14.0)))) * 1.2))) * _e246) * 0.9));
}
vec3 _e251 = c;
vec4 _e255 = _group_0_binding_0_fs.accent;
float _e261 = r;
float _e269 = _group_0_binding_0_fs.bass;
c = ((_e251 * fog) + ((mix(_e255.xyz, vec3(1.0), 0.4) * exp((-(_e261) * 13.0))) * (0.35 + (0.9 * _e269))));
vec3 _e276 = c;
vec4 _e279 = _group_0_binding_0_fs.back;
float _e287 = _group_0_binding_0_fs.look.y;
vec3 _e289 = film(((_e276 + (_e279.xyz * 0.12)) * _e287));
vec4 _e291 = dither(_e289, in_.uv);
_fs2p_location0 = _e291;
return;
}
