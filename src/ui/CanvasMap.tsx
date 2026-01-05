import { useEffect, useMemo, useRef } from "react";
import { useSimStore } from "../store/simStore";

export default function CanvasMap() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const width = useSimStore((s) => s.width);
  const height = useSimStore((s) => s.height);
  const cellSize = useSimStore((s) => s.cellSize);
  const grid = useSimStore((s) => s.grid);
  const engine = useSimStore((s) => s.engine);

  const pxW = width * cellSize;
  const pxH = height * cellSize;

  const intersectionsByKey = useMemo(() => {
    const m = new Map<string, { phase: string; timeLeft: number }>();
    for (const i of engine.intersections) m.set(`${i.x},${i.y}`, { phase: i.phase, timeLeft: i.timeLeft });
    return m;
  }, [engine.intersections]);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    // fondo
    ctx.clearRect(0, 0, pxW, pxH);

    // grid
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const cell = grid[y][x];

        if (cell.type === "empty") {
          ctx.fillStyle = "#f6f6f6";
        } else if (cell.type === "road") {
          ctx.fillStyle = "#e2e2e2";
        } else {
          ctx.fillStyle = "#d7d7d7";
        }
        ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);

        // intersección: dibuja semáforo mini
        if (cell.type === "intersection") {
          const k = intersectionsByKey.get(`${x},${y}`);
          const phase = k?.phase ?? "NS";
          // NS verde => línea vertical verde, EW rojo; y viceversa
          const cx = x * cellSize;
          const cy = y * cellSize;

          // cruz gris
          ctx.fillStyle = "#cfcfcf";
          ctx.fillRect(cx, cy, cellSize, cellSize);

          // luces
          ctx.fillStyle = phase === "NS" ? "#2e7d32" : "#c62828";
          ctx.fillRect(cx + cellSize / 2 - 2, cy + 2, 4, cellSize - 4);

          ctx.fillStyle = phase === "EW" ? "#2e7d32" : "#c62828";
          ctx.fillRect(cx + 2, cy + cellSize / 2 - 2, cellSize - 4, 4);
        }

        // bordes suaves
        ctx.strokeStyle = "#ffffff";
        ctx.strokeRect(x * cellSize, y * cellSize, cellSize, cellSize);
      }
    }

    // cars
    for (const car of engine.cars) {
      const x = car.x * cellSize;
      const y = car.y * cellSize;

      ctx.fillStyle = car.state === "stopped" ? "#000" : car.color;
      ctx.beginPath();
      ctx.roundRect(x + 3, y + 3, cellSize - 6, cellSize - 6, 4);
      ctx.fill();
    }
  }, [grid, engine, width, height, cellSize, pxW, pxH, intersectionsByKey]);

  return (
    <canvas
      ref={canvasRef}
      width={pxW}
      height={pxH}
      style={{ borderRadius: 12, border: "1px solid #e5e5e5", width: pxW, height: pxH }}
    />
  );
}
