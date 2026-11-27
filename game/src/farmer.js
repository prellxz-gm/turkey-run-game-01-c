// The farmer: patrol / chase / search AI with a visible vision cone.
// He walks a waypoint loop, chases the turkey while he can see it, loses it
// after a short blind spell, searches the last-seen spot, then resumes patrol.
// Haystacks and the barn block his line of sight; hiding spots hide the turkey.

import { FARMER } from './config.js';

export const FARMER_PATROL = 'patrol';
export const FARMER_CHASE = 'chase';
export const FARMER_SEARCH = 'search';

function segmentHitsCircle(ax, ay, bx, by, cx, cy, r) {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy || 1;
  let t = ((cx - ax) * dx + (cy - ay) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const px = ax + dx * t;
  const py = ay + dy * t;
  return Math.hypot(px - cx, py - cy) < r;
}

function segmentHitsRect(ax, ay, bx, by, rect) {
  // Sample the segment; cheap and plenty for one blocker per frame.
  for (let i = 0; i <= 12; i += 1) {
    const t = i / 12;
    const x = ax + (bx - ax) * t;
    const y = ay + (by - ay) * t;
    if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) return true;
  }
  return false;
}

export function lineOfSightBlocked(fx, fy, tx, ty, blockers) {
  for (const b of blockers) {
    if (b.kind === 'circle' && segmentHitsCircle(fx, fy, tx, ty, b.x, b.y, b.r)) return true;
    if (b.kind === 'rect' && segmentHitsRect(fx, fy, tx, ty, b)) return true;
  }
  return false;
}

export function createFarmer(waypoints, x, y) {
  return {
    x,
    y,
    angle: 0,
    state: FARMER_PATROL,
    waypointIndex: 0,
    waypoints,
    speedBoost: 0,
    blindTimer: 0,
    searchTimer: 0,
    lastSeenX: x,
    lastSeenY: y,
    searchX: x,
    searchY: y,
    justSpotted: false,
    justLost: false,
  };
}

export function farmerCanSee(farmer, turkey, blockers) {
  const dx = turkey.x - farmer.x;
  const dy = turkey.y - farmer.y;
  const dist = Math.hypot(dx, dy);
  if (dist > FARMER.viewRange) return false;
  if (dist < FARMER.closeSeeRange) {
    return !lineOfSightBlocked(farmer.x, farmer.y, turkey.x, turkey.y, blockers);
  }
  const angleTo = Math.atan2(dy, dx);
  let diff = angleTo - farmer.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  if (Math.abs(diff) > FARMER.viewHalfAngle) return false;
  return !lineOfSightBlocked(farmer.x, farmer.y, turkey.x, turkey.y, blockers);
}

function moveToward(entity, tx, ty, speed, dt) {
  const dx = tx - entity.x;
  const dy = ty - entity.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 1) return true;
  const step = Math.min(dist, speed * dt);
  entity.x += (dx / dist) * step;
  entity.y += (dy / dist) * step;
  entity.angle = Math.atan2(dy, dx);
  return dist - step < 2;
}

export function updateFarmer(farmer, turkey, blockers, dt, events) {
  farmer.justSpotted = false;
  farmer.justLost = false;
  const seen = !turkey.hidden && farmerCanSee(farmer, turkey, blockers);
  const chaseSpeed = FARMER.chaseSpeed + farmer.speedBoost;
  const distToTurkey = Math.hypot(turkey.x - farmer.x, turkey.y - farmer.y);

  if (farmer.state === FARMER_PATROL) {
    if (seen) {
      farmer.state = FARMER_CHASE;
      farmer.justSpotted = true;
      events.spotted = true;
    } else {
      const wp = farmer.waypoints[farmer.waypointIndex];
      if (moveToward(farmer, wp.x, wp.y, FARMER.patrolSpeed, dt)) {
        farmer.waypointIndex = (farmer.waypointIndex + 1) % farmer.waypoints.length;
      }
    }
  }

  if (farmer.state === FARMER_CHASE) {
    if (seen) {
      farmer.lastSeenX = turkey.x;
      farmer.lastSeenY = turkey.y;
      farmer.blindTimer = 0;
      moveToward(farmer, turkey.x, turkey.y, chaseSpeed, dt);
    } else {
      farmer.blindTimer += dt;
      moveToward(farmer, farmer.lastSeenX, farmer.lastSeenY, chaseSpeed, dt);
      if (farmer.blindTimer >= FARMER.loseSightTime) {
        farmer.state = FARMER_SEARCH;
        farmer.searchTimer = 0;
        farmer.searchX = farmer.lastSeenX;
        farmer.searchY = farmer.lastSeenY;
        farmer.justLost = true;
        events.lost = true;
      }
    }
    if (distToTurkey <= FARMER.catchRadius) events.caught = true;
  }

  if (farmer.state === FARMER_SEARCH) {
    if (seen) {
      farmer.state = FARMER_CHASE;
      farmer.justSpotted = true;
      events.spotted = true;
    } else {
      farmer.searchTimer += dt;
      const arrived = moveToward(farmer, farmer.searchX, farmer.searchY, FARMER.searchSpeed, dt);
      if (arrived || farmer.searchTimer >= FARMER.searchTime) {
        farmer.state = FARMER_PATROL;
        // Resume at the nearest waypoint so the loop stays sensible.
        let best = 0;
        let bestDist = Infinity;
        farmer.waypoints.forEach((wp, i) => {
          const d = Math.hypot(wp.x - farmer.x, wp.y - farmer.y);
          if (d < bestDist) {
            bestDist = d;
            best = i;
          }
        });
        farmer.waypointIndex = best;
      }
    }
  }

  return farmer.state;
}

export function lureFarmer(farmer, x, y) {
  farmer.state = FARMER_SEARCH;
  farmer.searchTimer = 0;
  farmer.searchX = x;
  farmer.searchY = y;
  farmer.lastSeenX = x;
  farmer.lastSeenY = y;
  farmer.blindTimer = 0;
}
