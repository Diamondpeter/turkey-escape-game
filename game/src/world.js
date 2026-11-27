// The game's rules and state, with no drawing and no browser in it: the
// turkey's run and jump, the farmer closing in behind, the farm scrolling
// past with fences, hay bales, ovens, flying knives and puddles, corn and
// drumsticks to grab, score, distance, lives and levels. step() advances one
// fixed step and returns what happened as bit flags, so the caller can react
// (sound, announcements) without the world knowing about screens or sound.
// Nothing here allocates after createWorld returns.

import {
  FIELD,
  PLAYER,
  LIVES,
  FREEDOM_YARDS,
  PX_PER_YARD,
  RUN,
  FARMER,
  KIND_FENCE,
  KIND_HAY,
  KIND_OVEN,
  KIND_KNIFE_FLY,
  KIND_PUDDLE,
  KIND_CORN,
  KIND_DRUMSTICK,
  OBSTACLE,
  SCORE,
  POOL_SIZE,
} from './config.js';

export const EVENT_HIT = 1;
export const EVENT_PICKUP = 2;
export const EVENT_DRUMSTICK = 4;
export const EVENT_CLEAR = 8;
export const EVENT_CAUGHT = 16;
export const EVENT_ESCAPED = 32;

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  const player = {
    x: PLAYER.x,
    y: FIELD.groundY - PLAYER.height,
    width: PLAYER.width,
    height: PLAYER.height,
    vy: 0,
    onGround: true,
    sliding: false,
    invulnerable: 0,
    runPhase: 0,
  };
  const items = [];
  for (let index = 0; index < POOL_SIZE; index += 1) {
    items.push({ active: false, kind: KIND_FENCE, x: 0, y: 0, width: 0, height: 0, cleared: false, bob: 0 });
  }
  // Decorative scroll state the renderer reads: clouds, fence posts, tufts.
  const decor = { clouds: [], posts: [], tufts: [] };
  for (let index = 0; index < 6; index += 1) {
    decor.clouds.push({ x: random() * FIELD.width, y: 40 + random() * 130, scale: 0.6 + random() * 0.9, speed: 8 + random() * 14 });
  }
  for (let index = 0; index < 9; index += 1) {
    decor.posts.push({ x: index * 160, variant: index % 3 });
  }
  for (let index = 0; index < 14; index += 1) {
    decor.tufts.push({ x: random() * FIELD.width, variant: index % 3 });
  }

  const state = {
    player,
    items,
    decor,
    score: 0,
    lives: LIVES,
    level: 1,
    elapsed: 0,
    distancePx: 0,
    distanceYards: 0,
    gap: FARMER.startGap,
    speed: RUN.speedStart,
    spawnTimer: 1.0,
    over: false,
    escaped: false,
    time: 0,
  };

  function reset() {
    player.y = FIELD.groundY - PLAYER.height;
    player.vy = 0;
    player.onGround = true;
    player.sliding = false;
    player.invulnerable = 0;
    player.runPhase = 0;
    for (const item of items) item.active = false;
    state.score = 0;
    state.lives = LIVES;
    state.level = 1;
    state.elapsed = 0;
    state.distancePx = 0;
    state.distanceYards = 0;
    state.gap = FARMER.startGap;
    state.speed = RUN.speedStart;
    state.spawnTimer = 1.0;
    state.over = false;
    state.escaped = false;
    state.time = 0;
  }

  function freeItem() {
    for (let index = 0; index < items.length; index += 1) if (!items[index].active) return items[index];
    return null;
  }

  function spawnInterval() {
    return Math.max(OBSTACLE.minInterval, OBSTACLE.spawnInterval * OBSTACLE.spawnIntervalScale ** (state.level - 1));
  }

  function spawn() {
    const item = freeItem();
    if (item === null) return;
    const roll = random();
    const groundY = FIELD.groundY;
    item.active = true;
    item.cleared = false;
    item.bob = random() * Math.PI * 2;
    item.x = FIELD.width + 40;
    if (roll < OBSTACLE.pickupChance) {
      // A pickup: corn on the ground, or up in the air where a jump grabs it.
      const air = random() < 0.45;
      if (random() < OBSTACLE.drumstickChance) {
        item.kind = KIND_DRUMSTICK;
        item.width = OBSTACLE.drumstick.size;
        item.height = OBSTACLE.drumstick.size;
      } else {
        item.kind = KIND_CORN;
        item.width = OBSTACLE.corn.size;
        item.height = OBSTACLE.corn.size;
      }
      item.y = air ? groundY - 150 - random() * 40 : groundY - item.height - 4;
      return;
    }
    const hazard = random();
    if (hazard < 0.28) {
      item.kind = KIND_FENCE;
      item.width = OBSTACLE.fence.width;
      item.height = OBSTACLE.fence.height;
      item.y = groundY - item.height;
    } else if (hazard < 0.52) {
      item.kind = KIND_HAY;
      item.width = OBSTACLE.hay.width;
      item.height = OBSTACLE.hay.height;
      item.y = groundY - item.height;
    } else if (hazard < 0.72) {
      item.kind = KIND_OVEN;
      item.width = OBSTACLE.oven.width;
      item.height = OBSTACLE.oven.height;
      item.y = groundY - item.height;
    } else if (hazard < 0.88) {
      item.kind = KIND_KNIFE_FLY;
      item.width = OBSTACLE.knifeFly.width;
      item.height = OBSTACLE.knifeFly.height;
      item.y = groundY - OBSTACLE.knifeFly.heightAboveGround;
    } else {
      item.kind = KIND_PUDDLE;
      item.width = OBSTACLE.puddle.width;
      item.height = OBSTACLE.puddle.height;
      item.y = groundY - item.height;
    }
  }

  function playerBox() {
    const height = player.sliding && player.onGround ? PLAYER.slideHeight : PLAYER.height;
    return { x: player.x + 6, y: player.y + (PLAYER.height - height), width: player.width - 12, height };
  }

  /**
   * One fixed step. `jump` is true on the step the player pressed jump,
   * `slide` is true while the slide key is held. With `harmless` set (the
   * title screen's backdrop) the farm scrolls but nothing touches the
   * player and nothing scores.
   */
  function step(dt, jump, slide, harmless) {
    let events = 0;
    state.time += dt;
    state.elapsed += dt;
    state.level = Math.min(RUN.maxLevel, 1 + Math.floor(state.elapsed / RUN.levelSeconds));
    state.speed = Math.min(RUN.speedMax, RUN.speedStart + RUN.speedPerLevel * (state.level - 1));

    // The turkey's own motion.
    if (jump && player.onGround && !state.over) {
      player.vy = -PLAYER.jumpVelocity;
      player.onGround = false;
      player.sliding = false;
    }
    player.sliding = slide && player.onGround;
    if (!player.onGround) {
      player.vy += PLAYER.gravity * dt;
      player.y += player.vy * dt;
      if (player.y >= FIELD.groundY - PLAYER.height) {
        player.y = FIELD.groundY - PLAYER.height;
        player.vy = 0;
        player.onGround = true;
      }
    }
    if (player.invulnerable > 0) player.invulnerable = Math.max(0, player.invulnerable - dt);
    player.runPhase += dt * state.speed * 0.045;

    // The farm scrolls past; distance is the score's backbone.
    const inPuddle = player.onGround && items.some((item) => item.active && item.kind === KIND_PUDDLE && player.x + player.width > item.x && player.x < item.x + item.width);
    const speed = inPuddle ? state.speed * 0.55 : state.speed;
    const scrolled = speed * dt;
    state.distancePx += scrolled;
    // Distance points accrue once, as yards are gained.
    if (!harmless) {
      const yards = Math.floor(state.distancePx / PX_PER_YARD);
      state.score += yards - state.distanceYards;
      state.distanceYards = yards;
    }

    // The farmer: stumbles let him gain, clean running slowly opens the gap.
    if (!harmless && !state.over) {
      state.gap = Math.min(1, state.gap + FARMER.recoverPerSecond * dt);
      if (inPuddle) state.gap = Math.max(0, state.gap - FARMER.puddleLoss * dt);
    }

    // Spawn ahead of the right edge.
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawn();
      state.spawnTimer += spawnInterval() * (0.85 + random() * 0.4);
    }

    // Move the world left and resolve what the turkey meets.
    const box = playerBox();
    for (let index = 0; index < items.length; index += 1) {
      const item = items[index];
      if (!item.active) continue;
      item.x -= scrolled;
      item.bob += dt * 3;
      if (item.x + item.width < -60) {
        item.active = false;
        continue;
      }
      if (harmless || state.over) continue;
      if (!item.cleared && item.x + item.width < player.x) {
        if (item.kind === KIND_FENCE || item.kind === KIND_HAY || item.kind === KIND_OVEN || item.kind === KIND_KNIFE_FLY) {
          item.cleared = true;
          state.score += SCORE.cleared;
          events |= EVENT_CLEAR;
        }
      }
      if (!overlaps(item, box)) continue;
      if (item.kind === KIND_CORN) {
        item.active = false;
        state.score += SCORE.corn;
        events |= EVENT_PICKUP;
      } else if (item.kind === KIND_DRUMSTICK) {
        item.active = false;
        state.score += SCORE.drumstick;
        events |= EVENT_DRUMSTICK;
      } else if (item.kind === KIND_PUDDLE) {
        // Puddles slow the turkey (handled above) but never cost a life.
        continue;
      } else if (player.invulnerable === 0) {
        item.active = false;
        state.lives -= 1;
        state.gap = Math.max(0, state.gap - FARMER.hitLoss);
        player.invulnerable = PLAYER.invulnerable;
        events |= EVENT_HIT;
      }
    }

    // Decor scrolls at its own parallax rates.
    for (const cloud of decor.clouds) {
      cloud.x -= cloud.speed * dt;
      if (cloud.x < -180) {
        cloud.x = FIELD.width + 40 + random() * 120;
        cloud.y = 40 + random() * 130;
      }
    }
    for (const post of decor.posts) {
      post.x -= scrolled * 0.5;
      if (post.x < -40) post.x += 9 * 160;
    }
    for (const tuft of decor.tufts) {
      tuft.x -= scrolled;
      if (tuft.x < -30) tuft.x += FIELD.width + 60;
    }

    if (harmless || state.over) return events;

    // Caught: out of lives, or the farmer closed the gap.
    if (state.lives <= 0 || state.gap <= 0) {
      state.over = true;
      state.escaped = false;
      events |= EVENT_CAUGHT;
      return events;
    }
    // Escaped: the far fence, 1,000 yards out.
    if (state.distanceYards >= FREEDOM_YARDS) {
      state.over = true;
      state.escaped = true;
      events |= EVENT_ESCAPED;
    }
    return events;
  }

  reset();
  return { state, reset, step, playerBox };
}
