// Cross-platform Fullscreen & Landscape Orientation helper
// (Desktop, Android Chrome, iPadOS, PWA standalone).
// Safe to import in Node unit tests (no top-level DOM access).

export function isStandaloneMode() {
  if (typeof window === 'undefined') return false;
  try {
    const fs = window.matchMedia && window.matchMedia('(display-mode: fullscreen)').matches;
    const sa = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
    const iosSa = typeof navigator !== 'undefined' && navigator.standalone === true;
    return Boolean(fs || sa || iosSa);
  } catch {
    return false;
  }
}

export function getFullscreenElement() {
  if (typeof document === 'undefined') return null;
  return (
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.mozFullScreenElement ||
    document.msFullscreenElement ||
    null
  );
}

export function isFullscreenSupported() {
  if (typeof document === 'undefined') return false;
  const el = document.documentElement;
  if (!el) return false;
  const hasMethod = Boolean(
    el.requestFullscreen ||
    el.webkitRequestFullscreen ||
    el.mozRequestFullScreen ||
    el.msRequestFullscreen,
  );
  if (!hasMethod) return false;
  if (document.fullscreenEnabled === false && !el.webkitRequestFullscreen) return false;
  return true;
}

export function isEffectivelyFullscreen() {
  return isStandaloneMode() || Boolean(getFullscreenElement());
}

export function shouldEnforceFullscreen() {
  return isFullscreenSupported() && !isStandaloneMode();
}

export function isPortraitViewport() {
  if (typeof window === 'undefined') return false;
  try {
    const vv = window.visualViewport;
    const w = (vv && vv.width) || window.innerWidth;
    const h = (vv && vv.height) || window.innerHeight;
    if (w > 0 && h > 0) return h > w;
    return Boolean(window.matchMedia && window.matchMedia('(orientation: portrait)').matches);
  } catch {
    return false;
  }
}

export async function lockLandscapeSafe() {
  if (typeof screen === 'undefined' || !screen.orientation || typeof screen.orientation.lock !== 'function') {
    return false;
  }
  try {
    await screen.orientation.lock('landscape');
    return true;
  } catch {
    try {
      await screen.orientation.lock('landscape-primary');
      return true;
    } catch {
      return false;
    }
  }
}

export async function requestFullscreenSafe(target = null) {
  if (isStandaloneMode()) {
    await lockLandscapeSafe();
    return { ok: true, supported: true, standalone: true };
  }
  if (typeof document === 'undefined') {
    return { ok: false, supported: false, standalone: false };
  }
  const el = target || document.documentElement;
  if (!el) {
    return { ok: false, supported: false, standalone: false };
  }
  if (getFullscreenElement()) {
    await lockLandscapeSafe();
    return { ok: true, supported: true, standalone: false };
  }
  if (!isFullscreenSupported()) {
    return { ok: false, supported: false, standalone: false };
  }

  try {
    if (el.requestFullscreen) {
      try {
        await el.requestFullscreen({ navigationUI: 'hide' });
      } catch {
        await el.requestFullscreen();
      }
    } else if (el.webkitRequestFullscreen) {
      await el.webkitRequestFullscreen();
    } else if (el.mozRequestFullScreen) {
      await el.mozRequestFullScreen();
    } else if (el.msRequestFullscreen) {
      await el.msRequestFullscreen();
    }
    const ok = Boolean(getFullscreenElement());
    if (ok) await lockLandscapeSafe();
    return { ok, supported: true, standalone: false };
  } catch {
    return { ok: false, supported: true, standalone: false };
  }
}

export function onFullscreenChange(callback) {
  if (typeof document === 'undefined') return () => {};
  const events = [
    'fullscreenchange',
    'webkitfullscreenchange',
    'mozfullscreenchange',
    'MSFullscreenChange',
  ];
  events.forEach((ev) => document.addEventListener(ev, callback));
  return () => {
    events.forEach((ev) => document.removeEventListener(ev, callback));
  };
}

export function onOrientationChange(callback) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('orientationchange', callback);
  window.addEventListener('resize', callback);
  const so = typeof screen !== 'undefined' ? screen.orientation : null;
  if (so && typeof so.addEventListener === 'function') {
    so.addEventListener('change', callback);
  }
  return () => {
    window.removeEventListener('orientationchange', callback);
    window.removeEventListener('resize', callback);
    if (so && typeof so.removeEventListener === 'function') {
      so.removeEventListener('change', callback);
    }
  };
}
