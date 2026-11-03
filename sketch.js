var CANVAS;
var CANVASWIDTH;
var CANVASHEIGHT;
const CANVASOFFSET = 100;

let alignSlider, cohesionSlider, separationSlider, noiseSlider, speedSlider, forceSlider;
let sliders = []

let area
let branch1
let player
let boids
let enemies
let enemy

let customFont
let debug = ""

async function setup() {
    customFont = await loadFont('/assets/Roboto/static/Roboto-Regular.ttf');
    CANVASWIDTH = windowWidth
    CANVASHEIGHT = windowHeight
    CANVAS = createCanvas(CANVASWIDTH, CANVASHEIGHT, WEBGL);
    CANVAS.style('display', 'block');
    createSliders()

    home = new Area(0, 0, 800, 800, 0);
    area = new Area(0, -650, 400, 800, 0) // initial container where all game object live
    
    home.adjacents.push(area)
    area.adjacents.push(home)

    branch1 = area.createBranch(-PI/4, area.height)
    branch2 = area.createBranch(PI/4, area.height )
    branch1.adjacents.push(branch2)
    branch2.adjacents.push(branch1)
    area.spawnPickUp(0, -200)



    // cam.setPosition(0, 0, 0)
    boids = new Flock()
    player = new Player(area)
    enemies = new Flock()

    for (let i = 0; i < 10; i++) {
        new Boid(boids, area, color(123, 255, 255))
        // new Boid(boids, area, color(255, 123, 255))
    }

    // TODO: add a font to assets to be able to print things on the canvas
}

function createSliders() {
    alignSlider = createSlider(0, 20, 20, 0.1)
    cohesionSlider = createSlider(0, 20, 30, 0.1)
    separationSlider = createSlider(0, 30, 30, 0.1)
    noiseSlider = createSlider(0, 30, 15, 0.1)
    speedSlider = createSlider(0, 50, 10, 0.1)
    forceSlider = createSlider(0, 1, 0.2, 0.01)

    sliders.push(alignSlider)
    sliders.push(cohesionSlider)
    sliders.push(separationSlider)
    sliders.push(noiseSlider)
    sliders.push(speedSlider)
    sliders.push(forceSlider)

    let increment = 50

    for (let slider of sliders) {
        slider.position(50, increment)
        increment += 30
    }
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
    displayMessage(debug, width/2 - 500, - height/2 + 200, 50, color(255, 80, 80))
    displaySliderTitles()
}

/**
 * DEBUGGING: press middle mouse button to place a dummy.
 */
function mousePressed(event) {
    debug = event.button
    if (event.button != 1) return false
    if (mouseX < width && mouseX > 0) // spawn an enemy if mouse is in the canvas
        new Enemy(enemies, createVector(mouseX - width/2 + player.position.x, mouseY - height/2 + player.position.y), 15, 1000, 30, color(255, 100, 100), true)
    return false
}

/**
 * Use this to display messages for debugging.
 */
function displayMessage(message, x, y, size, color) {
    push()
    fill(color)
    textSize(size);
    textFont(customFont);
    text(message, x, y);
    pop()
}

/**
 * DEBUGGING: display the titles of the slider.
 */
function displaySliderTitles() {
    push()
    fill(color(8, 8, 8, 50))
    rect(16 - width/2, 16 - height/2, 340, 250, 30)
    pop()
    let messages = ["alignment", "cohesion", "separation", "noise", "speed", "maxForce"]
    for (let i = 0; i < sliders.length; i++) {
        let s = sliders[i];
        let x = s.elt.getBoundingClientRect().right - windowWidth/2 + 10;
        let y = s.elt.getBoundingClientRect().bottom - windowHeight/2 - 2;
        
        displayMessage(messages[i], x, y, 25, color(77, 100, 255))
    }
} 

function windowResized() {
    resizeCanvas(windowWidth, windowHeight)
    CANVASWIDTH = windowWidth
    CANVASHEIGHT = windowHeight 
    var x = (windowWidth - width) / 2;
    var y = (windowHeight - height) / 2;
    CANVAS.position(x, y);
    CANVAS.style('display', 'block')

    for (let slider of sliders) {
    slider.position(30, increment)
    increment += 30
    }
}

function centerCanvas() {
  var x = (windowWidth - width) / 2;
  var y = (windowHeight - height) / 2;
  CANVAS.position(x, y);
}
