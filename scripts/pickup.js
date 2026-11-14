class PickUp{

    constructor(area, position, size, color) {
        this.area = area
        this.position = position;
        this.color = color;
        this.size = size;
        this.held = true;
    }

    draw() { 
        push()
        fill(this.color)
        translate(this.position.x, this.position.y)
        circle(0, 0, this.size)
        pop()
    }   

    consume() {
        items.removeElement(this)
    }    
}