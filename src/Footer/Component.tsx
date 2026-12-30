import { getCachedGlobal } from '@/utilities/getGlobals'
import { AsciiReveal } from '@/components/AsciiReveal'
import { GridRule } from '@/components/Grid'
import { CMSLink } from '@/components/Link'
import RichText from '@/components/RichText'

export async function Footer() {
  const footerData = await getCachedGlobal('footer', 1)()

  const { email, note } = footerData || {}
  const heading = footerData?.heading || 'Get in touch'
  const owner = footerData?.owner || 'Nurullah'
  const navItems = footerData?.navItems || []
  const socials = footerData?.socials || []
  const content = footerData?.Content || []

  return (
    <footer className="mt-auto bg-brand-blue text-foreground">
      <AsciiReveal
        className="flex min-h-[min(100svh,52rem)] flex-col justify-between gap-16 py-16 md:py-24"
        id="contact"
      >
        <div className="container flex flex-col gap-6">
          <h2 className="text-[clamp(2.5rem,6vw,5rem)] font-bold leading-none tracking-[-0.03em]">
            {heading}
          </h2>
          {note && <p className="max-w-[34em] text-lg text-white/80">{note}</p>}
          {email && (
            <a
              className="mt-4 block text-[clamp(1.75rem,5.5vw,5rem)] font-bold leading-none tracking-[-0.03em] text-brand-lime decoration-[0.06em] underline-offset-[0.12em] [overflow-wrap:anywhere] hover:underline"
              href={`mailto:${email}`}
            >
              {email}
            </a>
          )}
          {content.map((block, index) => (
            <div className="flex max-w-[40rem] flex-col gap-4" key={index}>
              {(block.columns || []).map((col, i) =>
                col.richText ? <RichText data={col.richText} enableGutter={false} key={i} /> : null,
              )}
            </div>
          ))}
        </div>

        {/* The divider runs from rail to rail, with an x at each end */}
        <div className="relative pt-8">
          <GridRule />
          <div className="container grid gap-10 md:grid-cols-[minmax(0,1fr)_auto_auto] md:gap-16">
            <p className="text-sm text-white/75 md:self-end">
              © {new Date().getFullYear()} {owner}
            </p>
            {socials.length > 0 && (
              <nav aria-label="Elsewhere">
                <ul className="flex flex-col gap-2">
                  {socials.map(({ link }, i) => (
                    <li key={i}>
                      <CMSLink className="font-medium hover:text-brand-lime" {...link} />
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            {navItems.length > 0 && (
              <nav aria-label="Footer">
                <ul className="flex flex-col gap-2">
                  {navItems.map(({ link }, i) => (
                    <li key={i}>
                      <CMSLink className="font-medium hover:text-brand-lime" {...link} />
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>
        </div>
      </AsciiReveal>
    </footer>
  )
}
