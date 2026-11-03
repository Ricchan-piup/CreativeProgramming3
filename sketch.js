const CANVASWIDTH = 1000;
const CANVASHEIGHT = 1000;
const CANVASOFFSET = 100;
let alignSlider, cohesionSlider, separationSlider, noiseSlider, speedSlider, forceSlider;

let area
let branch1
let player
let boids
let enemies
let enemy

let customFont
let message = ""

async function setup() {
    customFont = await loadFont('/assets/Roboto/static/Roboto-Regular.ttf');

    createCanvas(CANVASWIDTH, CANVASHEIGHT, WEBGL);
    home = new Area(0, height -200, width-100, height-100, 0);
    area = new Area(0,0,CANVASWIDTH/2-CANVASOFFSET*2,CANVASHEIGHT-CANVASOFFSET*2, 0) // initial container where all game object live
    
    home.adjacents.push(area)
    area.adjacents.push(home)

    branch1 = area.createBranch(-PI/4, area.height)
    branch2 = area.createBranch(PI/4, area.height )
    branch1.adjacents.push(branch2)
    branch2.adjacents.push(branch1)
    area.spawnPickUp(0, -200)

    alignSlider = createSlider(0, 20, 20, 0.1)
    cohesionSlider = createSlider(0, 20, 30, 0.1)
    separationSlider = createSlider(0, 30, 30, 0.1)
    noiseSlider = createSlider(0, 30, 15, 0.1)
    speedSlider = createSlider(0, 50, 10, 0.1)
    forceSlider = createSlider(0, 1, 0.2, 0.01)

    // cam.setPosition(0, 0, 0)
    boids = new Flock()
    player = new Player(area)
    enemies = new Flock()

    for (let i = 0; i < 25; i++) {
        new Boid(boids, area, color(123, 255, 255))
        new Boid(boids, area, color(255, 123, 255))
    }

    // TODO: add a font to assets to be able to print things on the canvas
}

function draw() {
    // area.rotation =    
    player.update()

    push()
    translate(-player.position.x, -player.position.y) // shifts the "camera" so the player always stays at the center of the screen
    background(51)
    push()
    noStroke()
    home.draw()
    area.draw()
    branch2.draw()
    branch1.draw()

    pop()
    player.display()

    for (let enemy of enemies.elements) {
        enemy.update(boids)
        enemy.display()
    }

    for (let boid of boids.elements) {
        boid.update(boids, enemies)
        for (let projectile of boid.projectiles.elements) {
            projectile.update()
            projectile.display()
        }
        boid.display()
    }
    pop()
    // message = player.position.y
    displayMessage(message, -width/2 + 100, - height/2 + 100)
}

// function mouseClicked() {
//     if (mouseX < width && mouseX > 0) // spawn an enemy if mouse is in the canvas
//         new Enemy(enemies, createVector(mouseX - width/2, mouseY - height/2), 15, 1000, 30, color(255, 100, 100))
// }

function displayMessage(message, x, y) {
    push()
    fill(color(255, 125, 125))
    textSize(30);
    textFont(customFont);
    text(message, x, y);
    pop()
}