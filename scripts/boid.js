class Boid {
    constructor(flock, colour = null, x = 0, y = 0, vX = 10, vY = 0, base = 10, height = 20) {
        this.WANDERING = 0
        this.ATTACKING = 1
        this.state = this.WANDERING
        
        // A BOID MUST BELONG TO A FLOCK
        // flock.addElements sets the flock and index
        this.flock = undefined
        this.index = undefined 
        flock.addElement(this)
        this.target = undefined

        this.position = createVector(random(-CANVASWIDTH / 2 + CANVASOFFSET, CANVASWIDTH / 2 - CANVASOFFSET), random(-CANVASHEIGHT / 2 + CANVASOFFSET, CANVASHEIGHT / 2 - CANVASOFFSET))
        // this.position = createVector(x, y)
        this.velocity = p5.Vector.random2D()
        // this.velocity = createVector(vX, vY)
        this.velocity.setMag(random(10, 30))
        this.acceleration = createVector(0, 0)
        this.maxSpeed = 10;
        this.maxForce = 0;
        this.playerBonusSpeed = 0; // this is used to increase the velocity of the boid when the player gets to close / alternatively distance between boids and player can also be used but this gives a smoother acceleration
        this.boundariesBonusSpeed = 1; // this is used to bring back boids inside the boundaries when they go off bound
        this.wanderingAngle = 0 // used in wandering()
        this.fieldOfViewRadius = 100 // for now the boids can see all around them for simplicity
        this.attackingRadius = 20; // the target is the closest enemy to the boid
        this.hp = new HealthBar(this, 1)


        // defines the size of the boid
        this.base = base
        this.height = height
        // parameters for flock behaviour
        // The following should be between 0 (no influence) and maxVelocity, 
        // values bigger than maxSpeed don't really have an influence because it will increase
        // the force limit over the maximum speed boids can have, which does not have an effect
        this.alignmentFactor = 0 // how much the boid align with the rest of its flock 
        this.cohesionFactor = 0 // how much the boid cohede with the rest of its flock
        this.separationFactor = 0 // how much the boids avoids packing with the rest of its flock
        this.noiseFactor = 0
        this.fleePlayerFactor = 100

        this.colour = colour || color(random(0, 255), random(0, 255), random(0, 255)) // color of the boid, a random color is given if the color is not specified during intialization

        // those two attributes are necessary to add and remove boids to a flock
    }

    update(boidFlock, enemyFlock) {
        // update values of factors based on sliders
        if (this.state === this.WANDERING) {
            this.alignmentFactor = alignSlider.value()
            this.cohesionFactor = cohesionSlider.value()
            this.separationFactor = separationSlider.value()
            this.noiseFactor = noiseSlider.value()
            this.maxSpeed = speedSlider.value()
            this.maxForce = forceSlider.value()
            // resets acceleration 
            this.acceleration.mult(0)
            // the three components of flock movement
            let align = this.alignment(boidFlock.elements)
            let cohesion = this.cohesion(boidFlock.elements)
            let separate = this.separation(boidFlock.elements)
            let noise = this.wandering()
            // multiply by the factors
            align.mult(this.alignmentFactor)
            cohesion.mult(this.cohesionFactor)
            separate.mult(this.separationFactor)
            noise.mult(this.noiseFactor)
            // update acceleration
            this.acceleration.add(align)
            this.acceleration.add(cohesion)
            this.acceleration.add(separate)
            this.acceleration.add(noise)
            // avoid the player
            let avoidPlayer = this.avoidPlayer()
            avoidPlayer.mult(this.fleePlayerFactor)
            this.acceleration.add(avoidPlayer)
            // noise
            this.wandering()
            this.boundaries(CANVASOFFSET + 20)
            // update the velocity in terms of the acceleration
            this.velocity.add(p5.Vector.mult(this.acceleration, 1 / deltaTime))
            // clamps the velocity of the boid so that is always moves at maxSpeed
            let magnitude = this.velocity.mag();
            let justifiedMagnitude = constrain(magnitude, this.maxSpeed, this.maxSpeed + this.playerBonusSpeed + this.boundariesBonusSpeed)
            this.velocity.setMag(justifiedMagnitude)
            // update the position of the boid
            this.position.add(p5.Vector.mult(this.velocity, 1 / deltaTime))
            this.updateTarget(enemyFlock) // update the target after moving, if the target is close enough, switch to ATTACKING state
        } else if (this.state === this.ATTACKING) {

        }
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
    alignment(boidFlock) {
        let steering = createVector(0, 0)
        let nearbyBoidsNumber = 0

        // computes the sum of the direction of nearby boidFlock
        for (let boid of boidFlock) {
            if (this === boid) continue // doesn't take into consideration its own velocity

            let distance = p5.Vector.dist(this.position, boid.position)
            if (distance < this.fieldOfViewRadius) {
                nearbyBoidsNumber++
                steering.add(boid.velocity)
            }
        }
        if (nearbyBoidsNumber == 0) return steering // nothing to do if there is no boidFlock around
        steering.div(nearbyBoidsNumber) // computes the average direction vector
        steering.setMag(this.maxSpeed) // tell the void to go in the same direction "at maximum speed" to avoid slowing down too much (see comment below)
        // IMPORTANT -> taking away velocity here allows to compute the steering force, but it results in diminishing the overall velocity (velocity = average - velocity)
        // but average tends to smaller than the actual vector because the boidFlock's velocities dont usually align
        steering.sub(this.velocity) // computes the steering force
        steering.limit(this.maxForce) // optional factor for alignment influence

        return steering
        // this.acceleration.add(averageDirection) // I added this at first and it kinda worked, but after looking up more info, i found out the exact formula for steering force
    }

    cohesion(boidFlock) {
        let steering = createVector(0, 0)
        let nearbyBoidsNumber = 0

        // computes the sum of the direction of nearby boidFlock
        for (let boid of boidFlock) {
            if (this === boid)
                continue // doesn't take into consideration its own velocity

            let distance = p5.Vector.dist(this.position, boid.position)
            if (distance < this.fieldOfViewRadius) {
                nearbyBoidsNumber++
                steering.add(boid.position)
            }
        }
        if (nearbyBoidsNumber == 0) return steering // nothing to do if there is no boidFlock around
        steering.div(nearbyBoidsNumber) // divide by number of boidFlock or 1 if numberOfBoids = 0
        steering.sub(this.position) // gets a unit vector pointing toward the center of all the boidFlock
        steering.setMag(this.maxSpeed) // to go in that direction at max speed
        steering.sub(this.velocity)// gets the steering needed to go in that direction
        // I originally use steering.mult(this.cohesionFactor) but doing so made the boidFlock group very fast, so i changed for limit so that boidFlock kinda turned around each other
        steering.limit(this.maxForce) // optional factor for cohesion influence

        return steering
    }

    separation(boidFlock) {
        let desiredSeparation = this.base * 2
        let steering = createVector(0, 0)
        let nearbyBoidsNumber = 0
        for (let boid of boidFlock) {
            if (this === boid) continue

            let distance = p5.Vector.dist(this.position, boid.position)
            if (distance < desiredSeparation) {
                nearbyBoidsNumber++
                let boidRepulsion = p5.Vector.sub(this.position, boid.position) // gets the direction of the vector
                boidRepulsion.setMag(1 / distance)
                steering.add(boidRepulsion)
            }
        }
        if (nearbyBoidsNumber == 0) return steering // nothing to do if there is no boidFlock around
        // steering.div(nearbyBoidsNumber) // deleting them makes the separation more spontaneous
        steering.setMag(this.maxSpeed) // go in that direction at maxSpeed
        steering.sub(this.velocity) // gets the steering needed to go in that direction
        steering.limit(this.maxForce)
        return steering
    }

    // adds some noise to the movement of the boidFlock by making them wander around, however this acts on boidFlock individually
    // I will maybe try to add some "overall" noise that makes a whole flock change its direction
    // some way to do that might be to make invisible food spawn at some point that the boidFlock in the same flock steer toward to
    wandering() {
        let angularAcceleration = random(-0.5, 0.5);
        this.wanderingAngle += angularAcceleration
        let direction = p5.Vector.setMag(this.velocity, 50)
        // do something
        let nextPosition = p5.Vector.add(this.position, direction);
        let noise = createVector(10 * cos(this.wanderingAngle), 10 * sin(this.wanderingAngle))
        let recalculatedNextPosition = p5.Vector.add(nextPosition, noise)

        let desiredVelocity = p5.Vector.sub(recalculatedNextPosition, this.position).setMag(this.velocity.mag())
        let steering = p5.Vector.sub(desiredVelocity, this.velocity)
        steering.limit(this.maxForce)

        return steering
        // use the following to debug

        // push()
        // noFill()

        // circle(nextPosition.x, nextPosition.y, 50)
        // line(nextPosition.x, nextPosition.y, recalculatedNextPosition.x, recalculatedNextPosition.y)
        // line(this.position.x, this.position.y, this.position.x+desiredVelocity.x, this.position.y+desiredVelocity.y)
        // // circle(nextPosition.x , nextPosition.y, 10)
        // pop()   
    }

    // make the boidFlock avoid the player
    avoidPlayer() {
        let distance = p5.Vector.dist(this.position, player.position)
        let fleePlayer = createVector(0, 0)
        // boosts the boid's maxSpeed to flee from the player
        if (distance < this.fieldOfViewRadius / 2) {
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

    // Sets the target to the closest enemy in the flock of enemies provided
    // Also switched the state of the boid to attacking if the target is close enough
    updateTarget(enemyFlock) {
        let closestBoid = enemyFlock.elements[0]
        // get closestBoid
        let distance = p5.Vector.dist(this.position, closestBoid.position)
        for (let enemy of enemyFlock.elements) {
            let candidateDistance = p5.Vector.dist(this.position, enemy.position)
            if (candidateDistance < distance) {
                closestBoid = enemy
                distance = candidateDistance
            }
        }
        this.target = closestBoid
        if (distance < this.attackingRadius) {
            this.enterState(this.ATTACKING)
        }
    }

    enterState(state) {
        if (state === this.ATTACKING) {
            this.state = this.ATTACKING
            // attack target
        } else if (state === this.WANDERING) {
            this.state = this.WANDERING
        }
    }

    // use when a boid is killed by an enemy
    die() {
        console.log(this.index)
        this.flock.removeElement(this)
    }

    // keeps the boid inside the boundaries of the map
    boundaries(offset) {
        let desired = createVector(0, 0)
        if (this.position.x < -CANVASWIDTH / 2 + offset) {
            desired = createVector(this.maxSpeed + this.boundariesBonusSpeed, this.velocity.y)
        } else if (this.position.x > CANVASWIDTH / 2 - offset) {
            desired = createVector(-(this.maxSpeed + this.boundariesBonusSpeed), this.velocity.y)
        }

        if (this.position.y < -CANVASHEIGHT / 2 + offset) {
            desired = createVector(this.velocity.x, this.maxSpeed + this.boundariesBonusSpeed)
        } else if (this.position.y > CANVASHEIGHT / 2 - offset) {
            desired = createVector(this.velocity.x, -(this.maxSpeed + this.boundariesBonusSpeed))
        }

        if (desired.mag() != 0) {
            this.boundariesBonusSpeed += 2
            desired.normalize()
            desired.mult(this.maxSpeed + this.boundariesBonusSpeed)
            let steer = p5.Vector.sub(desired, this.velocity)
            this.acceleration.add(steer)
        } else {
            this.boundariesBonusSpeed > 1 ? this.boundariesBonusSpeed *= 0.8 : this.boundariesBonusSpeed = 1
            this.enclosureBonusForce > 1 ? this.enclosureBonusForce *= 0.8 : this.enclosureBonusForce = 1
        }
    }
}