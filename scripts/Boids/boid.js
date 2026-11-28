class Boid {
  constructor(
    initialPositionX = 0,
    initialPositionY = 0,
    flock,
    initialArea = home,
    colour = null,
    base = 10,
    height = 20,
  ) {
    // state machine
    this.WANDERING = 0;
    this.CARRYING = 1;
    this.FIGHTING = 2;
    this.ATTACKING = 3;
    this.state = this.WANDERING;

    // area where the boid lives
    this.area = [];
    this.area.push(initialArea);

    // flock this boid belongs to
    this.flock = undefined;
    this.index = undefined;
    flock.addElement(this);

    // parameters for flock behaviour
    this.alignmentFactor = 0; // how much the boid align with the rest of its flock
    this.cohesionFactor = 0; // how much the boid cohede with the rest of its flock
    this.separationFactor = 0; // how much the boids avoids packing with the rest of its flock
    this.noiseFactor = 0;
    this.avoidPlayerFactor = 0;
    this.maxForce = 0;

    // position, velocity and acceleration
    this.position = createVector(initialPositionX, initialPositionY);
    this.velocity = createVector(0, 0);
    this.acceleration = createVector(0, 0);

    // stats
    this.maxSpeed = 10;
    this.playerBonusSpeed = 0; // this is used to increase the velocity of the boid when the player gets to close / alternatively distance between boids and player can also be used but this gives a smoother acceleration
    this.maxPlayerBonusSpeed = 55;
    this.boundariesBonusSpeed = 1; // this is used to bring back boids inside the boundaries when they go off bound
    this.wanderingAngle = 0; // used in wandering()
    this.fieldOfViewRadius = 150; // for now the boids can see all around them for simplicity
    this.disengageRange = 200; // the target is the closest enemy to the boid
    this.attackRange = 75;
    this.attackSpeed = 1000;
    this.attackCooldown = 0;

    // references to other objects
    this.target = undefined;
    this.projectiles = new Flock();
    this.canCollect = true;

    // appearannce
    this.base = base;
    this.height = height;
    this.size = height;

    this.color =
      colour || color(random(0, 255), random(0, 255), random(0, 255));
    this.currentColor = color(255, 255, 255);
    setTimeout(() => {
      this.currentColor = this.color;
    }, 300); // color of the boid, a random color is given if the color is not specified during intialization
    this.hp = new HealthBar(this, 1, null, 30, null);
  }

  updateSliderValues() {
    // update values of factors based on sliders
    this.alignmentFactor = alignSlider.value();
    this.cohesionFactor = cohesionSlider.value();
    this.separationFactor = separationSlider.value();
    this.avoidPlayerFactor = avoidPlayerSlider.value();
    this.noiseFactor = noiseSlider.value();
    this.maxSpeed = speedSlider.value();
    this.maxForce = forceSlider.value();
    this.fieldOfViewRadius = fieldOfView.value();
  }

  update(boidFlock, enemyFlock) {
    if (this.state === this.ATTACKING) return;

    if (this.state === this.CARRYING) {
      this.currentColor = color(200, 50, 50);
      return;
    }

    this.updateSliderValues();
    this.acceleration.mult(0);
    this.attackCooldown -= deltaTime; // update cooldown for boid attack

    this.flockingBehaviour(boidFlock.elements);
    this.noise();

    // avoid the player
    let avoidPlayer = this.avoidPlayer();
    avoidPlayer.mult(this.avoidPlayerFactor);
    this.acceleration.add(avoidPlayer);

    // stay withing 1000 units of the player;
    this.decideGoHome();
    // followPlayer.mult(this.avoidPlayerFactor);
    // this.acceleration.add(followPlayer);

    if (this.state === this.FIGHTING) {
      this.fightUpdate();
    } else {
      this.tryEnteringFight(enemyFlock);
    }

    // contain the boid inside the current are it is located, only if there is only one area
    this.areaUpdate();
    // update the velocity in terms of the acceleration
    this.velocity.add(p5.Vector.mult(this.acceleration, 1 / deltaTime));
    // sets the velocity of the boid to maxSpeed
    let magnitude = this.velocity.mag();
    let justifiedMagnitude = constrain(
      magnitude,
      this.maxSpeed,
      this.maxSpeed + this.playerBonusSpeed + this.boundariesBonusSpeed,
    );
    this.velocity.setMag(justifiedMagnitude);
    if (this.attacking) this.velocity.setMag(0);
    // update the position of the boid
    this.position.add(p5.Vector.mult(this.velocity, 1 / deltaTime));
    for (let projectile of this.projectiles.elements) {
      projectile.update();
    }
  }

  /**
   * display the boid
   */
  draw() {
    push();
    translate(this.position.x, this.position.y);
    let theta = this.velocity.heading() + PI / 2;
    rotate(theta);
    fill(this.currentColor);
    triangle(
      0,
      -this.height / 2,
      -this.base / 2,
      this.height / 2,
      this.base / 2,
      this.height / 2,
    );
    pop();
    for (let projectile of this.projectiles.elements) {
      projectile.draw();
    }
  }

  /**
   * Return the squared distance between 2 boids: more efficient than dist
   */
  getSquaredDistance(p1, p2) {
    return sq(p1.x - p2.x) + sq(p1.y - p2.y);
  }

  /**
   * Alignment, cohesion and separation in one function to make the boid follow its flocking behaviour
   * this.acceleration is updated inside the function
   *
   * @param {*} boidFlock the flock that this boid belongs to
   */
  flockingBehaviour(boidFlock) {
    let alignment = createVector(0, 0);
    let cohesion = createVector(0, 0);
    let separation = createVector(0, 0);

    let nearbyBoidsNumber = 0;
    let separationDistance = sq(2 * this.base);

    for (let boid of boidFlock) {
      if (this === boid) continue;

      // let squaredDistance = this.getSquaredDistance(this.position, boid.position)
      let squaredDistance =
        this.index < boid.index
          ? boids.distances[this.index][boid.index]
          : boids.distances[boid.index][this.index]; // it is more efficient to get the distances from the flock manager
      let squaredFieldOfViewRadius = sq(this.fieldOfViewRadius);
      // let dist = p5.Vector.dist(this.position, boid.position)

      // Alignment and cohesion
      if (squaredDistance < squaredFieldOfViewRadius) {
        nearbyBoidsNumber++;
        alignment.add(boid.velocity);
        cohesion.add(boid.position);
      }

      // Separation
      if (squaredDistance < separationDistance) {
        let repulsion = p5.Vector.sub(this.position, boid.position);
        repulsion.mult(this.base / squaredDistance);
        separation.add(repulsion);
      }
    }
    if (nearbyBoidsNumber === 0) return;

    // get the average position of the nearby boids
    cohesion.div(nearbyBoidsNumber);
    // get the target position of cohesion
    cohesion.sub(this.position);

    // define the speed at which the boid should go in that direction
    alignment.setMag(this.maxSpeed);
    cohesion.setMag(this.maxSpeed);
    separation.setMag(this.maxSpeed);

    // get the steering needed to go in that direction
    alignment.sub(this.velocity);
    cohesion.sub(this.velocity);
    separation.sub(this.velocity);

    // limit the force
    alignment.limit(this.maxForce);
    cohesion.limit(this.maxForce);
    separation.limit(this.maxForce);

    // multiply by each corresponding weight
    alignment.mult(this.alignmentFactor);
    cohesion.mult(this.cohesionFactor);
    separation.mult(this.separationFactor);

    // update the acceleration
    this.acceleration.add(alignment);
    this.acceleration.add(cohesion);
    this.acceleration.add(separation);
  }

  /**
   * Update the acceleration of the boids to add some noise to the boid's movements
   */
  noise() {
    let noise = this.wandering();
    noise.mult(this.noiseFactor);
    this.acceleration.add(noise);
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
    let nextPosition = p5.Vector.add(this.position, direction);
    let noise = createVector(
      10 * cos(this.wanderingAngle),
      10 * sin(this.wanderingAngle),
    );
    let recalculatedNextPosition = p5.Vector.add(nextPosition, noise);

    let desiredVelocity = p5.Vector.sub(
      recalculatedNextPosition,
      this.position,
    ).setMag(this.velocity.mag());
    let steering = p5.Vector.sub(desiredVelocity, this.velocity);
    steering.limit(this.maxForce);
    // use the following to debug
    // push()
    // noFill()
    // circle(nextPosition.x, nextPosition.y, 50)
    // line(nextPosition.x, nextPosition.y, recalculatedNextPosition.x, recalculatedNextPosition.y)
    // line(this.position.x, this.position.y, this.position.x+desiredVelocity.x, this.position.y+desiredVelocity.y)
    // // circle(nextPosition.x , nextPosition.y, 10)
    // pop()
    return steering;
  }

  goHome() {
    let followCurrent;

    for (let area of this.area) {
      if (area.adjacents.includes(home)) {
        followCurrent = p5.Vector.sub(home.center, this.position);
        break;
      }
    }

    if (!followCurrent) {
      let area = this.area[0];
      let localPosition = area.worldToLocal(this.position);
      debug = localPosition;
      followCurrent = createVector(
        0,
        localPosition.y > 0 ? 1 * area.homeDirection : -1 * area.homeDirection,
      );
      followCurrent.rotate(-this.area[0].rotation);
    }

    followCurrent.limit(this.maxForce);
    followCurrent.mult(
      this.alignmentFactor +
        this.avoidPlayerFactor +
        this.cohesionFactor +
        this.separationFactor,
    );
    // followCurrent.setMag(this.maxSpeed);
    // this.velocity = followCurrent.copy();
    this.acceleration.add(followCurrent);
    return;
  }

  /**
   * Keeps the boid bounded within the area it currently belongs to.
   * When multiple areas overlap, they get desactivated so that the boid can go from one to another.
   */
  areaUpdate() {
    if (this.area.length > 1) {
      for (let i = 0; i < this.area.length; i++) {
        if (!this.area[i].testIsInside(this)) this.area.splice(i--, 1);
        if (this.area.length < 2) break;
      }
    } else {
      for (let adj of this.area[0].adjacents) {
        if (adj.testIsInside(this)) this.area.push(adj);
      }
      this.area[0].containKinematicObject(this);
    }
  }

  /**
   * @returns the vector that needs to be added to velocity to avoid the player at maxSpeed
   */
  avoidPlayer() {
    let distance = p5.Vector.dist(this.position, player.position);
    let fleePlayer = createVector(0, 0);
    // boosts the boid's maxSpeed to flee from the player
    if (distance < this.fieldOfViewRadius) {
      if (distance !== 0) {
        this.playerBonusSpeed += 1;
      } else {
        this.playerBonusSpeed = this.maxPlayerBonusSpeed;
      }

      // TODO: decide what this should be
      let limit =
        0.0 * this.maxPlayerBonusSpeed +
        this.maxPlayerBonusSpeed *
          1 *
          min(1, this.inverseLerp(this.fieldOfViewRadius, 0.1, distance));
      // this.playerBonusSpeed += 2; // divide fieldOfViewRadius by two in that case

      this.playerBonusSpeed = min(this.playerBonusSpeed, limit);
      // more control
    } else {
      this.playerBonusSpeed > 0
        ? (this.playerBonusSpeed *= 0.9)
        : (this.playerBonusSpeed = 0);
      return fleePlayer;
    }
    fleePlayer = p5.Vector.sub(this.position, player.position);
    fleePlayer.setMag(this.maxSpeed + this.playerBonusSpeed);
    fleePlayer.sub(this.velocity);
    fleePlayer.limit(this.maxForce);
    return fleePlayer;
  }

  decideGoHome() {
    let distance = p5.Vector.dist(this.position, player.position);
    // let followPlayer = createVector(0, 0);
    // boosts the boid's maxSpeed to flee from the player
    if (distance > 500) this.goHome();
    // {
    //   if (distance !== 0) {
    //     this.playerBonusSpeed += 1;
    //   } else {
    //     this.playerBonusSpeed = this.maxPlayerBonusSpeed;
    //   }

    //   // TODO: decide what this should be
    //   let limit =
    //     0.0 * this.maxPlayerBonusSpeed +
    //     this.maxPlayerBonusSpeed *
    //       1 *
    //       min(1, this.inverseLerp(1000, 1100, distance));
    //   // this.playerBonusSpeed += 2; // divide fieldOfViewRadius by two in that case

    //   this.playerBonusSpeed = min(this.playerBonusSpeed, limit);
    //   // more control
    // } else {
    //   this.playerBonusSpeed > 0
    //     ? (this.playerBonusSpeed *= 0.9)
    //     : (this.playerBonusSpeed = 0);
    //   return followPlayer;
    // }
    // followPlayer = p5.Vector.sub(this.position, player.position);
    // followPlayer.setMag(this.maxSpeed + this.playerBonusSpeed);
    // followPlayer.sub(this.velocity);
    // followPlayer.limit(this.maxForce);
    // return followPlayer;
  }

  inverseLerp(a, b, v) {
    return (v - a) / (b - a);
  }

  /**
   * Engage a fight with the closest enemy if it is within attackRange
   * It effectively switches the state of the boids to FIHTING if an enemy becomes close enough to attack
   *
   * @param {*} enemyFlock the enemy flock against which this function is attempted
   */
  tryEnteringFight(enemyFlock) {
    if (enemyFlock.elements.length === 0) return;
    let closestEnemy = enemyFlock.elements[0];
    // get closestBoid
    let distance = p5.Vector.dist(this.position, closestEnemy.position);
    for (let enemy of enemyFlock.elements) {
      if (enemy.state === enemy.DEAD) return;
      let candidateDistance = p5.Vector.dist(this.position, enemy.position);
      if (candidateDistance < distance) {
        closestEnemy = enemy;
        distance = candidateDistance;
      }
    }
    if (distance < this.attackRange + closestEnemy.size / 2) {
      this.target = closestEnemy;
      this.enterState(this.FIGHTING);
    }
  }

  /**
   * Fight routine function:
   * - ends the fight if the target is dead, or further than disengageRange
   * - attacks the enemy if it is within attackRange and attack cooldown is over
   */
  fightUpdate() {
    // check if the target is dead
    if (this.target.state === this.target.DEAD) this.enterState(this.WANDERING);

    let boidToEnemyVector = p5.Vector.sub(this.target.position, this.position);
    let dist = boidToEnemyVector.mag();
    if (dist > 2 * this.disengageRange + this.target.size / 2)
      this.enterState(this.WANDERING);
    this.tryAttackingTarget();
    this.positionAgainstTarget(dist);
  }

  /**
   * Helper function used in @fightUpdate to attack a nearby enemy if it is close enough
   */
  tryAttackingTarget(distance) {
    this.attackCooldown -= deltaTime;
    // if (!this.target) return;
    distance = p5.Vector.dist(this.position, this.target.position);
    if (
      distance < this.attackRange + this.target.size / 2 &&
      this.attackCooldown < 0 &&
      this.position.dist(player.position) > 50
    ) {
      this.enterState(this.ATTACKING);
    }
  }

  /**
   * Helper function to keep the boid positionned as far from the enemy as possible while staying in range of attack
   */
  positionAgainstTarget() {
    let steering = p5.Vector.sub(this.target.position, this.position);
    let distance = steering.mag();
    steering.setMag(this.maxSpeed);
    if (distance < this.attackRange) {
      steering.mult(-1);
    }
    steering.sub(this.velocity);
    steering.limit(this.maxForce);
    steering.mult(
      (this.alignmentFactor +
        this.cohesionFactor +
        this.separationFactor +
        this.noiseFactor) *
        1.5,
    );
    this.acceleration.add(steering);
  }

  /** TODO: use for some special boid
   * Make the boid rotate around the enemy it is targeting
   */
  rotateAround() {
    let dir = p5.Vector.sub(this.target.position, this.position);
    let distance = dir.mag();
    let gravitation = createVector(0, 0);
    dir.setMag(this.maxSpeed);
    gravitation = p5.Vector.rotate(dir, HALF_PI); // IDEA: make the rotation direction random, i don't know how it would
    // the following is more satisfying
    // the following is cleaner but less satisfying
    // let centripetal;
    // let centrifugeal;
    // centripetal = p5.Vector.mult(dir, distance/this.attackingRange)
    // centrifugeal = p5.Vector.mult(dir, -2*this.attackingRange/distance)
    // this.acceleration.add((dir.add(centripetal)));
    // this.acceleration.add((dir.add(centrifugeal)));
    if (distance < this.attackRange) {
      dir.mult(-this.attackRange / distance); // dividing and multiplying by this.attackingRange makes the movement smoother because the acceleration goes from > 1 to < 1 when distance reaches attackingRange
    } else {
      dir.mult(distance / this.attackRange);
    }
    this.acceleration.add(dir.add(gravitation));
  }

  /**
   * This is used when the boid goes into a new state, to make sure everything is handled properly
   */
  enterState(state) {
    if (this.state === this.CARRYING) {
      setTimeout(() => {
        this.canCollect = true;
      }, 1000);
      boids.addElement(this);
    } // put the boid back into the flock (it's not in the flock while carrying)

    this.state = state;

    switch (state) {
      case this.WANDERING: {
        break;
      }

      case this.CARRYING: {
        boids.removeElement(this);
        this.canCollect = false; // remove the boid from the flock because it needs to behave differently than other boids when carryin
        break;
      }

      case this.FIGHTING: {
        break;
      }

      case this.ATTACKING: {
        // TODO: play animation and refactor the lag when attacking
        this.attackCooldown = this.attackSpeed + 100;

        setTimeout(() => {
          new Projectile(this, this.target);
          this.enterState(this.FIGHTING);
        }, 100);

        break;
      }
    }
  }

  /**
   * Remove the boid from its flock, effectively making it disappear from the game and force th garbage collector to collect it
   */
  die() {
    this.flock.removeElement(this);
  }

  /**
   * Compute and return the alignment vector with the flock (how much the boid match each other's velocity)
   *
   * @param {*} boidFlock the flock on which the alignment factor is to be computed
   * @returns the vector that needs to be added to the velocity to make the boid match the average velocity
   */
  alignment(boidFlock) {
    let steering = createVector(0, 0);
    let nearbyBoidsNumber = 0;

    // computes the sum of the direction of nearby boidFlock
    for (let boid of boidFlock) {
      if (this === boid) continue; // doesn't take into consideration its own velocity

      let distance = p5.Vector.dist(this.position, boid.position);
      if (distance < this.fieldOfViewRadius) {
        nearbyBoidsNumber++;
        steering.add(boid.velocity);
      }
    }
    if (nearbyBoidsNumber == 0) return steering; // nothing to do if there is no boidFlock around
    steering.div(nearbyBoidsNumber); // computes the average direction vector
    steering.setMag(this.maxSpeed); // tell the void to go in the same direction "at maximum speed" to avoid slowing down too much (see comment below)
    // IMPORTANT -> taking away velocity here allows to compute the steering force, but it results in diminishing the overall velocity (velocity = average - velocity)
    // but average tends to smaller than the actual vector because the boidFlock's velocities dont usually align
    steering.sub(this.velocity); // computes the steering force
    steering.limit(this.maxForce); // optional factor for alignment influence

    return steering;
    // this.acceleration.add(averageDirection) // I added this at first and it kinda worked, but after looking up more info, i found out the exact formula for steering force
  }

  /**
   * Compute and return the cohesion vector with the flock (how much the boids pack together)
   *
   * @param {*} boidFlock the flock on which the cohesion factor is to be computed
   * @returns the vector that needs to be added to the velocity to make the boid pack with the rest of the flock
   */
  cohesion(boidFlock) {
    let steering = createVector(0, 0);
    let nearbyBoidsNumber = 0;

    // computes the sum of the direction of nearby boidFlock
    for (let boid of boidFlock) {
      if (this === boid) continue; // doesn't take into consideration its own velocity

      let distance = p5.Vector.dist(this.position, boid.position);
      if (distance < this.fieldOfViewRadius) {
        nearbyBoidsNumber++;
        steering.add(boid.position);
      }
    }
    if (nearbyBoidsNumber == 0) return steering; // nothing to do if there is no boidFlock around
    steering.div(nearbyBoidsNumber); // divide by number of boidFlock or 1 if numberOfBoids = 0
    steering.sub(this.position); // gets a unit vector pointing toward the center of all the boidFlock
    steering.setMag(this.maxSpeed); // to go in that direction at max speed
    steering.sub(this.velocity); // gets the steering needed to go in that direction
    // I originally use steering.mult(this.cohesionFactor) but doing so made the boidFlock group very fast, so i changed for limit so that boidFlock kinda turned around each other
    steering.limit(this.maxForce); // optional factor for cohesion influence

    return steering;
  }

  /**
   * Compute and return the separation vector with the flock (how much the boids avoid each other)
   *
   * @param {*} boidFlock the flock on which the separation factor is to be computed
   * @returns the vector that needs to be added to the velocity to make the boid separate from the other boids of the flock
   */
  separation(boidFlock) {
    let desiredSeparation = this.base * 2;
    let steering = createVector(0, 0);
    let nearbyBoidsNumber = 0;
    for (let boid of boidFlock) {
      if (this === boid) continue;

      let distance = p5.Vector.dist(this.position, boid.position);
      if (distance < desiredSeparation) {
        nearbyBoidsNumber++;
        let boidRepulsion = p5.Vector.sub(this.position, boid.position); // gets the direction of the vector
        boidRepulsion.setMag(this.base / distance);
        steering.add(boidRepulsion);
      }
    }
    if (nearbyBoidsNumber == 0) return steering; // nothing to do if there is no boidFlock around
    // steering.div(nearbyBoidsNumber) // deleting this makes the separation faster
    steering.sub(this.velocity); // gets the steering needed to go in that direction
    steering.setMag(this.maxSpeed); // go in that direction at maxSpeed
    steering.limit(this.maxForce);
    return steering;
  }
}
