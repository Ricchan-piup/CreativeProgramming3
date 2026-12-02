class Player {
  constructor(initialArea) {
    this.position = createVector(0, 0);
    this.velocity = createVector(0, 0);
    this.maxSpeed = 60;
    this.repulsion = 1000;
    this.height = 30;
    this.width = 30;
    this.alignmentForce = 0;
    this.cohesionForce = 0;
    this.separationForce = 50;
    this.area = [];
    this.area.push(initialArea);
    this.visual = new LilGuy(0, 0, this.width, 0, 20, 30, 25, 25, 5, true);
    this.visual.currentColor = (225, 225, 225);
  }
  update() {
    this.keyBoardInput();
    let movement = p5.Vector.mult(this.velocity, 1 / deltaTime);
    this.visual.move(movement);
    this.position.add(movement);
    this.areaUpdate(movement);
  }

  draw() {
    this.visual.draw();
    circle(this.position.x, this.position.y, 30);
    // noFill();
  }

  keyBoardInput() {
    // #region KeyboardInput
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

    this.velocity.setMag(this.maxSpeed);

    // space bar code
    if (keyIsDown("Space")) {
      let orderRadius = this.width * 5;

      for (let heavyItem of itemManager.heavyItemList.elements)
        for (let boid of heavyItem.boids) {
          if (this.position.dist(boid.position) < orderRadius / 2) {
            boid.enterState(boid.WANDERING);
          }
        }
      push();
      fill(color(50, 50, 200));
      circle(this.position.x, this.position.y, orderRadius);
      pop();
    }
    // #endregion KeyboardInput
  }

  /**
   * Keeps the player bounded within the area it currently belongs to.
   * When multiple areas overlap, they get desactivated so that the player can go from one to another.
   */
  areaUpdate(movement) {
    if (this.area.length > 1) {
      for (let i = 0; i < this.area.length; i++) {
        if (!this.area[i].testIsInside(this)) {
          this.area.splice(i--, 1);
          if (this.area.length < 2) break;
        }
      }
    } else {
      for (let adj of this.area[0].adjacents) {
        if (adj.testIsInside(this)) this.area.push(adj);
      }
      this.area[0].containPlayer(this, movement);
    }
  }
}
