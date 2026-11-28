import { BedDouble, Compass, Route, SlidersHorizontal } from "lucide-react";
import type { TravelOptionIconName } from "@/features/options/config";

const ICONS = {
  compass: Compass,
  bed: BedDouble,
  route: Route,
  sliders: SlidersHorizontal,
} as const;

interface OptionIconProps {
  name: TravelOptionIconName;
  className?: string;
}

export function OptionIcon({ name, className }: OptionIconProps) {
  const Icon = ICONS[name];
  return <Icon className={className} strokeWidth={1.8} aria-hidden="true" />;
}
