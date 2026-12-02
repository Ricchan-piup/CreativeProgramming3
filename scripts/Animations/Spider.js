class Spider {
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
    push();
    strokeWeight(5);
    circle(this.visualPosition.x, this.visualPosition.y, this.size);
    pop();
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

  static createRandomSpider(x, y, maxSize) {
    let size = random(10, 60);
    let firstPartLength = random(10, maxSize);
    let secondPartLengthLength = random(10, maxSize);

    let targetVerticalOffset = random(
      0,
      (secondPartLengthLength + firstPartLength) * 0.9,
    );
    let targetHorizontalOffset;

    let max = sqrt(
      sq(firstPartLength + secondPartLengthLength) - sq(targetVerticalOffset),
    );
    // this constrain is made so that only spider that have their body standing higher than their feet can be made
    if (firstPartLength > secondPartLengthLength) {
      let min = sqrt(
        sq(firstPartLength) - sq(secondPartLengthLength - targetVerticalOffset),
      );
      targetHorizontalOffset = random(min, max);
    } else {
      targetHorizontalOffset = random(0, max);
    }

    // this makes spawn a lot of funny spiders
    // targetHorizontalOffset = 1;

    return new Spider(
      x,
      y,
      size,
      0,
      firstPartLength,
      secondPartLengthLength,
      targetVerticalOffset,
      targetHorizontalOffset,
    );
  }
}
