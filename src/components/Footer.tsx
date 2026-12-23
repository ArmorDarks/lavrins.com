import { CONTACTS } from '../data/site'
import { Email } from './Email'
import { Section } from './Section'
import { SocialUrls } from './SocialUrls'

export const Footer = () => (
  <Section as="footer" minHeight="100vh" className="Footer">
    <p>
      <Email {...CONTACTS.email} isLarge />
    </p>
    <SocialUrls />
  </Section>
)
