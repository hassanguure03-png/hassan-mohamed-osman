import { site } from "@/content/site";
import { emailUrl } from "@/lib/contact-links";

export function SocialLinks() {
  const links = [
    { label: "GitHub", href: site.social.github },
    { label: "LinkedIn", href: site.social.linkedin },
    { label: "Email", href: emailUrl },
  ];

  return (
    <ul>
      {links.map(({ label, href }) => {
        if (href) {
          const external = href.startsWith("http");
          return (
            <li key={label}>
              <a
                href={href}
                {...(external && { target: "_blank", rel: "noreferrer" })}
                className="inline-block py-1.5 text-white/75 hover:text-white"
              >
                {label}
                {external && <span className="sr-only"> (opens in a new tab)</span>}
              </a>
            </li>
          );
        }
        if (!site.showPlaceholders) return null;
        return (
          <li key={label} className="py-1.5 text-white/75">
            {label} (link to be added)
          </li>
        );
      })}
    </ul>
  );
}
