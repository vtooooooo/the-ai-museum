import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./Icon";

type Variant = "primary" | "secondary" | "ghost" | "quiet";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-[background,color,border-color,transform] duration-150 ease-[var(--ease-museum)] disabled:cursor-not-allowed disabled:opacity-45 select-none";
const variants: Record<Variant, string> = {
  primary: "bg-accent text-ink-950 hover:brightness-110 active:scale-[0.98] disabled:bg-ink-700 disabled:text-ivory-mute disabled:opacity-100 disabled:hover:brightness-100 disabled:active:scale-100",
  secondary: "border border-accent/60 text-ivory hover:bg-accent-soft hover:border-accent",
  ghost: "border border-line text-ivory-dim hover:text-ivory hover:border-ivory-mute",
  quiet: "text-ivory-dim hover:text-ivory underline-offset-4 hover:underline",
};
const sizes: Record<Size, string> = {
  sm: "min-h-9 px-3.5 text-sm",
  md: "min-h-11 px-5 text-[0.95rem]",
  lg: "min-h-13 px-7 text-base",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  iconRight?: IconName;
}

export function Button({ variant = "secondary", size = "md", icon, iconRight, className, children, type, ...rest }: ButtonProps) {
  return (
    <button type={type ?? "button"} className={cn(base, variants[variant], sizes[size], className)} {...rest}>
      {icon && <Icon name={icon} size={size === "sm" ? 15 : 18} />}
      {children}
      {iconRight && <Icon name={iconRight} size={size === "sm" ? 15 : 18} />}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "secondary",
  size = "md",
  icon,
  iconRight,
  className,
  children,
  ...rest
}: {
  href: string;
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  iconRight?: IconName;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
  "data-next"?: boolean;
}) {
  return (
    <Link href={href} className={cn(base, variants[variant], sizes[size], className)} {...rest}>
      {icon && <Icon name={icon} size={size === "sm" ? 15 : 18} />}
      {children}
      {iconRight && <Icon name={iconRight} size={size === "sm" ? 15 : 18} />}
    </Link>
  );
}
