class gameManager {

    constructor() {

    }

    static setup() {

        if (DEBUG) {
            for (let i = 0; i < 30; i++) {
                snakes.push(new snakeEnemy(100))
                snakes[i].setup()
            }
            return
        };

        gameManager.worldMapSetup()
        boids = new Flock()
        player = new Player(home)
        enemies = new Flock()
        items = new Flock()
        itemManager = new Map()

        gameManager.spawnPickUps()

        for (let i = 0; i < 1; i++) {
            new Boid(0, 0, boids, home, color(120, 255, 120))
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

        for (let area of worldMap)
            area.draw()
        home.draw()
        activeNest.draw()
        activeNest.update()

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

    static worldMapSetup() {
        home = new Area(0, 0, 800, 800, 0);
        home.rotation = PI / 4

        activeNest = new Nest(home)
        // map.push()
        let north = new Area(0, -700, 400, 800, 0)
        let east = new Area(700, 0, 400, 800, PI/2)
        let south = new Area(0, 700, 400, 800, PI)
        let west = new Area(-700, 0, 400, 800, -PI/2)

        // worldMap.push(home)
        worldMap.push(north)
        worldMap.push(east)
        worldMap.push(south)
        worldMap.push(west)
        for(let area of worldMap) {
            home.adjacents.push(area)
            area.adjacents.push(home)
        }

        let northConnection = new Area(0, -700-400, 400, 1000, PI/2)
        let eastConnection = new Area(700+400, 0, 400, 1000, 0)
        let southConnection = new Area(0, 700+400, 400, 1000, PI/2)
        let westConnection = new Area(-(700+400), 0, 400, 1000, 0)
        let northEast = new Area(760, -760, 400, 1129, PI/4)
        let southEast = new Area(760, 760, 400, 1129, -PI/4)
        let southWest = new Area(-760, 760, 400, 1129, PI/4)
        let northWest = new Area(-760, -760, 400, 1129, -PI/4)

        northConnection.adjacents.push(northEast)
        northConnection.adjacents.push(northWest)
        eastConnection.adjacents.push(northEast)
        eastConnection.adjacents.push(southEast)
        southConnection.adjacents.push(southEast)
        southConnection.adjacents.push(southWest)
        westConnection.adjacents.push(southWest)
        westConnection.adjacents.push(northWest)
        northConnection.adjacents.push(north)
        southConnection.adjacents.push(south)
        eastConnection.adjacents.push(east)
        westConnection.adjacents.push(west)

        worldMap.push(northConnection)
        worldMap.push(southConnection)
        worldMap.push(westConnection)
        worldMap.push(eastConnection)
        worldMap.push(northEast)
        worldMap.push(northWest)
        worldMap.push(southEast)
        worldMap.push(southWest)

        for (let area of worldMap) {
            for (let neighbour of area.adjacents) {
                if (!neighbour.adjacents.includes(area))
                    neighbour.adjacents.push(area)
            }
        }
        
    }

    static spawnPickUps() {

        for (let i = 0; i < 30; i++) {
            let randomArea = random(worldMap)
            items.addElement(randomArea.spawnPickUp(random(-randomArea.width/2, randomArea.width/2), random(-randomArea.height/2, randomArea.height/2)))
        }
    }
}