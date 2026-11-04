class HealthBar {

    constructor(actor, maxHP) {
        this.actor = actor
        this.maxHP = maxHP
        this.currentHP = maxHP
    }

    takeDamage(damage) {
        this.currentHP -= damage
        this.actor.damaged = true

        if (this.currentHP <= 0) {
            this.actor.die()
        } else {
            this.actor.currentColor = color(255,255,255)
            setTimeout(() => {
                this.actor.currentColor = this.actor.color
            }, 50)
        }
    }

    
}