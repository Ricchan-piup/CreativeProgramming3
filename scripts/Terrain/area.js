/**
 * An area is basically a box container for the game objects.
 * An entity can not move outside of an area, it where is they live
 * Each game object always has an area where it belongs, it shouldn't be able to go outside of that's bounds.
 */

class Area {
  constructor(
    centerX,
    centerY,
    areaWidth,
    areaHeight,
    rotation,
    homeDirection = 0,
    areaColor = color(125, 125, 125),
  ) {
    this.center = createVector(centerX, centerY); // center of the area (where the diagonals meet)
    this.width = areaWidth;
    this.height = areaHeight;
    this.rotation = rotation; // the rotation in world coordinates of the box container
    this.color = areaColor;
    this.currentColor = this.color;

    this.adjacents = [];

    this.isHome = false;

    this.homeDirection = homeDirection;
  }

  draw() {
    push();
    noStroke(); // deletes the strokes to give the impression of one connected area
    translate(this.center.x, this.center.y);
    rotate(-this.rotation);
    // fill(color(0, 0, 0, 0.5));
    fill(this.currentColor);
    rectMode(CENTER);
    rect(0, 0, this.width, this.height);
    pop();
  }

  /**
   * Converts world coordinates to coordinates local to the box container.
   * (0,0) is the center of the box,
   * x is negative to the left, positive to the right,
   * y is negative to the top, positive to the bottom.
   *
   * @param {*} worldCoordinates the original coordinates in WEBGL world space
   * @returns coordinates inside the box area
   */
  worldToLocal(worldCoordinates) {
    let localCoordinates = createVector(worldCoordinates.x, worldCoordinates.y);

    localCoordinates.x -= this.center.x;
    localCoordinates.y -= this.center.y;

    localCoordinates.rotate(this.rotation);
    return localCoordinates;
  }

  /**
   * Convert coordinates local to the box container to world coordinates
   *
   * @param {*} localCoordinates the coordinates inside the container
   * @returns coordinates in world space
   */
  localToWorld(localCoordinates) {
    let worldCoordinates = createVector(localCoordinates.x, localCoordinates.y);
    worldCoordinates.rotate(-this.rotation);
    worldCoordinates.add(this.center);

    return worldCoordinates;
  }

  /**
   * When the object reaches the bounds of the container, apply an appropriate force to keep it inside.
   *
   * @param {*} object
   */
  containKinematicObject(object) {
    let localObjectPosition = this.worldToLocal(object.position); // local coordinates of the object
    let localVelocity = createVector(object.velocity.x, object.velocity.y);
    localVelocity.rotate(this.rotation); // TO CONVERT A FORCE TO LOCAL SPACE: ONLY ROTATE IT !!!!!
    let desiredInLocal = localVelocity; // the vector in direction of the desired position for the boid

    let offset = object.height / 2; // boid starts steering offset units of distance before the wall
    // let offset = 100;
    let distanceToClosestWall = offset; // keep track of the distance to the closest wall

    // Check local coordinates against bounds of the box, and calculate the direction of the force (!!in local coordinates!!) that needs to be applied
    //  to keep the object bounded.

    if (localObjectPosition.x < -this.width / 2 + offset) {
      desiredInLocal.x = object.boundariesBonusSpeed;
      distanceToClosestWall = this.width / 2 + localObjectPosition.x;
    } else if (localObjectPosition.x > this.width / 2 - offset) {
      desiredInLocal.x = -object.boundariesBonusSpeed;
      distanceToClosestWall = this.width / 2 - localObjectPosition.x;
    }

    if (localObjectPosition.y < -this.height / 2 + offset) {
      desiredInLocal.y = object.boundariesBonusSpeed;
      let dist = this.height / 2 + localObjectPosition.y;
      if (dist < distanceToClosestWall) distanceToClosestWall = dist;
    } else if (localObjectPosition.y > this.height / 2 - offset) {
      desiredInLocal.y = -object.boundariesBonusSpeed;
      let dist = this.height / 2 - localObjectPosition.y;
      if (dist < distanceToClosestWall) distanceToClosestWall = dist;
    }

    // Note: reduce this to make the boid "bounce against the wall more", reduce it to make them steer in a smoother way (although they can pass through the wall in that case)
    // if (distanceToClosestWall < 0.1) distanceToClosestWall = 0.1; // clamp distance to closest wall to prevent the force from growing too strong

    // calculates an appropriate magnitude for the force and applies it.
    if (distanceToClosestWall < offset) {
      // the bonus speed the boid gains to stay within the wall: proportional to its own speed to keep a similar reaction with different speeds,
      // inversely proportional to the distance to the wall
      object.boundariesBonusSpeed =
        object.maxSpeed / max(distanceToClosestWall - offset, 0.1);

      // convert the force from local to world coordinates.
      let desiredInWorld = desiredInLocal.rotate(-this.rotation); // convert the desired in vector to the position in world space
      desiredInWorld.setMag(object.maxSpeed + object.boundariesBonusSpeed); // go to that desiredInWorld at a boosted speed
      let steer = p5.Vector.sub(desiredInWorld, object.velocity); // get the vector needed to go in that position
      object.acceleration.add(steer);
    } else {
      // gradually decrease the temporary boost that was accorded to the object.
      object.boundariesBonusSpeed > 1
        ? (object.boundariesBonusSpeed *= 0.8)
        : (object.boundariesBonusSpeed = 1);
    }
  }

  /**
   * When the player reaches the bounds of the container, recalculates its position to keep it inside
   *
   * @param {*} player
   */
  containPlayer(player, movement) {
    let localPlayerPosition = this.worldToLocal(player.position);
    let collision = false;

    if (
      localPlayerPosition.x < -this.width / 2 + player.width / 2 ||
      localPlayerPosition.x > this.width / 2 - player.width / 2 ||
      localPlayerPosition.y < -this.height / 2 + player.width / 2 ||
      localPlayerPosition.y > this.height / 2 - player.width / 2
    )
      collision = true;

    // TODO: fix this: the player can get stuck it is near a corner
    if (collision) {
      movement.mult(-1.2);
      player.visual.move(movement);
      player.position.add(movement);
    }
  }

  /**
   * Functions used to detect whether an object is within the bound of an area or not
   *
   * @param {*} object
   * @returns whether the object is within the bounds of the area
   */
  testIsInside(object) {
    let localPosition = this.worldToLocal(object.position);
    let absX = abs(localPosition.x);
    let absY = abs(localPosition.y);

    return absX < this.width / 2 && absY < this.height / 2;
  }

  /**
   * create a branch at the tip of the current area at angle with the current branch equal to angle (in trigonometric direction)
   *
   * @param {*} angle angle in radiant between this Area and the new branch Area (trigonometric direction)
   * @param {*} length length of the new branch (minus the part that is overlapping) TODO: compute the length that is "hidden" (proportional to cos(angle) or sin(angle) i think)
   * @returns the new Branch
   */
  createBranch(angle, length = CANVASHEIGHT, color) {
    // the following block aligns the center of the created branch on one of the corner of the current area, the chosen corner depends on the angle
    let center = createVector(this.center.x, this.center.y);
    let widthTranslationVector = createVector(
      angle > 0 ? this.width / 2 : -this.width / 2,
      0,
    );
    let heightTranslationVector = createVector(0, -length / 2);
    // align the vectors with this Area
    widthTranslationVector.rotate(-this.rotation);
    heightTranslationVector.rotate(-this.rotation);
    center.add(heightTranslationVector);
    center.add(widthTranslationVector);

    // the following block first translates the center so that the areas are connected at the tip
    // then it translates the area in its width direction so that the areas share a vertex, this ensures a clean connection
    widthTranslationVector.rotate(-angle); // add the rotation necessary to form the angle betweent the two areas
    heightTranslationVector.rotate(-angle);
    center.sub(widthTranslationVector);
    center.add(heightTranslationVector);

    // create the new area and make this area and the new branch "adjacents"
    let newArea = new Area(
      center.x,
      center.y,
      this.width,
      length,
      this.rotation + angle,
      color,
    );
    this.adjacents.push(newArea);
    newArea.adjacents.push(this);

    return newArea;
  }

  /**
   * Spawn a pickup at the world position corresponding to the local position given as a parameter, and returns it
   *
   * @param {*} localPositionX
   * @param {*} localPositionY
   * @return the pickup spawned
   */
  spawnPickUp(
    localPositionX,
    localPositionY,
    thisColor = color(255, 255, 100),
  ) {
    if (
      abs(localPositionX) > this.width / 2 ||
      abs(localPositionY) > this.height > 2
    )
      console.log("object out of bound");
    let worldPosition = this.localToWorld(
      createVector(localPositionX, localPositionY),
    );
    let weight;
    let t = random(0, 0.9);
    if (t < 0.5) weight = 1;
    else if (t < 0.8) weight = 2;
    else if (t < 0.95) weight = 5;
    else weight = 10;
    return new HeavyItem(worldPosition, weight, color(250, 250, 100));
  }

  spawnTreasureChest(localPositionX, localPositionY) {
    if (
      abs(localPositionX) > this.width / 2 ||
      abs(localPositionY) > this.height > 2
    )
      console.log("object out of bound");
    let worldPosition = this.localToWorld(
      createVector(localPositionX, localPositionY),
    );

    return new TreasureChest(worldPosition, null, color(250, 250, 100));
  }
}
