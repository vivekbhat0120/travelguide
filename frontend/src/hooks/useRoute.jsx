import { useEffect, useState } from "react";

function currentLocation() {
  return window.location.pathname + window.location.search;
}

export function useRoute() {
  const [location, setLocation] = useState(currentLocation);

  useEffect(() => {
    const handleChange = () => setLocation(currentLocation());
    window.addEventListener("popstate", handleChange);
    return () => window.removeEventListener("popstate", handleChange);
  }, []);

  return location;
}

export function navigate(to, { replace = false } = {}) {
  if (replace) {
    window.history.replaceState({}, "", to);
  } else {
    window.history.pushState({}, "", to);
  }

  window.dispatchEvent(new PopStateEvent("popstate"));
  window.scrollTo(0, 0);
}

export function goBack(fallback = "/") {
  if (window.history.state !== null) {
    window.history.back();
  } else {
    navigate(fallback);
  }
}

export function Link({ to, children, onClick, ...props }) {
  const handleClick = (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    event.preventDefault();
    onClick?.(event);
    navigate(to);
  };

  return (
    <a href={to} onClick={handleClick} {...props}>
      {children}
    </a>
  );
}
