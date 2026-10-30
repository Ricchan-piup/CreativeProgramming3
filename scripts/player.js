class Player {
    constructor(initialArea) {
        this.position = createVector(0, 0)
        this.velocity = createVector(0, 0)
        this.maxSpeed = 60
        this.repulsion = 1000;
        this.height = 30
        this.width = 30
        this.alignmentForce = 0
        this.cohesionForce = 0
        this.separationForce = 50

        this.area = []
        this.area.push(initialArea)
    }
    update() {
        this.keyBoardInput()
        this.areaUpdate()
        this.position.add(p5.Vector.mult(this.velocity, 1 / deltaTime))
    }

    display() {
        circle(this.position.x, this.position.y, 30)
    }

    keyBoardInput() {
        // #region KeyboardInput
        this.velocity.mult(0)

        if (keyIsDown(UP_ARROW)) {
            this.velocity.y -= this.maxSpeed
        }
        if (keyIsDown(DOWN_ARROW)) {
            this.velocity.y += this.maxSpeed
        }

            if (keyIsDown(LEFT_ARROW)) {
                this.velocity.x -= this.maxSpeed
            }
            if (keyIsDown(RIGHT_ARROW)) {
                this.velocity.x += this.maxSpeed
            }

        if (this.velocity.x > 0 && this.velocity.y > 0) {
            this.velocity.setMag(sqrt(2) * this.maxSpeed)
        }
        // #endregion KeyboardInput
        // this.position = createVector(mouseX - width/2, mouseY - height/2)
    }

     /**
     * Keeps the player bounded within the area it currently belongs to.
     * When multiple areas overlap, they get desactivated so that the player can go from one to another.
     */
    areaUpdate() {
        if (this.area.length > 1) {
            for (let i = 0; i < this.area.length; i++) {
                if (!(this.area[i].testIsInside(this))) {
                    this.area.splice(i--, 1)
                    if (this.area.length < 2) break;
                }
            }

        } else {
            for (let adj of this.area[0].adjacents) {
                if (adj.testIsInside(this))
                    this.area.push(adj)
            }
            message 
            this.area[0].containPlayer(this)
        }
    }
}