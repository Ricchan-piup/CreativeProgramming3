// import { Boid } from "./scripts/boid.js"
// import { Enemy } from "./scripts/enemy.js"

const CANVASWIDTH = 1000;
const CANVASHEIGHT = 1000;
const CANVASOFFSET = 100;
let alignSlider, cohesionSlider, separationSlider, noiseSlider, speedSlider, forceSlider;

let player
let boids
let enemies
let enemy

async function setup() {
    createCanvas(CANVASWIDTH, CANVASHEIGHT, WEBGL);
    alignSlider = createSlider(0, 20, 20, 0.1)
    cohesionSlider = createSlider(0, 20, 30, 0.1)
    separationSlider = createSlider(0, 30, 30, 0.1)
    noiseSlider = createSlider(0, 30, 15, 0.1)
    speedSlider = createSlider(0, 50, 10, 0.1)
    forceSlider = createSlider(0, 1, 0.2, 0.01)

    boids = new Flock()
    player = new Player()
    enemies = new Flock()

    for (let i = 0; i < 25; i++) {
        new Boid(boids, color(123, 255, 255))
        new Boid(boids, color(255, 123, 255))
    }
    // boids.push(new Boid(-50, 0, 20, 0))
    // boids.push(new Boid(50, 0, -20, 0))
}

function draw() {
    background(51)
    push()
    stroke(255, 0, 0, 50)
    fill(51)
    rect(-CANVASWIDTH / 2 + CANVASOFFSET, -CANVASHEIGHT / 2 + CANVASOFFSET, CANVASWIDTH - 2 * CANVASOFFSET, CANVASHEIGHT - 2 * CANVASOFFSET)
    pop()

    player.update()
    player.display()

    for (let enemy of enemies.elements) {
        enemy.update(boids)
        enemy.display()
    }


    for (let boid of boids.elements) {
        if (boid != player) {
            boid.update(boids, enemies)
            for (let projectile of boid.projectiles.elements) {
                projectile.update()
                projectile.display()
            }
            boid.display()
        }
    }
}

function mouseClicked() {
    if (mouseX < width && mouseX > 0) // spawn an enemy if mouse is in the canvas
        new Enemy(enemies, createVector(mouseX - width/2, mouseY - height/2), 15, 1000, 30, color(255, 100, 100))
}