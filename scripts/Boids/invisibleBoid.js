class InvisibleBoid extends Boid {
  constructor(
    initialPositionX = 0,
    initialPositionY = 0,
    flock,
    initialArea = home,
    colour = null,
    base,
    height,
  ) {
    super(
      initialPositionX,
      initialPositionY,
      flock,
      initialArea,
      colour,
      base,
      height,
    );
    this.canCollect = false;
  }

  update(boidFlock, enemyFlock) {
    // this.updateSliderValues();
    this.acceleration.mult(0);
    this.attackCooldown -= deltaTime; // update cooldown for boid attack

    this.flockingBehaviour(boidFlock.elements);
    this.noise();

    // avoid the player
    let avoidPlayer = this.avoidPlayer();
    avoidPlayer.mult(this.avoidPlayerFactor);
    this.acceleration.add(avoidPlayer);

    // stay withing 1000 units of the player;
    this.goHome();
    // followPlayer.mult(this.avoidPlayerFactor);
    // this.acceleration.add(followPlayer);

    // contain the boid inside the current are it is located, only if there is only one area
    this.areaUpdate();
    // update the velocity in terms of the acceleration
    this.velocity.add(p5.Vector.mult(this.acceleration, 1 / deltaTime));
    // sets the velocity of the boid to maxSpeed
    let magnitude = this.velocity.mag();

    // this kind of boid should not be influenced by player or walls
    this.playerBonusSpeed = 0;
    this.boundariesBonusSpeed = 0;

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

  // don't draw this specific kind of boid
  draw() {
    return;
  }

  moveBoid() {
    // update the position of the boid
    let movement = p5.Vector.mult(this.velocity, 1 / deltaTime);
    this.position.add(movement);
    for (let projectile of this.projectiles.elements) {
      projectile.update();
    }
  }
}
