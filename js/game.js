const Game = {
    canvas: null,
    ctx: null,
    state: 'menu', // menu, playing, paused, gameover, victory, transition
    player: null,
    enemies: [],
    bullets: [],
    score: 0,
    lives: 3,
    currentLevel: 1,
    keys: {},
    mouse: { x: 0, y: 0, down: false },
    animationId: null,
    enemySpawnQueue: [],
    enemySpawnTimer: 0,
    maxActiveEnemies: 4,
    baseDestroyed: false,

    init() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = Utils.CANVAS_WIDTH;
        this.canvas.height = Utils.CANVAS_HEIGHT;

        // Event listeners
        window.addEventListener('keydown', (e) => this.handleKeyDown(e));
        window.addEventListener('keyup', (e) => this.handleKeyUp(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        this.canvas.addEventListener('click', (e) => this.handleClick(e));

        // Initialize systems
        Levels.init();
        Particles.init();
        Powerups.init();
        AI.init();
        UI.init();

        this.state = 'menu';
        this.gameLoop();
    },

    gameLoop() {
        this.update();
        this.render();
        this.animationId = requestAnimationFrame(() => this.gameLoop());
    },

    update() {
        const uiResult = UI.update();

        switch(this.state) {
            case 'menu':
                break;

            case 'transition':
                if (uiResult === 'transition_complete') {
                    this.startLevel();
                }
                break;

            case 'playing':
                this.updatePlaying();
                break;

            case 'paused':
                break;

            case 'gameover':
            case 'victory':
                break;
        }

        Particles.update();
    },

    updatePlaying() {
        // Update player
        if (this.player && this.player.active) {
            this.updatePlayer();
        }

        // Update enemies
        for (const enemy of this.enemies) {
            if (enemy.active) {
                enemy.update();
                const bullet = AI.update(enemy, this.player, GameMap, this.enemies);
                if (bullet) {
                    this.bullets.push(bullet);
                }
            }
        }

        // Update bullets
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            const result = bullet.update();

            if (result === 'base_hit') {
                this.baseDestroyed = true;
                this.gameOver();
                return;
            }

            if (!bullet.active) {
                this.bullets.splice(i, 1);
                continue;
            }

            // Check bullet collisions
            this.checkBulletCollisions(bullet, i);
        }

        // Update powerups
        Powerups.update(this.enemies);
        if (this.player && this.player.active) {
            const powerup = Powerups.checkCollision(this.player);
            if (powerup) {
                UI.showNotification(`获得: ${powerup.name}`);
                if (powerup.bomb) {
                    this.useBomb();
                }
            }
        }

        // Spawn enemies from queue
        this.enemySpawnTimer++;
        if (this.enemySpawnTimer >= 120 && this.enemySpawnQueue.length > 0) {
            const activeEnemies = this.enemies.filter(e => e.active).length;
            if (activeEnemies < this.maxActiveEnemies) {
                this.spawnNextEnemy();
            }
            this.enemySpawnTimer = 0;
        }

        // Check level completion
        const activeEnemies = this.enemies.filter(e => e.active).length;
        if (activeEnemies === 0 && this.enemySpawnQueue.length === 0) {
            this.levelComplete();
        }
    },

    updatePlayer() {
        let dx = 0, dy = 0;

        if (this.keys['w'] || this.keys['W'] || this.keys['ArrowUp']) dy = -1;
        if (this.keys['s'] || this.keys['S'] || this.keys['ArrowDown']) dy = 1;
        if (this.keys['a'] || this.keys['A'] || this.keys['ArrowLeft']) dx = -1;
        if (this.keys['d'] || this.keys['D'] || this.keys['ArrowRight']) dx = 1;

        this.player.move(dx, dy, GameMap);
        this.player.update();

        // Auto-fire or mouse fire
        if (this.mouse.down) {
            this.updatePlayerAim();
            const bullet = this.player.shoot();
            if (bullet) {
                this.bullets.push(bullet);
            }
        }
    },

    updatePlayerAim() {
        if (!this.player) return;

        const dx = this.mouse.x - this.player.x;
        const dy = this.mouse.y - this.player.y;
        const angle = Math.atan2(dy, dx);

        // Snap to 4 directions
        if (angle > -Math.PI / 4 && angle <= Math.PI / 4) {
            this.player.direction = { x: 1, y: 0 };
        } else if (angle > Math.PI / 4 && angle <= 3 * Math.PI / 4) {
            this.player.direction = { x: 0, y: 1 };
        } else if (angle > -3 * Math.PI / 4 && angle <= -Math.PI / 4) {
            this.player.direction = { x: 0, y: -1 };
        } else {
            this.player.direction = { x: -1, y: 0 };
        }
        this.player.angle = angle;
    },

    checkBulletCollisions(bullet, bulletIndex) {
        // Player bullets hit enemies
        if (bullet.owner === 'player') {
            for (const enemy of this.enemies) {
                if (enemy.active && bullet.checkCollision(enemy)) {
                    const destroyed = enemy.takeDamage(bullet.damage);
                    bullet.active = false;

                    if (destroyed) {
                        this.score += enemy.score;
                        this.comboCount = (this.comboCount || 0) + 1;
                        if (this.comboCount > 1) {
                            UI.showCombo(this.comboCount);
                        }
                        UI.showNotification(`+${enemy.score} 分`);
                        UI.shakeScreen(5);
                        setTimeout(() => { this.comboCount = 0; }, 2000);
                    } else {
                        UI.shakeScreen(2);
                    }
                    break;
                }
            }
        }
        // Enemy bullets hit player
        else if (bullet.owner === 'enemy' && this.player && this.player.active) {
            if (bullet.checkCollision(this.player)) {
                const destroyed = this.player.takeDamage(bullet.damage);
                bullet.active = false;
                UI.shakeScreen(8);

                if (destroyed) {
                    this.lives--;
                    if (this.lives <= 0) {
                        this.gameOver();
                    } else {
                        this.respawnPlayer();
                    }
                }
            }
        }
    },

    useBomb() {
        // Screen flash effect
        UI.shakeScreen(15);

        // Destroy all active enemies
        for (const enemy of this.enemies) {
            if (enemy.active) {
                enemy.active = false;
                this.score += enemy.score;
                Particles.addTankDestruction(enemy.x, enemy.y);
            }
        }

        // Clear enemy bullets
        this.bullets = this.bullets.filter(b => b.owner === 'player');

        // Flash effect
        this.ctx.save();
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        this.ctx.fillRect(0, 0, Utils.CANVAS_WIDTH, Utils.CANVAS_HEIGHT);
        this.ctx.restore();

        Utils.playSound('explosion');
        UI.showNotification('炸弹！全屏清除！');
    },

    spawnNextEnemy() {
        if (this.enemySpawnQueue.length === 0) return;

        const enemyData = this.enemySpawnQueue.shift();
        const spawnX = enemyData.x * Utils.TILE_SIZE + Utils.TILE_SIZE / 2;
        const spawnY = enemyData.y * Utils.TILE_SIZE + Utils.TILE_SIZE / 2;

        const enemy = new Tank(spawnX, spawnY, enemyData.type);
        enemy.invulnerable = 60; // Brief invulnerability on spawn
        this.enemies.push(enemy);

        Particles.addSmoke(spawnX, spawnY);
    },

    startLevel() {
        const levelData = Levels.getCurrentLevel();

        // Initialize map
        GameMap.init(levelData.map);

        // Reset entities
        this.enemies = [];
        this.bullets = [];
        this.enemySpawnQueue = [...levelData.enemies];
        this.enemySpawnTimer = 0;
        this.baseDestroyed = false;

        // Create player
        const spawnX = levelData.playerSpawn.x * Utils.TILE_SIZE + Utils.TILE_SIZE / 2;
        const spawnY = levelData.playerSpawn.y * Utils.TILE_SIZE + Utils.TILE_SIZE / 2;
        this.player = new Tank(spawnX, spawnY, 'player');
        this.player.invulnerable = 120;

        // Reset powerups
        Powerups.init();

        this.state = 'playing';
    },

    levelComplete() {
        Utils.playSound('victory');
        UI.showNotification('关卡完成！');

        if (Levels.nextLevel()) {
            this.currentLevel++;
            setTimeout(() => {
                const levelData = Levels.getCurrentLevel();
                UI.startLevelTransition(levelData, this.currentLevel);
                this.state = 'transition';
            }, 1500);
        } else {
            // Game victory
            setTimeout(() => {
                this.state = 'victory';
            }, 1500);
        }
    },

    gameOver() {
        this.state = 'gameover';
        Utils.playSound('gameover');
    },

    respawnPlayer() {
        const levelData = Levels.getCurrentLevel();
        const spawnX = levelData.playerSpawn.x * Utils.TILE_SIZE + Utils.TILE_SIZE / 2;
        const spawnY = levelData.playerSpawn.y * Utils.TILE_SIZE + Utils.TILE_SIZE / 2;

        this.player = new Tank(spawnX, spawnY, 'player');
        this.player.invulnerable = 120;
        UI.showNotification('重生！');
    },

    render() {
        const ctx = this.ctx;

        // Apply screen shake
        ctx.save();
        if (UI.screenShake > 0) {
            ctx.translate(UI.screenShakeX, UI.screenShakeY);
        }

        // Clear canvas
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(-10, -10, Utils.CANVAS_WIDTH + 20, Utils.CANVAS_HEIGHT + 20);

        switch(this.state) {
            case 'menu':
                UI.renderMenu(ctx);
                break;

            case 'transition':
                const levelData = Levels.getCurrentLevel();
                UI.renderLevelTransition(ctx, levelData, this.currentLevel);
                break;

            case 'playing':
                this.renderGame();
                break;

            case 'paused':
                this.renderGame();
                UI.renderPauseScreen(ctx);
                break;

            case 'gameover':
                this.renderGame();
                UI.renderGameOver(ctx, this.score);
                break;

            case 'victory':
                this.renderGame();
                UI.renderVictory(ctx, this.score);
                break;
        }

        ctx.restore();
    },

    renderGame() {
        // Render map (without grass)
        GameMap.render(this.ctx);

        // Render powerups
        Powerups.render(this.ctx);

        // Render enemies
        for (const enemy of this.enemies) {
            if (enemy.active) {
                enemy.render(this.ctx);
            }
        }

        // Render player
        if (this.player && this.player.active) {
            this.player.render(this.ctx);
        }

        // Render bullets
        for (const bullet of this.bullets) {
            bullet.render(this.ctx);
        }

        // Render grass on top (for hiding effect)
        GameMap.renderGrass(this.ctx);

        // Render particles
        Particles.render(this.ctx);

        // Render HUD
        const activeEnemies = this.enemies.filter(e => e.active).length + this.enemySpawnQueue.length;
        UI.renderHUD(this.ctx, this.player, this.currentLevel, activeEnemies, this.score, this.lives);

        // Render minimap
        UI.renderMinimap(this.ctx, this.player, this.enemies, GameMap);

        // Render notification
        UI.renderNotification(this.ctx);

        // Render crosshair
        if (this.state === 'playing' && this.player && this.player.active) {
            this.renderCrosshair();
        }
    },

    renderCrosshair() {
        const x = this.mouse.x;
        const y = this.mouse.y;
        const time = Date.now() / 1000;
        const pulse = Math.sin(time * 4) * 2;
        const size = 12 + pulse;

        this.ctx.save();

        // Outer glow
        this.ctx.globalAlpha = 0.3;
        this.ctx.strokeStyle = '#FF5722';
        this.ctx.lineWidth = 6;
        this.ctx.beginPath();
        this.ctx.arc(x, y, size + 8, 0, Math.PI * 2);
        this.ctx.stroke();

        // Main circle
        this.ctx.globalAlpha = 0.8;
        this.ctx.strokeStyle = '#FF5722';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.arc(x, y, size, 0, Math.PI * 2);
        this.ctx.stroke();

        // Inner circle
        this.ctx.globalAlpha = 0.5;
        this.ctx.strokeStyle = '#FFAB91';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
        this.ctx.stroke();

        // Cross lines
        this.ctx.globalAlpha = 0.9;
        this.ctx.strokeStyle = '#FF5722';
        this.ctx.lineWidth = 2;
        const gap = 6;
        const lineLen = 10;

        // Top
        this.ctx.beginPath();
        this.ctx.moveTo(x, y - size - lineLen);
        this.ctx.lineTo(x, y - gap);
        this.ctx.stroke();

        // Bottom
        this.ctx.beginPath();
        this.ctx.moveTo(x, y + gap);
        this.ctx.lineTo(x, y + size + lineLen);
        this.ctx.stroke();

        // Left
        this.ctx.beginPath();
        this.ctx.moveTo(x - size - lineLen, y);
        this.ctx.lineTo(x - gap, y);
        this.ctx.stroke();

        // Right
        this.ctx.beginPath();
        this.ctx.moveTo(x + gap, y);
        this.ctx.lineTo(x + size + lineLen, y);
        this.ctx.stroke();

        // Center dot
        this.ctx.globalAlpha = 1;
        this.ctx.fillStyle = '#FF5722';
        this.ctx.beginPath();
        this.ctx.arc(x, y, 2, 0, Math.PI * 2);
        this.ctx.fill();

        // Tick marks
        this.ctx.strokeStyle = '#FFAB91';
        this.ctx.lineWidth = 1;
        for (let i = 0; i < 4; i++) {
            const angle = (i / 4) * Math.PI * 2;
            const innerR = size - 4;
            const outerR = size - 1;
            this.ctx.beginPath();
            this.ctx.moveTo(x + Math.cos(angle) * innerR, y + Math.sin(angle) * innerR);
            this.ctx.lineTo(x + Math.cos(angle) * outerR, y + Math.sin(angle) * outerR);
            this.ctx.stroke();
        }

        this.ctx.restore();
    },

    // Input handlers
    handleKeyDown(e) {
        this.keys[e.key] = true;

        if (e.key === 'p' || e.key === 'P') {
            if (this.state === 'playing') {
                this.state = 'paused';
            } else if (this.state === 'paused') {
                this.state = 'playing';
            }
        }

        if (e.key === ' ' && this.state === 'playing') {
            e.preventDefault();
            // Use bomb if player has one
            // This would need powerup tracking
        }
    },

    handleKeyUp(e) {
        this.keys[e.key] = false;
    },

    handleMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        this.mouse.x = (e.clientX - rect.left) * scaleX;
        this.mouse.y = (e.clientY - rect.top) * scaleY;
    },

    handleMouseDown(e) {
        if (e.button === 0) {
            this.mouse.down = true;
        }
    },

    handleMouseUp(e) {
        if (e.button === 0) {
            this.mouse.down = false;
        }
    },

    handleClick(e) {
        // Initialize audio on first click
        Utils.initAudio();

        if (this.state === 'menu') {
            this.score = 0;
            this.lives = 3;
            this.currentLevel = 1;
            Levels.init();
            Particles.clear();

            const levelData = Levels.getCurrentLevel();
            UI.startLevelTransition(levelData, this.currentLevel);
            this.state = 'transition';
        }
        else if (this.state === 'gameover' || this.state === 'victory') {
            this.state = 'menu';
        }
    },

    start() {
        this.init();
    }
};

// Start the game when page loads
window.addEventListener('load', () => {
    Game.start();
});
