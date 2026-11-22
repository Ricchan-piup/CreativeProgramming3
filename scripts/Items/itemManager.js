class ItemManager {
    constructor() {
        this.boidItemPairs = new Map();
        this.itemList = new Flock();
    }


    /**
     * For every item being carried by a boid, check whether this item entered the nest given as a parameter
     * Spawn a boid and delete the item upon entering nest
     * 
     * @param {*} nest the nest this function is to be tested against
     */
    checkIsInsideNest(nest) {
        for (let [boid, item] of this.boidItemPairs) {
            if (nest.testIsInside(item)) {
                item.consume()
                itemManager.boidItemPairs.delete(boid)
                nest.createBoid()
            }
        }
    }

    /**
     * spawn n new pickups
     * @param {int} n 
     */
    spawnPickUps(n) {
        for (let i = 0; i < n; i++) {
            let randomArea = random(worldMap)
            this.itemList.addElement(randomArea.spawnPickUp(random(-randomArea.width/2, randomArea.width/2), random(-randomArea.height/2, randomArea.height/2)))
        }
    }

    /**
     * destroy all the existing items.
     */
    destroyAllItems() {
        for (let item of this.itemList.elements) {
                item.consume()
            }
    }
}