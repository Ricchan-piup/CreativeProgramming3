class Projectile {

    constructor(shooter, target, speed = 50, damage = 1) {
        this.actor = shooter
        this.actor.projectiles.addElement(this)
        this.position = createVector(shooter.position.x, shooter.position.y)
        this.velocity = createVector(0,0)
        this.speed = speed
        this.damage = damage
        this.target = target
        this.color = color(255, 255, 255)
        this.diameter = 10
    }

    display() {
        push()
        fill(this.color)
        circle(this.position.x, this.position.y, this.diameter)
        // let theta = this.velocity.heading() + PI / 2
        // translate(this.position.x, this.position.y)
        // rotate(theta)
        // triangle(0, - this.height / 2,
        //     - this.base / 2, this.height / 2,
        //     this.base / 2, this.height / 2)
        pop()
    }

    update() {
        let distance = p5.Vector.dist(this.position, this.target.position)
        if (distance < this.diameter) {
            this.target.hp.takeDamage(this.damage)
            this.actor.projectiles.removeElement(this)
        }

        this.velocity = p5.Vector.sub(this.target.position, this.position)
        this.velocity.setMag(this.speed)
        
        this.position.add(this.velocity.mult(1/deltaTime))
    }
}