import { Section } from '../../../components/Section/Section'
import styles from './Hero.module.scss'

export const Hero = () => (
  <Section
    as="header"
    minHeight="90vh"
    hasLargePaddingTop
    isContentStretched
    contentClassName={styles.content}
  >
    <h1 className={styles.title}>
      Sergii <span className={styles.accent}>Lavrin</span>
    </h1>
    <p className={styles.text} style={{ maxWidth: '25em' }}>
      As&nbsp;a&nbsp;Product Designer and Software Engineer, I&nbsp;solve
      complex problems, help reach business goals, improve user experience, and
      make our world a&nbsp;better place.
    </p>
  </Section>
)
