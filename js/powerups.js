const Powerups = {
    items: [],
    spawnTimer: 0,
    spawnInterval: 600, // Frames between spawns
    maxItems: 3,

    types: {
        HEALTH: {
            name: '生命恢复',
            color: '#4CAF50',
            icon: '+',
            duration: 0,
            apply(tank) {
                tank.health = Math.min(tank.health + 2, tank.maxHealth);
            }
        },
        SHIELD: {
            name: '无敌护盾',
            color: '#00BCD4',
            icon: 'S',
            duration: 300,
            apply(tank) {
                tank.shield = 300;
            }
        },
        SPEED: {
            name: '速度提升',
            color: '#FF9800',
            icon: 'V',
            duration: 400,
            apply(tank) {
                tank.speedBoost = 400;
            }
        },
        FIREPOWER: {
            name: '火力增强',
            color: '#F44336',
            icon: 'F',
            duration: 500,
            apply(tank) {
                tank.firepowerBoost = 500;
            }
        },
        BOMB: {
            name: '全屏炸弹',
            color: '#9C27B0',
            icon: 'B',
            duration: 0,
            apply(tank) {
                return 'bomb';
            }
        }
    },

    init() {
        this.items = [];
        this.spawnTimer = 0;
    },

    update(enemies) {
        this.spawnTimer++;

        // Spawn new powerup
        if (this.spawnTimer >= this.spawnInterval && this.items.length < this.maxItems) {
            this.spawnPowerup();
            this.spawnTimer = 0;
        }

        // Update existing powerups (pulsing effect)
        for (const item of this.items) {
            item.timer++;
            item.pulse = Math.sin(item.timer * 0.1) * 0.3 + 0.7;
        }
    },

    spawnPowerup() {
        // Find valid spawn location
        let x, y;
        let attempts = 0;

        do {
            x = Utils.randomInt(2, 22) * Utils.TILE_SIZE + Utils.TILE_SIZE / 2;
            y = Utils.randomInt(2, 16) * Utils.TILE_SIZE + Utils.TILE_SIZE / 2;
            attempts++;
        } while (attempts < 50 && !GameMap.isWalkable(
            Math.floor(x / Utils.TILE_SIZE),
            Math.floor(y / Utils.TILE_SIZE)
        ));

        if (attempts >= 50) return;

        const typeKeys = Object.keys(this.types);
        const randomType = typeKeys[Math.floor(Math.random() * typeKeys.length)];

        this.items.push({
            x: x,
            y: y,
            type: randomType,
            timer: 0,
            pulse: 1,
            life: 600 // Frames before despawn
        });
    },

    checkCollision(tank) {
        for (let i = this.items.length - 1; i >= 0; i--) {
            const item = this.items[i];
            const dist = Utils.distance(tank.x, tank.y, item.x, item.y);

            if (dist < 25) {
                const powerup = this.types[item.type];
                const result = powerup.apply(tank);

                Particles.addPowerupEffect(item.x, item.y);
                Utils.playSound('powerup');

                this.items.splice(i, 1);

                return {
                    name: powerup.name,
                    type: item.type,
                    bomb: result === 'bomb'
                };
            }
        }
        return null;
    },

    render(ctx) {
        for (const item of this.items) {
            const powerup = this.types[item.type];
            const size = 14 * item.pulse;

            // Glow effect
            ctx.save();
            ctx.globalAlpha = 0.3 * item.pulse;
            ctx.fillStyle = powerup.color;
            ctx.beginPath();
            ctx.arc(item.x, item.y, size + 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            // Background circle
            ctx.fillStyle = powerup.color;
            ctx.beginPath();
            ctx.arc(item.x, item.y, size, 0, Math.PI * 2);
            ctx.fill();

            // Border
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(item.x, item.y, size, 0, Math.PI * 2);
            ctx.stroke();

            // Icon
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 14px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(powerup.icon, item.x, item.y);
        }
    },

    clear() {
        this.items = [];
    }
};
