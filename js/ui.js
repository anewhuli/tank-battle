const UI = {
    currentScreen: 'menu',
    menuAlpha: 0,
    menuFadeIn: true,
    levelTransition: null,
    notification: null,
    notificationTimer: 0,

    init() {
        this.currentScreen = 'menu';
        this.menuAlpha = 0;
        this.menuFadeIn = true;
    },

    showNotification(text, duration = 120) {
        this.notification = text;
        this.notificationTimer = duration;
    },

    update() {
        if (this.menuFadeIn) {
            this.menuAlpha = Math.min(1, this.menuAlpha + 0.02);
        }

        if (this.notificationTimer > 0) {
            this.notificationTimer--;
            if (this.notificationTimer <= 0) {
                this.notification = null;
            }
        }

        if (this.levelTransition) {
            this.levelTransition.timer--;
            if (this.levelTransition.timer <= 0) {
                this.levelTransition = null;
                return 'transition_complete';
            }
        }
        return null;
    },

    renderMenu(ctx) {
        // Background
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(0, 0, Utils.CANVAS_WIDTH, Utils.CANVAS_HEIGHT);

        // Animated background tanks
        const time = Date.now() / 1000;
        ctx.save();
        ctx.globalAlpha = 0.1;
        for (let i = 0; i < 5; i++) {
            const x = (time * 50 + i * 200) % (Utils.CANVAS_WIDTH + 100) - 50;
            const y = 100 + i * 100;
            this.drawMenuTank(ctx, x, y, i % 2 === 0 ? '#4CAF50' : '#F44336');
        }
        ctx.restore();

        // Title
        ctx.save();
        ctx.globalAlpha = this.menuAlpha;

        // Title shadow
        ctx.fillStyle = '#000';
        ctx.font = 'bold 64px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('坦克大战', Utils.CANVAS_WIDTH / 2 + 3, 183);

        // Title
        const gradient = ctx.createLinearGradient(200, 150, 600, 220);
        gradient.addColorStop(0, '#4CAF50');
        gradient.addColorStop(0.5, '#FFEB3B');
        gradient.addColorStop(1, '#F44336');
        ctx.fillStyle = gradient;
        ctx.fillText('坦克大战', Utils.CANVAS_WIDTH / 2, 180);

        // Subtitle
        ctx.fillStyle = '#888';
        ctx.font = '24px Arial';
        ctx.fillText('TANK BATTLE', Utils.CANVAS_WIDTH / 2, 220);

        // Start button
        const btnX = Utils.CANVAS_WIDTH / 2 - 100;
        const btnY = 320;
        const btnW = 200;
        const btnH = 50;

        // Button glow
        ctx.shadowColor = '#4CAF50';
        ctx.shadowBlur = 20;
        ctx.fillStyle = '#4CAF50';
        Utils.drawRoundedRect(ctx, btnX, btnY, btnW, btnH, 10);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Button text
        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 24px Arial';
        ctx.fillText('开始游戏', Utils.CANVAS_WIDTH / 2, btnY + 32);

        // Instructions
        ctx.fillStyle = '#666';
        ctx.font = '16px Arial';
        ctx.fillText('WASD 移动 | 鼠标瞄准 | 左键射击', Utils.CANVAS_WIDTH / 2, 420);
        ctx.fillText('空格键 使用炸弹 | P 暂停', Utils.CANVAS_WIDTH / 2, 450);

        // Version
        ctx.fillStyle = '#444';
        ctx.font = '12px Arial';
        ctx.fillText('v1.0.0', Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT - 20);

        ctx.restore();
    },

    drawMenuTank(ctx, x, y, color) {
        ctx.fillStyle = color;
        ctx.fillRect(x - 15, y - 15, 30, 30);
        ctx.fillRect(x - 3, y - 25, 6, 20);
        ctx.fillStyle = '#333';
        ctx.fillRect(x - 18, y - 12, 4, 24);
        ctx.fillRect(x + 14, y - 12, 4, 24);
    },

    renderHUD(ctx, player, level, enemiesLeft, score) {
        // HUD background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, Utils.CANVAS_WIDTH, 40);

        // Health
        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('生命:', 10, 26);

        for (let i = 0; i < player.maxHealth; i++) {
            ctx.fillStyle = i < player.health ? '#4CAF50' : '#333';
            ctx.fillRect(50 + i * 20, 14, 16, 16);
            if (i < player.health) {
                ctx.fillStyle = '#81C784';
                ctx.fillRect(52, 16, 6, 6);
            }
        }

        // Level
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`关卡 ${level}`, Utils.CANVAS_WIDTH / 2, 27);

        // Enemies left
        ctx.fillStyle = '#F44336';
        ctx.textAlign = 'right';
        ctx.fillText(`敌人: ${enemiesLeft}`, Utils.CANVAS_WIDTH - 120, 27);

        // Score
        ctx.fillStyle = '#FFEB3B';
        ctx.fillText(`分数: ${score}`, Utils.CANVAS_WIDTH - 10, 27);

        // Powerup indicators
        if (player.shield > 0) {
            ctx.fillStyle = 'rgba(0, 188, 212, 0.3)';
            ctx.fillRect(10, 45, 80, 20);
            ctx.fillStyle = '#00BCD4';
            ctx.font = '12px Arial';
            ctx.textAlign = 'left';
            ctx.fillText('护盾', 15, 59);
        }

        if (player.speedBoost > 0) {
            ctx.fillStyle = 'rgba(255, 152, 0, 0.3)';
            ctx.fillRect(100, 45, 80, 20);
            ctx.fillStyle = '#FF9800';
            ctx.font = '12px Arial';
            ctx.textAlign = 'left';
            ctx.fillText('加速', 105, 59);
        }

        if (player.firepowerBoost > 0) {
            ctx.fillStyle = 'rgba(244, 67, 54, 0.3)';
            ctx.fillRect(190, 45, 80, 20);
            ctx.fillStyle = '#F44336';
            ctx.font = '12px Arial';
            ctx.textAlign = 'left';
            ctx.fillText('火力', 195, 59);
        }
    },

    renderLevelTransition(ctx, levelData, levelNum) {
        if (!this.levelTransition) return;

        const progress = 1 - (this.levelTransition.timer / this.levelTransition.duration);

        // Background fade
        ctx.fillStyle = '#1a1a2e';
        ctx.globalAlpha = Math.min(1, progress * 2);
        ctx.fillRect(0, 0, Utils.CANVAS_WIDTH, Utils.CANVAS_HEIGHT);
        ctx.globalAlpha = 1;

        if (progress > 0.3) {
            const textAlpha = Math.min(1, (progress - 0.3) * 3);
            ctx.globalAlpha = textAlpha;

            // Level number
            ctx.fillStyle = '#FFD700';
            ctx.font = 'bold 48px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(`关卡 ${levelNum}`, Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 - 40);

            // Level name
            ctx.fillStyle = '#FFF';
            ctx.font = '32px Arial';
            ctx.fillText(levelData.name, Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 + 20);

            // Description
            ctx.fillStyle = '#888';
            ctx.font = '18px Arial';
            ctx.fillText(levelData.description, Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 + 60);

            ctx.globalAlpha = 1;
        }
    },

    renderPauseScreen(ctx) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, Utils.CANVAS_WIDTH, Utils.CANVAS_HEIGHT);

        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('暂停', Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 - 20);

        ctx.fillStyle = '#888';
        ctx.font = '20px Arial';
        ctx.fillText('按 P 继续游戏', Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 + 30);
    },

    renderGameOver(ctx, score) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, Utils.CANVAS_WIDTH, Utils.CANVAS_HEIGHT);

        ctx.fillStyle = '#F44336';
        ctx.font = 'bold 56px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('游戏结束', Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 - 50);

        ctx.fillStyle = '#FFD700';
        ctx.font = '28px Arial';
        ctx.fillText(`最终分数: ${score}`, Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 + 10);

        ctx.fillStyle = '#4CAF50';
        ctx.font = '22px Arial';
        ctx.fillText('点击重新开始', Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 + 60);
    },

    renderVictory(ctx, score) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, Utils.CANVAS_WIDTH, Utils.CANVAS_HEIGHT);

        // Animated victory text
        const time = Date.now() / 1000;
        const scale = 1 + Math.sin(time * 3) * 0.1;

        ctx.save();
        ctx.translate(Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 - 60);
        ctx.scale(scale, scale);

        const gradient = ctx.createLinearGradient(-150, -30, 150, 30);
        gradient.addColorStop(0, '#FFD700');
        gradient.addColorStop(0.5, '#FFA000');
        gradient.addColorStop(1, '#FFD700');
        ctx.fillStyle = gradient;
        ctx.font = 'bold 56px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('胜利！', 0, 0);

        ctx.restore();

        ctx.fillStyle = '#FFF';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('恭喜通关所有关卡！', Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 + 20);

        ctx.fillStyle = '#FFD700';
        ctx.font = '28px Arial';
        ctx.fillText(`最终分数: ${score}`, Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 + 60);

        ctx.fillStyle = '#4CAF50';
        ctx.font = '22px Arial';
        ctx.fillText('点击重新开始', Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 + 110);
    },

    renderNotification(ctx) {
        if (!this.notification) return;

        const alpha = Math.min(1, this.notificationTimer / 30);
        ctx.save();
        ctx.globalAlpha = alpha;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        const textWidth = ctx.measureText(this.notification).width;
        Utils.drawRoundedRect(ctx, Utils.CANVAS_WIDTH / 2 - textWidth / 2 - 20, 50, textWidth + 40, 35, 5);
        ctx.fill();

        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(this.notification, Utils.CANVAS_WIDTH / 2, 73);

        ctx.restore();
    },

    renderMinimap(ctx, player, enemies, gameMap) {
        const mapW = 120;
        const mapH = 90;
        const mapX = Utils.CANVAS_WIDTH - mapW - 10;
        const mapY = Utils.CANVAS_HEIGHT - mapH - 10;
        const scaleX = mapW / Utils.CANVAS_WIDTH;
        const scaleY = mapH / Utils.CANVAS_HEIGHT;

        // Background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(mapX - 2, mapY - 2, mapW + 4, mapH + 4);

        // Map border
        ctx.strokeStyle = '#666';
        ctx.lineWidth = 1;
        ctx.strokeRect(mapX - 2, mapY - 2, mapW + 4, mapH + 4);

        // Simplified map
        const tileScaleX = mapW / gameMap.width;
        const tileScaleY = mapH / gameMap.height;

        for (let y = 0; y < gameMap.height; y++) {
            for (let x = 0; x < gameMap.width; x++) {
                const tile = gameMap.getTile(x, y);
                let color = null;

                switch(tile) {
                    case GameMap.BRICK: color = '#5D4037'; break;
                    case GameMap.STEEL: color = '#78909C'; break;
                    case GameMap.WATER: color = '#1565C0'; break;
                    case GameMap.BASE: color = '#FFD700'; break;
                }

                if (color) {
                    ctx.fillStyle = color;
                    ctx.fillRect(
                        mapX + x * tileScaleX,
                        mapY + y * tileScaleY,
                        tileScaleX,
                        tileScaleY
                    );
                }
            }
        }

        // Player dot
        if (player && player.active) {
            ctx.fillStyle = '#4CAF50';
            ctx.beginPath();
            ctx.arc(
                mapX + player.x * scaleX,
                mapY + player.y * scaleY,
                3, 0, Math.PI * 2
            );
            ctx.fill();
        }

        // Enemy dots
        for (const enemy of enemies) {
            if (enemy.active) {
                ctx.fillStyle = enemy.type === 'boss' ? '#FFD700' : '#F44336';
                ctx.beginPath();
                ctx.arc(
                    mapX + enemy.x * scaleX,
                    mapY + enemy.y * scaleY,
                    enemy.type === 'boss' ? 3 : 2,
                    0, Math.PI * 2
                );
                ctx.fill();
            }
        }
    },

    startLevelTransition(levelData, levelNum) {
        this.levelTransition = {
            data: levelData,
            level: levelNum,
            timer: 120,
            duration: 120
        };
    }
};
