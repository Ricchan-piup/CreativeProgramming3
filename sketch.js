var CANVAS;
var CANVASWIDTH;
var CANVASHEIGHT;

let groundTexture;
let stoneTexture;
let groundShader;
let dayPostProcessShader;
let nightPostProcessShader;

let treeFrame1;
let treeFrame2;

let playerImage1;
let playerImage2;

let treasureFrame1;
let trasureFrame2;

let lilGuyImages = [];

const TILING = 250;

let gameManager;
let clock;

let alignSlider,
  cohesionSlider,
  separationSlider,
  avoidPlayerSlider,
  noiseSlider,
  speedSlider,
  forceSlider,
  fieldOfView;
let sliders = [];

/* The main elements of the game */
let home; // the base that the boids need to defend
let activeNest; // the nest of the boids inside their home
let worldMap = []; // list of areas where the boids can move
let player;
let boids; // flock containing all the boids in the game
let enemies; // flock containing all the nemies in the game
let itemManager; // manages all the items in the game
let customFont;
let debug = "";

const DEBUG = false;
let snakes = [];

async function setup() {
  // initialize the canvas and load the font
  customFont = await loadFont("./assets/Roboto/static/OMORI_GAME.ttf");

  treeFrame1 = await loadImage("./assets/Images/Tree0.png");
  treeFrame2 = await loadImage("./assets/Images/Tree1.png");

  playerImage1 = await loadImage("./assets/Images/player0000.png");
  playerImage2 = await loadImage("./assets/Images/player0001.png");

  treasureFrame1 = await loadImage("./assets/Images/treasure0000.png");
  treasureFrame2 = await loadImage("./assets/Images/treasure0001.png");

  // loads all the lil guys faces in the array
  lilGuyImages = await Promise.all(
    Array.from({ length: 24 }, (_, index) =>
      loadImage(`./assets/Images/frame${String(index).padStart(4, "0")}.png`),
    ),
  );

  groundTexture = await loadImage("./assets/Textures/dirt.png");
  groundShader = await loadShader("./assets/basic.vert", "assets/ground.frag");

  dayPostProcessShader = await loadShader(
    "assets/basic.vert",
    "assets/dayPostPro.frag",
  );
  nightPostProcessShader = await loadShader(
    "assets/basic.vert",
    "assets/nightPostPro.frag",
  );

  CANVASWIDTH = windowWidth;
  CANVASHEIGHT = windowHeight;
  CANVAS = createCanvas(CANVASWIDTH, CANVASHEIGHT, WEBGL);
  CANVAS.style("display", "block");
  // createSliders();

  gameManager = new GameManager();
}

function draw() {
  // DEBUGGING
  gameManager.draw();
  // displaySliderTitles();
  // uncomment this to debug
  // displayMessage(
  //   debug,
  //   width / 2 - 500,
  //   -height / 2 + 200,
  //   15,
  //   color(255, 80, 80),
  // );
}

function createSliders() {
  alignSlider = createSlider(0, 100, 10, 0.1);
  cohesionSlider = createSlider(0, 100, 30, 0.1);
  separationSlider = createSlider(0, 100, 70, 0.1);
  avoidPlayerSlider = createSlider(0, 200, 120, 0.1);
  noiseSlider = createSlider(0, 30, 15, 0.1);
  speedSlider = createSlider(0, 50, 20, 0.1);
  forceSlider = createSlider(0, 1, 0.5, 0.01);
  fieldOfView = createSlider(0, 300, 150, 10);

  sliders.push(alignSlider);
  sliders.push(cohesionSlider);
  sliders.push(separationSlider);
  sliders.push(avoidPlayerSlider);
  sliders.push(noiseSlider);
  sliders.push(speedSlider);
  sliders.push(forceSlider);
  sliders.push(fieldOfView);

  let increment = 50;

  for (let slider of sliders) {
    slider.position(50, increment);
    increment += 30;
  }
}

/**
 * DEBUGGING: press middle mouse button to place a dummy, right button to place an enemy
 */
function mousePressed(event) {
  if (gameManager.gameState != gameManager.GAMESTATES.Playing) return;
  if (event.button === 0) return;

  let x = mouseX - width / 2 + player.position.x;
  let y = mouseY - height / 2 + player.position.y;

  if (event.button === 1) gameManager.SpawnEnemyAtPosition(x, y, false);
  else gameManager.SpawnEnemyAtPosition(x, y, true);
}

/**
 * Use this to display messages for debugging.
 */
function displayMessage(message, x, y, size, color, centered = false) {
  push();
  if (centered) textAlign(CENTER, CENTER);
  fill(color);
  textSize(size);
  textFont(customFont);
  text(message, x, y);
  pop();
}

/**
 * display the titles of the slider.
 */
function displaySliderTitles() {
  push();
  fill(color(8, 8, 8, 90));
  rect(16 - width / 2, 16 - height / 2, 340, 250, 30);
  pop();
  let messages = [
    "alignment",
    "cohesion",
    "separation",
    "avoidPlayer",
    "noise",
    "speed",
    "maxForce",
    "fieldOfView",
  ];
  for (let i = 0; i < sliders.length; i++) {
    let s = sliders[i];
    let x = s.elt.getBoundingClientRect().right - windowWidth / 2 + 10;
    let y = s.elt.getBoundingClientRect().bottom - windowHeight / 2 - 2;
    push();
    displayMessage(messages[i], x, y, 25, color(233, 233, 233));
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  CANVASWIDTH = windowWidth;
  CANVASHEIGHT = windowHeight;
  var x = (windowWidth - width) / 2;
  var y = (windowHeight - height) / 2;
  CANVAS.position(x, y);
  CANVAS.style("display", "block");

  let increment;
  for (let slider of sliders) {
    slider.position(30, increment);
    increment += 30;
  }
}

function centerCanvas() {
  var x = (windowWidth - width) / 2;
  var y = (windowHeight - height) / 2;
  CANVAS.position(x, y);
}
