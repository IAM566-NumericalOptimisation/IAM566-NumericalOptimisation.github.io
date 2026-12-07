import Link from "next/link";
import { HomeLoop } from "@/components/HomeLoop";
import { getNotes } from "@/lib/notes";
import { site } from "@/lib/site";
import styles from "./page.module.css";

export default function HomePage() {
  const notes = getNotes();

  return (
    <main id="content" className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.intro}>
          <p className={styles.chip}>IAM 566 · Fall 2026</p>
          <h1 className={styles.title}>Numerical Optimization</h1>
          <p className={styles.lede}>
            Lecture notes written from the <a href={site.notes}>course notes of Ali Ulvi Nohutçu</a>.
          </p>
        </div>

        <figure className={styles.band}>
          <HomeLoop />
          <figcaption>
            <span className={styles.key}>
              <span className={styles.swatchNewton} aria-hidden="true" /> Newton&apos;s method
            </span>
            <span className={styles.key}>
              <span className={styles.swatchSteep} aria-hidden="true" /> steepest descent
            </span>
            <span className={styles.note}>Rosenbrock&apos;s function from (−1.2, 1), one Armijo line search, two directions.</span>
          </figcaption>
        </figure>
      </section>

      <h2 id="chapters" className={styles.head}>
        Chapters
      </h2>
      <ol className={styles.list} style={{ ["--rows" as string]: Math.ceil(notes.length / 2) }}>
        {notes.map((note) =>
          note.status === "published" ? (
            <li key={note.slug}>
              <Link className={`${styles.row} ${styles.live}`} href={`/notes/${note.slug}/`}>
                <span className={styles.code}>{note.code}</span>
                <span className={styles.name}>{note.title}</span>
              </Link>
            </li>
          ) : (
            <li key={note.slug}>
              <span className={styles.row} aria-disabled="true">
                <span className={styles.code}>{note.code}</span>
                <span className={styles.name}>{note.title}</span>
                <span className={styles.soon}>in preparation</span>
              </span>
            </li>
          ),
        )}
      </ol>
    </main>
  );
}
