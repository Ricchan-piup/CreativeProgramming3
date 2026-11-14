class Nest extends Area {
   constructor(area, centerX = 0, centerY = 0, areaWidth = 100, areaHeight = 100, rotation = 0, areaColor = color(125, 200, 125)) {

      super(centerX, centerY, areaWidth, areaHeight, rotation, areaColor)

      this.area = area
      this.boidType;
   }

   update() {
      for (let [key, value] of itemManager) {
         if (this.testIsInside(value)) {
            value.consume()
            itemManager.delete(key)
            this.createBoid()
         }
      }
   }

   createBoid() {
      let initialPosition = this.localToWorld(createVector(random(-this.width/2, this.width/2), random(-this.height/2, this.heigh/2)))

      new Boid(initialPosition.x, initialPosition.y, boids, area, color(120, 255, 120))
   }

}