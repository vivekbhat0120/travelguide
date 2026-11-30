import Icon from "./Icon";

const ICONS = {
  info: "info",
  error: "warning",
  success: "checkCircle",
};

export default function Notice({ variant = "info", children }) {
  return (
    <div className={`notice${variant === "info" ? "" : ` notice--${variant}`}`} role={variant === "error" ? "alert" : "status"}>
      <Icon className="notice__icon" name={ICONS[variant] ?? "info"} size={17} />
      <span>{children}</span>
    </div>
  );
}
