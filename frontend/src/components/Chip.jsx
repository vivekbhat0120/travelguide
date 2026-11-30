import Icon from "./Icon";

export default function Chip({ children, selected = false, icon, onClick, type = "button", ...props }) {
  return (
    <button
      type={type}
      className={`chip${selected ? " chip--selected" : ""}`}
      aria-pressed={type === "button" ? selected : undefined}
      onClick={onClick}
      {...props}
    >
      {selected && <Icon className="chip__check" name="check" size={14} />}
      {!selected && icon && <Icon name={icon} size={16} />}
      {children}
    </button>
  );
}
