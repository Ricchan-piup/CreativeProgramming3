class snakePart {
    constructor(position, target) {
        
        this.absolutePosition = createVector(position.x, position.y)
        this.position = position
        this.velocity = createVector(0,0)
        this.acceleration = createVector(0,0) 

        this.target = target;
        this.maxSpeed = this.target.maxSpeed
        this.maxForce = this.target.maxForce

        this.desiredDistanceFromTarget = 30
        this.color = color(red(this.target.color) + random(-20, 20), green(this.target.color) + random(-20, 20), blue(this.target.color) + random(-20, 20))

    }


    update() {
        this.acceleration = createVector(0,0)

        this.acceleration.add(this.seekTarget())
        // this.distanceConstraint()

        this.velocity.add(this.acceleration)
        this.velocity.setMag(this.maxSpeed)

        this.position.add(this.velocity)
        this.absolutePosition.add(this.velocity)
        this.keepInsideFrame()
    }

    draw() {
        push()
        translate(this.position.x, this.position.y)
        fill(this.color)
        circle(0,0,20)
        pop()
    }

    seekTarget() {
        
        let desiredVelocity = p5.Vector.sub(this.target.absolutePosition, this.absolutePosition)

        let steering = p5.Vector.sub(desiredVelocity, this.velocity)

        steering.limit(this.maxForce)

        return steering
    }

    distanceConstraint() {
        
        let difference = p5.Vector.sub(this.absolutePosition, this.target.absolutePosition)

        console.log(difference.mag())

        this.absolutePosition = p5.Vector.add(this.target.absolutePosition, difference.setMag(this.desiredDistanceFromTarget))
        this.position = createVector(this.absolutePosition.x, this.absolutePosition.y)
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