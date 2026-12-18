/**
 * Detects whether WebGL is available in the current browser context.
 * Supports `?webgl=off` query param for users who prefer 2D fallback mode.
 */
export function isWebGLAvailable() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('webgl') === 'off') {
      return false;
    }

    if (!window.WebGLRenderingContext && !window.WebGL2RenderingContext) {
      return false;
    }

    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('experimental-webgl');

    if (!gl) return false;

    const loseExt = gl.getExtension?.('WEBGL_lose_context');
    loseExt?.loseContext?.();
    return true;
  } catch {
    return false;
  }
}
