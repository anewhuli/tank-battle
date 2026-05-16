const UI = {
    currentScreen: 'menu',
    menuAlpha: 0,
    menuFadeIn: true,
    levelTransition: null,
    notification: null,
    notificationTimer: 0,
    screenShake: 0,
    screenShakeX: 0,
    screenShakeY: 0,
    comboText: null,
    comboTimer: 0,
    menuStars: [],
    menuTanks: [],
    menuBullets: [],

    init() {
        this.currentScreen = 'menu';
        this.menuAlpha = 0;
        this.menuFadeIn = true;
        this.initMenuBackground();
    },

    initMenuBackground() {
        // Create stars
        this.menuStars = [];
        for (let i = 0; i < 100; i++) {
            this.menuStars.push({
                x: Math.random() * Utils.CANVAS_WIDTH,
                y: Math.random() * Utils.CANVAS_HEIGHT,
                size: Math.random() * 2 + 0.5,
                speed: Math.random() * 0.5 + 0.1,
                alpha: Math.random()
            });
        }

        // Create animated tanks for menu
        this.menuTanks = [];
        const colors = ['#4CAF50', '#F44336', '#FF9800', '#2196F3'];
        for (let i = 0; i < 8; i++) {
            this.menuTanks.push({
                x: Math.random() * Utils.CANVAS_WIDTH,
                y: Math.random() * Utils.CANVAS_HEIGHT,
                dir: Math.random() > 0.5 ? 1 : -1,
                speed: Math.random() * 1 + 0.5,
                color: colors[i % colors.length],
                angle: Math.random() * Math.PI * 2,
                size: 15 + Math.random() * 10
            });
        }
    },

    shakeScreen(amount) {
        this.screenShake = amount;
    },

    showNotification(text, duration = 120) {
        this.notification = text;
        this.notificationTimer = duration;
    },

    showCombo(count) {
        this.comboText = `${count}连击！`;
        this.comboTimer = 60;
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

        if (this.screenShake > 0) {
            this.screenShakeX = (Math.random() - 0.5) * this.screenShake;
            this.screenShakeY = (Math.random() - 0.5) * this.screenShake;
            this.screenShake *= 0.9;
            if (this.screenShake < 0.5) this.screenShake = 0;
        } else {
            this.screenShakeX = 0;
            this.screenShakeY = 0;
        }

        if (this.comboTimer > 0) {
            this.comboTimer--;
        }

        // Update menu background
        this.updateMenuBackground();

        if (this.levelTransition) {
            this.levelTransition.timer--;
            if (this.levelTransition.timer <= 0) {
                this.levelTransition = null;
                return 'transition_complete';
            }
        }
        return null;
    },

    updateMenuBackground() {
        // Update stars
        for (const star of this.menuStars) {
            star.y += star.speed;
            star.alpha = 0.5 + Math.sin(Date.now() / 1000 + star.x) * 0.5;
            if (star.y > Utils.CANVAS_HEIGHT) {
                star.y = 0;
                star.x = Math.random() * Utils.CANVAS_WIDTH;
            }
        }

        // Update tanks
        for (const tank of this.menuTanks) {
            tank.x += tank.speed * tank.dir;
            tank.angle += 0.02;
            if (tank.x > Utils.CANVAS_WIDTH + 50) tank.x = -50;
            if (tank.x < -50) tank.x = Utils.CANVAS_WIDTH + 50;
        }
    },

    renderMenu(ctx) {
        // Dark gradient background
        const bgGrad = ctx.createLinearGradient(0, 0, 0, Utils.CANVAS_HEIGHT);
        bgGrad.addColorStop(0, '#0a0a2e');
        bgGrad.addColorStop(0.5, '#1a1a4e');
        bgGrad.addColorStop(1, '#0a0a1e');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, Utils.CANVAS_WIDTH, Utils.CANVAS_HEIGHT);

        // Render stars
        for (const star of this.menuStars) {
            ctx.save();
            ctx.globalAlpha = star.alpha * 0.6;
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            ctx.fill();
            // Glow
            ctx.globalAlpha = star.alpha * 0.2;
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.size * 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Render background tanks (silhouettes)
        ctx.save();
        ctx.globalAlpha = 0.08;
        for (const tank of this.menuTanks) {
            ctx.save();
            ctx.translate(tank.x, tank.y);
            ctx.rotate(tank.angle);
            ctx.fillStyle = tank.color;
            // Tank body
            ctx.fillRect(-tank.size, -tank.size * 0.7, tank.size * 2, tank.size * 1.4);
            // Turret
            ctx.beginPath();
            ctx.arc(0, 0, tank.size * 0.5, 0, Math.PI * 2);
            ctx.fill();
            // Gun
            ctx.fillRect(-3, -tank.size - 10, 6, tank.size);
            ctx.restore();
        }
        ctx.restore();

        // Render grid pattern
        ctx.save();
        ctx.globalAlpha = 0.03;
        ctx.strokeStyle = '#00d4ff';
        ctx.lineWidth = 1;
        for (let x = 0; x < Utils.CANVAS_WIDTH; x += 40) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, Utils.CANVAS_HEIGHT);
            ctx.stroke();
        }
        for (let y = 0; y < Utils.CANVAS_HEIGHT; y += 40) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(Utils.CANVAS_WIDTH, y);
            ctx.stroke();
        }
        ctx.restore();

        // Title area with glow
        ctx.save();
        ctx.globalAlpha = this.menuAlpha;

        // Title glow background
        const titleGrad = ctx.createRadialGradient(
            Utils.CANVAS_WIDTH / 2, 160, 50,
            Utils.CANVAS_WIDTH / 2, 160, 250
        );
        titleGrad.addColorStop(0, 'rgba(0, 212, 255, 0.15)');
        titleGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = titleGrad;
        ctx.fillRect(0, 0, Utils.CANVAS_WIDTH, 350);

        // Main title with 3D effect
        const titleText = '坦克大战';
        ctx.font = 'bold 72px "Press Start 2P", monospace';
        ctx.textAlign = 'center';

        // Title shadow layers
        for (let i = 5; i > 0; i--) {
            ctx.fillStyle = `rgba(0, 0, 0, ${0.3 - i * 0.05})`;
            ctx.fillText(titleText, Utils.CANVAS_WIDTH / 2 + i, 155 + i);
        }

        // Title gradient
        const titleGrad2 = ctx.createLinearGradient(250, 100, 550, 180);
        titleGrad2.addColorStop(0, '#00d4ff');
        titleGrad2.addColorStop(0.3, '#7b2ff7');
        titleGrad2.addColorStop(0.6, '#ff0080');
        titleGrad2.addColorStop(1, '#ffaa00');
        ctx.fillStyle = titleGrad2;
        ctx.fillText(titleText, Utils.CANVAS_WIDTH / 2, 150);

        // Title outline
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 1;
        ctx.strokeText(titleText, Utils.CANVAS_WIDTH / 2, 150);

        // Subtitle
        ctx.font = '20px "Press Start 2P", monospace';
        const subGrad = ctx.createLinearGradient(300, 0, 500, 0);
        subGrad.addColorStop(0, '#00d4ff');
        subGrad.addColorStop(1, '#7b2ff7');
        ctx.fillStyle = subGrad;
        ctx.fillText('TANK BATTLE', Utils.CANVAS_WIDTH / 2, 200);

        // Decorative line
        ctx.strokeStyle = 'rgba(0, 212, 255, 0.3)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(Utils.CANVAS_WIDTH / 2 - 200, 220);
        ctx.lineTo(Utils.CANVAS_WIDTH / 2 + 200, 220);
        ctx.stroke();

        // Version badge
        ctx.font = '10px "Press Start 2P", monospace';
        ctx.fillStyle = '#00d4ff';
        ctx.fillText('v2.0 DELUXE', Utils.CANVAS_WIDTH / 2, 240);

        // Start button with animated glow
        const btnX = Utils.CANVAS_WIDTH / 2 - 140;
        const btnY = 310;
        const btnW = 280;
        const btnH = 60;
        const pulse = Math.sin(Date.now() / 300) * 0.3 + 0.7;

        // Button glow
        ctx.shadowColor = '#00d4ff';
        ctx.shadowBlur = 30 * pulse;
        ctx.fillStyle = 'rgba(0, 212, 255, 0.1)';
        Utils.drawRoundedRect(ctx, btnX - 5, btnY - 5, btnW + 10, btnH + 10, 15);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Button background
        const btnGrad = ctx.createLinearGradient(btnX, btnY, btnX + btnW, btnY + btnH);
        btnGrad.addColorStop(0, 'rgba(0, 212, 255, 0.2)');
        btnGrad.addColorStop(0.5, 'rgba(123, 47, 247, 0.2)');
        btnGrad.addColorStop(1, 'rgba(255, 0, 128, 0.2)');
        ctx.fillStyle = btnGrad;
        Utils.drawRoundedRect(ctx, btnX, btnY, btnW, btnH, 10);
        ctx.fill();

        // Button border
        ctx.strokeStyle = '#00d4ff';
        ctx.lineWidth = 2;
        Utils.drawRoundedRect(ctx, btnX, btnY, btnW, btnH, 10);
        ctx.stroke();

        // Button text
        ctx.font = 'bold 22px "Press Start 2P", monospace';
        ctx.fillStyle = '#fff';
        ctx.shadowColor = '#00d4ff';
        ctx.shadowBlur = 10;
        ctx.fillText('开始游戏', Utils.CANVAS_WIDTH / 2, btnY + 40);
        ctx.shadowBlur = 0;

        // Instructions panel
        const instrY = 420;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        Utils.drawRoundedRect(ctx, Utils.CANVAS_WIDTH / 2 - 250, instrY - 10, 500, 120, 8);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0, 212, 255, 0.2)';
        ctx.lineWidth = 1;
        Utils.drawRoundedRect(ctx, Utils.CANVAS_WIDTH / 2 - 250, instrY - 10, 500, 120, 8);
        ctx.stroke();

        ctx.font = '12px "Press Start 2P", monospace';
        ctx.fillStyle = '#88aacc';
        ctx.fillText('WASD - 移动', Utils.CANVAS_WIDTH / 2, instrY + 20);
        ctx.fillText('鼠标 - 瞄准射击', Utils.CANVAS_WIDTH / 2, instrY + 45);
        ctx.fillText('P - 暂停', Utils.CANVAS_WIDTH / 2, instrY + 70);

        // Flashing "Click to start" text
        const flashAlpha = Math.sin(Date.now() / 500) * 0.3 + 0.7;
        ctx.globalAlpha = flashAlpha;
        ctx.font = '10px "Press Start 2P", monospace';
        ctx.fillStyle = '#ffaa00';
        ctx.fillText('>>> CLICK TO START <<<', Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT - 30);

        ctx.restore();
    },

    renderHUD(ctx, player, level, enemiesLeft, score, lives) {
        // HUD background with gradient
        const hudGrad = ctx.createLinearGradient(0, 0, 0, 50);
        hudGrad.addColorStop(0, 'rgba(0, 0, 0, 0.9)');
        hudGrad.addColorStop(1, 'rgba(0, 0, 0, 0.7)');
        ctx.fillStyle = hudGrad;
        ctx.fillRect(0, 0, Utils.CANVAS_WIDTH, 50);

        // HUD bottom line
        const lineGrad = ctx.createLinearGradient(0, 48, Utils.CANVAS_WIDTH, 48);
        lineGrad.addColorStop(0, 'transparent');
        lineGrad.addColorStop(0.2, '#00d4ff');
        lineGrad.addColorStop(0.5, '#7b2ff7');
        lineGrad.addColorStop(0.8, '#ff0080');
        lineGrad.addColorStop(1, 'transparent');
        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 50);
        ctx.lineTo(Utils.CANVAS_WIDTH, 50);
        ctx.stroke();

        // Health section
        ctx.font = '10px "Press Start 2P", monospace';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#88aacc';
        ctx.fillText('HP', 15, 20);

        // Health bars
        for (let i = 0; i < player.maxHealth; i++) {
            const barX = 50 + i * 22;
            const barY = 10;
            const barW = 18;
            const barH = 14;

            // Background
            ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
            Utils.drawRoundedRect(ctx, barX, barY, barW, barH, 3);
            ctx.fill();

            if (i < player.health) {
                // Health bar gradient
                const hpGrad = ctx.createLinearGradient(barX, barY, barX, barY + barH);
                if (player.health > 2) {
                    hpGrad.addColorStop(0, '#4CAF50');
                    hpGrad.addColorStop(1, '#2E7D32');
                } else if (player.health > 1) {
                    hpGrad.addColorStop(0, '#FF9800');
                    hpGrad.addColorStop(1, '#E65100');
                } else {
                    hpGrad.addColorStop(0, '#F44336');
                    hpGrad.addColorStop(1, '#B71C1C');
                }
                ctx.fillStyle = hpGrad;
                Utils.drawRoundedRect(ctx, barX + 1, barY + 1, barW - 2, barH - 2, 2);
                ctx.fill();

                // Shine
                ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
                ctx.fillRect(barX + 2, barY + 2, barW - 4, barH / 2 - 2);
            }
        }

        // Lives
        ctx.fillStyle = '#ff6b9d';
        ctx.fillText('♥', 50, 40);
        ctx.fillStyle = '#fff';
        ctx.fillText(`x${lives}`, 70, 40);

        // Level indicator
        ctx.textAlign = 'center';
        ctx.font = 'bold 16px "Press Start 2P", monospace';
        const levelGrad = ctx.createLinearGradient(Utils.CANVAS_WIDTH / 2 - 60, 0, Utils.CANVAS_WIDTH / 2 + 60, 0);
        levelGrad.addColorStop(0, '#00d4ff');
        levelGrad.addColorStop(1, '#7b2ff7');
        ctx.fillStyle = levelGrad;
        ctx.fillText(`LEVEL ${level}`, Utils.CANVAS_WIDTH / 2, 32);

        // Enemies counter
        ctx.textAlign = 'right';
        ctx.font = '10px "Press Start 2P", monospace';
        ctx.fillStyle = '#ff4444';
        ctx.fillText('ENEMY', Utils.CANVAS_WIDTH - 130, 20);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px "Press Start 2P", monospace';
        ctx.fillText(`${enemiesLeft}`, Utils.CANVAS_WIDTH - 130, 40);

        // Score
        ctx.font = '10px "Press Start 2P", monospace';
        ctx.fillStyle = '#ffaa00';
        ctx.fillText('SCORE', Utils.CANVAS_WIDTH - 15, 20);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px "Press Start 2P", monospace';
        ctx.fillText(score.toString().padStart(6, '0'), Utils.CANVAS_WIDTH - 15, 40);

        // Powerup indicators
        this.renderPowerupIndicators(ctx, player);

        // Combo text
        if (this.comboTimer > 0) {
            const comboAlpha = this.comboTimer / 60;
            const comboScale = 1 + (1 - comboAlpha) * 0.5;
            ctx.save();
            ctx.globalAlpha = comboAlpha;
            ctx.translate(Utils.CANVAS_WIDTH / 2, 100);
            ctx.scale(comboScale, comboScale);
            ctx.font = 'bold 24px "Press Start 2P", monospace';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ffaa00';
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 4;
            ctx.strokeText(this.comboText, 0, 0);
            ctx.fillText(this.comboText, 0, 0);
            ctx.restore();
        }
    },

    renderPowerupIndicators(ctx, player) {
        const indicators = [];
        if (player.shield > 0) indicators.push({ name: '护盾', color: '#00BCD4', icon: 'S' });
        if (player.speedBoost > 0) indicators.push({ name: '加速', color: '#FF9800', icon: 'V' });
        if (player.firepowerBoost > 0) indicators.push({ name: '火力', color: '#F44336', icon: 'F' });

        for (let i = 0; i < indicators.length; i++) {
            const ind = indicators[i];
            const x = 10 + i * 85;
            const y = 55;
            const w = 75;
            const h = 22;

            ctx.fillStyle = `rgba(${this.hexToRgb(ind.color)}, 0.2)`;
            Utils.drawRoundedRect(ctx, x, y, w, h, 4);
            ctx.fill();
            ctx.strokeStyle = ind.color;
            ctx.lineWidth = 1;
            Utils.drawRoundedRect(ctx, x, y, w, h, 4);
            ctx.stroke();

            ctx.fillStyle = ind.color;
            ctx.font = 'bold 10px "Press Start 2P", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(ind.name, x + w / 2, y + 15);
        }
    },

    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ?
            `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` :
            '255, 255, 255';
    },

    renderLevelTransition(ctx, levelData, levelNum) {
        if (!this.levelTransition) return;

        const progress = 1 - (this.levelTransition.timer / this.levelTransition.duration);
        const fadeAlpha = Math.min(1, progress * 2);

        // Background with pattern
        ctx.fillStyle = '#0a0a2e';
        ctx.globalAlpha = fadeAlpha;
        ctx.fillRect(0, 0, Utils.CANVAS_WIDTH, Utils.CANVAS_HEIGHT);

        // Animated lines
        ctx.save();
        ctx.globalAlpha = fadeAlpha * 0.1;
        for (let i = 0; i < 20; i++) {
            const y = (Date.now() / 20 + i * 30) % Utils.CANVAS_HEIGHT;
            ctx.strokeStyle = '#00d4ff';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(Utils.CANVAS_WIDTH, y);
            ctx.stroke();
        }
        ctx.restore();

        if (progress > 0.2) {
            const textAlpha = Math.min(1, (progress - 0.2) * 3);
            ctx.globalAlpha = textAlpha;

            // Level number with glow
            ctx.save();
            ctx.shadowColor = '#00d4ff';
            ctx.shadowBlur = 30;
            ctx.font = 'bold 48px "Press Start 2P", monospace';
            ctx.textAlign = 'center';
            const levelGrad = ctx.createLinearGradient(
                Utils.CANVAS_WIDTH / 2 - 150, 0,
                Utils.CANVAS_WIDTH / 2 + 150, 0
            );
            levelGrad.addColorStop(0, '#00d4ff');
            levelGrad.addColorStop(1, '#7b2ff7');
            ctx.fillStyle = levelGrad;
            ctx.fillText(`LEVEL ${levelNum}`, Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 - 60);
            ctx.restore();

            // Level name
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 28px "Press Start 2P", monospace';
            ctx.fillText(levelData.name, Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2);

            // Description
            ctx.fillStyle = '#88aacc';
            ctx.font = '14px "Press Start 2P", monospace';
            ctx.fillText(levelData.description, Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 + 50);

            // Loading bar
            const barW = 300;
            const barH = 6;
            const barX = Utils.CANVAS_WIDTH / 2 - barW / 2;
            const barY = Utils.CANVAS_HEIGHT / 2 + 80;

            ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
            Utils.drawRoundedRect(ctx, barX, barY, barW, barH, 3);
            ctx.fill();

            const loadGrad = ctx.createLinearGradient(barX, 0, barX + barW * progress, 0);
            loadGrad.addColorStop(0, '#00d4ff');
            loadGrad.addColorStop(1, '#7b2ff7');
            ctx.fillStyle = loadGrad;
            Utils.drawRoundedRect(ctx, barX, barY, barW * progress, barH, 3);
            ctx.fill();

            ctx.globalAlpha = 1;
        }
    },

    renderPauseScreen(ctx) {
        // Dark overlay with blur effect
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, Utils.CANVAS_WIDTH, Utils.CANVAS_HEIGHT);

        // Pause icon
        ctx.save();
        ctx.translate(Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 - 40);

        // Pause bars
        const barW = 20;
        const barH = 80;
        const gap = 20;

        ctx.fillStyle = '#00d4ff';
        ctx.shadowColor = '#00d4ff';
        ctx.shadowBlur = 20;
        ctx.fillRect(-gap - barW / 2, -barH / 2, barW, barH);
        ctx.fillRect(gap - barW / 2, -barH / 2, barW, barH);
        ctx.restore();

        // Text
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 32px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 + 50);

        ctx.fillStyle = '#88aacc';
        ctx.font = '12px "Press Start 2P", monospace';
        ctx.fillText('按 P 继续游戏', Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 + 90);
    },

    renderGameOver(ctx, score) {
        // Dark overlay
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.fillRect(0, 0, Utils.CANVAS_WIDTH, Utils.CANVAS_HEIGHT);

        // Red glow
        const glowGrad = ctx.createRadialGradient(
            Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 - 50, 50,
            Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 - 50, 300
        );
        glowGrad.addColorStop(0, 'rgba(244, 67, 54, 0.3)');
        glowGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = glowGrad;
        ctx.fillRect(0, 0, Utils.CANVAS_WIDTH, Utils.CANVAS_HEIGHT);

        // Game Over text
        ctx.save();
        ctx.shadowColor = '#F44336';
        ctx.shadowBlur = 30;
        ctx.font = 'bold 56px "Press Start 2P", monospace';
        ctx.textAlign = 'center';

        // Text with gradient
        const goGrad = ctx.createLinearGradient(
            Utils.CANVAS_WIDTH / 2 - 200, 0,
            Utils.CANVAS_WIDTH / 2 + 200, 0
        );
        goGrad.addColorStop(0, '#ff4444');
        goGrad.addColorStop(0.5, '#ff0000');
        goGrad.addColorStop(1, '#cc0000');
        ctx.fillStyle = goGrad;
        ctx.fillText('GAME OVER', Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 - 50);
        ctx.restore();

        // Score
        ctx.fillStyle = '#ffaa00';
        ctx.font = '20px "Press Start 2P", monospace';
        ctx.fillText(`最终分数: ${score}`, Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 + 30);

        // Restart button
        const btnX = Utils.CANVAS_WIDTH / 2 - 120;
        const btnY = Utils.CANVAS_HEIGHT / 2 + 70;
        const btnW = 240;
        const btnH = 50;

        ctx.fillStyle = 'rgba(76, 175, 80, 0.2)';
        Utils.drawRoundedRect(ctx, btnX, btnY, btnW, btnH, 8);
        ctx.fill();
        ctx.strokeStyle = '#4CAF50';
        ctx.lineWidth = 2;
        Utils.drawRoundedRect(ctx, btnX, btnY, btnW, btnH, 8);
        ctx.stroke();

        ctx.fillStyle = '#4CAF50';
        ctx.font = '16px "Press Start 2P", monospace';
        ctx.fillText('重新开始', Utils.CANVAS_WIDTH / 2, btnY + 33);

        // Blinking text
        const flashAlpha = Math.sin(Date.now() / 400) * 0.5 + 0.5;
        ctx.globalAlpha = flashAlpha;
        ctx.fillStyle = '#88aacc';
        ctx.font = '10px "Press Start 2P", monospace';
        ctx.fillText('点击任意位置', Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT - 40);
        ctx.globalAlpha = 1;
    },

    renderVictory(ctx, score) {
        // Dark overlay
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.fillRect(0, 0, Utils.CANVAS_WIDTH, Utils.CANVAS_HEIGHT);

        // Golden glow
        const glowGrad = ctx.createRadialGradient(
            Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 - 80, 50,
            Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 - 80, 300
        );
        glowGrad.addColorStop(0, 'rgba(255, 215, 0, 0.3)');
        glowGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = glowGrad;
        ctx.fillRect(0, 0, Utils.CANVAS_WIDTH, Utils.CANVAS_HEIGHT);

        // Animated sparkles
        const time = Date.now() / 1000;
        for (let i = 0; i < 20; i++) {
            const angle = (time * 0.5 + i * Math.PI / 10) % (Math.PI * 2);
            const radius = 150 + Math.sin(time * 2 + i) * 30;
            const x = Utils.CANVAS_WIDTH / 2 + Math.cos(angle) * radius;
            const y = Utils.CANVAS_HEIGHT / 2 - 80 + Math.sin(angle) * radius * 0.5;
            const size = 3 + Math.sin(time * 3 + i) * 2;

            ctx.save();
            ctx.globalAlpha = 0.5 + Math.sin(time * 4 + i) * 0.3;
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Victory text with animation
        const scale = 1 + Math.sin(time * 3) * 0.05;
        ctx.save();
        ctx.translate(Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 - 80);
        ctx.scale(scale, scale);

        ctx.shadowColor = '#FFD700';
        ctx.shadowBlur = 40;
        ctx.font = 'bold 64px "Press Start 2P", monospace';
        ctx.textAlign = 'center';

        const vicGrad = ctx.createLinearGradient(-200, -30, 200, 30);
        vicGrad.addColorStop(0, '#FFD700');
        vicGrad.addColorStop(0.3, '#FFA000');
        vicGrad.addColorStop(0.7, '#FFD700');
        vicGrad.addColorStop(1, '#FFF176');
        ctx.fillStyle = vicGrad;
        ctx.fillText('胜利！', 0, 0);

        // Outline
        ctx.strokeStyle = '#FF8F00';
        ctx.lineWidth = 2;
        ctx.strokeText('胜利！', 0, 0);

        ctx.restore();

        // Subtitle
        ctx.fillStyle = '#fff';
        ctx.font = '18px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('恭喜通关所有关卡！', Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 + 10);

        // Score
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 24px "Press Start 2P", monospace';
        ctx.fillText(`最终分数: ${score}`, Utils.CANVAS_WIDTH / 2, Utils.CANVAS_HEIGHT / 2 + 60);

        // Restart button
        const btnX = Utils.CANVAS_WIDTH / 2 - 120;
        const btnY = Utils.CANVAS_HEIGHT / 2 + 100;
        const btnW = 240;
        const btnH = 50;

        ctx.fillStyle = 'rgba(0, 212, 255, 0.2)';
        Utils.drawRoundedRect(ctx, btnX, btnY, btnW, btnH, 8);
        ctx.fill();
        ctx.strokeStyle = '#00d4ff';
        ctx.lineWidth = 2;
        Utils.drawRoundedRect(ctx, btnX, btnY, btnW, btnH, 8);
        ctx.stroke();

        ctx.fillStyle = '#00d4ff';
        ctx.font = '16px "Press Start 2P", monospace';
        ctx.fillText('再来一次', Utils.CANVAS_WIDTH / 2, btnY + 33);
    },

    renderNotification(ctx) {
        if (!this.notification) return;

        const alpha = Math.min(1, this.notificationTimer / 30);
        ctx.save();
        ctx.globalAlpha = alpha;

        ctx.font = 'bold 14px "Press Start 2P", monospace';
        const textWidth = ctx.measureText(this.notification).width;
        const boxW = textWidth + 40;
        const boxH = 36;
        const boxX = Utils.CANVAS_WIDTH / 2 - boxW / 2;
        const boxY = 55;

        // Background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        Utils.drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 6);
        ctx.fill();

        // Border
        ctx.strokeStyle = '#00d4ff';
        ctx.lineWidth = 1;
        Utils.drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 6);
        ctx.stroke();

        // Text
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.fillText(this.notification, Utils.CANVAS_WIDTH / 2, boxY + 24);

        ctx.restore();
    },

    renderMinimap(ctx, player, enemies, gameMap) {
        const mapW = 140;
        const mapH = 105;
        const mapX = Utils.CANVAS_WIDTH - mapW - 10;
        const mapY = Utils.CANVAS_HEIGHT - mapH - 10;
        const scaleX = mapW / Utils.CANVAS_WIDTH;
        const scaleY = mapH / Utils.CANVAS_HEIGHT;

        // Background with border
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        Utils.drawRoundedRect(ctx, mapX - 4, mapY - 4, mapW + 8, mapH + 8, 6);
        ctx.fill();

        // Border gradient
        const borderGrad = ctx.createLinearGradient(mapX, mapY, mapX + mapW, mapY + mapH);
        borderGrad.addColorStop(0, '#00d4ff');
        borderGrad.addColorStop(1, '#7b2ff7');
        ctx.strokeStyle = borderGrad;
        ctx.lineWidth = 2;
        Utils.drawRoundedRect(ctx, mapX - 4, mapY - 4, mapW + 8, mapH + 8, 6);
        ctx.stroke();

        // Map content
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
                        tileScaleX + 0.5,
                        tileScaleY + 0.5
                    );
                }
            }
        }

        // Player dot with glow
        if (player && player.active) {
            ctx.save();
            ctx.shadowColor = '#4CAF50';
            ctx.shadowBlur = 5;
            ctx.fillStyle = '#4CAF50';
            ctx.beginPath();
            ctx.arc(
                mapX + player.x * scaleX,
                mapY + player.y * scaleY,
                4, 0, Math.PI * 2
            );
            ctx.fill();
            ctx.restore();
        }

        // Enemy dots
        for (const enemy of enemies) {
            if (enemy.active) {
                ctx.fillStyle = enemy.type === 'boss' ? '#FFD700' : '#F44336';
                ctx.beginPath();
                ctx.arc(
                    mapX + enemy.x * scaleX,
                    mapY + enemy.y * scaleY,
                    enemy.type === 'boss' ? 4 : 2.5,
                    0, Math.PI * 2
                );
                ctx.fill();
            }
        }

        // Minimap label
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(mapX, mapY - 16, 40, 14);
        ctx.fillStyle = '#88aacc';
        ctx.font = '8px "Press Start 2P", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('MAP', mapX + 4, mapY - 5);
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
