import { Button } from '../../../components/Button/Button'
import { Section } from '../../../components/Section/Section'

export const NotFound = () => (
  <Section as="div" minHeight="100vh" contentClassName="h-align--center">
    <header className="h-extra-h++ h-text--tracked25 h-color--white">
      <h1 className="h-extra-h++ h-margin-bottom0">
        <span className="h-color--primary">4</span>0
        <span className="h-color--primary">4</span>
      </h1>
      <div>
        4<span className="h-color--primary">0</span>4
      </div>
      <div>
        <span className="h-color--primary">4</span>0
        <span className="h-color--primary">4</span>
      </div>
    </header>

    <p className="h-text+ h-margin-top+ h-font-weight--lighter">
      I tried hard, but did not find that page
    </p>
    <p className="h-margin-top+">
      <Button className="h-text--em+--" href="/">
        Maybe go to the main?
      </Button>
    </p>
  </Section>
)
