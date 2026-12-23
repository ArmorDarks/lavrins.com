import { SOCIAL } from '../data/site'
import { WORKS } from '../data/works'
import { Button } from './Button'
import { Icon } from './Icon'
import { Section } from './Section'
import { WorkCard } from './WorkCard'

export const Works = () => (
  <Section minHeight="100vh" className="h-padding-bottom+" contentClassName="h-1/1">
    <div className="h-childs-space-top">
      {WORKS.map(({ title, image }) => (
        <WorkCard key={image} title={title} image={image} />
      ))}
    </div>

    <p className="h-align--center h-margin-top++">
      <Button
        className="js-metrica-open-source h-text--em+--- h-h2@tablet h-font-weight--lighter"
        href={SOCIAL.github.url}
        target="_blank"
        rel="noopener"
      >
        <Icon name="github" className="Icon--left" /> Open Source activity
      </Button>
    </p>
  </Section>
)
