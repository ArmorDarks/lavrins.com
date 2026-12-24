import { CONTACTS } from '../../../data/site'
import { Email } from '../Email/Email'
import { Section } from '../../../components/Section/Section'
import { SocialUrls } from '../SocialUrls/SocialUrls'

export const Footer = () => (
  <Section as="footer" minHeight="100vh" className="Footer">
    <p>
      <Email {...CONTACTS.email} isLarge />
    </p>
    <SocialUrls />
  </Section>
)
