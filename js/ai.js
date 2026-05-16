const AI = {
    init() {},

    update(enemy, player, gameMap, enemies) {
        if (!enemy.active || !player.active) return;

        const distToPlayer = Utils.distance(enemy.x, enemy.y, player.x, player.y);
        const canSeePlayer = this.canSee(enemy, player, gameMap);

        // State machine
        if (canSeePlayer && distToPlayer < 250) {
            this.attack(enemy, player, gameMap);
        } else if (distToPlayer < 150) {
            this.evade(enemy, player, gameMap);
        } else {
            this.patrol(enemy, gameMap, enemies);
        }
    },

    canSee(enemy, player, gameMap) {
        const dx = player.x - enemy.x;
        const dy = player.y - enemy.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const steps = Math.ceil(dist / Utils.TILE_SIZE);

        for (let i = 1; i < steps; i++) {
            const t = i / steps;
            const checkX = enemy.x + dx * t;
            const checkY = enemy.y + dy * t;
            const tile = gameMap.pixelToTile(checkX, checkY);

            if (gameMap.getTile(tile.x, tile.y) === GameMap.STEEL ||
                gameMap.getTile(tile.x, tile.y) === GameMap.BRICK) {
                return false;
            }
        }
        return true;
    },

    attack(enemy, player, gameMap) {
        const dx = player.x - enemy.x;
        const dy = player.y - enemy.y;
        const angle = Math.atan2(dy, dx);

        // Determine best direction to face player
        const directions = [
            { x: 1, y: 0, angle: 0 },
            { x: -1, y: 0, angle: Math.PI },
            { x: 0, y: 1, angle: Math.PI / 2 },
            { x: 0, y: -1, angle: -Math.PI / 2 }
        ];

        let bestDir = directions[0];
        let bestDiff = Infinity;

        for (const dir of directions) {
            let diff = Math.abs(angle - dir.angle);
            if (diff > Math.PI) diff = Math.PI * 2 - diff;
            if (diff < bestDiff) {
                bestDiff = diff;
                bestDir = dir;
            }
        }

        enemy.direction = { x: bestDir.x, y: bestDir.y };
        enemy.angle = bestDir.angle;

        // Move towards player if not too close
        if (Utils.distance(enemy.x, enemy.y, player.x, player.y) > 100) {
            enemy.move(bestDir.x, bestDir.y, gameMap);
        }

        // Shoot when aligned
        if (bestDiff < Math.PI / 4) {
            return enemy.shoot();
        }
        return null;
    },

    evade(enemy, player, gameMap) {
        const dx = enemy.x - player.x;
        const dy = enemy.y - player.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > 0) {
            const moveX = dx / dist;
            const moveY = dy / dist;

            // Determine direction
            if (Math.abs(moveX) > Math.abs(moveY)) {
                enemy.move(moveX > 0 ? 1 : -1, 0, gameMap);
            } else {
                enemy.move(0, moveY > 0 ? 1 : -1, gameMap);
            }
        }
    },

    patrol(enemy, gameMap, enemies) {
        // Simple patrol: move in current direction, change on collision
        if (!enemy.patrolDir) {
            enemy.patrolDir = { x: 0, y: 1 };
            enemy.patrolTimer = 0;
        }

        enemy.patrolTimer++;

        // Change direction periodically or on collision
        if (enemy.patrolTimer > 120 || !enemy.move(enemy.patrolDir.x, enemy.patrolDir.y, gameMap)) {
            const dirs = [
                { x: 1, y: 0 },
                { x: -1, y: 0 },
                { x: 0, y: 1 },
                { x: 0, y: -1 }
            ];

            // Prefer direction towards player
            const player = Game.player;
            if (player && player.active) {
                const dx = player.x - enemy.x;
                const dy = player.y - enemy.y;

                if (Math.abs(dx) > Math.abs(dy)) {
                    enemy.patrolDir = { x: dx > 0 ? 1 : -1, y: 0 };
                } else {
                    enemy.patrolDir = { x: 0, y: dy > 0 ? 1 : -1 };
                }
            } else {
                enemy.patrolDir = dirs[Math.floor(Math.random() * dirs.length)];
            }

            enemy.patrolTimer = 0;
        }

        // Random shooting
        if (Math.random() < 0.02) {
            return enemy.shoot();
        }

        return null;
    },

    // Find safe position away from other enemies
    findSafePosition(enemy, enemies) {
        let bestX = enemy.x;
        let bestY = enemy.y;
        let bestScore = -Infinity;

        for (let attempt = 0; attempt < 10; attempt++) {
            const testX = enemy.x + Utils.random(-100, 100);
            const testY = enemy.y + Utils.random(-100, 100);

            let score = 0;
            for (const other of enemies) {
                if (other !== enemy && other.active) {
                    const dist = Utils.distance(testX, testY, other.x, other.y);
                    score += dist;
                }
            }

            if (score > bestScore) {
                bestScore = score;
                bestX = testX;
                bestY = testY;
            }
        }

        return { x: bestX, y: bestY };
    }
};
