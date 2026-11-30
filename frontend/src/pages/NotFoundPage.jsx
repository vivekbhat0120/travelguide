import Button from "../components/Button";
import { useAppSettings } from "../providers/AppSettingsProvider";

export default function NotFoundPage() {
  const { t } = useAppSettings();

  return (
    <div className="page not-found-page container">
      <span className="not-found-page__code">{t("notfound.code")}</span>
      <h1 className="not-found-page__title">{t("notfound.title")}</h1>
      <p className="not-found-page__description">{t("notfound.desc")}</p>
      <Button href="/" icon="arrowLeft" variant="secondary">
        {t("notfound.home")}
      </Button>
    </div>
  );
}
