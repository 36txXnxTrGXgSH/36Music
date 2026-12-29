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
vec3 tint(float t_1) {
vec4 _e3 = _group_0_binding_0_fs.second;
vec4 _e7 = _group_0_binding_0_fs.accent;
return mix(_e3.xyz, _e7.xyz, clamp(t_1, 0.0, 1.0));
}
float loopband(float s) {
float _e9 = band((1.0 - abs(((fract(s) * 2.0) - 1.0))));
return _e9;
}
vec3 film(vec3 c_2) {
return (vec3(1.0) - exp((-(max(c_2, vec3(0.0))) * 1.3)));
}
float smin(float a_1, float b, float k) {
float h_1 = (max((k - abs((a_1 - b))), 0.0) / k);
return (min(a_1, b) - (((h_1 * h_1) * k) * 0.25));
}
float shape(vec3 q) {
vec3 p_1 = vec3(0.0);
float d = 9.0;
int i_1 = 0;
float s_1 = 1.0;
float d_1 = 9.0;
int i_2 = 0;
int _e1 = variant();
p_1 = q;
if ((_e1 == 3)) {
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e57 = i_1;
i_1 = (_e57 + 1);
}
loop_init = false;
int _e9 = i_1;
if ((_e9 < 7)) {
} else {
break;
}
{
int _e12 = i_1;
float k_1 = float(_e12);
float _e16 = _group_0_binding_0_fs.time;
float t_2 = ((_e16 * (0.35 + (0.07 * k_1))) + (k_1 * 2.4));
float _e36 = _group_0_binding_0_fs.bass;
vec3 c_3 = (vec3(sin(t_2), cos((t_2 * 1.3)), sin(((t_2 * 0.7) + k_1))) * (0.62 + (0.25 * _e36)));
float _e42 = d;
vec3 _e43 = p_1;
float _e50 = band((k_1 / 7.0));
float _e55 = smin(_e42, ((length((_e43 - c_3)) - 0.24) - (0.22 * _e50)), 0.45);
d = _e55;
}
}
float _e59 = d;
return _e59;
}
float _e62 = _group_0_binding_0_fs.time;
mat2x2 _e65 = rot((_e62 * 0.27));
float _e68 = _group_0_binding_0_fs.time;
mat2x2 _e71 = rot((_e68 * 0.19));
vec3 _e72 = p_1;
vec2 xz = (_e65 * _e72.xz);
float _e77 = p_1.y;
p_1 = vec3(xz.x, _e77, xz.y);
vec3 _e80 = p_1;
vec2 yz = (_e71 * _e80.yz);
float _e84 = p_1.x;
p_1 = vec3(_e84, yz.x, yz.y);
if ((_e1 == 1)) {
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e151 = i_2;
i_2 = (_e151 + 1);
}
loop_init_1 = false;
int _e96 = i_2;
if ((_e96 < 3)) {
} else {
break;
}
{
vec3 _e99 = p_1;
vec3 e = abs(_e99);
float _e101 = d_1;
int _e109 = i_2;
float _e113 = band((float(_e109) * 0.22));
float _e119 = s_1;
d_1 = min(_e101, ((((((e.x + e.y) + e.z) - 0.95) - (0.25 * _e113)) * 0.577) * _e119));
float _e128 = _group_0_binding_0_fs.beat;
p_1 = (e - (vec3(0.62, 0.62, 0.62) * (0.9 + (0.12 * _e128))));
mat2x2 _e136 = rot(0.6);
vec3 _e137 = p_1;
vec2 w = (_e136 * _e137.xy);
float _e143 = p_1.z;
p_1 = (vec3(w.x, w.y, _e143) * 1.8);
float _e147 = s_1;
s_1 = (_e147 / 1.8);
}
}
float _e153 = d_1;
return _e153;
}
if ((_e1 == 2)) {
vec3 _e156 = p_1;
float r = length(_e156.xz);
float _e160 = p_1.z;
float _e162 = p_1.x;
float t_3 = atan(_e160, _e162);
float _e168 = _group_0_binding_0_fs.time;
mat2x2 _e172 = rot(((t_3 * 1.5) + (_e168 * 0.4)));
float _e176 = p_1.y;
vec2 w_1 = (_e172 * vec2((r - 0.85), _e176));
vec2 q2_ = (abs(w_1) - vec2(0.24, 0.0));
float _e194 = loopband(((t_3 / TAU) + 0.5));
return (((length(vec2(q2_.x, w_1.y)) - 0.1) - (0.09 * _e194)) * 0.6);
}
vec3 _e200 = p_1;
vec3 n = normalize((_e200 + vec3(0.0001)));
float _e215 = band((clamp((0.5 + (0.5 * n.y)), 0.0, 1.0) * 0.7));
float _e221 = _group_0_binding_0_fs.time;
float _e229 = _group_0_binding_0_fs.time;
float _e240 = _group_0_binding_0_fs.time;
float bump = ((sin(((n.x * 8.0) + _e221)) * sin(((n.y * 9.0) - (_e229 * 1.2)))) * sin(((n.z * 8.0) + (_e240 * 0.7))));
vec3 _e246 = p_1;
float _e252 = _group_0_binding_0_fs.beat;
return ((((length(_e246) - 0.82) - (0.1 * _e252)) - (bump * (0.05 + (0.38 * _e215)))) * 0.55);
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec3 c = vec3(0.0);
float t = 1.2;
float near = 9.0;
bool hit = false;
int i = 0;
float _e5 = ratio();
float _e9 = ratio();
vec2 p_2 = (((in_.uv - vec2(0.5)) * vec2(_e5, -1.0)) / vec2(min(_e9, 1.0)));
vec3 ro = vec3(0.0, 0.0, -3.1);
vec3 rd = normalize(vec3(p_2, 1.25));
float glowback = exp((-(length(p_2)) * 2.6));
vec4 _e28 = _group_0_binding_0_fs.back;
vec4 _e34 = _group_0_binding_0_fs.second;
vec4 _e38 = _group_0_binding_0_fs.accent;
float _e42 = _group_0_binding_0_fs.time;
float _e54 = _group_0_binding_0_fs.bass;
c = ((_e28.xyz * 0.35) + ((mix(_e34.xyz, _e38.xyz, (0.3 + (0.4 * sin((_e42 * 0.2))))) * glowback) * (0.16 + (0.3 * _e54))));
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e98 = i;
i = (_e98 + 1);
}
loop_init_2 = false;
int _e70 = i;
float _e74 = _group_0_binding_0_fs.shape.z;
if ((_e70 < int((80.0 * (0.4 + (0.6 * _e74)))))) {
} else {
break;
}
{
float _e83 = t;
float _e86 = shape((ro + (rd * _e83)));
float _e87 = near;
near = min(_e87, _e86);
if ((_e86 < 0.0015)) {
hit = true;
break;
}
float _e92 = t;
t = (_e92 + _e86);
float _e94 = t;
if ((_e94 > 5.5)) {
break;
}
}
}
bool _e100 = hit;
if (_e100) {
float _e101 = t;
vec3 q_2 = (ro + (rd * _e101));
vec2 e_1 = vec2(0.002, -0.002);
float _e110 = shape((q_2 + e_1.xyy));
float _e115 = shape((q_2 + e_1.yyx));
float _e121 = shape((q_2 + e_1.yxy));
float _e127 = shape((q_2 + e_1.xxx));
vec3 n_1 = normalize(((((e_1.xyy * _e110) + (e_1.yyx * _e115)) + (e_1.yxy * _e121)) + (e_1.xxx * _e127)));
vec3 r_1 = reflect(rd, n_1);
float soft = lisse(0.15, 0.9, r_1.y);
float _e145 = _group_0_binding_0_fs.time;
float strip = lisse(0.1, 0.0, (abs((fract((((r_1.x * 1.5) + (r_1.y * 0.4)) + (_e145 * 0.05))) - 0.5)) - 0.06));
float fres = pow((1.0 - clamp(-(dot(rd, n_1)), 0.0, 1.0)), 3.0);
float k_2 = clamp(((0.5 + (0.5 * n_1.y)) + (0.25 * n_1.x)), 0.0, 1.0);
vec3 _e179 = tint(k_2);
c = (_e179 * (0.1 + (0.45 * clamp(dot(n_1, vec3(-0.4472136, 0.7155418, -0.5366563)), 0.0, 1.0))));
vec3 _e193 = c;
vec3 _e196 = tint((1.0 - k_2));
vec4 _e209 = _group_0_binding_0_fs.accent;
float _e214 = _group_0_binding_0_fs.beat;
c = (_e193 + ((mix(_e196, vec3(1.0), 0.45) * ((soft * 0.35) + (strip * 0.55))) + ((_e209.xyz * fres) * (0.7 + _e214))));
} else {
vec3 _e220 = c;
vec4 _e223 = _group_0_binding_0_fs.accent;
float _e225 = near;
float _e233 = _group_0_binding_0_fs.beat;
c = (_e220 + ((_e223.xyz * exp((-(_e225) * 9.0))) * (0.12 + (0.35 * _e233))));
}
vec3 _e240 = c;
float _e244 = _group_0_binding_0_fs.look.y;
vec3 _e246 = film((_e240 * _e244));
vec4 _e248 = dither(_e246, in_.uv);
_fs2p_location0 = _e248;
return;
}
