// Live-game client: one Socket.IO connection, the latest server snapshot in a
// zustand store, and a PIN-gated control() helper. Used by /control, /projector,
// and /log.
import { create } from "zustand";
import { io, type Socket } from "socket.io-client";

export interface GameSnap {
  runId: string;
  clock: { t: number; playing: boolean; rate: number; botsOn: boolean; frozen: boolean };
  frame: any;
  scores: any;
  today: any;
  log: { seq: number; t: number; actor: string; type: string; payload: any }[];
  logLen: number;
  pledges: any[];
  issues: any[];
  offers: any[];
  bulletins: any[];
  shipments: any[];
  roles: { id: string; name: string; actor: string; table: string }[];
  sites: { id: string; name: string; kind: string; actor: string; role?: string; municipality?: string }[];
  rounds: any[];
  injects: { id: string; title: string; text: string; round: number }[];
  injectsFired: string[];
}

interface GameState {
  socket: Socket | null;
  snap: GameSnap | null;
  connected: boolean;
  pin: string;
  setPin: (p: string) => void;
  connect: () => void;
  control: (type: string, payload?: any) => Promise<{ ok: boolean; reason?: string; error?: string }>;
}

export const useGame = create<GameState>((set, get) => ({
  socket: null, snap: null, connected: false, pin: "",
  setPin: (p) => set({ pin: p }),
  connect: () => {
    if (get().socket) return;
    const socket = io({ transports: ["websocket", "polling"] });
    socket.on("connect", () => set({ connected: true }));
    socket.on("disconnect", () => set({ connected: false }));
    socket.on("state", (snap: GameSnap) => set({ snap }));
    set({ socket });
    // R22: keep the free Render instance awake while a live surface is open.
    setInterval(() => { fetch("/api/health").catch(() => {}); }, 5 * 60 * 1000);
  },
  control: (type, payload) => new Promise((resolve) => {
    const { socket, pin } = get();
    if (!socket) return resolve({ ok: false, error: "not connected" });
    socket.emit("control", { pin, type, payload }, (r: any) => resolve(r ?? { ok: true }));
  }),
}));
