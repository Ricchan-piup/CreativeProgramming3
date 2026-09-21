class Boid {
    constructor(x = 0, y = 0, base = 10, height = 20) {
        this.pos = createVector(x, y)
        this.velocity = p5.Vector.random2D();
        this.velocity.mult(random(20, 80))
        this.maxVelocity = 30
        this.acceleration = createVector(0, 0)
        // defines the size of the boid
        this.base = base
        this.height = height
        // parameters for flock behaviour
        this.fieldOfViewRadius = 100 // for now the boids can see all around them for simplicity
        this.noiseFactor = 30 // how much randomness is added to the boids movement
        this.alignmentFactor = 0.75 // how much the boid align with the rest of its flock

        this.colour = color(random(0, 255), random(0, 255), random(0, 255))
        // these parameters are used in the updateColor function
        this.redAddition = 1
        this.greenAddition = 1
        this.blueAddition = 1
    }

    update() {
        this.acceleration = createVector(0, 0) // resets acceleration 
        // add or remove the following to add noise to the boid's movement, makes the boids look more like living beings
        let noise = p5.Vector.random2D();
        noise.mult(this.noiseFactor)
        this.acceleration.add(noise)
        // alignment
        this.acceleration.add(this.align(flock))

        // update the velocity in terms of the acceleration
        this.velocity.add(p5.Vector.mult(this.acceleration, 1/deltaTime))
        this.velocity.limit(this.maxVelocity) // limits the speed to prevent the boid from going too fast in 1 direction
       
        // update the position of the boid
        this.pos.add(p5.Vector.mult(this.velocity, 1 / deltaTime))
        
        // this.updateColor() // optional for funny gradient effect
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

    // align its velocity to the direction other boids are flying to 
    align(boids) {
        let steering = createVector(0, 0)
        let nearbyBoidsNumber = 0
        
        // computes the sum of the direction of nearby boids
        for (let boid of boids) {
            if (this === boid) continue // doesn't take into consideration its own velocity

            let distance = p5.Vector.dist(this.pos, boid.pos)
            if (distance < this.fieldOfViewRadius)
            {
                steering.add(boid.velocity)
                nearbyBoidsNumber++
            }
        }
        steering.div(nearbyBoidsNumber != 0 ? nearbyBoidsNumber : 1) // computes the average direction vector
        steering.add(-this.velocity) // computes the steering force
        steering.mult(this.alig) // optional factor for alignment influence

        return steering
        // this.acceleration.add(averageDirection) // I added this at first and it kinda worked, but after looking up more info, i found out the exact formula for steering force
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