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
    if (this.state === this.ATTACKING) return;

    if (this.state === this.CARRYING) {
      this.currentColor = color(200, 50, 50);
      return;
    }

    // this.updateSliderValues();
    this.acceleration.mult(0);
    this.attackCooldown -= deltaTime; // update cooldown for boid attack

    this.flockingBehaviour(boidFlock.elements);
    this.noise();
    // avoid the player
    let avoidPlayer = this.avoidPlayer();
    avoidPlayer.mult(this.avoidPlayerFactor);
    this.acceleration.add(avoidPlayer);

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
    this.moveBoid();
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
