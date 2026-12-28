import styles from "../styles.module.css";

export default function NavBarLogo() {
  return (
    <div className={styles.logoWrapper}>
      {/* The favicon's F: 3px pixels with a 1px gap. */}
      <svg
        width={15}
        height={19}
        viewBox="0 0 15 19"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <path fill="#38bdf8" d="M0 0h3v3H0zM4 0h3v3H4zM8 0h3v3H8zM12 0h3v3h-3z" />
        <path
          fill="#f8fafc"
          d="M0 4h3v3H0zM0 8h3v3H0zM0 12h3v3H0zM0 16h3v3H0zM4 8h3v3H4zM8 8h3v3H8z"
        />
      </svg>
      <span className={styles.logoName}>Fernando Carvalho</span>
    </div>
  );
}
