// Action/Review controller: loads the scenario and builds the deterministic
// playback timeline (pact-ideal reference run) client-side, and drives Auto-play.
import { useEffect, useRef } from "react";
import { loadScenario, buildTimeline } from "@one-list/shared";
import { useStore } from "../store";
import { fetchScenario } from "../api";

export function useAction() {
  const mode = useStore((s) => s.mode);
  const timeline = useStore((s) => s.timeline);
  const playing = useStore((s) => s.playing);
  const speed = useStore((s) => s.speed);
  const setTimeline = useStore((s) => s.setTimeline);
  const step = useStore((s) => s.step);
  const setFrame = useStore((s) => s.setFrame);
  const loadingRef = useRef(false);

  // build the timeline when entering Action/Review
  useEffect(() => {
    if ((mode === "action" || mode === "review") && !timeline && !loadingRef.current) {
      loadingRef.current = true;
      fetchScenario("delta26")
        .then((raw) => { const tl = buildTimeline(loadScenario(raw)); setTimeline(tl); if (mode === "review") setFrame(tl.frames.findIndex((f) => f.landfallDone)); })
        .catch((e) => console.error("action load", e))
        .finally(() => { loadingRef.current = false; });
    }
  }, [mode, timeline, setTimeline, setFrame]);

  // auto-play
  useEffect(() => {
    if (!playing || !timeline) return;
    const id = setInterval(() => {
      const s = useStore.getState();
      if (s.frameIdx >= timeline.frames.length - 1) { useStore.setState({ playing: false }); return; }
      useStore.setState({ frameIdx: Math.min(timeline.frames.length - 1, s.frameIdx + s.speed) });
    }, 180);
    return () => clearInterval(id);
  }, [playing, timeline, speed]);

  void step;
}
