export const countReports = (r) =>
  typeof r.contribCount === "number"
    ? r.baseCount + r.contribCount
    : r.baseCount + (r.contributions ? r.contributions.length : 0);

export function publicXY(r) {
  return { x: Math.round(r.x / 20) * 20, y: Math.round(r.y / 20) * 20 };
}

export function locationName(_x, y) {
  if (y < 183) return "Jl. Merdeka";
  if (y < 290) return "Jl. Nusantara";
  return "Jl. Harapan";
}
