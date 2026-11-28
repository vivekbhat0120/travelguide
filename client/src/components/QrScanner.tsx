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
}

const MAX_SCAN_WIDTH = 640;
const SCAN_INTERVAL_MS = 120;

export function QrScanner({ onDetected, onStatusChange }: QrScannerProps) {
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

  const statusMessage: Record<ScannerStatus, string> = {
    requesting: "Starting your camera…",
    scanning: "Point your camera at the QR code",
    denied: "Camera access is blocked. Use the options below.",
    unsupported: "Camera scanning is not available here. Use the options below.",
    error: "The camera could not start. Use the options below.",
  };

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl bg-slate-900 shadow-xl shadow-slate-900/15 sm:aspect-square">
      <video
        ref={videoRef}
        muted
        playsInline
        autoPlay
        className="absolute inset-0 h-full w-full object-cover"
        aria-label="Camera preview for scanning a QR code"
      />
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/45 via-transparent to-slate-950/70" />

      <div className="pointer-events-none absolute inset-x-[16%] top-0 flex h-full items-center justify-center">
        <div className="relative aspect-square w-full max-w-[300px]">
          <span className="absolute -left-1 -top-1 h-10 w-10 rounded-tl-2xl border-l-4 border-t-4 border-teal-300" />
          <span className="absolute -right-1 -top-1 h-10 w-10 rounded-tr-2xl border-r-4 border-t-4 border-teal-300" />
          <span className="absolute -bottom-1 -left-1 h-10 w-10 rounded-bl-2xl border-b-4 border-l-4 border-teal-300" />
          <span className="absolute -bottom-1 -right-1 h-10 w-10 rounded-br-2xl border-b-4 border-r-4 border-teal-300" />

          {status === "scanning" && (
            <span className="animate-scanline absolute inset-x-4 h-0.5 rounded-full bg-teal-300 shadow-[0_0_16px_3px_rgba(94,234,212,0.6)]" />
          )}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center px-5 pb-6">
        <p
          className={`rounded-full px-4 py-2 text-center text-sm font-medium backdrop-blur ${
            status === "scanning"
              ? "bg-slate-950/55 text-white"
              : "bg-white/90 text-slate-700"
          }`}
        >
          {statusMessage[status]}
        </p>
      </div>
    </div>
  );
}
