export interface SimParams {
  p1: number;
  p2: number;
  p3: number;
  p4: number;
}

export function drawParchmentGrid(ctx: CanvasRenderingContext2D, W: number, H: number) {
  ctx.fillStyle = '#FBF9F4';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(20, 20, 20, 0.055)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < W; gx += 28) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, H);
    ctx.stroke();
  }
  for (let gy = 0; gy < H; gy += 28) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(W, gy);
    ctx.stroke();
  }
}

export function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  dx: number,
  dy: number,
  color: string,
  label?: string
) {
  const len = Math.hypot(dx, dy);
  if (len < 3) return;
  const x2 = x1 + dx;
  const y2 = y1 + dy;
  const ang = Math.atan2(dy, dx);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - 7 * Math.cos(ang - Math.PI / 6), y2 - 7 * Math.sin(ang - Math.PI / 6));
  ctx.lineTo(x2 - 7 * Math.cos(ang + Math.PI / 6), y2 - 7 * Math.sin(ang + Math.PI / 6));
  ctx.closePath();
  ctx.fill();

  if (label) {
    ctx.font = '600 11px JetBrains Mono, monospace';
    ctx.fillText(label, x2 + 5, y2 - 3);
  }
  ctx.restore();
}

export function drawTelemetryBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  title: string,
  lines: string[]
) {
  ctx.save();
  ctx.fillStyle = '#F6F2E9';
  ctx.strokeStyle = 'rgba(20, 20, 20, 0.2)';
  ctx.lineWidth = 1;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);

  ctx.fillStyle = '#B8332A';
  ctx.font = '600 10px JetBrains Mono, monospace';
  ctx.fillText(title, x + 10, y + 18);

  ctx.fillStyle = '#141414';
  ctx.font = '500 11px JetBrains Mono, monospace';
  lines.forEach((line, idx) => {
    ctx.fillText(line, x + 10, y + 36 + idx * 17);
  });
  ctx.restore();
}
