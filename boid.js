class Boid {
    constructor(colour = null, x = 0, y = 0, vX = 10, vY = 0, base = 10, height = 20) {
        this.position = createVector(random(-CANVASWIDTH / 2 + CANVASOFFSET, CANVASWIDTH / 2 - CANVASOFFSET), random(-CANVASHEIGHT / 2 + CANVASOFFSET, CANVASHEIGHT / 2 - CANVASOFFSET))
        // this.position = createVector(x, y)
        this.velocity = p5.Vector.random2D()
        // this.velocity = createVector(vX, vY)
        this.velocity.setMag(random(10, 30))
        this.acceleration = createVector(0, 0)
        this.maxSpeed = 10;
        this.maxForce = 0;
        this.playerBonusSpeed = 0;
        this.enclosureBonusSpeed = 0;
        this.wanderingAngle = 0

        // defines the size of the boid
        this.base = base
        this.height = height
        // parameters for flock behaviour
        this.fieldOfViewRadius = 100 // for now the boids can see all around them for simplicity
        this.noiseForce = 0 // how much randomness is added to the boids movement

        // The following should be between 0 (no influence) and maxVelocity, 
        // values bigger than maxSpeed don't really have an influence because it will increase
        // the force limit over the maximum speed boids can have, which does not have an effect
        this.alignmentFactor = 0 // how much the boid align with the rest of its flock 
        this.cohesionFactor = 0 // how much the boid cohede with the rest of its flock
        this.separationFactor = 0 // how much the boids avoids packing with the rest of its flock
        this.fleePlayerFactor = 100

        this.colour = colour || color(random(0, 255), random(0, 255), random(0, 255))
        // these parameters are used in the updateColor function
        this.redAddition = 5
        this.greenAddition = 3
        this.blueAddition = 1
    }

    update() {
        this.alignmentFactor = alignSlider.value()
        this.cohesionFactor = cohesionSlider.value()
        this.separationFactor = separationSlider.value()
        this.noiseForce = noiseSlider.value()
        this.maxSpeed = speedSlider.value()
        this.maxForce = forceSlider.value()

        this.acceleration.mult(0) // resets acceleration 
        // the three components of flock movement
        let align = this.alignment(flock)
        let cohesion = this.cohesion(flock)
        let separate = this.separation(flock)
        let noise = this.wandering()
        align.mult(this.alignmentFactor)
        cohesion.mult(this.cohesionFactor)
        separate.mult(this.separationFactor)
        noise.mult(this.noiseForce)
        this.acceleration.add(align)
        this.acceleration.add(cohesion)
        this.acceleration.add(separate)
        this.acceleration.add(noise)
        // this.acceleration.add(this.noise().mult(this.noiseForce))

        let avoidPlayer = this.avoidPlayer()
        avoidPlayer.mult(this.fleePlayerFactor)
        this.acceleration.add(avoidPlayer)

        this.wandering()
        this.boundaries(CANVASOFFSET + 20)

        // add or remove the following to add noise to the boid's movement, makes the boids look more like living beings
        // this.acceleration.add(this.noise())
        // update the velocity in terms of the acceleration
        this.velocity.add(p5.Vector.mult(this.acceleration, 1 / deltaTime))

        let magnitude = this.velocity.mag();
        let justifiedMagnitude = constrain(magnitude, this.maxSpeed, this.maxSpeed + this.playerBonusSpeed + this.enclosureBonusSpeed)
        this.velocity.setMag(justifiedMagnitude) // clamps velocity between those two values
        // update the position of the boid
        this.position.add(p5.Vector.mult(this.velocity, 1 / deltaTime))
        // this.updateColor() // optional for funny gradient effect
        // this.wrapAroundScreen()
    }

    // display the boid in the direction of its velocity with its corresponding colour
    display() {
        push()
        fill(this.colour)
        let theta = this.velocity.heading() + PI / 2
        translate(this.position.x, this.position.y)
        rotate(theta)
        triangle(0, - this.height / 2,
            - this.base / 2, this.height / 2,
            this.base / 2, this.height / 2)
        pop()
    }

    // align its velocity to the direction other boids are flying to 
    alignment(boids) {
        let steering = createVector(0, 0)
        let nearbyBoidsNumber = 0

        // computes the sum of the direction of nearby boids
        for (let boid of boids) {
            if (this === boid) continue // doesn't take into consideration its own velocity

            let distance = p5.Vector.dist(this.position, boid.position)
            if (distance < this.fieldOfViewRadius) {
                nearbyBoidsNumber++
                steering.add(boid.velocity)
            }
        }
        if (nearbyBoidsNumber == 0) return steering // nothing to do if there is no boids around
        steering.div(nearbyBoidsNumber) // computes the average direction vector
        steering.setMag(this.maxSpeed) // tell the void to go in the same direction "at maximum speed" to avoid slowing down too much (see comment below)
        // IMPORTANT -> taking away velocity here allows to compute the steering force, but it results in diminishing the overall velocity (velocity = average - velocity)
        // but average tends to smaller than the actual vector because the boids's velocities dont usually align
        steering.sub(this.velocity) // computes the steering force
        steering.limit(this.maxForce) // optional factor for alignment influence

        return steering
        // this.acceleration.add(averageDirection) // I added this at first and it kinda worked, but after looking up more info, i found out the exact formula for steering force
    }

    cohesion(boids) {
        let steering = createVector(0, 0)
        let nearbyBoidsNumber = 0

        // computes the sum of the direction of nearby boids
        for (let boid of boids) {
            if (this === boid)
                continue // doesn't take into consideration its own velocity

            let distance = p5.Vector.dist(this.position, boid.position)
            if (distance < this.fieldOfViewRadius) {
                nearbyBoidsNumber++
                steering.add(boid.position)
            }
        }
        if (nearbyBoidsNumber == 0) return steering // nothing to do if there is no boids around
        steering.div(nearbyBoidsNumber) // divide by number of boids or 1 if numberOfBoids = 0
        steering.sub(this.position) // gets a unit vector pointing toward the center of all the boids
        steering.setMag(this.maxSpeed) // to go in that direction at max speed
        steering.sub(this.velocity)// gets the steering needed to go in that direction
        // I originally use steering.mult(this.cohesionFactor) but doing so made the boids group very fast, so i changed for limit so that boids kinda turned around each other
        steering.limit(this.maxForce) // optional factor for cohesion influence

        return steering
    }

    separation(boids) {
        let desiredSeparation = this.base*2
        let steering = createVector(0, 0)
        let nearbyBoidsNumber = 0
        for (let boid of boids) {
            if (this === boid) continue

            let distance = p5.Vector.dist(this.position, boid.position)
            if (distance < desiredSeparation) {
                nearbyBoidsNumber++
                let boidRepulsion = p5.Vector.sub(this.position, boid.position) // gets the direction of the vector
                boidRepulsion.setMag(1/distance)
                steering.add(boidRepulsion)
            }
        }
        if (nearbyBoidsNumber == 0) return steering // nothing to do if there is no boids around
        // steering.div(nearbyBoidsNumber) // deleting them makes the separation more spontaneous
        steering.setMag(this.maxSpeed) // go in that direction at maxSpeed
        steering.sub(this.velocity) // gets the steering needed to go in that direction
        steering.limit(this.maxForce)
        return steering
    }

    wandering() {
        let angularAcceleration = random(-0.5, 0.5);
        this.wanderingAngle += angularAcceleration
        let direction = p5.Vector.setMag(this.velocity, 50)
        let nextPosition = p5.Vector.add(this.position, direction);
        let noise = createVector(10*cos(this.wanderingAngle), 10*sin(this.wanderingAngle))
        let recalculatedNextPosition = p5.Vector.add(nextPosition, noise)

        let desiredVelocity = p5.Vector.sub(recalculatedNextPosition, this.position).setMag(this.velocity.mag())
        let steering = p5.Vector.sub(desiredVelocity, this.velocity)
        steering.limit(this.maxForce)

        return steering
        // push()
        // noFill()
        
        // circle(nextPosition.x, nextPosition.y, 50)
        // line(nextPosition.x, nextPosition.y, recalculatedNextPosition.x, recalculatedNextPosition.y)
        // line(this.position.x, this.position.y, this.position.x+desiredVelocity.x, this.position.y+desiredVelocity.y)
        // // circle(nextPosition.x , nextPosition.y, 10)
        // pop()
        
    }

    // noise() {
    //     let noise = p5.Vector.random2D();
    //     noise.limit(this.maxForce)
    //     return noise
    // }

    avoidPlayer() {
        let distance = p5.Vector.dist(this.position, player.position)
        let fleePlayer = createVector(0, 0)
        // boosts the boid's maxSpeed to flee from the player
        if (distance < this.fieldOfViewRadius/2) {
            // this.playerBonusSpeed += 2/(distance * 0.1) // more control
            this.playerBonusSpeed += 2 // divide fieldOfViewRadius by two in that case
        }
        else {
            this.playerBonusSpeed > 0 ? this.playerBonusSpeed -= 2 : this.playerBonusSpeed = 0
            return fleePlayer
        }
        fleePlayer = p5.Vector.sub(this.position, player.position)
        // fleePlayer.div(sq(distance))
        fleePlayer.setMag(this.maxSpeed + this.playerBonusSpeed)
        fleePlayer.sub(this.velocity)
        fleePlayer.limit(this.maxForce * 5) // this is a pretty random value but it works well for now
        return fleePlayer
        // this.acceleration.mult(this.playerBonusSpeed)
    }

    boundaries(offset) {
        let desired = createVector(0, 0)
        if (this.position.x < -CANVASWIDTH / 2 + offset) {
            desired = createVector(this.maxSpeed + this.enclosureBonusSpeed, this.velocity.y)
        } else if (this.position.x > CANVASWIDTH / 2 - offset) {
            desired = createVector(-(this.maxSpeed + this.enclosureBonusSpeed), this.velocity.y)
        }

        if (this.position.y < -CANVASHEIGHT / 2 + offset) {
            desired = createVector(this.velocity.x, this.maxSpeed + this.enclosureBonusSpeed)
        } else if (this.position.y > CANVASHEIGHT / 2 - offset) {
            desired = createVector(this.velocity.x, -(this.maxSpeed + this.enclosureBonusSpeed))
        }

        if (desired.mag() != 0) {
            this.enclosureBonusSpeed += 2
            desired.normalize()
            desired.mult(this.maxSpeed + this.enclosureBonusSpeed)
            let steer = p5.Vector.sub(desired, this.velocity)
            this.acceleration.add(steer)
        } else {
            this.enclosureBonusSpeed > 1 ? this.enclosureBonusSpeed *= 0.8 : this.enclosureBonusSpeed = 1
            this.enclosureBonusForce > 1 ? this.enclosureBonusForce *= 0.8 : this.enclosureBonusForce = 1
        }
    }

    // makes the boid appear at the other side of the canvas when it goes off limits
    wrapAroundScreen() {
        if (this.position.x < -CANVASWIDTH / 2 - this.height / 2) {
            this.position.x += CANVASWIDTH + this.height / 2;
        } else if (this.position.x > CANVASWIDTH / 2 + this.height / 2) {
            this.position.x -= CANVASWIDTH + this.height / 2
        }

        if (this.position.y < -CANVASHEIGHT / 2 - this.height / 2) {
            this.position.y += CANVASHEIGHT + this.height / 2;
        } else if (this.position.y > CANVASHEIGHT / 2 + this.height / 2) {
            this.position.y -= CANVASHEIGHT + this.height / 2
        }
    }

    // increases (if the component reached 0 recently) or  decreases by 1 (if the component reached 255 recently), 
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

    //TODO: eventually add this but not now, the boids can't see past the screen wrap for now
    // isInFieldOfView(otherBoid) {
    //     let distance = p5.Vector.dist(this.position, boid.position)
    //         if (distance < this.fieldOfViewRadius) 
    //         {
    //             return true
    //         } else if (abs(this.position.y - otherBoid.position.y))
    // }
}