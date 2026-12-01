precision highp float;

attribute vec3 aPosition;

uniform mat4 uModelMatrix;
uniform mat4 uViewMatrix;
uniform mat4 uProjectionMatrix;

varying vec2 vWorldXY;

void main() {
  vec4 world =  uModelMatrix * vec4(aPosition, 1.0);
  vWorldXY = world.xy;
  gl_Position = uProjectionMatrix * uViewMatrix * world;
}