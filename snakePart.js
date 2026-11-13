class snakePart {
    constructor(position, target) {
        
        this.position = position
        this.velocity = createVector(0,0)
        this.acceleration = createVector(0,0)

        this.target = target;
        this.maxSpeed = this.target.maxSpeed
        this.maxForce = this.target.maxForce

        this.desiredDistanceFromTarget = 20
    }


    update() {
        this.acceleration = createVector(0,0)

        this.acceleration.add(this.seekTarget())

        this.velocity.add(this.acceleration)
        this.velocity.setMag(this.maxSpeed)

        this.position.add(this.velocity)
        this.keepInsideFrame()
    }

    draw() {
        push()
        translate(this.position.x, this.position.y)
        fill(color(200, 50, 50))
        circle(0,0,30)
        pop()
    }

    seekTarget() {
        
        let desiredVelocity = p5.Vector.sub(this.target.position, this.position)

        let steering = p5.Vector.sub(desiredVelocity, this.velocity)

        steering.limit(this.maxForce)

        return steering
    }


    keepInsideFrame() {
        let x = this.position.x + CANVASWIDTH/2
        let y = this.position.y + CANVASHEIGHT/2

        x = ((x % CANVASWIDTH) + CANVASWIDTH) % CANVASWIDTH
        y = ((y % CANVASHEIGHT) + CANVASHEIGHT) % CANVASHEIGHT

        this.position.x = x - CANVASWIDTH/2
        this.position.y = y - CANVASHEIGHT/2
    }
}