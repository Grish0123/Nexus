import { useMemo, useState } from "react";
import { clubs, courses, heroSlides, media, notices } from "../utils/content";
import { siteImages } from "../data/siteImages";
import styles from "./HomePage.module.scss";

export function HomePage({ data }) {
  const slides = heroSlides(data);
  const [active, setActive] = useState(0);
  const slide = slides[active] || slides[0] || {};
  const latestNotice = notices(data)[0] || {};
  const stats = data.home?.stats?.length
    ? data.home.stats
    : [
      { label: "Years of trust", number: "20+" },
      { label: "Learners guided", number: "1000+" },
      { label: "Focused pathways", number: "4" },
      { label: "School community", number: "1" }
    ];
  const previewCards = useMemo(() => [
    ...courses(data).slice(0, 2),
    ...clubs(data).slice(0, 2)
  ], [data]);

  return (
    <>
      <section className={styles.hero}>
        <img src={media(slide.image_url)} alt={slide.title} />
        <div className={styles.heroOverlay} />
        <div className={styles.heroInner}>
          <span>Admissions Open</span>
          <h1>{slide.title || "Nexus School - Where Learning Meets Excellence"}</h1>
          <p>{slide.subtitle || "A future-ready school in Kathmandu where discipline, confidence, creativity, and leadership grow together."}</p>
          <div className={styles.heroActions}>
            <a href="/admissions" data-link>Start Admission</a>
            <a href="/gallery" data-link>View Gallery</a>
          </div>
        </div>
        <div className={styles.dots}>
          {slides.map((item, index) => (
            <button className={index === active ? styles.activeDot : ""} onClick={() => setActive(index)} key={item.title} />
          ))}
        </div>
      </section>

      <section className={styles.stats}>
        {stats.slice(0, 4).map((stat) => (
          <article key={stat.label}>
            <strong>{stat.number}</strong>
            <span>{stat.label}</span>
          </article>
        ))}
      </section>

      <section className={styles.quick}>
        <article>
          <span>Latest Notice</span>
          <h2>{latestNotice.title || "School updates and announcements"}</h2>
          <a href="/notices" data-link>View notices</a>
        </article>
        <article>
          <span>Admissions</span>
          <h2>Ask about seats, visits, and documents.</h2>
          <a href="/admissions" data-link>See process</a>
        </article>
        <article>
          <span>Visit Nexus</span>
          <h2>{data.config?.address || "Pepsicola, Kathmandu"}</h2>
          <a href="/contact" data-link>Contact office</a>
        </article>
      </section>

      <section className={styles.section}>
        <div className={styles.inner}>
          <div className={styles.sectionHead}>
            <span>Nexus Moments</span>
            <h2>Leadership, celebration, and achievement on the main page.</h2>
          </div>
          <div className={styles.moments}>
            {[siteImages.speaker, siteImages.stage, siteImages.success].map((image, index) => (
              <figure key={image}>
                <img src={image} alt="Nexus moment" />
                <figcaption>{String(index + 1).padStart(2, "0")} / Nexus Moment</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.sectionMuted}>
        <div className={styles.inner}>
          <div className={styles.sectionHead}>
            <span>Explore Nexus</span>
            <h2>Courses, clubs, and school life in one clean place.</h2>
          </div>
          <div className={styles.cards}>
            {previewCards.map((item) => (
              <article key={item.title || item.name}>
                <img src={media(item.image_url || item.image)} alt={item.title || item.name} />
                <div>
                  <h3>{item.title || item.name}</h3>
                  <p>{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.advantage}>
        <img src={siteImages.audience} alt="Nexus learning advantage" />
        <div className={styles.advantageTitle}>
          <span>Nexus Advantages</span>
          <h2>Experience the Nexus difference.</h2>
          <a href="/admissions" data-link>Apply Now</a>
        </div>
        <div className={styles.advantagePanels}>
          <article>
            <h3>Strong academic foundation</h3>
            <p>Disciplined classrooms, clear routines, and caring guidance help students build steady learning habits.</p>
          </article>
          <article>
            <h3>Confidence beyond books</h3>
            <p>Events, clubs, presentations, and recognition moments help learners speak, perform, and lead.</p>
          </article>
          <article>
            <h3>Learning with real support</h3>
            <p>Teachers and families work together so every child feels noticed, encouraged, and ready for the next step.</p>
          </article>
          <article>
            <h3>Activities with purpose</h3>
            <p>Sports, creativity, teamwork, and school culture shape character along with academic progress.</p>
          </article>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.inner}>
          <div className={styles.sectionHead}>
            <span>Voices of Nexus</span>
            <h2>Families and students feel the difference.</h2>
          </div>
          <div className={styles.testimonials}>
            {[
              ["Alumni Testimonial", "Nexus gave me a strong foundation for future studies. The knowledge and discipline I gained here still help me in my journey.", siteImages.success],
              ["Student Testimonial", "Teachers explain clearly, the environment is friendly, and I feel more confident every day.", siteImages.audience],
              ["Parent Testimonial", "Nexus has transformed my child's learning experience. The teachers are caring, and the school focuses on academics and character.", siteImages.stage]
            ].map(([name, quote, image]) => (
              <article key={name}>
                <img src={image} alt={name} />
                <span>Testimonial</span>
                <blockquote>{quote}</blockquote>
                <h3>{name}</h3>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
