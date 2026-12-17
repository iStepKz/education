import { getCatalogLabels } from "@/lib/catalog";
import { getLocale } from "@/lib/i18n/get-locale";
import { CourseGrid } from "../courses/CourseGrid";
import { Container } from "./ui/Container";
import styles from "./Catalog.module.css";

export async function Catalog() {
  const locale = await getLocale();
  const labels = getCatalogLabels(locale);

  return (
    <section id="courses" aria-labelledby="courses-title" className={styles.catalog}>
      <Container>
        <header className={styles.heading}>
          <h2 id="courses-title">{labels.title}</h2>
          <p>{labels.subtitle}</p>
        </header>
        <CourseGrid key={locale} locale={locale} />
        <p className={styles.note}>{labels.durationNote}</p>
        <p className={styles.note}>{labels.onRequest}</p>
      </Container>
    </section>
  );
}
