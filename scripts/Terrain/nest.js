class Nest extends Area {
   constructor(area, centerX = 0, centerY = 0, areaWidth = 100, areaHeight = 100, rotation = 0, areaColor = color(125, 200, 125)) {

      super(centerX, centerY, areaWidth, areaHeight, rotation, areaColor)

      this.ACTIVE = 0;
      this.DEAD = 1;
      this.state = this.ACTIVE;
      this.size = areaWidth/2
      this.area = area;
      this.position = this.center.copy();

      this.hp = new HealthBar(this, 10);
   }

   update() {
      this.hp.update()

      if (this.state === this.DEAD) return

      for (let [key, value] of itemManager) {
         if (this.testIsInside(value)) {
            value.consume()
            itemManager.delete(key)
            this.createBoid()
         }
      }
   }

   draw() {
      super.draw()
      this.hp.draw()
   }

   createBoid() {
      let initialPosition = this.localToWorld(createVector(random(-this.width/2, this.width/2), random(-this.height/2, this.heigh/2)))

      new Boid(initialPosition.x, initialPosition.y, boids, area, color(120, 255, 120))
   }

   die() {
      for (let enemy of enemies.elements) {
         if (enemy.target === this) {
            enemy.target = null;
         }
      }
      this.currentColor = color(200, 200, 200)
      this.state = this.DEAD
   }
}