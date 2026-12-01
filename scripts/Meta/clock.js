class Clock {
  constructor(x, y, radius, marginX = 20, marginY = 20) {
    this.position = createVector(x, y);

    this.radius = radius;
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

    // Draw the clock background
    noStroke();
    fill(20, 20, 20);
    ellipse(0, 0, this.clockDiameter + 25, this.clockDiameter + 25);
    fill(1, 1, 1);
    ellipse(0, 0, this.clockDiameter, this.clockDiameter);

    // Calculate angle for each hand
    let secondAngle = map(millis(), 0, 60 * 1000, 0, 360);
    let minuteAngle = map(minute(), 0, 60, 0, 360);
    let hourAngle = map(hour(), 0, 12, 0, 360);

    stroke(255);

    // Second hand
    push();
    rotate(secondAngle);
    strokeWeight(20);
    line(0, 0, 0, -this.secondsRadius);
    pop();

    // Tick markers around perimeter of clock
    push();
    strokeWeight(2);
    for (let ticks = 0; ticks < 12; ticks += 1) {
      point(0, -this.secondsRadius);
      rotate(30);
    }
    pop();
    pop();
    angleMode(RADIANS);
  }
}
