class Limb {
  constructor(
    root,
    numJoints,
    firstPartLength,
    secondPartLength,
    angle = 0,
    strokeWeight = 5,
  ) {
    this.root = root;
    this.target = createVector(width / 3, 100);
    this.segments = [];

    // create all the limbs
    let ls = firstPartLength;
    let sum = 0;
    for (let i = 0; i < numJoints; i++) {
      this.segments.push(new Joint(width / 2, sum, ls));
      if (i < numJoints - 1) sum += ls;
      ls = secondPartLength;
    }
    this.totalLength = sum;
    this.angle = angle;

    this.strokeWeight = strokeWeight;
  }

  update() {
    this.fabrikF();
    this.fabrikB();
  }

  fabrikF() {
    let next = this.segments[this.segments.length - 1];

    // this.target = createVector(width / 3, 100);
    next.position = this.target.copy();
    let current;
    for (let i = this.segments.length - 2; i >= 0; i--) {
      current = this.segments[i];
      // let difference = p5.Vector.sub(next.position, current.position);
      // difference.setMag(current.length);
      // current.position = p5.Vector.sub(next.position, difference);

      // my modification: this gives a crane effect to the IK kinematic: very useful to make a spider
      let direction = createVector(0, 1);
      // let angle = max(0, this.angle);
      direction.rotate(this.angle);
      direction.setMag(current.length);
      current.position = p5.Vector.sub(next.position, direction);

      next = current;
    }
  }

  fabrikB() {
    let previous = this.segments[0];
    previous.position = this.root.copy();
    let current;
    for (let i = 1; i < this.segments.length; i++) {
      current = this.segments[i];
      let difference = p5.Vector.sub(current.position, previous.position);
      difference.setMag(previous.length);
      current.position = p5.Vector.add(previous.position, difference);
      previous = current;
    }
  }

  draw() {
    this.update();
    push();
    stroke(5);
    strokeWeight(this.strokeWeight || 5);
    let previous = this.segments[0].position.copy();
    let next;
    // circle(previous.x, previous.y, 20);
    for (let i = 0; i < this.segments.length - 1; i++) {
      previous = this.segments[i].position;
      next = this.segments[i + 1].position;
      line(previous.x, previous.y, next.x, next.y);
      // circle(next.x, next.y, 20);
    }
    pop();
  }
}
