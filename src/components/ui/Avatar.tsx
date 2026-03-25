"use client";

interface AvatarProps {
  name: string;
  variant?: "user" | "assistant";
  size?: "sm" | "md";
}

export function Avatar({ name, variant = "user", size = "md" }: AvatarProps) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const sizeClasses = size === "sm" ? "h-7 w-7 text-xs" : "h-8 w-8 text-sm";

  const colorClasses =
    variant === "assistant"
      ? "bg-indigo-600 text-white"
      : "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200";

  return (
    <div
      className={`${sizeClasses} ${colorClasses} flex shrink-0 items-center justify-center rounded-full font-medium`}
    >
      {variant === "assistant" ? "IA" : initials}
    </div>
  );
}
