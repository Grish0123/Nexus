import { PageHero } from "../components/common/PageHero.jsx";
import { admissionFaqs, pageHero } from "../utils/content";
import { siteImages } from "../data/siteImages";
import styles from "./Pages.module.scss";

export function AdmissionsPage({ data }) {
  const hero = pageHero(data, "admissions", {
    copy: data.admission?.timeline?.description || "Enroll now and give your child a strong foundation for a brighter future.",
    eyebrow: "Admissions",
    image_url: siteImages.see,
    title: "Admissions"
  });
  const steps = data.admission?.process_steps?.length
    ? data.admission.process_steps
    : [
      { description: "Contact the school office and share the learner's grade and visit preference.", step_number: 1 },
      { description: "Meet the team, understand the learning environment, and ask about seats.", step_number: 2 },
      { description: "Submit the form with the documents requested by the office.", step_number: 3 },
      { description: "Complete final discussion, admission decision, and enrollment steps.", step_number: 4 }
    ];
  const requirements = data.admission?.requirements?.[0]?.requirement || ["Birth certificate", "Previous school report", "Transfer certificate if applicable", "Passport-size photographs"];
  const faqs = admissionFaqs(data);

  return (
    <>
      <PageHero {...hero} />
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
      <section className={styles.section}>
        <div className={styles.inner}>
          <div className={styles.sectionHead}>
            <span>Admission Process</span>
            <h2>A calm, clear start for families choosing Nexus.</h2>
          </div>
          <div className={styles.grid}>
            {steps.map((step) => (
              <article className={styles.card} key={step.step_number}>
                <div>
                  <span>Step {step.step_number}</span>
                  <h3>{step.title || "Admission Step"}</h3>
                  <p>{step.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className={styles.sectionMuted}>
        <div className={`${styles.inner} ${styles.twoColumn}`}>
          <article className={styles.requirements}>
            <h3>Documents usually required</h3>
            <ul>
              {requirements.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </article>
          <div>
            <div className={styles.sectionHead}>
              <span>Admission FAQs</span>
              <h2>Answers before you visit.</h2>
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
