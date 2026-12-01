precision highp float;

varying vec2 vWorldXY;

// uniform sampler2D uTexture;
// uniform float uTileSize;
// uniform vec2 playerOffset;


float inverseLerp(float start, float end, float t) {

  return (t-start)/(end-start);
}


void main() {

  vec2 uv = (vWorldXY);
  float l = length(uv);

  float lightValue;

  if (l < 500.) {
    lightValue = 1.;
  }
  else {
    lightValue = inverseLerp(700., 500., l);
    // lightValue = 0.;
  }

  vec4 finalColor = vec4(lightValue, lightValue, lightValue, 1);

  gl_FragColor = finalColor;
}


