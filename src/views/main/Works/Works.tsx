import { SOCIAL } from '../../../data/site'
import { WORKS } from './Works.data'
import { Button } from '../../../components/Button/Button'
import { Icon } from '../../../components/Icon/Icon'
import { Section } from '../../../components/Section/Section'
import { WorkCard } from '../WorkCard/WorkCard'
import styles from './Works.module.scss'

export const Works = () => (
  <Section
    aria-label="Works"
    minHeight="100vh"
    hasLargePaddingBottom
    isContentStretched
  >
    <div>
      {WORKS.map(({ title, image }) => (
        <WorkCard
          key={image}
          className={styles.card}
          title={title}
          image={image}
        />
      ))}
    </div>

    <p className={styles.action}>
      <Button
        variant="headline"
        href={SOCIAL.github.url}
        target="_blank"
        rel="noopener"
      >
        <Icon name="github" hasSpaceAfter /> Open Source activity
      </Button>
    </p>
  </Section>
)
