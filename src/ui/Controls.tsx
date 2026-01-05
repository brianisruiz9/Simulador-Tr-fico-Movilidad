import { useSimStore } from "../store/simStore";

export default function Controls() {
  const running = useSimStore((s) => s.running);
  const start = useSimStore((s) => s.start);
  const pause = useSimStore((s) => s.pause);
  const reset = useSimStore((s) => s.reset);

  const speed = useSimStore((s) => s.speed);
  const setSpeed = useSimStore((s) => s.setSpeed);

  const spawnRate = useSimStore((s) => s.spawnRate);
  const setSpawnRate = useSimStore((s) => s.setSpawnRate);

  const maxCars = useSimStore((s) => s.maxCars);
  const setMaxCars = useSimStore((s) => s.setMaxCars);

  const incidentRate = useSimStore((s) => s.incidentRate);
  const setIncidentRate = useSimStore((s) => s.setIncidentRate);

  const incidentTTL = useSimStore((s) => s.incidentTTL);
  const setIncidentTTL = useSimStore((s) => s.setIncidentTTL);

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div className="controlsRow">
        <button
          className={`btn ${running ? "" : "btnPrimary"}`}
          onClick={running ? pause : start}
        >
          {running ? "Pause" : "Play"}
        </button>
        <button className="btn" onClick={reset}>
          Reset
        </button>

        <div className="pillGroup">
          <span className="pillLabel">Speed</span>
          {[1, 2, 5].map((v) => (
            <button
              key={v}
              className={`pillBtn ${speed === v ? "pillBtnActive" : ""}`}
              onClick={() => setSpeed(v)}
            >
              x{v}
            </button>
          ))}
        </div>
      </div>

      <div className="sliderWrap">
        <div className="sliderTop">
          <span>Spawn rate</span>
          <span>{spawnRate.toFixed(2)}</span>
        </div>
        <input
          type="range"
          min={0}
          max={0.6}
          step={0.05}
          value={spawnRate}
          onChange={(e) => setSpawnRate(Number(e.target.value))}
        />
      </div>

      <div className="sliderWrap">
        <div className="sliderTop">
          <span>Max cars</span>
          <span>{maxCars}</span>
        </div>
        <input
          type="range"
          min={10}
          max={200}
          step={10}
          value={maxCars}
          onChange={(e) => setMaxCars(Number(e.target.value))}
        />
      </div>

      <div className="sliderWrap">
        <div className="sliderTop">
          <span>Incident rate</span>
          <span>{incidentRate.toFixed(2)}</span>
        </div>
        <input
          type="range"
          min={0}
          max={0.1}
          step={0.01}
          value={incidentRate}
          onChange={(e) => setIncidentRate(Number(e.target.value))}
        />
      </div>

      <div className="sliderWrap">
        <div className="sliderTop">
          <span>Incident TTL</span>
          <span>{incidentTTL}</span>
        </div>
        <input
          type="range"
          min={10}
          max={100}
          step={5}
          value={incidentTTL}
          onChange={(e) => setIncidentTTL(Number(e.target.value))}
        />
      </div>
    </div>
  );
}
