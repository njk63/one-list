import { useEffect, useState } from "react";
import { useStore } from "./store";
import { fetchMeta } from "./api";
import { Explore } from "./routes/Explore";
import { Admin } from "./routes/Admin";
import { About } from "./routes/About";
import { Control } from "./routes/Control";
import { Log } from "./routes/Log";
import { Projector } from "./routes/Projector";
import { Cards } from "./routes/Cards";
import { Join } from "./routes/Join";
import { RolePage } from "./routes/RolePage";

export function App() {
  const setMeta = useStore((s) => s.setMeta);
  const setError = useStore((s) => s.setError);
  const loaded = useStore((s) => s.loaded);
  const error = useStore((s) => s.error);
  const [path, setPath] = useState(location.pathname);

  useEffect(() => {
    fetchMeta().then(setMeta).catch((e) => setError(String(e.message || e)));
    const onPop = () => setPath(location.pathname);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [setMeta, setError]);

  // These surfaces manage their own data (live game socket / scenario) and don't
  // need the Explore baseline, so they render before the baseline-load gate.
  if (path.startsWith("/control")) return <Control />;
  if (path.startsWith("/log")) return <Log />;
  if (path.startsWith("/projector")) return <Projector />;
  if (path.startsWith("/cards")) return <Cards />;
  if (path.startsWith("/join")) return <Join />;
  if (path.startsWith("/role")) return <RolePage />;

  if (error) return <div className="page"><h2>Could not load the baseline</h2><p className="notice">{error}</p><p>Is the server running? (<code>npm run dev:server</code> on :8080)</p></div>;
  if (!loaded) return <div className="page"><p>Loading regional baseline…</p></div>;

  if (path.startsWith("/admin")) return <Admin />;
  if (path.startsWith("/about")) return <About />;
  return <Explore />;
}
