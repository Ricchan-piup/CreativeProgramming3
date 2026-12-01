precision highp float;

varying vec2 vWorldXY;

uniform sampler2D uTexture;
uniform float uTileSize;
uniform vec2 playerOffset;

void main() {
  vec2 uv = fract((vWorldXY + playerOffset)  / uTileSize);
  gl_FragColor = texture2D(uTexture, uv);
}