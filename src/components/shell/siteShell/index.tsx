import styles from "./styles.module.css";

import NavBar from "@components/shell/navBar";
import Footer from "@components/shell/footer";
import ChatWidget from "@components/chat";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className={styles.headerLayer}>
        <NavBar />
      </div>
      <div data-page-content className={styles.pageContent}>
        <main className={styles.main}>{children}</main>
        <div className={styles.footerLayer}>
          <Footer />
        </div>
      </div>
      <ChatWidget />
    </>
  );
}
