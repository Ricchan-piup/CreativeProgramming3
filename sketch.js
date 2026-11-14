var CANVAS;
var CANVASWIDTH;
var CANVASHEIGHT;
const CANVASOFFSET = 100;

let alignSlider, cohesionSlider, separationSlider,avoidPlayerSlider, noiseSlider, speedSlider, forceSlider;
let sliders = []

let nest
let area
let branch1
let player
let boids // flock containing all the boids in the game
let enemies // flock containing all the nemies in the game
let enemy 
let items
let itemManager // flock containing all the items in the game

let customFont
let debug = ""

const DEBUG = false;
let snakes = [];

async function setup() {
    
    // initialize the canvas and load the font
    customFont = await loadFont('./assets/Roboto/static/Roboto-Regular.ttf');
    CANVASWIDTH = windowWidth
    CANVASHEIGHT = windowHeight
    CANVAS = createCanvas(CANVASWIDTH, CANVASHEIGHT, WEBGL);
    CANVAS.style('display', 'block');

    if (DEBUG) {
        for (let i = 0; i < 3; i++) 
            {
            snakes.push(new snakeEnemy(300))
            snakes[i].setup()
       }
       return
    };

    createSliders()

    home = new Area(0, 0, 800, 800, 0);
    home.rotation = PI/4

    nest = new Nest(home)

    area = new Area(0, -650, 400, 800, 0) // initial container where all game object live
    home.adjacents.push(area)
    area.adjacents.push(home)
    branch1 = area.createBranch(-PI/4, area.height)
    branch2 = area.createBranch(PI/4, area.height )
    branch1.adjacents.push(branch2)
    branch2.adjacents.push(branch1)

    boids = new Flock()
    player = new Player(area)
    enemies = new Flock()
    items = new Flock()
    itemManager = new Map()
    for (let i = 0; i < 10; i++) {
        items.addElement(home.spawnPickUp(random(-150, -250), random(-150, -250), color(random(0,255), random(0,255), random(0,255))), null)
    }


    for (let i = 0; i < 1; i++) {
        new Boid(0, 0, boids, area, color(120, 255, 120))
    }
}

function draw() {
    background(51)

    if (DEBUG) {
        for (let snake of snakes)
        {snake.update()
        snake.draw()}
        return
    }
    
    push()
    translate(-player.position.x, -player.position.y) // shifts the "camera" so the player always stays at the center of the screen
    background(51)

    // environment
    push()
    noStroke()
    home.draw()
    nest.draw()
    nest.update()
    area.draw()
    branch2.draw()
    branch1.draw()
    pop()

    // player
    player.update()
    player.draw()

    // enemies
    for (let enemy of enemies.elements) {
        enemy.update(boids)
        enemy.draw()
    }

    for (let [key, value] of itemManager) {
        value.position = key.position.copy()
    }

    for (let item of items.elements) {
        item.draw()
    }

    for (let boid of boids.elements) {
        boid.update(boids, enemies)
        boid.draw()
    }
    pop()

    // DEBUGGING
    displayMessage(debug, width/2 - 500, - height/2 + 200, 15, color(255, 80, 80))
    displaySliderTitles()
}


function createSliders() {
    alignSlider = createSlider(0, 100, 10, 0.1)
    cohesionSlider = createSlider(0, 100, 30, 0.1)
    separationSlider = createSlider(0, 100, 70, 0.1)
    avoidPlayerSlider = createSlider(0, 100, 50, 0.1)
    noiseSlider = createSlider(0, 30, 15, 0.1)
    speedSlider = createSlider(0, 50, 20, 0.1)
    forceSlider = createSlider(0, 1, 0.5, 0.01)

    sliders.push(alignSlider)
    sliders.push(cohesionSlider)
    sliders.push(separationSlider)
    sliders.push(avoidPlayerSlider)
    sliders.push(noiseSlider)
    sliders.push(speedSlider)
    sliders.push(forceSlider)

    let increment = 50

    for (let slider of sliders) {
        slider.position(50, increment)
        increment += 30
    }
}

/**
 * DEBUGGING: press middle mouse button to place a dummy, right button to place an enemy
 */
function mousePressed(event) {
    debug = event.button
    if (event.button === 0) return 
    else if (event.button === 1) // spawn an enemy if mouse is in the canvas
        new Enemy(enemies, createVector(mouseX - width/2 + player.position.x, mouseY - height/2 + player.position.y), 15, 1000, 30, color(255, 100, 100), true)
    else {
        new Enemy(enemies, createVector(mouseX - width/2 + player.position.x, mouseY - height/2 + player.position.y), 15, 50, 30, color(255, 100, 100), false)
    }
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
    fill(color(8, 8, 8, 90))
    rect(16 - width/2, 16 - height/2, 340, 250, 30)
    pop()
    let messages = ["alignment", "cohesion", "separation", "avoidPlayer", "noise", "speed", "maxForce"]
    for (let i = 0; i < sliders.length; i++) {
        let s = sliders[i];
        let x = s.elt.getBoundingClientRect().right - windowWidth/2 + 10;
        let y = s.elt.getBoundingClientRect().bottom - windowHeight/2 - 2;
        push()
        displayMessage(messages[i], x, y, 25, color(233, 233, 233))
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

    let increment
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
