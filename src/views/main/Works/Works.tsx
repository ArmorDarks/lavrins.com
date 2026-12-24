import { SOCIAL } from '../../../data/site'
import { WORKS } from './Works.data'
import { Button } from '../../../components/Button/Button'
import { Icon } from '../../../components/Icon/Icon'
import { Section } from '../../../components/Section/Section'
import { WorkCard } from '../WorkCard/WorkCard'

export const Works = () => (
  <Section
    minHeight="100vh"
    className="h-padding-bottom+"
    contentClassName="h-1/1"
  >
    <div className="h-childs-space-top">
      {WORKS.map(({ title, image }) => (
        <WorkCard key={image} title={title} image={image} />
      ))}
    </div>

    <p className="h-align--center h-margin-top++">
      <Button
        className="h-text--em+--- h-h2@tablet h-font-weight--lighter"
        href={SOCIAL.github.url}
        target="_blank"
        rel="noopener"
      >
        <Icon name="github" className="Icon--left" /> Open Source activity
      </Button>
    </p>
  </Section>
)
