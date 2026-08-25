let gamestarted = false;
let restartLocked = false;
let coins = 0;
let score = 0;
let highscore = localStorage.getItem("flappyHighscore") || 0;
const flappyCanvas = document.getElementById("flappyCanvas");
const ctx = flappyCanvas.getContext("2d");
let birdY = flappyCanvas.height / 2;
let birdVelocity = 0;
const gravity = 0.5;
const jumpStrength = -10;
const pipeWidth = 50;
const pipeGap = 150;
const pipeSpeed = 2;
const pipeHitboxInset = 6;
function randomPipeY() {
  return Math.random() * (flappyCanvas.height - pipeGap - 100) + 50;
}
document.getElementById("highscore").textContent = highscore;
let pipes = [{ x: flappyCanvas.width, y: randomPipeY() }];
const bgImage = new Image();
bgImage.src = 'Flappy-Assets/background.png'; 
const flappyImage = new Image();
flappyImage.src = 'Flappy-Assets/flappy-Head.png'; 
const pipeImageBottom = new Image();
pipeImageBottom.src = 'Flappy-Assets/pipebottom.png';
const pipeImageTop = new Image();
pipeImageTop.src = 'Flappy-Assets/pipetop.png';

function startGame() {
    if (restartLocked) {
      return;
    }
    gamestarted = true;
    document.getElementById("Main-Menu").classList.add("hidden");
    document.getElementById("score").textContent = score;
    document.getElementById("highscore").textContent = highscore;
    gameloop();
}

let xOffset = 0;
const speed = 2; 
ctx.imageSmoothingEnabled = true;


function animate() {
  const scale = flappyCanvas.height / bgImage.height;
  const scaledWidth = bgImage.width * scale;
  ctx.clearRect(0, 0, flappyCanvas.width, flappyCanvas.height);
  ctx.drawImage(bgImage, 0, 0, scaledWidth, flappyCanvas.height);
  if (bgImage.complete && gamestarted) {
    xOffset -= speed;
    if (xOffset <= -scaledWidth) {
      xOffset = 0;
    }
    ctx.drawImage(bgImage, xOffset, 0, scaledWidth, flappyCanvas.height);
    ctx.drawImage(bgImage, xOffset + scaledWidth, 0, scaledWidth, flappyCanvas.height);
    if (flappyImage.complete && flappyImage.naturalWidth) {
      ctx.drawImage(flappyImage, 50, birdY, 25, 25);
    }

    pipes[0].x -= pipeSpeed;
    if (pipeImageBottom.complete && pipeImageBottom.naturalWidth && pipeImageTop.complete && pipeImageTop.naturalWidth) {
      ctx.drawImage(pipeImageBottom, pipes[0].x, pipes[0].y + pipeGap, pipeWidth, flappyCanvas.height - pipes[0].y - pipeGap);
      ctx.drawImage(pipeImageTop, pipes[0].x, 0, pipeWidth, pipes[0].y);
    }

    if  (pipes[0].x <= -pipeWidth) {
      pipes[0].x = flappyCanvas.width;
      pipes[0].y = randomPipeY();
      pipes[0].scored = false;
    }
  }
  requestAnimationFrame(animate);
}

bgImage.onload = () => {
  
  requestAnimationFrame(animate);
};

function gameloop() {
  if (gamestarted) {
    birdVelocity += gravity;
    birdY += birdVelocity;

    const birdX = 50;
    const birdSize = 25;

    if (birdY + birdSize >= flappyCanvas.height || birdY <= 0) {
      gameOver();
      return;
    }

    const pipeHitboxX = pipes[0].x + pipeHitboxInset;
    const pipeHitboxWidth = pipeWidth - pipeHitboxInset * 2;
    const pipeOverlapsBird = pipeHitboxX < birdX + birdSize && pipeHitboxX + pipeHitboxWidth > birdX;
    const birdMissesGap = birdY < pipes[0].y || birdY + birdSize > pipes[0].y + pipeGap;

    if (pipeOverlapsBird && birdMissesGap) {
      gameOver();
      return;
    }

    if (pipes[0].x + pipeWidth < 50 && !pipes[0].scored) {
      score++;
      coins++;
      pipes[0].scored = true;
    }
  }
  requestAnimationFrame(gameloop);
}

function gameOver() {
  if (gamestarted) {
    gamestarted = false;
    restartLocked = true;
    setTimeout(() => {
      restartLocked = false;
    }, 1000);
    if (score > highscore) {
      highscore = score;
      localStorage.setItem("flappyHighscore", highscore);
    }
    document.getElementById("Main-Menu").classList.remove("hidden");
    document.getElementById("score").textContent = score;
    document.getElementById("highscore").textContent = highscore;
    console.log("Game Over! Your score: " + score);
    birdY = flappyCanvas.height / 2;
    birdVelocity = 0;
    score = 0;
    pipes = [{ x: flappyCanvas.width, y: randomPipeY() }];
    
  }
}
addEventListener("keydown", (event) => {
  if (event.code === "Space" && !gamestarted) {
    startGame();
  }
  if (event.code === "Space" && gamestarted) {
    birdVelocity = jumpStrength;
  }
});
