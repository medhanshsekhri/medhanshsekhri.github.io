"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ProjectSpin } from "@/lib/projects";

/** How far to drag for one full turn, as a share of the viewer's width. */
const TURN_WIDTH = 0.9;

function frameSrc(dir: string, index: number) {
  return `${dir}/${String(index).padStart(2, "0")}.webp`;
}

/**
 * Drag-to-rotate viewer built from still frames of one full turn.
 *
 * The first frame is a plain <img>, so there is something to see before (or
 * without) JavaScript. The rest load once the viewer is close to the screen
 * and are painted to a canvas on top, which avoids a flash between frames.
 */
export default function SpinViewer({ spin }: { spin: ProjectSpin }) {
  const { dir, count, width, height, alt } = spin;
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<(HTMLImageElement | undefined)[]>([]);
  const frameRef = useRef(0);
  const dragRef = useRef<{ x: number; frame: number } | null>(null);
  const [frame, setFrame] = useState(0);
  const [touched, setTouched] = useState(false);

  /** Paint the wanted frame, or the closest one that has loaded so far. */
  const paint = useCallback(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    for (let step = 0; step <= count / 2; step++) {
      const image =
        framesRef.current[(frameRef.current + step) % count] ??
        framesRef.current[(frameRef.current - step + count) % count];
      if (image) {
        ctx.drawImage(image, 0, 0, width, height);
        return;
      }
    }
  }, [count, width, height]);

  const turnTo = useCallback(
    (next: number) => {
      const wrapped = ((Math.round(next) % count) + count) % count;
      frameRef.current = wrapped;
      setFrame(wrapped);
      paint();
    },
    [count, paint]
  );

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    let cancelled = false;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        for (let i = 0; i < count; i++) {
          const image = new Image();
          image.onload = () => {
            if (cancelled) return;
            framesRef.current[i] = image;
            paint();
          };
          image.src = frameSrc(dir, i);
        }
      },
      { rootMargin: "400px" }
    );
    observer.observe(box);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [count, dir, paint]);

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { x: e.clientX, frame: frameRef.current };
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    const turns = (drag.x - e.clientX) / (e.currentTarget.clientWidth * TURN_WIDTH);
    if (Math.abs(drag.x - e.clientX) > 3) setTouched(true);
    turnTo(drag.frame + turns * count);
  }

  function endDrag() {
    dragRef.current = null;
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (step === undefined) return;
    e.preventDefault();
    setTouched(true);
    turnTo(frameRef.current + step);
  }

  const degrees = Math.round((frame * 360) / count);

  return (
    <div
      ref={boxRef}
      role="slider"
      tabIndex={0}
      aria-label={`${alt}. Drag or use the arrow keys to turn it.`}
      aria-valuemin={0}
      aria-valuemax={359}
      aria-valuenow={degrees}
      aria-valuetext={`Turned ${degrees} degrees`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={onKeyDown}
      className="relative mb-8 rounded-lg overflow-hidden border border-border select-none cursor-grab active:cursor-grabbing"
      style={{ aspectRatio: `${width} / ${height}`, touchAction: "pan-y" }}
    >
      <img
        src={frameSrc(dir, 0)}
        alt=""
        loading="lazy"
        draggable={false}
        className="absolute inset-0 w-full h-full"
      />
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="absolute inset-0 w-full h-full"
      />
      <span
        aria-hidden="true"
        className={`absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-2 font-body text-xs text-white pointer-events-none transition-opacity duration-300 ${
          touched ? "opacity-0" : "opacity-100"
        }`}
        style={{ background: "rgba(0, 0, 0, 0.7)" }}
      >
        Drag to turn it around
      </span>
    </div>
  );
}
