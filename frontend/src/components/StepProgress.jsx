import Icon from "./Icon";
import { useAppSettings } from "../providers/AppSettingsProvider";

export default function StepProgress({ steps, current }) {
  const { t } = useAppSettings();

  return (
    <ol className="step-progress" aria-label={t("progress.label")}>
      {steps.map((step, index) => {
        const state = index < current ? "done" : index === current ? "current" : "upcoming";
        return (
          <li key={step} className={`step-progress__step step-progress__step--${state}`}>
            <span className="step-progress__marker" aria-hidden="true">
              {state === "done" ? <Icon name="check" size={14} /> : index + 1}
            </span>
            <span>{step}</span>
          </li>
        );
      })}
    </ol>
  );
}
