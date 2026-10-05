const CANVASWIDTH = 1000;
const CANVASHEIGHT = 1000;
const CANVASOFFSET = 100;
let alignSlider, cohesionSlider, separationSlider, noiseSlider, speedSlider, forceSlider;

let player;
let flock;

function setup() {
    createCanvas(CANVASWIDTH, CANVASHEIGHT, WEBGL);
    alignSlider = createSlider(0, 20, 20, 0.1)
    cohesionSlider = createSlider(0, 20, 30, 0.1)
    separationSlider = createSlider(0, 30, 30, 0.1)
    noiseSlider = createSlider(0, 30, 15, 0.1)
    speedSlider = createSlider(0, 50, 10, 0.1)
    forceSlider = createSlider(0, 1, 0.2 , 0.01)

    flock = new Flock()
    player = new Player()

    for (let i = 0; i < 25; i++) {
        flock.addBoid(new Boid(color(123, 255 ,255)))
        flock.addBoid(new Boid(color(255, 123, 255)))
    }

    enemyTest = new Enemy(createVector(0, 0), 20, 15, color(255, 100, 100))
    // flock.push(new Boid(-50, 0, 20, 0))
    // flock.push(new Boid(50, 0, -20, 0))
}

function draw() {
    background(51)
    push()
    stroke(255, 0, 0, 50)
    fill(51)
    rect(-CANVASWIDTH/2+CANVASOFFSET, -CANVASHEIGHT/2+CANVASOFFSET, CANVASWIDTH - 2*CANVASOFFSET, CANVASHEIGHT-2*CANVASOFFSET)
    pop()

    player.update()
    player.display()

    enemyTest.update(flock.boids)
    enemyTest.display()

    for (let boid of flock.boids) {
        if (boid != player) {
            boid.update()
            boid.display()
        }
    }
}
