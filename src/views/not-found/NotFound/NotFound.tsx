import { Button } from '../../../components/Button/Button'
import { Section } from '../../../components/Section/Section'
import styles from './NotFound.module.scss'

export const NotFound = () => (
  <Section as="div" minHeight="100vh" contentClassName={styles.content}>
    <header className={styles.title}>
      <h1 className={styles.heading}>
        <span className={styles.accent}>4</span>0
        <span className={styles.accent}>4</span>
      </h1>
      {/* Decorative repetitions, which screen readers would announce again */}
      <div aria-hidden="true">
        4<span className={styles.accent}>0</span>4
      </div>
      <div aria-hidden="true">
        <span className={styles.accent}>4</span>0
        <span className={styles.accent}>4</span>
      </div>
    </header>

    <p className={styles.text}>I tried hard, but did not find that page</p>
    <p className={styles.action}>
      <Button variant="largeText" href="/">
        Maybe go to the main?
      </Button>
    </p>
  </Section>
)
