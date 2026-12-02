class Nest extends Area {
  constructor(
    area,
    hp,
    centerX = 0,
    centerY = 0,
    areaWidth = 100,
    areaHeight = 100,
    rotation = 0,
    areaColor = color(125, 200, 125),
  ) {
    super(centerX, centerY, areaWidth, areaHeight, rotation, 0, areaColor);

    this.ACTIVE = 0;
    this.DEAD = 1;
    this.state = this.ACTIVE;
    this.size = areaWidth / 2;
    this.area = area;
    this.position = this.center.copy();

    this.hp = new HealthBar(this, hp);

    this.frames = [treeFrame1, treeFrame2];
    this.frameIndex = 0;
    this.animationTimer = 250;

    this.tintSignal = false;
  }

  update() {
    this.hp.update();
    if (this.state === this.DEAD) return;
    itemManager.checkIsInsideNest(this);
  }

  draw() {
    // super.draw();
    push();
    this.hp.draw(-200);
    if (this.animationTimer < 0) {
      this.animationTimer = 250;
      this.frameIndex = (1 + this.frameIndex) % this.frames.length;
    }
    this.animationTimer -= deltaTime;
    imageMode(CENTER);
    debug = this.tintSignal;
    if (this.tintSignal) tint(200, 50, 50, 200);
    image(this.frames[this.frameIndex], 0, -256 / 2, 256 * 1.5, 256 * 1.5);
    pop();
  }

  createBoid() {
    let initialPosition = this.localToWorld(
      createVector(
        random(-this.width / 2, this.width / 2),
        random(-this.height / 2, this.heigh / 2),
      ),
    );

    let randomLilGuy = LilGuy.createRandomLilGuy(
      initialPosition.x,
      initialPosition.y,
    );

    new Boid(
      initialPosition.x,
      initialPosition.y,
      boids,
      home,
      color(120, 255, 120),
      randomLilGuy.size,
      randomLilGuy.size,
      randomLilGuy,
    );
  }

  die() {
    for (let enemy of enemies.elements) {
      if (enemy.target === this) {
        enemy.target = null;
      }
    }
    this.currentColor = color(200, 200, 200);
    this.state = this.DEAD;
    gameManager.EnterGameState(gameManager.GAMESTATES.GameOver);
  }
}
