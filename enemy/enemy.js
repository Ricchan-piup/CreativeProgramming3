let timer = -501;
const CHASING = 0;
const ATTACKING = 1;

class Enemy {
    constructor(initialPos, maxSpeed, size, color) {
        this.position = createVector(initialPos.x, initialPos.y)
        this.velocity = createVector(0, 0)
        this.maxSpeed = maxSpeed
        this.size = size
        this.target = undefined
        this.color = color
        this.state = CHASING

        this.attackTime = 500;
        this.stateTimer = 0;
    }

    display() {
        push()
        rectMode(RADIUS)
        fill(this.color)
        rect(this.position.x, this.position.y, this.size, this.size)
        pop()
    }

    update(boids) {
        if (this.state === CHASING) {
            this.updateTarget(boids)
            this.seekTarget()
            this.position.add(p5.Vector.mult(this.velocity, 1 / deltaTime))
        } else if (this.state === ATTACKING) {
            if (millis() >= this.stateTimer + this.attackTime) {
                this.enterState(CHASING)
            }
        }

    }

    seekTarget() {
        this.velocity = p5.Vector.sub(this.target.position, this.position)
        this.velocity.setMag(this.maxSpeed)
    }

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

    enterState(state) {
        if (state === ATTACKING) {
            console.log("ATTACK!")
            this.state = ATTACKING
            this.target.die()
            this.stateTimer = millis();
        } else if (state === CHASING) {
            console.log("CHASE!")
            timer = -501
            this.state = CHASING
        }
    }
}