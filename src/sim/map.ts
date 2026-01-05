import type { Cell, Intersection } from "./types";

export function createMap(width: number, height: number) {
  const grid: Cell[][] = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => ({ type: "empty" as const }))
  );

  // Construimos una "ciudad simple": 2 avenidas verticales y 2 horizontales
  const v1 = Math.floor(width * 0.33);
  const v2 = Math.floor(width * 0.66);
  const h1 = Math.floor(height * 0.35);
  const h2 = Math.floor(height * 0.7);

  // Roads
  for (let y = 1; y < height - 1; y++) {
    grid[y][v1].type = "road";
    grid[y][v2].type = "road";
  }
  for (let x = 1; x < width - 1; x++) {
    grid[h1][x].type = "road";
    grid[h2][x].type = "road";
  }

  // Intersections
  const intersections: Intersection[] = [];
  const coords = [
    [v1, h1],
    [v1, h2],
    [v2, h1],
    [v2, h2],
  ] as const;

  coords.forEach(([x, y], idx) => {
    grid[y][x].type = "intersection";
    intersections.push({
      id: `I${idx + 1}`,
      x,
      y,
      phase: idx % 2 === 0 ? "NS" : "EW",
      cycle: 18, // ticks por fase
      timeLeft: 18,
    });
  });

  return { grid, intersections, v1, v2, h1, h2 };
}
