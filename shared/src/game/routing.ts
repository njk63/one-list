// Road graph + shortest-time routing (§6.2). Each road is split into segments
// between consecutive nodes; a segment inherits the road's status. `blocked`
// segments are impassable; `slow` multiplies time ×1.8. Dijkstra over segments.
import type { Scenario } from "../scenario.js";

export type RoadStatus = "open" | "slow" | "blocked";
interface Seg { to: string; hours: number; roadId: string }

export class RoadGraph {
  private adj = new Map<string, Seg[]>();
  constructor(private scn: Scenario, private status: Map<string, RoadStatus>) { this.rebuild(); }

  setStatus(roadId: string, status: RoadStatus) { this.status.set(roadId, status); this.rebuild(); }

  private rebuild() {
    this.adj = new Map();
    for (const road of this.scn.roads) {
      const st = this.status.get(road.id) ?? road.status;
      if (st === "blocked") continue;
      const nSeg = road.nodes.length - 1;
      const per = (road.hours / nSeg) * (st === "slow" ? 1.8 : 1);
      for (let i = 0; i < nSeg; i++) {
        const a = road.nodes[i], b = road.nodes[i + 1];
        this.edge(a, b, per, road.id); this.edge(b, a, per, road.id);
      }
    }
  }
  private edge(a: string, b: string, hours: number, roadId: string) {
    if (!this.adj.has(a)) this.adj.set(a, []);
    this.adj.get(a)!.push({ to: b, hours, roadId });
  }

  // Shortest travel time in hours between two nodes; null if unreachable.
  route(from: string, to: string): { hours: number; roads: string[] } | null {
    if (from === to) return { hours: 0, roads: [] };
    const dist = new Map<string, number>([[from, 0]]);
    const prevRoad = new Map<string, string>();
    const visited = new Set<string>();
    const pq: [number, string][] = [[0, from]];
    while (pq.length) {
      pq.sort((a, b) => a[0] - b[0]);
      const [d, u] = pq.shift()!;
      if (visited.has(u)) continue;
      visited.add(u);
      if (u === to) break;
      for (const s of this.adj.get(u) ?? []) {
        const nd = d + s.hours;
        if (nd < (dist.get(s.to) ?? Infinity)) { dist.set(s.to, nd); prevRoad.set(s.to, s.roadId); pq.push([nd, s.to]); }
      }
    }
    const h = dist.get(to);
    if (h == null) return null;
    const roads = new Set<string>(); let cur = to;
    while (prevRoad.has(cur)) { roads.add(prevRoad.get(cur)!); break; } // first road id is enough for display
    return { hours: h, roads: [...roads] };
  }
}
