import { useSimStore } from "../store/simStore";

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="metric">
      <div className="metricLabel">{label}</div>
      <div className="metricValue">{value}</div>
    </div>
  );
}

export default function Dashboard() {
  const m = useSimStore((s) => s.engine.metrics);

  return (
    <div className="metricsGrid">
      <Metric label="Ticks" value={m.t} />
      <Metric label="Cars" value={m.cars} />
      <Metric label="Moving" value={m.moving} />
      <Metric label="Stopped" value={m.stopped} />
      <Metric label="Avg speed" value={m.avgSpeed.toFixed(2)} />
      <Metric label="Total wait" value={m.totalWait} />
    </div>
  );
}
