import { PageHero } from "../components/common/PageHero.jsx";
import { pageHero } from "../utils/content";
import { siteImages } from "../data/siteImages";
import styles from "./ContactPage.module.scss";

export function ContactPage({ data }) {
  const config = data.config || {};
  const hero = pageHero(data, "contact-nexus", {
    copy: "Visit, call, email, or message the school for admissions and general information.",
    eyebrow: "Contact",
    image_url: siteImages.audience,
    title: "Contact Nexus"
  });

  return (
    <>
      <PageHero {...hero} />
      <section className={styles.section}>
        <div className={`${styles.inner} ${styles.split}`}>
          <img src={siteImages.speaker} alt="Nexus contact" />
          <div className={styles.sectionHead}>
            <span>Visit us</span>
            <h2>Ready to see Nexus?</h2>
            <p>{config.address || "Pepsicola Townplanning-32, Kathmandu"}</p>
            <p>{config.contact_phone?.[0] || "01-4990303"}</p>
            <p>{config.contact_email || "nexusworldeducation@gmail.com"}</p>
          </div>
        </div>
      </section>
      <section className={styles.section}>
        <div className={styles.inner}>
          <div className={styles.grid}>
            {(data.faqs || []).slice(0, 6).map((faq) => (
              <article className={styles.card} key={faq.question}>
                <div>
                  <h3>{faq.question}</h3>
                  <p>{faq.answer}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
