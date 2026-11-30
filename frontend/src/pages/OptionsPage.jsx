import Icon from "../components/Icon";
import OptionCard from "../components/OptionCard";
import StepProgress from "../components/StepProgress";
import { navigate, useRoute } from "../hooks/useRoute";
import { useAppSettings } from "../providers/AppSettingsProvider";
import { getDisplayCode, getSlugFromCode } from "../lib/qr";
import { readSessionValue } from "../lib/storage";

const OPTIONS = [
  {
    icon: "compass",
    titleKey: "options.explore.title",
    descriptionKey: "options.explore.desc",
    target: "resort",
  },
  {
    icon: "calendar",
    titleKey: "options.plan.title",
    descriptionKey: "options.plan.desc",
    target: "planner",
  },
  {
    icon: "sliders",
    titleKey: "options.prefs.title",
    descriptionKey: "options.prefs.desc",
    target: "preferences",
  },
];

export default function OptionsPage() {
  const { t } = useAppSettings();
  const route = useRoute();
  const query = new URLSearchParams(route.split("?")[1] ?? "");
  const code = query.get("code") ?? readSessionValue("scan-code") ?? "";
  const slug = getSlugFromCode(code);

  const handleSelect = (target) => {
    if (target === "resort") navigate(`/r/${slug}`);
    if (target === "planner") navigate("/planner");
    if (target === "preferences") navigate("/preferences");
  };

  return (
    <div className="page options-page container">
      <div className="page__header">
        <span className="page__eyebrow">
          <Icon name="compass" size={16} /> {t("options.eyebrow")}
        </span>
        <h1 className="page__title">{t("options.title")}</h1>
        <p className="page__intro">{t("options.intro")}</p>
      </div>

      <StepProgress
        steps={[t("progress.scan"), t("progress.choose"), t("progress.continue")]}
        current={1}
      />

      <div className="options-page__scan-chip">
        <Icon name="checkCircle" size={16} />
        {t("options.codeReady", {
          code: code === "TRAVEL-GUIDE-DEMO" ? t("options.demoCode") : getDisplayCode(code),
        })}
      </div>

      <div className="options-page__list">
        {OPTIONS.map((option) => (
          <div className="options-page__option" key={option.target}>
            <OptionCard
              icon={option.icon}
              title={t(option.titleKey)}
              description={t(option.descriptionKey)}
              onClick={() => handleSelect(option.target)}
            />
          </div>
        ))}
      </div>

      <p className="options-page__footnote">{t("options.footnote")}</p>
    </div>
  );
}
