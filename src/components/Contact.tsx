import { contact, site } from "../content";

export function Contact() {
  return (
    <section className="contact" id="contacto">
      <span className="mono sec-label">(Contacto)</span>
      <h2 className="contact__lead gum">{contact.lead}</h2>
      <p className="contact__body">{contact.body}</p>
      <a className="contact__mail" href={`mailto:${site.email}`}>
        {site.email} <span aria-hidden="true">↗</span>
      </a>
      <ul className="contact__socials">
        {site.socials.map((social) => (
          <li key={social.label}>
            <a className="arrow-link" href={social.href} target="_blank" rel="noreferrer">
              {social.label} <span aria-hidden="true">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="footer mono">
      {/* <span className="footer__tagline">{site.tagline}</span> */}
      <span>{site.timeZone}</span>-
      <span>{site.coords}</span>-
      <span>©2026 {site.brand}</span>
    </footer>
  );
}
