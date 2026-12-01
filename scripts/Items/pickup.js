//TODO: delete this

class PickUp {
  constructor(position, size, color) {
    this.position = position;
    this.color = color;
    this.size = size;
    this.held = false;
  }

  draw() {
    this.boidCollision(boids);
    push();
    fill(this.color);
    translate(this.position.x, this.position.y);
    circle(0, 0, this.size);
    pop();
  }

  consume() {
    itemManager.itemList.removeElement(this);
  }

  /**
   * Check whether there was a collision with a pickup. Upon collision, the pickup is picked up by the boid if it isn't already holding an item
   */
  boidCollision(boidFlock) {
    for (let boid of boidFlock.elements) {
      if (!boid.canCollect) continue;
      if (itemManager.boidItemPairs.get(boid) === this || this.held === true)
        return;

      let distance = this.position.dist(boid.position);
      if (distance < this.size) {
        boid.canCollect = false;
        this.held = true;
        let previouslyHeld = itemManager.boidItemPairs.get(boid);
        if (previouslyHeld) previouslyHeld.held = false;
        itemManager.boidItemPairs.set(boid, this);
        setTimeout(() => (boid.canCollect = true), 1000);
        return;
      }
    }
  }
}
