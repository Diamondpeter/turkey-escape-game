// The renderer: every pixel of Gobble Dash. A fixed 1280x720 logical field is
// scaled to the window. The farm is painted in parallax layers — sunset sky,
// drifting clouds, far hills with a barn, a mid fence line, then the scrolling
// ground — with a running turkey, a chasing farmer, ovens, knives, fences,
// corn and drumsticks, dust, feathers and confetti. No images, no assets:
// everything is drawn with the canvas API.

import {
  FIELD,
  PLAYER,
  FREEDOM_YARDS,
  KIND_FENCE,
  KIND_HAY,
  KIND_OVEN,
  KIND_KNIFE_FLY,
  KIND_PUDDLE,
  KIND_CORN,
  KIND_DRUMSTICK,
  PALETTE,
  FONT,
} from './config.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fill();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const particles = [];
  let shake = 0;

  function burst(x, y, kind, count) {
    for (let index = 0; index < count; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 220;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        life: 0.5 + Math.random() * 0.7,
        age: 0,
        size: 3 + Math.random() * 6,
        kind,
        spin: (Math.random() - 0.5) * 8,
        rotation: Math.random() * Math.PI,
        color:
          kind === 'feather'
            ? ['#a0522d', '#d2691e', '#e8a33c'][index % 3]
            : kind === 'confetti'
              ? ['#ffd23e', '#ff4d3d', '#5d9a3d', '#4d8fd1', '#e8a33c'][index % 5]
              : '#c9a06a',
      });
    }
  }

  function stepParticles(dt) {
    for (let index = particles.length - 1; index >= 0; index -= 1) {
      const p = particles[index];
      p.age += dt;
      if (p.age >= p.life) {
        particles.splice(index, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.kind === 'dust' ? -40 * dt : 320 * dt;
      p.vx *= 0.98;
      p.rotation += p.spin * dt;
    }
    if (shake > 0) shake = Math.max(0, shake - dt * 26);
  }

  function drawSky() {
    const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
    gradient.addColorStop(0, PALETTE.skyTop);
    gradient.addColorStop(0.55, PALETTE.skyMid);
    gradient.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, FIELD.groundY + 2);
    // Low sun with a warm glow.
    ctx.fillStyle = PALETTE.sunGlow;
    ellipse(ctx, 1020, 470, 150, 150);
    ctx.fillStyle = PALETTE.sun;
    ellipse(ctx, 1020, 470, 78, 78);
    ctx.fillStyle = 'rgba(255, 220, 140, 0.7)';
    ellipse(ctx, 1000, 450, 30, 22);
  }

  function drawClouds(decor) {
    ctx.fillStyle = 'rgba(255, 214, 170, 0.5)';
    for (const cloud of decor.clouds) {
      const { x, y, scale } = cloud;
      ellipse(ctx, x, y, 52 * scale, 18 * scale);
      ellipse(ctx, x + 34 * scale, y + 6 * scale, 38 * scale, 14 * scale);
      ellipse(ctx, x - 36 * scale, y + 8 * scale, 30 * scale, 12 * scale);
    }
  }

  function drawHills() {
    ctx.fillStyle = PALETTE.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.groundY);
    for (let x = 0; x <= FIELD.width; x += 40) {
      ctx.lineTo(x, FIELD.groundY - 120 - Math.sin(x * 0.004) * 46 - Math.sin(x * 0.011 + 2) * 18);
    }
    ctx.lineTo(FIELD.width, FIELD.groundY);
    ctx.closePath();
    ctx.fill();
    // Barn and silo on the far hill.
    ctx.fillStyle = PALETTE.barn;
    ctx.fillRect(880, FIELD.groundY - 168, 150, 96);
    ctx.fillStyle = PALETTE.barnRoof;
    ctx.beginPath();
    ctx.moveTo(872, FIELD.groundY - 168);
    ctx.lineTo(955, FIELD.groundY - 214);
    ctx.lineTo(1038, FIELD.groundY - 168);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.hillNear;
    ctx.fillRect(1050, FIELD.groundY - 196, 44, 124);
    ellipse(ctx, 1072, FIELD.groundY - 196, 24, 12);
    ctx.fillStyle = PALETTE.tree;
    for (const [tx, ty, s] of [[180, FIELD.groundY - 96, 1], [250, FIELD.groundY - 84, 0.8], [700, FIELD.groundY - 104, 1.1], [1180, FIELD.groundY - 92, 0.9]]) {
      ellipse(ctx, tx, ty - 34 * s, 26 * s, 40 * s);
      ctx.fillRect(tx - 4 * s, ty - 34 * s, 8 * s, 36 * s);
    }
  }

  function drawFenceLine(decor) {
    ctx.strokeStyle = PALETTE.fenceWood;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.groundY - 46);
    ctx.lineTo(FIELD.width, FIELD.groundY - 46);
    ctx.moveTo(0, FIELD.groundY - 22);
    ctx.lineTo(FIELD.width, FIELD.groundY - 22);
    ctx.stroke();
    ctx.fillStyle = PALETTE.fenceWood;
    for (const post of decor.posts) {
      ctx.fillRect(post.x - 4, FIELD.groundY - 62, 8, 62);
      ctx.beginPath();
      ctx.moveTo(post.x - 7, FIELD.groundY - 62);
      ctx.lineTo(post.x, FIELD.groundY - 72);
      ctx.lineTo(post.x + 7, FIELD.groundY - 62);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawGround(decor, time) {
    ctx.fillStyle = PALETTE.groundTop;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 10);
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(0, FIELD.groundY + 10, FIELD.width, FIELD.height - FIELD.groundY - 10);
    ctx.fillStyle = PALETTE.groundDark;
    for (const tuft of decor.tufts) {
      const { x, variant } = tuft;
      ctx.beginPath();
      ctx.moveTo(x, FIELD.groundY + 12);
      ctx.lineTo(x + 3, FIELD.groundY + 2 - variant * 2);
      ctx.lineTo(x + 6, FIELD.groundY + 12);
      ctx.closePath();
      ctx.fill();
      ellipse(ctx, x + 22, FIELD.groundY + 52, 7, 4);
    }
    // A few stones that drift with the ground.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    ellipse(ctx, (time * 30) % 1400 - 60, FIELD.groundY + 34, 9, 5);
  }

  function drawTurkey(player, time) {
    const x = player.x + PLAYER.width / 2;
    const ground = FIELD.groundY;
    const running = player.onGround && !player.sliding;
    const phase = player.runPhase;
    const bob = running ? Math.abs(Math.sin(phase)) * 4 : 0;
    const bodyY = player.y + PLAYER.height / 2 - bob;
    const blink = player.invulnerable > 0 && Math.floor(time * 12) % 2 === 0;
    if (blink) ctx.globalAlpha = 0.35;

    if (player.sliding) {
      // Low slide: body flattened, tail up, feet tucked.
      ctx.fillStyle = PALETTE.turkeyBody;
      ellipse(ctx, x, ground - 16, 36, 15);
      ctx.fillStyle = PALETTE.turkeyTail[1];
      for (let i = 0; i < 3; i += 1) ellipse(ctx, x - 30 - i * 4, ground - 30 + i * 6, 12, 5, -0.7 - i * 0.25);
      ctx.fillStyle = PALETTE.turkeyHead;
      ellipse(ctx, x + 34, ground - 26, 13, 11);
      ctx.fillStyle = PALETTE.beak;
      ctx.beginPath();
      ctx.moveTo(x + 44, ground - 28);
      ctx.lineTo(x + 58, ground - 23);
      ctx.lineTo(x + 44, ground - 20);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1a1a1a';
      ellipse(ctx, x + 36, ground - 30, 2.5, 2.5);
    } else {
      // Tail fan.
      for (let i = 0; i < 5; i += 1) {
        ctx.fillStyle = PALETTE.turkeyTail[i];
        const angle = -1.1 + i * 0.55;
        ellipse(ctx, x - 26 + Math.cos(angle) * 26, bodyY - 6 + Math.sin(angle) * 26, 13, 7, angle);
      }
      // Legs: running legs reach the ground, alternating with the run cycle;
      // in the air they tuck up under the body.
      ctx.strokeStyle = '#e8a33c';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      if (player.onGround) {
        const legSwing = running ? Math.sin(phase) * 14 : 0;
        ctx.beginPath();
        ctx.moveTo(x - 8, bodyY + 18);
        ctx.lineTo(x - 8 + legSwing, ground);
        ctx.moveTo(x + 8, bodyY + 18);
        ctx.lineTo(x + 8 - legSwing, ground);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(x - 8, bodyY + 18);
        ctx.lineTo(x - 2, bodyY + 26);
        ctx.moveTo(x + 8, bodyY + 18);
        ctx.lineTo(x + 14, bodyY + 26);
        ctx.stroke();
      }
      // Body.
      ctx.fillStyle = PALETTE.turkeyBody;
      ellipse(ctx, x, bodyY, 30, 24);
      ctx.fillStyle = PALETTE.turkeyDark;
      ellipse(ctx, x - 6, bodyY + 8, 20, 12);
      // Wing, flapping.
      const flap = running ? Math.sin(phase * 1.6) * 0.35 : Math.sin(time * 2) * 0.08;
      ctx.fillStyle = PALETTE.turkeyDark;
      ellipse(ctx, x - 4, bodyY - 2, 20, 11, -0.25 + flap);
      // Neck and head.
      ctx.fillStyle = PALETTE.turkeyBody;
      ctx.fillRect(x + 18, bodyY - 26, 10, 26);
      ctx.fillStyle = PALETTE.turkeyHead;
      ellipse(ctx, x + 26, bodyY - 30, 13, 12);
      ctx.fillStyle = PALETTE.turkeyHeadBlue;
      ellipse(ctx, x + 30, bodyY - 34, 6, 4);
      ctx.fillStyle = PALETTE.beak;
      ctx.beginPath();
      ctx.moveTo(x + 36, bodyY - 32);
      ctx.lineTo(x + 50, bodyY - 27);
      ctx.lineTo(x + 36, bodyY - 24);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.wattle;
      ellipse(ctx, x + 34, bodyY - 18, 4, 7);
      ctx.fillStyle = '#1a1a1a';
      ellipse(ctx, x + 29, bodyY - 33, 2.5, 2.5);
    }
    ctx.globalAlpha = 1;
  }

  function drawFarmer(gap, time, running) {
    // The farmer runs in from the left; the smaller the gap, the closer he is.
    const x = 40 + gap * 130;
    const ground = FIELD.groundY;
    const phase = time * 11;
    const bob = running ? Math.abs(Math.sin(phase)) * 3 : 0;
    const bodyY = ground - 52 - bob;
    // Legs.
    const swing = running ? Math.sin(phase) * 16 : 0;
    ctx.strokeStyle = PALETTE.farmerOveralls;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, bodyY + 22);
    ctx.lineTo(x - 6 + swing, ground);
    ctx.moveTo(x + 4, bodyY + 22);
    ctx.lineTo(x + 10 - swing, ground);
    ctx.stroke();
    // Overalls and shirt.
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(x - 12, bodyY + 2, 28, 24);
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.fillRect(x - 14, bodyY - 18, 32, 22);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 14, bodyY - 8);
    ctx.lineTo(x + 18, bodyY - 8);
    ctx.moveTo(x - 2, bodyY - 18);
    ctx.lineTo(x - 2, bodyY + 4);
    ctx.stroke();
    // Arm reaching forward with the net.
    ctx.strokeStyle = PALETTE.farmerSkin;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + 12, bodyY - 10);
    ctx.lineTo(x + 44, bodyY - 26);
    ctx.stroke();
    ctx.strokeStyle = '#8a6a2e';
    ctx.lineWidth = 3;
    ellipse(ctx, x + 58, bodyY - 30, 16, 12, -0.3);
    ctx.strokeStyle = 'rgba(220, 225, 235, 0.65)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 44, bodyY - 30);
    ctx.lineTo(x + 72, bodyY - 30);
    ctx.moveTo(x + 58, bodyY - 42);
    ctx.lineTo(x + 58, bodyY - 18);
    ctx.stroke();
    // Head and straw hat.
    ctx.fillStyle = PALETTE.farmerSkin;
    ellipse(ctx, x + 2, bodyY - 30, 12, 12);
    ctx.fillStyle = PALETTE.farmerHat;
    ellipse(ctx, x + 2, bodyY - 38, 20, 6);
    ctx.beginPath();
    ctx.moveTo(x - 10, bodyY - 38);
    ctx.lineTo(x + 2, bodyY - 54);
    ctx.lineTo(x + 14, bodyY - 38);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ellipse(ctx, x + 6, bodyY - 32, 2, 2);
    // Angry moustache.
    ctx.strokeStyle = '#4a2c14';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 2, bodyY - 24);
    ctx.lineTo(x + 10, bodyY - 24);
    ctx.stroke();
  }

  function drawObstacle(item, time) {
    const { x, y, width, height, kind } = item;
    if (kind === KIND_FENCE) {
      ctx.fillStyle = PALETTE.fenceWood;
      ctx.fillRect(x, y, 6, height);
      ctx.fillRect(x + width - 6, y, 6, height);
      ctx.fillRect(x - 6, y + 14, width + 12, 7);
      ctx.fillRect(x - 6, y + 38, width + 12, 7);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 3, y - 8);
      ctx.lineTo(x + 6, y);
      ctx.moveTo(x + width - 6, y);
      ctx.lineTo(x + width - 3, y - 8);
      ctx.lineTo(x + width, y);
      ctx.closePath();
      ctx.fill();
    } else if (kind === KIND_HAY) {
      ctx.fillStyle = PALETTE.hay;
      roundRect(ctx, x, y, width, height, 16);
      ctx.fill();
      ctx.strokeStyle = PALETTE.hayDark;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x + width / 2, y + height - 8, width / 2 - 6, Math.PI, 0);
      ctx.arc(x + width / 2, y + height - 22, width / 2 - 12, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = PALETTE.hayDark;
      ellipse(ctx, x + width / 2, y + 8, width / 2 - 8, 5);
    } else if (kind === KIND_OVEN) {
      // The oven: a hot box with a glowing door and a smoking chimney.
      ctx.fillStyle = PALETTE.oven;
      roundRect(ctx, x, y, width, height, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.ovenDoor;
      roundRect(ctx, x + 12, y + height - 52, width - 24, 40, 6);
      ctx.fill();
      const flicker = 0.7 + Math.sin(time * 9 + x) * 0.3;
      ctx.fillStyle = `rgba(255, 140, 26, ${0.55 + flicker * 0.35})`;
      ellipse(ctx, x + width / 2, y + height - 32, 18, 12);
      ctx.fillStyle = PALETTE.fireCore;
      ellipse(ctx, x + width / 2, y + height - 30, 9, 6);
      ctx.fillStyle = PALETTE.oven;
      ctx.fillRect(x + width - 26, y - 26, 18, 28);
      ctx.fillStyle = 'rgba(200, 200, 210, 0.35)';
      ellipse(ctx, x + width - 17, y - 34 - Math.sin(time * 2 + x) * 4, 8, 6);
      ellipse(ctx, x + width - 12, y - 48 - Math.sin(time * 2 + x) * 4, 6, 5);
      // Heat shimmer above the oven.
      ctx.strokeStyle = 'rgba(255, 160, 60, 0.5)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i += 1) {
        const sx = x + 14 + i * 26;
        ctx.beginPath();
        ctx.moveTo(sx, y - 6);
        ctx.quadraticCurveTo(sx + 6, y - 16, sx, y - 26);
        ctx.stroke();
      }
    } else if (kind === KIND_KNIFE_FLY) {
      // A carving knife flying at head height — slide under it.
      const bobY = y + Math.sin(item.bob) * 4;
      ctx.save();
      ctx.translate(x + width / 2, bobY + height / 2);
      ctx.rotate(-0.06);
      ctx.fillStyle = PALETTE.knifeBlade;
      ctx.beginPath();
      ctx.moveTo(-width / 2 + 26, -height / 2);
      ctx.lineTo(width / 2, -4);
      ctx.lineTo(width / 2, 4);
      ctx.lineTo(-width / 2 + 26, height / 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.knifeEdge;
      ctx.fillRect(-width / 2 + 26, -height / 2, width - 26, 3);
      ctx.fillStyle = PALETTE.knifeHandle;
      roundRect(ctx, -width / 2, -height / 2 - 2, 30, height + 4, 5);
      ctx.fill();
      ctx.restore();
      // Motion lines behind it.
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.moveTo(x + width + 8 + i * 4, bobY + 4 + i * 8);
        ctx.lineTo(x + width + 30 + i * 4, bobY + 4 + i * 8);
        ctx.stroke();
      }
    } else if (kind === KIND_PUDDLE) {
      ctx.fillStyle = PALETTE.puddle;
      ellipse(ctx, x + width / 2, y + height / 2, width / 2, height / 2 + 3);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ellipse(ctx, x + width / 2 - 12, y + 4, 18, 3);
    } else if (kind === KIND_CORN) {
      const bounce = Math.sin(item.bob) * 3;
      ctx.fillStyle = PALETTE.cornHusk;
      ctx.beginPath();
      ctx.moveTo(x + width / 2, y + height + bounce);
      ctx.lineTo(x - 4, y + height + 12 + bounce);
      ctx.lineTo(x + width / 2 + 4, y + height + 2 + bounce);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.corn;
      ellipse(ctx, x + width / 2, y + height / 2 + bounce, 11, 15);
      ctx.fillStyle = 'rgba(180, 130, 20, 0.7)';
      for (let row = -1; row <= 1; row += 1) {
        ellipse(ctx, x + width / 2 - 5, y + height / 2 + row * 8 + bounce, 2, 2);
        ellipse(ctx, x + width / 2 + 5, y + height / 2 + row * 8 + bounce, 2, 2);
      }
    } else if (kind === KIND_DRUMSTICK) {
      const pulse = 0.6 + Math.sin(item.bob * 1.5) * 0.4;
      ctx.fillStyle = `rgba(255, 210, 62, ${0.35 + pulse * 0.3})`;
      ellipse(ctx, x + width / 2, y + height / 2, 26, 26);
      ctx.fillStyle = PALETTE.drumstick;
      ellipse(ctx, x + width / 2 - 4, y + height / 2 + 2, 13, 12, -0.5);
      ctx.strokeStyle = '#f4ead8';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + width / 2 + 8, y + height / 2 - 6);
      ctx.lineTo(x + width / 2 + 20, y + height / 2 - 16);
      ctx.stroke();
      ctx.fillStyle = '#f4ead8';
      ellipse(ctx, x + width / 2 + 22, y + height / 2 - 18, 4, 4);
    }
  }

  function drawParticles() {
    for (const p of particles) {
      const alpha = 1 - p.age / p.life;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      if (p.kind === 'confetti') ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      else ellipse(ctx, 0, 0, p.size, p.size * 0.7);
      ctx.restore();
    }
  }

  function drawHud(state, best, muted) {
    ctx.fillStyle = 'rgba(20, 12, 24, 0.55)';
    roundRect(ctx, 14, 12, 250, 64, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 26px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(`SCORE ${state.score}`, 28, 40);
    ctx.font = `500 15px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`BEST ${Math.max(best, state.score)}`, 28, 62);

    // Distance to freedom, top centre: label above the bar, bar below it.
    const barX = FIELD.width / 2 - 210;
    const barY = 18;
    const progress = Math.min(1, state.distanceYards / FREEDOM_YARDS);
    ctx.fillStyle = 'rgba(20, 12, 24, 0.55)';
    roundRect(ctx, barX - 10, barY - 6, 440, 56, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 15px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(`FREEDOM  ${state.distanceYards} / ${FREEDOM_YARDS} yds`, FIELD.width / 2, barY + 12);
    ctx.fillStyle = '#3a2a1e';
    roundRect(ctx, barX, barY + 24, 420, 12, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    roundRect(ctx, barX, barY + 24, 420 * progress, 12, 6);
    ctx.fill();
    // Turkey marker and barn at the end of the bar.
    ellipse(ctx, barX + 420 * progress, barY + 30, 9, 7);
    ctx.fillStyle = PALETTE.barn;
    ctx.fillRect(barX + 414, barY + 8, 12, 14);

    // Hearts and level, top right.
    ctx.textAlign = 'right';
    for (let i = 0; i < 3; i += 1) {
      const hx = FIELD.width - 30 - i * 34;
      ctx.fillStyle = i < state.lives ? '#ff5a4d' : 'rgba(255, 255, 255, 0.25)';
      ctx.beginPath();
      ctx.moveTo(hx, 44);
      ctx.bezierCurveTo(hx - 12, 30, hx - 22, 40, hx, 54);
      ctx.bezierCurveTo(hx + 22, 40, hx + 12, 30, hx, 44);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 16px ${FONT}`;
    ctx.fillText(`LEVEL ${state.level}`, FIELD.width - 24, 78);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `500 14px ${FONT}`;
    ctx.fillText(muted ? 'M — muted' : 'M — sound on', FIELD.width - 24, 98);
  }

  function drawPanel(title, lines, accent) {
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, FIELD.width / 2 - 330, 150, 660, 400, 18);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    roundRect(ctx, FIELD.width / 2 - 330, 150, 660, 400, 18);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.font = `800 54px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(title, FIELD.width / 2, 224);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `500 21px ${FONT}`;
    lines.forEach((line, index) => {
      ctx.fillText(line, FIELD.width / 2, 276 + index * 34);
    });
  }

  function draw(state, screen, best, muted) {
    const width = canvas.width;
    const height = canvas.height;
    const scale = Math.min(width / FIELD.width, height / FIELD.height);
    const offsetX = (width - FIELD.width * scale) / 2;
    const offsetY = (height - FIELD.height * scale) / 2;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#140c18';
    ctx.fillRect(0, 0, width, height);
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    if (shake > 0) {
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    }

    drawSky();
    drawClouds(state.decor);
    drawHills();
    drawFenceLine(state.decor);
    drawGround(state.decor, state.time);

    // The world, in play order: farmer behind, obstacles, turkey, particles.
    const running = screen === SCREEN_PLAY || screen === SCREEN_TITLE;
    if (screen !== SCREEN_OVER || !state.escaped) drawFarmer(state.gap, state.time, running);
    for (const item of state.items) {
      if (item.active) drawObstacle(item, state.time);
    }
    drawTurkey(state.player, state.time);
    drawParticles();

    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) {
      drawHud(state, best, muted);
    }
    if (screen === SCREEN_PAUSED) {
      ctx.fillStyle = 'rgba(10, 6, 12, 0.45)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      drawPanel('PAUSED', ['Take a breath. The farmer waits for no turkey.', 'Press P or Enter to keep running.'], PALETTE.gold);
    } else if (screen === SCREEN_TITLE) {
      ctx.fillStyle = 'rgba(20, 10, 20, 0.35)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      drawPanel('GOBBLE DASH', [
        'The Great Thanksgiving Escape',
        'Jump the fences, slide under the knives,',
        'dodge the ovens — and outrun the farmer',
        'for 1,000 yards to freedom.',
        '',
        'SPACE / click - jump      DOWN - slide      P - pause',
        'Press SPACE or click to run!',
      ], PALETTE.gold);
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `500 16px ${FONT}`;
      ctx.textAlign = 'center';
      if (best > 0) ctx.fillText(`Best score: ${best}`, FIELD.width / 2, 520);
    } else if (screen === SCREEN_OVER) {
      if (state.escaped) {
        drawPanel('ESCAPED!', [
          '1,000 yards to freedom!',
          'The turkey lives to gobble another day.',
          `Score ${state.score}   •   Best ${Math.max(best, state.score)}`,
          '',
          'Press ENTER or click to run again.',
        ], PALETTE.gold);
      } else {
        drawPanel('CAUGHT!', [
          'The farmer got his dinner.',
          'The oven was already hot…',
          `Score ${state.score}   •   Distance ${state.distanceYards} yds   •   Best ${Math.max(best, state.score)}`,
          '',
          'Press ENTER or click to run again.',
        ], PALETTE.danger);
      }
    }
  }

  return {
    draw,
    stepParticles,
    burst,
    addShake(amount) {
      shake = Math.max(shake, amount);
    },
    dust(x, y) {
      if (particles.length < 120 && Math.random() < 0.35) {
        particles.push({
          x: x + (Math.random() - 0.5) * 20,
          y,
          vx: -30 - Math.random() * 40,
          vy: -20 - Math.random() * 30,
          life: 0.5,
          age: 0,
          size: 3 + Math.random() * 4,
          kind: 'dust',
          spin: 0,
          rotation: 0,
          color: '#c9a06a',
        });
      }
    },
  };
}
