class TreasureChest extends HeavyItem {
  constructor(position, weight, color) {
    super(position, weight, color);
    this.size = 100;

    this.frames = [treasureFrame1, treasureFrame2];
    this.frameIndex = 0;
    this.animationTimer = 0;

    this.weight = 20; // TODO: change this
    this.isTreasureChest = true;
  }

  update() {
    // check if any boid stopped carrying the item
    this.checkWasDropped();
    if (this.controlBoid) {
      // move the item and all the boids transporting it
      this.moveStructure();
      // check if the item was brought to the nest
      if (activeNest.testIsInside(this.controlBoid))
        gameManager.EnterGameState(gameManager.GAMESTATES.Victory);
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
    translate(this.position.x, this.position.y);

    if (this.animationTimer > 250) {
      this.frameIndex = (this.frameIndex + 1) % this.frames.length;
      this.animationTimer = 0;
    }

    this.animationTimer += deltaTime;
    imageMode(CENTER);
    image(this.frames[this.frameIndex], 10, 0);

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
}
