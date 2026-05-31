import { routes } from "../../utils/content";
import styles from "./Layout.module.scss";

export function Header({ activePath, config }) {
  const navRoutes = routes.filter(([, href]) => href !== "/");

  return (
    <header className={styles.header}>
      <div className={styles.headerTop}>
        <a className={styles.brand} href="/" data-link>
          <img src="/favicon_io/apple-touch-icon.png" alt="Nexus logo" />
          <span>
            <strong>{config?.school_name || "Nexus International Academy"}</strong>
            <small>{config?.tagline || "Excellence towards future"}</small>
          </span>
        </a>
        <a className={styles.applyButton} href="/admissions" data-link>Apply Now</a>
      </div>
      <nav className={styles.navLinks}>
        {navRoutes.map(([label, href]) => (
          <a className={activePath === href ? styles.active : ""} href={href} data-link key={href}>
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}
