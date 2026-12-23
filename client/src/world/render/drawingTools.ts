export function tools(c: CanvasRenderingContext2D) {
  function box(x: number, y: number, w: number, h: number, col: string | CanvasPattern) {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  }
  function oval(x: number, y: number, w: number, h: number, col: string | CanvasPattern) {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    c.fill();
  }
  function stroke(path: string, width: number, col: string | CanvasPattern) {
    c.strokeStyle = col;
    c.lineWidth = width;
    c.stroke(new Path2D(path));
  }
  function disc(x: number, y: number, radius: number, col: string | CanvasPattern) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, radius, 0, Math.PI * 2);
    c.fill();
  }
  return { box, oval, stroke, disc };
}
