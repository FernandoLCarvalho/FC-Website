import styles from "./styles.module.css";

import NavBar from "@components/shell/navBar";
import Footer from "@components/shell/footer";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className={styles.shellLayer}>
        <NavBar />
      </div>
      <main className={styles.main}>{children}</main>
      <div className={styles.shellLayer}>
        <Footer />
      </div>
    </>
  );
}
