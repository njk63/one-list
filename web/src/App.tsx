import { useEffect, useState } from "react";
import { useStore } from "./store";
import { fetchMeta } from "./api";
import { Explore } from "./routes/Explore";
import { Admin } from "./routes/Admin";
import { About } from "./routes/About";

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

  if (error) return <div className="page"><h2>Could not load the baseline</h2><p className="notice">{error}</p><p>Is the server running? (<code>npm run dev:server</code> on :8080)</p></div>;
  if (!loaded) return <div className="page"><p>Loading regional baseline…</p></div>;

  if (path.startsWith("/admin")) return <Admin />;
  if (path.startsWith("/about")) return <About />;
  return <Explore />;
}
