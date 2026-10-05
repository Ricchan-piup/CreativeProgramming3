class Player {
    constructor() {
        this.position = createVector(0, 0)
        this.velocity = createVector(0, 0)
        this.maxSpeed = 60
        this.repulsion = 1000;
        this.height = 30
        this.width = 30
        this.alignmentForce = 0
        this.cohesionForce = 0
        this.separationForce = 50
    }
    update() {
        this.keyBoardInput()
        this.position.add(p5.Vector.mult(this.velocity, 1 / deltaTime))
        this.boundaries(CANVASOFFSET)
    }

    display() {
        circle(this.position.x, this.position.y, 30)
    }

    keyBoardInput() {
        // this.velocity.mult(0)

        // if (keyIsDown(UP_ARROW)) {
        //     this.velocity.y -= this.maxSpeed
        // }
        // if (keyIsDown(DOWN_ARROW)) {
        //     this.velocity.y += this.maxSpeed
        // }

        // if (keyIsDown(LEFT_ARROW)) {
        //     this.velocity.x -= this.maxSpeed
        // }
        // if (keyIsDown(RIGHT_ARROW)) {
        //     this.velocity.x += this.maxSpeed
        // }

        // if (this.velocity.x > 0 && this.velocity.y > 0) {
        //     this.velocity.setMag(sqrt(2) * this.maxSpeed)
        // }
        this.position = createVector(mouseX - width/2, mouseY - height/2)
    }

    boundaries(offset) {
        let desired = null
        if (this.position.x < -CANVASWIDTH / 2 + offset) {
            this.position.x = -CANVASWIDTH / 2 + offset
        } else if (this.position.x > CANVASWIDTH / 2 - offset) {
            this.position.x = CANVASWIDTH / 2 - offset
        }

        if (this.position.y < -CANVASHEIGHT / 2 + offset) {
            this.position.y = -CANVASHEIGHT / 2 + offset
        } else if (this.position.y > CANVASHEIGHT / 2 - offset) {
            this.position.y = CANVASHEIGHT / 2 - offset
        }
    }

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
}