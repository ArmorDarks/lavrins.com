import { CONTACTS } from '../../../data/site'
import { Email } from '../Email/Email'
import { Section } from '../../../components/Section/Section'
import { SocialLinks } from '../SocialLinks/SocialLinks'
import styles from './Footer.module.scss'

export const Footer = () => (
  <Section as="footer" minHeight="100vh" className={styles.root}>
    <p>
      <Email {...CONTACTS.email} isLarge />
    </p>
    <SocialLinks />
  </Section>
)
