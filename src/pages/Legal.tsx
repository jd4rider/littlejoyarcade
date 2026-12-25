import { Link } from 'react-router-dom'
import CONTENT from '../data/site-info.json'

type Kind = 'privacy' | 'terms' | 'support'

export default function Legal({ kind }: { kind: Kind }) {
  const content = CONTENT[kind]
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-cream sm:text-4xl">{content.title}</h1>
      <p className="mt-2 text-white/60">{content.intro}</p>
      <div className="mt-8 space-y-6">
        {content.sections.map((section) => (
          <section key={section.heading} className="card p-5">
            <h2 className="text-lg font-bold text-cream">{section.heading}</h2>
            {section.body.map((paragraph) => (
              <p key={paragraph} className="mt-2 text-sm leading-relaxed text-white/60">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
      {kind === 'privacy' ? (
        <p className="mt-6 text-sm text-white/65">
          <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noreferrer" className="underline">How Google uses data from partner sites</a>
          {' · '}
          <a href="https://myadcenter.google.com/" target="_blank" rel="noreferrer" className="underline">Google advertising choices</a>
        </p>
      ) : null}
      {kind === 'support' ? (
        <section
          aria-labelledby="tip-heading"
          className="card mt-6 flex flex-col gap-5 p-5 sm:flex-row sm:items-center"
        >
          <img
            src="./support-qr.png"
            alt="QR code for the Little Joy Arcade Buy Me a Coffee page"
            width={700}
            height={700}
            loading="lazy"
            decoding="async"
            className="h-40 w-40 shrink-0 self-center rounded-2xl bg-white p-2 sm:self-start"
          />
          <div className="min-w-0">
            <h2 id="tip-heading" className="text-lg font-bold text-cream">
              Buy me a coffee
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/60">
              Every game here is free, has no ads inside gameplay, and asks nothing of your streak. If you would
              like to chip in for the hosting and the next game, scan the code on your phone or open the link.
            </p>
            <a
              href="https://www.buymeacoffee.com/jd4rider"
              target="_blank"
              rel="noreferrer"
              className="btn btn-ghost mt-3 text-sm"
            >
              buymeacoffee.com/jd4rider ↗
            </a>
          </div>
        </section>
      ) : null}
      {kind === 'support' ? (
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href="https://github.com/jd4rider/littlejoyarcade/issues"
            target="_blank"
            rel="noreferrer"
            className="btn btn-primary"
          >
            Open an issue ↗
          </a>
          <a href="https://github.com/jd4rider" target="_blank" rel="noreferrer" className="btn btn-ghost">
            Contact the owner ↗
          </a>
        </div>
      ) : null}
      <p className="mt-8 text-xs text-white/35">
        Last updated 24 December 2026 · <Link to="/" className="underline">Back to the arcade</Link>
      </p>
    </div>
  )
}
