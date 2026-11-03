class PickUp{

    constructor(area, position, size, color) {
        this.position = position;
        this.color = color;
        this.size = size;
        
        this.area = area;
        this.boid = null;
    }

    display() { 
        push()
        fill(this.color)
        circle(this.position.x, this.position.y, this.size)
        pop()
        if (this.boid) {
            this.position = this.boid.position;
        }
        else {
            this.boidCollision()
        }

    }   

    boidCollision() {
        for (let boid of boids.elements) {
            let distance = dist(boid.position.x, boid.position.y, this.position.x, this.position.y)
            if (distance < this.size/2) {
                this.boid = boid;
                boid.item = this;
                this.area.removePickUp(this);
            }
        }
    }
}