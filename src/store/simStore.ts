import { create } from "zustand";
import { createMap } from "../sim/map";
import { initialEngineState, stepEngine } from "../sim/engine";
import type { EngineConfig } from "../sim/engine";
import type { Intersection } from "../sim/types";

type SimStore = {
  width: number;
  height: number;
  cellSize: number;

  running: boolean;
  speed: number; // 1,2,5
  spawnRate: number; // 0..1
  maxCars: number;
  incidentTTL: number;
  incidentRate: number;
  setIncidentTTL: (v: number) => void;
  setIncidentRate: (v: number) => void;

  grid: ReturnType<typeof createMap>["grid"];
  intersections: Intersection[];
  engine: ReturnType<typeof initialEngineState>;

  start: () => void;
  pause: () => void;
  reset: () => void;

  setSpeed: (v: number) => void;
  setSpawnRate: (v: number) => void;
  setMaxCars: (v: number) => void;

  tickOnce: () => void;
};

export const useSimStore = create<SimStore>((set, get) => {
  const width = 44;
  const height = 28;
  const { grid, intersections } = createMap(width, height);

  const isRoadOrIntersection = (x: number, y: number) =>
    grid[y]?.[x]?.type === "road" || grid[y]?.[x]?.type === "intersection";

  const isIntersection = (x: number, y: number) => grid[y]?.[x]?.type === "intersection";

  const getIntersectionAt = (x: number, y: number) =>
    get().engine.intersections.find((i) => i.x === x && i.y === y);

  return {
    width,
    height,
    cellSize: 18,

    running: true,
    speed: 1,
    spawnRate: 0.25,
    maxCars: 70,

    grid,
    intersections,
    engine: initialEngineState(intersections),

    start: () => set({ running: true }),
    pause: () => set({ running: false }),

    reset: () => {
      const { intersections: inter2 } = createMap(width, height);
      set({
        engine: initialEngineState(inter2),
      });
    },

    setSpeed: (v) => set({ speed: v }),
    setSpawnRate: (v) => set({ spawnRate: v }),
    setMaxCars: (v) => set({ maxCars: v }),

    incidentRate: 0.06,   // aprox 6% por tick (ajusta)
    incidentTTL: 35,      // 35 ticks (~8.75s si tick=250ms)
    setIncidentRate: (v) => set({ incidentRate: v }),
    setIncidentTTL: (v) => set({ incidentTTL: v }),

    tickOnce: () => {
      const cfg: EngineConfig = {
        width: get().width,
        height: get().height,
        spawnRate: get().spawnRate,
        maxCars: get().maxCars,
        incidentRate: get().incidentRate,
        incidentTTL: get().incidentTTL,
      };

      const next = stepEngine(
        get().engine,
        cfg,
        isRoadOrIntersection,
        isIntersection,
        getIntersectionAt
      );
      set({ engine: next });
    },
  };
});
