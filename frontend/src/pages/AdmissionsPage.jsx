import { useEffect, useState } from "react";
import { admissionFaqs, pageHero } from "../utils/content";
import { siteImages } from "../data/siteImages";
import styles from "./AdmissionsPage.module.scss";

export function AdmissionsPage({ data }) {
  const [activeProcessStep, setActiveProcessStep] = useState(null);
  const [activeHero, setActiveHero] = useState(0);
  const hero = pageHero(data, "admissions", {
    copy: data.admission?.timeline?.description || "Enroll now and give your child a strong foundation for a brighter future.",
    eyebrow: "Admissions",
    image_url: siteImages.see,
    title: "Admissions"
  });
  const steps = data.admission?.process_steps?.length
    ? data.admission.process_steps
    : [
      { description: "Contact the school office and share the learner's grade, parent details, and visit preference. Our team helps you understand seat availability, school routines, documents, and the best next step for your family.", step_number: 1, title: "Enquiry & Guidance" },
      { description: "Visit Nexus, meet the team, observe the learning environment, and ask about academic support, discipline, student care, transport, activities, and the values that shape everyday school life.", step_number: 2, title: "Visit & Consultation" },
      { description: "Submit the admission form with the requested documents so the office can verify records, confirm grade placement, and prepare the learner's admission file without unnecessary delays.", step_number: 3, title: "Form & Documents" },
      { description: "Complete the final discussion, fee process, and enrollment confirmation. Families receive the guidance they need for joining dates, class routines, books, uniform, and school communication.", step_number: 4, title: "Confirmation & Enrollment" }
    ];
  const heroSlides = [
    {
      image: siteImages.see,
      title: hero.title,
      copy: hero.copy,
      action: "Start Admission"
    },
    {
      image: siteImages.award,
      title: "A calm beginning for every family.",
      copy: "Visit Nexus, meet our team, and understand the right admission pathway for your child.",
      action: "Book a Visit"
    },
    {
      image: siteImages.audience,
      title: "Guidance from enquiry to enrollment.",
      copy: "Our office helps with seats, documents, school routines, and every next step clearly.",
      action: "Contact Office"
    }
  ];
  const processImages = [siteImages.audience, siteImages.speaker, siteImages.award, siteImages.success];
  const activeStep = activeProcessStep === null ? null : steps[activeProcessStep];
  const requirements = data.admission?.requirements?.[0]?.requirement || ["Birth certificate", "Previous school report", "Transfer certificate if applicable", "Passport-size photographs"];
  const faqs = admissionFaqs(data);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveHero((current) => (current + 1) % heroSlides.length);
    }, 5200);

    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  return (
    <>
      <section className={styles.admissionHero}>
        <div className={styles.admissionHeroTrack} style={{ transform: `translateX(-${activeHero * 100}%)` }}>
          {heroSlides.map((slide) => (
            <img src={slide.image} alt="" aria-hidden="true" key={slide.title} />
          ))}
        </div>
        <button
          className={`${styles.admissionHeroArrow} ${styles.admissionHeroPrev}`}
          onClick={() => setActiveHero((activeHero - 1 + heroSlides.length) % heroSlides.length)}
          type="button"
          aria-label="Previous admission slide"
        >
          ‹
        </button>
        <button
          className={`${styles.admissionHeroArrow} ${styles.admissionHeroNext}`}
          onClick={() => setActiveHero((activeHero + 1) % heroSlides.length)}
          type="button"
          aria-label="Next admission slide"
        >
          ›
        </button>
        <div className={styles.admissionHeroInner}>
          <article className={styles.admissionHeroCard}>
            <span>{hero.eyebrow}</span>
            <h1>{heroSlides[activeHero].title}</h1>
            <p>{heroSlides[activeHero].copy}</p>
            <a href={activeHero === 2 ? "/contact" : "/contact"} data-link>{heroSlides[activeHero].action}</a>
          </article>
        </div>
        <div className={styles.admissionHeroBars}>
          {heroSlides.map((slide, index) => (
            <button
              className={index === activeHero ? styles.admissionHeroBarActive : ""}
              key={slide.title}
              onClick={() => setActiveHero(index)}
              type="button"
              aria-label={`Show admission slide ${index + 1}`}
            />
          ))}
        </div>
      </section>
      <section className={styles.section}>
        <div className={`${styles.inner} ${styles.split}`}>
          <img src={siteImages.award} alt="Nexus admission confidence" />
          <div className={styles.sectionHead}>
            <span>Admission Focus</span>
            <h2>A calm, clear start for families choosing Nexus.</h2>
            <p>From enquiry to school visit, every step is designed to help parents understand the learning environment and feel confident about the next move.</p>
            <a className={styles.textButton} href="/contact" data-link>Book a School Visit</a>
          </div>
        </div>
      </section>
      <section className={styles.processSection}>
        <div className={styles.processBg}>
          {processImages.map((image, index) => (
            <img
              className={(activeProcessStep === null ? index === 0 : index === activeProcessStep) ? styles.processBgActive : ""}
              src={image}
              alt=""
              aria-hidden="true"
              key={image}
            />
          ))}
        </div>
        <div className={styles.processInner}>
          <div className={`${styles.sectionHead} ${styles.processHead}`}>
            <span>Admission Process</span>
            <h2>{activeStep?.title || "A simple path from first enquiry to enrollment."}</h2>
            <p>{activeStep?.description || "Hover over each step to see how Nexus guides families from first enquiry to final admission confirmation."}</p>
          </div>
          <div className={styles.processList}>
            {steps.map((step, index) => (
              <article
                className={`${styles.processStep} ${index === activeProcessStep ? styles.processStepActive : ""}`}
                key={step.step_number}
                onFocus={() => setActiveProcessStep(index)}
                onMouseEnter={() => setActiveProcessStep(index)}
                tabIndex={0}
              >
                <span className={styles.processNumber}>{String(step.step_number).padStart(2, "0")}</span>
                <div className={styles.processCopy}>
                  <h3>{step.title || "Admission Step"}</h3>
                  <p>{step.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className={styles.faqSection}>
        <div className={`${styles.inner} ${styles.faqLayout}`}>
          <article className={styles.requirements}>
            <span>Your admission checklist</span>
            <h2>Documents usually required</h2>
            <p>Keep these documents ready so the admission team can verify details and guide your family without delays.</p>
            <ul>
              {requirements.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <a href="/contact" data-link>Ask the office</a>
          </article>
          <div className={styles.faqContent}>
            <div className={styles.faqHead}>
              <span>Your Questions, Answered</span>
              <h2>Frequently Asked Questions</h2>
              <p>Quick answers for parents before visiting Nexus or starting the admission form.</p>
            </div>
            <div className={styles.faqList}>
              {faqs.map((faq) => (
                <details key={faq.question}>
                  <summary>{faq.question}</summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
