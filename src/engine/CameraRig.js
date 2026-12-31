import * as THREE from 'three';
import { CAMERA } from '../config/constants.js';
import { resolveCameraAntiClip } from './CollisionGrid.js';
import { raycastCameraDistance } from './Physics.js';

export class CameraRig {
  constructor(camera) {
    this.camera = camera;
    this.yaw = 0; // 0 = looking toward -Z (player forward)
    this.pitch = CAMERA.defaultPitch;
    this.distance = CAMERA.defaultDist;
    this.currentPos = new THREE.Vector3(0, 5, 14);
    this.pivot = new THREE.Vector3(0, CAMERA.pivotHeight, 6);
    this.trauma = 0;
    this.titleAngle = 0;
    this.useWideOrbit = false;
    this.smoothDist = CAMERA.defaultDist;
  }

  reset(playerPos, yaw = 0) {
    this.yaw = yaw;
    this.pitch = CAMERA.defaultPitch;
    this.distance = CAMERA.defaultDist;
    this.smoothDist = CAMERA.defaultDist;
    this.trauma = 0;
    this.pivot.set(playerPos.x, playerPos.y + CAMERA.pivotHeight, playerPos.z);
    const horiz = Math.cos(this.pitch) * this.distance;
    const vert = Math.sin(this.pitch) * this.distance;
    this.currentPos.set(
      this.pivot.x + Math.sin(this.yaw) * horiz,
      this.pivot.y + vert,
      this.pivot.z + Math.cos(this.yaw) * horiz,
    );
    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.pivot);
  }

  addShake(amount) {
    this.trauma = Math.min(1, this.trauma + amount);
  }

  updateTitleOrbit(dt) {
    this.titleAngle += dt * 0.12;
    if (this.useWideOrbit) {
      const cx = -12 + Math.sin(this.titleAngle) * 112;
      const cz = 4 + Math.cos(this.titleAngle) * 118;
      this.camera.position.set(cx, 56, cz);
      this.camera.lookAt(-6, 8, 4);
      return;
    }
    const cx = Math.sin(this.titleAngle) * 26;
    const cz = -24 + Math.cos(this.titleAngle) * 28;
    this.camera.position.set(cx, 13.5, cz);
    this.camera.lookAt(0, 1.5, -26);
  }

  update(dt, targetPos, lookInput, colliders, collisionGrid = null) {
    const sens = lookInput.isTouch
      ? (CAMERA.touchSensitivity ?? 0.0056)
      : lookInput.isDrag
        ? CAMERA.dragSensitivity
        : CAMERA.sensitivity;
    this.yaw -= lookInput.dx * sens;
    this.pitch = Math.max(
      CAMERA.minPitch,
      Math.min(CAMERA.maxPitch, this.pitch + lookInput.dy * sens),
    );
    if (lookInput.wheel !== 0) {
      this.distance = Math.max(
        CAMERA.minDist,
        Math.min(CAMERA.maxDist, this.distance + lookInput.wheel * 0.9),
      );
    }

    // Smooth pivot follow
    const desiredPivotX = targetPos.x;
    const desiredPivotY = targetPos.y + CAMERA.pivotHeight;
    const desiredPivotZ = targetPos.z;
    const lerpT = 1 - Math.exp(-CAMERA.spring * dt);
    this.pivot.x += (desiredPivotX - this.pivot.x) * lerpT;
    this.pivot.y += (desiredPivotY - this.pivot.y) * lerpT;
    this.pivot.z += (desiredPivotZ - this.pivot.z) * lerpT;

    // Slightly pull camera back on portrait screens so player has comfortable spatial awareness
    const isPortrait = this.camera.aspect > 0 && this.camera.aspect < 0.95;
    const effDist = isPortrait
      ? Math.min(CAMERA.maxDist + 2.5, this.distance * (CAMERA.portraitDistMul ?? 1.18))
      : this.distance;

    // Desired spherical camera offset (+Z behind when yaw=0)
    const horiz = Math.cos(this.pitch) * effDist;
    const vert = Math.sin(this.pitch) * effDist;
    const desiredCam = {
      x: this.pivot.x + Math.sin(this.yaw) * horiz,
      y: this.pivot.y + vert,
      z: this.pivot.z + Math.cos(this.yaw) * horiz,
    };

    let finalX;
    let finalY;
    let finalZ;

    if (collisionGrid) {
      const resolved = resolveCameraAntiClip(this.pivot, desiredCam, collisionGrid, {
        radius: 0.34,
        margin: 0.48,
        minDist: 1.8,
        floorClearance: 0.45,
      });
      const rDist = Math.hypot(
        resolved.x - this.pivot.x,
        resolved.y - this.pivot.y,
        resolved.z - this.pivot.z,
      );
      if (rDist < this.smoothDist) {
        this.smoothDist = rDist;
      } else {
        this.smoothDist += (rDist - this.smoothDist) * (1 - Math.exp(-10 * dt));
      }
      const scale = rDist > 1e-4 ? this.smoothDist / rDist : 1;
      finalX = this.pivot.x + (resolved.x - this.pivot.x) * scale;
      finalY = this.pivot.y + (resolved.y - this.pivot.y) * scale;
      finalZ = this.pivot.z + (resolved.z - this.pivot.z) * scale;
    } else {
      const frac = raycastCameraDistance(this.pivot, desiredCam, colliders, 0.45);
      finalX = this.pivot.x + (desiredCam.x - this.pivot.x) * frac;
      finalY = this.pivot.y + (desiredCam.y - this.pivot.y) * frac;
      finalZ = this.pivot.z + (desiredCam.z - this.pivot.z) * frac;
    }

    this.currentPos.set(finalX, finalY, finalZ);

    // Trauma screen shake
    if (this.trauma > 0) {
      const shake = this.trauma * this.trauma * 0.35;
      this.camera.position.set(
        this.currentPos.x + (Math.random() * 2 - 1) * shake,
        this.currentPos.y + (Math.random() * 2 - 1) * shake,
        this.currentPos.z + (Math.random() * 2 - 1) * shake,
      );
      this.trauma = Math.max(0, this.trauma - dt * 2.8);
    } else {
      this.camera.position.copy(this.currentPos);
    }

    this.camera.lookAt(this.pivot);
  }
}
