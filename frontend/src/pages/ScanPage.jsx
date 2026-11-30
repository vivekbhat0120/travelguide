import { useEffect, useRef, useState } from "react";
import Button from "../components/Button";
import Icon from "../components/Icon";
import Notice from "../components/Notice";
import StepProgress from "../components/StepProgress";
import { navigate } from "../hooks/useRoute";
import { useAppSettings } from "../providers/AppSettingsProvider";
import { writeSessionValue } from "../lib/storage";

const DEMO_CODE = "TRAVEL-GUIDE-DEMO";

// Loaded only when someone opens the camera, so the landing page stays light.
let qrDecoder = null;

export default function ScanPage() {
  const { t } = useAppSettings();
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const frameRef = useRef(null);
  const lastScanRef = useRef(0);

  const [cameraState, setCameraState] = useState("idle");
  const [messageKey, setMessageKey] = useState("");
  const [manualCode, setManualCode] = useState("");

  useEffect(() => {
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const stopCamera = () => {
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraState("idle");
    setMessageKey("");
  };

  const finishScan = (code) => {
    writeSessionValue("scan-code", code);
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    navigate(`/options?code=${encodeURIComponent(code)}`);
  };

  const scanFrame = () => {
    const video = videoRef.current;
    if (!video || !streamRef.current) return;

    const now = Date.now();
    if (video.readyState >= 2 && now - lastScanRef.current > 120) {
      lastScanRef.current = now;

      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      if (canvas.width && canvas.height && qrDecoder) {
        const context = canvas.getContext("2d", { willReadFrequently: true });
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const image = context.getImageData(0, 0, canvas.width, canvas.height);
        const result = qrDecoder(image.data, canvas.width, canvas.height);

        if (result?.data) {
          finishScan(result.data);
          return;
        }
      }
    }

    frameRef.current = requestAnimationFrame(scanFrame);
  };

  const startCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraState("error");
      setMessageKey("scan.noCamera");
      return;
    }

    setCameraState("starting");
    setMessageKey("");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;

      if (!qrDecoder) {
        const module = await import("jsqr");
        qrDecoder = module.default;
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setCameraState("active");
      setMessageKey("scan.status.active");
      scanFrame();
    } catch {
      setCameraState("error");
      setMessageKey("scan.denied");
    }
  };

  const submitManualCode = (event) => {
    event.preventDefault();
    const code = manualCode.trim();
    if (code) finishScan(code);
  };

  return (
    <div className="page scan-page container">
      <div className="page__header">
        <span className="page__eyebrow">
          <Icon name="scan" size={16} /> {t("scan.eyebrow")}
        </span>
        <h1 className="page__title">{t("scan.title")}</h1>
        <p className="page__intro">{t("scan.intro")}</p>
      </div>

      <StepProgress
        steps={[t("progress.scan"), t("progress.choose"), t("progress.continue")]}
        current={0}
      />

      <div className="scan-page__layout">
        <div className="scan-page__frame-column">
          <div className="scan-frame">
            <video
              ref={videoRef}
              className="scan-frame__video"
              muted
              playsInline
              style={{ display: cameraState === "active" ? "block" : "none" }}
            />

            {cameraState !== "active" && (
              <div className="scan-frame__placeholder">
                <span className="scan-frame__placeholder-icon">
                  <Icon name="camera" size={28} />
                </span>
                <strong>
                  {cameraState === "starting"
                    ? t("scan.status.opening")
                    : t("scan.preview.title")}
                </strong>
                <span>{t("scan.preview.subtitle")}</span>
              </div>
            )}

            <div className="scan-frame__overlay" aria-hidden="true">
              <div className="scan-frame__window">
                <span className="scan-frame__corner scan-frame__corner--top-left" />
                <span className="scan-frame__corner scan-frame__corner--top-right" />
                <span className="scan-frame__corner scan-frame__corner--bottom-left" />
                <span className="scan-frame__corner scan-frame__corner--bottom-right" />
              </div>
            </div>

            <p className="scan-frame__status">
              {messageKey ? t(messageKey) : t("scan.status.idle")}
            </p>
          </div>

          <p className="scan-page__hint">{t("scan.hint")}</p>

          <Button
            variant={cameraState === "active" ? "secondary" : "primary"}
            icon={cameraState === "active" ? "close" : "camera"}
            onClick={cameraState === "active" ? stopCamera : startCamera}
          >
            {cameraState === "active" ? t("scan.close") : t("scan.open")}
          </Button>
        </div>

        <aside className="scan-page__aside">
          <div className="manual-entry">
            <h2 className="manual-entry__title">{t("scan.cant")}</h2>
            <p className="manual-entry__description">{t("scan.manualDesc")}</p>
            <form className="manual-entry__form" onSubmit={submitManualCode}>
              <label className="visually-hidden" htmlFor="manual-code">
                {t("scan.codeLabel")}
              </label>
              <input
                id="manual-code"
                className="field__control"
                type="text"
                placeholder={t("scan.codePlaceholder")}
                autoComplete="off"
                value={manualCode}
                onChange={(event) => setManualCode(event.target.value)}
              />
              <Button type="submit" variant="secondary" icon="arrowRight" iconPosition="right" block>
                {t("scan.continueCode")}
              </Button>
            </form>
            <Button
              variant="quiet"
              size="small"
              icon="sparkles"
              onClick={() => finishScan(DEMO_CODE)}
            >
              {t("scan.demo")}
            </Button>
          </div>

          <Notice variant="info">{t("scan.notice")}</Notice>
        </aside>
      </div>
    </div>
  );
}
