let gamestarted = false;
let restartLocked = false;
let coins = 0;
let score = 0;
let highscore = localStorage.getItem("flappyHighscore") || 0;
const flappyCanvas = document.getElementById("flappyCanvas");
const ctx = flappyCanvas.getContext("2d");
let birdY = flappyCanvas.height / 2;
let birdVelocity = 0;
const gravity = 0.6;
const jumpStrength = -10;
const pipeWidth = 100;
const pipeGap = 200;
const pipeSpeed = 3;
const pipeHitboxInset = 6;
function randomPipeY() {
  return Math.random() * (flappyCanvas.height - pipeGap - 100) + 50;
}

function createPipe(x = flappyCanvas.width) {
  return { x, y: randomPipeY(), scored: false };
}

document.getElementById("highscore").textContent = highscore;
let pipes = [createPipe(flappyCanvas.width)];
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
    document.getElementById("ingame-score").textContent = score;
    gameloop();
}

let xOffset = 0;
const speed = 5; 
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
      ctx.drawImage(flappyImage, 50, birdY, 50, 50);
    }

    const rightmostPipe = pipes[pipes.length - 1];
    if (rightmostPipe.x <= flappyCanvas.width - pipeWidth) {
      pipes.push(createPipe(rightmostPipe.x + pipeWidth + 200));
    }

    pipes.forEach((pipe) => {
      pipe.x -= pipeSpeed;
    });

    pipes = pipes.filter((pipe) => pipe.x + pipeWidth > -10);

    if (pipeImageBottom.complete && pipeImageBottom.naturalWidth && pipeImageTop.complete && pipeImageTop.naturalWidth) {
      pipes.forEach((pipe) => {
        ctx.drawImage(pipeImageBottom, pipe.x, pipe.y + pipeGap, pipeWidth, flappyCanvas.height - pipe.y - pipeGap);
        ctx.drawImage(pipeImageTop, pipe.x, 0, pipeWidth, pipe.y);
      });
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
    const birdSize = 45;

    if (birdY + birdSize >= flappyCanvas.height || birdY <= 0) {
      gameOver();
      return;
    }

    for (const pipe of pipes) {
      const pipeHitboxX = pipe.x + pipeHitboxInset;
      const pipeHitboxWidth = pipeWidth - pipeHitboxInset * 2;
      const pipeOverlapsBird = pipeHitboxX < birdX + birdSize && pipeHitboxX + pipeHitboxWidth > birdX;
      const birdMissesGap = birdY < pipe.y || birdY + birdSize > pipe.y + pipeGap;

      if (pipeOverlapsBird && birdMissesGap) {
        gameOver();
        return;
      }

      if (pipe.x + pipeWidth < 50 && !pipe.scored) {
        score++;
        coins++;
        document.getElementById("ingame-score").textContent = score;
        pipe.scored = true;
      }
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
    pipes = [createPipe(flappyCanvas.width)];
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
