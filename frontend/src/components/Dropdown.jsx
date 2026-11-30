import { useEffect, useId, useRef, useState } from "react";
import Icon from "./Icon";

// Accessible custom listbox that replaces the browser-native <select> popup.
// Supports pointer, keyboard and screen-reader interaction.
export default function Dropdown({
  value,
  options,
  onChange,
  label,
  icon,
  className = "",
  variant = "default",
  align = "end",
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(
      0,
      options.findIndex((option) => option.value === value)
    )
  );
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const optionRefs = useRef([]);
  const menuId = useId();

  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value)
  );
  const selected = options[selectedIndex];
  const triggerLabel = selected.short ?? selected.label;

  useEffect(() => {
    if (!open) return undefined;

    function closeOnOutsidePointer(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }

    function closeOnOutsideFocus(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("focusin", closeOnOutsideFocus);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("focusin", closeOnOutsideFocus);
    };
  }, [open]);

  // The menu is mounted after the click that opens it, so focus the active
  // option once it exists (keyboard navigation focuses directly).
  useEffect(() => {
    if (open) optionRefs.current[activeIndex]?.focus();
    // Only run when the menu opens — activeIndex moves are handled directly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function focusOption(index) {
    const nextIndex = (index + options.length) % options.length;
    setActiveIndex(nextIndex);
    optionRefs.current[nextIndex]?.focus();
  }

  function select(optionValue) {
    onChange(optionValue);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function handleTriggerKeyDown(event) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const start = event.key === "ArrowDown" ? selectedIndex : selectedIndex - 1;
      setOpen(true);
      focusOption(start);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setOpen(true);
      focusOption(selectedIndex);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  function handleMenuKeyDown(event) {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        focusOption(activeIndex + 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        focusOption(activeIndex - 1);
        break;
      case "Home":
        event.preventDefault();
        focusOption(0);
        break;
      case "End":
        event.preventDefault();
        focusOption(options.length - 1);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        select(options[activeIndex].value);
        break;
      case "Escape":
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
        break;
      case "Tab":
        setOpen(false);
        break;
      default:
        break;
    }
  }

  return (
    <div ref={rootRef} className={`dropdown dropdown--${variant} ${className}`.trim()}>
      <button
        ref={triggerRef}
        className="dropdown__trigger"
        type="button"
        aria-label={label ? `${label}: ${triggerLabel}` : undefined}
        title={label ? `${label}: ${triggerLabel}` : undefined}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => {
          if (open) {
            setOpen(false);
          } else {
            setActiveIndex(selectedIndex);
            setOpen(true);
          }
        }}
        onKeyDown={handleTriggerKeyDown}
      >
        {icon && <Icon name={icon} size={18} className="dropdown__leading" />}
        <span className="dropdown__value">{triggerLabel}</span>
        <Icon
          name="chevronDown"
          size={14}
          className={`dropdown__chevron${open ? " is-open" : ""}`}
        />
      </button>

      {open && (
        <div
          id={menuId}
          className={`dropdown__menu dropdown__menu--${align}`}
          role="listbox"
          aria-label={label}
          onKeyDown={handleMenuKeyDown}
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            return (
              <button
                key={option.value}
                ref={(node) => {
                  optionRefs.current[index] = node;
                }}
                id={`${menuId}-option-${index}`}
                className={`dropdown__option${isSelected ? " dropdown__option--selected" : ""}`}
                type="button"
                role="option"
                aria-selected={isSelected}
                tabIndex={-1}
                onClick={() => select(option.value)}
                onFocus={() => setActiveIndex(index)}
              >
                {option.swatch && (
                  <span
                    className="dropdown__swatch"
                    style={{
                      background: option.swatch,
                      borderColor: option.accent,
                    }}
                  />
                )}
                {option.icon && <Icon name={option.icon} size={16} />}
                <span className="dropdown__option-label">{option.label}</span>
                {isSelected && <Icon name="check" size={16} className="dropdown__check" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
