class Tank {
    constructor(x, y, type = 'player', config = {}) {
        this.x = x;
        this.y = y;
        this.type = type;

        const defaults = this.getDefaults(type);
        const settings = { ...defaults, ...config };

        this.width = settings.width;
        this.height = settings.height;
        this.speed = settings.speed;
        this.health = settings.health;
        this.maxHealth = settings.health;
        this.fireRate = settings.fireRate;
        this.bulletSpeed = settings.bulletSpeed;
        this.bulletDamage = settings.bulletDamage;
        this.color = settings.color;
        this.darkColor = settings.darkColor;
        this.lightColor = settings.lightColor || this.lightenColor(settings.color);
        this.score = settings.score;

        this.direction = { x: 0, y: -1 };
        this.angle = -Math.PI / 2;
        this.fireTimer = 0;
        this.active = true;
        this.invulnerable = 0;
        this.shield = 0;
        this.speedBoost = 0;
        this.firepowerBoost = 0;
        this.isMoving = false;
        this.moveAnimation = 0;
        this.hitFlash = 0;
        this.turretAngle = 0;
        this.engineGlow = 0;
    }

    lightenColor(hex) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgb(${Math.min(255, r + 60)}, ${Math.min(255, g + 60)}, ${Math.min(255, b + 60)})`;
    }

    getDefaults(type) {
        const configs = {
            player: {
                width: 30, height: 30, speed: 2.8, health: 3,
                fireRate: 12, bulletSpeed: 7, bulletDamage: 1,
                color: '#2E7D32', darkColor: '#1B5E20', lightColor: '#4CAF50',
                score: 0
            },
            normal: {
                width: 28, height: 28, speed: 1.5, health: 1,
                fireRate: 60, bulletSpeed: 4, bulletDamage: 1,
                color: '#C62828', darkColor: '#B71C1C', lightColor: '#EF5350',
                score: 100
            },
            fast: {
                width: 24, height: 24, speed: 2.8, health: 1,
                fireRate: 45, bulletSpeed: 5.5, bulletDamage: 1,
                color: '#E65100', darkColor: '#BF360C', lightColor: '#FF9800',
                score: 150
            },
            heavy: {
                width: 34, height: 34, speed: 0.9, health: 3,
                fireRate: 35, bulletSpeed: 3.5, bulletDamage: 2,
                color: '#6A1B9A', darkColor: '#4A148C', lightColor: '#AB47BC',
                score: 200
            },
            boss: {
                width: 44, height: 44, speed: 0.7, health: 10,
                fireRate: 25, bulletSpeed: 4, bulletDamage: 2,
                color: '#D32F2F', darkColor: '#B71C1C', lightColor: '#EF5350',
                score: 500
            }
        };
        return configs[type] || configs.normal;
    }

    update() {
        if (this.fireTimer > 0) this.fireTimer--;
        if (this.invulnerable > 0) this.invulnerable--;
        if (this.shield > 0) this.shield--;
        if (this.speedBoost > 0) this.speedBoost--;
        if (this.firepowerBoost > 0) this.firepowerBoost--;
        if (this.hitFlash > 0) this.hitFlash--;

        if (this.isMoving) {
            this.moveAnimation += 0.15;
            this.engineGlow = Math.min(1, this.engineGlow + 0.1);
        } else {
            this.engineGlow = Math.max(0, this.engineGlow - 0.05);
        }
    }

    move(dx, dy, gameMap) {
        if (dx === 0 && dy === 0) {
            this.isMoving = false;
            return false;
        }

        this.isMoving = true;
        this.direction = { x: dx, y: dy };
        this.angle = Math.atan2(dy, dx);

        const speed = this.speedBoost > 0 ? this.speed * 1.5 : this.speed;
        const newX = this.x + dx * speed;
        const newY = this.y + dy * speed;

        if (this.canMoveTo(newX, newY, gameMap)) {
            this.x = newX;
            this.y = newY;
            return true;
        }

        if (dx !== 0 && this.canMoveTo(newX, this.y, gameMap)) {
            this.x = newX;
            return true;
        }
        if (dy !== 0 && this.canMoveTo(this.x, newY, gameMap)) {
            this.y = newY;
            return true;
        }

        return false;
    }

    canMoveTo(x, y, gameMap) {
        const halfW = this.width / 2;
        const halfH = this.height / 2;

        const corners = [
            { x: x - halfW + 3, y: y - halfH + 3 },
            { x: x + halfW - 3, y: y - halfH + 3 },
            { x: x - halfW + 3, y: y + halfH - 3 },
            { x: x + halfW - 3, y: y + halfH - 3 }
        ];

        for (const corner of corners) {
            const tile = gameMap.pixelToTile(corner.x, corner.y);
            if (gameMap.isSolid(tile.x, tile.y)) {
                return false;
            }
        }

        if (x - halfW < 0 || x + halfW > Utils.CANVAS_WIDTH ||
            y - halfH < 0 || y + halfH > Utils.CANVAS_HEIGHT) {
            return false;
        }

        return true;
    }

    shoot() {
        if (this.fireTimer > 0) return null;

        const rate = this.firepowerBoost > 0 ? this.fireRate / 2 : this.fireRate;
        this.fireTimer = rate;

        const bulletX = this.x + this.direction.x * (this.width / 2 + 6);
        const bulletY = this.y + this.direction.y * (this.height / 2 + 6);

        const speed = this.firepowerBoost > 0 ? this.bulletSpeed * 1.3 : this.bulletSpeed;
        const damage = this.firepowerBoost > 0 ? this.bulletDamage * 2 : this.bulletDamage;

        Utils.playSound('shoot');
        return new Bullet(bulletX, bulletY, this.direction, speed, damage,
            this.type === 'player' ? 'player' : 'enemy');
    }

    takeDamage(amount) {
        if (this.shield > 0 || this.invulnerable > 0) return false;

        this.health -= amount;
        this.hitFlash = 8;

        if (this.health <= 0) {
            this.active = false;
            Particles.addExplosion(this.x, this.y, this.type === 'boss' ? 'large' : 'medium');
            Utils.playSound('explosion');
            return true;
        }

        Particles.addHit(this.x, this.y, this.color);
        Utils.playSound('hit');
        return false;
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        // Hit flash effect
        if (this.hitFlash > 0) {
            ctx.globalAlpha = 0.6 + Math.sin(this.hitFlash * 3) * 0.4;
        }

        const halfW = this.width / 2;
        const halfH = this.height / 2;

        // Shadow
        ctx.save();
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.ellipse(2, 4, halfW + 2, halfH - 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Draw tank body (rotated)
        ctx.save();
        ctx.rotate(this.angle + Math.PI / 2);

        // Engine glow effect
        if (this.engineGlow > 0) {
            ctx.save();
            ctx.globalAlpha = this.engineGlow * 0.4;
            const glowGrad = ctx.createRadialGradient(0, halfH, 0, 0, halfH, 15);
            glowGrad.addColorStop(0, this.lightColor);
            glowGrad.addColorStop(1, 'transparent');
            ctx.fillStyle = glowGrad;
            ctx.fillRect(-10, halfH - 5, 20, 15);
            ctx.restore();
        }

        // Tracks
        this.drawTracks(ctx, halfW, halfH);

        // Tank body
        this.drawBody(ctx, halfW, halfH);

        ctx.restore(); // End body rotation

        // Turret (can rotate independently for player)
        ctx.save();
        if (this.type === 'player') {
            ctx.rotate(this.turretAngle || (this.angle + Math.PI / 2));
        } else {
            ctx.rotate(this.angle + Math.PI / 2);
        }

        // Gun barrel
        this.drawGun(ctx, halfW, halfH);

        // Turret dome
        this.drawTurret(ctx, halfW);

        ctx.restore();

        // Shield effect
        if (this.shield > 0) {
            this.drawShield(ctx);
        }

        // Invulnerability effect
        if (this.invulnerable > 0) {
            this.drawInvulnerability(ctx);
        }

        // Health bar for enemies
        if (this.type !== 'player' && this.maxHealth > 1) {
            this.drawHealthBar(ctx, halfW, halfH);
        }

        // Boss indicator
        if (this.type === 'boss') {
            this.drawBossIndicator(ctx, halfH);
        }

        ctx.restore();
    }

    drawTracks(ctx, halfW, halfH) {
        const trackW = 6;
        const trackH = this.height + 4;

        // Left track
        ctx.fillStyle = '#1a1a1a';
        Utils.drawRoundedRect(ctx, -halfW - trackW + 2, -halfH - 2, trackW, trackH, 2);
        ctx.fill();

        // Right track
        Utils.drawRoundedRect(ctx, halfW - 2, -halfH - 2, trackW, trackH, 2);
        ctx.fill();

        // Track treads
        ctx.fillStyle = '#333';
        const treadSpacing = 6;
        const offset = (this.moveAnimation * 4) % treadSpacing;

        for (let i = 0; i < 8; i++) {
            const y = -halfH + offset + i * treadSpacing;
            if (y >= -halfH - 2 && y <= halfH + 2) {
                ctx.fillRect(-halfW - trackW + 3, y, trackW - 2, 2);
                ctx.fillRect(halfW - 1, y, trackW - 2, 2);
            }
        }

        // Track highlights
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.fillRect(-halfW - trackW + 2, -halfH - 2, 2, trackH);
        ctx.fillRect(halfW + trackW - 4, -halfH - 2, 2, trackH);
    }

    drawBody(ctx, halfW, halfH) {
        // Main body with gradient
        const bodyGrad = ctx.createLinearGradient(-halfW + 4, 0, halfW - 4, 0);
        bodyGrad.addColorStop(0, this.darkColor);
        bodyGrad.addColorStop(0.3, this.color);
        bodyGrad.addColorStop(0.7, this.color);
        bodyGrad.addColorStop(1, this.darkColor);
        ctx.fillStyle = bodyGrad;
        Utils.drawRoundedRect(ctx, -halfW + 4, -halfH + 2, this.width - 8, this.height - 4, 3);
        ctx.fill();

        // Body details - side panels
        ctx.fillStyle = this.darkColor;
        ctx.fillRect(-halfW + 6, -halfH + 4, 4, this.height - 8);
        ctx.fillRect(halfW - 10, -halfH + 4, 4, this.height - 8);

        // Body top highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.fillRect(-halfW + 8, -halfH + 3, this.width - 16, 4);

        // Engine grate (back)
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        for (let i = 0; i < 3; i++) {
            ctx.fillRect(-6 + i * 5, halfH - 8, 3, 5);
        }

        // Side exhausts
        ctx.fillStyle = '#444';
        ctx.fillRect(-halfW + 2, halfH - 10, 5, 6);
        ctx.fillRect(halfW - 7, halfH - 10, 5, 6);

        // Exhaust glow when moving
        if (this.engineGlow > 0) {
            ctx.save();
            ctx.globalAlpha = this.engineGlow * 0.6;
            ctx.fillStyle = '#FF6600';
            ctx.fillRect(-halfW + 3, halfH - 4, 3, 3);
            ctx.fillRect(halfW - 6, halfH - 4, 3, 3);
            ctx.restore();
        }
    }

    drawGun(ctx, halfW, halfH) {
        const gunW = 5;
        const gunLen = halfH + 8;

        // Gun barrel shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(-gunW / 2 + 1, -gunLen + 1, gunW, gunLen);

        // Gun barrel
        const gunGrad = ctx.createLinearGradient(-gunW / 2, 0, gunW / 2, 0);
        gunGrad.addColorStop(0, '#555');
        gunGrad.addColorStop(0.5, '#888');
        gunGrad.addColorStop(1, '#555');
        ctx.fillStyle = gunGrad;
        ctx.fillRect(-gunW / 2, -gunLen, gunW, gunLen);

        // Gun tip
        ctx.fillStyle = '#666';
        ctx.fillRect(-gunW / 2 - 1, -gunLen, gunW + 2, 4);

        // Muzzle
        ctx.fillStyle = '#444';
        ctx.beginPath();
        ctx.arc(0, -gunLen, gunW / 2 + 1, 0, Math.PI * 2);
        ctx.fill();
    }

    drawTurret(ctx, halfW) {
        const turretR = halfW * 0.55;

        // Turret shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.beginPath();
        ctx.arc(1, 1, turretR + 1, 0, Math.PI * 2);
        ctx.fill();

        // Turret base
        const turretGrad = ctx.createRadialGradient(-2, -2, 0, 0, 0, turretR);
        turretGrad.addColorStop(0, this.lightColor);
        turretGrad.addColorStop(0.6, this.color);
        turretGrad.addColorStop(1, this.darkColor);
        ctx.fillStyle = turretGrad;
        ctx.beginPath();
        ctx.arc(0, 0, turretR, 0, Math.PI * 2);
        ctx.fill();

        // Turret ring
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, turretR - 2, 0, Math.PI * 2);
        ctx.stroke();

        // Turret highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.beginPath();
        ctx.arc(-2, -2, turretR * 0.4, 0, Math.PI * 2);
        ctx.fill();

        // Periscope/sight
        ctx.fillStyle = '#333';
        ctx.fillRect(-2, -4, 4, 4);
        ctx.fillStyle = '#4CAF50';
        ctx.fillRect(-1, -3, 2, 2);
    }

    drawShield(ctx) {
        const time = Date.now() / 100;
        const radius = this.width / 2 + 8;

        ctx.save();
        ctx.globalAlpha = 0.3 + Math.sin(time) * 0.15;

        // Shield glow
        const shieldGrad = ctx.createRadialGradient(0, 0, radius - 5, 0, 0, radius + 5);
        shieldGrad.addColorStop(0, 'transparent');
        shieldGrad.addColorStop(0.5, Utils.COLORS.SHIELD);
        shieldGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = shieldGrad;
        ctx.beginPath();
        ctx.arc(0, 0, radius + 5, 0, Math.PI * 2);
        ctx.fill();

        // Shield border
        ctx.strokeStyle = Utils.COLORS.SHIELD;
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 4]);
        ctx.lineDashOffset = time * 2;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.restore();
    }

    drawInvulnerability(ctx) {
        const radius = this.width / 2 + 5;
        const time = Date.now() / 150;

        ctx.save();
        ctx.globalAlpha = 0.2 + Math.sin(time) * 0.1;
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 8]);
        ctx.lineDashOffset = time * 3;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    drawHealthBar(ctx, halfW, halfH) {
        const barW = this.width + 8;
        const barH = 5;
        const barX = -barW / 2;
        const barY = -halfH - 12;

        // Background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        Utils.drawRoundedRect(ctx, barX - 1, barY - 1, barW + 2, barH + 2, 2);
        ctx.fill();

        // Health bar
        const healthPercent = this.health / this.maxHealth;
        let hpColor;
        if (healthPercent > 0.6) hpColor = '#4CAF50';
        else if (healthPercent > 0.3) hpColor = '#FF9800';
        else hpColor = '#F44336';

        ctx.fillStyle = hpColor;
        Utils.drawRoundedRect(ctx, barX, barY, barW * healthPercent, barH, 2);
        ctx.fill();

        // Shine
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(barX + 1, barY, barW * healthPercent - 2, barH / 2);
    }

    drawBossIndicator(ctx, halfH) {
        const time = Date.now() / 500;
        const y = -halfH - 20;

        ctx.save();
        ctx.font = 'bold 10px "Press Start 2P", monospace';
        ctx.textAlign = 'center';

        // Glow
        ctx.shadowColor = '#FFD700';
        ctx.shadowBlur = 10;

        // Text with pulse
        ctx.fillStyle = '#FFD700';
        ctx.globalAlpha = 0.7 + Math.sin(time) * 0.3;
        ctx.fillText('BOSS', 0, y);

        ctx.restore();
    }

    getBounds() {
        return {
            x: this.x - this.width / 2,
            y: this.y - this.height / 2,
            width: this.width,
            height: this.height
        };
    }

    collidesWith(other) {
        return Utils.rectCollision(this.getBounds(), other.getBounds());
    }
}
