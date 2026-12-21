import styles from './InfoPage.module.css';

export function AboutPage() {
  return (
    <section className={styles.card}>
      <h1>About the author</h1>
      <p className={styles.text}>
        Hi! I’m Mirlan, a Full-stack developer in training based in Bishkek, Kyrgyzstan. I’m
        currently studying React at RS School. I’m especially interested in building clean,
        accessible interfaces and in using AI tools to learn faster and work more effectively. This
        Character Catalog is a learning project built with React, TypeScript and React Router. It
        uses the public Rick and Morty API.
      </p>
      <div className={styles.links}>
        <a
          className={styles.button}
          href="https://github.com/mirlanbeck"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub Page
        </a>
        <a
          className={styles.button}
          href="https://rs.school/courses/reactjs"
          target="_blank"
          rel="noopener noreferrer"
        >
          RS School Course
        </a>
      </div>
    </section>
  );
}
