class HealthBar {
  constructor(
    actor,
    maxHP,
    verticalOffset = null,
    width = null,
    height = null,
    border = null,
  ) {
    this.actor = actor;
    this.maxHP = maxHP;
    this.currentHP = maxHP;

    this.position = createVector(0, 0);

    this.verticalOffset =
      verticalOffset === null ? this.actor.size + 20 : verticalOffset;
    this.width = width === null ? actor.size * 2 + 50 : width;
    this.height = height === null ? 12 : height;
    this.border = border === null ? 3 : border;

    this.greenWidth = this.width - 2 * this.border;
    this.dead = false;
  }

  takeDamage(damage) {
    this.currentHP -= damage;
    this.actor.damaged = true;

    if (this.currentHP <= 0 && !this.dead) {
      this.actor.die();
      this.dead = true;
    } else {
      // signal that the tree should tint in white
      if (this.actor === activeNest) {
        this.actor.tintSignal = true;
        setTimeout(() => (this.actor.tintSignal = false), 100);
      }

      this.actor.currentColor = color(255, 255, 255);
      setTimeout(() => {
        this.actor.currentColor = this.actor.color;
      }, 50);
    }
  }

  update() {
    this.position = p5.Vector.add(
      this.actor.position,
      createVector(0, -this.verticalOffset),
    );
    this.greenWidth = lerp(
      0,
      this.width - 2 * this.border,
      this.currentHP / this.maxHP,
    );
  }

  draw(verticalOffset = 0) {
    push();
    noStroke();
    fill(color(60, 60, 60, 255));
    rect(
      this.position.x - this.width / 2,
      this.position.y + verticalOffset,
      this.width,
      this.height,
      5,
    );
    fill(color(20, 200, 20, 200));
    rect(
      this.position.x - (this.width / 2 - this.border),
      this.position.y + this.border + verticalOffset,
      this.greenWidth,
      this.height - 2 * this.border,
      5,
    );
    pop();

    // noStroke()
    // fill(color(60, 60, 60, 150))
    // rect(-this.width/2, verticalOffset, this.width, this.height, 5)
    // fill(color(20, 200, 20, 150))
    // rect(-(this.width/2 - this.border), this.border + verticalOffset, this.greenWidth, this.height-2*this.border, 5)
    // stroke(color(0, 0, 0))
  }
}
