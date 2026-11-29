"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import jsQR from "jsqr";

export type ScannerStatus =
  | "requesting"
  | "scanning"
  | "denied"
  | "unsupported"
  | "error";

interface QrScannerProps {
  onDetected: (payload: string) => void;
  onStatusChange?: (status: ScannerStatus) => void;
  statusLabels: Record<ScannerStatus, string>;
}

const MAX_SCAN_WIDTH = 640;
const SCAN_INTERVAL_MS = 120;

export function QrScanner({
  onDetected,
  onStatusChange,
  statusLabels,
}: QrScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const frameRef = useRef<number | null>(null);
  const detectedRef = useRef(false);
  const lastScanRef = useRef(0);
  const onDetectedRef = useRef(onDetected);

  const [status, setStatus] = useState<ScannerStatus>("requesting");

  const updateStatus = useCallback(
    (next: ScannerStatus) => {
      setStatus(next);
      onStatusChange?.(next);
    },
    [onStatusChange],
  );

  useEffect(() => {
    onDetectedRef.current = onDetected;
  }, [onDetected]);

  useEffect(() => {
    let cancelled = false;

    const stopCamera = () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };

    const scanFrame = () => {
      if (cancelled || detectedRef.current) return;

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const now = performance.now();

      if (
        video &&
        canvas &&
        video.readyState >= 2 &&
        now - lastScanRef.current >= SCAN_INTERVAL_MS
      ) {
        lastScanRef.current = now;

        const scale = Math.min(1, MAX_SCAN_WIDTH / video.videoWidth);
        canvas.width = Math.max(1, Math.floor(video.videoWidth * scale));
        canvas.height = Math.max(1, Math.floor(video.videoHeight * scale));

        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (context) {
          context.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = context.getImageData(
            0,
            0,
            canvas.width,
            canvas.height,
          );
          const result = jsQR(imageData.data, canvas.width, canvas.height, {
            inversionAttempts: "attemptBoth",
          });

          if (result?.data) {
            detectedRef.current = true;
            stopCamera();
            onDetectedRef.current(result.data);
            return;
          }
        }
      }

      frameRef.current = requestAnimationFrame(scanFrame);
    };

    const startCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        updateStatus("unsupported");
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) {
          stopCamera();
          updateStatus("error");
          return;
        }

        video.srcObject = stream;
        await video.play();
        updateStatus("scanning");
        frameRef.current = requestAnimationFrame(scanFrame);
      } catch (error) {
        if (cancelled) return;
        const name = error instanceof DOMException ? error.name : "";
        updateStatus(name === "NotAllowedError" || name === "SecurityError" ? "denied" : "error");
      }
    };

    void startCamera();

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [updateStatus]);

  return (
    <div className="scanner-frame relative aspect-[4/5] w-full overflow-hidden rounded-[2rem] sm:aspect-square">
      <video
        ref={videoRef}
        muted
        playsInline
        autoPlay
        className="absolute inset-0 h-full w-full object-cover"
        aria-label="Camera preview for scanning a QR code"
      />
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#071018]/70 via-transparent to-[#071018]/85" />

      <div className="pointer-events-none absolute inset-x-[15%] top-0 flex h-full items-center justify-center">
        <div className="relative aspect-square w-full max-w-[300px]">
          <span className="absolute -left-1 -top-1 h-12 w-12 rounded-tl-3xl border-l-4 border-t-4 border-[var(--accent)]" />
          <span className="absolute -right-1 -top-1 h-12 w-12 rounded-tr-3xl border-r-4 border-t-4 border-[var(--accent)]" />
          <span className="absolute -bottom-1 -left-1 h-12 w-12 rounded-bl-3xl border-b-4 border-l-4 border-[var(--accent)]" />
          <span className="absolute -bottom-1 -right-1 h-12 w-12 rounded-br-3xl border-b-4 border-r-4 border-[var(--accent)]" />

          {status === "scanning" && (
            <span className="animate-scanline absolute inset-x-4 h-0.5 rounded-full bg-[var(--accent)] shadow-[0_0_18px_4px_var(--glow-a)]" />
          )}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center px-5 pb-6">
        <p
          aria-live="polite"
          className={`rounded-full px-4 py-2 text-center text-sm font-medium backdrop-blur-md ${
            status === "scanning"
              ? "border border-white/10 bg-black/45 text-white"
              : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
          }`}
        >
          {statusLabels[status]}
        </p>
      </div>
    </div>
  );
}
