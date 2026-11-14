class gameManager {

    constructor() {

    }

    static setup() {

        if (DEBUG) {
            for (let i = 0; i < 3; i++) {
                snakes.push(new snakeEnemy(300))
                snakes[i].setup()
            }
            return
        };

        home = new Area(0, 0, 800, 800, 0);
        home.rotation = PI / 4

        activeNest = new Nest(home)

        area = new Area(0, -650, 400, 800, 0) // initial container where all game object live
        home.adjacents.push(area)
        area.adjacents.push(home)
        branch1 = area.createBranch(-PI / 4, area.height)
        branch2 = area.createBranch(PI / 4, area.height)
        branch1.adjacents.push(branch2)
        branch2.adjacents.push(branch1)

        boids = new Flock()
        player = new Player(area)
        enemies = new Flock()
        items = new Flock()
        itemManager = new Map()

        for (let i = 0; i < 10; i++) {
            items.addElement(home.spawnPickUp(random(-150, -250), random(-150, -250), color(random(0, 255), random(0, 255), random(0, 255))), null)
        }


        for (let i = 0; i < 1; i++) {
            new Boid(0, 0, boids, area, color(120, 255, 120))
        }
    }

    static draw() {
        background(51)

        if (DEBUG) {
            for (let snake of snakes) {
                snake.update()
                snake.draw()
            }
            return
        }

        push()
        translate(-player.position.x, -player.position.y) // shifts the "camera" so the player always stays at the center of the screen
        background(51)

        // environment
        push()
        noStroke()
        home.draw()
        activeNest.draw()
        activeNest.update()
        area.draw()
        branch2.draw()
        branch1.draw()
        pop()

        // player
        player.update()
        player.draw()

        // enemies
        for (let enemy of enemies.elements) {
            enemy.update(boids)
            enemy.draw()
        }

        for (let [key, value] of itemManager) {
            value.position = key.position.copy()
        }

        for (let item of items.elements) {
            item.draw()
        }

        for (let boid of boids.elements) {
            boid.update(boids, enemies)
            boid.draw()
        }
        pop()
    }
}