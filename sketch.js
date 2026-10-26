const CANVASWIDTH = 1000;
const CANVASHEIGHT = 1000;
const CANVASOFFSET = 100;
let alignSlider, cohesionSlider, separationSlider, noiseSlider, speedSlider, forceSlider;

let area
let player
let boids
let enemies
let enemy

async function setup() {
    createCanvas(CANVASWIDTH, CANVASHEIGHT, WEBGL);
    area = new Area(0,0,2*CANVASWIDTH-CANVASOFFSET*2,CANVASHEIGHT/2-CANVASOFFSET*2, 0) // initial container where all game object live
    alignSlider = createSlider(0, 20, 20, 0.1)
    cohesionSlider = createSlider(0, 20, 30, 0.1)
    separationSlider = createSlider(0, 30, 30, 0.1)
    noiseSlider = createSlider(0, 30, 15, 0.1)
    speedSlider = createSlider(0, 50, 10, 0.1)
    forceSlider = createSlider(0, 1, 0.2, 0.01)

    // cam.setPosition(0, 0, 0)
    boids = new Flock()
    player = new Player()
    enemies = new Flock()

    for (let i = 0; i < 25; i++) {
        new Boid(boids, area, color(123, 255, 255))
        new Boid(boids, area, color(255, 123, 255))
    }

    // TODO: add a font to assets to be able to print things on the canvas
}

function draw() {
    player.update()
    area.containPlayer(player)

    push()
    translate(-player.position.x, -player.position.y) // shifts the "camera" so the player always stays at the center of the screen
    background(51)
    area.draw()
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
    let localPlayerCoordinates = area.worldToLocal(player.position)
    console.log(localPlayerCoordinates.x, localPlayerCoordinates.y)
    

}

function mouseClicked() {
    if (mouseX < width && mouseX > 0) // spawn an enemy if mouse is in the canvas
        new Enemy(enemies, createVector(mouseX - width/2, mouseY - height/2), 15, 1000, 30, color(255, 100, 100))
}