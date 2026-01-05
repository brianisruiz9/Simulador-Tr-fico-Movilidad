import { useEffect } from "react";
import CanvasMap from "./ui/CanvasMap";
import Controls from "./ui/Controls";
import Dashboard from "./ui/Dashboard";
import { useSimStore } from "./store/simStore";

export default function App() {
  const running = useSimStore((s) => s.running);
  const speed = useSimStore((s) => s.speed);
  const tickOnce = useSimStore((s) => s.tickOnce);

  useEffect(() => {
    if (!running) return;

    const interval = setInterval(() => {
      for (let i = 0; i < speed; i++) tickOnce();
    }, 250);

    return () => clearInterval(interval);
  }, [running, speed, tickOnce]);

  return (
    <div className="container">
      <div className="header">
        <div>
          <h1 className="title">Simulador de Tráfico (Fase 1)</h1>
          <p className="subtitle">
            Tiempo real simulado • semáforos • congestión • métricas en vivo
          </p>
        </div>
      </div>

      <div className="shell">
        <div className="grid">
          <div className="card">
            <p className="cardTitle">Mapa</p>
            <div className="canvasWrap">
              <CanvasMap />
            </div>
          </div>

          <div style={{ display: "grid", gap: 14 }}>
            <div className="card">
              <p className="cardTitle">Controles</p>
              <Controls />
            </div>

            <div className="card">
              <p className="cardTitle">Métricas</p>
              <Dashboard />
            </div>

            <div className="card">
              <p className="cardTitle">Tips</p>
              <div style={{ color: "var(--muted)", fontSize: 13, lineHeight: 1.45 }}>
                <div>• Sube “Spawn” para ver congestión.</div>
                <div>• Aumenta “Max cars” para estrés.</div>
                <div>• Speed x5 acelera la simulación.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
