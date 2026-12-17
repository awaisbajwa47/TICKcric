/**
 * Shared angle maths for the 2D plan and the 3D model.
 *
 * Angles are in degrees, measured the SVG way: 0deg = right (east),
 * 90deg = bottom of the plan (Main Pavilion), increasing clockwise on screen.
 * In 3D the same angle maps to x = r*cos(a), z = r*sin(a), so the bottom of
 * the plan faces the default camera and left/right are not mirrored.
 */
export function computeSegments(layout) {
  if (!layout || layout.length === 0) return [];
  let angle = 90 - layout[0].sweep / 2;
  return layout.map((seg) => {
    const start = angle;
    const end = angle + seg.sweep;
    angle = end;
    return { ...seg, start, end, mid: (start + end) / 2 };
  });
}

export const deg2rad = (d) => (d * Math.PI) / 180;
