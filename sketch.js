const CANVASWIDTH = 800;
const CANVASHEIGHT = 600;
const flock = []

let alignSlider, cohesionSlider, separationSlider, noiseSlider, speedSlider;

let player;

function setup() {
    createCanvas(CANVASWIDTH, CANVASHEIGHT, WEBGL);
    alignSlider = createSlider(0, 50, 1, 1)
    cohesionSlider = createSlider(0, 50, 1, 0.1)
    separationSlider = createSlider(0, 50, 1, 0.1)
    noiseSlider = createSlider(0, 50, 1, 0.1)
    speedSlider = createSlider(0, 50, 1, 0.1)

    player = new Player()

    for (let i = 0; i < 100; i++) {
        flock.push(new Boid())
    }

    flock.push(player)


    // flock.push(new Boid(-50, 0, 20, 0))
    // flock.push(new Boid(50, 0, -20, 0))

}

function draw() {
    background(51);
    player.update()
    player.display()

    for (let boid of flock) {
        if (boid != player) {
            boid.update()
            boid.display()
        }
    }
}
