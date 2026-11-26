export const AVATAR_COLORS = ["#0b5a3c", "#0b0c12", "#c8f04b", "#c0771a", "#c0302f"] as const;

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "?";

/** Pick readable text for a given hex background. */
function textOn(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.6 ? "#0b0c12" : "#ffffff";
}

interface AvatarProps {
  name: string;
  color?: string;
  size?: "sm" | "md" | "lg";
}

const sizes = { sm: "size-8 text-xs", md: "size-10 text-sm", lg: "size-20 text-2xl" };

export function Avatar({ name, color = "#0b5a3c", size = "md" }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full font-semibold ${sizes[size]}`}
      style={{ backgroundColor: color, color: textOn(color) }}
    >
      {initials(name)}
    </span>
  );
}
