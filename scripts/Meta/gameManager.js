class GameManager {

    constructor() {
        this.STATES = {
            Day : 0,
            Night : 1
        }
        this.state = this.STATES.Day;

        this.dayDuration = 1000 * 30;
        this.dayTimer;
    }

    /**
     * Set up every game elements at the begining of the game
     */
    setup() {

        if (DEBUG) {
            for (let i = 0; i < 1; i++) {
                snakes.push(new snakeEnemy(30))
                snakes[i].setup()
            }
            return
        };
        this.worldMapSetup()
        player = new Player(home)
        this.boidSetup()
        this.itemSetup()
        enemies = new Flock()
        this.EnterState(this.STATES.Day)
    }
    
    /* Helper functions for setup */
     
    worldMapSetup() {
        home = new Area(0, 0, 800, 800, 0);
        home.rotation = PI / 4

        activeNest = new Nest(home)
        // map.push()
        let north = new Area(0, -700, 400, 800, 0)
        let east = new Area(700, 0, 400, 800, PI/2)
        let south = new Area(0, 700, 400, 800, PI)
        let west = new Area(-700, 0, 400, 800, -PI/2)

        worldMap.push(home)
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

    worldMapDraw() {
        for (let area of worldMap)
            area.draw()
        home.draw()
        activeNest.draw()
        activeNest.update()
    }

    boidSetup() {
        boids = new Flock()
        for (let i = 0; i < 180; i++) {
            new Boid(0, 0, boids, home, color(120, 255, 120))
        }
    }

    itemSetup() {
        itemManager = new ItemManager()
        itemManager.spawnPickUps(30)
    }

    
    /**
     * Update and draw every game elements
     */
    draw() {
        if (DEBUG) {
            background(51)
            for (let snake of snakes) {
                snake.update()
                snake.draw()
            }
            return
        }
        background(51)
        push()
        translate(-player.position.x, -player.position.y) // shifts the "camera" so the player always stays at the center of the screen

        // draw the world
        push()
        noStroke() // deletes the strokes to give the impression of one connected area
        this.worldMapDraw()
        pop()

        // player
        player.update()
        player.draw()

        // enemies
        for (let enemy of enemies.elements) {
            enemy.update(boids)
            enemy.draw()
        }
        
        // items
        for (let [boid, item] of itemManager.boidItemPairs) {
            item.position = boid.position.copy()
        }

        for (let item of itemManager.itemList.elements) {
            item.draw()
        }

        // boids
        boids.updateDistances() // update the distances between each boid

        for (let boid of boids.elements) {
            boid.update(boids, enemies)
            boid.draw()
        }
        pop()
    }



    DayUpdate() {

    }

    NightUpdate() {

    }

    EnterState(state) {

        this.state = state
        
        switch (state) {
            
            case this.STATES.Day:
                {
                    debug = "day";
                    itemManager.destroyAllItems()
                    itemManager.spawnPickUps(30)
                    setTimeout(() => {
                        this.EnterState(this.STATES.Night)
                    }, this.dayDuration)
                    break
                }
            
            case this.STATES.Night :
                {
                    debug = "night"
                    setTimeout(() => {
                        this.EnterState(this.STATES.Day)
                    }, this.dayDuration)
                }
        

        }
    }
}