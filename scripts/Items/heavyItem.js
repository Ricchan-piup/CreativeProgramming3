class HeavyItem extends PickUp {
  constructor(position, weight, size, color) {
    super(position, size, color);
    this.weight = weight;

    this.boids = [];
    this.controlBoid;

    this.boidPositions = [];
  }

  draw() {
    if (this.controlBoid) {
      let velocity = p5.Vector.mult(
        this.controlBoid.velocity.copy(),
        1 / deltaTime,
      );

      this.position.add(velocity);
      for (let boid of this.boids) {
        boid.velocity = velocity;
        boid.position.add(velocity);
      }
    }

    super.draw();
    for (let boid of this.boids) {
      boid.draw();
    }
  }

  boidCollision(boidFlock) {
    if (this.weight < 1) return;

    for (let boid of boidFlock.elements) {
      if (!boid.canCollect) continue; // return if the boid that collided can't carry an item for some reason
      if (this.boids.includes(boid)) return; // return if the boid colliding is already carrying this item

      let distance = this.position.dist(boid.position);
      if (distance < this.size / 2) {
        if (this.boids.length === 0) this.setBoidPositions(boid);
        else {
          let i = floor(random(0, this.boidPositions.length));
          boid.position = this.boidPositions[i].copy();
          this.boidPositions.splice(i, 1);
        }

        this.boids.push(boid);
        boid.canCollect = false;
        let previouslyHeld = itemManager.boidItemPairs.get(boid);
        if (previouslyHeld) previouslyHeld.held = false;
        // setTimeout(() => (boid.canCollect = true), 1000); // no need for now, stil testing the feature
        this.weight--;
        boid.enterState(boid.CARRYING);

        if (this.weight < 1) {
          this.controlBoid = new Boid(
            this.position.x,
            this.position.y,
            boids,
            boid.area[0],
            color(120, 255, 120),
          );
          return;
        } // return if enough boids are carrying the item to prevent another boid from addin itself within the same frame

        continue;
      }
    }
  }

  setBoidPositions(boid) {
    push();
    translate(this.position.x, this.position.y, 0);

    let x = boid.position.x - this.position.x;
    let y = boid.position.y - this.position.y;

    let theta = atan2(y, x);

    for (let i = 1; i < this.weight; i++) {
      let angle = theta + (i * TWO_PI) / this.weight;

      let offset = createVector(cos(angle), sin(angle));
      offset.mult(this.size / 2);

      this.boidPositions.push(p5.Vector.add(this.position, offset));
    }
  }
}
