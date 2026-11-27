// The screenshot scenes behind ?shot=start|play|escaped|caught. Each one
// plays the real rules forward from a fresh world for a fixed time, steered
// by an autopilot, so the frame is what a short game really looks like and
// the same seed always gives the same frame.
//
// The good pilot looks ahead: it jumps jumpable hazards in range and slides
// under flying knives. The bad pilot never jumps, so it is caught out once
// the hazards speed up — as a hurried player is. The escape scene lets the
// good pilot run until the turkey reaches 1,000 yards.

import { FIELD, PLAYER, STEP, FREEDOM_YARDS, KIND_KNIFE_FLY, KIND_PUDDLE, KIND_CORN, KIND_DRUMSTICK } from './config.js';
import { EVENT_CAUGHT, EVENT_ESCAPED } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 6;
const PLAY_SECONDS = 24;
const LIMIT_SECONDS = 900;

/** How far ahead, in pixels, the pilot reacts to a hazard. */
const LOOK_AHEAD = 330;

function nearestHazard(state) {
  let nearest = null;
  for (const item of state.items) {
    // Only hazards matter here: puddles slow the turkey but never hurt it,
    // and pickups are never worth jumping for.
    if (!item.active || item.kind === KIND_PUDDLE || item.kind === KIND_CORN || item.kind === KIND_DRUMSTICK) continue;
    const front = item.x + item.width;
    if (front < state.player.x) continue;
    if (nearest === null || item.x < nearest.x) nearest = item;
  }
  return nearest;
}

/** Returns { jump, slide } for this step. */
function autopilot(state, good) {
  if (!good) return { jump: false, slide: false };
  const hazard = nearestHazard(state);
  if (hazard === null) return { jump: false, slide: false };
  const gap = hazard.x - (state.player.x + PLAYER.width);
  if (hazard.kind === KIND_KNIFE_FLY) {
    // A knife at head height: slide under it while it passes overhead.
    if (gap < LOOK_AHEAD && gap > -20) return { jump: false, slide: true };
    return { jump: false, slide: false };
  }
  // Jumpable hazard: the jump carries the turkey ~0.88 s in the air, so the
  // jump must start late enough that the hazard has passed underneath
  // before the turkey drops back below its top — 100 px ahead of the
  // turkey's nose works for fences, hay bales and ovens alike.
  if (gap < 100 && gap > -10 && state.player.onGround) return { jump: true, slide: false };
  return { jump: false, slide: false };
}

/**
 * Set `world` to the named scene and return the screen to draw over it and
 * the best score to show. Names: start, play, escaped, caught.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'escaped' && name !== 'caught') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) world.step(STEP, false, false, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const good = name !== 'caught';
  for (let index = 0; index < LIMIT_SECONDS / STEP; index += 1) {
    const move = autopilot(world.state, good);
    const events = world.step(STEP, move.jump, move.slide, false);
    if (events & EVENT_CAUGHT) return { screen: SCREEN_OVER, best: world.state.score };
    if (events & EVENT_ESCAPED) return { screen: SCREEN_OVER, best: world.state.score };
    if (name === 'play' && world.state.elapsed >= PLAY_SECONDS) {
      return { screen: SCREEN_PLAY, best: world.state.score };
    }
    if (name === 'escaped' && world.state.distanceYards >= FREEDOM_YARDS) {
      return { screen: SCREEN_OVER, best: world.state.score };
    }
  }
  return { screen: SCREEN_PLAY, best: world.state.score };
}
