precision highp float;

uniform vec2 playerOffset;
uniform float progress;
varying vec2 vWorldXY;

float inverseLerp(float start, float end, float t) {

  return (t-start)/(end-start);
}


void main() {

  vec2 uv = (vWorldXY + playerOffset);
  float l = length(uv);

  float lightValue;

  float darkDistance = mix( 1500., 500., progress);

  float globalLight = mix(1., 0.6, progress);


  if (l < darkDistance - 100.) {
    lightValue = globalLight;
  }
  else { 
    lightValue = globalLight* inverseLerp(darkDistance, darkDistance-100., l);
    // lightValue = 0.;
    // lightValue = 0.0;
  }

  vec4 finalColor = vec4(lightValue, lightValue, lightValue, 1);

  gl_FragColor = finalColor;
}


