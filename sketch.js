const CANVASWIDTH = 800;
const CANVASHEIGHT = 600;
const flock = []

function setup() {
    createCanvas(CANVASWIDTH, CANVASHEIGHT, WEBGL);

    for (let i = 0; i < 100; i++) {
        flock.push(new Boid())
    }
}

function draw() {
    background(51);
    for (let boid of flock) {
        boid.update()
        boid.display()
    }
}
