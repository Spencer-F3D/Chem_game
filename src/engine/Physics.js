// Pure 3D collision & camera pullback math (headless-testable, zero DOM).

export function resolveActorVsBoxes(actor, boxes, radius, height, stepHeight = 0.28) {
  let grounded = false;
  let groundY = 0;

  // 1. Ground plane check (y = 0)
  if (actor.y <= 0) {
    actor.y = 0;
    if (actor.vy < 0) actor.vy = 0;
    grounded = true;
    groundY = 0;
  }

  // 2. Vertical landing & ceiling check against active boxes
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    if (b.active === false) continue;

    // Check XZ circle overlap with box
    const cx = Math.max(b.minX, Math.min(actor.x, b.maxX));
    const cz = Math.max(b.minZ, Math.min(actor.z, b.maxZ));
    const dx = actor.x - cx;
    const dz = actor.z - cz;
    if (dx * dx + dz * dz >= radius * radius) continue;

    const top = b.maxY;
    const bottom = b.minY;

    // Standing / landing on top or stepping up onto low ledge
    if (actor.vy <= 0 && actor.y >= top - stepHeight && actor.y <= top + 0.14) {
      if (top >= groundY) {
        actor.y = top;
        actor.vy = 0;
        grounded = true;
        groundY = top;
      }
    } else if (actor.vy > 0 && actor.y + height > bottom && actor.y < bottom) {
      // Ceiling bonk
      actor.y = bottom - height;
      actor.vy = 0;
    }
  }

  // 3. Iterative horizontal circle-vs-AABB separation (3 iterations)
  for (let iter = 0; iter < 3; iter++) {
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      if (b.active === false) continue;

      // Ignore boxes strictly below feet (with stepHeight tolerance) or strictly above head
      if (actor.y >= b.maxY - stepHeight * 0.5 || actor.y + height <= b.minY + 0.05) {
        continue;
      }

      const cx = Math.max(b.minX, Math.min(actor.x, b.maxX));
      const cz = Math.max(b.minZ, Math.min(actor.z, b.maxZ));
      const dx = actor.x - cx;
      const dz = actor.z - cz;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        if (distSq > 1e-8) {
          const dist = Math.sqrt(distSq);
          const push = radius - dist;
          actor.x += (dx / dist) * push;
          actor.z += (dz / dist) * push;
        } else {
          // Degenerate center inside AABB: push out along shallowest axis
          const dLeft = Math.abs(actor.x - b.minX);
          const dRight = Math.abs(b.maxX - actor.x);
          const dFront = Math.abs(b.maxZ - actor.z);
          const dBack = Math.abs(actor.z - b.minZ);
          const minD = Math.min(dLeft, dRight, dFront, dBack);
          if (minD === dLeft) actor.x = b.minX - radius;
          else if (minD === dRight) actor.x = b.maxX + radius;
          else if (minD === dBack) actor.z = b.minZ - radius;
          else actor.z = b.maxZ + radius;
        }
      }
    }
  }

  return { grounded, groundY };
}

export function resolveCircleVsCircle(a, b, rA, rB, weightA = 0.5) {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  const minDist = rA + rB;
  const distSq = dx * dx + dz * dz;
  if (distSq >= minDist * minDist) return false;

  if (distSq > 1e-8) {
    const dist = Math.sqrt(distSq);
    const overlap = minDist - dist;
    const nx = dx / dist;
    const nz = dz / dist;
    a.x += nx * overlap * weightA;
    a.z += nz * overlap * weightA;
    b.x -= nx * overlap * (1 - weightA);
    b.z -= nz * overlap * (1 - weightA);
  } else {
    // Exact overlap escape vector (no NaN)
    a.x += minDist * weightA;
    b.x -= minDist * (1 - weightA);
  }
  return true;
}

export function clampToArena(actor, bounds, radius) {
  if (actor.x < bounds.minX + radius) actor.x = bounds.minX + radius;
  if (actor.x > bounds.maxX - radius) actor.x = bounds.maxX - radius;
  if (actor.z < bounds.minZ + radius) actor.z = bounds.minZ + radius;
  if (actor.z > bounds.maxZ - radius) actor.z = bounds.maxZ - radius;
}

// Ray-AABB slab intersection returning [0..1] fraction along ray from origin to target
export function raycastCameraDistance(pivot, desiredPos, boxes, minFloorY = 0.45) {
  const dirX = desiredPos.x - pivot.x;
  const dirY = desiredPos.y - pivot.y;
  const dirZ = desiredPos.z - pivot.z;
  let bestT = 1.0;

  // Floor clamp
  if (desiredPos.y < minFloorY && dirY < -1e-5) {
    const tFloor = (minFloorY - pivot.y) / dirY;
    if (tFloor > 0 && tFloor < bestT) bestT = tFloor;
  }

  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    if (b.active === false || b.noCamBlock) continue;

    let tmin = 0.0;
    let tmax = bestT;

    const axes = [
      [pivot.x, dirX, b.minX, b.maxX],
      [pivot.y, dirY, b.minY, b.maxY],
      [pivot.z, dirZ, b.minZ, b.maxZ],
    ];

    let hit = true;
    for (let a = 0; a < 3; a++) {
      const [o, d, minB, maxB] = axes[a];
      if (Math.abs(d) < 1e-6) {
        if (o < minB || o > maxB) {
          hit = false;
          break;
        }
      } else {
        let t1 = (minB - o) / d;
        let t2 = (maxB - o) / d;
        if (t1 > t2) {
          const tmp = t1;
          t1 = t2;
          t2 = tmp;
        }
        tmin = Math.max(tmin, t1);
        tmax = Math.min(tmax, t2);
        if (tmin > tmax) {
          hit = false;
          break;
        }
      }
    }

    if (hit && tmin > 0.05 && tmin < bestT) {
      bestT = Math.max(0.18, tmin - 0.04);
    }
  }

  return bestT;
}
