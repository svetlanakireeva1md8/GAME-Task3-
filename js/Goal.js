export class Goal {
    constructor(game, x, y) {
        this.game = game;
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 60;
        this.animation = 0;
    }
    
    draw() {
        this.animation += 0.05;
        const pulse = Math.sin(this.animation) * 5;
        
        // Флаг с анимацией
        this.game.ctx.fillStyle = '#4cd964';
        this.game.ctx.fillRect(this.x + 10, this.y - pulse, 20, 30);
        
        // Флагшток
        this.game.ctx.fillStyle = '#8e8e93';
        this.game.ctx.fillRect(this.x, this.y, 5, this.height);
        
        // Основание
        this.game.ctx.fillStyle = '#8e8e93';
        this.game.ctx.fillRect(this.x - 10, this.y + this.height - 10, 25, 10);
        
        // Свечение
        this.game.ctx.strokeStyle = '#4cd964';
        this.game.ctx.lineWidth = 2;
        this.game.ctx.beginPath();
        this.game.ctx.arc(this.x + 20, this.y + 40, 15 + pulse/2, 0, Math.PI * 2);
        this.game.ctx.stroke();
    }
}