import type { Car, Dir, Intersection, Metrics } from "./types";

function nextPos(x: number, y: number, dir: Dir) {
  if (dir === "N") return { nx: x, ny: y - 1 };
  if (dir === "S") return { nx: x, ny: y + 1 };
  if (dir === "E") return { nx: x + 1, ny: y };
  return { nx: x - 1, ny: y };
}

function dirGroup(dir: Dir): "NS" | "EW" {
  return dir === "N" || dir === "S" ? "NS" : "EW";
}

function randChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function id() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

export type EngineConfig = {
  width: number;
  height: number;
  spawnRate: number; // prob por tick (0..1)
  maxCars: number;
  incidentRate: number;     
  incidentTTL: number;
};

export type EngineState = {
  cars: Car[];
  intersections: Intersection[];
  tick: number;
  metrics: Metrics;
  blocks: { [key: string]: { ttl: number; kind: "accident" | "roadwork" } };
};

export function initialEngineState(intersections: Intersection[]): EngineState {
  return {
    cars: [],
    intersections,
    blocks: {}, 
    tick: 0,
    metrics: {
      t: 0,
      cars: 0,
      moving: 0,
      stopped: 0,
      avgSpeed: 0,
      totalWait: 0,
      blocked: 0,
    },
  };
}

export function stepEngine(
  s: EngineState,
  cfg: EngineConfig,
  isRoadOrIntersection: (x: number, y: number) => boolean,
  isIntersection: (x: number, y: number) => boolean,
  getIntersectionAt: (x: number, y: number) => Intersection | undefined
): EngineState {
  // 0) Decrementar bloqueos
  const blocks: EngineState["blocks"] = {};
  for (const [k, v] of Object.entries(s.blocks)) {
    const ttl = v.ttl - 1;
    if (ttl > 0) blocks[k] = { ...v, ttl };
  }
  // 1) Semáforos
  const intersections = s.intersections.map((i) => {
    const timeLeft = i.timeLeft - 1;
    if (timeLeft > 0) return { ...i, timeLeft };
    return {
      ...i,
      phase: i.phase === "NS" ? "EW" : "NS",
      timeLeft: i.cycle,
    };
  });

  const carOccupancy = new Map<string, string>(); // "x,y" -> carId
  for (const c of s.cars) carOccupancy.set(`${c.x},${c.y}`, c.id);

  // 2) Spawn (carros entran por bordes de las vías)
  let cars = [...s.cars];
  if (cars.length < cfg.maxCars && Math.random() < cfg.spawnRate) {
    // puntos de spawn: bordes donde hay carretera
    const spawns: Array<{ x: number; y: number; dir: Dir }> = [];
    for (let x = 0; x < cfg.width; x++) {
      if (isRoadOrIntersection(x, 1)) spawns.push({ x, y: 1, dir: "S" });
      if (isRoadOrIntersection(x, cfg.height - 2))
        spawns.push({ x, y: cfg.height - 2, dir: "N" });
    }
    for (let y = 0; y < cfg.height; y++) {
      if (isRoadOrIntersection(1, y)) spawns.push({ x: 1, y, dir: "E" });
      if (isRoadOrIntersection(cfg.width - 2, y))
        spawns.push({ x: cfg.width - 2, y, dir: "W" });
    }

    const spawn = randChoice(spawns);
    const key = `${spawn.x},${spawn.y}`;
    if (!carOccupancy.has(key)) {
      const palette = ["#111", "#333", "#555", "#777", "#999"];
      const car: Car = {
        id: `C_${id()}`,
        x: spawn.x,
        y: spawn.y,
        dir: spawn.dir,
        color: randChoice(palette),
        state: "moving",
        waitTicks: 0,
        distance: 0,
      };
      cars.push(car);
      carOccupancy.set(key, car.id);
    }
  }

  // para evitar "teleport" por updates en cadena, calculamos moves y luego aplicamos
  const moves = new Map<string, { nx: number; ny: number; ndir: Dir; can: boolean }>();

  const occupied = (x: number, y: number) => carOccupancy.has(`${x},${y}`);

  const inBounds = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < cfg.width && y < cfg.height;

  const turnOptions = (dir: Dir): Dir[] => {
    // ir recto o girar (simple)
    if (dir === "N" || dir === "S") return [dir, "E", "W"];
    return [dir, "N", "S"];
  };

  const isBlocked = (x: number, y: number) => !!blocks[`${x},${y}`];

  // 3) Decidir movimiento
  for (const c of cars) {
    let chosenDir: Dir = c.dir;

    // si el siguiente no es vía, intenta girar
    const { nx, ny } = nextPos(c.x, c.y, chosenDir);
    if (!inBounds(nx, ny) || !isRoadOrIntersection(nx, ny)) {
      const opts = turnOptions(c.dir).filter((d) => {
        const p = nextPos(c.x, c.y, d);
        return inBounds(p.nx, p.ny) && isRoadOrIntersection(p.nx, p.ny) ;
      });
      if (opts.length) chosenDir = randChoice(opts);
    }

    const p = nextPos(c.x, c.y, chosenDir);

    // sale del mapa: lo removemos (despawn)
    if (!inBounds(p.nx, p.ny)) {
      moves.set(c.id, { nx: c.x, ny: c.y, ndir: chosenDir, can: false });
      continue;
    }

    // si la celda no es vía, se detiene
    if (!isRoadOrIntersection(p.nx, p.ny) || isBlocked(p.nx, p.ny)) {
      moves.set(c.id, { nx: c.x, ny: c.y, ndir: chosenDir, can: false });
      continue;
    }

    // semáforo: si va a entrar a intersección o está en intersección, respeta fase
    if (isIntersection(p.nx, p.ny) || isIntersection(c.x, c.y)) {
      const inter = getIntersectionAt(p.nx, p.ny) ?? getIntersectionAt(c.x, c.y);
      if (inter) {
        const group = dirGroup(chosenDir);
        if (inter.phase !== group) {
          moves.set(c.id, { nx: c.x, ny: c.y, ndir: chosenDir, can: false });
          continue;
        }
      }
    }

    // evitar choque: si ocupado, se detiene
    if (occupied(p.nx, p.ny)) {
      moves.set(c.id, { nx: c.x, ny: c.y, ndir: chosenDir, can: false });
      continue;
    }

    if (Math.random() < cfg.incidentRate) {
    // intentar hasta 20 veces encontrar una celda válida
    for (let a = 0; a < 20; a++) {
      const x = 2 + Math.floor(Math.random() * (cfg.width - 4));
      const y = 2 + Math.floor(Math.random() * (cfg.height - 4));
      if (isRoadOrIntersection(x, y) && !isBlocked(x, y) && !carOccupancy.has(`${x},${y}`)) {
        blocks[`${x},${y}`] = { ttl: cfg.incidentTTL, kind: Math.random() < 0.6 ? "accident" : "roadwork" };
        break;
      }
    }
  }

    moves.set(c.id, { nx: p.nx, ny: p.ny, ndir: chosenDir, can: true });
  }

  // 4) Aplicar movimiento + despawn si sale por borde externo
  // Recalcular occupancy desde cero
  const newCars: Car[] = [];
  const newOcc = new Set<string>();

  for (const c of cars) {
    const m = moves.get(c.id);
    if (!m) continue;

    // despawn: si está en borde y “sale” por siguiente tick (regla simple)
    const isEdge = c.x === 0 || c.y === 0 || c.x === cfg.width - 1 || c.y === cfg.height - 1;

    if (isEdge) {
      // no los spawneamos justo ahí, pero por seguridad
      continue;
    }

    if (m.can) {
      const key = `${m.nx},${m.ny}`;
      if (!newOcc.has(key)) {
        newOcc.add(key);
        newCars.push({
          ...c,
          x: m.nx,
          y: m.ny,
          dir: m.ndir,
          state: "moving",
          distance: c.distance + 1,
        });
      } else {
        newCars.push({ ...c, state: "stopped", waitTicks: c.waitTicks + 1 });
      }
    } else {
      newCars.push({ ...c, dir: m.ndir, state: "stopped", waitTicks: c.waitTicks + 1 });
      newOcc.add(`${c.x},${c.y}`);
    }
  }

  // 5) Métricas
  const moving = newCars.filter((c) => c.state === "moving").length;
  const stopped = newCars.length - moving;
  const totalWait = newCars.reduce((acc, c) => acc + c.waitTicks, 0);
  const avgSpeed = newCars.length ? moving / newCars.length : 0;
  const blockedCount = Object.keys(blocks).length;

  const tick = s.tick + 1;

  return {
    cars: newCars,
    intersections,
    blocks,
    tick,
    metrics: {
      t: tick,
      cars: newCars.length,
      moving,
      stopped,
      avgSpeed,
      totalWait,
      blocked: blockedCount,
    },
  };
}
