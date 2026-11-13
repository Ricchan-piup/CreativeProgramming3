class snakeEnemy {

    constructor(length) {
        this.length = length

        this.maxSpeed = 10;
        this.maxForce = this.maxSpeed*0.5;
        this.position = createVector(0,0);
        this.velocity = createVector(10,0);
        this.acceleration = createVector(0,0);
        this.wanderingAngle = 0;

        this.body = []
    }

    setup() {
        let p = new snakePart(p5.Vector.sub(this.position, p5.Vector.mult(this.velocity, 3)), this)
        this.body.push(p)

        for (let i = 1; i < this.length; i++) {
            let p = new snakePart(p5.Vector.sub(this.position, p5.Vector.mult(this.velocity, 3*(i+1))), this.body[i-1])
            this.body.push(p)
        }
    }

    update() {
        // this.body[0].update()
        for (let i = 0; i < this.length; i++) {
            this.body[i].update()
        }

        this.acceleration = createVector(0,0)
        // let noise = this.wandering();

        this.acceleration.add(this.seekTarget())

        this.velocity.add(this.acceleration)
        this.velocity.setMag(this.maxSpeed)
        
        this.position.add(this.velocity)
        this.keepInsideFrame()
    }



    draw() {
        push()
        noStroke()
        // this.body[0].draw()
        for (let i = 0; i < this.length; i++) {
            this.body[this.length-1-i].draw()
        }
        translate(this.position.x, this.position.y)
        fill(color(200, 50, 50))
        circle(0,0,30)
        pop()
    }


    wandering() {
        let angularAcceleration = random(-0.5, 0.5);
        this.wanderingAngle += angularAcceleration
        let direction = p5.Vector.setMag(this.velocity, 50)
        let nextPosition = p5.Vector.add(this.position, direction);
        let noise = createVector(10 * cos(this.wanderingAngle), 10 * sin(this.wanderingAngle))
        let recalculatedNextPosition = p5.Vector.add(nextPosition, noise)
        let desiredVelocity = p5.Vector.sub(recalculatedNextPosition, this.position).setMag(this.maxSpeed)
        let steering = p5.Vector.sub(desiredVelocity, this.velocity)
        steering.limit(this.maxForce)
        // use the following to debug
        push()
        noFill()
        stroke(color(50,200,50))
        circle(nextPosition.x, nextPosition.y, 50)
        line(nextPosition.x, nextPosition.y, recalculatedNextPosition.x, recalculatedNextPosition.y)
        line(this.position.x, this.position.y, this.position.x+desiredVelocity.x, this.position.y+desiredVelocity.y)
        circle(nextPosition.x , nextPosition.y, 10)
        pop()   
        return steering
    }

    seekTarget() {
        
        let target = createVector(mouseX - CANVASWIDTH/2, mouseY - CANVASHEIGHT/2)

        let desiredVelocity = p5.Vector.sub(target, this.position).setMag(this.maxSpeed)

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