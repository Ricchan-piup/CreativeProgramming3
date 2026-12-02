class PairOfLegs {
  constructor(
    x,
    y,
    size,
    angle,
    legSpeed,
    firstPartLength,
    secondPartLength,
    targetVerticalOffset,
    targetHorizontalOffset,
    invertedLegs,
    master,
    strokeWeight = null,
  ) {
    this.position = createVector(x, y);

    let positionRight = createVector(size / 2, 0);
    positionRight.rotate(angle);
    let positionLeft = positionRight.copy();
    positionLeft.x *= -1;

    this.leftRootOffset = positionLeft;
    this.rightRootOffset = positionRight;

    this.angle = angle;
    this.limbLength = firstPartLength;
    this.firstPartLength = firstPartLength;
    this.secondPartLength = secondPartLength;
    this.legSpeed = legSpeed;

    // this is use to rotate the target based on the angle at which the leg is directed
    let targetOffsetVector = createVector(
      targetHorizontalOffset,
      targetVerticalOffset,
    );

    // Note to myself: This doesn't really make sense to store the offset before the rotation, however the animation looked better this way, so I kept it like that
    // keep a reference for the legs movement logic
    targetOffsetVector.rotate(angle);
    this.targetHorizontalOffset = targetOffsetVector.x;
    this.targetVerticalOffset = targetOffsetVector.y;

    // set up left leg
    this.leftLeg = new Limb(
      createVector(x + positionLeft.x, y + positionLeft.y),
      3,
      firstPartLength,
      secondPartLength,
      // angle,
      0,
      strokeWeight,
    );

    let leftTarget = createVector(
      x + positionLeft.x - targetOffsetVector.x,
      y + positionLeft.y + targetOffsetVector.y,
    );

    //TODO: this removes the "sassy" spiders but, I actually like them
    // if (leftTarget.x > this.leftLeg.root.x) leftTarget.x = this.leftLeg.root.x;

    this.leftLeg.target = leftTarget.copy();
    this.leftNextTarget = leftTarget.copy();

    // set up right leg
    this.rightLeg = new Limb(
      createVector(x + positionRight.x, y + positionRight.y),
      3,
      firstPartLength,
      secondPartLength,
      // -angle,
      0,
      strokeWeight,
    );

    // let rightTargetOffset = createVector(positionRightX, positionY);
    let rightTarget = createVector(
      x + positionRight.x + targetOffsetVector.x,
      y + positionRight.y + targetOffsetVector.y,
    );
    rightTarget;

    // if (rightTarget.x < this.rightLeg.root.x)
    //   rightTarget.x = this.rightLeg.root.x;

    this.rightLeg.target = rightTarget.copy();
    this.rightNextTarget = rightTarget.copy();

    // the position of the body when a leg was last moved
    this.previousBodyPosition = createVector(x, y);

    this.invertedLegs = invertedLegs;
    this.LEFT = 0;
    this.RIGHT = 1;
    this.nextLeg = invertedLegs ? this.LEFT : this.RIGHT;
    this.defaultLeg = invertedLegs ? this.LEFT : this.RIGHT;
    this.slaveLegs = [];
    this.master = master;
  }

  draw() {
    this.leftLeg.draw();
    this.rightLeg.draw();
    if (this.master) {
      for (let legs of this.slaveLegs) {
        legs.draw();
      }
    }
  }

  /**
   * Moves the legs where they should be if the body was at position(x, y)
   */
  setRootPositionWithBodyOffset(x, y) {
    let newLeftRootPosition = createVector(
      x + this.leftRootOffset.x,
      y + this.rightRootOffset.y,
    );
    let newRightRootPosition = createVector(
      x + this.rightRootOffset.x,
      y + this.rightRootOffset.y,
    );
    this.leftLeg.root = newLeftRootPosition;
    this.rightLeg.root = newRightRootPosition;

    if (!this.master) return;
    for (let legs of this.slaveLegs) {
      legs.setRootPositionWithBodyOffset(x, y);
    }
  }

  moveLegs(dx, dy) {
    let movement = createVector(dx, dy);

    this.position.add(movement);

    this.leftNextTarget.add(movement);
    this.rightNextTarget.add(movement);
    this.leftLeg.root.add(movement);
    this.rightLeg.root.add(movement);

    // this.screenWrap();

    if (!this.master) return;

    for (let legs of this.slaveLegs) {
      legs.moveLegs(dx, dy);
    }

    // TODO: eventually check whether I really need a check to know whent to change legs
    // right now Im just waiting and it works great this way
    if (this.nextLeg === this.LEFT) {
      if (this.leftLegMoveCheck()) {
        this.moveLeftLeg(dx, dy);
      }
    } else if (this.nextLeg === this.RIGHT) {
      if (this.rightLegMoveCheck()) {
        this.moveRightLeg(dx, dy);
      }
    }
    // // debugging purposes
    // this.DebugLegMovement(dx, dy);
  }

  screenWrap() {
    if (this.position.x < 0) this.position.x = width;
    else if (this.position.x > width) this.position.x = 0;
    if (this.position.y < 0) this.position.y = height;
    else if (this.position.y > height) this.position.y = 0;

    if (this.leftLeg.root.x < 0) this.leftLeg.root.x = width;
    else if (this.leftLeg.root.x > width) this.leftLeg.root.x = 0;
    if (this.leftLeg.root.y < 0) this.leftLeg.root.y = height;
    else if (this.leftLeg.root.y > height) this.leftLeg.root.y = 0;

    if (this.rightLeg.root.x < 0) this.rightLeg.root.x = width;
    else if (this.rightLeg.root.x > width) this.rightLeg.root.x = 0;
    if (this.rightLeg.root.y < 0) this.rightLeg.root.y = height;
    else if (this.rightLeg.root.y > height) this.rightLeg.root.y = 0;

    if (this.leftNextTarget.x < 0) this.leftNextTarget.x = width;
    else if (this.leftNextTarget.x > width) this.leftNextTarget.x = 0;
    if (this.leftNextTarget.y < 0) this.leftNextTarget.y = height;
    else if (this.leftNextTarget.y > height) this.leftNextTarget.y = 0;

    if (this.rightNextTarget.x < 0) this.rightNextTarget.x = width;
    else if (this.rightNextTarget.x > width) this.rightNextTarget.x = 0;
    if (this.rightNextTarget.y < 0) this.rightNextTarget.y = height;
    else if (this.rightNextTarget.y > height) this.rightNextTarget.y = 0;
  }

  DebugLegMovement(dx, dy) {
    push();
    fill("red");
    circle(this.leftNextTarget.x, this.leftNextTarget.y, 20);
    circle(this.rightNextTarget.x, this.rightNextTarget.y, 20);
    fill("green");
    let rightLegNextPositionDebug = this.rightLegFindNextPosition(dx, dy);
    let leftLegNextPositionDebug = this.leftLegFindNextPosition(dx, dy);
    circle(leftLegNextPositionDebug.x, leftLegNextPositionDebug.y, 20);
    circle(rightLegNextPositionDebug.x, rightLegNextPositionDebug.y, 20);
    pop();
  }

  // This is a very important part of this project: I needed to find a target that was reachable not matter the combination of size between the two parts of the leg
  // TODO: If there is any improvement for this  project, it is probably here and in the moveCheck functions
  // Note to myself: There was a lot of arbitrary decisions when making this function but I like how the spiders move now.
  leftLegFindNextPosition(dx, dy) {
    let movementVectorMagnitude = mag(dx, dy);
    if (movementVectorMagnitude === 0) return this.leftNextTarget.copy();

    let horizontalComponent = dx / movementVectorMagnitude;
    let verticalComponent = dy / movementVectorMagnitude;

    let leftTargetCorrected = this.leftNextTarget.copy();
    leftTargetCorrected.x +=
      horizontalComponent *
      (dx < 0
        ? this.leftLeg.totalLength - this.targetHorizontalOffset // put the step as far as possible
        : this.targetHorizontalOffset); // put the step at the shoulder level (beneath the spider)

    // max distance a leg can reach down by extending its leg
    let maxVerticalOffset = sqrt(
      abs(sq(this.leftLeg.totalLength) - sq(this.targetHorizontalOffset)),
    );

    leftTargetCorrected.y +=
      verticalComponent *
      (dy > 0
        ? maxVerticalOffset
        : // pretty arbitrary, but works well
          max(
            sqrt(
              sq(this.targetHorizontalOffset) + sq(this.targetVerticalOffset),
            ) - this.targetVerticalOffset,
            0,
          ));
    // this.firstPartLength - this.secondPartLength makes it easy for the spider to reach that position + this.vertical offset to make it at least the position of the body
    // make a drawing to see it
    return leftTargetCorrected;
  }

  rightLegFindNextPosition(dx, dy) {
    let movementVectorMagnitude = mag(dx, dy);

    if (movementVectorMagnitude === 0) return this.rightNextTarget.copy();

    let horizontalComponent = dx / movementVectorMagnitude;
    let verticalComponent = dy / movementVectorMagnitude;

    let rightTargetCorrected = this.rightNextTarget.copy();

    rightTargetCorrected.x +=
      horizontalComponent *
      (dx > 0
        ? this.rightLeg.totalLength - this.targetHorizontalOffset // put the step as far as possible
        : this.targetHorizontalOffset); // put the step at the should level (beneath the spider)

    // let maxVerticalOffset = this.secondPartLength - this.targetVerticalOffset;

    let maxVerticalOffset = sqrt(
      abs(sq(this.rightLeg.totalLength) - sq(this.targetHorizontalOffset)),
    );
    rightTargetCorrected.y +=
      verticalComponent *
      (dy > 0
        ? maxVerticalOffset
        : // pretty arbitrary, but works well
          max(
            sqrt(
              sq(this.targetHorizontalOffset) + sq(this.targetVerticalOffset),
            ) - this.targetVerticalOffset,
            0,
          )); // this.firstPartLength - this.secondPartLength makes it easy for the spider to reach that position + this.vertical offset to make it at least the position of the body
    return rightTargetCorrected;
  }

  leftLegMoveCheck() {
    let leftHand =
      this.leftLeg.segments[this.leftLeg.segments.length - 1].position;
    let leftShoulder = this.leftLeg.segments[0].position;
    return (
      this.previousBodyPosition.dist(this.position) >
        min(this.firstPartLength, 50) || leftHand.x > leftShoulder.x
    );
  }

  rightLegMoveCheck() {
    let rightHand =
      this.rightLeg.segments[this.rightLeg.segments.length - 1].position;
    let rightShoulder = this.rightLeg.segments[0].position;
    return (
      this.previousBodyPosition.dist(this.position) >
        min(this.firstPartLength, 50) || rightHand.x < rightShoulder.x
    );
  }

  moveLeftLeg(dx, dy) {
    let newTarget = this.leftLegFindNextPosition(dx, dy);
    let speed = mag(dx, dy);
    let movementAmplitude = newTarget.dist(this.leftLeg.target);

    // the duration of the animation is greater when the movement is bigger or when the spider is slower
    let animationDuration = (0.1 * movementAmplitude) / 20 / speed; // the factors were chosen after trial and error, aiming to make any kind of spider look good

    this.animateLeg(this.leftLeg, newTarget, animationDuration);

    if (!this.master) return;

    this.previousBodyPosition = this.position.copy();
    this.nextLeg = -1;

    for (let legs of this.slaveLegs) {
      if (legs.invertedLegs) legs.moveRightLeg(dx, dy);
      else legs.moveLeftLeg(dx, dy);
    }

    setTimeout(() => {
      this.nextLeg = this.RIGHT;
    }, animationDuration);
  }

  moveRightLeg(dx, dy) {
    let newTarget = this.rightLegFindNextPosition(dx, dy);

    let speed = mag(dx, dy);
    let movementAmplitude = newTarget.dist(this.rightLeg.target);

    let animationDuration = (0.1 * movementAmplitude) / 20 / speed;

    this.animateLeg(this.rightLeg, newTarget, animationDuration);

    if (!this.master) return;

    this.previousBodyPosition = this.position.copy();
    this.nextLeg = -1;

    for (let legs of this.slaveLegs) {
      if (legs.invertedLegs) legs.moveLeftLeg(dx, dy);
      else legs.moveRightLeg(dx, dy);
    }

    setTimeout(() => {
      this.nextLeg = this.LEFT;
    }, animationDuration);
  }

  animateLeg(leg, target, animationDuration) {
    const fps = getTargetFrameRate();
    let origin = leg.target.copy(); // read only DONT MODIF
    let progress = 0;

    // bind gives the this context to the interval
    let intervalID = setInterval(forward.bind(this), 1000 / fps);

    //TODO: make a function with this
    function forward() {
      // compute difference before moving
      let newPosition = p5.Vector.lerp(
        origin,
        target,
        // progress,
        sq(-0.5 * cos(progress * PI) + 0.5), // smoothing in and out with a cosine wave
      );
      leg.target = newPosition;
      progress += 1 / (fps * animationDuration);
      progress = min(1, progress);
      if (progress === 1) {
        leg.target = target;
        clearInterval(intervalID);
      }
    }
  }
}
