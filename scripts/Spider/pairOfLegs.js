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

    if (!this.master) return;

    for (let legs of this.slaveLegs) {
      legs.moveLegs(dx, dy);
    }

    // TODO: eventually check whether I really need a check to know whent to change legs
    // right now Im just waiting and it works great this way
    if (this.nextLeg === this.LEFT) {
      if (this.leftLegMoveCheck()) {
        for (let legs of this.slaveLegs) {
          if (legs.invertedLegs)
            legs.rightLeg.target = legs.rightLegFindNextPosition(dx, dy);
          else legs.leftLeg.target = legs.leftLegFindNextPosition(dx, dy);
        }
        this.previousBodyPosition = this.position.copy();
        let leftTargetCorrected = this.leftLegFindNextPosition(dx, dy);
        this.leftLeg.target = leftTargetCorrected.copy();
        this.nextLeg = -1;
        setTimeout(() => {
          this.nextLeg = this.RIGHT;
        }, this.legSpeed);
      }
    } else if (this.nextLeg === this.RIGHT) {
      if (this.rightLegMoveCheck()) {
        for (let legs of this.slaveLegs) {
          if (!legs.invertedLegs)
            legs.rightLeg.target = legs.rightLegFindNextPosition(dx, dy);
          else legs.leftLeg.target = legs.leftLegFindNextPosition(dx, dy);
        }
        this.previousBodyPosition = this.position.copy();
        let rightTargetCorrected = this.rightLegFindNextPosition(dx, dy);
        this.rightLeg.target = rightTargetCorrected.copy();
        this.nextLeg = -1;
        setTimeout(() => {
          this.nextLeg = this.LEFT;
        }, this.legSpeed);
      }
    }
    // // debugging purposes
    this.DebugLegMovement(dx, dy);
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
}
