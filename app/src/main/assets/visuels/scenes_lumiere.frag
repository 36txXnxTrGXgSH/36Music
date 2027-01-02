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
uint i_23 = uint(f);
uint j = min((i_23 + 1u), 63u);
float _e19 = _group_0_binding_0_fs.bands[(i_23 / 4u)][(i_23 % 4u)];
float _e28 = _group_0_binding_0_fs.bands[(j / 4u)][(j % 4u)];
return mix(_e19, _e28, fract(f));
}
float hash(vec2 p_1) {
uint h = 0u;
uvec2 q_3 = uvec2(ivec2(floor((p_1 * 16.0))));
h = ((q_3.x * 1597334677u) ^ (q_3.y * 3812015801u));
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
vec2 i_24 = floor(p_2);
vec2 f_1 = fract(p_2);
vec2 s_3 = ((f_1 * f_1) * (vec2(3.0) - (2.0 * f_1)));
float _e10 = hash(i_24);
float _e15 = hash((i_24 + vec2(1.0, 0.0)));
float _e22 = hash((i_24 + vec2(0.0, 1.0)));
float _e27 = hash((i_24 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s_3.x), mix(_e22, _e27, s_3.x), s_3.y);
}
float fbm(vec2 q) {
vec2 p_3 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i = 0;
p_3 = q;
float _e9 = _group_0_binding_0_fs.shape.z;
int n_1 = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i;
i = (_e36 + 1);
}
loop_init = false;
int _e17 = i;
if ((_e17 < n_1)) {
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
vec3 hue(float h_1) {
return clamp((abs(((fract(vec3(h_1, (h_1 + 0.6667), (h_1 + 0.3333))) * 6.0) - vec3(3.0))) - vec3(1.0)), vec3(0.0), vec3(1.0));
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
float loopband(float s) {
float _e9 = band((1.0 - abs(((fract(s) * 2.0) - 1.0))));
return _e9;
}
vec3 film(vec3 c_2) {
return (vec3(1.0) - exp((-(max(c_2, vec3(0.0))) * 1.3)));
}
float vignette(vec2 uv_1, float k) {
return (1.0 - (k * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
vec2 centre(vec2 uv_2) {
float _e4 = ratio();
return ((uv_2 - vec2(0.5)) * vec2(_e4, 1.0));
}
float px() {
float _e3 = _group_0_binding_0_fs.size.y;
return (1.0 / _e3);
}
float box(vec2 p_4, vec2 half_, float r) {
vec2 q_4 = ((abs(p_4) - half_) + vec2(r));
return ((length(max(q_4, vec2(0.0))) + min(max(q_4.x, q_4.y), 0.0)) - r);
}
float covered(float d) {
float _e4 = _group_0_binding_0_fs.size.y;
return clamp((0.5 - (d * _e4)), 0.0, 1.0);
}
vec2 hash2_(vec2 p_5) {
uint h_2 = 0u;
uvec2 q_5 = uvec2(ivec2(floor(((p_5 + vec2(0.5)) * 16.0))));
h_2 = ((q_5.x * 1597334677u) ^ (q_5.y * 3812015801u));
uint _e17 = h_2;
uint _e18 = h_2;
h_2 = ((_e17 ^ (_e18 >> 16u)) * 2246822519u);
uint _e24 = h_2;
uint _e25 = h_2;
h_2 = ((_e24 ^ (_e25 >> 13u)) * 3266489917u);
uint _e31 = h_2;
uint _e32 = h_2;
h_2 = (_e31 ^ (_e32 >> 16u));
uint _e36 = h_2;
uint _e40 = h_2;
return (vec2(float((_e36 & 65535u)), float((_e40 >> 16u))) / vec2(65535.0));
}
float slip(float a_2, float b, float x_1) {
float t_2 = clamp(((x_1 - a_2) / (b - a_2)), 0.0, 1.0);
return ((t_2 * t_2) * (3.0 - (2.0 * t_2)));
}
float ink(float d_1, float w) {
return lisse(w, -(w), d_1);
}
float seg(vec2 p_6, vec2 a_3, vec2 b_1) {
vec2 e = (b_1 - a_3);
return length(((p_6 - a_3) - (e * clamp((dot((p_6 - a_3), e) / max(dot(e, e), 1e-6)), 0.0, 1.0))));
}
vec2 spot(float d_2, float soft) {
return vec2((lisse(soft, -(soft), d_2) * (0.82 + (0.18 * exp((-(max((d_2 + soft), 0.0)) * 9.0))))), (exp((-(max(d_2, 0.0)) * 7.0)) * 0.16));
}
float motes(vec2 p_7, float n) {
float o = 0.0;
int i_1 = 0;
bool loop_init_1 = true;
while(true) {
if (!loop_init_1) {
int _e89 = i_1;
i_1 = (_e89 + 1);
}
loop_init_1 = false;
int _e6 = i_1;
if ((_e6 < 3)) {
} else {
break;
}
{
int _e9 = i_1;
float k_7 = float(_e9);
float _e19 = _group_0_binding_0_fs.time;
float _e29 = _group_0_binding_0_fs.time;
vec2 q_6 = ((((p_7 * n) * (1.0 + (0.6 * k_7))) + vec2(((0.05 * _e19) * (1.0 + (0.3 * k_7))), (0.09 * _e29))) + vec2((k_7 * 13.0)));
vec2 id_1 = floor(q_6);
vec2 _e39 = hash2_(id_1);
if ((_e39.x < 0.62)) {
continue;
}
vec2 g = ((fract(q_6) - vec2(0.5)) - ((vec2(_e39.y, fract((_e39.x * 17.0))) - vec2(0.5)) * 0.7));
float l = length(g);
if ((l > 0.12)) {
continue;
}
float _e62 = o;
float _e72 = _group_0_binding_0_fs.time;
o = (_e62 + (lisse(((0.1 * _e39.y) + 0.02), 0.0, l) * (0.35 + (0.65 * sin(((_e72 * (0.7 + _e39.y)) + (_e39.x * 30.0)))))));
}
}
float _e91 = o;
return max(_e91, 0.0);
}
float beam(vec2 p_8, vec2 from, vec2 to, float r0_, float r1_) {
vec2 e_1 = (to - from);
float n_2 = length(e_1);
vec2 d_10 = (e_1 / vec2(max(n_2, 0.0001)));
vec2 q_7 = (p_8 - from);
float x_2 = dot(q_7, d_10);
if ((x_2 < 0.0)) {
return 0.0;
}
float k_8 = (x_2 / n_2);
float w_3 = mix(r0_, r1_, min(k_8, 1.0));
float y = abs(((q_7.x * d_10.y) - (q_7.y * d_10.x)));
return ((exp((-(pow((y / max(w_3, 0.0001)), 2.0)) * 2.4)) * lisse(1.25, 0.6, k_8)) * (0.45 + (0.55 / (1.0 + (2.5 * k_8)))));
}
vec2 hop(float k_1, float every) {
float _e5 = _group_0_binding_0_fs.subject.w;
float b_5 = floor((_e5 / every));
float _e11 = _group_0_binding_0_fs.subject.w;
float _e17 = _group_0_binding_0_fs.shape.w;
float t_3 = ((_e11 - (b_5 * every)) + min((_e17 * 2.0), 1.0));
float e_2 = clamp(((t_3 / min(every, 1.0)) * 1.5), 0.0, 1.0);
float s_4 = (1.0 - (pow((1.0 - e_2), 3.0) * cos((e_2 * 4.0))));
vec2 _e48 = hash2_(vec2((b_5 - 1.0), ((k_1 * 7.0) + 3.0)));
vec2 _e54 = hash2_(vec2(b_5, ((k_1 * 7.0) + 3.0)));
return ((mix(_e48, _e54, s_4) * 2.0) - vec2(1.0));
}
float limb(vec2 p_9, vec2 a_4, vec2 b_2, float ra, float rb) {
vec2 e_3 = (b_2 - a_4);
float h_3 = clamp((dot((p_9 - a_4), e_3) / max(dot(e_3, e_3), 1e-6)), 0.0, 1.0);
return (length(((p_9 - a_4) - (e_3 * h_3))) - mix(ra, rb, h_3));
}
float blob(vec2 p_10, vec2 r_1) {
float k_9 = length((p_10 / r_1));
return ((k_9 - 1.0) * min(r_1.x, r_1.y));
}
float joined(float a_5, float b_3, float k_2) {
float h_4 = clamp((0.5 + ((0.5 * (b_3 - a_5)) / k_2)), 0.0, 1.0);
return (mix(b_3, a_5, h_4) - ((k_2 * h_4) * (1.0 - h_4)));
}
vec3 vivid(vec3 c_3, vec3 other) {
float m_1 = max(max(c_3.x, c_3.y), c_3.z);
float s_5 = ((m_1 - min(min(c_3.x, c_3.y), c_3.z)) / max(m_1, 0.05));
return mix(other, (c_3 / vec3(max(m_1, 0.05))), lisse(0.12, 0.4, s_5));
}
float stroke(float d_3, float w_1) {
float _e5 = ink((abs(d_3) - w_1), 0.0022);
return (_e5 + (0.3 * exp((-(max((abs(d_3) - w_1), 0.0)) * 75.0))));
}
float petal(vec2 p_11, float a_6, float long_, float w_2) {
mat2x2 _e5 = rot(-(a_6));
vec2 q_8 = (_e5 * p_11);
float x_3 = clamp((q_8.x / long_), 0.0, 1.0);
return (((abs(q_8.y) - (w_2 * sin((3.14159 * pow(x_3, 0.75))))) + (step(q_8.x, 0.0) * 0.1)) + max((q_8.x - long_), 0.0));
}
vec3 motif(vec2 p_12, int k_3, float s_1, float v_1) {
float d_4 = 9.0;
float tone = 0.0;
int i_2 = 0;
int i_3 = 0;
int i_4 = 0;
int i_5 = 0;
int i_6 = 0;
int i_7 = 0;
float r_2 = length(p_12);
float a_7 = atan(p_12.y, p_12.x);
switch(k_3) {
case 0: {
float _e19 = blob((p_12 - vec2(0.0, 0.1)), vec2(0.3, 0.26));
float bell = max(_e19, -(((p_12.y - 0.06) - (0.025 * cos((p_12.x * 42.0))))));
d_4 = bell;
bool loop_init_2 = true;
while(true) {
if (!loop_init_2) {
int _e80 = i_2;
i_2 = (_e80 + 1);
}
loop_init_2 = false;
int _e34 = i_2;
if ((_e34 < 5)) {
} else {
break;
}
{
int _e37 = i_2;
float x_4 = ((float(_e37) - 2.0) * 0.105);
float _e43 = d_4;
int _e52 = i_2;
int _e65 = i_2;
d_4 = min(_e43, max((abs(((p_12.x - x_4) - (0.035 * sin((((p_12.y * 13.0) + (s_1 * 2.2)) + float(_e52)))))) - 0.011), max((p_12.y - 0.07), ((-0.42 + (0.06 * abs((float(_e65) - 2.0)))) - p_12.y))));
}
}
tone = (0.55 - (p_12.y * 0.5));
break;
}
case 1: {
d_4 = 9.0;
bool loop_init_3 = true;
while(true) {
if (!loop_init_3) {
int _e114 = i_3;
i_3 = (_e114 + 1);
}
loop_init_3 = false;
int _e90 = i_3;
if ((_e90 < 7)) {
} else {
break;
}
{
float _e93 = d_4;
int _e94 = i_3;
float _e111 = petal(p_12, (((float(_e94) * TAU) / 7.0) + (0.15 * sin((s_1 * 0.7)))), 0.4, (0.085 + (0.02 * v_1)));
d_4 = min(_e93, _e111);
}
}
float _e116 = d_4;
d_4 = max(_e116, (0.085 - r_2));
float _e120 = d_4;
d_4 = min(_e120, (abs((r_2 - 0.055)) - 0.02));
tone = (r_2 * 1.6);
break;
}
case 2: {
vec2 q_9 = vec2(p_12.x, (p_12.y + (0.02 * sin(((p_12.x * 7.0) + (s_1 * 3.0))))));
float _e145 = blob(q_9, vec2(0.3, 0.155));
float _e165 = joined(_e145, max(max((abs(q_9.y) - ((-(q_9.x) - 0.22) * 0.9)), (-(q_9.x) - 0.45)), (q_9.x + 0.2)), 0.05);
d_4 = _e165;
float _e166 = d_4;
d_4 = max(_e166, (0.02 - length((q_9 - vec2(0.17, 0.04)))));
float _e175 = d_4;
d_4 = max(_e175, (0.008 - abs((length((q_9 - vec2(0.26, 0.0))) - 0.17))));
tone = (p_12.x + 0.3);
break;
}
case 3: {
d_4 = max((length(p_12) - 0.3), (0.255 - length((p_12 - vec2(0.125, 0.075)))));
bool loop_init_4 = true;
while(true) {
if (!loop_init_4) {
int _e249 = i_4;
i_4 = (_e249 + 1);
}
loop_init_4 = false;
int _e203 = i_4;
if ((_e203 < 4)) {
} else {
break;
}
{
int _e206 = i_4;
vec2 _e210 = hash2_(vec2(float(_e206), 3.0));
vec2 q_10 = (p_12 - vec2((0.16 + (0.24 * _e210.x)), (0.32 * (_e210.y - 0.35))));
mat2x2 _e227 = rot(((s_1 * 0.2) + _e210.x));
vec2 b_6 = (_e227 * q_10);
float _e229 = d_4;
d_4 = min(_e229, ((((abs(b_6.x) + abs(b_6.y)) + (1.8 * sqrt(abs((b_6.x * b_6.y))))) - 0.065) * 0.6));
}
}
tone = (0.2 + p_12.y);
break;
}
case 4: {
float lid = max((length((p_12 - vec2(0.0, -0.21))) - 0.42), (length((p_12 + vec2(0.0, -0.21))) - 0.42));
d_4 = max(lid, -((lid + 0.028)));
float _e273 = d_4;
d_4 = min(_e273, (abs((length(p_12) - 0.135)) - 0.016));
float _e281 = d_4;
d_4 = min(_e281, ((length((p_12 - vec2((0.03 * sin((s_1 * 0.6))), 0.0))) - 0.06) - (0.02 * v_1)));
bool loop_init_5 = true;
while(true) {
if (!loop_init_5) {
int _e328 = i_5;
i_5 = (_e328 + 1);
}
loop_init_5 = false;
int _e299 = i_5;
if ((_e299 < 7)) {
} else {
break;
}
{
int _e302 = i_5;
float x_5 = ((float(_e302) - 3.0) * 0.28);
float _e308 = d_4;
float _e325 = limb(p_12, (vec2(sin(x_5), cos(x_5)) * vec2(0.4, 0.26)), (vec2(sin(x_5), cos(x_5)) * vec2(0.5, 0.37)), 0.012, 0.004);
d_4 = min(_e308, _e325);
}
}
tone = (r_2 * 1.8);
break;
}
case 5: {
mat2x2 _e333 = rot(0.7);
vec2 q_11 = (_e333 * p_12);
float x_6 = (clamp((q_11.x + 0.38), 0.0, 0.8) / 0.8);
float half_1 = ((0.23 * sin((3.14159 * pow(x_6, 0.8)))) * (0.72 + (0.28 * cos((x_6 * 44.0)))));
d_4 = max((abs(q_11.y) - half_1), (abs(q_11.x) - 0.4));
float _e366 = d_4;
d_4 = max(_e366, (0.008 - abs(q_11.y)));
tone = (0.35 + (x_6 * 0.3));
break;
}
case 6: {
bool loop_init_6 = true;
while(true) {
if (!loop_init_6) {
int _e467 = i_6;
i_6 = (_e467 + 1);
}
loop_init_6 = false;
int _e378 = i_6;
if ((_e378 < 3)) {
} else {
break;
}
{
int _e381 = i_6;
int _e387 = i_6;
vec2 o_3 = vec2(((float(_e381) - 1.0) * 0.23), (-0.1 * abs((float(_e387) - 1.0))));
int _e395 = i_6;
float z = (1.0 - (0.32 * abs((float(_e395) - 1.0))));
vec2 q_12 = ((p_12 - o_3) / vec2(z));
float _e407 = d_4;
float _e415 = blob((q_12 - vec2(0.0, 0.06)), vec2(0.21, 0.22));
d_4 = min(_e407, (z * max(_e415, (0.05 - q_12.y))));
float _e422 = d_4;
d_4 = min(_e422, (z * max((abs((q_12.x + (0.01 * sin((q_12.y * 20.0))))) - 0.04), max((q_12.y - 0.05), (-0.32 - q_12.y)))));
float _e444 = d_4;
d_4 = max(_e444, ((0.024 * z) - (length((q_12 - vec2(-0.08, 0.16))) * z)));
float _e455 = d_4;
d_4 = max(_e455, ((0.018 * z) - (length((q_12 - vec2(0.07, 0.12))) * z)));
}
}
tone = (0.75 - p_12.y);
break;
}
default: {
vec2 q_13 = vec2(abs(p_12.x), p_12.y);
float _e479 = blob(p_12, vec2(0.27, 0.225));
d_4 = _e479;
float _e480 = d_4;
d_4 = min(_e480, max(max(dot((q_13 - vec2(0.24, 0.1)), vec2(0.94, 0.2)), dot((q_13 - vec2(0.215, 0.34)), vec2(-0.8, 0.55))), (0.05 - q_13.y)));
float _e503 = d_4;
mat2x2 _e505 = rot(0.25);
float _e514 = blob((_e505 * (q_13 - vec2(0.115, 0.03))), vec2(0.055, 0.032));
d_4 = max(_e503, ((0.045 - _e514) - (0.045 * step(length((q_13 - vec2(0.115, 0.03))), 0.016))));
float _e528 = d_4;
d_4 = max(_e528, (0.02 - length(((p_12 - vec2(0.0, -0.055)) * vec2(1.0, 1.4)))));
bool loop_init_7 = true;
while(true) {
if (!loop_init_7) {
int _e568 = i_7;
i_7 = (_e568 + 1);
}
loop_init_7 = false;
int _e543 = i_7;
if ((_e543 < 2)) {
} else {
break;
}
{
float _e546 = d_4;
int _e547 = i_7;
int _e555 = i_7;
float _e565 = limb(q_13, vec2(0.2, (-0.06 - (0.045 * float(_e547)))), vec2(0.43, (-0.03 - (0.1 * float(_e555)))), 0.007, 0.003);
d_4 = min(_e546, _e565);
}
}
tone = (0.5 + p_12.y);
break;
}
}
float _e573 = d_4;
float _e574 = d_4;
float _e576 = ink(_e574, 0.004);
float _e577 = tone;
return vec3(_e573, _e576, _e577);
}
vec3 mural(vec2 p_13) {
vec3 c_4 = vec3(0.0);
vec2 q_1 = vec2(0.0);
vec3 o_1 = vec3(0.0);
bool local = false;
float glow = 0.0;
int i_8 = 0;
int i_9 = 0;
int i_10 = 0;
float d_5 = 0.0;
float f_2 = _group_0_binding_0_fs.look.y;
float _e5 = ratio();
float wide = (_e5 * 0.5);
float t_4 = _group_0_binding_0_fs.time;
float beats = _group_0_binding_0_fs.subject.w;
bool mirror = (p_13.y < -0.385);
q_1 = p_13;
if (mirror) {
float _e29 = noise(vec2((p_13.x * 30.0), (p_13.y * 90.0)));
q_1 = vec2((p_13.x + (((0.01 * _e29) * (-0.385 - p_13.y)) * 10.0)), ((2.0 * -0.385) - p_13.y));
}
vec2 _e43 = q_1;
vec2 slab = abs((fract(((_e43 * vec2(1.15, 1.9)) + vec2(0.0, 0.32))) - vec2(0.5)));
vec2 _e57 = q_1;
float _e60 = fbm((_e57 * 9.0));
mat2x2 _e64 = rot(0.7);
vec2 _e65 = q_1;
float _e69 = fbm(((_e64 * _e65) * 60.0));
float rough = ((_e60 * 0.6) + (_e69 * 0.4));
float wall = ((0.55 + (0.75 * rough)) * (1.0 - (0.6 * lisse(0.488, 0.497, max(slab.x, slab.y)))));
vec2 a_8 = vec2(((sin((t_4 * 0.43)) * wide) * 0.85), (0.06 + (0.1 * sin((t_4 * 0.71)))));
vec2 b_7 = vec2(((-(sin(((t_4 * 0.37) + 1.0))) * wide) * 0.8), (0.02 + (0.13 * cos((t_4 * 0.59)))));
vec2 _e121 = hop(3.0, 4.0);
vec2 z_1 = (_e121 * vec2((wide * 0.8), 0.3));
float _e130 = _group_0_binding_0_fs.level1_.x;
float r_3 = (0.225 + ((0.085 * _e130) * f_2));
vec2 _e136 = q_1;
vec2 _e145 = spot((length(((_e136 - a_8) * vec2(1.0, 0.82))) - r_3), 0.11);
vec2 _e146 = q_1;
vec2 _e157 = spot((length(((_e146 - b_7) * vec2(1.0, 0.82))) - (r_3 * 0.9)), 0.11);
vec2 _e158 = q_1;
float _e165 = _group_0_binding_0_fs.beat;
vec2 _e171 = spot(((length((_e158 - z_1)) - 0.12) - ((0.15 * _e165) * f_2)), 0.09);
float uv_3 = ((_e145.x + (0.8 * _e157.x)) + (0.7 * _e171.x));
vec3 violet = vec3(0.22, 0.05, 0.62);
o_1 = ((((wall * violet) * uv_3) * 0.3) + (wall * vec3(0.006, 0.006, 0.015)));
vec2 cell = vec2(0.445, 0.4);
float _e200 = q_1.x;
float _e204 = q_1.y;
float _e213 = q_1.y;
vec2 g_1 = vec2(((_e200 / cell.x) + (0.5 * step(0.0, (_e204 - 0.055)))), ((_e213 - 0.055) / cell.y));
vec2 id_2 = floor(g_1);
if ((id_2.y > -1.5)) {
local = (id_2.y < 1.5);
} else {
local = false;
}
bool _e229 = local;
if (_e229) {
float _e233 = _group_0_binding_0_fs.track.x;
vec2 _e240 = hash2_((id_2 + vec2(floor((_e233 * 97.0)), 7.0)));
float _e253 = _group_0_binding_0_fs.track.x;
int kind = (int(((((id_2.x * 3.0) + (id_2.y * 5.0)) + 800.0) + floor((_e253 * 8.0)))) % 8);
mat2x2 _e266 = rot(((_e240.x - 0.5) * 0.5));
vec2 m_2 = ((_e266 * ((fract(g_1) - vec2(0.5)) * cell)) / vec2(0.42));
float _e284 = band(clamp((0.05 + (0.9 * _e240.y)), 0.0, 1.0));
vec3 _e285 = motif(m_2, kind, t_4, _e284);
bool loop_init_8 = true;
while(true) {
if (!loop_init_8) {
int _e337 = i_8;
i_8 = (_e337 + 1);
}
loop_init_8 = false;
int _e290 = i_8;
if ((_e290 < 8)) {
} else {
break;
}
{
int _e293 = i_8;
float beat = (beats - float(_e293));
float _e306 = hash(vec2(beat, (((id_2.x * 7.0) + (id_2.y * 13.0)) + 5.0)));
if ((_e306 > 0.74)) {
int _e309 = i_8;
float _e316 = _group_0_binding_0_fs.go.z;
float _e323 = _group_0_binding_0_fs.shape.w;
float age = (((float(_e309) * 60.0) / max(_e316, 60.0)) + _e323);
glow = (exp((-(age) * 1.15)) * (1.0 - exp((-(age) * 40.0))));
break;
}
}
}
float _e341 = glow;
float shine = clamp(((((uv_3 * 1.0) + ((_e341 * 1.05) * f_2)) + 0.045) + ((0.1 * _e284) * _e284)), 0.0, 1.5);
vec3 _e369 = hue(fract((((0.8 + (0.33 * _e240.x)) + (0.22 * _e285.z)) + (0.1 * float(kind)))));
vec3 _e386 = hue(fract(((((0.8 + (0.33 * _e240.x)) + (0.22 * _e285.z)) + (0.1 * float(kind))) + 0.38)));
float used = (0.62 + (0.38 * lisse(0.3, 0.55, rough)));
float _e400 = stroke(((_e285.x * 0.42) + 0.002), 0.0042);
vec3 _e401 = o_1;
o_1 = (_e401 * (1.0 - ((0.7 * _e285.y) * min(shine, 1.0))));
vec3 _e411 = o_1;
o_1 = (_e411 + ((((((mix(_e369, vec3(1.0), 0.1) * _e285.y) * 0.42) + ((mix(_e386, vec3(1.0), 0.28) * _e400) * 1.05)) * shine) * used) * (0.7 + (0.65 * _e284))));
vec2 room = (vec2(0.5) - abs((fract(g_1) - vec2(0.5))));
vec3 _e444 = o_1;
o_1 = (_e444 + ((((_e369 * exp((-(max(_e285.x, 0.0)) * 9.0))) * 0.085) * shine) * lisse(0.0, 0.14, min(room.x, room.y))));
float x_7 = (m_2.x - ((_e240.y - 0.5) * 0.3));
float drop = ((lisse(0.01, 0.006, abs(x_7)) * step(m_2.y, -0.18)) * step((-0.3 - (0.14 * _e240.x)), m_2.y));
vec3 _e487 = o_1;
o_1 = (_e487 + ((((_e369 * drop) * shine) * 0.7) * used));
}
bool loop_init_9 = true;
while(true) {
if (!loop_init_9) {
int _e569 = i_9;
i_9 = (_e569 + 1);
}
loop_init_9 = false;
int _e496 = i_9;
if ((_e496 < 3)) {
} else {
break;
}
{
int _e499 = i_9;
float n_3 = (9.0 + (9.0 * float(_e499)));
vec2 _e505 = q_1;
int _e507 = i_9;
vec2 e_4 = ((_e505 * n_3) + vec2((float(_e507) * 17.0)));
vec2 j_1 = floor(e_4);
vec2 _e514 = hash2_(j_1);
if ((_e514.x > 0.7)) {
float d_11 = ((length(((fract(e_4) - vec2(0.5)) - ((_e514 - vec2(0.5)) * 0.5))) - 0.05) - (0.1 * _e514.y));
vec3 _e535 = o_1;
vec3 _e540 = hue(fract((_e514.y * 3.0)));
float _e542 = ink(d_11, 0.05);
float _e549 = _group_0_binding_0_fs.level1_.z;
o_1 = (_e535 + (((_e540 * _e542) * ((uv_3 * 0.7) + ((0.8 * _e549) * step(0.5, fract(((_e514.x * 31.0) + (0.5 * floor(beats)))))))) * 0.85));
}
}
}
if (mirror) {
float _e578 = fbm(((p_13 * vec2(3.0, 12.0)) + vec2(4.0)));
float wet = lisse(0.35, 0.65, _e578);
vec3 _e582 = o_1;
o_1 = (((_e582 * (0.16 + (0.55 * wet))) * vec3(0.85, 0.9, 1.0)) + vec3(0.006, 0.006, 0.012));
vec3 _e598 = o_1;
o_1 = (_e598 * ((lisse(-0.52, -0.38, p_13.y) * 0.6) + 0.4));
}
bool loop_init_10 = true;
while(true) {
if (!loop_init_10) {
int _e742 = i_10;
i_10 = (_e742 + 1);
}
loop_init_10 = false;
int _e610 = i_10;
if ((_e610 < 2)) {
} else {
break;
}
{
int _e613 = i_10;
float x_8 = (((_e613 == 1) ? 0.52 : -0.3) * wide);
int _e620 = i_10;
float s_6 = (0.205 + (0.02 * float(_e620)));
vec2 m_3 = ((p_13 - vec2(x_8, (-0.385 - 0.055))) / vec2(s_6));
float _e634 = _group_0_binding_0_fs.beat;
float nod = (0.012 * _e634);
d_5 = (length((m_3 - vec2(0.0, (0.93 - nod)))) - 0.085);
float _e646 = d_5;
float _e656 = limb(m_3, vec2(0.0, 0.48), vec2(0.0, (0.74 - nod)), 0.11, 0.13);
d_5 = min(_e646, _e656);
float _e658 = d_5;
float _e667 = limb(m_3, vec2(-0.05, 0.45), vec2(-0.09, 0.02), 0.065, 0.045);
d_5 = min(_e658, _e667);
float _e669 = d_5;
float _e678 = limb(m_3, vec2(0.05, 0.45), vec2(0.08, 0.02), 0.065, 0.045);
d_5 = min(_e669, _e678);
float _e680 = d_5;
int _e685 = i_10;
float _e693 = _group_0_binding_0_fs.beat;
int _e698 = i_10;
float _e706 = limb(m_3, vec2(0.13, (0.72 - nod)), vec2(((_e685 == 0) ? 0.24 : 0.17), ((_e698 == 0) ? (0.95 + (0.05 * _e693)) : 0.42)), 0.045, 0.03);
d_5 = min(_e680, _e706);
float _e708 = d_5;
float _e718 = limb(m_3, vec2(-0.13, (0.72 - nod)), vec2(-0.17, 0.42), 0.045, 0.03);
d_5 = min(_e708, _e718);
float _e720 = d_5;
float _e725 = ink((-(_e720) - 0.022), 0.02);
float _e726 = d_5;
float _e728 = px();
float _e729 = ink((_e726 * s_6), _e728);
vec3 _e730 = o_1;
o_1 = mix(_e730, (((violet * 1.3) * _e725) * ((0.2 + _e145.x) + _e157.x)), _e729);
}
}
vec3 _e744 = o_1;
return ((_e744 * 1.25) + ((violet * ((_e145.y + _e157.y) + _e171.y)) * 0.5));
}
float player(vec2 m, int k_4, float sway) {
float d_6 = 0.0;
vec2 v_2 = (m - vec2((sway * m.y), 0.0));
d_6 = (length(((v_2 - vec2(0.0, 0.92)) * vec2(1.1, 0.95))) - 0.075);
float _e20 = d_6;
float _e29 = limb(v_2, vec2(0.0, 0.5), vec2(0.0, 0.76), 0.085, 0.105);
d_6 = min(_e20, _e29);
float _e31 = d_6;
float _e40 = limb(v_2, vec2(-0.04, 0.48), vec2(-0.13, 0.02), 0.06, 0.04);
d_6 = min(_e31, _e40);
float _e42 = d_6;
float _e51 = limb(v_2, vec2(0.04, 0.48), vec2(0.12, 0.02), 0.06, 0.04);
d_6 = min(_e42, _e51);
switch(k_4) {
case 0: {
mat2x2 _e54 = rot(-0.42);
vec2 g_2 = (_e54 * (v_2 - vec2(0.02, 0.5)));
float _e60 = d_6;
float _e68 = blob((g_2 - vec2(-0.1, 0.0)), vec2(0.15, 0.095));
d_6 = min(_e60, _e68);
float _e70 = d_6;
float _e79 = box((g_2 - vec2(0.22, 0.0)), vec2(0.27, 0.014), 0.004);
d_6 = min(_e70, _e79);
float _e81 = d_6;
float _e90 = limb(v_2, vec2(0.1, 0.76), vec2(0.24, 0.62), 0.034, 0.026);
d_6 = min(_e81, _e90);
float _e92 = d_6;
float _e101 = limb(v_2, vec2(-0.1, 0.76), vec2(-0.2, 0.58), 0.034, 0.03);
float _e110 = limb(v_2, vec2(-0.2, 0.58), vec2(-0.05, 0.47), 0.03, 0.024);
return min(_e92, min(_e101, _e110));
}
case 1: {
float _e115 = _group_0_binding_0_fs.beat;
float h_5 = (0.86 + (0.24 * _e115));
float _e120 = d_6;
float _e126 = _group_0_binding_0_fs.beat;
float _e137 = limb(v_2, vec2(-0.1, 0.77), vec2(-0.24, (0.9 - (0.1 * (1.0 - _e126)))), 0.034, 0.028);
float _e140 = _group_0_binding_0_fs.beat;
float _e155 = limb(v_2, vec2(-0.24, (0.9 - (0.1 * (1.0 - _e140)))), vec2(-0.3, (h_5 + 0.18)), 0.028, 0.022);
d_6 = min(_e120, min(_e137, _e155));
float _e158 = d_6;
float _e167 = limb(v_2, vec2(0.1, 0.76), vec2(0.17, 0.66), 0.034, 0.028);
d_6 = min(_e158, _e167);
float _e169 = d_6;
float _e178 = limb(v_2, vec2(0.17, 0.66), vec2(0.075, 0.85), 0.028, 0.022);
d_6 = min(_e169, _e178);
float _e180 = d_6;
float _e189 = limb(v_2, vec2(0.095, 0.82), vec2(0.055, 0.9), 0.012, 0.022);
return min(_e180, _e189);
}
default: {
float _e191 = d_6;
float _e200 = box((v_2 - vec2(0.0, 0.5)), vec2(0.3, 0.026), 0.008);
d_6 = min(_e191, _e200);
float _e202 = d_6;
float _e209 = seg(v_2, vec2(-0.24, 0.48), vec2(0.18, 0.02));
float _e216 = seg(v_2, vec2(0.24, 0.48), vec2(-0.18, 0.02));
d_6 = min(_e202, (min(_e209, _e216) - 0.011));
float _e224 = _group_0_binding_0_fs.subject.w;
float e_5 = (0.03 * sin((_e224 * 3.14159)));
float _e230 = d_6;
float _e240 = limb(v_2, vec2(0.1, 0.76), vec2(0.17, (0.55 + e_5)), 0.034, 0.024);
float _e250 = limb(v_2, vec2(-0.1, 0.76), vec2(-0.17, (0.55 - e_5)), 0.034, 0.024);
return min(_e230, min(_e240, _e250));
}
}
}
vec3 concert(vec2 p_14) {
vec3 c_5 = vec3(0.0);
int i_11 = 0;
int i_12 = 0;
float stage = 0.0;
int i_13 = 0;
bool local_1 = false;
int i_14 = 0;
float d_7 = 0.0;
float f_3 = _group_0_binding_0_fs.look.y;
float _e5 = ratio();
float wide_1 = (_e5 * 0.5);
float t_5 = _group_0_binding_0_fs.time;
vec4 _e13 = _group_0_binding_0_fs.accent;
vec3 _e19 = vivid(_e13.xyz, vec3(0.25, 0.55, 1.0));
vec4 _e22 = _group_0_binding_0_fs.second;
vec3 _e28 = vivid(_e22.xyz, vec3(1.0, 0.35, 0.55));
float _e31 = _group_0_binding_0_fs.beat;
float beat_1 = (_e31 * f_3);
float _e37 = _group_0_binding_0_fs.level1_.w;
float full = lisse(0.5, 2.0, _e37);
float _e43 = _group_0_binding_0_fs.energy;
float quiet = (1.0 - lisse(0.02, 0.16, _e43));
float _e60 = fbm(((p_14 * vec2(2.4, 3.4)) + vec2((t_5 * 0.06), (-(t_5) * 0.02))));
float mist = (0.55 + (0.75 * _e60));
vec2 hub = vec2(0.0, 0.085);
float rr = length((p_14 - hub));
float _e89 = _group_0_binding_0_fs.level1_.x;
c_5 = ((((mix(_e19, _e28, (0.5 + (0.5 * sin((t_5 * 0.21))))) * 0.045) * mist) * exp((-(rr) * 1.6))) * (0.5 + (1.6 * _e89)));
float ang = ((atan((p_14.y - hub.y), (p_14.x - hub.x)) / TAU) + 0.5);
float i0_ = floor((ang * 48.0));
float seg_1 = ((i0_ + 0.5) / 48.0);
float _e117 = loopband(((seg_1 * 2.0) + 0.25));
vec2 bulb = (hub + (vec2(cos(((seg_1 - 0.5) * TAU)), sin(((seg_1 - 0.5) * TAU))) * 0.235));
float bd = length((p_14 - bulb));
vec3 bc = mix(_e19, _e28, (0.5 + (0.5 * cos(((seg_1 + (0.05 * t_5)) * TAU)))));
vec3 _e145 = c_5;
float _e148 = px();
float _e149 = ink((bd - 0.0085), _e148);
c_5 = (_e145 + ((bc * ((_e149 * (0.25 + (1.5 * _e117))) + ((exp((-(bd) * 42.0)) * 0.55) * _e117))) * (1.0 - quiet)));
vec3 _e168 = c_5;
c_5 = (_e168 + (((bc * exp((-(abs((rr - 0.235))) * 14.0))) * 0.1) * _e117));
float fan = (0.5 + (0.5 * cos((((ang * TAU) * 14.0) + (0.25 * t_5)))));
vec3 _e193 = c_5;
float _e215 = _group_0_binding_0_fs.level1_.x;
c_5 = (_e193 + (((((mix(_e28, vec3(1.0, 0.9, 0.75), 0.4) * pow(fan, 3.0)) * exp((-(max((rr - 0.05), 0.0)) * 2.2))) * (0.05 + ((0.34 * _e215) * f_3))) * mist) * step(-0.215, p_14.y)));
float _e230 = _group_0_binding_0_fs.subject.w;
float bar = floor((_e230 / 8.0));
float _e239 = _group_0_binding_0_fs.subject.w;
float _e246 = _group_0_binding_0_fs.shape.w;
float _e252 = slip(0.0, 1.2, ((_e239 - (bar * 8.0)) + min((_e246 * 2.0), 1.0)));
bool loop_init_11 = true;
while(true) {
if (!loop_init_11) {
int _e403 = i_11;
i_11 = (_e403 + 1);
}
loop_init_11 = false;
int _e255 = i_11;
if ((_e255 < 7)) {
} else {
break;
}
{
int _e258 = i_11;
float j_2 = (float(_e258) - 3.0);
int _e262 = i_11;
float _e268 = band((0.04 + (0.13 * float(_e262))));
vec2 from_1 = vec2(((j_2 * wide_1) * 0.285), (0.462 - (((0.01 * j_2) * j_2) * 0.3)));
vec2 _e284 = hash2_(vec2((bar - 1.0), 3.0));
vec2 _e287 = hash2_(vec2(bar, 3.0));
float fan0_ = ((mix(-0.17, 0.24, _e284.x) * j_2) + ((_e284.y - 0.5) * 0.5));
float fan1_ = ((mix(-0.17, 0.24, _e287.x) * j_2) + ((_e287.y - 0.5) * 0.5));
float lean = (mix(fan0_, fan1_, _e252) + (0.13 * sin(((t_5 * 0.9) + (j_2 * 0.8)))));
vec2 to_1 = (from_1 + (vec2(sin(lean), -(cos(lean))) * 0.98));
int _e335 = i_11;
vec3 col_1 = (((_e335 % 2) == 0) ? mix(_e19, vec3(1.0), 0.12) : mix(_e28, vec3(1.0), 0.12));
float on = (((0.1 + ((1.15 * _e268) * _e268)) + (0.25 * beat_1)) * (1.0 - quiet));
float _e357 = beam(p_14, from_1, to_1, 0.006, (0.085 + (0.05 * full)));
vec3 _e358 = c_5;
c_5 = (_e358 + ((((col_1 * _e357) * on) * (0.35 + (0.75 * mist))) * 0.62));
if (((_e357 * on) > 0.004)) {
vec3 _e372 = c_5;
float _e376 = motes((p_14 + vec2(j_2)), 14.0);
c_5 = (_e372 + ((((col_1 * _e376) * _e357) * on) * 0.8));
}
float d_12 = length((p_14 - from_1));
vec3 _e385 = c_5;
float _e394 = px();
float _e395 = ink((d_12 - 0.011), _e394);
c_5 = (_e385 + ((col_1 * ((exp((-(d_12) * 30.0)) * 0.8) + (_e395 * 1.2))) * on));
}
}
float truss = (p_14.y - 0.462);
float tx = abs((fract((p_14.x * 12.0)) - 0.5));
float bars = min((min(abs((truss - 0.02)), abs((truss + 0.012))) - 0.0024), max((abs(((truss - 0.004) - ((tx - 0.25) * 0.064))) - 0.0016), (abs((truss - 0.004)) - 0.016)));
vec3 _e441 = c_5;
vec3 _e446 = c_5;
float _e450 = px();
float _e451 = ink(bars, _e450);
c_5 = mix(_e441, (vec3(0.012, 0.012, 0.018) + (_e446 * 0.12)), _e451);
float sx = (abs(p_14.x) - (wide_1 * 0.86));
bool loop_init_12 = true;
while(true) {
if (!loop_init_12) {
int _e533 = i_12;
i_12 = (_e533 + 1);
}
loop_init_12 = false;
int _e460 = i_12;
if ((_e460 < 5)) {
} else {
break;
}
{
int _e463 = i_12;
float y_1 = (0.33 - (0.085 * float(_e463)));
int _e469 = i_12;
int _e473 = i_12;
vec2 q_14 = vec2((sx - (((0.01 * float(_e469)) * float(_e473)) * 0.3)), (p_14.y - y_1));
float _e486 = box(q_14, vec2(0.06, 0.038), 0.006);
float _e490 = _group_0_binding_0_fs.bass;
float cone = (length(q_14) - (0.026 * (1.0 + (0.1 * _e490))));
vec3 _e498 = c_5;
float _e514 = _group_0_binding_0_fs.level1_.x;
float _e526 = px();
float _e527 = ink((abs(cone) - 0.002), _e526);
float _e530 = covered(_e486);
c_5 = mix(_e498, ((vec3(0.018, 0.018, 0.024) + (((mix(_e19, _e28, 0.5) * 0.05) * lisse(-0.01, 0.0, _e486)) * (1.0 + (3.0 * _e514)))) + (vec3(0.03) * _e527)), _e530);
}
}
stage = lisse((-0.215 + 0.004), -0.215, p_14.y);
vec3 gloss = c_5;
float below = (-0.215 - p_14.y);
if ((below > 0.0)) {
float r_4 = exp((-(below) * 9.0));
float _e558 = _group_0_binding_0_fs.level1_.x;
c_5 = mix(vec3(0.008), ((((_e19 + _e28) * 0.1) * mist) * (0.3 + _e558)), r_4);
vec3 _e563 = c_5;
float _e582 = ratio();
float _e586 = loopband(((p_14.x / _e582) + 0.5));
c_5 = (_e563 + ((mix(_e19, _e28, (0.5 + (0.5 * sin(((p_14.x * 3.0) + (t_5 * 0.5)))))) * exp((-(below) * 160.0))) * (0.35 + (1.3 * _e586))));
}
vec3 halo = mix(_e28, vec3(1.0, 0.92, 0.8), 0.45);
bool loop_init_13 = true;
while(true) {
if (!loop_init_13) {
int _e710 = i_13;
i_13 = (_e710 + 1);
}
loop_init_13 = false;
int _e601 = i_13;
if ((_e601 < 3)) {
} else {
break;
}
{
int _e604 = i_13;
float x_9 = ((float(_e604) - 1.0) * 0.275);
int _e610 = i_13;
float s_7 = (0.255 + (0.02 * float((_e610 == 1))));
vec2 m_4 = ((p_14 - vec2(x_9, (-0.215 - 0.002))) / vec2(s_7));
if ((abs(m_4.x) < 0.7)) {
local_1 = (m_4.y < 1.3);
} else {
local_1 = false;
}
bool _e634 = local_1;
if (_e634) {
int _e637 = i_13;
float _e648 = _group_0_binding_0_fs.subject.w;
float sway_1 = ((0.05 * sin(((t_5 * 1.6) + (float(_e637) * 2.0)))) + ((0.03 * sin((_e648 * 3.14159))) * beat_1));
int _e656 = i_13;
int _e662 = i_13;
float _e667 = player(m_4, ((_e662 == 0) ? 0 : ((_e656 == 1) ? 1 : 2)), sway_1);
float _e669 = px();
float _e670 = ink((_e667 * s_7), _e669);
float edge = lisse(-0.055, 0.0, _e667);
vec3 _e674 = c_5;
float _e681 = _group_0_binding_0_fs.level1_.x;
c_5 = mix(_e674, (((halo * pow(edge, 3.0)) * (0.2 + (0.95 * _e681))) * 0.75), _e670);
vec3 _e690 = c_5;
float _e703 = _group_0_binding_0_fs.level1_.x;
c_5 = (_e690 + ((((halo * exp((-(max(_e667, 0.0)) * 22.0))) * 0.12) * _e703) * (1.0 - _e670)));
}
}
}
vec3 _e712 = c_5;
c_5 = (_e712 * 1.0);
bool loop_init_14 = true;
while(true) {
if (!loop_init_14) {
int _e929 = i_14;
i_14 = (_e929 + 1);
}
loop_init_14 = false;
int _e717 = i_14;
if ((_e717 < 3)) {
} else {
break;
}
{
int _e720 = i_14;
float j_3 = float(_e720);
float n2_ = (11.0 - (2.4 * j_3));
float y0_ = (-0.3 - (0.066 * j_3));
float x_10 = ((p_14.x * n2_) + (j_3 * 0.37));
float id_3 = floor(x_10);
vec2 _e739 = hash2_(vec2(id_3, (j_3 + 3.0)));
float _e743 = _group_0_binding_0_fs.subject.w;
float _e747 = _group_0_binding_0_fs.shape.w;
float up = (((0.024 * abs(sin((((_e743 + min((_e747 * 2.0), 1.0)) + (_e739.x * 0.25)) * 3.14159)))) * (0.4 + full)) * f_3);
vec2 m_5 = vec2(((fract(x_10) - 0.5) / n2_), (((p_14.y - y0_) - (0.03 * _e739.y)) - up));
float s_8 = (0.8 / n2_);
d_7 = (length(m_5) - (0.27 * s_8));
float _e786 = d_7;
float _e797 = blob((m_5 + vec2(0.0, (0.7 * s_8))), vec2((0.5 * s_8), (0.44 * s_8)));
d_7 = min(_e786, _e797);
if ((_e739.x > 0.42)) {
float side = ((_e739.y > 0.5) ? 1.0 : -1.0);
float e_6 = ((0.12 * sin(((t_5 * 3.0) + (_e739.x * 20.0)))) + (0.1 * side));
vec2 a_9 = vec2(((side * 0.34) * s_8), (-0.4 * s_8));
float _e832 = _group_0_binding_0_fs.beat;
vec2 b_8 = vec2((((side * 0.36) + e_6) * s_8), ((0.62 + (0.55 * _e832)) * s_8));
float _e839 = d_7;
float _e844 = limb(m_5, a_9, b_8, (0.105 * s_8), (0.075 * s_8));
d_7 = min(_e839, _e844);
float _e846 = d_7;
d_7 = min(_e846, (length((m_5 - b_8)) - (0.105 * s_8)));
if ((_e739.x > 0.93)) {
float _e868 = box(((m_5 - b_8) - vec2(0.0, (0.13 * s_8))), vec2((0.1 * s_8), (0.17 * s_8)), 0.004);
vec3 _e869 = c_5;
float _e874 = covered(_e868);
c_5 = mix(_e869, vec3(0.385, 0.525, 0.7), _e874);
}
}
float _e876 = d_7;
float _e877 = px();
float _e881 = ink(_e876, (_e877 * (1.0 + j_3)));
float _e884 = d_7;
float edge_1 = (lisse((-0.1 * s_8), 0.0, _e884) * lisse((-0.5 * s_8), (0.4 * s_8), m_5.y));
vec3 _e894 = c_5;
float _e915 = _group_0_binding_0_fs.level1_.x;
c_5 = mix(_e894, (vec3(0.006, 0.006, 0.01) + (((mix(_e19, _e28, (0.5 + (0.5 * sin(((p_14.x * 2.0) + (t_5 * 0.4)))))) * edge_1) * (0.1 + (0.42 * _e915))) * (1.0 - (0.28 * j_3)))), _e881);
}
}
float ghost = length((p_14 - vec2(0.0, (-0.215 + 0.13))));
vec3 _e937 = c_5;
float _e950 = px();
float _e951 = ink((ghost - 0.008), _e950);
c_5 = (_e937 + ((vec3(1.0, 0.72, 0.4) * ((exp((-(ghost) * 7.0)) * 0.35) + _e951)) * quiet));
vec3 _e956 = c_5;
return (_e956 * 1.15);
}
vec4 rose(vec2 p_15) {
float lead = 9.0;
vec2 id = vec2(0.0);
float span = 0.0;
vec3 col = vec3(0.0);
float r_5 = length(p_15);
if ((r_5 > 1.0)) {
return vec4(0.0);
}
float a_10 = ((atan(p_15.y, p_15.x) / TAU) + 0.5);
if ((r_5 < 0.17)) {
float k_10 = (fract((a_10 * 6.0)) - 0.5);
lead = min((0.17 - r_5), max((((abs(k_10) * TAU) * r_5) / 6.0), (0.03 - r_5)));
id = vec2(floor((a_10 * 6.0)), 0.0);
if ((r_5 < 0.055)) {
id = vec2(9.0, 0.0);
lead = (0.055 - r_5);
}
float _e52 = id.x;
span = (_e52 / 6.0);
} else {
if ((r_5 < 0.6)) {
float x_11 = (a_10 * 12.0);
float k_11 = (fract(x_11) - 0.5);
vec2 m_6 = vec2((((k_11 * TAU) * 0.44) / 12.0), (r_5 - 0.41));
float _e80 = blob(m_6, vec2((0.1 * (0.62 + ((r_5 - 0.17) * 0.9))), 0.205));
float eye = (length((m_6 - vec2(0.0, 0.065))) - 0.038);
id = vec2(floor(x_11), ((_e80 < 0.0) ? ((eye < 0.0) ? 3.0 : 1.0) : 2.0));
lead = min(min(abs(_e80), ((_e80 < 0.0) ? abs(eye) : 9.0)), min((r_5 - 0.17), (0.6 - r_5)));
span = (floor(x_11) / 12.0);
if ((_e80 > 0.0)) {
float _e116 = lead;
lead = min(_e116, ((((abs(k_11) * TAU) * r_5) / 12.0) + (step(r_5, 0.42) * 0.0)));
}
} else {
if ((r_5 < 0.88)) {
float x_12 = (a_10 * 24.0);
float k_12 = (fract(x_12) - 0.5);
vec2 m_7 = vec2((((k_12 * TAU) * 0.74) / 24.0), (r_5 - 0.74));
float ball = (length(m_7) - 0.088);
float half_2 = step(0.0, m_7.y);
id = vec2(floor(x_12), ((ball < 0.0) ? 4.0 : (5.0 + half_2)));
lead = min(min(abs(ball), (0.88 - r_5)), (r_5 - 0.6));
if ((ball > 0.0)) {
float _e166 = lead;
lead = min(_e166, (((3.1415927 * r_5) / 24.0) - (((abs(k_12) * TAU) * r_5) / 24.0)));
}
span = (floor(x_12) / 24.0);
} else {
float x_13 = (a_10 * 48.0);
id = vec2(floor(x_13), 7.0);
lead = min(min((r_5 - 0.88), (1.0 - r_5)), ((((0.5 - abs((fract(x_13) - 0.5))) * TAU) * r_5) / 48.0));
span = (floor(x_13) / 48.0);
}
}
}
vec2 _e202 = id;
vec2 _e206 = hash2_((_e202 + vec2(3.0)));
float _e207 = span;
float _e210 = loopband((_e207 + 0.25));
float _e215 = id.y;
switch(int(_e215)) {
case 0: {
col = mix(vec3(1.0, 0.72, 0.18), vec3(1.0, 0.25, 0.12), (_e206.x * 0.5));
break;
}
case 1: {
col = mix(vec3(0.95, 0.1, 0.12), vec3(0.85, 0.12, 0.42), _e206.x);
break;
}
case 2: {
col = mix(vec3(0.05, 0.16, 0.85), vec3(0.08, 0.42, 0.95), _e206.x);
break;
}
case 3: {
col = vec3(1.0, 0.8, 0.26);
break;
}
case 4: {
float _e262 = id.x;
col = mix(vec3(0.1, 0.7, 0.36), vec3(0.98, 0.62, 0.12), step(0.5, fract((_e262 * 0.5))));
break;
}
case 5: {
col = vec3(0.36, 0.1, 0.75);
break;
}
case 6: {
col = vec3(0.06, 0.24, 0.92);
break;
}
default: {
float _e286 = id.x;
col = mix(vec3(0.92, 0.16, 0.14), vec3(0.12, 0.36, 0.95), step(0.5, fract((_e286 * 0.5))));
break;
}
}
vec3 _e293 = col;
vec3 _e295 = tint(_e206.y);
col = (mix(_e293, _e295, 0.16) * (0.62 + (0.45 * _e206.y)));
vec3 _e304 = col;
float _e310 = _group_0_binding_0_fs.look.y;
float _e315 = lead;
return vec4((_e304 * (0.5 + ((0.95 * _e210) * _e310))), _e315);
}
vec3 chapel(vec2 p_16) {
vec3 c_6 = vec3(0.0);
vec3 fall = vec3(0.0);
int i_15 = 0;
bool local_2 = false;
int i_16 = 0;
int i_17 = 0;
float f_4 = _group_0_binding_0_fs.look.y;
float _e5 = ratio();
float wide_2 = (_e5 * 0.5);
float t_6 = _group_0_binding_0_fs.time;
float _e13 = _group_0_binding_0_fs.energy;
float _e20 = _group_0_binding_0_fs.beat;
float sun = ((0.62 + (0.3 * _e13)) + ((0.22 * _e20) * f_4));
vec2 at = vec2(0.0, 0.165);
float _e36 = _group_0_binding_0_fs.shape.w;
float _e39 = slip(0.0, 1.0, (_e36 * 2.0));
float spin = ((0.035 * t_6) + ((0.06 * _e39) * 0.0));
mat2x2 _e45 = rot(spin);
vec2 block = vec2(((p_16.x * 9.0) + (0.5 * (floor((p_16.y * 19.0)) - 2.0 * trunc(floor((p_16.y * 19.0)) / 2.0)))), (p_16.y * 19.0));
vec2 e_7 = abs((fract(block) - vec2(0.5)));
float _e71 = hash((floor(block) + vec2(9.0)));
float _e78 = fbm((p_16 * 21.0));
float stone = (((0.7 + (0.3 * _e71)) * (0.8 + (0.35 * _e78))) * (1.0 - (0.45 * lisse(0.455, 0.49, max((e_7.x + 0.02), e_7.y)))));
c_6 = ((vec3(0.075, 0.07, 0.082) * stone) * 0.55);
vec2 q_15 = ((p_16 - at) / vec2(0.255));
float l_1 = length(q_15);
float glow_1 = exp((-(max((l_1 - 1.0), 0.0)) * 2.3));
vec3 mean = vec3(0.62, 0.4, 0.62);
vec3 _e121 = c_6;
vec3 _e128 = tint(0.5);
c_6 = (_e121 + (((((vec3(0.36, 0.32, 0.3) * stone) * mix(mean, _e128, 0.35)) * glow_1) * 0.32) * sun));
float rim = abs((l_1 - 1.075));
vec3 _e140 = c_6;
float _e166 = px();
float _e167 = ink(((rim - 0.075) * 0.255), _e166);
c_6 = mix(_e140, (((vec3(0.33, 0.3, 0.29) * (0.45 + (0.55 * stone))) * (0.35 + (0.65 * sun))) * (0.6 + (0.4 * lisse(1.15, 1.0, l_1)))), _e167);
vec3 _e169 = c_6;
float _e176 = px();
float _e177 = ink(((abs((l_1 - 1.155)) - 0.01) * 0.255), _e176);
c_6 = (_e169 * (1.0 - (0.55 * _e177)));
if ((l_1 < 1.0)) {
vec4 _e186 = rose((_e45 * q_15));
float _e190 = noise(((_e45 * q_15) * 17.0));
float _e197 = noise((q_15 * 70.0));
float grain = ((0.8 + (0.4 * _e190)) + (0.14 * _e197));
float from_2 = exp((-(pow(length((q_15 - vec2((0.25 * sin((t_6 * 0.11))), 0.3))), 2.0)) * 0.9));
vec3 glass = ((((_e186.xyz * grain) * (0.65 + (1.25 * from_2))) * sun) * 1.5);
float _e237 = px();
c_6 = mix(vec3(0.01, 0.009, 0.012), (glass + (((_e186.xyz * _e186.xyz) * from_2) * 0.5)), lisse(0.01, (0.01 + ((1.6 * _e237) / 0.255)), _e186.w));
}
if ((p_16.y < -0.215)) {
float z_2 = (0.3 / ((-0.215 + 0.055) - p_16.y));
vec2 g_3 = vec2(((p_16.x * z_2) * 3.0), (z_2 * 2.1));
float ch = ((floor(g_3.x) + floor(g_3.y)) - 2.0 * trunc((floor(g_3.x) + floor(g_3.y)) / 2.0));
vec2 ge = abs((fract(g_3) - vec2(0.5)));
float _e287 = noise((g_3 * 9.0));
vec3 slab_1 = ((mix(vec3(0.24, 0.22, 0.22), vec3(0.115, 0.105, 0.12), abs(ch)) * (0.85 + (0.25 * _e287))) * (1.0 - (0.5 * lisse(0.47, 0.495, max(ge.x, ge.y)))));
vec2 m_8 = (vec2((((p_16.x * z_2) * 1.05) + (0.22 * sin((t_6 * 0.09)))), ((z_2 - 1.75) * 0.95)) / vec2(0.88));
bool loop_init_15 = true;
while(true) {
if (!loop_init_15) {
int _e361 = i_15;
i_15 = (_e361 + 1);
}
loop_init_15 = false;
int _e327 = i_15;
if ((_e327 < 4)) {
} else {
break;
}
{
float _e333 = _group_0_binding_0_fs.size.y;
int _e337 = i_15;
vec2 _e343 = hash2_((((p_16 * _e333) * 0.5) + vec2((float(_e337) * 7.0))));
vec2 o_4 = ((_e343 - vec2(0.5)) * 0.05);
vec4 _e351 = rose((_e45 * (m_8 + o_4)));
vec3 _e352 = fall;
fall = (_e352 + (_e351.xyz * lisse(0.0, 0.03, _e351.w)));
}
}
vec3 _e363 = fall;
fall = (_e363 * 0.25);
vec3 _e371 = fall;
c_6 = ((slab_1 * (0.1 + (0.05 * sun))) + (((slab_1 * _e371) * sun) * 4.6));
vec2 mir = ((vec2(p_16.x, (((2.0 * -0.215) - p_16.y) + 0.02)) - at) / vec2(0.255));
if ((length(mir) < 1.0)) {
vec3 _e391 = c_6;
vec4 _e393 = rose((_e45 * mir));
c_6 = (_e391 + ((_e393.xyz * 0.055) * sun));
}
vec3 _e399 = c_6;
c_6 = mix(_e399, vec3(0.03), (lisse(0.012, 0.0, (-0.215 - p_16.y)) * 0.6));
}
if ((p_16.y < (at.y + 0.255))) {
float k_13 = clamp(((at.y - p_16.y) / 0.62), 0.0, 1.0);
float w_4 = mix(1.0, 1.9, k_13);
float s_9 = ((p_16.x - ((0.12 * k_13) * sin((t_6 * 0.09)))) / (0.255 * w_4));
if ((abs(s_9) < 1.0)) {
local_2 = (k_13 > 0.0);
} else {
local_2 = false;
}
bool _e443 = local_2;
if (_e443) {
vec4 _e453 = rose((_e45 * vec2(s_9, (0.28 * sin(((s_9 * 3.0) + 0.4))))));
vec4 _e461 = rose((_e45 * vec2(((s_9 * 0.97) + 0.02), -0.38)));
float _e478 = noise(((p_16 * 3.0) + vec2((t_6 * 0.07))));
float _e483 = fbm((vec2((p_16.x * 3.2), ((p_16.y * 2.2) - (t_6 * 0.05))) + vec2((0.4 * _e478))));
float smoke = (0.35 + (0.95 * _e483));
vec3 _e488 = c_6;
float _e502 = _group_0_binding_0_fs.level1_.x;
c_6 = (_e488 + ((((((((_e453.xyz + _e461.xyz) * 0.5) * (1.0 - (s_9 * s_9))) * smoke) * (0.34 + ((0.24 * _e502) * f_4))) * sun) * lisse(0.0, 0.25, k_13)) * (1.0 - (0.45 * k_13))));
vec3 _e520 = c_6;
float _e526 = motes(p_16, 17.0);
float _e535 = _group_0_binding_0_fs.level1_.z;
c_6 = (_e520 + (((((_e453.xyz + vec3(0.2)) * _e526) * (1.0 - (s_9 * s_9))) * (0.25 + (1.1 * _e535))) * 0.6));
}
}
bool loop_init_16 = true;
while(true) {
if (!loop_init_16) {
int _e676 = i_16;
i_16 = (_e676 + 1);
}
loop_init_16 = false;
int _e546 = i_16;
if ((_e546 < 3)) {
} else {
break;
}
{
int _e549 = i_16;
float j_4 = float(_e549);
float x_14 = (wide_2 * (0.98 - (0.235 * j_4)));
float w_5 = (0.062 - (0.015 * j_4));
float y0_1 = (-0.5 + (0.105 * j_4));
float y1_ = (0.36 - (0.06 * j_4));
float a_11 = (abs(p_16.x) - x_14);
float k_14 = (abs(a_11) / w_5);
float _e581 = box(vec2(a_11, (p_16.y - y1_)), vec2((w_5 * 1.42), 0.022), 0.004);
float _e590 = box(vec2(a_11, (p_16.y - y0_1)), vec2((w_5 * 1.42), 0.026), 0.004);
float shaft = max((abs(a_11) - w_5), (y0_1 - p_16.y));
float d_13 = min(min(max(shaft, (p_16.y - 0.9)), _e581), _e590);
if ((d_13 < 0.002)) {
float big = ((min(_e581, _e590) < shaft) ? (w_5 * 1.42) : w_5);
float round_ = sqrt(max((1.0 - ((a_11 * a_11) / (big * big))), 0.0));
float flute = (0.8 + (0.2 * cos((asin(clamp((a_11 / big), -1.0, 1.0)) * 16.0))));
float inner = lisse(0.6, -1.0, (a_11 / big));
float _e641 = noise((p_16 * vec2(20.0, 60.0)));
vec3 _e659 = tint(0.4);
vec3 col_2 = (((vec3(0.21, 0.19, 0.195) * (0.85 + (0.25 * _e641))) * flute) * (vec3((0.1 + (0.3 * round_))) + ((((inner * 0.75) * mix(vec3(0.95, 0.5, 0.62), _e659, 0.4)) * sun) * lisse(-0.55, 0.15, p_16.y))));
vec3 _e672 = c_6;
float _e673 = covered(d_13);
c_6 = mix(_e672, col_2, _e673);
}
}
}
bool loop_init_17 = true;
while(true) {
if (!loop_init_17) {
int _e772 = i_17;
i_17 = (_e772 + 1);
}
loop_init_17 = false;
int _e680 = i_17;
if ((_e680 < 8)) {
} else {
break;
}
{
int _e683 = i_17;
float j_5 = (float(_e683) - 3.5);
float x_15 = (j_5 * 0.066);
int _e689 = i_17;
float _e693 = hash(vec2(float(_e689), 4.0));
float tall = (0.03 + (0.016 * _e693));
vec2 at2_ = vec2(x_15, (-0.215 + 0.012));
int _e701 = i_17;
float _e707 = band((0.08 + (0.11 * float(_e701))));
vec3 _e708 = c_6;
float _e724 = box(((p_16 - at2_) - vec2(0.0, (tall * 0.5))), vec2(0.0055, (tall * 0.5)), 0.001);
float _e725 = covered(_e724);
c_6 = mix(_e708, vec3(0.34100002, 0.308, 0.25300002), _e725);
vec2 w_6 = ((p_16 - at2_) - vec2((0.0025 * sin(((t_6 * 6.0) + j_5))), ((tall + 0.011) + (0.003 * _e707))));
float fl = length((w_6 * vec2(1.7, 0.75)));
vec3 _e746 = c_6;
c_6 = (_e746 + ((vec3(1.0, 0.62, 0.22) * ((exp((-(length(w_6)) * 24.0)) * 0.17) + (lisse(0.0075, 0.003, fl) * 1.1))) * (0.55 + (0.75 * _e707))));
}
}
vec3 _e774 = c_6;
return _e774;
}
float caustic(vec2 p_17, float t_1) {
vec2 q_2 = vec2(0.0);
float o_2 = 1.0;
int i_18 = 0;
q_2 = p_17;
bool loop_init_18 = true;
while(true) {
if (!loop_init_18) {
int _e55 = i_18;
i_18 = (_e55 + 1);
}
loop_init_18 = false;
int _e7 = i_18;
if ((_e7 < 3)) {
} else {
break;
}
{
int _e10 = i_18;
float k_15 = float(_e10);
vec2 _e12 = q_2;
float _e14 = q_2.y;
float _e26 = q_2.x;
q_2 = (_e12 + (0.55 * vec2(sin((((_e14 * 1.7) + (t_1 * (0.8 + (0.2 * k_15)))) + k_15)), cos(((_e26 * 1.9) - (t_1 * (0.7 + (0.15 * k_15))))))));
float _e40 = o_2;
float _e42 = q_2.x;
float _e48 = q_2.y;
o_2 = (_e40 * abs((sin((_e42 + (k_15 * 1.3))) * cos((_e48 - k_15)))));
}
}
float _e57 = o_2;
return pow((1.0 - pow(_e57, 0.33)), 5.0);
}
float fish(vec2 p_18, float s_2) {
vec2 q_16 = vec2(p_18.x, (p_18.y + ((0.05 * sin(((p_18.x * 5.0) - s_2))) * (0.5 - p_18.x))));
float _e24 = blob((q_16 - vec2(0.05, 0.0)), vec2(0.42, 0.155));
float _e44 = joined(_e24, max(max((abs(q_16.y) - ((-(q_16.x) - 0.3) * 0.75)), (-(q_16.x) - 0.56)), (q_16.x + 0.26)), 0.05);
float _e52 = blob((q_16 - vec2(0.0, 0.13)), vec2(0.16, 0.1));
return min(_e44, max(_e52, -(q_16.y)));
}
vec3 tank(vec2 p_19) {
vec3 c_7 = vec3(0.0);
int i_19 = 0;
int k_5 = 0;
bool local_3 = false;
float d_8 = 0.0;
int b_4 = 0;
int k_6 = 0;
int i_20 = 0;
bool local_4 = false;
bool local_5 = false;
int i_21 = 0;
int i_22 = 0;
bool local_6 = false;
bool local_7 = false;
float d_9 = 0.0;
bool local_8 = false;
float f_5 = _group_0_binding_0_fs.look.y;
float _e5 = ratio();
float wide_3 = (_e5 * 0.5);
float t_7 = _group_0_binding_0_fs.time;
vec4 _e17 = _group_0_binding_0_fs.back;
vec3 deep = mix(vec3(0.01, 0.085, 0.19), (_e17.xyz * 0.5), 0.2);
vec4 _e29 = _group_0_binding_0_fs.accent;
vec3 _e35 = vivid(_e29.xyz, vec3(0.12, 0.62, 0.82));
vec3 top = mix(vec3(0.12, 0.62, 0.82), _e35, 0.35);
float _e40 = _group_0_binding_0_fs.energy;
float _e47 = _group_0_binding_0_fs.beat;
float pulse = ((0.72 + (0.3 * _e40)) + ((0.2 * _e47) * f_5));
float y_2 = clamp(((p_19.y - -0.255) / (0.5 - -0.255)), 0.0, 1.0);
c_7 = (mix(deep, (top * 0.62), pow(y_2, 1.7)) * pulse);
{
vec2 q_17 = (p_19 - vec2(-0.15, 1.05));
float a_12 = atan(q_17.x, -(q_17.y));
float _e84 = noise(vec2(((a_12 * 13.0) + (t_7 * 0.1)), (t_7 * 0.13)));
float _e95 = noise(vec2(((a_12 * 34.0) - (t_7 * 0.16)), (t_7 * 0.22)));
float ray = ((_e84 * 0.6) + (_e95 * 0.4));
vec3 _e99 = c_7;
float _e103 = _group_0_binding_0_fs.level1_.x;
float _e120 = _group_0_binding_0_fs.level1_.x;
c_7 = (_e99 + (((top * lisse((0.5 - ((0.1 * _e103) * f_5)), 0.88, ray)) * (0.2 + (0.65 * y_2))) * (0.55 + ((0.7 * _e120) * f_5))));
vec3 _e128 = c_7;
float _e138 = caustic(vec2((p_19.x * 5.0), (p_19.y * 2.5)), (t_7 * 0.7));
c_7 = (_e128 + ((((top * _e138) * lisse(0.5, 1.0, y_2)) * 0.35) * pulse));
}
bool loop_init_19 = true;
while(true) {
if (!loop_init_19) {
int _e365 = i_19;
i_19 = (_e365 + 1);
}
loop_init_19 = false;
int _e150 = i_19;
if ((_e150 < 2)) {
} else {
break;
}
{
int _e153 = i_19;
float j_6 = float(_e153);
float n_4 = (7.0 - (2.0 * j_6));
float x_16 = ((p_19.x * n_4) + (j_6 * 3.3));
k_5 = -1;
bool loop_init_20 = true;
while(true) {
if (!loop_init_20) {
int _e362 = k_5;
k_5 = (_e362 + 1);
}
loop_init_20 = false;
int _e166 = k_5;
if ((_e166 < 2)) {
} else {
break;
}
{
int _e170 = k_5;
float id_4 = (floor(x_16) + float(_e170));
vec2 _e176 = hash2_(vec2(id_4, (j_6 + 31.0)));
vec2 foot = vec2(((((id_4 + 0.5) + (0.5 * (_e176.x - 0.5))) - (j_6 * 3.3)) / n_4), (-0.255 - 0.01));
float _e203 = band(_e176.x);
float tall_1 = (((0.1 + (0.22 * _e176.y)) * (0.75 + (0.35 * j_6))) * (0.86 + (0.24 * _e203)));
vec2 m_9 = (p_19 - foot);
if (!((m_9.y > tall_1))) {
local_3 = (m_9.y < -0.02);
} else {
local_3 = true;
}
bool _e219 = local_3;
if (_e219) {
continue;
}
float sway_2 = (((0.05 * sin((((t_7 * 0.8) + (_e176.x * 9.0)) + (m_9.y * 7.0)))) * m_9.y) / 0.2);
d_8 = 9.0;
if ((_e176.x > 0.45)) {
float w_7 = ((0.011 * (1.0 - ((0.7 * m_9.y) / tall_1))) + (0.007 * sin(((m_9.y * 70.0) + (_e176.y * 20.0)))));
d_8 = (abs((m_9.x - sway_2)) - w_7);
} else {
b_4 = 0;
bool loop_init_21 = true;
while(true) {
if (!loop_init_21) {
int _e318 = b_4;
b_4 = (_e318 + 1);
}
loop_init_21 = false;
int _e267 = b_4;
if ((_e267 < 4)) {
} else {
break;
}
{
int _e270 = b_4;
float a_13 = ((float(_e270) - 1.5) * 0.36);
float _e276 = d_8;
int _e283 = b_4;
float _e295 = limb(m_9, vec2(0.0), ((vec2(sin(a_13), cos(a_13)) * tall_1) * (0.9 - (0.12 * abs((float(_e283) - 1.5))))), 0.013, 0.007);
d_8 = min(_e276, _e295);
float _e297 = d_8;
int _e302 = b_4;
d_8 = min(_e297, (length((m_9 - ((vec2(sin(a_13), cos(a_13)) * tall_1) * (0.9 - (0.12 * abs((float(_e302) - 1.5))))))) - 0.012));
}
}
}
vec3 _e326 = hue(fract(((_e176.y * 0.9) + 0.85)));
float _e337 = band(_e176.x);
vec3 col_3 = ((mix((_e326 * 0.55), (top * 0.28), (0.55 - (0.25 * j_6))) * (0.3 + ((0.7 * _e337) * f_5))) * (0.55 + (0.6 * pulse)));
vec3 _e349 = c_7;
float _e350 = d_8;
float _e351 = px();
float _e354 = ink(_e350, (_e351 * 1.5));
c_7 = mix(_e349, col_3, (_e354 * (0.65 + (0.25 * j_6))));
}
}
}
}
bool loop_init_22 = true;
while(true) {
if (!loop_init_22) {
int _e542 = k_6;
k_6 = (_e542 + 1);
}
loop_init_22 = false;
int _e369 = k_6;
if ((_e369 < 2)) {
} else {
break;
}
{
int _e372 = k_6;
float j_7 = float(_e372);
float n_5 = (13.0 + (7.0 * j_7));
vec2 mid = vec2(((sin(((t_7 * 0.17) + (j_7 * 2.4))) * wide_3) * 0.55), (0.13 + (0.09 * sin(((t_7 * 0.23) + j_7)))));
vec2 q_18 = (p_19 - mid);
float l_2 = length((q_18 * vec2(1.0, 1.9)));
float way = ((cos(((t_7 * 0.17) + (j_7 * 2.4))) < 0.0) ? -1.0 : 1.0);
if ((l_2 < 0.42)) {
vec2 g_4 = (vec2(((q_18.x * way) - (t_7 * 0.03)), (q_18.y + (0.018 * sin(((q_18.x * 9.0) + (t_7 * 1.4)))))) * n_5);
vec2 id_5 = floor((g_4 * vec2(1.0, 1.7)));
vec2 _e442 = hash2_((id_5 + vec2((j_7 * 50.0))));
vec2 m_10 = vec2(((fract(g_4.x) - 0.5) - (0.3 * (_e442.x - 0.5))), (((fract((g_4.y * 1.7)) - 0.5) / 1.7) - (0.14 * (_e442.y - 0.5))));
float _e477 = fish((m_10 / vec2(0.58)), ((t_7 * 9.0) + (_e442.x * 20.0)));
float d_14 = ((_e477 * 0.58) / n_5);
float _e488 = _group_0_binding_0_fs.beat;
float there = step(l_2, ((0.4 - (0.16 * _e442.x)) + ((0.05 * _e488) * f_5)));
float glint = pow((0.5 + (0.5 * sin((((t_7 * 1.3) + (_e442.y * 9.0)) + (q_18.x * 12.0))))), 8.0);
vec3 _e511 = c_7;
vec3 _e519 = tint(_e442.y);
float _e529 = _group_0_binding_0_fs.level1_.z;
float _e535 = px();
float _e536 = ink(d_14, _e535);
c_7 = mix(_e511, (mix((deep * 1.4), mix(vec3(0.75, 0.92, 1.0), _e519, 0.3), ((0.22 + (0.6 * glint)) + (0.35 * _e529))) * pulse), ((_e536 * there) * 0.92));
}
}
}
bool loop_init_23 = true;
while(true) {
if (!loop_init_23) {
int _e685 = i_20;
i_20 = (_e685 + 1);
}
loop_init_23 = false;
int _e546 = i_20;
if ((_e546 < 6)) {
} else {
break;
}
{
int _e549 = i_20;
float j_8 = float(_e549);
vec2 _e553 = hash2_(vec2(j_8, 88.0));
float way_1 = ((_e553.x > 0.5) ? 1.0 : -1.0);
float _e560 = ratio();
float span_1 = (_e560 + 0.6);
float x_17 = (((fract((_e553.y + (t_7 * (0.01 + (0.016 * _e553.x))))) - 0.5) * span_1) * way_1);
float s_10 = (0.085 + (0.075 * _e553.y));
vec2 m_11 = (((p_19 - vec2(x_17, ((-0.12 + (0.44 * fract((_e553.x * 7.0)))) + (0.02 * sin(((t_7 * 0.6) + j_8)))))) / vec2(s_10)) * vec2(way_1, 1.0));
if (!((abs(m_11.x) > 0.7))) {
local_4 = (abs(m_11.y) > 0.4);
} else {
local_4 = true;
}
bool _e615 = local_4;
if (_e615) {
continue;
}
float _e619 = fish(m_11, ((t_7 * 5.0) + j_8));
float _e624 = band((0.1 + (0.14 * j_8)));
vec3 _e631 = hue(fract(((_e553.x * 3.0) + 0.05)));
vec3 col_4 = mix(_e631, vec3(1.0), 0.12);
float stripe = step(0.62, fract(((m_11.x * 5.5) + 0.2)));
vec3 body = (((mix(col_4, vec3(0.95), (stripe * 0.7)) * (0.35 + (0.65 * lisse(-0.15, 0.13, m_11.y)))) * (0.35 + ((0.85 * _e624) * f_5))) * pulse);
vec3 _e665 = c_7;
float _e667 = px();
float _e668 = ink((_e619 * s_10), _e667);
c_7 = mix(_e665, body, _e668);
vec3 _e670 = c_7;
float _e681 = px();
float _e682 = ink(((length((m_11 - vec2(0.33, 0.035))) - 0.022) * s_10), _e681);
c_7 = mix(_e670, vec3(0.01), _e682);
}
}
{
float _e692 = ratio();
float x_18 = ((fract((t_7 * 0.021)) - 0.5) * (_e692 + 1.4));
vec2 m_12 = ((p_19 - vec2(x_18, (0.255 + (0.05 * sin((t_7 * 0.4)))))) / vec2(0.34));
if ((abs(m_12.x) < 1.0)) {
local_5 = (abs(m_12.y) < 0.75);
} else {
local_5 = false;
}
bool _e719 = local_5;
if (_e719) {
float flap = ((0.2 * sin(((t_7 * 1.5) - (abs(m_12.x) * 2.2)))) * abs(m_12.x));
float y2_ = (m_12.y - flap);
float k_16 = clamp((1.0 - (abs(m_12.x) / 0.8)), 0.0, 1.0);
float d_15 = max((abs((y2_ + (0.05 * (1.0 - k_16)))) - (0.165 * pow(k_16, 1.25))), (abs(m_12.x) - 0.8));
float _e772 = limb(m_12, vec2(-0.05, 0.0), vec2(-0.75, (0.04 * sin((t_7 * 1.2)))), 0.016, 0.003);
vec3 _e773 = c_7;
float _e786 = px();
float _e789 = ink((min(d_15, _e772) * 0.34), (_e786 * 2.0));
c_7 = mix(_e773, ((deep * 0.55) + ((top * 0.12) * lisse(0.0, 0.1, y2_))), (_e789 * 0.94));
}
}
bool loop_init_24 = true;
while(true) {
if (!loop_init_24) {
int _e892 = i_21;
i_21 = (_e892 + 1);
}
loop_init_24 = false;
int _e795 = i_21;
if ((_e795 < 3)) {
} else {
break;
}
{
int _e798 = i_21;
float n_6 = (9.0 + (5.0 * float(_e798)));
int _e810 = i_21;
int _e818 = i_21;
vec2 g_5 = vec2(((p_19.x * n_6) + (0.25 * sin((((p_19.y * 9.0) + t_7) + float(_e810))))), (((p_19.y - (t_7 * (0.1 + (0.04 * float(_e818))))) * n_6) * 0.55));
vec2 id_6 = floor(g_5);
int _e831 = i_21;
vec2 _e837 = hash2_((id_6 + vec2((float(_e831) * 9.0))));
float _e842 = _group_0_binding_0_fs.level1_.z;
if ((_e837.x > (0.88 - (0.1 * _e842)))) {
vec2 m_13 = ((fract(g_5) - vec2(0.5)) / vec2(n_6, (n_6 * 0.55)));
float r_6 = (0.0035 + (0.0055 * _e837.y));
float d_16 = (length(m_13) - r_6);
vec3 _e863 = c_7;
float _e871 = px();
float _e872 = ink((abs(d_16) - 0.0007), _e871);
float _e884 = px();
float _e885 = ink((length((m_13 - (vec2(-0.35, 0.35) * r_6))) - (0.22 * r_6)), _e884);
c_7 = (_e863 + (vec3(0.7, 0.95, 1.0) * ((_e872 * 0.55) + (_e885 * 0.8))));
}
}
}
float post = (abs((fract((p_19.x / 0.95)) - 0.5)) * 0.95);
float above = step(-0.255, p_19.y);
vec3 _e905 = c_7;
float _e908 = px();
float _e909 = ink((post - 0.0085), _e908);
c_7 = (_e905 * (1.0 - ((0.9 * _e909) * above)));
vec3 _e916 = c_7;
float _e937 = ink((abs(((((p_19.x * 0.6) + p_19.y) - 0.25) - (0.3 * floor((p_19.x / 0.95))))) - 0.028), 0.02);
c_7 = (_e916 + (((top * 0.05) * _e937) * above));
if ((p_19.y < -0.255)) {
float z_3 = (-0.255 - p_19.y);
vec2 m_14 = vec2((p_19.x / (1.0 + (2.2 * z_3))), 0.0);
float _e963 = caustic(vec2((m_14.x * 9.0), (0.7 / (z_3 + 0.12))), (t_7 * 0.8));
float _e982 = _group_0_binding_0_fs.level1_.x;
float _e997 = noise(vec2((p_19.x * 60.0), (z_3 * 300.0)));
c_7 = (((((mix(deep, top, 0.42) * exp((-(z_3) * 6.5))) * 0.62) + (((top * _e963) * exp((-(z_3) * 5.0))) * (0.3 + ((0.45 * _e982) * f_5)))) * pulse) * (0.8 + (0.35 * _e997)));
vec3 _e1003 = c_7;
c_7 = (_e1003 * (1.0 - (0.5 * lisse(0.01, 0.0, z_3))));
}
bool loop_init_25 = true;
while(true) {
if (!loop_init_25) {
int _e1218 = i_22;
i_22 = (_e1218 + 1);
}
loop_init_25 = false;
int _e1014 = i_22;
if ((_e1014 < 4)) {
} else {
break;
}
{
int _e1017 = i_22;
bool small = (_e1017 == 1);
int _e1020 = i_22;
int _e1028 = i_22;
float x_19 = (wide_3 * ((_e1028 == 0) ? -0.46 : (small ? -0.335 : ((_e1020 == 2) ? 0.5 : 0.62))));
float s_11 = (small ? 0.17 : 0.285);
int _e1039 = i_22;
vec2 v_3 = ((p_19 - vec2((x_19 + (0.004 * sin(((t_7 * 0.7) + float(_e1039))))), (-0.255 - 0.115))) / vec2(s_11));
if (!((abs(v_3.x) > 0.6))) {
local_6 = (v_3.y > 1.2);
} else {
local_6 = true;
}
bool _e1063 = local_6;
if (!(_e1063)) {
local_7 = (v_3.y < -0.6);
} else {
local_7 = true;
}
bool _e1071 = local_7;
if (_e1071) {
continue;
}
d_9 = (length(((v_3 - vec2(0.0, 0.92)) * vec2(1.08, 0.95))) - (small ? 0.11 : 0.08));
float _e1086 = d_9;
float _e1095 = limb(v_3, vec2(0.0, 0.48), vec2(0.0, 0.74), 0.12, 0.125);
d_9 = min(_e1086, _e1095);
float _e1097 = d_9;
float _e1106 = limb(v_3, vec2(-0.05, 0.45), vec2(-0.075, 0.02), 0.07, 0.045);
d_9 = min(_e1097, _e1106);
float _e1108 = d_9;
float _e1117 = limb(v_3, vec2(0.05, 0.45), vec2(0.075, 0.02), 0.07, 0.045);
d_9 = min(_e1108, _e1117);
if (!(small)) {
int _e1122 = i_22;
local_8 = (_e1122 == 3);
} else {
local_8 = true;
}
bool up_1 = local_8;
float _e1127 = d_9;
float _e1140 = limb(v_3, vec2(0.13, 0.72), (up_1 ? vec2(0.27, 1.02) : vec2(0.18, 0.42)), 0.045, 0.03);
d_9 = min(_e1127, _e1140);
float _e1142 = d_9;
float _e1155 = limb(v_3, vec2(-0.13, 0.72), (small ? vec2(-0.24, 0.52) : vec2(-0.18, 0.42)), 0.045, 0.03);
d_9 = min(_e1142, _e1155);
int _e1157 = i_22;
if ((_e1157 == 2)) {
float _e1160 = d_9;
float _e1169 = limb(v_3, vec2(0.0, 0.94), vec2(0.0, 0.68), 0.09, 0.06);
d_9 = min(_e1160, _e1169);
}
float _e1171 = d_9;
float edge_2 = (pow(lisse(-0.045, 0.0, _e1171), 2.0) * lisse(0.2, 0.95, v_3.y));
vec3 _e1182 = c_7;
float _e1192 = d_9;
float _e1194 = px();
float _e1195 = ink((_e1192 * s_11), _e1194);
c_7 = mix(_e1182, (vec3(0.004, 0.012, 0.022) + (((top * edge_2) * 0.35) * pulse)), _e1195);
if ((v_3.y < 0.0)) {
float _e1207 = blob((v_3 - vec2(0.0, -0.22)), vec2(0.17, 0.24));
vec3 _e1208 = c_7;
c_7 = (_e1208 * (1.0 - (0.6 * lisse(0.08, -0.08, _e1207))));
}
}
}
vec3 _e1220 = c_7;
return (_e1220 * 1.12);
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec2 p = vec2(0.0);
vec3 c = vec3(0.0);
vec2 _e2 = centre(in_.uv);
p = _e2;
float _e6 = p.y;
p.y = -(_e6);
int _e11 = variant();
switch(_e11) {
case 1: {
vec2 _e12 = p;
vec3 _e13 = concert(_e12);
c = _e13;
break;
}
case 3: {
vec2 _e14 = p;
vec3 _e15 = chapel(_e14);
c = _e15;
break;
}
case 4: {
vec2 _e16 = p;
vec3 _e17 = tank(_e16);
c = _e17;
break;
}
default: {
vec2 _e18 = p;
vec3 _e19 = mural(_e18);
c = _e19;
break;
}
}
vec3 _e20 = c;
vec3 _e26 = film((max(_e20, vec3(0.0)) * 1.25));
float _e29 = vignette(in_.uv, 0.3);
vec4 _e32 = dither((_e26 * _e29), in_.uv);
_fs2p_location0 = _e32;
return;
}
