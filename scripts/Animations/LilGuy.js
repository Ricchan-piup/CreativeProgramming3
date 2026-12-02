class LilGuy {
  constructor(
    x,
    y,
    size,
    legSpeed,
    firstPartLength,
    secondPartLength,
    targetVerticalOffset,
    targetHorizontalOffset,
    strokeWeight,
    noArms = false,
  ) {
    // Having a real position and a visual position allows me to seperate animation and movement logic
    this.realPosition = createVector(x, y); // VERY USEFUL FOR ANIMATIONS
    this.visualPosition = createVector(x, y); // VERY USEFUL FOR ANIMATIONS

    this.velocity = createVector(5, 0);
    this.acceleration = createVector(0, 0);
    this.size = size;

    // for the boids
    if (!noArms) {
      this.masterLegs = new PairOfLegs(
        x,
        y,
        size,
        random(-PI / 4, 0),
        legSpeed,
        firstPartLength / 2,
        secondPartLength / 2,
        targetVerticalOffset,
        targetHorizontalOffset,
        false,
        true,
        strokeWeight,
      );

      this.masterLegs.slaveLegs.push(
        new PairOfLegs(
          x,
          y,
          size,
          PI / 3,
          legSpeed,
          firstPartLength,
          secondPartLength,
          targetVerticalOffset,
          targetHorizontalOffset,
          true,
          false,
          strokeWeight,
        ),
      );
    } else {
      this.masterLegs = new PairOfLegs(
        x,
        y,
        size,
        PI / 8,
        legSpeed,
        firstPartLength,
        secondPartLength,
        targetVerticalOffset,
        targetHorizontalOffset,
        false,
        true,
        strokeWeight,
      );
    }

    this.color = noArms ? "white" : "green";
    this.currentColor = color(150, 255, 150);
    this.isPlayer = noArms;
    this.frameIndex = noArms
      ? 0
      : floor(random(lilGuyImages.length - 1) / 2) * 2;
    this.currentFrameIndex = this.frameIndex;
    setTimeout(() => {
      this.currentColor = this.color;
    }, 500);
    this.strokeWeight = strokeWeight;
    this.animationTimer = 0;
    this.randomOffset = 0;

    if (this.isPlayer) {
      this.playerFrames = [playerImage1, playerImage2];
    }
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
    this.animationTimer += deltaTime;
    if (this.animationTimer >= 250) {
      this.animationTimer %= 250;
      this.currentFrameIndex =
        this.currentFrameIndex === this.frameIndex
          ? this.frameIndex + 1
          : this.frameIndex;
    }

    push();
    strokeWeight(this.strokeWeight);
    fill(this.currentColor);
    circle(this.visualPosition.x, this.visualPosition.y, this.size);
    imageMode(CENTER);

    let scaling = this.isPlayer ? 2 : 3;

    image(
      (this.isPlayer ? this.playerFrames : lilGuyImages)[
        this.currentFrameIndex
      ],
      this.visualPosition.x,
      this.visualPosition.y,
      this.size * scaling,
      this.size * scaling,
    );
    pop();
  }

  /**
   * Use this to ANIMATE, this will set the visual position to (x, y) but the real position will remain unchanged
   */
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

  static createRandomLilGuy(x, y) {
    let size = random(15, 30);
    let firstPartLength = random(10, 20);
    let secondPartLengthLength = random(10, 20);

    let targetVerticalOffset = random(
      (secondPartLengthLength + firstPartLength) * 0.1,

      (secondPartLengthLength + firstPartLength) * 0.4,
    );

    let targetHorizontalOffset;

    targetHorizontalOffset = random(
      (secondPartLengthLength + firstPartLength) * 0.6,
      (secondPartLengthLength + firstPartLength) * 1,
    );

    return new LilGuy(
      x,
      y,
      size,
      0,
      firstPartLength,
      secondPartLengthLength,
      targetVerticalOffset,
      targetHorizontalOffset,
      3,
    );
  }
}
