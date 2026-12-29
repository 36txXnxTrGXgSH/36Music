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
float tower(vec2 id_1) {
float _e6 = hash(((id_1 * 1.0) + vec2(11.0)));
int _e7 = variant();
if ((_e7 == 1)) {
float road = step(1.5, abs(id_1.x));
float _e19 = band(_e6);
return (road * ((0.35 + ((2.3 * _e6) * _e6)) + ((0.8 * _e19) * (0.3 + _e6))));
}
float _e29 = _group_0_binding_0_fs.time;
float r = length((id_1 - vec2(0.0, floor((_e29 * 0.0)))));
float _e41 = loopband(((r * 0.045) + 0.02));
return (0.08 + ((1.9 * _e41) * (0.65 + (0.35 * _e6))));
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec3 ro = vec3(0.0);
vec3 rd = vec3(0.0);
vec3 c = vec3(0.0);
vec2 id = vec2(0.0);
vec2 side = vec2(0.0);
float t = 0.0;
vec3 halo = vec3(0.0);
int i = 0;
bool local = false;
bool local_1 = false;
bool local_2 = false;
bool local_3 = false;
int _e1 = variant();
float _e6 = ratio();
vec2 p_1 = vec2(((in_.uv.x - 0.5) * _e6), (0.5 - in_.uv.y));
if ((_e1 == 1)) {
float _e19 = _group_0_binding_0_fs.time;
float _e29 = _group_0_binding_0_fs.time;
float _e39 = _group_0_binding_0_fs.time;
ro = vec3((0.5 + (0.4 * sin((_e19 * 0.2)))), (1.35 + (0.25 * sin((_e29 * 0.15)))), (_e39 * 1.1));
rd = normalize(vec3(p_1.x, (p_1.y - 0.12), 0.9));
} else {
float _e52 = _group_0_binding_0_fs.time;
float a = (_e52 * 0.12);
ro = vec3((sin(a) * 11.0), 6.4, (cos(a) * 11.0));
vec3 _e67 = ro;
vec3 f_1 = normalize((vec3(0.0, 0.2, 0.0) - _e67));
vec3 s_1 = normalize(cross(vec3(0.0, 1.0, 0.0), f_1));
rd = normalize((((f_1 * 1.35) + (s_1 * p_1.x)) + (cross(f_1, s_1) * p_1.y)));
}
vec3 _e86 = rd;
rd = (_e86 + vec3(1e-5, 1e-5, 1e-5));
vec4 _e94 = _group_0_binding_0_fs.second;
vec4 _e100 = _group_0_binding_0_fs.back;
float _e105 = rd.y;
vec3 sky = mix((_e94.xyz * 0.3), (_e100.xyz * 0.22), clamp(((_e105 * 2.5) + 0.35), 0.0, 1.0));
c = sky;
vec3 _e115 = rd;
vec3 inv = (vec3(1.0) / _e115);
vec3 _e119 = ro;
id = floor(_e119.xz);
vec3 _e123 = rd;
vec2 st = sign(_e123.xz);
vec2 _e126 = id;
vec3 _e133 = ro;
side = ((((_e126 + vec2(0.5)) + (0.5 * st)) - _e133.xz) * inv.xz);
float w = ((_e1 == 1) ? 0.43 : 0.36);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e549 = i;
i = (_e549 + 1);
}
loop_init = false;
int _e151 = i;
float _e155 = _group_0_binding_0_fs.shape.z;
if ((_e151 < int((64.0 * (0.45 + (0.55 * _e155)))))) {
} else {
break;
}
{
if (!((_e1 == 1))) {
float _e170 = id.x;
float _e175 = id.y;
local = (max(abs((_e170 + 0.5)), abs((_e175 + 0.5))) < 9.0);
} else {
local = true;
}
bool inside = local;
if (inside) {
vec2 _e184 = id;
float _e185 = tower(_e184);
float _e187 = id.x;
float _e193 = id.y;
vec3 ctr = vec3((_e187 + 0.5), (_e185 * 0.5), (_e193 + 0.5));
vec3 half_ = vec3(w, (_e185 * 0.5), w);
vec3 _e200 = ro;
vec3 m = ((ctr - _e200) * inv);
vec3 k = (abs(inv) * half_);
vec3 t1_ = (m - k);
vec3 t2_ = (m + k);
float tn = max(max(t1_.x, t1_.y), t1_.z);
float tf = min(min(t2_.x, t2_.y), t2_.z);
vec2 _e219 = id;
float _e223 = hash((_e219 + vec2(2.0)));
vec3 _e227 = tint(((_e1 == 1) ? _e223 : (_e185 * 0.55)));
if ((tn < tf)) {
local_1 = (tf > 0.0);
} else {
local_1 = false;
}
bool _e234 = local_1;
if (_e234) {
local_2 = (tn > 0.0);
} else {
local_2 = false;
}
bool _e240 = local_2;
if (_e240) {
vec3 _e241 = ro;
vec3 _e242 = rd;
vec3 q_1 = (_e241 + (_e242 * tn));
bool top = (t1_.y > max(t1_.x, t1_.z));
bool lx = (t1_.x > t1_.z);
vec3 l = (q_1 - ctr);
if ((_e1 == 1)) {
vec2 g = vec2((((lx ? l.z : l.x) * 9.0) + 0.5), (q_1.y * 9.0));
vec2 cell = floor(g);
vec2 f_2 = abs((fract(g) - vec2(0.5)));
vec2 _e273 = id;
float _e282 = hash(((cell + (_e273 * 17.0)) + vec2((lx ? 5.0 : 0.0))));
float _e294 = band(fract((_e282 * 7.0)));
float on = ((step(0.55, _e282) * step(max(f_2.x, f_2.y), 0.3)) * (0.2 + (1.3 * _e294)));
vec4 _e302 = _group_0_binding_0_fs.back;
c = ((_e302.xyz * 0.2) + (top ? vec3(0.02) : (mix(vec3(1.0, 0.85, 0.55), _e227, 0.6) * on)));
vec3 _e317 = c;
float _e326 = _group_0_binding_0_fs.beat;
c = (_e317 + ((_e227 * lisse(0.03, 0.0, (_e185 - q_1.y))) * (0.7 + _e326)));
} else {
float e = min((w - abs((lx ? l.z : l.x))), (_e185 - q_1.y));
c = (_e227 * (top ? 0.85 : ((lx ? 0.16 : 0.3) * (0.4 + ((0.6 * q_1.y) / _e185)))));
vec3 _e352 = c;
c = (_e352 + ((_e227 * (top ? lisse(0.05, 0.0, (w - max(abs(l.x), abs(l.z)))) : lisse(0.03, 0.0, e))) * 0.7));
}
t = tn;
vec3 _e370 = c;
c = mix(sky, _e370, exp(((-(tn) * tn) * ((_e1 == 1) ? 0.006 : 0.0012))));
break;
}
vec3 _e381 = halo;
halo = (_e381 + ((_e227 * _e185) * 0.004));
}
float _e387 = side.x;
float _e389 = side.y;
if ((_e387 < _e389)) {
float _e392 = side.x;
t = _e392;
float _e394 = side.x;
side.x = (_e394 + abs(inv.x));
float _e399 = id.x;
id.x = (_e399 + st.x);
} else {
float _e403 = side.y;
t = _e403;
float _e405 = side.y;
side.y = (_e405 + abs(inv.z));
float _e410 = id.y;
id.y = (_e410 + st.y);
}
float _e414 = ro.y;
float _e416 = rd.y;
float _e417 = t;
float y = (_e414 + (_e416 * _e417));
if ((y < 0.0)) {
vec3 _e422 = ro;
vec3 _e423 = rd;
float _e425 = ro.y;
vec3 g_1 = (_e422 + (_e423 * (-(_e425) * inv.y)));
float grid = min(abs((fract(g_1.x) - 0.5)), abs((fract(g_1.z) - 0.5)));
float r_1 = length(g_1.xz);
vec4 _e446 = _group_0_binding_0_fs.back;
vec3 _e451 = tint(0.5);
float _e456 = _group_0_binding_0_fs.time;
float _e472 = _group_0_binding_0_fs.bass;
c = ((_e446.xyz * 0.18) + (_e451 * (0.05 + ((0.35 * exp((-(abs((fract(((r_1 * 0.12) - (_e456 * 0.25))) - 0.5))) * 14.0))) * _e472))));
if ((_e1 == 1)) {
vec3 _e480 = c;
vec4 _e483 = _group_0_binding_0_fs.accent;
vec4 _e502 = _group_0_binding_0_fs.second;
float _e517 = _group_0_binding_0_fs.beat;
c = (_e480 + (((_e483.xyz * lisse(0.03, 0.0, (abs((g_1.x - 0.5)) - 0.01))) * step(0.5, fract(g_1.z))) + ((_e502.xyz * lisse(0.05, 0.0, abs((abs((g_1.x - 0.5)) - 1.42)))) * (0.5 + _e517))));
}
vec3 _e523 = c;
vec3 _e524 = ro;
vec3 _e526 = ro;
c = mix(sky, _e523, exp((-(dot((g_1 - _e524), (g_1 - _e526))) * ((_e1 == 1) ? 0.006 : 0.0012))));
break;
}
if ((y > 4.2)) {
float _e543 = rd.y;
local_3 = (_e543 > 0.0);
} else {
local_3 = false;
}
bool _e547 = local_3;
if (_e547) {
break;
}
}
}
vec3 _e551 = c;
vec3 _e552 = halo;
float _e557 = _group_0_binding_0_fs.look.y;
vec3 _e561 = film((((_e551 + _e552) * _e557) * 1.2));
vec4 _e563 = dither(_e561, in_.uv);
_fs2p_location0 = _e563;
return;
}
