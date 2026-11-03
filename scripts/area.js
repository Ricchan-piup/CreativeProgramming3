/**
 * An area is basically a box container for the game objects.
 * It allows game objects to move within it, but not outside of it.
 * Each game object always has an area where it belongs, it shouldn't be able to go outside of that's bounds.
 */


class Area {

    constructor(centerX, centerY, areaWidth, areaHeight, rotation, areaColor = color(125, 125, 125)) {
        this.center = createVector(centerX, centerY); // center of the area (where the diagonals meet)
        this.width = areaWidth;
        this.height = areaHeight;
        this.rotation = rotation; // the rotation in world coordinates of the box container
        this.color = areaColor;

        this.adjacents = [];
        this.items = [];

        this.isHome = false;
    }

    draw() {
        push()
        translate(this.center.x, this.center.y)
        rotate(-this.rotation)
        fill(this.color)
        rectMode(CENTER)
        rect(0, 0, this.width, this.height)
        pop()
        for (let item of this.items) {
            item.display()
        }
    }

    /**
     * Converts world coordinates to coordinates local to the box container. 
     * (0,0) is the center of the box, 
     * x is negative to the left, positive to the right,
     * y is negative to the top, positive to the bottom.
     * 
     * @param {*} worldCoordinates the original coordinates in WEBGL world space
     * @returns coordinates inside the box area
     */
    worldToLocal(worldCoordinates) {
        let localCoordinates = createVector(worldCoordinates.x, worldCoordinates.y)

        localCoordinates.x -= this.center.x;
        localCoordinates.y -= this.center.y;

        localCoordinates.rotate(this.rotation)
        return localCoordinates
    }

    /**
     * Convert coordinates local to the box container to world coordinates
     * 
     * @param {*} localCoordinates the coordinates inside the container
     * @returns coordinates in world space
     */
    localToWorld(localCoordinates) {

        let worldCoordinates = createVector(localCoordinates.x, localCoordinates.y)

        worldCoordinates.rotate(-(this.rotation))
        worldCoordinates.add(this.center)

        return worldCoordinates
    }

    /**
     * When the object reaches the bounds of the container, apply an appropriate force to keep it inside.
     * 
     * @param {*} object 
     */
    containKinematicObject(object) {
        let localObjectPosition = this.worldToLocal(object.position) // local coordinates of the object
        let desiredInLocal = createVector(0, 0)

        // Check local coordinates against bounds of the box, and calculate the direction of the force (!!in local coordinates!!) that needs to be applied
        //  to keep the object bounded.
        if (localObjectPosition.x < -this.width/2) {
            desiredInLocal = createVector(object.maxSpeed + object.boundariesBonusSpeed, object.velocity.y)
        } else if (localObjectPosition.x > this.width/2) {
            desiredInLocal = createVector(-(object.maxSpeed + object.boundariesBonusSpeed), object.velocity.y)
        }
        if (localObjectPosition.y < -this.height/2) {
            desiredInLocal = createVector(object.velocity.x, object.maxSpeed + object.boundariesBonusSpeed)
        } else if (localObjectPosition.y > this.height/2) {
            desiredInLocal = createVector(object.velocity.x, -(object.maxSpeed + object.boundariesBonusSpeed))
        }

        // calculates an appropriate magnitude for the force and applies it.
        if (desiredInLocal.mag() != 0) {
            // convert the force from local to world coordinates.
            let desiredInWorld = desiredInLocal.rotate(-this.rotation);
            object.boundariesBonusSpeed += 2 // boost the velocity of the object so that it gets back inside the box faster.
            desiredInWorld.normalize()
            desiredInWorld.mult(object.maxSpeed + object.boundariesBonusSpeed)
            let steer = p5.Vector.sub(desiredInWorld, object.velocity)
            object.acceleration.add(steer) 
        } else { 
            // gradually decrease the temporary boost that was accorded to the object.
            object.boundariesBonusSpeed > 1 ? object.boundariesBonusSpeed *= 0.8 : object.boundariesBonusSpeed = 1
            object.enclosureBonusForce > 1 ? object.enclosureBonusForce *= 0.8 : object.enclosureBonusForce = 1
        }
    }

    /**
     * When the player reaches the bounds of the container, recalculates its position to keep it inside
     * 
     * @param {*} player 
     */
    containPlayer(player) {
        let localPlayerPosition = this.worldToLocal(player.position);

        if (localPlayerPosition.x < -this.width / 2) {
            localPlayerPosition.x = -this.width / 2
        } else if (localPlayerPosition.x > this.width / 2) {
            localPlayerPosition.x = this.width / 2
        }

        if (localPlayerPosition.y < -this.height / 2) {
            localPlayerPosition.y = -this.height / 2
        } else if (localPlayerPosition.y > this.height / 2)
            localPlayerPosition.y = this.height / 2

        player.position = this.localToWorld(localPlayerPosition)
    }

    /**
     * Functions used to detect whether an object is within the bound of an area or not
     * 
     * @param {*} object 
     * @returns whether the object is within the bounds of the area
     */
    testIsInside(object) {
        let localPosition = this.worldToLocal(object.position);
        let absX = abs(localPosition.x);
        let absY = abs(localPosition.y);

        return (absX < this.width/2 && absY < this.height/2);
    }

    /**
     * create a branch at the tip of the current area at angle with the current branch equal to angle (in trigonometric direction)
     * 
     * @param {*} angle angle in radiant between this Area and the new branch Area (trigonometric direction)
     * @param {*} length length of the new branch (minus the part that is overlapping) TODO: compute the length that is "hidden" (proportional to cos(angle) or sin(angle) i think)
     * @returns the new Branch
     */
    createBranch(angle, length = CANVASHEIGHT, color) {
         
        // the following block aligns the center of the created branch on one of the corner of the current area, the chosen corner depends on the angle 
        let center = createVector(this.center.x, this.center.y) 
        let widthTranslationVector = createVector(angle > 0 ? this.width/2: -this.width/2, 0)
        let heightTranslationVector = createVector(0, -length/2)
        // align the vectors with this Area
        widthTranslationVector.rotate(-this.rotation) 
        heightTranslationVector.rotate(-this.rotation)
        center.add(heightTranslationVector) 
        center.add(widthTranslationVector)

        // the following block first translates the center so that the areas are connected at the tip
        // then it translates the area in its width direction so that the areas share a vertex, this ensures a clean connection
        widthTranslationVector.rotate(-angle) // add the rotation necessary to form the angle betweent the two areas
        heightTranslationVector.rotate(-angle)
        center.sub(widthTranslationVector) 
        center.add(heightTranslationVector) 

        // create the new area and make this area and the new branch "adjacents"
        let newArea = new Area(center.x, center.y, this.width, length, this.rotation+angle, color) 
        this.adjacents.push(newArea)
        newArea.adjacents.push(this)

        return newArea
    }

    spawnPickUp(localPositionX, localPositionY) {
        if (abs(localPositionX) > this.width/2 || abs(localPositionY) > this.height > 2)
            console.log("object out of bound")
        let worldPosition = this.localToWorld(createVector(localPositionX, localPositionY));
        this.items.push(new PickUp(this, worldPosition, 20, color(255, 255, 0)))
    }

    removePickUp(pickUp) {
        let index = this.items.indexOf(pickUp)
        this.items.splice(index, 1)
    }
}