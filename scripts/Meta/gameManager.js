class GameManager {
  constructor() {
    this.GAMESTATES = {
      MainMenu: 0,
      Playing: 1,
      GameOver: 2,
      Victory: 3,
    };
    this.gameState = this.GAMESTATES.MainMenu;

    this.STATES = {
      Day: 0,
      Night: 1,
    };
    this.state;

    this.dayDuration = 90 * 1000;
    this.dayTimer;

    this.enemySpawningAreas = [];
    this.waveCounter = 2;
    this.spawningTimer = 0;
    this.spawningInterval = 5000;
    this.enemyNumberNextWave = 0;

    this.initialBoidNumber = 1;

    this.startOfNight = 0;
    this.startOfDay = 0;
    this.darknessProgress = 0;
    this.darknessProgressDuration = 20;
    this.maxSize = 30;
  }

  /**
   * Set up every game elements at the begining of the game
   */
  setup() {
    this.worldMapSetup();
    player = new Player(home);
    this.boidSetup();
    this.itemSetup();
    enemies = new Flock();
    clock = new Clock(width / 2 - 100, -height / 2 + 100, 100);
    this.EnterState(this.STATES.Day);
  }

  /* Helper functions for setup */
  worldMapSetup() {
    this.worldMap = [];
    home = new Area(0, 0, 800, 800, 0);
    home.rotation = PI / 4;

    activeNest = new Nest(home, 100);
    // map.push()
    let north = new Area(0, -800, 400, 1000, 0);
    let east = new Area(800, 0, 400, 1000, PI / 2);
    let south = new Area(0, 800, 400, 1000, PI);
    let west = new Area(-800, 0, 400, 1000, -PI / 2);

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

    let northConnection = new Area(0, -700 - 400, 400, 1000, -PI / 2, -1);
    let eastConnection = new Area(700 + 400, 0, 400, 1000, 0, -1);
    let southConnection = new Area(0, 700 + 400, 400, 1000, PI / 2, -1);
    let westConnection = new Area(-(700 + 400), 0, 400, 1000, 0, -1);
    let northEast = new Area(760, -760, 400, 1129, PI / 4, 1);
    let southEast = new Area(760, 760, 400, 1129, -PI / 4, 1);
    let southWest = new Area(-760, 760, 400, 1129, PI / 4, 1);
    let northWest = new Area(-760, -760, 400, 1129, -PI / 4, 1);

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
  }

  worldMapDraw() {
    push();
    shader(groundShader);
    groundShader.setUniform("playerOffset", [
      player.position.x,
      player.position.y,
    ]);
    groundShader.setUniform("uTexture", groundTexture);
    groundShader.setUniform("uTileSize", TILING);
    noStroke();
    for (let area of worldMap) area.draw();
    home.draw();
    pop();

    activeNest.draw();
    activeNest.update();
  }

  boidSetup() {
    boids = new Flock();

    for (let i = 0; i < this.initialBoidNumber; i++) {
      let x = random(-100, 100);
      let y = random(-100, 100);

      let lilGuy = LilGuy.createRandomLilGuy(x, y);

      new Boid(
        x,
        y,
        boids,
        home,
        color(120, 255, 120),
        lilGuy.size,
        lilGuy.size,
        lilGuy,
      );
    }
  }

  itemSetup() {
    itemManager = new ItemManager();
    itemManager.spawnPickUps(10);
    itemManager.spawnTreasureChest();
  }

  /**
   * Update and draw every game elements
   */
  draw() {
    // if (DEBUG) {
    //   background(0);
    //   for (let snake of snakes) {
    //     snake.update();
    //     snake.draw();
    //   }
    //   return;
    // }

    switch (this.gameState) {
      case this.GAMESTATES.MainMenu: {
        this.drawMainMenu();
        break;
      }

      case this.GAMESTATES.Playing: {
        push();
        background(20);
        translate(-player.position.x, -player.position.y); // shifts the "camera" so the player always stays at the center of the screen
        // draw the world
        this.worldMapDraw();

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
            // draw Post Process
            this.DayUpdate();
            break;
          }
          case this.STATES.Night: {
            this.NightUpdate();
            break;
          }
        }

        this.drawDarkness();
        push();
        shader(dayPostProcessShader);
        blendMode(MULTIPLY);
        dayPostProcessShader.setUniform("playerOffset", [
          player.position.x,
          player.position.y,
        ]);

        fill(0);
        rectMode(CENTER);
        rect(0, 0, width + 10, height + 10);
        pop();
        clock.draw();

        break;
      }

      case this.GAMESTATES.GameOver: {
        this.drawGameOver();
        break;
      }

      case this.GAMESTATES.Victory: {
        this.drawVictory();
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
    // background(0);
    if (keyIsDown("Enter")) {
      this.EnterGameState(this.GAMESTATES.MainMenu);
    }
    push();
    fill(25, 25, 25, 10);
    rectMode(CENTER);
    rect(0, 0, 600, 300);
    pop();
    displayMessage(
      "GAME OVER\n Press Enter to restart",
      0,
      0,
      50,
      color(255, 255, 255),
      true,
    );
    pop();
  }

  drawVictory() {
    push();
    // background(0);
    if (keyIsDown("Enter")) {
      this.EnterGameState(this.GAMESTATES.MainMenu);
    }
    fill(25, 25, 25, 10);
    rectMode(CENTER);
    rect(0, 0, 600, 300);
    displayMessage(
      "You won! Congratulations!\n You and all the boids are rich now!\nPress Enter to restart",
      0,
      0,
      50,
      color(255, 255, 255),
      true,
    );
    pop();
  }

  EnterGameState(state) {
    switch (state) {
      case this.GAMESTATES.Playing: {
        this.setup();
      }
    }

    this.gameState = state;
  }

  DayUpdate() {
    this.updateBrightnessProgress();
  }

  NightUpdate() {
    this.updateDarknessProgress();
    debug = this.darknessProgress;
    if (this.darknessProgress < 1) return;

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

  updateDarknessProgress() {
    if (this.darknessProgress === 1) return;
    // time Elapsed since beginning of night in seconds
    let timeElapsed = (millis() - this.startOfNight) / 1000;
    this.darknessProgress = min(
      lerp(0, 1, (timeElapsed / this.darknessProgressDuration) * 1),
      1,
    );
  }

  updateBrightnessProgress() {
    if (this.darknessProgress === 0) return;
    // time Elapsed since beginning of night in seconds
    let timeElapsed = (millis() - this.startOfDay) / 1000;
    this.darknessProgress = max(
      lerp(1, 0, (timeElapsed / this.darknessProgressDuration) * 2),
      0,
    );
  }

  drawDarkness() {
    push();
    shader(nightPostProcessShader);
    blendMode(MULTIPLY);
    nightPostProcessShader.setUniform("playerOffset", [
      player.position.x,
      player.position.y,
    ]);
    nightPostProcessShader.setUniform(
      "progress",
      0.5 - 0.5 * cos(this.darknessProgress * PI),
    );
    fill(0);
    rectMode(CENTER);
    rect(0, 0, width + 10, height + 10);
    pop();
  }

  SpawnEnemy() {
    let area = random(this.enemySpawningAreas);
    let x = random(-area.width / 2, area.width / 2);
    let y = random(0, area.height / 2);

    if (abs(area.rotation) === PI / 2) y *= -1; // handles the east and west area to force y to be in the half that's closest to the center
    let position = createVector(x, y);
    position = area.localToWorld(position);
    console.log("hello");
    let visual = Spider.createRandomSpider(
      position.x,
      position.y,
      this.maxSize,
    );
    new Enemy(visual, enemies, position, 20, 50, 30, color(255, 100, 100));
  }

  SpawnEnemyAtPosition(x, y, isDummy = false) {
    let position = createVector(x, y);
    let visual = Spider.createRandomSpider(x, y);
    new Enemy(
      visual,
      enemies,
      position,
      20,
      50,
      30,
      color(255, 100, 100),
      isDummy,
    );
  }

  EnterState(state) {
    this.state = state;

    switch (state) {
      case this.STATES.Day: {
        this.startOfDay = millis();
        itemManager.destroyAllItems();
        itemManager.spawnPickUps(10);
        this.enemyNumberNextWave += 2;
        this.maxSize += 10;
        this.maxSize = min(100, this.maxSize);
        setTimeout(() => {
          this.EnterState(this.STATES.Night);
        }, this.dayDuration);
        break;
      }

      case this.STATES.Night: {
        this.startOfNight = millis();
        this.darknessProgress = 0;
        this.waveCounter = this.enemyNumberNextWave;
        this.spawningInterval -= this.spawningInterval > 2 ? 1 : 0;
        debug = "night";
      }
    }
  }
}
