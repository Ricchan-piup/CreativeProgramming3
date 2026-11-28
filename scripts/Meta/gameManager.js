class GameManager {
  constructor() {
    this.GAMESTATES = {
      MainMenu: 0,
      Playing: 1,
      GameOver: 2,
    };
    this.gameState = this.GAMESTATES.MainMenu;

    this.STATES = {
      Day: 0,
      Night: 1,
    };
    this.state;

    this.dayDuration = 1000 * 1000;
    this.dayTimer;

    this.enemySpawningAreas = [];
    this.waveCounter = 5;
    this.spawningTimer = 0;
    this.spawningInterval = 5000;
    this.enemyNumberNextWave = 5;

    this.initialBoidNumber = 50;
  }

  /**
   * Set up every game elements at the begining of the game
   */
  setup() {
    if (DEBUG) {
      for (let i = 0; i < 1; i++) {
        snakes.push(new snakeEnemy(30));
        snakes[i].setup();
      }
      return;
    }
    this.worldMapSetup();
    player = new Player(home);
    this.boidSetup();
    this.itemSetup();
    enemies = new Flock();
    this.EnterState(this.STATES.Day);
  }

  /* Helper functions for setup */
  worldMapSetup() {
    this.worldMap = [];
    home = new Area(0, 0, 800, 800, 0);
    home.rotation = PI / 4;

    activeNest = new Nest(home);
    // map.push()
    let north = new Area(0, -700, 400, 800, 0);
    let east = new Area(700, 0, 400, 800, PI / 2);
    let south = new Area(0, 700, 400, 800, PI);
    let west = new Area(-700, 0, 400, 800, -PI / 2);

    this.enemySpawningAreas.push(north);
    this.enemySpawningAreas.push(east);
    this.enemySpawningAreas.push(south);
    this.enemySpawningAreas.push(west);

    worldMap.push(home);
    worldMap.push(north);
    worldMap.push(east);
    worldMap.push(south);
    worldMap.push(west);
    for (let area of worldMap) {
      home.adjacents.push(area);
      area.adjacents.push(home);
    }

    let northConnection = new Area(0, -700 - 400, 400, 1000, PI / 2);
    let eastConnection = new Area(700 + 400, 0, 400, 1000, 0);
    let southConnection = new Area(0, 700 + 400, 400, 1000, PI / 2);
    let westConnection = new Area(-(700 + 400), 0, 400, 1000, 0);
    let northEast = new Area(760, -760, 400, 1129, PI / 4);
    let southEast = new Area(760, 760, 400, 1129, -PI / 4);
    let southWest = new Area(-760, 760, 400, 1129, PI / 4);
    let northWest = new Area(-760, -760, 400, 1129, -PI / 4);

    northConnection.adjacents.push(northEast);
    northConnection.adjacents.push(northWest);
    eastConnection.adjacents.push(northEast);
    eastConnection.adjacents.push(southEast);
    southConnection.adjacents.push(southEast);
    southConnection.adjacents.push(southWest);
    westConnection.adjacents.push(southWest);
    westConnection.adjacents.push(northWest);
    northConnection.adjacents.push(north);
    southConnection.adjacents.push(south);
    eastConnection.adjacents.push(east);
    westConnection.adjacents.push(west);

    worldMap.push(northConnection);
    worldMap.push(southConnection);
    worldMap.push(westConnection);
    worldMap.push(eastConnection);
    worldMap.push(northEast);
    worldMap.push(northWest);
    worldMap.push(southEast);
    worldMap.push(southWest);

    for (let area of worldMap) {
      for (let neighbour of area.adjacents) {
        if (!neighbour.adjacents.includes(area)) neighbour.adjacents.push(area);
      }
    }

    // this.SpawnEnemy();
  }

  worldMapDraw() {
    for (let area of worldMap) area.draw();
    home.draw();
    activeNest.draw();
    activeNest.update();
  }

  boidSetup() {
    boids = new Flock();
    for (let i = 0; i < this.initialBoidNumber; i++) {
      new Boid(0, 0, boids, home, color(120, 255, 120));
    }
  }

  itemSetup() {
    itemManager = new ItemManager();
    itemManager.spawnPickUps(30);
  }

  /**
   * Update and draw every game elements
   */
  draw() {
    if (DEBUG) {
      background(51);
      for (let snake of snakes) {
        snake.update();
        snake.draw();
      }
      return;
    }

    switch (this.gameState) {
      case this.GAMESTATES.MainMenu: {
        this.drawMainMenu();
        break;
      }

      case this.GAMESTATES.Playing: {
        background(51);
        push();
        translate(-player.position.x, -player.position.y); // shifts the "camera" so the player always stays at the center of the screen
        // draw the world
        push();
        noStroke(); // deletes the strokes to give the impression of one connected area
        this.worldMapDraw();
        pop();
        // player
        player.update();
        player.draw();
        // enemies
        for (let enemy of enemies.elements) {
          enemy.update(boids);
          enemy.draw();
        }
        // items
        // for (let item of itemManager.itemList.elements) {
        //   item.draw();
        // }
        for (let heavyItem of itemManager.heavyItemList.elements) {
          heavyItem.draw();
        }
        // for (let [boid, item] of itemManager.boidItemPairs) {
        //   item.position = boid.position.copy();
        // }
        // boids
        boids.updateDistances(); // update the distances between each boid
        for (let boid of boids.elements) {
          boid.update(boids, enemies);
          boid.draw();
        }
        pop();

        switch (this.state) {
          case this.STATES.Day: {
            this.DayUpdate();
            break;
          }
          case this.STATES.Night: {
            this.NightUpdate();
            break;
          }
        }
        break;
      }

      case this.GAMESTATES.GameOver: {
        this.drawGameOver();
        break;
      }
    }
  }

  drawMainMenu() {
    push();
    background(0);
    if (keyIsPressed) {
      this.EnterGameState(this.GAMESTATES.Playing);
    }
    displayMessage(
      "PRESS ANY KEY TO START",
      0,
      0,
      50,
      color(255, 255, 255),
      true,
    );
    pop();
  }

  drawGameOver() {
    push();
    background(0);
    if (keyIsPressed) {
      this.EnterGameState(this.GAMESTATES.MainMenu);
    }
    displayMessage("GAME OVER", 0, 0, 50, color(255, 255, 255), true);
    pop();
  }

  EnterGameState(state) {
    switch (state) {
      case this.GAMESTATES.Playing: {
        this.setup();
      }

      case this.GAMESTATES.GameOver: {
      }

      case this.GAMESTATES.MainMenu: {
      }
    }

    this.gameState = state;
  }

  DayUpdate() {}

  NightUpdate() {
    // end of night when all enemies are dead and no more enemies spawning
    let enemiesAlive = enemies.elements.length;
    if (this.waveCounter === 0 && enemiesAlive === 0) {
      this.EnterState(this.STATES.Day);
    }

    // enemies stop spawning when the waveCounter reaches 0
    if (this.waveCounter < 1) return;

    this.spawningTimer -= deltaTime;
    if (this.spawningTimer < 0 || enemiesAlive === 0) {
      this.spawningTimer = 5000;
      this.waveCounter -= 1;
      this.SpawnEnemy();
    }
  }

  SpawnEnemy() {
    let area = random(this.enemySpawningAreas);
    let x = random(-area.width / 2, area.width / 2);
    let y = random(0, area.height / 2);

    if (abs(area.rotation) === PI / 2) y *= -1; // handles the east and west area to force y to be in the half that's closest to the center

    let position = createVector(x, y);
    position = area.localToWorld(position);

    new Enemy(enemies, position, 20, 50, 30, color(255, 100, 100));
  }

  EnterState(state) {
    this.state = state;

    switch (state) {
      case this.STATES.Day: {
        debug = "day";
        itemManager.destroyAllItems();
        itemManager.spawnPickUps(30);
        this.enemyNumberNextWave += 2;
        setTimeout(() => {
          this.EnterState(this.STATES.Night);
        }, this.dayDuration);
        break;
      }

      case this.STATES.Night: {
        this.waveCounter = this.enemyNumberNextWave;
        this.spawningInterval -= this.spawningInterval > 2 ? 1 : 0;
        debug = "night";
      }
    }
  }
}
