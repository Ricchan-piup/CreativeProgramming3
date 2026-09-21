class Boid {
    constructor(x = 0, y = 0, base = 10, height = 20) {
        this.pos = createVector(x, y)

        this.velocity = p5.Vector.random2D();
        this.velocity.mult(30)

        this.acceleration = createVector(0, 0)

        // defines the size of the boid
        this.base = base
        this.height = height
        this.fieldOfViewRadius = 100

        this.colour = color(random(0, 255), random(0, 255), random(0, 255))

        this.redAddition = 1
        this.greenAddition = 1
        this.blueAddition = 1
    }

    update() {
        // update the acceleration to add random movements
        let noise = p5.Vector.random2D();
        noise.mult(100)
        this.align()
        this.acceleration.add(noise)
        // update the velocity in terms of the acceleration
        this.velocity.add(p5.Vector.mult(this.acceleration, 1/deltaTime))
        this.velocity.limit(50) // limits the speed to prevent the boid from going too fast in 1 direction
        // update the position of the boid
        this.pos.add(p5.Vector.mult(this.velocity, 1 / deltaTime))

        // this.updateColor()
        this.wrapAroundScreen()
    }

    // just a function to display the boid in the direction of its velocity
    display() {
        push()
        let theta = this.velocity.heading() + PI / 2
        translate(this.pos.x, this.pos.y)
        rotate(theta)
        
        fill(this.colour)

        triangle(0, - this.height / 2,
            - this.base / 2, this.height / 2,
            this.base / 2, this.height / 2)
        pop()
    }

    align() {
        let averageDirection = createVector(0, 0)
        let numberOfLocalBoids = 0

        for (let boid of flock) {
            if (this === boid) continue

            let distance = p5.Vector.dist(this.pos, boid.pos)
            if (distance < this.fieldOfViewRadius)
            {
                averageDirection.add(boid.velocity)
                numberOfLocalBoids++
            }
        }

        averageDirection.mult(numberOfLocalBoids != 0 ? 1/numberOfLocalBoids : 0)
        this.acceleration = averageDirection
    }

    // makes the boid appear at the other side of the canvas when it goes off limits
    wrapAroundScreen() {
        if (this.pos.x < -CANVASWIDTH / 2 - this.height / 2) {
            this.pos.x += CANVASWIDTH + this.height / 2;
        } else if (this.pos.x > CANVASWIDTH / 2 + this.height / 2) {
            this.pos.x -= CANVASWIDTH + this.height / 2
        }

        if (this.pos.y < -CANVASHEIGHT / 2 - this.height / 2) {
            this.pos.y += CANVASHEIGHT + this.height / 2;
        } else if (this.pos.y > CANVASHEIGHT / 2 + this.height / 2) {
            this.pos.y -= CANVASHEIGHT + this.height / 2
        }
    }

    // increases (if the component reached 0 recently) or decreases by 1 (if the component reached 255 recently), 
    // one of the 3 randomly chosen RGB component of the color
    // this gives a satisfying gradient effect

    updateColor() {
        let colour = int(random(0, 3))
        
        switch (colour) {
            case 0:
                this.colour.setRed(red(this.colour) + this.redAddition)
                if (red(this.colour) > 255 || red(this.colour) < 0)
                    this.redAddition *= -1
        
            case 1:
                this.colour.setGreen(green(this.colour) + this.greenAddition)
                if (green(this.colour) > 255 || green(this.colour) < 0)
                    this.greenAddition *= -1
            case 2:
                this.colour.setBlue(blue(this.colour) + this.blueAddition)
                if (blue(this.colour) > 255 || blue(this.colour) < 0)
                    this.blueAddition *= -1
            
        }
    }
}