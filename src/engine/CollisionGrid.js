// Spatial-Grid Triangle-Mesh Physics & Volumetric Anti-Clip Camera Solver
// Ported from 3D模型/地圖/20261229-stage-map-b329/process/collision_core.js
// Pure math (zero DOM) — headless-testable in scripts/verify.mjs.

const CELL_SIZE = 8.0;

export function buildCollisionGrid(triangles) {
  const floorCells = new Map();
  const wallCells = new Map();
  const allCells = new Map();

  function addToCell(map, cx, cz, tri) {
    const key = `${cx},${cz}`;
    let arr = map.get(key);
    if (!arr) {
      arr = [];
      map.set(key, arr);
    }
    arr.push(tri);
  }

  for (let i = 0; i < triangles.length; i++) {
    const t = triangles[i];
    const minCX = Math.floor(t.minX / CELL_SIZE);
    const maxCX = Math.floor(t.maxX / CELL_SIZE);
    const minCZ = Math.floor(t.minZ / CELL_SIZE);
    const maxCZ = Math.floor(t.maxZ / CELL_SIZE);
    for (let cx = minCX; cx <= maxCX; cx++) {
      for (let cz = minCZ; cz <= maxCZ; cz++) {
        addToCell(allCells, cx, cz, t);
        if (t.ny >= 0.7) addToCell(floorCells, cx, cz, t);
        else addToCell(wallCells, cx, cz, t);
      }
    }
  }

  return { floorCells, wallCells, allCells, triangleCount: triangles.length };
}

export function makeTriangle(ax, ay, az, bx, by, bz, cx, cy, cz) {
  const e1x = bx - ax;
  const e1y = by - ay;
  const e1z = bz - az;
  const e2x = cx - ax;
  const e2y = cy - ay;
  const e2z = cz - az;
  let nx = e1y * e2z - e1z * e2y;
  let ny = e1z * e2x - e1x * e2z;
  let nz = e1x * e2y - e1y * e2x;
  const len = Math.hypot(nx, ny, nz);
  if (len < 1e-8) return null;
  nx /= len;
  ny /= len;
  nz /= len;
  return {
    ax,
    ay,
    az,
    bx,
    by,
    bz,
    cx,
    cy,
    cz,
    nx,
    ny,
    nz,
    minX: Math.min(ax, bx, cx),
    maxX: Math.max(ax, bx, cx),
    minY: Math.min(ay, by, cy),
    maxY: Math.max(ay, by, cy),
    minZ: Math.min(az, bz, cz),
    maxZ: Math.max(az, bz, cz),
  };
}

function triHeightAtXZ(t, x, z) {
  if (x < t.minX - 1e-4 || x > t.maxX + 1e-4 || z < t.minZ - 1e-4 || z > t.maxZ + 1e-4) return null;
  const v0x = t.cx - t.ax;
  const v0z = t.cz - t.az;
  const v1x = t.bx - t.ax;
  const v1z = t.bz - t.az;
  const v2x = x - t.ax;
  const v2z = z - t.az;

  const dot00 = v0x * v0x + v0z * v0z;
  const dot01 = v0x * v1x + v0z * v1z;
  const dot02 = v0x * v2x + v0z * v2z;
  const dot11 = v1x * v1x + v1z * v1z;
  const dot12 = v1x * v2x + v1z * v2z;

  const denom = dot00 * dot11 - dot01 * dot01;
  if (Math.abs(denom) < 1e-10) return null;
  const invD = 1 / denom;
  const u = (dot11 * dot02 - dot01 * dot12) * invD;
  const v = (dot00 * dot12 - dot01 * dot02) * invD;
  if (u >= -1e-4 && v >= -1e-4 && u + v <= 1.0001) {
    return t.ay + u * (t.cy - t.ay) + v * (t.by - t.ay);
  }
  return null;
}

function collectFromCells(cellMap, minX, maxX, minZ, maxZ, outSet) {
  const minCX = Math.floor(minX / CELL_SIZE);
  const maxCX = Math.floor(maxX / CELL_SIZE);
  const minCZ = Math.floor(minZ / CELL_SIZE);
  const maxCZ = Math.floor(maxZ / CELL_SIZE);
  for (let cx = minCX; cx <= maxCX; cx++) {
    for (let cz = minCZ; cz <= maxCZ; cz++) {
      const arr = cellMap.get(`${cx},${cz}`);
      if (!arr) continue;
      for (let i = 0; i < arr.length; i++) outSet.add(arr[i]);
    }
  }
}

function closestPointOnTri(px, py, pz, t) {
  const abx = t.bx - t.ax;
  const aby = t.by - t.ay;
  const abz = t.bz - t.az;
  const acx = t.cx - t.ax;
  const acy = t.cy - t.ay;
  const acz = t.cz - t.az;
  const apx = px - t.ax;
  const apy = py - t.ay;
  const apz = pz - t.az;

  const d1 = abx * apx + aby * apy + abz * apz;
  const d2 = acx * apx + acy * apy + acz * apz;
  if (d1 <= 0 && d2 <= 0) return [t.ax, t.ay, t.az];

  const bpx = px - t.bx;
  const bpy = py - t.by;
  const bpz = pz - t.bz;
  const d3 = abx * bpx + aby * bpy + abz * bpz;
  const d4 = acx * bpx + acy * bpy + acz * bpz;
  if (d3 >= 0 && d4 <= d3) return [t.bx, t.by, t.bz];

  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) {
    const v = d1 / (d1 - d3);
    return [t.ax + v * abx, t.ay + v * aby, t.az + v * abz];
  }

  const cpx = px - t.cx;
  const cpy = py - t.cy;
  const cpz = pz - t.cz;
  const d5 = abx * cpx + aby * cpy + abz * cpz;
  const d6 = acx * cpx + acy * cpy + acz * cpz;
  if (d6 >= 0 && d5 <= d6) return [t.cx, t.cy, t.cz];

  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) {
    const w = d2 / (d2 - d6);
    return [t.ax + w * acx, t.ay + w * acy, t.az + w * acz];
  }

  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) {
    const w = (d4 - d3) / (d4 - d3 + (d5 - d6));
    return [t.bx + w * (t.cx - t.bx), t.by + w * (t.cy - t.by), t.bz + w * (t.cz - t.bz)];
  }

  const denom = 1 / (va + vb + vc);
  const v = vb * denom;
  const w = vc * denom;
  return [
    t.ax + abx * v + acx * w,
    t.ay + aby * v + acy * w,
    t.az + abz * v + acz * w,
  ];
}

const RIM_OFFSETS = [
  [0, 0],
  [0.4, 0],
  [-0.4, 0],
  [0, 0.4],
  [0, -0.4],
  [0.28, 0.28],
  [-0.28, 0.28],
  [0.28, -0.28],
  [-0.28, -0.28],
];

export function resolveActorVsMesh(actor, grid, radius = 0.55, height = 1.65, stepHeight = 0.48, wasGrounded = false) {
  const floorCand = new Set();
  const wallCand = new Set();
  collectFromCells(grid.floorCells, actor.x - radius - 0.5, actor.x + radius + 0.5, actor.z - radius - 0.5, actor.z + radius + 0.5, floorCand);
  collectFromCells(grid.wallCells, actor.x - radius - 0.5, actor.x + radius + 0.5, actor.z - radius - 0.5, actor.z + radius + 0.5, wallCand);

  let grounded = false;
  let bestGroundY = -Infinity;
  const maxStepUp = stepHeight;
  const maxStickDown = wasGrounded && actor.vy <= 0 ? 0.58 : 0.16;

  if (actor.vy <= 0.1) {
    for (const t of floorCand) {
      if (t.maxY < actor.y - maxStickDown - 0.1 || t.minY > actor.y + maxStepUp + 0.1) continue;
      for (let k = 0; k < RIM_OFFSETS.length; k++) {
        const sx = actor.x + RIM_OFFSETS[k][0];
        const sz = actor.z + RIM_OFFSETS[k][1];
        const hy = triHeightAtXZ(t, sx, sz);
        if (hy === null) continue;
        if (hy <= actor.y + maxStepUp && hy >= actor.y - maxStickDown) {
          if (hy > bestGroundY) {
            bestGroundY = hy;
            grounded = true;
          }
        }
      }
    }
    if (grounded) {
      actor.y = bestGroundY;
      actor.vy = 0;
    }
  }

  if (actor.vy > 0) {
    for (const t of wallCand) {
      if (t.ny > -0.5) continue;
      if (t.minY > actor.y + height + 0.2 || t.maxY < actor.y) continue;
      const cy = triHeightAtXZ(t, actor.x, actor.z);
      if (cy !== null && actor.y + height > cy && actor.y < cy) {
        actor.y = cy - height;
        actor.vy = 0;
      }
    }
  }

  const sampleYs = [actor.y + 0.52, actor.y + 1.05, actor.y + height - 0.15];
  for (let iter = 0; iter < 3; iter++) {
    for (const t of wallCand) {
      if (t.ny <= -0.55) continue;
      if (t.maxY <= actor.y + 0.36 || t.minY >= actor.y + height - 0.05) continue;

      for (let s = 0; s < sampleYs.length; s++) {
        const py = sampleYs[s];
        const cp = closestPointOnTri(actor.x, py, actor.z, t);
        const dx = actor.x - cp[0];
        const dy = py - cp[1];
        const dz = actor.z - cp[2];
        if (Math.abs(dy) > 0.45) continue;
        const distSq = dx * dx + dz * dz;
        if (distSq < radius * radius && distSq > 1e-9) {
          const dist = Math.sqrt(distSq);
          const push = radius - dist;
          actor.x += (dx / dist) * push;
          actor.z += (dz / dist) * push;
        }
      }
    }
  }

  return { grounded, groundY: grounded ? bestGroundY : -Infinity };
}

// Oriented energy-seal barrier solver (zero-conflict sliding pushback + swept anti-tunneling
// for stage exits & gold portals so dashes or frame spikes can never clip through).
export function resolveActorVsSealWalls(
  actor,
  seals,
  radius = 0.55,
  height = 1.65,
  prevX = null,
  prevZ = null,
) {
  let blocked = false;
  const hasPrev = Number.isFinite(prevX) && Number.isFinite(prevZ);
  for (let i = 0; i < seals.length; i++) {
    const s = seals[i];
    if (!s.active) continue;
    const minY = s.y ?? 0;
    const maxY = minY + (s.height ?? 4.2);
    if (actor.y + height <= minY + 0.05 || actor.y >= maxY - 0.05) continue;

    // Wall normal (nx, nz) and tangent (tx, tz)
    const nx = s.nx;
    const nz = s.nz;
    const tx = -nz;
    const tz = nx;
    const halfW = (s.width ?? 5.0) * 0.5;
    const halfT = (s.thickness ?? 0.35) * 0.5 + radius;
    const spanPad = halfW + radius * 0.85;

    const dx = actor.x - s.x;
    const dz = actor.z - s.z;
    const localT = dx * tx + dz * tz;
    const localN = dx * nx + dz * nz;

    // Swept crossing check (blocks high-speed dashes from tunneling across plane)
    if (hasPrev) {
      const pdx = prevX - s.x;
      const pdz = prevZ - s.z;
      const prevN = pdx * nx + pdz * nz;
      const prevT = pdx * tx + pdz * tz;
      const crossed = (prevN > 0 && localN < 0) || (prevN < 0 && localN > 0);
      if (crossed && (Math.abs(localT) <= spanPad || Math.abs(prevT) <= spanPad)) {
        const sign = prevN >= 0 ? 1 : -1;
        const clampedT = Math.max(-halfW, Math.min(halfW, localT));
        actor.x = s.x + tx * clampedT + nx * sign * halfT;
        actor.z = s.z + tz * clampedT + nz * sign * halfT;
        blocked = true;
        continue;
      }
    }

    if (Math.abs(localT) <= spanPad && Math.abs(localN) < halfT) {
      const sign = hasPrev
        ? (((prevX - s.x) * nx + (prevZ - s.z) * nz) >= 0 ? 1 : -1)
        : (localN >= 0 ? 1 : -1);
      const push = halfT - localN * sign;
      actor.x += nx * sign * push;
      actor.z += nz * sign * push;
      blocked = true;
    }
  }
  return blocked;
}

export function findShadowHeight(x, y, z, grid) {
  const cand = new Set();
  collectFromCells(grid.floorCells, x - 0.5, x + 0.5, z - 0.5, z + 0.5, cand);
  let best = -Infinity;
  for (const t of cand) {
    if (t.minY > y + 0.15) continue;
    const hy = triHeightAtXZ(t, x, z);
    if (hy !== null && hy <= y + 0.15 && hy > best) {
      best = hy;
    }
  }
  return best;
}

function rayTriIntersect(ox, oy, oz, dx, dy, dz, maxDist, t) {
  const e1x = t.bx - t.ax;
  const e1y = t.by - t.ay;
  const e1z = t.bz - t.az;
  const e2x = t.cx - t.ax;
  const e2y = t.cy - t.ay;
  const e2z = t.cz - t.az;

  const px = dy * e2z - dz * e2y;
  const py = dz * e2x - dx * e2z;
  const pz = dx * e2y - dy * e2x;

  const det = e1x * px + e1y * py + e1z * pz;
  if (Math.abs(det) < 1e-8) return null;
  const invDet = 1 / det;

  const tx = ox - t.ax;
  const ty = oy - t.ay;
  const tz = oz - t.az;
  const u = (tx * px + ty * py + tz * pz) * invDet;
  if (u < -1e-4 || u > 1.0001) return null;

  const qx = ty * e1z - tz * e1y;
  const qy = tz * e1x - tx * e1z;
  const qz = tx * e1y - ty * e1x;
  const v = (dx * qx + dy * qy + dz * qz) * invDet;
  if (v < -1e-4 || u + v > 1.0001) return null;

  const dist = (e2x * qx + e2y * qy + e2z * qz) * invDet;
  if (dist > 0.08 && dist < maxDist) return dist;
  return null;
}

export function resolveCameraAntiClip(
  pivot,
  desired,
  grid,
  { radius = 0.34, margin = 0.48, minDist = 1.6, floorClearance = 0.45 } = {},
) {
  const vx = desired.x - pivot.x;
  const vy = desired.y - pivot.y;
  const vz = desired.z - pivot.z;
  const totalDist = Math.hypot(vx, vy, vz);
  if (totalDist < 1e-4) return { x: desired.x, y: desired.y, z: desired.z, clipped: false };

  const dx = vx / totalDist;
  const dy = vy / totalDist;
  const dz = vz / totalDist;

  let rx = -dz;
  let ry = 0;
  let rz = dx;
  const rLen = Math.hypot(rx, rz);
  if (rLen > 1e-4) {
    rx /= rLen;
    rz /= rLen;
  } else {
    rx = 1;
    ry = 0;
    rz = 0;
  }
  const ux = dy * rz - dz * ry;
  const uy = dz * rx - dx * rz;
  const uz = dx * ry - dy * rx;

  const cand = new Set();
  const pad = radius + 0.5;
  collectFromCells(
    grid.allCells,
    Math.min(pivot.x, desired.x) - pad,
    Math.max(pivot.x, desired.x) + pad,
    Math.min(pivot.z, desired.z) - pad,
    Math.max(pivot.z, desired.z) + pad,
    cand,
  );

  const offsets = [
    [0, 0, 0],
    [rx * radius, ry * radius, rz * radius],
    [-rx * radius, -ry * radius, -rz * radius],
    [ux * radius, uy * radius, uz * radius],
    [-ux * radius, -uy * radius, -uz * radius],
  ];

  let bestDist = totalDist;
  let clipped = false;

  for (const t of cand) {
    if (t.maxY < Math.min(pivot.y, desired.y) - pad || t.minY > Math.max(pivot.y, desired.y) + pad) continue;
    for (let o = 0; o < offsets.length; o++) {
      const ox = pivot.x + offsets[o][0];
      const oy = pivot.y + offsets[o][1];
      const oz = pivot.z + offsets[o][2];
      const hit = rayTriIntersect(ox, oy, oz, dx, dy, dz, bestDist, t);
      if (hit !== null && hit < bestDist) {
        bestDist = hit;
        clipped = true;
      }
    }
  }

  const finalDist = clipped ? Math.max(minDist, bestDist - margin) : totalDist;
  const fx = pivot.x + dx * finalDist;
  let fy = pivot.y + dy * finalDist;
  const fz = pivot.z + dz * finalDist;

  const floorCand = new Set();
  collectFromCells(grid.floorCells, fx - 0.6, fx + 0.6, fz - 0.6, fz + 0.6, floorCand);
  const checkPts = [
    [0, 0],
    [0.35, 0],
    [-0.35, 0],
    [0, 0.35],
    [0, -0.35],
  ];
  for (const t of floorCand) {
    if (t.maxY < fy - 1.5 || t.minY > fy + 1.5) continue;
    for (let k = 0; k < checkPts.length; k++) {
      const hy = triHeightAtXZ(t, fx + checkPts[k][0], fz + checkPts[k][1]);
      if (hy !== null && fy < hy + floorClearance && hy <= pivot.y + 0.85) {
        fy = hy + floorClearance;
        clipped = true;
      }
    }
  }

  return { x: fx, y: fy, z: fz, clipped };
}
