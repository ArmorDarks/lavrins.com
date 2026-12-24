import { Section } from '../../../components/Section/Section'

export const Hero = () => (
  <Section
    as="header"
    minHeight="90vh"
    className="h-flex h-flex-y--center h-padding-top+"
    contentClassName="h-padding-sides- h-padding-sides+@tablet h-margin-bottom h-1/1"
  >
    <h1 className="h-extra-h++ h-text--tracked07 h-font-weight--lighter">
      Sergii <span className="h-color--primary">Lavrin</span>
    </h1>
    <p
      className="h-text+ h-line-height--flexible h-font-weight--lighter h-margin-top+"
      style={{ maxWidth: '25em' }}
    >
      As&nbsp;a&nbsp;Product Designer and Software Engineer, I&nbsp;solve
      complex problems, help reach business goals, improve user experience, and
      make our world a&nbsp;better place.
    </p>
  </Section>
)
