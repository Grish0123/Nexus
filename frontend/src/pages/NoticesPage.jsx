import { useState } from "react";
import { imageValue, media, pageHero } from "../utils/content";
import { siteImages } from "../data/siteImages";
import styles from "./NoticesPage.module.scss";

export function NoticesPage({ data, items }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const hero = pageHero(data, "notices", {
    copy: "School updates, events, announcements, and important information in one clean view.",
    eyebrow: "Updates",
    image_url: data.noticeHero?.image_url || siteImages.labor,
    title: "Notices"
  });
  const notices = items.length ? items : [];
  const selectedNotice = notices[selectedIndex] || notices[0];

  return (
    <>
      <section className={styles.noticeHero}>
        <div>
          <span>{hero.eyebrow}</span>
          <h1>{hero.title}</h1>
          <p>{hero.copy}</p>
        </div>
      </section>
      <section className={styles.noticeSection}>
        <div className={styles.inner}>
          <div className={styles.topGrid}>
            {selectedNotice && (
              <article className={styles.featuredCard}>
                <img src={media(imageValue(selectedNotice), siteImages.labor)} alt={selectedNotice.title} />
                <div>
                  <span>Notice</span>
                  <h2>{selectedNotice.title}</h2>
                  <p className={styles.featuredDescription}>{selectedNotice.content}</p>
                  <p className={styles.featuredMeta}>{new Date(selectedNotice.date).toLocaleDateString()} · School update</p>
                </div>
              </article>
            )}

            <aside className={styles.latestPanel}>
              <h2>Latest notices</h2>
              <div>
                {notices.map((notice, index) => (
                  <button
                    className={`${styles.latestItem} ${index === selectedIndex ? styles.latestItemActive : ""}`}
                    key={`${notice.title}-${index}`}
                    type="button"
                    onClick={() => setSelectedIndex(index)}
                  >
                    <img src={media(imageValue(notice), siteImages.stage)} alt={notice.title} />
                    <div>
                      <h3>{notice.title}</h3>
                      <p>{new Date(notice.date).toLocaleDateString()} · School update</p>
                    </div>
                  </button>
                ))}
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
