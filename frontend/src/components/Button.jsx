import Icon from "./Icon";
import { Link } from "../hooks/useRoute";

export default function Button({
  children,
  variant = "primary",
  size = "regular",
  icon,
  iconPosition = "left",
  href,
  block = false,
  className = "",
  type = "button",
  ...props
}) {
  const classNames = [
    "button",
    `button--${variant}`,
    size === "small" ? "button--small" : "",
    block ? "button--block" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      {icon && iconPosition === "left" && <Icon className="button__icon" name={icon} size={18} />}
      <span>{children}</span>
      {icon && iconPosition === "right" && <Icon className="button__icon" name={icon} size={18} />}
    </>
  );

  if (href && /^https?:\/\//.test(href)) {
    return (
      <a className={classNames} href={href} target="_blank" rel="noreferrer" {...props}>
        {content}
      </a>
    );
  }

  if (href) {
    return (
      <Link className={classNames} to={href} {...props}>
        {content}
      </Link>
    );
  }

  return (
    <button className={classNames} type={type} {...props}>
      {content}
    </button>
  );
}
