/**
 * Molty's Coastal Scuttle - Vertical Tropical Endless Runner
 * Developed with Vanilla JS (ES6+) and HTML5 Canvas.
 * @author Antigravity
 */

"use strict";

const CONFIG = {
    CANVAS_WIDTH: 400,
    CANVAS_HEIGHT: 600,
    GRAVITY: 0.6,
    JUMP_HEIGHT: 40,
    PLAYER_SPEED: 8,
    INITIAL_GAME_SPEED: 4,
    MAX_GAME_SPEED: 12,
    SPEED_INC: 0.001,
    COLORS: {
        SAND: "#F4A460",
        SKY: "#007BA7",
        WAVE: "#7FFFD4",
        LOBSTER: "#FF7F50",
        FOAM: "#FFFFFF"
    }
};

/**
 * Player: Molty the Vertical Scuttler
 */
class Player {
    constructor() {
        this.width = 44;
        this.height = 40;
        this.x = CONFIG.CANVAS_WIDTH / 2 - this.width / 2;
        this.y = CONFIG.CANVAS_HEIGHT - 100;
        this.vx = 0;
        this.isJumping = false;
        this.isDucking = false;
        this.isCrashed = false;
        this.jumpProgress = 0;
        this.controls = { left: false, right: false };
    }

    reset() {
        this.x = CONFIG.CANVAS_WIDTH / 2 - this.width / 2;
        this.vx = 0;
        this.isJumping = false;
        this.isDucking = false;
        this.isCrashed = false;
        this.jumpProgress = 0;
    }

    handleInput(code, isDown) {
        if (code === "ArrowLeft") this.controls.left = isDown;
        if (code === "ArrowRight") this.controls.right = isDown;
        if (isDown && (code === "Space" || code === "ArrowUp")) this.jump();
        if (code === "ArrowDown") this.isDucking = isDown;
    }

    jump() {
        if (!this.isJumping && !this.isCrashed) {
            this.isJumping = true;
            this.jumpProgress = 0;
        }
    }

    update() {
        if (this.isCrashed) return;

        // Horizontal Scuttle
        if (this.controls.left) this.vx = -CONFIG.PLAYER_SPEED;
        else if (this.controls.right) this.vx = CONFIG.PLAYER_SPEED;
        else this.vx *= 0.8; // Friction

        this.x += this.vx;
        this.x = Math.max(0, Math.min(CONFIG.CANVAS_WIDTH - this.width, this.x));

        // Jump physics (Scale for 3D effect)
        if (this.isJumping) {
            this.jumpProgress += 0.05;
            if (this.jumpProgress >= Math.PI) {
                this.isJumping = false;
                this.jumpProgress = 0;
            }
        }
    }

    draw(ctx) {
        ctx.save();
        const scale = this.isJumping ? 1 + Math.sin(this.jumpProgress) * 0.4 : 1;
        const shadowOffset = this.isJumping ? Math.sin(this.jumpProgress) * 20 : 0;
        
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        
        // Shadow
        ctx.fillStyle = "rgba(0,0,0,0.2)";
        ctx.beginPath();
        ctx.ellipse(0, shadowOffset, 20 * scale, 10 * scale, 0, 0, Math.PI * 2);
        ctx.fill();

        // Lobster Body
        ctx.scale(scale, scale);
        ctx.font = "40px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        
        if (this.isCrashed) {
            ctx.fillText("😵", 0, 0);
        } else if (this.isDucking) {
            ctx.fillText("🦞", 0, 10); // Ducked looks lower
        } else {
            // Animated legs effect
            const legWobble = Math.sin(Date.now() / 100) * 5;
            ctx.fillText("🦞", legWobble, 0);
        }
        
        ctx.restore();
    }

    getBounds() {
        // Higher jump means collision with "air" only
        const z = this.isJumping ? Math.sin(this.jumpProgress) * 50 : 0;
        return { x: this.x, y: this.y, width: this.width, height: this.height, z: z };
    }
}

/**
 * Obstacles: Sandcastles/Seagulls falling down
 */
class Obstacle {
    constructor() {
        this.active = false;
    }

    reset(speed) {
        this.x = Math.random() * (CONFIG.CANVAS_WIDTH - 60) + 30;
        this.y = -100;
        this.speed = speed;
        this.active = true;
        this.type = Math.random() > 0.3 ? "ground" : "air"; // Ground = Sandcastle, Air = Gull
        this.emoji = this.type === "ground" ? (Math.random() > 0.5 ? "🏰" : "🐚") : "🐦";
        this.width = 40;
        this.height = 40;
    }

    update() {
        this.y += this.speed;
        if (this.y > CONFIG.CANVAS_HEIGHT) this.active = false;
    }

    draw(ctx) {
        ctx.font = "30px Arial";
        if (this.type === "air") {
            // Shadow for overhead bird
            ctx.fillStyle = "rgba(0,0,0,0.1)";
            ctx.beginPath();
            ctx.ellipse(this.x + 15, this.y + 100, 15, 5, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.fillText(this.emoji, this.x, this.y + 30);
    }

    getBounds() {
        return { x: this.x, y: this.y, width: this.width, height: this.height, type: this.type };
    }
}

/**
 * Background: Vertical Parallax Waves/Sand
 */
class Background {
    constructor() {
        this.offset = 0;
    }

    update(speed) {
        this.offset = (this.offset + speed) % CONFIG.CANVAS_HEIGHT;
    }

    draw(ctx) {
        // Sand Background
        ctx.fillStyle = CONFIG.COLORS.SAND;
        ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

        // Scrolling Texture Lines
        ctx.strokeStyle = "rgba(0,0,0,0.05)";
        ctx.lineWidth = 2;
        for (let i = -1; i < 4; i++) {
            const y = (this.offset + i * 200) % (CONFIG.CANVAS_HEIGHT + 200);
            ctx.beginPath();
            ctx.moveTo(30, y);
            ctx.lineTo(CONFIG.CANVAS_WIDTH - 30, y);
            ctx.stroke();
        }

        // Ocean on the Left
        ctx.fillStyle = CONFIG.COLORS.WAVE;
        ctx.fillRect(0, 0, 40, CONFIG.CANVAS_HEIGHT);
        
        ctx.fillStyle = CONFIG.COLORS.FOAM;
        for (let i = -1; i < 6; i++) {
            const y = (this.offset * 0.5 + i * 120) % (CONFIG.CANVAS_HEIGHT + 120);
            ctx.beginPath();
            ctx.arc(35, y, 15, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

/**
 * Main Game Controller
 */
class Game {
    constructor() {
        this.canvas = document.getElementById("game-canvas");
        this.ctx = this.canvas.getContext("2d");
        this.canvas.width = CONFIG.CANVAS_WIDTH;
        this.canvas.height = CONFIG.CANVAS_HEIGHT;

        this.player = new Player();
        this.background = new Background();
        this.obstacles = Array.from({ length: 10 }, () => new Obstacle());
        
        this.speed = CONFIG.INITIAL_GAME_SPEED;
        this.distance = 0;
        this.highScore = parseInt(localStorage.getItem("molty-high-score-v")) || 0;
        this.isGameOver = false;
        this.isPaused = true;
        this.spawnTimer = 0;

        this.setupEventListeners();
        this.updateUI();
    }

    setupEventListeners() {
        window.addEventListener("keydown", (e) => this.player.handleInput(e.code, true));
        window.addEventListener("keyup", (e) => this.player.handleInput(e.code, false));
        
        document.getElementById("start-button").addEventListener("click", () => this.start());
        document.getElementById("restart-button").addEventListener("click", () => this.reset());
        
        // Start on Space too
        window.addEventListener("keydown", (e) => {
            if (e.code === "Space" && this.isPaused) this.start();
            if (e.code === "Space" && this.isGameOver) this.reset();
        });
    }

    start() {
        if (!this.isGameOver) {
            this.isPaused = false;
            document.getElementById("start-screen").classList.add("hidden");
            this.gameLoop();
        }
    }

    reset() {
        this.isGameOver = false;
        this.isPaused = false;
        this.player.reset();
        this.obstacles.forEach(o => o.active = false);
        this.speed = CONFIG.INITIAL_GAME_SPEED;
        this.distance = 0;
        this.spawnTimer = 0;
        document.getElementById("game-over-screen").classList.add("hidden");
        this.gameLoop();
    }

    gameOver() {
        this.isGameOver = true;
        this.player.isCrashed = true;
        if (this.distance > this.highScore) {
            this.highScore = Math.floor(this.distance);
            localStorage.setItem("molty-high-score-v", this.highScore);
        }
        document.getElementById("final-distance").textContent = `DIST: ${Math.floor(this.distance)}`;
        document.getElementById("game-over-screen").classList.remove("hidden");
        this.updateUI();
    }

    updateUI() {
        document.getElementById("distance-display").textContent = String(Math.floor(this.distance)).padStart(5, '0');
        document.getElementById("high-score-display").textContent = `HI ${String(this.highScore).padStart(5, '0')}`;
    }

    checkCollisions() {
        const p = this.player.getBounds();
        this.obstacles.forEach(o => {
            if (!o.active) return;
            const ob = o.getBounds();
            
            // 2D Box Overlap
            const overlap = (p.x < ob.x + ob.width && p.x + p.width > ob.x &&
                             p.y < ob.y + ob.height && p.y + p.height > ob.y);
            
            if (overlap) {
                if (ob.type === "ground" && p.z < 10) {
                    this.gameOver(); // Ground obstacle hit if not jumping high
                } else if (ob.type === "air" && !this.player.isDucking && p.z < 30) {
                    this.gameOver(); // Bird hit if not ducking or jumping very high into it
                }
            }
        });
    }

    gameLoop() {
        if (this.isPaused || this.isGameOver) return;

        // Update
        this.speed = Math.min(this.speed + CONFIG.SPEED_INC, CONFIG.MAX_GAME_SPEED);
        this.distance += this.speed / 10;
        this.background.update(this.speed);
        this.player.update();
        
        this.spawnTimer += this.speed;
        if (this.spawnTimer > 400 + Math.random() * 500) {
            const obs = this.obstacles.find(o => !o.active);
            if (obs) obs.reset(this.speed);
            this.spawnTimer = 0;
        }

        this.obstacles.forEach(o => { if (o.active) o.update(); });
        this.checkCollisions();
        this.updateUI();

        // Draw
        this.ctx.clearRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
        this.background.draw(this.ctx);
        this.obstacles.forEach(o => { if (o.active) o.draw(this.ctx); });
        this.player.draw(this.ctx);

        requestAnimationFrame(() => this.gameLoop());
    }
}

window.addEventListener("load", () => {
    new Game();
});
