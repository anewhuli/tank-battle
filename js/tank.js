class Tank {
    constructor(x, y, type = 'player', config = {}) {
        this.x = x;
        this.y = y;
        this.type = type;

        // Default config based on type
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
        this.score = settings.score;

        this.direction = { x: 0, y: -1 }; // Facing up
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
    }

    getDefaults(type) {
        const configs = {
            player: {
                width: 28,
                height: 28,
                speed: 2.5,
                health: 3,
                fireRate: 15,
                bulletSpeed: 6,
                bulletDamage: 1,
                color: Utils.COLORS.PLAYER,
                darkColor: Utils.COLORS.PLAYER_DARK,
                score: 0
            },
            normal: {
                width: 28,
                height: 28,
                speed: 1.5,
                health: 1,
                fireRate: 60,
                bulletSpeed: 4,
                bulletDamage: 1,
                color: Utils.COLORS.ENEMY,
                darkColor: Utils.COLORS.ENEMY_DARK,
                score: 100
            },
            fast: {
                width: 24,
                height: 24,
                speed: 2.5,
                health: 1,
                fireRate: 45,
                bulletSpeed: 5,
                bulletDamage: 1,
                color: Utils.COLORS.ENEMY_FAST,
                darkColor: '#E65100',
                score: 150
            },
            heavy: {
                width: 32,
                height: 32,
                speed: 1,
                health: 3,
                fireRate: 40,
                bulletSpeed: 3.5,
                bulletDamage: 2,
                color: Utils.COLORS.ENEMY_HEAVY,
                darkColor: '#6A1B9A',
                score: 200
            },
            boss: {
                width: 40,
                height: 40,
                speed: 0.8,
                health: 10,
                fireRate: 30,
                bulletSpeed: 4,
                bulletDamage: 2,
                color: Utils.COLORS.ENEMY_BOSS,
                darkColor: '#B71C1C',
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
            this.moveAnimation += 0.2;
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

        // Check collision with map
        if (this.canMoveTo(newX, newY, gameMap)) {
            this.x = newX;
            this.y = newY;
            return true;
        }

        // Try sliding along walls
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

        // Check corners
        const corners = [
            { x: x - halfW + 2, y: y - halfH + 2 },
            { x: x + halfW - 2, y: y - halfH + 2 },
            { x: x - halfW + 2, y: y + halfH - 2 },
            { x: x + halfW - 2, y: y + halfH - 2 }
        ];

        for (const corner of corners) {
            const tile = gameMap.pixelToTile(corner.x, corner.y);
            if (gameMap.isSolid(tile.x, tile.y)) {
                return false;
            }
        }

        // Check canvas bounds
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

        const bulletX = this.x + this.direction.x * (this.width / 2 + 5);
        const bulletY = this.y + this.direction.y * (this.height / 2 + 5);

        const speed = this.firepowerBoost > 0 ? this.bulletSpeed * 1.3 : this.bulletSpeed;
        const damage = this.firepowerBoost > 0 ? this.bulletDamage * 2 : this.bulletDamage;

        Utils.playSound('shoot');
        return new Bullet(bulletX, this.y + this.direction.y * (this.height / 2 + 5),
            this.direction, speed, damage, this.type === 'player' ? 'player' : 'enemy');
    }

    takeDamage(amount) {
        if (this.shield > 0 || this.invulnerable > 0) return false;

        this.health -= amount;
        this.hitFlash = 5;

        if (this.health <= 0) {
            this.active = false;
            Particles.addExplosion(this.x, this.y, this.type === 'boss' ? 'large' : 'medium');
            Utils.playSound('explosion');
            return true; // Destroyed
        }

        Particles.addHit(this.x, this.y, this.color);
        Utils.playSound('hit');
        return false;
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle + Math.PI / 2);

        // Hit flash effect
        if (this.hitFlash > 0) {
            ctx.globalAlpha = 0.5 + Math.sin(this.hitFlash * 2) * 0.5;
        }

        // Shield effect
        if (this.shield > 0) {
            ctx.strokeStyle = Utils.COLORS.SHIELD;
            ctx.lineWidth = 3;
            ctx.globalAlpha = 0.5 + Math.sin(Date.now() / 100) * 0.3;
            ctx.beginPath();
            ctx.arc(0, 0, this.width / 2 + 5, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
        }

        // Tank body
        const halfW = this.width / 2;
        const halfH = this.height / 2;

        // Tracks
        ctx.fillStyle = this.darkColor;
        ctx.fillRect(-halfW - 2, -halfH, 4, this.height);
        ctx.fillRect(halfW - 2, -halfH, 4, this.height);

        // Track treads
        ctx.fillStyle = this.color;
        for (let i = 0; i < 4; i++) {
            const treadY = -halfH + (this.height / 4) * i + (this.moveAnimation * 3) % (this.height / 4);
            ctx.fillRect(-halfW - 2, treadY, 4, 2);
            ctx.fillRect(halfW - 2, treadY, 4, 2);
        }

        // Body
        ctx.fillStyle = this.color;
        ctx.fillRect(-halfW + 2, -halfH + 2, this.width - 4, this.height - 4);

        // Body detail
        ctx.fillStyle = this.darkColor;
        ctx.fillRect(-halfW + 6, -halfH + 6, this.width - 12, this.height - 12);

        // Turret
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, halfW * 0.6, 0, Math.PI * 2);
        ctx.fill();

        // Gun barrel
        ctx.fillStyle = this.darkColor;
        ctx.fillRect(-3, -halfH - 4, 6, halfH + 4);

        // Health bar (for enemies)
        if (this.type !== 'player' && this.maxHealth > 1) {
            ctx.rotate(-(this.angle + Math.PI / 2)); // Unrotate for health bar
            const barWidth = this.width + 4;
            const barHeight = 4;
            const barX = -barWidth / 2;
            const barY = -halfH - 10;

            // Background
            ctx.fillStyle = '#333';
            ctx.fillRect(barX, barY, barWidth, barHeight);

            // Health
            const healthPercent = this.health / this.maxHealth;
            ctx.fillStyle = healthPercent > 0.5 ? '#4CAF50' : healthPercent > 0.25 ? '#FF9800' : '#F44336';
            ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight);
        }

        // Boss indicator
        if (this.type === 'boss') {
            ctx.rotate(-(this.angle + Math.PI / 2));
            ctx.fillStyle = '#FFD700';
            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('BOSS', 0, -halfH - 15);
        }

        ctx.restore();

        // Invulnerability indicator
        if (this.invulnerable > 0) {
            ctx.save();
            ctx.globalAlpha = 0.3;
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.width / 2 + 3, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }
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
