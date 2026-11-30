import Icon from "./Icon";
import { Link } from "../hooks/useRoute";
import { useAppSettings } from "../providers/AppSettingsProvider";

export default function BrandMark() {
  const { t } = useAppSettings();

  return (
    <Link className="brand" to="/">
      <span className="brand__mark">
        <Icon name="compass" size={21} />
      </span>
      <span className="brand__copy">
        <span className="brand__name">Travel Guide</span>
        <span className="brand__tagline">{t("brand.tagline")}</span>
      </span>
    </Link>
  );
}
