// Data structure needed to mamage the flock(s) of boids
class Flock {
    constructor() {
        this.boids = [] // all the boids in the flock
    }

    // adds a boid to the flock and assigns an index to it
    addBoid(boid) {
        this.boids.push(boid)
        boid.flock = this
        boid.index = this.boids.length - 1
    }

    // removes a boid from the flock and update the indices of the next boids in the flock
    removeBoid(boid) {
        let index = boid.index
        this.boids.splice(boid.index, 1)
        for (let i = index; i<this.boids.length; i++)
            this.boids[i].index -= 1;
    }
}