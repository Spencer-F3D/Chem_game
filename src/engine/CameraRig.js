import * as THREE from 'three';
import { CAMERA } from '../config/constants.js';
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
  }

  reset(playerPos) {
    this.yaw = 0;
    this.pitch = CAMERA.defaultPitch;
    this.distance = CAMERA.defaultDist;
    this.trauma = 0;
    this.pivot.set(playerPos.x, playerPos.y + CAMERA.pivotHeight, playerPos.z);
    this.currentPos.set(playerPos.x, playerPos.y + 4.5, playerPos.z + this.distance);
    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.pivot);
  }

  addShake(amount) {
    this.trauma = Math.min(1, this.trauma + amount);
  }

  updateTitleOrbit(dt) {
    this.titleAngle += dt * 0.16;
    const cx = Math.sin(this.titleAngle) * 26;
    const cz = -24 + Math.cos(this.titleAngle) * 28;
    this.camera.position.set(cx, 13.5, cz);
    this.camera.lookAt(0, 1.5, -26);
  }

  update(dt, targetPos, lookInput, colliders) {
    const sens = lookInput.isDrag ? CAMERA.dragSensitivity : CAMERA.sensitivity;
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

    // Desired spherical camera offset (+Z behind when yaw=0)
    const horiz = Math.cos(this.pitch) * this.distance;
    const vert = Math.sin(this.pitch) * this.distance;
    const desiredCam = {
      x: this.pivot.x + Math.sin(this.yaw) * horiz,
      y: this.pivot.y + vert,
      z: this.pivot.z + Math.cos(this.yaw) * horiz,
    };

    const frac = raycastCameraDistance(this.pivot, desiredCam, colliders, 0.45);
    const finalX = this.pivot.x + (desiredCam.x - this.pivot.x) * frac;
    const finalY = this.pivot.y + (desiredCam.y - this.pivot.y) * frac;
    const finalZ = this.pivot.z + (desiredCam.z - this.pivot.z) * frac;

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
