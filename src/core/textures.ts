import Phaser from 'phaser';
import { createNoise2D } from 'simplex-noise';
import { LAWN_W, LAWN_X, LAWN_Y, CELL_H, CELL_W, COLS, ROWS, W, H } from './config';

type Ctx = CanvasRenderingContext2D;
type Draw = (ctx: Ctx, w: number, h: number) => void;

function makeTex(scene: Phaser.Scene, key: string, w: number, h: number, draw: Draw): void {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, w, h);
  if (!texture) throw new Error(`Could not create texture ${key}`);
  const ctx = texture.getContext();
  ctx.imageSmoothingEnabled = true;
  ctx.save();
  draw(ctx, w, h);
  ctx.restore();
  texture.refresh();
}

function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function blob(ctx: Ctx, x: number, y: number, rx: number, ry: number, fill: string | CanvasGradient): void {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function rr(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function leaf(ctx: Ctx, x: number, y: number, w: number, h: number, angle: number, dark: string, light: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.ellipse(0, 0, w, h, 0, 0, Math.PI * 2);
  const g = ctx.createLinearGradient(-w, -h, w, h);
  g.addColorStop(0, light);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = 'rgba(31, 82, 24, 0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-w * 0.7, 0);
  ctx.lineTo(w * 0.7, 0);
  ctx.strokeStyle = 'rgba(24, 66, 18, 0.38)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

function stem(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, width: number): void {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(x1 - 6, (y1 + y2) / 2, x2, y2);
  ctx.strokeStyle = '#3f7a2a';
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = 'rgba(126, 191, 78, 0.7)';
  ctx.lineWidth = width * 0.35;
  ctx.stroke();
}

function face(ctx: Ctx, cx: number, cy: number, scale: number, angry = false): void {
  ctx.fillStyle = '#fffdf4';
  blob(ctx, cx - 6 * scale, cy, 4.4 * scale, 5.4 * scale, '#fffdf4');
  blob(ctx, cx + 6 * scale, cy, 4.4 * scale, 5.4 * scale, '#fffdf4');
  blob(ctx, cx - 6 * scale, cy + 0.6 * scale, 2.1 * scale, 2.8 * scale, '#2a2118');
  blob(ctx, cx + 6 * scale, cy + 0.6 * scale, 2.1 * scale, 2.8 * scale, '#2a2118');
  ctx.beginPath();
  ctx.arc(cx, cy + 10 * scale, 5 * scale, 0.12 * Math.PI, 0.88 * Math.PI);
  ctx.strokeStyle = '#332316';
  ctx.lineWidth = 1.8 * scale;
  ctx.stroke();
  if (angry) {
    ctx.beginPath();
    ctx.moveTo(cx - 11 * scale, cy - 6 * scale);
    ctx.lineTo(cx - 3 * scale, cy - 4 * scale);
    ctx.moveTo(cx + 11 * scale, cy - 6 * scale);
    ctx.lineTo(cx + 3 * scale, cy - 4 * scale);
    ctx.stroke();
  }
}

function drawSunflower(ctx: Ctx): void {
  stem(ctx, 46, 108, 47, 64, 9);
  leaf(ctx, 25, 96, 17, 8, -0.5, '#356f24', '#6fb83f');
  leaf(ctx, 68, 100, 16, 8, 0.5, '#356f24', '#74c043');
  const ray = 14;
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * Math.PI * 2;
    const px = 46 + Math.cos(a) * 26;
    const py = 44 + Math.sin(a) * 26;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(a);
    const g = ctx.createLinearGradient(-ray, 0, ray, 0);
    g.addColorStop(0, i % 2 ? '#f7b733' : '#ffdd57');
    g.addColorStop(1, i % 2 ? '#e69b1a' : '#f3bf2c');
    blob(ctx, 0, 0, ray, 6.4, g);
    ctx.strokeStyle = 'rgba(184, 112, 8, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }
  const head = ctx.createRadialGradient(41, 37, 3, 46, 46, 21);
  head.addColorStop(0, '#ffd86a');
  head.addColorStop(0.55, '#e8a51e');
  head.addColorStop(1, '#9a5c11');
  blob(ctx, 46, 44, 21, 21, head);
  ctx.strokeStyle = '#8a4d0c';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  face(ctx, 46, 42, 1.05);
  blob(ctx, 34, 28, 3, 2, 'rgba(255, 255, 236, 0.55)');
}

function shooter(ctx: Ctx, tint: 'green' | 'ice' | 'repeat'): void {
  const dark = tint === 'ice' ? '#2a7d96' : '#2f6c1e';
  const mid = tint === 'ice' ? '#53c9e6' : '#4d9c31';
  const light = tint === 'ice' ? '#b9f3ff' : '#8bd754';
  stem(ctx, 46, 112, 46, 66, 9);
  leaf(ctx, 24, 100, 18, 8, -0.45, dark, mid);
  leaf(ctx, 69, 104, 16, 7, 0.5, dark, mid);

  const head = ctx.createRadialGradient(48, 34, 4, 54, 46, 26);
  head.addColorStop(0, light);
  head.addColorStop(0.62, mid);
  head.addColorStop(1, dark);
  blob(ctx, 54, 46, 25, 24, head);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  if (tint === 'repeat') {
    for (const y of [38, 55]) {
      rr(ctx, 70, y, 26, 17, 8);
      const snout = ctx.createLinearGradient(70, y, 96, y + 17);
      snout.addColorStop(0, mid);
      snout.addColorStop(1, dark);
      ctx.fillStyle = snout;
      ctx.fill();
      ctx.strokeStyle = dark;
      ctx.lineWidth = 2;
      ctx.stroke();
      blob(ctx, 93, y + 8.5, 4, 6.5, '#203d14');
    }
  } else {
    rr(ctx, 70, 38, 25, 20, 9);
    const snout = ctx.createLinearGradient(70, 38, 95, 58);
    snout.addColorStop(0, mid);
    snout.addColorStop(1, dark);
    ctx.fillStyle = snout;
    ctx.fill();
    ctx.strokeStyle = dark;
    ctx.lineWidth = 2;
    ctx.stroke();
    blob(ctx, 92, 48, 4.5, 7.5, '#1f3c12');
  }

  face(ctx, 51, 42, 0.82);
  if (tint === 'ice') {
    ctx.strokeStyle = 'rgba(228, 255, 255, 0.9)';
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 3; i += 1) {
      const x = 34 + i * 12;
      const y = 22 + (i % 2) * 8;
      ctx.beginPath();
      ctx.moveTo(x - 4, y);
      ctx.lineTo(x + 4, y);
      ctx.moveTo(x, y - 4);
      ctx.lineTo(x, y + 4);
      ctx.stroke();
    }
  }
  blob(ctx, 62, 30, 4, 3, 'rgba(255, 255, 255, 0.35)');
}

function drawWallnut(ctx: Ctx, cracked: boolean): void {
  const body = ctx.createRadialGradient(28, 26, 6, 39, 54, 50);
  body.addColorStop(0, '#d7a262');
  body.addColorStop(0.55, '#b87b40');
  body.addColorStop(1, '#7b4a21');
  ctx.beginPath();
  ctx.moveTo(39, 6);
  ctx.bezierCurveTo(20, 8, 8, 30, 9, 55);
  ctx.bezierCurveTo(10, 82, 22, 100, 39, 100);
  ctx.bezierCurveTo(57, 100, 70, 82, 70, 55);
  ctx.bezierCurveTo(70, 30, 58, 8, 39, 6);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = '#5f3717';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(39, 6);
  ctx.quadraticCurveTo(34, 1, 30, 8);
  ctx.strokeStyle = '#6b411f';
  ctx.lineWidth = 4;
  ctx.stroke();
  face(ctx, 39, 46, 1.15);
  blob(ctx, 25, 29, 5, 8, 'rgba(255, 240, 206, 0.22)');
  ctx.strokeStyle = 'rgba(92, 54, 20, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(18, 30);
  ctx.quadraticCurveTo(22, 55, 17, 76);
  ctx.stroke();
  if (cracked) {
    ctx.strokeStyle = '#4b2a10';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(52, 22);
    ctx.lineTo(46, 36);
    ctx.lineTo(55, 44);
    ctx.lineTo(48, 56);
    ctx.lineTo(56, 64);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(28, 74);
    ctx.lineTo(35, 80);
    ctx.lineTo(30, 92);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 231, 190, 0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function drawCherry(ctx: Ctx): void {
  stem(ctx, 38, 36, 48, 14, 3.4);
  stem(ctx, 62, 32, 48, 14, 3.4);
  leaf(ctx, 48, 13, 12, 5, -0.35, '#2f6a22', '#6bb43c');
  const drawBerry = (cx: number, cy: number, r: number): void => {
    const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.2, cx, cy, r);
    g.addColorStop(0, '#ff7a63');
    g.addColorStop(0.6, '#d6342c');
    g.addColorStop(1, '#8c1418');
    blob(ctx, cx, cy, r, r, g);
    ctx.strokeStyle = '#7a1014';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    blob(ctx, cx - r * 0.38, cy - r * 0.45, r * 0.22, r * 0.16, 'rgba(255, 234, 224, 0.7)');
  };
  drawBerry(33, 60, 23);
  drawBerry(63, 55, 21);
  ctx.strokeStyle = '#43140f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, 55);
  ctx.lineTo(28, 58);
  ctx.moveTo(40, 52);
  ctx.lineTo(46, 55);
  ctx.stroke();
  face(ctx, 33, 61, 0.72, true);
  face(ctx, 63, 56, 0.65, true);
  ctx.fillStyle = '#e9e2c8';
  ctx.fillRect(48, 36, 3, 9);
  ctx.strokeStyle = '#caa54a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(50, 33, 5, 0, Math.PI * 2);
  ctx.stroke();
  const spark = ctx.createRadialGradient(50, 33, 1, 50, 33, 7);
  spark.addColorStop(0, '#fff7bc');
  spark.addColorStop(1, 'rgba(255, 159, 28, 0)');
  blob(ctx, 50, 33, 7, 7, spark);
}

function drawMower(ctx: Ctx): void {
  // handle
  ctx.strokeStyle = '#7c8188';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(14, 46);
  ctx.lineTo(26, 14);
  ctx.lineTo(33, 16);
  ctx.stroke();
  // body
  const body = ctx.createLinearGradient(0, 20, 0, 46);
  body.addColorStop(0, '#e3533c');
  body.addColorStop(1, '#a82618');
  rr(ctx, 16, 22, 48, 22, 8);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = '#6c1a10';
  ctx.lineWidth = 2;
  ctx.stroke();
  // engine block
  rr(ctx, 30, 12, 22, 14, 4);
  ctx.fillStyle = '#b7bdc4';
  ctx.fill();
  ctx.strokeStyle = '#5d646b';
  ctx.stroke();
  // blade housing
  rr(ctx, 58, 34, 14, 18, 4);
  ctx.fillStyle = '#737b83';
  ctx.fill();
  ctx.strokeStyle = '#3e464d';
  ctx.stroke();
  // wheels
  for (const x of [21, 55]) {
    blob(ctx, x, 46, 8, 8, '#2b2e31');
    blob(ctx, x, 46, 3.2, 3.2, '#9aa2a9');
  }
  // grass deflector
  ctx.strokeStyle = '#c9ced3';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(71, 24);
  ctx.lineTo(73, 38);
  ctx.stroke();
}

function drawShovel(ctx: Ctx): void {
  ctx.save();
  ctx.translate(30, 32);
  ctx.rotate(-0.75);
  ctx.strokeStyle = '#8a5a2c';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.lineTo(0, 6);
  ctx.stroke();
  ctx.strokeStyle = '#d2a267';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-2, -27);
  ctx.lineTo(-2, 2);
  ctx.stroke();
  rr(ctx, -8, -36, 16, 12, 4);
  ctx.fillStyle = '#8a5a2c';
  ctx.fill();
  ctx.strokeStyle = '#5a3515';
  ctx.lineWidth = 2;
  ctx.stroke();
  const blade = ctx.createLinearGradient(-13, 6, 13, 36);
  blade.addColorStop(0, '#d9dfe4');
  blade.addColorStop(0.5, '#9ba5ad');
  blade.addColorStop(1, '#6d777f');
  ctx.beginPath();
  ctx.moveTo(-12, 8);
  ctx.lineTo(12, 8);
  ctx.lineTo(9, 30);
  ctx.quadraticCurveTo(0, 40, -9, 30);
  ctx.closePath();
  ctx.fillStyle = blade;
  ctx.fill();
  ctx.strokeStyle = '#4d565d';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawFlag(ctx: Ctx): void {
  ctx.strokeStyle = '#6c4b2a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(80, 118);
  ctx.lineTo(80, 22);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(80, 24);
  ctx.bezierCurveTo(88, 26, 94, 30, 98, 38);
  ctx.bezierCurveTo(90, 42, 86, 48, 80, 54);
  ctx.closePath();
  const g = ctx.createLinearGradient(80, 24, 98, 52);
  g.addColorStop(0, '#d6453a');
  g.addColorStop(1, '#8f1c19');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#63100e';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  blob(ctx, 88, 37, 2.6, 2.6, 'rgba(255, 239, 214, 0.8)');
}

function drawZombie(ctx: Ctx, frame: number, armor: 'none' | 'cone' | 'cone-dmg' | 'bucket' | 'bucket-dmg', withFlag: boolean): void {
  if (withFlag) drawFlag(ctx);
  const stride = frame === 0 ? 1 : -1;
  const bob = frame === 0 ? 0 : 1.5;

  // back arm
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#6f8060';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(48, 84 + bob);
  ctx.lineTo(28, 92 + bob + stride * 2);
  ctx.lineTo(12, 88 + bob);
  ctx.stroke();
  ctx.fillStyle = '#8fa472';
  blob(ctx, 10, 88 + bob, 6, 5, '#8fa472');

  // legs
  const legShift = stride * 4;
  ctx.fillStyle = '#453a4a';
  rr(ctx, 42 + legShift, 116, 14, 28, 4);
  ctx.fill();
  rr(ctx, 60 - legShift, 116, 14, 26, 4);
  ctx.fill();
  ctx.fillStyle = '#2c2420';
  rr(ctx, 37 + legShift, 138, 22, 10, 4);
  ctx.fill();
  rr(ctx, 57 - legShift, 136, 22, 10, 4);
  ctx.fill();
  // torn hems
  ctx.fillStyle = '#37302f';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(42 + i * 9, 116);
    ctx.lineTo(46 + i * 8, 124);
    ctx.lineTo(49 + i * 9, 116);
    ctx.closePath();
    ctx.fill();
  }

  // torso
  const shirt = ctx.createLinearGradient(40, 74, 78, 120);
  shirt.addColorStop(0, '#72647c');
  shirt.addColorStop(1, '#4b4254');
  ctx.beginPath();
  ctx.moveTo(41, 76);
  ctx.quadraticCurveTo(37, 100, 40, 118);
  ctx.lineTo(66, 121);
  ctx.lineTo(74, 111);
  ctx.quadraticCurveTo(80, 92, 74, 76);
  ctx.quadraticCurveTo(58, 68, 41, 76);
  ctx.closePath();
  ctx.fillStyle = shirt;
  ctx.fill();
  ctx.strokeStyle = '#352f3c';
  ctx.lineWidth = 2;
  ctx.stroke();
  // tie
  ctx.fillStyle = '#a63b32';
  ctx.beginPath();
  ctx.moveTo(54, 78);
  ctx.lineTo(59, 80);
  ctx.lineTo(57, 96);
  ctx.lineTo(53, 92);
  ctx.closePath();
  ctx.fill();
  // shirt tears
  ctx.strokeStyle = '#2f2933';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(45, 104);
  ctx.lineTo(52, 110);
  ctx.lineTo(46, 115);
  ctx.moveTo(68, 96);
  ctx.lineTo(62, 101);
  ctx.stroke();

  // front arm
  ctx.strokeStyle = '#7f9469';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(58, 82 + bob);
  ctx.lineTo(34, 88 + bob - stride * 2);
  ctx.lineTo(16, 84 + bob);
  ctx.stroke();
  ctx.strokeStyle = '#554a60';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(58, 82 + bob);
  ctx.lineTo(44, 86 + bob);
  ctx.stroke();
  ctx.fillStyle = '#93a97a';
  blob(ctx, 14, 84 + bob, 7, 5.5, '#93a97a');
  ctx.strokeStyle = '#60734f';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(12, 82 + bob);
  ctx.lineTo(8, 80 + bob);
  ctx.moveTo(12, 86 + bob);
  ctx.lineTo(8, 89 + bob);
  ctx.stroke();

  // neck
  ctx.fillStyle = '#7f9469';
  rr(ctx, 39, 64, 14, 16, 4);
  ctx.fill();

  // head
  const headX = 33;
  const headY = 50 + bob;
  const skin = ctx.createRadialGradient(headX - 6, headY - 8, 4, headX, headY, 23);
  skin.addColorStop(0, '#b6c99a');
  skin.addColorStop(0.7, '#94a97b');
  skin.addColorStop(1, '#6a7d58');
  blob(ctx, headX, headY, 21, 22, skin);
  ctx.strokeStyle = '#4f6041';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // ear
  blob(ctx, 50, headY + 2, 5, 7, '#7f9469');
  ctx.strokeStyle = '#546544';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // hair tufts
  ctx.strokeStyle = '#3a4331';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, headY - 18);
  ctx.quadraticCurveTo(53, headY - 27, 57, headY - 18);
  ctx.moveTo(37, headY - 21);
  ctx.quadraticCurveTo(43, headY - 29, 47, headY - 21);
  ctx.stroke();
  // eyes
  ctx.fillStyle = '#f5f0d8';
  blob(ctx, 24, headY - 2, 6, 5, '#f5f0d8');
  blob(ctx, 37, headY - 2, 5.5, 5, '#f5f0d8');
  ctx.fillStyle = '#201d16';
  blob(ctx, 21.5, headY - 1, 2.4, 2.8, '#201d16');
  blob(ctx, 34.5, headY - 1, 2.2, 2.6, '#201d16');
  // heavy brow
  ctx.strokeStyle = '#4a3a2c';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(17, headY - 9);
  ctx.lineTo(29, headY - 7);
  ctx.moveTo(34, headY - 7);
  ctx.lineTo(43, headY - 10);
  ctx.stroke();
  // nose
  ctx.strokeStyle = '#5d7049';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(28, headY + 3);
  ctx.lineTo(25, headY + 8);
  ctx.stroke();
  // mouth
  ctx.fillStyle = '#3f2a25';
  ctx.beginPath();
  ctx.ellipse(29, headY + 13, 10, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e7e0c2';
  ctx.fillRect(21, headY + 8.5, 6, 3);
  ctx.fillRect(30, headY + 8.5, 6, 3);
  ctx.fillStyle = '#b04040';
  ctx.fillRect(26, headY + 15, 8, 2.2);
  // stitches
  ctx.strokeStyle = '#5b6b49';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(46, headY + 12);
  ctx.lineTo(50, headY + 16);
  ctx.moveTo(48, headY + 10);
  ctx.lineTo(52, headY + 14);
  ctx.stroke();

  // armor
  if (armor === 'cone' || armor === 'cone-dmg') {
    const damaged = armor === 'cone-dmg';
    ctx.beginPath();
    if (damaged) {
      ctx.moveTo(11, 30);
      ctx.lineTo(18, 6);
      ctx.lineTo(25, 12);
      ctx.lineTo(33, 3);
      ctx.lineTo(39, 14);
      ctx.lineTo(52, 30);
    } else {
      ctx.moveTo(10, 30);
      ctx.lineTo(32, 1);
      ctx.lineTo(54, 30);
    }
    ctx.closePath();
    const cone = ctx.createLinearGradient(10, 0, 54, 30);
    cone.addColorStop(0, '#ff9b2e');
    cone.addColorStop(0.55, '#f07819');
    cone.addColorStop(1, '#bd4c0d');
    ctx.fillStyle = cone;
    ctx.fill();
    ctx.strokeStyle = '#8a3407';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = '#f7ecd2';
    ctx.beginPath();
    ctx.moveTo(15, 23);
    ctx.lineTo(49, 23);
    ctx.lineTo(46, 17);
    ctx.lineTo(18, 17);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 213, 161, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(27, 12);
    ctx.lineTo(24, 24);
    ctx.stroke();
    if (damaged) {
      ctx.strokeStyle = '#7e2b05';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(33, 4);
      ctx.lineTo(30, 14);
      ctx.lineTo(36, 18);
      ctx.moveTo(18, 7);
      ctx.lineTo(22, 15);
      ctx.stroke();
      ctx.fillStyle = 'rgba(64, 20, 2, 0.45)';
      blob(ctx, 42, 12, 4, 6, 'rgba(64, 20, 2, 0.45)');
    }
  }
  if (armor === 'bucket' || armor === 'bucket-dmg') {
    const damaged = armor === 'bucket-dmg';
    ctx.save();
    if (damaged) ctx.translate(-3, 1);
    const metal = ctx.createLinearGradient(10, 4, 58, 40);
    metal.addColorStop(0, '#d7dde2');
    metal.addColorStop(0.4, '#929ca5');
    metal.addColorStop(0.7, '#6c767f');
    metal.addColorStop(1, '#a9b3bb');
    ctx.beginPath();
    ctx.moveTo(10, 8);
    ctx.lineTo(56, 8);
    ctx.lineTo(52, 38);
    ctx.lineTo(14, 38);
    ctx.closePath();
    ctx.fillStyle = metal;
    ctx.fill();
    ctx.strokeStyle = '#4d565e';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    rr(ctx, 8, 34, 52, 9, 3);
    ctx.fillStyle = '#aeb8c0';
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(16, 12);
    ctx.lineTo(14, 32);
    ctx.stroke();
    ctx.strokeStyle = '#4d565e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(58, 16, 17, Math.PI * 0.55, Math.PI * 1.25);
    ctx.stroke();
    if (damaged) {
      ctx.fillStyle = '#333a40';
      ctx.beginPath();
      ctx.moveTo(30, 12);
      ctx.lineTo(43, 11);
      ctx.lineTo(38, 22);
      ctx.lineTo(31, 20);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#3e464d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(18, 20);
      ctx.lineTo(26, 26);
      ctx.lineTo(20, 33);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawBackground(ctx: Ctx, chinese = false): void {
  // sky and far hedges behind the HUD
  const sky = ctx.createLinearGradient(0, 0, 0, 140);
  sky.addColorStop(0, '#a8d8ee');
  sky.addColorStop(1, '#dcecc4');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 140);
  for (let i = 0; i < 6; i += 1) {
    const x = (i * 233 + 60) % W;
    blob(ctx, x, 40 + (i % 3) * 22, 80, 18, 'rgba(255, 255, 255, 0.55)');
    blob(ctx, x + 44, 30 + (i % 3) * 22, 52, 16, 'rgba(255, 255, 255, 0.42)');
  }
  // distant tree line
  for (let i = 0; i < 22; i += 1) {
    const x = i * 60 - 20;
    const y = 92 + ((i * 37) % 22);
    const g = ctx.createRadialGradient(x, y, 5, x, y, 46);
    g.addColorStop(0, '#4f7c34');
    g.addColorStop(1, '#355a24');
    blob(ctx, x, y, 46, 34, g);
  }

  // house wall
  const wall = ctx.createLinearGradient(0, 100, 170, 700);
  wall.addColorStop(0, '#e3cda4');
  wall.addColorStop(1, '#c2aa80');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 100, 176, 540);
  ctx.strokeStyle = 'rgba(120, 96, 62, 0.32)';
  ctx.lineWidth = 2;
  for (let y = 118; y < 640; y += 16) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(176, y);
    ctx.stroke();
  }
  // roof
  ctx.fillStyle = '#4b3b2c';
  ctx.fillRect(0, 82, 196, 26);
  ctx.fillStyle = '#5c4935';
  for (let x = 0; x < 196; x += 18) ctx.fillRect(x, 82, 13, 8);
  // window with warm light
  ctx.fillStyle = '#7a5a36';
  rr(ctx, 40, 178, 96, 84, 5);
  ctx.fill();
  const win = ctx.createLinearGradient(40, 178, 136, 262);
  win.addColorStop(0, '#ffe8a4');
  win.addColorStop(1, '#e6b95d');
  ctx.fillStyle = win;
  rr(ctx, 48, 186, 80, 68, 3);
  ctx.fill();
  ctx.strokeStyle = '#7a5a36';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(88, 184);
  ctx.lineTo(88, 256);
  ctx.moveTo(48, 220);
  ctx.lineTo(128, 220);
  ctx.stroke();
  // door
  const door = ctx.createLinearGradient(26, 420, 142, 640);
  door.addColorStop(0, '#8a5230');
  door.addColorStop(1, '#5f341d');
  ctx.fillStyle = door;
  rr(ctx, 26, 424, 112, 212, 6);
  ctx.fill();
  ctx.strokeStyle = '#482713';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 220, 168, 0.22)';
  ctx.lineWidth = 2;
  rr(ctx, 40, 442, 84, 72, 3);
  ctx.stroke();
  rr(ctx, 40, 528, 84, 88, 3);
  ctx.stroke();
  blob(ctx, 120, 532, 5, 5, '#d8b26a');
  // porch steps
  ctx.fillStyle = '#a9a294';
  ctx.fillRect(142, 620, 76, 20);
  ctx.fillStyle = '#8f887a';
  ctx.fillRect(142, 640, 76, 14);

  // concrete walkway for mowers
  const path = ctx.createLinearGradient(176, 0, 218, 0);
  path.addColorStop(0, '#b9b3a5');
  path.addColorStop(1, '#a8a295');
  ctx.fillStyle = path;
  ctx.fillRect(176, 100, 42, 540);
  ctx.strokeStyle = 'rgba(90, 84, 74, 0.4)';
  ctx.lineWidth = 1.5;
  for (let y = 140; y < 640; y += 92) {
    ctx.beginPath();
    ctx.moveTo(176, y);
    ctx.lineTo(218, y + 4);
    ctx.stroke();
  }

  // lawn
  const rng = seeded(2024);
  const noise = createNoise2D(rng);
  ctx.fillStyle = '#5b9a32';
  ctx.fillRect(LAWN_X, LAWN_Y, LAWN_W, ROWS * CELL_H);
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      const even = (r + c) % 2 === 0;
      ctx.fillStyle = even ? '#74b542' : '#659f35';
      ctx.fillRect(LAWN_X + c * CELL_W, LAWN_Y + r * CELL_H, CELL_W, CELL_H);
    }
  }
  // mowed stripes
  for (let r = 0; r < ROWS; r += 1) {
    ctx.fillStyle = r % 2 === 0 ? 'rgba(255, 255, 180, 0.05)' : 'rgba(20, 60, 10, 0.05)';
    ctx.fillRect(LAWN_X, LAWN_Y + r * CELL_H, LAWN_W, CELL_H);
  }
  // grass speckles
  for (let i = 0; i < 5200; i += 1) {
    const x = LAWN_X + rng() * LAWN_W;
    const y = LAWN_Y + rng() * (ROWS * CELL_H);
    const n = noise(x * 0.02, y * 0.02);
    const shade = n > 0.15 ? 'rgba(214, 240, 148, 0.20)' : 'rgba(28, 74, 16, 0.16)';
    ctx.fillStyle = shade;
    ctx.fillRect(x, y, 1.5, n > 0.35 ? 4 : 2);
  }
  // lawn edging
  ctx.strokeStyle = '#8a6a3e';
  ctx.lineWidth = 8;
  ctx.strokeRect(LAWN_X - 4, LAWN_Y - 4, LAWN_W + 8, ROWS * CELL_H + 8);
  ctx.strokeStyle = '#6b4e28';
  ctx.lineWidth = 2;
  ctx.strokeRect(LAWN_X - 8, LAWN_Y - 8, LAWN_W + 16, ROWS * CELL_H + 16);

  // right garden
  const rightBg = ctx.createLinearGradient(LAWN_X + LAWN_W, 0, W, 0);
  rightBg.addColorStop(0, '#4f8a2c');
  rightBg.addColorStop(1, '#3c6b22');
  ctx.fillStyle = rightBg;
  ctx.fillRect(LAWN_X + LAWN_W + 8, 110, W - (LAWN_X + LAWN_W) - 8, 540);
  // picket fence
  ctx.fillStyle = '#e8e0cb';
  ctx.fillRect(1060, 330, 220, 76);
  ctx.strokeStyle = '#b6ab8f';
  ctx.lineWidth = 2;
  for (let x = 1062; x < 1278; x += 22) {
    ctx.beginPath();
    ctx.moveTo(x, 330);
    ctx.lineTo(x + 6, 318);
    ctx.lineTo(x + 12, 330);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 11, 332);
    ctx.lineTo(x + 11, 404);
    ctx.stroke();
  }
  ctx.fillStyle = '#d8ceb5';
  ctx.fillRect(1060, 356, 220, 9);
  ctx.fillRect(1060, 386, 220, 9);
  // bushes
  for (let i = 0; i < 9; i += 1) {
    const x = 1040 + i * 27;
    const y = 424 + (i % 3) * 10;
    const g = ctx.createRadialGradient(x, y, 3, x, y, 26);
    g.addColorStop(0, '#4c8a33');
    g.addColorStop(1, '#2c5c1c');
    blob(ctx, x, y, 26, 20, g);
  }
  // lawn sign
  ctx.save();
  ctx.translate(1120, 520);
  ctx.rotate(-0.05);
  ctx.fillStyle = '#6b4a2b';
  ctx.fillRect(38, 40, 10, 100);
  ctx.fillRect(-4, 30, 10, 100);
  const board = ctx.createLinearGradient(-44, 0, 84, 58);
  board.addColorStop(0, '#b88b56');
  board.addColorStop(1, '#8a6136');
  ctx.fillStyle = board;
  rr(ctx, -44, 0, 124, 56, 4);
  ctx.fill();
  ctx.strokeStyle = '#5c3d20';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#3d2a16';
  ctx.font = chinese
    ? 'bold 19px "Trebuchet MS", "Microsoft YaHei", sans-serif'
    : 'bold 19px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(chinese ? '草坪禁入' : 'KEEP OFF', 18, 25);
  ctx.font = chinese
    ? 'bold 15px "Trebuchet MS", "Microsoft YaHei", sans-serif'
    : 'bold 14px "Trebuchet MS", sans-serif';
  ctx.fillText(chinese ? '请勿踩踏' : 'THE LAWN', 18, 44);
  ctx.restore();

  // flowers on right
  for (let i = 0; i < 12; i += 1) {
    const x = 1020 + rng() * 240;
    const y = 470 + rng() * 130;
    ctx.strokeStyle = '#3f6d24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 14);
    ctx.stroke();
    for (let p = 0; p < 5; p += 1) {
      const a = (p / 5) * Math.PI * 2;
      blob(ctx, x + Math.cos(a) * 4, y - 14 + Math.sin(a) * 4, 3.4, 3.4, rng() > 0.5 ? '#f3d34e' : '#e887b0');
    }
    blob(ctx, x, y - 14, 2.4, 2.4, '#8a5b22');
  }

  // bottom hedge / path
  const bottom = ctx.createLinearGradient(0, 640, 0, H);
  bottom.addColorStop(0, '#3f7424');
  bottom.addColorStop(1, '#254a14');
  ctx.fillStyle = bottom;
  ctx.fillRect(0, 640, W, H - 640);
  for (let i = 0; i < 46; i += 1) {
    const x = i * 29 + rng() * 18;
    const y = 660 + rng() * 46;
    const g = ctx.createRadialGradient(x, y, 2, x, y, 24);
    g.addColorStop(0, '#5a9134');
    g.addColorStop(1, '#2c5319');
    blob(ctx, x, y, 24, 15, g);
  }
  // stone border top
  ctx.fillStyle = '#8d7b58';
  ctx.fillRect(0, 640, W, 6);

  // edge grass / vignette
  const vignette = ctx.createRadialGradient(W / 2, H / 2, 320, W / 2, H / 2, 760);
  vignette.addColorStop(0, 'rgba(12, 20, 6, 0)');
  vignette.addColorStop(1, 'rgba(12, 20, 6, 0.34)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);

  // top wooden bar backing for HUD
  const bar = ctx.createLinearGradient(0, 0, 0, 118);
  bar.addColorStop(0, '#6e4a28');
  bar.addColorStop(0.5, '#5a3a1e');
  bar.addColorStop(1, '#3f2814');
  ctx.fillStyle = bar;
  ctx.fillRect(0, 0, W, 118);
  ctx.strokeStyle = 'rgba(28, 16, 7, 0.6)';
  ctx.lineWidth = 2;
  for (let y = 16; y < 118; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y + 3);
    ctx.stroke();
  }
  ctx.fillStyle = '#2c1b0d';
  ctx.fillRect(0, 114, W, 4);
}

function drawMenuBg(ctx: Ctx): void {
  const sky = ctx.createLinearGradient(0, 0, 0, 520);
  sky.addColorStop(0, '#1e2a43');
  sky.addColorStop(0.45, '#4c4a63');
  sky.addColorStop(0.72, '#c4745a');
  sky.addColorStop(1, '#f0a45e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 560);
  // low sun
  const sun = ctx.createRadialGradient(870, 400, 20, 870, 400, 190);
  sun.addColorStop(0, 'rgba(255, 236, 170, 0.95)');
  sun.addColorStop(0.25, 'rgba(255, 183, 92, 0.55)');
  sun.addColorStop(1, 'rgba(255, 150, 80, 0)');
  blob(ctx, 870, 400, 200, 200, sun);
  blob(ctx, 870, 400, 52, 52, '#ffe6a2');
  // clouds
  const rng = seeded(91);
  for (let i = 0; i < 8; i += 1) {
    const x = rng() * W;
    const y = 60 + rng() * 250;
    ctx.fillStyle = `rgba(28, 34, 50, ${0.18 + rng() * 0.16})`;
    blob(ctx, x, y, 90 + rng() * 70, 20 + rng() * 10, ctx.fillStyle);
    blob(ctx, x + 60, y - 12, 54 + rng() * 40, 14 + rng() * 8, ctx.fillStyle);
  }
  // distant trees
  for (let i = 0; i < 20; i += 1) {
    const x = i * 70 - 20;
    const y = 470 + ((i * 41) % 36);
    const g = ctx.createRadialGradient(x, y, 8, x, y, 62);
    g.addColorStop(0, '#2b3d27');
    g.addColorStop(1, '#182614');
    blob(ctx, x, y, 64, 48, g);
  }
  // lawn foreground
  const lawn = ctx.createLinearGradient(0, 500, 0, H);
  lawn.addColorStop(0, '#3a5c26');
  lawn.addColorStop(1, '#1e3414');
  ctx.fillStyle = lawn;
  ctx.fillRect(0, 500, W, H - 500);
  for (let r = 0; r < 4; r += 1) {
    ctx.fillStyle = r % 2 === 0 ? 'rgba(180, 230, 120, 0.05)' : 'rgba(10, 30, 4, 0.08)';
    ctx.fillRect(0, 520 + r * 52, W, 52);
  }
  // house silhouette
  ctx.fillStyle = '#1b2433';
  ctx.fillRect(0, 330, 300, 240);
  ctx.beginPath();
  ctx.moveTo(-20, 334);
  ctx.lineTo(150, 232);
  ctx.lineTo(320, 334);
  ctx.closePath();
  ctx.fill();
  // lit windows
  ctx.fillStyle = 'rgba(255, 197, 104, 0.85)';
  ctx.fillRect(52, 380, 56, 46);
  ctx.fillRect(160, 380, 56, 46);
  ctx.fillRect(110, 468, 52, 102);
  ctx.strokeStyle = '#2b2430';
  ctx.lineWidth = 3;
  ctx.strokeRect(52, 380, 56, 46);
  ctx.strokeRect(160, 380, 56, 46);
  // fence
  ctx.fillStyle = 'rgba(24, 28, 24, 0.85)';
  ctx.fillRect(330, 486, 950, 10);
  for (let x = 330; x < 1280; x += 26) {
    ctx.fillRect(x, 462, 8, 82);
  }
  // zombie silhouettes walking in
  const drawSilhouette = (x: number, y: number, s: number, phase: number): void => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = 'rgba(16, 22, 16, 0.88)';
    const leg = Math.sin(phase) * 5;
    ctx.fillRect(-6 + leg, -46, 9, 34);
    ctx.fillRect(10 - leg, -46, 9, 34);
    rr(ctx, -16, -98, 40, 56, 10);
    ctx.fill();
    blob(ctx, -9, -119, 24, 26, ctx.fillStyle);
    ctx.strokeStyle = 'rgba(16, 22, 16, 0.88)';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, -88);
    ctx.lineTo(-38, -82 + leg * 0.6);
    ctx.stroke();
    ctx.restore();
  };
  drawSilhouette(1010, 660, 1.1, 0);
  drawSilhouette(1130, 680, 1.3, 2.1);
  drawSilhouette(1220, 655, 0.95, 4.2);
  // fireflies
  for (let i = 0; i < 26; i += 1) {
    const x = rng() * W;
    const y = 380 + rng() * 300;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 5);
    g.addColorStop(0, 'rgba(240, 255, 170, 0.9)');
    g.addColorStop(1, 'rgba(240, 255, 170, 0)');
    blob(ctx, x, y, 5, 5, g);
  }
  const vig = ctx.createRadialGradient(W / 2, H / 2, 330, W / 2, H / 2, 800);
  vig.addColorStop(0, 'rgba(5, 8, 6, 0)');
  vig.addColorStop(1, 'rgba(5, 8, 6, 0.55)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}

export const ZOMBIE_ANIM: Record<string, string> = {
  'zombie-normal': 'walk-normal',
  'zombie-cone': 'walk-cone',
  'zombie-cone-dmg': 'walk-cone-dmg',
  'zombie-bucket': 'walk-bucket',
  'zombie-bucket-dmg': 'walk-bucket-dmg',
  'zombie-flag': 'walk-flag',
};

export function generateTextures(scene: Phaser.Scene): void {
  makeTex(scene, 'bg', W, H, (ctx) => drawBackground(ctx, false));
  makeTex(scene, 'bg-zh', W, H, (ctx) => drawBackground(ctx, true));
  makeTex(scene, 'menu-bg', W, H, drawMenuBg);

  makeTex(scene, 'sun', 96, 96, (ctx) => {
    const glow = ctx.createRadialGradient(48, 48, 8, 48, 48, 47);
    glow.addColorStop(0, 'rgba(255, 244, 160, 0.85)');
    glow.addColorStop(0.45, 'rgba(255, 214, 66, 0.4)');
    glow.addColorStop(1, 'rgba(255, 196, 30, 0)');
    blob(ctx, 48, 48, 47, 47, glow);
    const core = ctx.createRadialGradient(41, 39, 4, 48, 48, 30);
    core.addColorStop(0, '#fffce0');
    core.addColorStop(0.5, '#ffe25a');
    core.addColorStop(1, '#f5a719');
    blob(ctx, 48, 48, 29, 29, core);
    ctx.strokeStyle = '#e3920d';
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2;
      ctx.strokeStyle = 'rgba(255, 240, 150, 0.8)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(48 + Math.cos(a) * 34, 48 + Math.sin(a) * 34);
      ctx.lineTo(48 + Math.cos(a) * 42, 48 + Math.sin(a) * 42);
      ctx.stroke();
    }
    blob(ctx, 40, 38, 6, 5, 'rgba(255, 255, 255, 0.6)');
  });

  makeTex(scene, 'pea', 28, 28, (ctx) => {
    const g = ctx.createRadialGradient(10, 9, 2, 14, 14, 13);
    g.addColorStop(0, '#c8f58e');
    g.addColorStop(0.55, '#71c33e');
    g.addColorStop(1, '#377d20');
    blob(ctx, 14, 14, 12, 12, g);
    ctx.strokeStyle = '#2b6116';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    blob(ctx, 10, 9, 3.4, 2.6, 'rgba(255, 255, 255, 0.55)');
  });

  makeTex(scene, 'snowpea-shot', 30, 30, (ctx) => {
    const g = ctx.createRadialGradient(10, 9, 2, 15, 15, 14);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.45, '#bdf1ff');
    g.addColorStop(1, '#45a9d0');
    blob(ctx, 15, 15, 13, 13, g);
    ctx.strokeStyle = '#2b7f9c';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 3; i += 1) {
      const a = (i / 3) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(15 - Math.cos(a) * 6, 15 - Math.sin(a) * 6);
      ctx.lineTo(15 + Math.cos(a) * 6, 15 + Math.sin(a) * 6);
      ctx.stroke();
    }
  });

  makeTex(scene, 'sunflower', 92, 120, drawSunflower);
  makeTex(scene, 'peashooter', 96, 116, (ctx) => shooter(ctx, 'green'));
  makeTex(scene, 'repeater', 100, 120, (ctx) => shooter(ctx, 'repeat'));
  makeTex(scene, 'snowpea', 96, 118, (ctx) => shooter(ctx, 'ice'));
  makeTex(scene, 'wallnut', 78, 104, (ctx) => drawWallnut(ctx, false));
  makeTex(scene, 'wallnut-cracked', 78, 104, (ctx) => drawWallnut(ctx, true));
  makeTex(scene, 'cherrybomb', 92, 92, drawCherry);
  makeTex(scene, 'mower', 78, 54, drawMower);
  makeTex(scene, 'shovel', 60, 64, drawShovel);

  makeTex(scene, 'shadow', 96, 30, (ctx) => {
    const g = ctx.createRadialGradient(48, 15, 2, 48, 15, 46);
    g.addColorStop(0, 'rgba(20, 32, 10, 0.42)');
    g.addColorStop(1, 'rgba(20, 32, 10, 0)');
    blob(ctx, 48, 15, 46, 14, g);
  });

  makeTex(scene, 'spark', 12, 12, (ctx) => {
    const g = ctx.createRadialGradient(6, 6, 0, 6, 6, 6);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    blob(ctx, 6, 6, 6, 6, g);
  });

  makeTex(scene, 'leaf-bit', 20, 14, (ctx) => {
    blob(ctx, 10, 7, 9, 6, '#6db63d');
    ctx.strokeStyle = '#3b7a22';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(2, 7);
    ctx.lineTo(18, 7);
    ctx.stroke();
  });

  makeTex(scene, 'smoke', 48, 48, (ctx) => {
    const g = ctx.createRadialGradient(24, 24, 4, 24, 24, 23);
    g.addColorStop(0, 'rgba(80, 70, 56, 0.5)');
    g.addColorStop(1, 'rgba(80, 70, 56, 0)');
    blob(ctx, 24, 24, 23, 23, g);
  });

  const bodies: Array<{
    key: string;
    armor: 'none' | 'cone' | 'cone-dmg' | 'bucket' | 'bucket-dmg';
    flag: boolean;
  }> = [
    { key: 'zombie-normal', armor: 'none', flag: false },
    { key: 'zombie-cone', armor: 'cone', flag: false },
    { key: 'zombie-cone-dmg', armor: 'cone-dmg', flag: false },
    { key: 'zombie-bucket', armor: 'bucket', flag: false },
    { key: 'zombie-bucket-dmg', armor: 'bucket-dmg', flag: false },
    { key: 'zombie-flag', armor: 'none', flag: true },
  ];
  for (const body of bodies) {
    makeTex(scene, `${body.key}-0`, 100, 152, (ctx) => drawZombie(ctx, 0, body.armor, body.flag));
    makeTex(scene, `${body.key}-1`, 100, 152, (ctx) => drawZombie(ctx, 1, body.armor, body.flag));
  }

  makeTex(scene, 'icon-speaker', 44, 44, (ctx) => {
    ctx.fillStyle = '#f3e2bd';
    ctx.beginPath();
    ctx.moveTo(8, 17);
    ctx.lineTo(15, 17);
    ctx.lineTo(23, 9);
    ctx.lineTo(23, 35);
    ctx.lineTo(15, 27);
    ctx.lineTo(8, 27);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5a3a1e';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = '#f3e2bd';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(24, 22, 6, -0.8, 0.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(24, 22, 11, -0.8, 0.8);
    ctx.stroke();
  });

  makeTex(scene, 'icon-muted', 44, 44, (ctx) => {
    ctx.fillStyle = '#f3e2bd';
    ctx.beginPath();
    ctx.moveTo(8, 17);
    ctx.lineTo(15, 17);
    ctx.lineTo(23, 9);
    ctx.lineTo(23, 35);
    ctx.lineTo(15, 27);
    ctx.lineTo(8, 27);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5a3a1e';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = '#e05747';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(28, 15);
    ctx.lineTo(38, 29);
    ctx.moveTo(38, 15);
    ctx.lineTo(28, 29);
    ctx.stroke();
  });

  makeTex(scene, 'icon-pause', 44, 44, (ctx) => {
    ctx.fillStyle = '#f3e2bd';
    rr(ctx, 12, 10, 8, 24, 3);
    ctx.fill();
    rr(ctx, 25, 10, 8, 24, 3);
    ctx.fill();
    ctx.strokeStyle = '#5a3a1e';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  });

  makeTex(scene, 'icon-play', 44, 44, (ctx) => {
    ctx.fillStyle = '#f3e2bd';
    ctx.beginPath();
    ctx.moveTo(14, 9);
    ctx.lineTo(36, 22);
    ctx.lineTo(14, 35);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5a3a1e';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  });

  makeTex(scene, 'flag-icon', 48, 36, (ctx) => {
    ctx.strokeStyle = '#6c4b2a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(8, 34);
    ctx.lineTo(8, 3);
    ctx.stroke();
    ctx.fillStyle = '#cf3d33';
    ctx.beginPath();
    ctx.moveTo(9, 3);
    ctx.lineTo(44, 8);
    ctx.lineTo(38, 18);
    ctx.lineTo(9, 24);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7d1c16';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  });
}

export function createAnimations(scene: Phaser.Scene): void {
  const anims = [
    ['walk-normal', 'zombie-normal'],
    ['walk-cone', 'zombie-cone'],
    ['walk-cone-dmg', 'zombie-cone-dmg'],
    ['walk-bucket', 'zombie-bucket'],
    ['walk-bucket-dmg', 'zombie-bucket-dmg'],
    ['walk-flag', 'zombie-flag'],
  ];
  for (const [anim, key] of anims) {
    if (scene.anims.exists(anim)) continue;
    scene.anims.create({
      key: anim,
      frames: [{ key: `${key}-0` }, { key: `${key}-1` }],
      frameRate: 2.4,
      repeat: -1,
    });
  }
}
