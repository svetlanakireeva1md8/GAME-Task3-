export class Coin {
    constructor(game, x, y) {
        this.game = game;
        this.x = x;
        this.y = y;
        this.width = 20;
        this.height = 20;
        this.color = '#ffcc00';
        this.animation = 0;
    }
    
    draw() {
        this.animation += 0.1;
        const scale = 0.8 + Math.sin(this.animation) * 0.2;
        
        this.game.ctx.save();
        this.game.ctx.translate(this.x + this.width/2, this.y + this.height/2);
        this.game.ctx.scale(scale, scale);
        
        this.game.ctx.fillStyle = this.color;
        this.game.ctx.beginPath();
        this.game.ctx.arc(0, 0, this.width/2, 0, Math.PI * 2);
        this.game.ctx.fill();
        
        this.game.ctx.fillStyle = '#ffaa00';
        this.game.ctx.beginPath();
        this.game.ctx.arc(0, 0, this.width/3, 0, Math.PI * 2);
        this.game.ctx.fill();
        
        this.game.ctx.restore();
    }
}