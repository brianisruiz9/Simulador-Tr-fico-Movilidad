export type CellType = "empty" | "road" | "intersection";

export type Dir = "N" | "E" | "S" | "W";

export type LightPhase = "NS" | "EW";

export type Cell = {
  type: CellType;
};

export type Intersection = {
  id: string;
  x: number;
  y: number;
  phase: LightPhase;
  timeLeft: number; // ticks restantes
  cycle: number; // ticks por fase
};

export type Car = {
  id: string;
  x: number;
  y: number;
  dir: Dir;
  color: string; // solo para distinguir
  state: "moving" | "stopped";
  waitTicks: number;
  distance: number; // celdas avanzadas
};

export type Block = {
  x: number;
  y: number;
  ttl: number; // ticks restantes
  kind: "accident" | "roadwork";
};

export type Metrics = {
  t: number;
  cars: number;
  moving: number;
  stopped: number;
  avgSpeed: number;
  totalWait: number;
  blocked: number;
};