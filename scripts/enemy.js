class Enemy {
    constructor(flock, initialPos, maxSpeed, maxHealth, size, color, isDummy = false) {
        this.CHASING = 0
        this.ATTACKING = 1
        this.DEAD = 2
        this.damaged = false

        this.state = this.CHASING // the initial state of the enemy should be CHASING

        // AN ENEMY MUST BE IN A FLOCK  
        // flock.addElement sets the flock and index
        this.flock = undefined
        this.index = undefined 
        flock.addElement(this)
        this.target = undefined // the target is the closest boid to the enemy


        this.position = createVector(initialPos.x, initialPos.y)
        this.velocity = createVector(0, 0)
        this.maxSpeed = maxSpeed
        this.hp = new HealthBar(this, maxHealth)

        this.size = size
        this.color = color
        this.currentColor = color

        this.attackTime = 500;
        this.updateTargetTimer = -501 // the enemy can't do anything for that long after attacking   
        this.isDummy = isDummy
    }

    display() {
        push()
        fill(this.currentColor)
        circle(this.position.x, this.position.y, this.size)
        pop()
    }

    // The enemy uses a simple state machine to switch between the chasing and attacking behaviour
    // After entering the attacking state the enemy can't move for a while to simulate an attack animation
    update(boidFlock) {
        if (this.isDummy) return;
        if (this.state === this.CHASING) {
            this.updateTarget(boidFlock)
            this.seekTarget()
            this.position.add(p5.Vector.mult(this.velocity, 1 / deltaTime))
        } else if (this.state === this.ATTACKING) {
            // do nothing, just wait for attackTime to finish executing
        }

    }

    // Modifies the Velocity of the enemy to go in direction of its target at maxSpeed
    seekTarget() {
        if (this.target === undefined) return
        this.velocity = p5.Vector.sub(this.target.position, this.position)
        this.velocity.setMag(this.maxSpeed)
    }

    // Sets the target to the closest boid in the flock of boids provided
    updateTarget(boidFlock) {
        if (boidFlock.elements.length === 0) return
        if (millis() >= 500 + this.updateTargetTimer) {
            let closestBoid = boidFlock.elements[0]

            // get closestBoid
            let distance = p5.Vector.dist(this.position, closestBoid.position)
            for (let boid of boidFlock.elements) {
                let candidateDistance = p5.Vector.dist(this.position, boid.position)
                if (candidateDistance < distance) {
                    closestBoid = boid
                    distance = candidateDistance
                }
            }
            this.target = closestBoid
            if (distance < this.size/2) {
                this.enterState(this.ATTACKING)
            }
            this.updateTargetTimer = millis()
        }
    }

    // Sets every variable to the right value, this should always be called upon entering a new state
    enterState(state) {
        this.state = state
        if (state === this.ATTACKING) {
            this.target.hp.takeDamage(1)
            // setTimeout usually execute the passed function in the global scope, so the this keyword becomes window
            // using .bind(this) makes it execute the function in the scope specified as the parameter (this in this case)
            // another method is to use an arrow function. () => {}
            // setTimeout(this.enterState.bind(this), this.attackTime, this.CHASING) 
            setTimeout(() => {this.enterState(this.CHASING)}, this.attackTime)
        } else if (state === this.CHASING) {
            this.updateTargetTimer = -501
        } else if (state === this.DEAD) {
            this.currentColor = color(50, 50, 50)
        }
    }

    die() {
        this.enterState(this.DEAD)
        this.flock.removeElement(this)
    }
}