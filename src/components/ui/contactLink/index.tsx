import type { ComponentPropsWithoutRef, ReactNode } from "react";
import styles from "./styles.module.css";

export type ContactLinkProps = ComponentPropsWithoutRef<"a"> & {
  href: string;
  startIcon?: ReactNode;
};

/** Contact action appearance; web destinations open in a new tab. */
export default function ContactLink({
  href,
  startIcon,
  children,
  className = "",
  ...props
}: ContactLinkProps) {
  const newTabProps = href.startsWith("https://")
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};

  return (
    <a
      {...newTabProps}
      {...props}
      href={href}
      className={`${styles.contact} ${className}`}
    >
      {startIcon}
      <span>{children}</span>
    </a>
  );
}
