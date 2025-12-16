export class Platform {
    constructor(game, x, y, width, height) {
        this.game = game;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        
        // Разные типы платформ на высоких уровнях
        const platformTypes = [
            { color: '#8e44ad', type: 'normal' },
            { color: '#3498db', type: 'ice' },
            { color: '#e74c3c', type: 'lava' },
            { color: '#2ecc71', type: 'bouncy' }
        ];
        
        let typeIndex = 0;
        if (game.level > 5) typeIndex = 1;
        if (game.level > 10) typeIndex = 2;
        if (game.level > 15) typeIndex = 3;
        
        this.color = platformTypes[typeIndex].color;
        this.platformType = platformTypes[typeIndex].type;
    }
    
    draw() {
        this.game.ctx.fillStyle = this.color;
        this.game.ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Разные текстуры для разных типов
        if (this.platformType === 'ice') {
            this.game.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            for (let i = 0; i < this.width; i += 15) {
                this.game.ctx.fillRect(this.x + i, this.y, 8, 3);
            }
        } else if (this.platformType === 'lava') {
            this.game.ctx.fillStyle = '#ff6b35';
            for (let i = 0; i < this.width; i += 20) {
                this.game.ctx.beginPath();
                this.game.ctx.arc(this.x + i + 10, this.y + 5, 5, 0, Math.PI);
                this.game.ctx.fill();
            }
        } else if (this.platformType === 'bouncy') {
            this.game.ctx.fillStyle = '#27ae60';
            for (let i = 0; i < this.width; i += 25) {
                this.game.ctx.beginPath();
                this.game.ctx.ellipse(this.x + i + 12, this.y + 10, 10, 5, 0, 0, Math.PI * 2);
                this.game.ctx.fill();
            }
        } else {
            // Нормальная платформа
            this.game.ctx.fillStyle = '#9b59b6';
            for (let i = 0; i < this.width; i += 20) {
                this.game.ctx.fillRect(this.x + i, this.y, 10, 5);
            }
        }
    }
    
    // Добавляем эффекты для разных типов платформ
    getEffect() {
        return this.platformType;
    }
}