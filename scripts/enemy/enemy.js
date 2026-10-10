let timer = -501;
const CHASING = 0;
const ATTACKING = 1;

class Enemy {
    constructor(initialPos, maxSpeed, size, color) {
        this.position = createVector(initialPos.x, initialPos.y)
        this.velocity = createVector(0, 0)
        this.maxSpeed = maxSpeed
        this.size = size
        this.target = undefined // set by calling UpdateTarget
        this.color = color
        this.state = CHASING // the initial state of the enemy should be CHASING

        this.attackTime = 500; // the enemy can't do anything for that long after attacking
        this.stateTimer = 0; // 
    }

    display() {
        push()
        rectMode(RADIUS)
        fill(this.color)
        rect(this.position.x, this.position.y, this.size, this.size)
        pop()
    }

    // The enemy uses a simple state machine to switch between the chasing and attacking behaviour
    // After entering the attacking state the enemy can't move for a while to simulate an attack animation
    update(boids) {
        console.log(this.state)
        if (this.state === CHASING) {
            this.updateTarget(boids)
            this.seekTarget()
            this.position.add(p5.Vector.mult(this.velocity, 1 / deltaTime))
        } else if (this.state === ATTACKING) {
            // do nothing, just wait for attackTime to finish executing
        }

    }

    // Modifies the Velocity of the enemy to go in direction of its target at maxSpeed
    seekTarget() {
        this.velocity = p5.Vector.sub(this.target.position, this.position)
        this.velocity.setMag(this.maxSpeed)
    }

    // Sets the target to the closest boid in the flock provided
    updateTarget(boids) {
        if (millis() >= 500 + timer) {
            let closestBoid = boids[0]
            // get closestBoid
            let distance = p5.Vector.dist(this.position, closestBoid.position)
            for (let boid of boids) {
                let candidateDistance = p5.Vector.dist(this.position, boid.position)
                if (candidateDistance < distance) {
                    closestBoid = boid
                    distance = candidateDistance
                }
            }
            this.target = closestBoid
            if (distance < this.size * 2) {
                this.enterState(ATTACKING)
            }
            timer = millis()
        }
    }

    // Sets every variable to the right value, this should always be called upon entering a new state
    enterState(state) {
        if (state === ATTACKING) {
            this.state = ATTACKING
            this.target.die()
            // setTimeout usually execute the passed function in the global scope, so the this keyword becomes window
            // using .bind(this) makes it execute the function in the scope specified as the parameter (this in this case)
            // another method is to use an arrow function. () => {}
            // setTimeout(this.enterState.bind(this), this.attackTime, CHASING) 
            setTimeout(() => {this.enterState(CHASING)}, this.attackTime)
        } else if (state === CHASING) {
            console.log("CHASE!")
            timer = -501
            this.state = CHASING
            console.log(this.state)
        }
    }


}