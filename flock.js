class Flock {
    constructor() {
        this.boids = []
    }

    addBoid(boid) {
        this.boids.push(boid)
        boid.flock = this
        boid.index = this.boids.length - 1
    }

    removeBoid(boid) {
        this.boids.splice(boid.index, 1)
        for (let i = boid.index; i++; i<this.boids.length) {
            this.boids[i].index-- 
        }
    }
}