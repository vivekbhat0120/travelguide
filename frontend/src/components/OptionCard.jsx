import Icon from "./Icon";

export default function OptionCard({ icon, title, description, onClick }) {
  return (
    <button type="button" className="option-card" onClick={onClick}>
      <span className="option-card__icon">
        <Icon name={icon} size={24} />
      </span>
      <span className="option-card__body">
        <span className="option-card__title">{title}</span>
        <span className="option-card__description">{description}</span>
      </span>
      <Icon className="option-card__arrow" name="arrowRight" size={20} />
    </button>
  );
}
