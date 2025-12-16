export class Enemy {
    constructor(game, x, y, range, type) {
        this.game = game;
        this.x = x;
        this.y = y;
        this.width = 30;
        this.height = 30;
        this.range = range;
        this.type = type;
        this.speed = 2;
        this.direction = 1;
        this.startX = x;
        this.startY = y;
        
        // Разные типы врагов
        const enemyTypes = [
            { color: '#ff3b30', name: 'basic' },
            { color: '#ff9500', name: 'fast' },
            { color: '#ff2d55', name: 'jumping' },
            { color: '#5856d6', name: 'patrol' }
        ];
        
        const typeIndex = Math.floor(Math.random() * enemyTypes.length);
        this.color = enemyTypes[typeIndex].color;
        this.enemyType = enemyTypes[typeIndex].name;
        
        // Увеличиваем сложность на высоких уровнях
        if (this.enemyType === 'fast') {
            this.speed = 3;
        } else if (this.enemyType === 'jumping') {
            this.jumpHeight = 10;
            this.jumpTimer = 0;
        } else if (this.enemyType === 'patrol') {
            this.patrolPoints = [
                { x: this.startX, y: this.startY },
                { x: this.startX + this.range, y: this.startY },
                { x: this.startX + this.range, y: this.startY + this.range },
                { x: this.startX, y: this.startY + this.range }
            ];
            this.currentPatrolPoint = 0;
        }
    }
    
    update() {
        const levelFactor = 1 + (this.game.level - 1) * 0.1;
        
        if (this.enemyType === 'basic') {
            if (this.type === 'horizontal') {
                this.x += this.speed * this.direction * levelFactor;
                if (this.x > this.startX + this.range || this.x < this.startX) {
                    this.direction *= -1;
                }
            } else if (this.type === 'vertical') {
                this.y += this.speed * this.direction * levelFactor;
                if (this.y > this.startY + this.range || this.y < this.startY) {
                    this.direction *= -1;
                }
            }
        } else if (this.enemyType === 'fast') {
            this.speed = 3 * levelFactor;
            if (this.type === 'horizontal') {
                this.x += this.speed * this.direction;
                if (this.x > this.startX + this.range || this.x < this.startX) {
                    this.direction *= -1;
                }
            }
        } else if (this.enemyType === 'jumping') {
            this.jumpTimer++;
            if (this.jumpTimer > 60) {
                this.y -= this.jumpHeight;
                this.jumpTimer = 0;
            }
            
            if (this.type === 'horizontal') {
                this.x += this.speed * this.direction;
                if (this.x > this.startX + this.range || this.x < this.startX) {
                    this.direction *= -1;
                }
            }
        } else if (this.enemyType === 'patrol') {
            const target = this.patrolPoints[this.currentPatrolPoint];
            const dx = target.x - this.x;
            const dy = target.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 5) {
                this.currentPatrolPoint = (this.currentPatrolPoint + 1) % this.patrolPoints.length;
            } else {
                this.x += (dx / distance) * this.speed;
                this.y += (dy / distance) * this.speed;
            }
        }
    }
    
    draw() {
        this.game.ctx.fillStyle = this.color;
        this.game.ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Рисуем глаза
        this.game.ctx.fillStyle = 'white';
        this.game.ctx.fillRect(this.x + 5, this.y + 8, 6, 6);
        this.game.ctx.fillRect(this.x + 19, this.y + 8, 6, 6);
        
        // Рисуем рот
        this.game.ctx.fillStyle = 'white';
        this.game.ctx.fillRect(this.x + 8, this.y + 20, 14, 5);
        
        // Специальные эффекты для разных типов
        if (this.enemyType === 'fast') {
            this.game.ctx.fillStyle = 'rgba(255, 149, 0, 0.3)';
            this.game.ctx.fillRect(this.x - 5, this.y - 5, this.width + 10, this.height + 10);
        }
    }
}