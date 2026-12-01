class Creature {
  constructor(
    x,
    y,
    size,
    legSpeed,
    firstPartLength,
    secondPartLength,
    targetVerticalOffset,
    targetHorizontalOffset,
  ) {
    // Having a real position and a visual position allows me to seperate animation and movement logic
    this.realPosition = createVector(x, y); // VERY USEFUL FOR ANIMATIONS
    this.visualPosition = createVector(x, y); // VERY USEFUL FOR ANIMATIONS

    this.velocity = createVector(5, 0);
    this.acceleration = createVector(0, 0);
    this.maxSpeed = 60;
    this.maxForce = 0.1;
    this.wanderingAngle = 0;

    this.size = size;

    this.legs = [];

    // this.legs.push(new PairOfLegs(x, y, size, 30, (2 * PI) / 6, true));
    // this.legs.push(new PairOfLegs(x, y, size, 30, PI / 6, false));

    this.masterLegs = new PairOfLegs(
      x,
      y,
      size,
      -PI / 4,
      legSpeed,
      firstPartLength,
      secondPartLength,
      targetVerticalOffset,
      targetHorizontalOffset,
      false,
      true,
    );

    this.masterLegs.slaveLegs.push(
      new PairOfLegs(
        x,
        y,
        size,
        -PI / 8,
        legSpeed,
        firstPartLength,
        secondPartLength,
        targetVerticalOffset,
        targetHorizontalOffset,
        true,
        false,
      ),
    );
    this.masterLegs.slaveLegs.push(
      new PairOfLegs(
        x,
        y,
        size,
        0,
        legSpeed,
        firstPartLength,
        secondPartLength,
        targetVerticalOffset,
        targetHorizontalOffset,
        false,
        false,
      ),
    );
    this.masterLegs.slaveLegs.push(
      new PairOfLegs(
        x,
        y,
        size,
        PI / 8,
        legSpeed,
        firstPartLength,
        secondPartLength,
        targetVerticalOffset,
        targetHorizontalOffset,
        true,
        false,
      ),
    );

    this.limbLength = firstPartLength;
  }

  update() {
    // this.acceleration.mult(0);
    // let randomMovement = this.wandering();
    // randomMovement.mult(100);
    // this.acceleration.add(randomMovement);

    // Helps debugging:

    this.velocity.mult(0);
    if (keyIsDown(UP_ARROW)) {
      this.velocity.y -= this.maxSpeed;
    }
    if (keyIsDown(DOWN_ARROW)) {
      this.velocity.y += this.maxSpeed;
    }

    if (keyIsDown(LEFT_ARROW)) {
      this.velocity.x -= this.maxSpeed;
    }
    if (keyIsDown(RIGHT_ARROW)) {
      this.velocity.x += this.maxSpeed;
    }
    this.velocity.add(this.acceleration.mult(1 / deltaTime));
    this.velocity.setMag(this.maxSpeed);
    let movement = p5.Vector.mult(this.velocity, 1 / deltaTime);

    let dx = movement.x;
    let dy = movement.y;
    this.masterLegs.moveLegs(dx, dy);
    this.realPosition.add(movement);
    this.visualPosition.add(movement);
  }

  move(movement) {
    let dx = movement.x;
    let dy = movement.y;
    this.masterLegs.moveLegs(dx, dy);
    this.realPosition.add(movement);
    this.visualPosition.add(movement);
  }

  draw() {
    this.masterLegs.draw();
    circle(this.visualPosition.x, this.visualPosition.y, this.size);
  }

  setBodyPosition(x, y) {
    let newPosition = createVector(x, y);
    this.visualPosition = newPosition;
    this.masterLegs.setRootPositionWithBodyOffset(x, y);
  }

  /**
   * Call this to execute an attack animation, that targets the position target
   *
   * @param {} targetX
   * @param {*} targetY
   * @param {*} animationDuration
   */
  attack(target, animationDuration) {
    const fps = getTargetFrameRate();

    let origin = this.realPosition; // read only DONT MODIFY

    let progress = 0;

    // bind gives the this context to the interval
    let intervalID = setInterval(forward.bind(this), 1000 / fps);

    function forward() {
      // compute difference before moving
      let newPosition = p5.Vector.lerp(
        origin,
        target,
        -0.5 * cos(progress * PI) + 0.5,
      );
      this.setBodyPosition(newPosition.x, newPosition.y);
      progress += 1 / (fps * animationDuration);
      if (1 - progress < 0.0001) {
        clearInterval(intervalID);
        progress = 0;
        intervalID = setInterval(backward.bind(this), 1000 / fps);
      }
    }

    function backward() {
      let newPosition = p5.Vector.lerp(
        target,
        origin,
        -0.5 * cos(progress * PI) + 0.5,
      );
      this.setBodyPosition(newPosition.x, newPosition.y);
      progress += 1 / (fps * animationDuration);
      if (1 - progress < 0.0001) {
        clearInterval(intervalID);
      }
    }
  }

  /**
   * Compute and return a noise vector to be added to acceleration
   *
   * @returns a vector that adds smooth noise to the boid movement
   */
  wandering() {
    let angularAcceleration = random(-0.5, 0.5);
    this.wanderingAngle += angularAcceleration;
    let direction = p5.Vector.setMag(this.velocity, 50);
    // do something
    let nextPosition = p5.Vector.add(this.realPosition, direction);
    let noise = createVector(
      10 * cos(this.wanderingAngle),
      10 * sin(this.wanderingAngle),
    );
    let recalculatedNextPosition = p5.Vector.add(nextPosition, noise);
    // use the following to debug
    let desiredVelocity = p5.Vector.sub(
      recalculatedNextPosition,
      this.realPosition,
    ).setMag(this.velocity.mag());
    let steering = p5.Vector.sub(desiredVelocity, this.velocity);
    steering.limit(this.maxForce);

    push();
    noFill();
    circle(nextPosition.x, nextPosition.y, 50);
    line(
      nextPosition.x,
      nextPosition.y,
      recalculatedNextPosition.x,
      recalculatedNextPosition.y,
    );
    line(
      this.realPosition.x,
      this.realPosition.y,
      this.realPosition.x + desiredVelocity.x,
      this.realPosition.y + desiredVelocity.y,
    );
    circle(nextPosition.x, nextPosition.y, 10);
    pop();

    return steering;
  }
}
