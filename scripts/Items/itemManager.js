class ItemManager {
  constructor() {
    this.boidItemPairs = new Map();

    this.itemList = new Flock();

    this.heavyItemList = new Flock();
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
        item.consume();
        itemManager.boidItemPairs.delete(boid);
        nest.createBoid();
      }
    }
  }

  /**
   * spawn n new pickups
   * @param {int} n
   */
  spawnPickUps(n) {
    for (let i = 0; i < n; i++) {
      let index = random(1, worldMap.length - 1);
      let randomArea = worldMap.at(index);
      this.heavyItemList.addElement(
        randomArea.spawnPickUp(
          random(-randomArea.width / 2, randomArea.width / 2),
          random(-randomArea.height / 2, randomArea.height / 2),
        ),
      );
    }
  }

  /** Spawn the treasure chest that the player must collect to win*/
  spawnTreasureChest() {
    let randomIndex = random(0, 3);
    let area = worldMap.at(worldMap.length - 1 - randomIndex);
    console.log(area);
    this.heavyItemList.addElement(
      area.spawnTreasureChest(
        random(-area.width / 2, area.width / 2),
        random(-area.height / 2, area.height / 2),
      ),
    );
  }

  /**
   * destroy all the existing items.
   */
  destroyAllItems() {
    for (let item of this.heavyItemList.elements) {
      if (!item.isTreasureChest) item.delete();
    }
  }
}
