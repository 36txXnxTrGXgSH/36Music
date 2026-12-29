#version 300 es
precision highp float;
precision highp int;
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
const float NEAR = 0.1;
const float FAR = 400.0;
const int PAST = 128;
const int W = 192;
const int D = 256;
const float CELL = 0.55;
const int BLOCK = 5;
layout(std140) uniform Uniforms_block_0Fragment { Uniforms _group_0_binding_0_fs; };
uniform highp sampler2D _group_1_binding_3_fs;
uniform highp sampler2D _group_1_binding_4_fs;
uniform highp sampler2D _group_1_binding_5_fs;
uniform highp sampler2D _group_1_binding_6_fs;
uniform highp sampler2D _group_1_binding_7_fs;
uniform highp sampler2D _group_1_binding_8_fs;
smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;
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
float ratio() {
float _e3 = _group_0_binding_0_fs.size.x;
float _e7 = _group_0_binding_0_fs.size.y;
return (_e3 / _e7);
}
float vignette(vec2 uv_1, float k) {
return (1.0 - (k * pow((distance(uv_1, vec2(0.5)) * 1.35), 2.0)));
}
vec3 soft(highp sampler2D t, vec2 uv_2) {
vec2 e = (vec2(0.75) / vec2(uvec2(textureSize(t, 0).xy)));
vec4 _e10 = textureLod(t, vec2((uv_2 + e)), 0.0);
vec4 _e15 = textureLod(t, vec2((uv_2 - e)), 0.0);
vec4 _e25 = textureLod(t, vec2((uv_2 + vec2(e.x, -(e.y)))), 0.0);
vec4 _e35 = textureLod(t, vec2((uv_2 + vec2(-(e.x), e.y))), 0.0);
return ((((_e10.xyz + _e15.xyz) + _e25.xyz) + _e35.xyz) * 0.25);
}
vec3 aces(vec3 x) {
return clamp(((x * ((2.51 * x) + vec3(0.03))) / ((x * ((2.43 * x) + vec3(0.59))) + vec3(0.14))), vec3(0.0), vec3(1.0));
}
void main() {
Out in_ = Out(gl_FragCoord, _vs2fs_location0);
vec3 c = vec3(0.0);
vec2 way = vec2(0.0);
vec3 sum = vec3(0.0);
int i = 0;
vec2 size = vec2(uvec2(textureSize(_group_1_binding_3_fs, 0).xy));
float _e7 = _group_0_binding_0_fs.side.w;
bool effects = (_e7 > 0.5);
if (effects) {
vec4 _e18 = texelFetch(_group_1_binding_4_fs, ivec2((in_.uv * size)), 0);
float d = _e18.x;
float z = (40.0 / (FAR - (d * 399.9)));
vec2 q_1 = vec2(((in_.uv.x * 2.0) - 1.0), (1.0 - (in_.uv.y * 2.0)));
vec4 _e41 = _group_0_binding_0_fs.eye;
vec4 _e45 = _group_0_binding_0_fs.ahead;
vec4 _e49 = _group_0_binding_0_fs.side;
vec4 _e56 = _group_0_binding_0_fs.up;
vec3 at = (_e41.xyz + (((_e45.xyz + (_e49.xyz * q_1.x)) + (_e56.xyz * q_1.y)) * z));
mat4x4 _e65 = _group_0_binding_0_fs.before;
vec4 was = (_e65 * vec4(at, 1.0));
if ((was.w > 0.05)) {
way = (in_.uv - vec2((((was.x / was.w) * 0.5) + 0.5), (0.5 - ((was.y / was.w) * 0.5))));
}
vec2 _e92 = way;
float _e96 = _group_0_binding_0_fs.go.y;
way = (_e92 * (0.011 / max(_e96, 0.002)));
vec2 _e102 = way;
float l = length(_e102);
vec2 _e104 = way;
way = (_e104 * (min(l, 0.022) / max(l, 1e-5)));
float _e118 = _group_0_binding_0_fs.eye.w;
float far = (clamp((abs(((1.0 / max(z, 0.2)) - (1.0 / max(_e118, 0.3)))) * 1.1), 0.0, 1.0) * 0.0045);
float _e139 = _group_0_binding_0_fs.go.w;
vec2 fringe = ((in_.uv - vec2(0.5)) * (0.0012 + (0.011 * _e139)));
float _e148 = hash((in_.uv * size));
float turn = (_e148 * TAU);
bool loop_init = true;
while(true) {
if (!loop_init) {
int _e221 = i;
i = (_e221 + 1);
}
loop_init = false;
int _e156 = i;
if ((_e156 < 12)) {
} else {
break;
}
{
int _e158 = i;
float t_1 = ((float(_e158) + 0.5) / float(12));
int _e164 = i;
float a = ((float(_e164) * 2.39996) + turn);
float _e170 = ratio();
vec2 _e177 = way;
vec2 o = (((vec2((cos(a) / _e170), sin(a)) * sqrt(t_1)) * far) + (_e177 * (t_1 - 0.5)));
float k_1 = ((t_1 * 2.0) - 1.0);
vec3 w = max(vec3((1.0 - abs((k_1 - 0.7))), (1.0 - abs(k_1)), (1.0 - abs((k_1 + 0.7)))), vec3(0.0));
vec4 _e210 = textureLod(_group_1_binding_3_fs, vec2(((in_.uv - (fringe * k_1)) + o)), 0.0);
vec3 s = min(_e210.xyz, vec3(24.0));
vec3 _e215 = c;
c = (_e215 + (s * w));
vec3 _e218 = sum;
sum = (_e218 + w);
}
}
vec3 _e223 = c;
vec3 _e224 = sum;
c = (_e223 / _e224);
vec3 _e226 = c;
vec3 _e229 = soft(_group_1_binding_5_fs, in_.uv);
vec3 _e234 = soft(_group_1_binding_6_fs, in_.uv);
vec3 _e240 = soft(_group_1_binding_7_fs, in_.uv);
vec3 _e246 = soft(_group_1_binding_8_fs, in_.uv);
float _e252 = _group_0_binding_0_fs.beat;
c = mix(_e226, ((((_e229 * 0.32) + (_e234 * 0.27)) + (_e240 * 0.23)) + (_e246 * 0.18)), (0.13 + (0.05 * _e252)));
} else {
vec4 _e262 = textureLod(_group_1_binding_3_fs, vec2(in_.uv), 0.0);
c = _e262.xyz;
}
vec3 _e264 = c;
float _e268 = _group_0_binding_0_fs.look.y;
vec3 _e277 = aces(((_e264 * mix(0.8, 1.15, (_e268 * 0.5))) * 1.05));
c = _e277;
vec3 _e278 = c;
float _e282 = _group_0_binding_0_fs.beat;
float _e287 = vignette(in_.uv, (0.42 - (0.12 * _e282)));
vec4 _e290 = dither((_e278 * _e287), in_.uv);
_fs2p_location0 = _e290;
return;
}
