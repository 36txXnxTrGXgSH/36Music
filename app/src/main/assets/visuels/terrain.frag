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
vec2 s = ((f_1 * f_1) * (vec2(3.0) - (2.0 * f_1)));
float _e10 = hash(i_4);
float _e15 = hash((i_4 + vec2(1.0, 0.0)));
float _e22 = hash((i_4 + vec2(0.0, 1.0)));
float _e27 = hash((i_4 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s.x), mix(_e22, _e27, s.x), s.y);
}
float fbm(vec2 q) {
vec2 p_2 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i_2 = 0;
p_2 = q;
float _e9 = _group_0_binding_0_fs.shape.z;
int n = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i_2;
i_2 = (_e36 + 1);
}
loop_init = false;
int _e17 = i_2;
if ((_e17 < n)) {
} else {
break;
}
{
float _e19 = v;
float _e20 = a;
vec2 _e21 = p_2;
float _e22 = noise(_e21);
v = (_e19 + (_e20 * _e22));
vec2 _e25 = p_2;
p_2 = ((_e25 * 2.03) + vec2(17.0, 9.0));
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
vec3 film(vec3 c_2) {
return (vec3(1.0) - exp((-(max(c_2, vec3(0.0))) * 1.3)));
}
float ground(vec2 p_3) {
int _e1 = variant();
float side = abs(p_3.x);
if ((_e1 == 2)) {
float _e8 = _group_0_binding_0_fs.bass;
float b = (0.1 + (0.55 * _e8));
float _e18 = _group_0_binding_0_fs.time;
float _e31 = _group_0_binding_0_fs.time;
float _e48 = _group_0_binding_0_fs.time;
float _e53 = noise(((p_3 * 1.6) + vec2((_e48 * 0.35))));
float _e61 = band(fract((side * 0.12)));
return ((((0.16 * sin(((p_3.x * 1.3) + (_e18 * 1.1)))) * b) + ((0.22 * sin((((p_3.y * 1.7) - (_e31 * 0.9)) + (p_3.x * 0.4)))) * b)) + ((0.3 * (_e53 - 0.5)) * (0.4 + _e61)));
}
float valley = lisse(0.5, 3.2, side);
if ((valley <= 0.0)) {
return 0.0;
}
float _e77 = band(clamp((side * 0.13), 0.0, 1.0));
if ((_e1 == 1)) {
float _e82 = fbm((p_3 * 0.55));
float _e91 = noise((p_3 * 1.3));
return (valley * (((_e82 * 2.5) - 0.35) + ((0.9 * _e77) * _e91)));
}
vec2 q_2 = (floor((p_3 * 2.0)) / vec2(2.0));
float _e103 = noise((q_2 * 1.7));
float _e113 = noise(((q_2 * 2.3) + vec2(40.0)));
return (valley * ((_e103 * 1.1) + ((1.6 * _e77) * _e113)));
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec3 sky = vec3(0.0);
float t = 0.2;
bool hit = false;
float last = 0.0;
int i = 0;
bool local = false;
bool local_1 = false;
vec3 c = vec3(0.0);
float lo = 0.0;
float hi = 0.0;
int i_1 = 0;
int _e1 = variant();
float _e6 = ratio();
vec2 p_4 = vec2(((in_.uv.x - 0.5) * _e6), (0.5 - in_.uv.y));
float _e15 = _group_0_binding_0_fs.time;
float go = (_e15 * ((_e1 == 2) ? 0.9 : 1.7));
float _e24 = _group_0_binding_0_fs.time;
vec3 ro = vec3((0.35 * sin((_e24 * 0.13))), ((_e1 == 1) ? 1.5 : 1.05), go);
vec3 rd = normalize(vec3(p_4.x, (p_4.y - 0.1), 0.95));
vec4 _e45 = _group_0_binding_0_fs.second;
vec4 _e51 = _group_0_binding_0_fs.back;
sky = mix((_e45.xyz * 0.42), (_e51.xyz * 0.25), clamp(((p_4.y * 2.2) + 0.1), 0.0, 1.0));
vec3 _e65 = sky;
vec2 _e69 = _group_0_binding_0_fs.size;
float _e75 = hash(floor(((in_.uv * _e69) / vec2(2.5))));
sky = (_e65 + vec3(((step(0.9978, _e75) * lisse(0.02, 0.3, p_4.y)) * 0.8)));
vec2 sun = (p_4 - vec2(0.0, 0.17));
float sr = length(sun);
float _e94 = _group_0_binding_0_fs.beat;
float big = (0.17 + (0.012 * _e94));
if ((_e1 == 0)) {
float _e106 = _group_0_binding_0_fs.time;
float cut = lisse(0.0, 0.04, (fract(((sun.y * 26.0) + (_e106 * 0.25))) - clamp((0.35 - (sun.y * 2.6)), 0.0, 0.8)));
vec3 _e123 = sky;
vec4 _e126 = _group_0_binding_0_fs.accent;
sky = mix(_e123, mix(_e126.xyz, vec3(1.0, 0.86, 0.35), clamp(((sun.y * 3.0) + 0.45), 0.0, 1.0)), (lisse(big, (big - 0.004), sr) * max(cut, step(0.06, sun.y))));
} else {
vec3 _e150 = sky;
vec4 _e153 = _group_0_binding_0_fs.accent;
sky = (_e150 + (mix(_e153.xyz, vec3(1.0), 0.6) * lisse(0.05, 0.045, length((p_4 - vec2(0.25, 0.3))))));
}
vec3 _e169 = sky;
vec4 _e172 = _group_0_binding_0_fs.accent;
float _e184 = _group_0_binding_0_fs.bass;
sky = (_e169 + ((_e172.xyz * exp((-(max((sr - big), 0.0)) * 7.0))) * (0.22 + (0.25 * _e184))));
float _e200 = _group_0_binding_0_fs.shape.z;
int steps = int((96.0 * (0.4 + (0.6 * _e200))));
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e252 = i;
i = (_e252 + 1);
}
loop_init_1 = false;
int _e210 = i;
if ((_e210 < steps)) {
} else {
break;
}
{
float _e212 = t;
vec3 q_3 = (ro + (rd * _e212));
float _e217 = ground(q_3.xz);
float h_1 = (q_3.y - _e217);
float _e219 = t;
if ((h_1 < (0.002 * _e219))) {
hit = true;
break;
}
float _e224 = t;
last = _e224;
float _e225 = t;
float _e228 = t;
t = (_e225 + max((h_1 * 0.42), (0.012 * _e228)));
float _e233 = t;
if (!((_e233 > 26.0))) {
if ((q_3.y > 3.2)) {
local_1 = (rd.y > 0.0);
} else {
local_1 = false;
}
bool _e248 = local_1;
local = _e248;
} else {
local = true;
}
bool _e250 = local;
if (_e250) {
break;
}
}
}
vec3 _e254 = sky;
c = _e254;
bool _e256 = hit;
if (_e256) {
float _e257 = last;
lo = _e257;
float _e259 = t;
hi = _e259;
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e278 = i_1;
i_1 = (_e278 + 1);
}
loop_init_2 = false;
int _e263 = i_1;
if ((_e263 < 5)) {
} else {
break;
}
{
float _e266 = lo;
float _e267 = hi;
float m = (0.5 * (_e266 + _e267));
vec3 q_4 = (ro + (rd * m));
float _e275 = ground(q_4.xz);
if ((q_4.y < _e275)) {
hi = m;
} else {
lo = m;
}
}
}
float _e280 = hi;
t = _e280;
float _e281 = t;
vec3 q_5 = (ro + (rd * _e281));
float _e284 = t;
float e = (0.02 + (0.004 * _e284));
float _e293 = ground((q_5.xz - vec2(e, 0.0)));
float _e298 = ground((q_5.xz + vec2(e, 0.0)));
float _e306 = ground((q_5.xz - vec2(0.0, e)));
float _e311 = ground((q_5.xz + vec2(0.0, e)));
vec3 n_1 = normalize(vec3((_e293 - _e298), (2.0 * e), (_e306 - _e311)));
float _e315 = t;
float _e317 = t;
float fog = exp(((-(_e315) * _e317) * 0.008));
if ((_e1 == 0)) {
vec2 g = ((abs((fract((q_5.xz * 2.0)) - vec2(0.5))) * -1.0) + vec2(0.5));
float _e337 = t;
float w = (0.012 + (0.004 * _e337));
float line = max(lisse(w, 0.0, g.x), lisse((w * (1.0 + ((2.0 * abs((rd.z / min(rd.y, -0.05)))) * 0.12))), 0.0, g.y));
float high = clamp((q_5.y * 0.8), 0.0, 1.0);
vec4 _e370 = _group_0_binding_0_fs.back;
vec3 _e374 = tint(high);
float _e377 = _group_0_binding_0_fs.beat;
c = ((_e370.xyz * 0.22) + (_e374 * (((line * (0.9 + (0.8 * _e377))) + (exp((-(min(g.x, g.y)) * 22.0)) * 0.16)) + (high * 0.1))));
} else {
if ((_e1 == 1)) {
float sunlight = clamp(dot(n_1, vec3(0.5063697, 0.55700666, 0.6582806)), 0.0, 1.0);
float _e412 = noise((q_5.xz * 6.0));
float snow = (lisse(0.75, 1.15, (q_5.y + (0.3 * _e412))) * lisse(0.45, 0.75, n_1.y));
vec4 _e426 = _group_0_binding_0_fs.back;
vec4 _e430 = _group_0_binding_0_fs.second;
c = (mix((mix(_e426.xyz, _e430.xyz, 0.45) * 0.6), vec3(0.92, 0.95, 1.0), snow) * (0.12 + sunlight));
vec3 _e444 = c;
vec4 _e447 = _group_0_binding_0_fs.accent;
float _e455 = band(clamp((q_5.y * 0.6), 0.0, 1.0));
c = (_e444 + (((_e447.xyz * _e455) * lisse(0.05, 0.0, (abs((fract((q_5.y * 5.0)) - 0.5)) - 0.02))) * 0.35));
} else {
vec3 r = reflect(rd, n_1);
float fres = pow((1.0 - clamp(-(dot(rd, n_1)), 0.0, 1.0)), 4.0);
float glit = pow(clamp(dot(r, vec3(0.2261078, 0.3617725, 0.9044312)), 0.0, 1.0), 60.0);
vec4 _e495 = _group_0_binding_0_fs.back;
vec4 _e501 = _group_0_binding_0_fs.second;
vec4 _e519 = _group_0_binding_0_fs.accent;
c = (((_e495.xyz * 0.35) + (_e501.xyz * (0.1 + (0.25 * clamp(((q_5.y * 2.0) + 0.4), 0.0, 1.0))))) + (mix(_e519.xyz, vec3(1.0), 0.4) * ((fres * 0.55) + (glit * 1.4))));
}
}
vec3 _e532 = sky;
vec3 _e533 = c;
c = mix(_e532, _e533, fog);
}
vec3 _e535 = c;
float _e539 = _group_0_binding_0_fs.look.y;
vec3 _e541 = film((_e535 * _e539));
vec4 _e543 = dither(_e541, in_.uv);
_fs2p_location0 = _e543;
return;
}
