// Data structure needed to mamage a flock of elements, it updates the index of the element 
class Flock {
    constructor() {
        this.elements = [] // all the boids in the flock
    }

    // adds a boid to the flock and assigns an index to it
    addElement(element) {
        this.elements.push(element)
        element.flock = this
        element.index = this.elements.length - 1
    }

    // removes a boid from the flock and update the indices of the next boids in the flock
    removeElement(elemenet) {
        let index = elemenet.index
        this.elements.splice(elemenet.index, 1)
        for (let i = index; i<this.elements.length; i++)
            this.elements[i].index -= 1;
    }
}