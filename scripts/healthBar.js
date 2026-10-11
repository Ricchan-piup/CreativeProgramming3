class HealthBar {

    constructor(actor, maxHP) {
        this.actor = actor
        this.maxHP = maxHP
        this.currentHP = maxHP
    }

    takeDamage(damage) {
        this.currentHP -= damage
        if (this.currentHP <= 0) {
            this.actor.die()
        }
    }
}