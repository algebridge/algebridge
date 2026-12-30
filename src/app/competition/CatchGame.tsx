"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { prefersReducedMotion } from "@/lib/display";

const W = 320;
const H = 230;
const HALF = 34;

interface Drop {
  x: number;
  y: number;
  v: number;
}
interface Round {
  text: string;
  answer: number;
  drops: Drop[];
}

function newRound(): Round {
  const answer = 2 + Math.floor(Math.random() * 8);
  const add = 1 + Math.floor(Math.random() * 9);
  const choices = new Set([answer]);
  while (choices.size < 3) choices.add(1 + Math.floor(Math.random() * 12));
  const values = [...choices].sort(() => Math.random() - 0.5);
  return {
    text: `x + ${add} = ${answer + add}`,
    answer,
    drops: values.map((v, i) => ({ v, x: 58 + i * 102, y: -24 - i * 58 })),
  };
}

/** A small working example of a Build entry: catch the number that x stands for. */
export function CatchGame() {
  const canvas = useRef<HTMLCanvasElement>(null);
  /** Where the player points, and where the tray is on its way there. */
  const paddle = useRef(W / 2);
  const tray = useRef(W / 2);
  const [playing, setPlaying] = useState(false);
  const [text, setText] = useState("x + 3 = 7");
  const [score, setScore] = useState(0);
  const [note, setNote] = useState("Catch the number that x stands for.");

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!canvas.current || !ctx) return;
    const el = canvas.current;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    el.width = W * ratio;
    el.height = H * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    const calm = prefersReducedMotion();
    const glide = (dt: number) => {
      tray.current += (paddle.current - tray.current) * (calm ? 1 : 1 - Math.exp(-24 * dt));
    };

    /** `ring` runs from 0 to 1 after a catch: a gold ring opens where it landed. */
    const paint = (drops: Drop[], ring = 1, ringX = 0) => {
      ctx.fillStyle = "#0f1f4d";
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(255,255,255,.07)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 20; x < W; x += 20) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
      }
      for (let y = 10; y < H; y += 20) {
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
      }
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "700 19px system-ui, sans-serif";
      for (const d of drops) {
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.arc(d.x, d.y, 19, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#0f172a";
        ctx.fillText(String(d.v), d.x, d.y + 1);
      }
      ctx.fillStyle = "#60a5fa";
      ctx.fillRect(tray.current - HALF, H - 20, HALF * 2, 10);
      ctx.fillRect(tray.current - HALF, H - 32, 6, 14);
      ctx.fillRect(tray.current + HALF - 6, H - 32, 6, 14);
      if (ring < 1) {
        const open = 1 - (1 - ring) ** 3;
        ctx.strokeStyle = `rgba(251,191,36,${1 - ring})`;
        ctx.lineWidth = 5 * (1 - ring) + 1;
        ctx.beginPath();
        ctx.arc(ringX, H - 34, 19 + open * 40, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    if (!playing) {
      // Between games the numbers float, and only while the game is on screen.
      const wait = (t: number) =>
        paint(
          [
            { v: 9, x: 62, y: 62 },
            { v: 4, x: 160, y: 118 },
            { v: 2, x: 258, y: 78 },
          ].map((d, i) => ({ ...d, y: d.y + Math.sin(t / 900 + i * 1.9) * 7 })),
        );
      if (calm) {
        glide(1);
        wait(0);
        return;
      }
      let idle = 0;
      let before = performance.now();
      const float = (now: number) => {
        glide(Math.min(0.04, (now - before) / 1000));
        before = now;
        wait(now);
        idle = requestAnimationFrame(float);
      };
      wait(before);
      const seen = new IntersectionObserver(([e]) => {
        cancelAnimationFrame(idle);
        if (e.isIntersecting) idle = requestAnimationFrame(float);
      });
      seen.observe(el);
      return () => {
        seen.disconnect();
        cancelAnimationFrame(idle);
      };
    }

    let round = newRound();
    let points = 0;
    let last = performance.now();
    let raf = 0;
    let ring = 1;
    let ringX = 0;
    setText(round.text);

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      glide(dt);
      ring = calm ? 1 : Math.min(1, ring + dt * 2.2);
      const speed = 62 + Math.min(70, points * 6);
      let over = "";
      for (const d of round.drops) {
        const before = d.y;
        d.y += speed * dt;
        const caught = before < H - 34 && d.y >= H - 34 && Math.abs(d.x - tray.current) < HALF + 10;
        if (caught && d.v === round.answer) {
          points += 1;
          setScore(points);
          ring = 0;
          ringX = d.x;
          round = newRound();
          setText(round.text);
          break;
        }
        if (caught) over = `That was ${d.v}. x is ${round.answer}.`;
        else if (d.v === round.answer && d.y > H + 24) over = `It got past you. x is ${round.answer}.`;
      }
      paint(round.drops, ring, ringX);
      if (over) {
        setNote(over);
        setPlaying(false);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const start = () => {
    paddle.current = W / 2;
    setScore(0);
    setNote("Move with your mouse, finger or arrow keys.");
    setPlaying(true);
    canvas.current?.focus({ preventScroll: true });
  };
  const clamp = (x: number) => Math.max(HALF, Math.min(W - HALF, x));
  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    paddle.current = clamp(((e.clientX - r.left) / r.width) * W);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    paddle.current = clamp(paddle.current + (e.key === "ArrowLeft" ? -26 : 26));
  };

  return (
    <div className="pr-toy">
      <p key={text} className="pr-toy-eq pr-swap">
        {text}
      </p>
      <canvas
        ref={canvas}
        className="pr-canvas"
        tabIndex={0}
        role="img"
        aria-label="A small game: move the tray to catch the falling number that x stands for"
        onPointerMove={onMove}
        onPointerDown={onMove}
        onKeyDown={onKey}
      />
      <div className="pr-toy-foot">
        <span aria-live="polite">{note}</span>
        {playing ? (
          <strong key={score} className="pr-count pr-pop">
            {score}
          </strong>
        ) : (
          <button type="button" className="pr-btn" onClick={start}>
            {score > 0 ? `Play again (${score})` : "Play"}
          </button>
        )}
      </div>
    </div>
  );
}
