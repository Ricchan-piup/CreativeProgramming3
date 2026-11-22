// Data structure needed to mamage a flock of elements, it updates the index of the element 
class Flock {
    constructor() {
        this.elements = [] // all the boids in the flock

        this.distances = []
    }

    // adds a boid to the flock and assigns an index to it
    addElement(element) {
        this.elements.push(element)
        element.flock = this
        element.index = this.elements.length - 1

        this.distances[element.index] = []

        for (let j = 0; j < this.elements.length; j++)
            this.distances[element.index].push(0);
                
    }

    // removes a boid from the flock and update the indices of the next boids in the flock
    removeElement(element) {
        let index = element.index
        this.elements.splice(element.index, 1)
        for (let i = index; i<this.elements.length; i++)
            this.elements[i].index -= 1;
    }

    /**
     * Calculates only the distances only once for each pair (instead of twice per pair), and stores them in flock.distances.
     */
    updateDistances() {
        for (let i = 0; i < this.elements.length; i++)
            for (let j = 0; j < i; j++)
                this.distances[j][i] = this.elements[j].getSquaredDistance(this.elements[j].position, this.elements[i].position)
    }
}