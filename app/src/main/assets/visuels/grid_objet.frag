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
struct Point {
vec4 clip;
vec3 at;
vec3 n;
vec2 uv;
vec4 tone;
vec4 mix_;
};
const float TAU = 6.2831855;
const float NEAR = 0.1;
const float FAR = 400.0;
const int PAST = 128;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
smooth in vec3 _vs2fs_location0;
smooth in vec3 _vs2fs_location1;
smooth in vec2 _vs2fs_location2;
flat in vec4 _vs2fs_location3;
smooth in vec4 _vs2fs_location4;
layout(location = 0) out vec4 _fs2p_location0;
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
vec2 i_1 = floor(p_1);
vec2 f = fract(p_1);
vec2 s = ((f * f) * (vec2(3.0) - (2.0 * f)));
float _e10 = hash(i_1);
float _e15 = hash((i_1 + vec2(1.0, 0.0)));
float _e22 = hash((i_1 + vec2(0.0, 1.0)));
float _e27 = hash((i_1 + vec2(1.0, 1.0)));
return mix(mix(_e10, _e15, s.x), mix(_e22, _e27, s.x), s.y);
}
float fbm(vec2 q) {
vec2 p_2 = vec2(0.0);
float v = 0.0;
float a = 0.5;
int i = 0;
p_2 = q;
float _e9 = _group_0_binding_0_fs.shape.z;
int n_2 = ((_e9 < 0.7) ? 3 : 4);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e36 = i;
i = (_e36 + 1);
}
loop_init = false;
int _e17 = i;
if ((_e17 < n_2)) {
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
vec3 vivid(float t) {
float k_1 = clamp(t, 0.0, 1.0);
vec4 _e6 = _group_0_binding_0_fs.second;
vec4 _e10 = _group_0_binding_0_fs.accent;
vec3 c_3 = mix(_e6.xyz, _e10.xyz, k_1);
float l_2 = dot(c_3, vec3(0.3, 0.59, 0.11));
return max(mix(vec3(l_2), c_3, (1.0 + ((3.2 * k_1) * (1.0 - k_1)))), vec3(0.0));
}
vec3 shine(vec3 n, vec3 v_1, vec3 l, float rough, vec3 f0_) {
vec3 h_1 = normalize((v_1 + l));
float a_1 = (rough * rough);
float nh = max(dot(n, h_1), 0.0);
float d_1 = (((nh * nh) * ((a_1 * a_1) - 1.0)) + 1.0);
float nl = max(dot(n, l), 0.0);
float nv = max(dot(n, v_1), 0.02);
float k_2 = (((rough + 1.0) * (rough + 1.0)) / 8.0);
float g = (1.0 / (((nl * (1.0 - k_2)) + k_2) * ((nv * (1.0 - k_2)) + k_2)));
return ((((((a_1 * a_1) / ((3.14159 * d_1) * d_1)) * g) * (f0_ + ((vec3(1.0) - f0_) * pow((1.0 - max(dot(h_1, v_1), 0.0)), 5.0)))) * 0.25) * nl);
}
vec3 around() {
vec4 _e2 = _group_0_binding_0_fs.back;
vec4 _e6 = _group_0_binding_0_fs.second;
return (mix(_e2.xyz, _e6.xyz, 0.35) * 0.55);
}
vec3 sky(vec3 d) {
vec3 c_1 = vec3(0.0);
float up = d.y;
float _e14 = _group_0_binding_0_fs.time;
float _e19 = fbm((((d.xz * 1.9) + vec2((d.y * 2.0), -(d.y))) + vec2((_e14 * 0.03))));
vec4 _e22 = _group_0_binding_0_fs.back;
vec4 _e28 = _group_0_binding_0_fs.second;
c_1 = mix((_e22.xyz * 0.3), (_e28.xyz * 0.1), _e19);
vec3 _e34 = c_1;
vec4 _e37 = _group_0_binding_0_fs.second;
vec4 _e41 = _group_0_binding_0_fs.accent;
float _e58 = _group_0_binding_0_fs.level1_.x;
c_1 = (_e34 + ((mix(_e37.xyz, _e41.xyz, (0.5 + (0.5 * d.x))) * exp((-(abs(up)) * 7.0))) * (0.1 + (0.22 * _e58))));
float lamp = (lisse(0.93, 0.99, dot(d, vec3(0.44376016, 0.8320503, 0.33282015))) + lisse(0.95, 0.99, dot(d, vec3(-0.6469967, 0.5391639, -0.5391639))));
vec3 _e82 = c_1;
vec4 _e85 = _group_0_binding_0_fs.accent;
return (_e82 + ((mix(_e85.xyz, vec3(1.0), 0.6) * lamp) * 1.1));
}
vec3 matter(vec3 at, vec3 n_1, vec3 albedo, float metal, float rough_1, vec3 l_1, vec3 light) {
vec4 _e9 = _group_0_binding_0_fs.eye;
vec3 v_2 = normalize((_e9.xyz - at));
vec3 f0_1 = mix(vec3(0.04), albedo, metal);
float nl_1 = max(dot(n_1, l_1), 0.0);
vec3 r = reflect(-(v_2), n_1);
vec3 fresnel = (f0_1 + ((max(vec3((1.0 - rough_1)), f0_1) - f0_1) * pow((1.0 - max(dot(n_1, v_2), 0.0)), 5.0)));
vec3 _e41 = around();
vec3 _e50 = shine(n_1, v_2, l_1, rough_1, f0_1);
vec3 _e53 = sky(r);
vec3 _e54 = around();
return ((((albedo * (1.0 - metal)) * (((light * nl_1) * 0.32) + (_e41 * (0.65 + (0.35 * n_1.y))))) + (_e50 * light)) + ((fresnel * mix(_e53, _e54, rough_1)) * (1.0 - (0.5 * rough_1))));
}
vec3 mist(vec3 c_2, vec3 at_1, float k) {
vec4 _e5 = _group_0_binding_0_fs.eye;
vec3 way = (at_1 - _e5.xyz);
float d_2 = length(way);
vec3 flat_ = normalize(vec3(way.x, ((max(way.y, 0.0) * 0.4) + (0.02 * d_2)), way.z));
vec3 _e21 = sky(flat_);
return mix(_e21, c_2, exp(-(pow((d_2 * k), 1.5))));
}
void main() {
Point in_ = Point(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3, _vs2fs_location4);
vec3 c = vec3(0.0);
vec3 l_3 = vec3(0.44376016, 0.8320503, 0.33282015);
float level = in_.tone.x;
vec3 _e11 = vivid((1.0 - in_.tone.y));
float glow = lisse(0.22, 0.95, level);
float e = (0.5 - max(abs(in_.uv.x), abs(in_.uv.y)));
float bevel = (1.0 - lisse(0.0, 0.09, e));
vec4 _e34 = _group_0_binding_0_fs.back;
vec3 _e52 = matter(in_.at, normalize(in_.n), mix(((_e34.xyz * 0.8) + vec3(0.02)), (_e11 * 0.55), (0.25 + (0.6 * level))), 0.35, 0.32, l_3, vec3(2.6));
c = _e52;
vec3 _e54 = c;
c = (_e54 * (0.35 + (0.65 * in_.mix_.x)));
vec3 _e62 = c;
c = (_e62 + ((_e11 * glow) * (((in_.tone.w > 0.5) ? 1.5 : (0.55 * pow(in_.mix_.x, 3.0))) + (bevel * 0.5))));
vec3 _e81 = c;
vec3 _e84 = mist(_e81, in_.at, 0.016);
_fs2p_location0 = vec4(_e84, 1.0);
return;
}
