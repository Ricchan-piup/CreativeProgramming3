class Enemy {
  constructor(
    visual,
    flock,
    initialPos,
    maxSpeed,
    maxHealth,
    size,
    color,
    isDummy = false,
  ) {
    this.TARGET_BOID = 0;
    this.TARGET_NEST = 1;
    this.ATTACKING = 2;
    this.WANDERING = 3;
    this.DEAD = 4;
    this.damaged = false;

    this.state = this.TARGET_NEST; // the initial state of the enemy should be CHASING

    // AN ENEMY MUST BE IN A FLOCK
    // flock.addElement sets the flock and index
    this.flock = null;
    this.index = null;
    flock.addElement(this);
    this.target = activeNest; // the target is the closest boid to the enemy

    this.position = createVector(initialPos.x, initialPos.y);
    this.velocity = createVector(0, 0);
    this.maxSpeed = maxSpeed;

    this.size = size;
    this.color = color;
    this.currentColor = color;

    this.attackRange = this.size / 2;
    this.attackCooldown = 500;
    this.isDummy = isDummy;

    this.hp = new HealthBar(this, maxHealth);
    this.visual = visual;
  }

  draw() {
    push();
    fill(this.currentColor);
    // Use this to debug
    // circle(this.position.x, this.position.y, this.size);
    this.visual.draw();
    this.hp.update();
    this.hp.draw();
    pop();
  }

  // The enemy uses a simple state machine to switch between the chasing and attacking behaviour
  // After entering the attacking state the enemy can't move for a while to simulate an attack animation
  update(boidFlock) {
    if (this.isDummy) return;

    switch (this.state) {
      case this.TARGET_BOID: {
        this.target = this.findClosestBoid(boids);
        if (this.target === null) this.enterState(this.WANDERING);
        this.seekTarget();
        this.tryAttackingTarget();
        this.position.add(p5.Vector.mult(this.velocity, 1 / deltaTime));
        break;
      }

      case this.TARGET_NEST: {
        if (this.target === null || this.target.state === this.target.DEAD)
          this.enterState(this.TARGET_BOID);
        this.seekTarget();
        this.tryAttackingTarget();

        this.moveEnemy();
        break;
      }

      case this.ATTACKING: {
        // do nothing
        break;
      }

      case this.WANDERING: {
        // do nothing for now
        break;
      }
    }
  }

  moveEnemy() {
    let movement = p5.Vector.mult(this.velocity, 1 / deltaTime);
    this.position.add(movement);
    this.visual.move(movement);
  }
  // Modifies the Velocity of the enemy to go in direction of its target at maxSpeed
  seekTarget() {
    if (this.target === null) return;
    this.velocity = p5.Vector.sub(this.target.position, this.position);
    this.velocity.setMag(this.maxSpeed);
  }

  tryAttackingTarget() {
    if (this.target === null) return;

    let dist = p5.Vector.dist(this.target.position, this.position);

    if (dist < this.target.size + this.attackRange) {
      this.enterState(this.ATTACKING);
    }
  }

  // Sets the target to the closest boid in the flock of boids provided
  findClosestBoid(boidFlock) {
    if (boidFlock.elements.length === 0) return null;
    let closestBoid = boidFlock.elements[0];

    // get closestBoid
    let distance = p5.Vector.dist(this.position, closestBoid.position);
    for (let boid of boidFlock.elements) {
      let candidateDistance = p5.Vector.dist(this.position, boid.position);
      if (candidateDistance < distance) {
        closestBoid = boid;
        distance = candidateDistance;
      }
    }
    return closestBoid;
  }

  // Sets every variable to the right value, this should always be called upon entering a new state
  enterState(state) {
    if (this.state === this.DEAD) return; // prevent the enemy from quickly changing state after becoming dead, and thus escaping death

    this.state = state;

    switch (state) {
      case this.ATTACKING: {
        // setTimeout usually execute the passed function in the global scope, so the this keyword becomes window
        // using .bind(this) makes it execute the function in the scope specified as the parameter (this in this case)
        // another method is to use an arrow function. () => {}
        // setTimeout(this.enterState.bind(this), this.attackTime, this.CHASING)
        if (this.target === this.activeNest)
          this.visual.attack(this.target.center, 0.25);
        else this.visual.attack(this.target.position, 0.25);

        setTimeout(() => {
          this.target.hp.takeDamage(1);
        }, 250);

        setTimeout(
          () => {
            this.enterState(
              this.target === activeNest ? this.TARGET_NEST : this.TARGET_BOID,
            );
          },
          this.target === activeNest
            ? this.attackCooldown * 2
            : this.attackCooldown,
        );
        break;
      }

      case this.TARGET_BOID: {
        // do nothing for now
        break;
      }

      case this.TARGET_NEST: {
        // do nothing for now
        break;
      }

      case this.WANDERING: {
        this.velocity = createVector(0, 0);
        break;
      }

      case this.DEAD: {
        this.currentColor = color(0, 0, 0);
        break;
      }
    }
  }

  die() {
    this.enterState(this.DEAD);
    this.flock.removeElement(this);
  }
}
