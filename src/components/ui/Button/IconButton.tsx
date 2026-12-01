import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";

import { getButtonClassName, type ButtonVariant } from "./Button";
import styles from "./Button.module.scss";

type IconButtonProps = Omit<ComponentProps<"button">, "style" | "children" | "aria-label"> & {
  icon: LucideIcon;
  /** The accessible name. Required, because the button has no visible text. */
  label: string;
  variant?: ButtonVariant;
};

/** An icon-only button. The icon is decorative; `label` names the button. */
export function IconButton({
  icon: Icon,
  label,
  variant = "subtle",
  type = "button",
  className,
  ...buttonProps
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={getButtonClassName(variant, styles.iconOnly, className)}
      {...buttonProps}
    >
      <Icon size={20} />
    </button>
  );
}
