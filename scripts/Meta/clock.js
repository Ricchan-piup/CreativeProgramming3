class Clock {
  constructor(x, y, radius, marginX = 20, marginY = 20) {
    this.position = createVector(x, y);

    this.radius = radius * 1.2;
    this.margin = createVector(marginX, marginY);

    this.secondsRadius = radius * 0.71;
    this.minutesRadius = radius * 0.6;
    this.hoursRadius = radius * 0.5;
    this.clockDiameter = radius * 1.7;
  }
  // Declare variables for shape radii

  setup() {
    createCanvas(710, 400);
    stroke(255);

    // Set radius for each shape based on canvas dimensions
    let radius = 200;
    this.secondsRadius = radius * 0.71;
    this.minutesRadius = radius * 0.6;
    this.hoursRadius = radius * 0.5;
    this.clockDiameter = radius * 1.7;
  }

  draw() {
    push();
    blendMode(ADD);
    angleMode(DEGREES);
    // Move origin to center of canvas
    translate(
      width / 2 - this.radius - this.margin.x,
      -(height / 2 - this.radius - this.margin.y),
    );

    // Calculate angle for each hand
    let secondAngle = map(
      millis() - gameManager.startOfDay,
      0,
      gameManager.dayDuration,
      0,
      360,
    );

    // Draw the clock background
    let strokeColor = lerp(255, 0, secondAngle / 360);

    noStroke();
    fill(strokeColor * 0.1, strokeColor * 0.1, strokeColor * 0.1);
    // ellipse(0, 0, this.clockDiameter + 25, this.clockDiameter + 25);
    fill(strokeColor * 0.1, strokeColor * 0.1, strokeColor * 0.1);
    ellipse(0, 0, this.clockDiameter, this.clockDiameter);

    stroke(sqrt(strokeColor) * 0.8);

    // Second hand
    push();
    rotate(secondAngle);
    strokeWeight(20);
    line(0, 0, 0, -this.secondsRadius);
    pop();

    // Tick markers around perimeter of clock
    push();
    strokeWeight(2);
    for (let ticks = 0; ticks < 15; ticks += 1) {
      point(0, -this.secondsRadius);
      rotate(24);
    }
    pop();
    pop();
    angleMode(RADIANS);
  }
}
