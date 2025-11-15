const CANVAS_W = 400, CANVAS_H = 600;
const BLOCK_W = 100, BLOCK_H = 50;
const SWING_START_Y = 120, BASE_Y = CANVAS_H - 80;

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const floorDisplay = document.getElementById("floor");
const scoreDisplay = document.getElementById("scoreVal");
const livesPanel = document.getElementById("livesPanel");
const gameOverDiv = document.getElementById("gameOver");
const finalScoreSpan = document.getElementById("finalScore");
const restartBtn = document.getElementById("restartBtn");

let blocks = [];
let swingX = CANVAS_W / 2 - BLOCK_W / 2;
let swingDir = 1, swingSpeed = 3;
let score = 0, lives = 3, currentFloor = 1;
let isDropping = false, dropY = SWING_START_Y, dropX;
let isGameOver = false;

// Draw lives as hearts
function drawLives() {
  let html = "";
  for(let i=0;i<3;i++){
    html += `<span style="color:${i < lives ? "#ff3e46" : "#aaa"}; ">♥</span> `;
  }
  livesPanel.innerHTML = html;
}

// Draw buildings on the canvas
function drawBlocks() {
  blocks.forEach(block=>{
    drawBlock(block.x, block.y, block.w, block.h);
  });
  if(blocks.length === 0){
    // Draw base building with extra height and features for game start
    drawBlock(CANVAS_W/2-BLOCK_W/2, BASE_Y, BLOCK_W, BLOCK_H+32, true);
  }
}

// Draw a block with windows
function drawBlock(x, y, w, h, hasDecorationTop=false){
  // Block
  ctx.save();
  ctx.fillStyle = "#c3461b";
  ctx.strokeStyle = "#b03418";
  ctx.lineWidth = 4;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);

  // Decorate top edge if it's base
  if (hasDecorationTop) {
    // White railing
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x+7, y);
    ctx.lineTo(x+w-7, y);
    ctx.stroke();
  }

  // Windows
  for(let i=0;i<2;i++){
    ctx.fillStyle = "#1292c8";
    ctx.fillRect(x+18 + 50*i, y+17, 28, 20);
    ctx.strokeStyle = "#fff";
    ctx.strokeRect(x+18 + 50*i, y+17, 28, 20);
    // Arched top
    ctx.beginPath();
    ctx.arc(x+32 + 50*i, y+17, 14, Math.PI, 2*Math.PI);
    ctx.fillStyle = "#1292c8";
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.stroke();
  }
  ctx.restore();
}

// Draw city background silhouettes and trees
function drawBackground() {
  // Sky
  ctx.fillStyle = "#cef2fd";
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // Buildings
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = "#99c9db";
  ctx.fillRect(34, CANVAS_H-140, 65, 90);
  ctx.fillRect(280, CANVAS_H-190, 77, 140);
  ctx.fillRect(180, CANVAS_H-160, 60, 110);
  ctx.restore();
  // Trees
  ctx.save();
  ctx.fillStyle = "#a8d89e";
  ctx.beginPath();
  ctx.arc(40, CANVAS_H-32, 30, 0, Math.PI*2);
  ctx.arc(CANVAS_W-40, CANVAS_H-30, 32, 0, Math.PI*2);
  ctx.fill();
  // Ground
  ctx.fillStyle = "#fff7e4";
  ctx.fillRect(0, CANVAS_H-22, CANVAS_W, 22);
  ctx.restore();
}

// Draw swinging crane
function drawCrane(x, y) {
  // Rope
  ctx.save();
  ctx.strokeStyle = "#434344";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(CANVAS_W/2, 0);
  ctx.lineTo(x+BLOCK_W/2, y-20);
  ctx.stroke();
  // Hook
  ctx.fillStyle = "#f0a624";
  ctx.beginPath();
  ctx.arc(x+BLOCK_W/2, y-15, 10, 0, Math.PI*2);
  ctx.fill();
  ctx.restore();
}

// Swing block logic
function updateSwing() {
  swingX += swingDir * swingSpeed;
  if(swingX < 18){ swingX = 18; swingDir = 1; }
  if(swingX > CANVAS_W - BLOCK_W - 18){ swingX = CANVAS_W - BLOCK_W - 18; swingDir = -1; }
}

// Dropping block logic
function updateDrop() {
  dropY += 8;
  let expectY = BASE_Y - BLOCK_H * blocks.length;
  if(dropY >= expectY){
    let prevX = (blocks.length? blocks[blocks.length-1].x : CANVAS_W/2 - BLOCK_W/2);
    if(Math.abs(dropX-prevX) < 40){
      // Success
      blocks.push({x: dropX, y: expectY, w: BLOCK_W, h: BLOCK_H });
      score += 12;
      currentFloor++;
      floorDisplay.textContent = currentFloor + "F";
      scoreDisplay.textContent = score;
      isDropping = false;
      dropY = SWING_START_Y;
      swingX = dropX;
    }else{
      // Fail: lose life
      lives--;
      drawLives();
      isDropping = false;
      dropY = SWING_START_Y;
      if(lives<=0) endGame();
    }
  }
}

// Animation loop
function animate() {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawBackground();
  drawBlocks();

  if(isDropping){
    drawCrane(dropX, dropY);
    drawBlock(dropX, dropY, BLOCK_W, BLOCK_H);
    updateDrop();
  }else if(!isGameOver){
    updateSwing();
    drawCrane(swingX, SWING_START_Y);
    drawBlock(swingX, SWING_START_Y, BLOCK_W, BLOCK_H);
  }

  requestAnimationFrame(animate);
}

// Game over screen
function endGame() {
  isGameOver = true;
  setTimeout(()=>{
    finalScoreSpan.textContent = score;
    gameOverDiv.style.display = "block";
  },300);
}

// Start/restart game
function restartGame() {
  isGameOver = false;
  score = 0; lives = 3; currentFloor = 1;
  blocks = [];
  swingX = CANVAS_W/2 - BLOCK_W/2;
  swingDir = 1; isDropping = false; dropY = SWING_START_Y;
  scoreDisplay.textContent = score;
  floorDisplay.textContent = "1F";
  drawLives();
  gameOverDiv.style.display = "none";
}

// Input handler (space, click)
function inputHandler(e) {
  if (isGameOver || isDropping) return;
  isDropping = true;
  dropX = swingX;
  dropY = SWING_START_Y;
}

// Startup
drawLives();
animate();
window.addEventListener("keydown", e=>{ if(e.code==="Space") inputHandler(); });
canvas.addEventListener("mousedown", inputHandler);
canvas.addEventListener("touchstart", inputHandler);
restartBtn.addEventListener("click", restartGame);