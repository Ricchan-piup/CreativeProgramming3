class HeavyItem {
  constructor(position, weight, color) {
    this.position = position;
    this.color = color;
    this.held = false;

    this.weight = weight;

    if (this.weight === 1) {
      this.size = 20;
    } else if (this.weight === 2) {
      this.size = 30;
    } else if (this.weight === 5) {
      this.size = 50;
    } else if (this.weight === 10) {
      this.size = 100;
    }

    this.carryingBoids = 0;
    this.spawnedBoids = 0;

    this.boids = [];
    this.controlBoid = null;

    this.boidPositions = [];

    this.doNotDraw = false;

    this.count = 0;
  }

  update() {
    // check if any boid stopped carrying the item
    this.checkWasDropped();
    if (this.controlBoid) {
      // move the item and all the boids transporting it
      this.moveStructure();
      // check if the item was brought to the nest
      if (activeNest.testIsInside(this.controlBoid)) this.deleteAndSpawnBoids();
    } else {
      // make the boids face the center of the item
      for (let boid of this.boids)
        boid.velocity = p5.Vector.sub(this.position, boid.position); // make the boids face the center of the item
    }
  }

  draw() {
    // if there is a controlBoid, then move this boid and the whole structure
    if (this.doNotDraw) return;
    this.update();

    // draw the item
    this.boidCollision(boids);
    push();
    fill(this.color);
    translate(this.position.x, this.position.y);
    circle(0, 0, this.size);
    if (this.carryingBoids > 0 && this.carryingBoids < this.weight) {
      debug = this.carryingBoids + "/" + this.weight;
      let str = this.carryingBoids + "/" + this.weight;
      push();
      fill("white");
      textSize(40);
      textFont(customFont);
      textAlign(CENTER, CENTER);
      text(str, 0, -this.size / 2 - 30);
      pop();
    }
    pop();
    // draw all the boids around it
    for (let boid of this.boids) {
      boid.draw();
    }
  }

  /**
   * Move the structure using the control boid
   * This makes it look like the boids are transporting the structure
   */
  moveStructure() {
    let velocity = this.controlBoid.velocity.copy();
    this.position.add(p5.Vector.mult(velocity, 1 / deltaTime));
    for (let boid of this.boids) {
      boid.area = this.controlBoid.area.slice(); //TODO: Optimize this (it prevents the boid from flying back to the are where it picked up the item when it drops it)
      boid.velocity = velocity.copy(); // copy the velocity for the rotation of the boids to all be the same
      boid.moveBoid();
    }
  }

  /**
   * Check if any boid that was carrying the structure dropped it, and handles the event
   * If the structure was dropped, it stops moving, and some other boids need come get it to carry it again
   */
  checkWasDropped() {
    for (let boid of this.boids) {
      // a boid drops the item if its state becomes different than boid.CARRYING
      if (boid.state === boid.CARRYING) continue;
      let index = this.boids.indexOf(boid);
      this.boids.splice(index, 1);
      this.carryingBoids--;
      this.boidPositions.push(boid.position.copy());

      if (this.controlBoid) this.stopMoving();
    }
  }

  /**
   * Check for collisions with the boids, if some boid collided with the item, it starts carrying it
   * Once enough boids are carrying the item, the structure starts moving as if the boids were carrying it.
   *
   * @param {*} boidFlock
   */
  boidCollision(boidFlock) {
    if (this.carryingBoids >= this.weight) return;

    for (let boid of boidFlock.elements) {
      if (!boid.canCollect) continue; // skip this boid if it can't collect collect any item for some reason
      if (this.boids.includes(boid)) continue; // skip this boid if it is already carrying this item

      let distance = this.position.dist(boid.position);
      // check for collision
      if (distance < this.size / 2 + boid.size / 2) {
        if (this.carryingBoids < 1)
          this.setBoidPositions(boid); // initialize the positions which other boids will occupy around the item
        else this.placeBoidAroundItem(boid); // choose a position around the item for this boid

        let previouslyHeld = itemManager.boidItemPairs.get(boid);
        // force the boid to drop the previous item it was holding if it was holding one
        if (previouslyHeld) {
          previouslyHeld.held = false;
          itemManager.boidItemPairs.delete(boid);
        }

        this.carryingBoids++;
        boid.enterState(boid.CARRYING);

        if (this.carryingBoids === this.weight) {
          this.startMoving(boid);
          return;
        } // return if enough boids are carrying the item to prevent another boid from addin itself within the same frame
      }
    }
  }

  /**
   * Used to place a boid around the item to start carrying it
   *
   * @param {*} boid
   */
  placeBoidAroundItem(boid) {
    let i = floor(random(0, this.boidPositions.length));
    let newPosition = this.boidPositions[i].copy();
    boid.position = newPosition;
    boid.visual.setBodyPosition(newPosition.x, newPosition.y);
    this.boidPositions.splice(i, 1);
    this.boids.push(boid);
  }

  /**
   * Used to define where the boids will position around the item to be carried
   *
   * @param {*} boid
   */
  setBoidPositions(boid) {
    this.boidPositions = []; // reset it in case it was held before
    let x = boid.position.x - this.position.x;
    let y = boid.position.y - this.position.y;

    // need to push() and pop() to calculate the angle between the horizontal axis cutting the center of the circle and the boid position vector
    push();
    translate(this.position.x, this.position.y, 0);
    let theta = atan2(y, x);
    pop();

    for (let i = 1; i < this.weight; i++) {
      let angle = theta + (i * TWO_PI) / this.weight;

      let offset = createVector(cos(angle), sin(angle));
      offset.mult(this.size / 2);

      this.boidPositions.push(p5.Vector.add(this.position, offset));
    }
    this.boids.push(boid);
  }

  /**
   * Called when enough boids gathered to start carrying the item around
   *
   * @param {*} boid
   */
  startMoving(boid) {
    this.controlBoid = new InvisibleBoid(
      this.position.x,
      this.position.y,
      boids,
      boid.area[0],
      color(120, 255, 120),
      this.size + boid.base,
      this.size + boid.height,
    );
  }

  /**
   * Called when there aren't enough boids to carry the item anymore
   *
   * @param {*} boid
   */
  stopMoving() {
    this.controlBoid.die();
    this.controlBoid = null;
  }

  /**
   * Call this method when the item was brought to the nest
   */
  deleteAndSpawnBoids() {
    this.delete();
    // create 1 boid every half second for a total of n = weight boids
    let id = setInterval(createBoids, 100);
    let nest = activeNest;
    let spawnedBoids = 0;
    let n = this.weight;
    function createBoids() {
      if (spawnedBoids < n) {
        nest.createBoid();
        spawnedBoids++;
      } else {
        clearInterval(id);
      }
    }
  }

  /**
   * Call this method if the items just need to be deleted
   */
  delete() {
    for (let boid of this.boids) {
      boid.enterState(boid.WANDERING);
    }
    if (this.controlBoid) this.controlBoid.die(); // important, else this boid will stay in the flock
    itemManager.heavyItemList.removeElement(this);
  }
}
