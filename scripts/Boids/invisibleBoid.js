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

  // don't draw this specific kind of boid
  draw() {
    return;
  }
}
