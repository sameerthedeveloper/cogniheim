import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import PageShell from '../../components/PageShell';
import PageHero from '../../components/PageHero';
import { Button } from '../../components/ui/button';
import { StatusBadge } from '../../components/ui/status-badge';
import { StoreLinks } from '../../components/ui/store-links';
import {
  FOUNDER_NODE,
  LAST_UPDATED,
  ORGANIZATION_NODE,
  SITE_URL,
  STATUS_NOTE,
  WEBSITE_NODE,
  WORK,
  pageMetadata,
  projectFaqs,
  projectNode,
  projectPath,
} from '../../lib/site.js';

// One static, indexable page per project: its own title, answers and
// structured data, so searches and AI answers can cite the project directly.
export const dynamicParams = false;

export const generateStaticParams = () => WORK.map(({ slug }) => ({ slug }));

const find = (slug) => WORK.find((p) => p.slug === slug);

/** Meta descriptions are cut at about 160 characters; end on a whole word. */
const clip = (text, max = 158) => (text.length <= max ? text : `${text.slice(0, text.lastIndexOf(' ', max - 1))}…`);

export async function generateMetadata({ params }) {
  const project = find((await params).slug);
  if (!project) return {};
  const iosId = project.links?.find((l) => l.platform === 'ios')?.href.match(/id(\d+)/)?.[1];

  return {
    ...pageMetadata({
      title: project.seoTitle,
      description: clip(project.summary),
      path: projectPath(project),
      image: project.image ? { url: project.image, alt: `${project.name} screenshot` } : undefined,
    }),
    // Safari on iPhone offers the app itself from its page.
    ...(iosId ? { itunes: { appId: iosId } } : {}),
  };
}

export default async function ProjectPage({ params }) {
  const project = find((await params).slug);
  if (!project) notFound();

  const { name, slug, image, summary, description, status, category, stack, href, links, brand } = project;
  const url = `${SITE_URL}${projectPath(project)}`;
  const faqs = projectFaqs(project);
  const others = WORK.filter((p) => p.slug !== slug);

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      ORGANIZATION_NODE,
      FOUNDER_NODE,
      WEBSITE_NODE,
      {
        '@type': 'WebPage',
        '@id': `${url}#page`,
        url,
        name: project.seoTitle,
        description: summary,
        inLanguage: 'en-IN',
        dateModified: LAST_UPDATED,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        mainEntity: { '@id': `${SITE_URL}/products#${slug}` },
        breadcrumb: { '@id': `${url}#breadcrumb` },
        speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#top h1', '#answers'] },
      },
      projectNode(project),
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          ['Cogniheim', SITE_URL],
          ['Products & Projects', `${SITE_URL}/products`],
          [name, url],
        ].map(([n, item], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: faqs.map(({ question, answer }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      },
    ],
  };

  return (
    <PageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
      />

      <PageHero eyebrow={category} title={name}>
        <p>{summary}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <StatusBadge status={status} />
          {brand && <span className="text-sm text-faint">{brand}</span>}
        </div>
        <StoreLinks links={links} name={name} className="mt-6" />
        {href && (
          <Button as="a" href={href} target="_blank" rel="noopener" className="mt-6">
            Visit {href.replace('https://', '')}
            <ArrowUpRight className="size-4" aria-hidden="true" />
            <span className="sr-only"> (opens in a new tab)</span>
          </Button>
        )}
      </PageHero>

      <section aria-labelledby="about-project" className="bg-surface-2 px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-wide">
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <Link href="/products" className="underline decoration-accent/40 underline-offset-4 hover:decoration-accent">
              Products & Projects
            </Link>
            <span aria-hidden="true"> / </span>
            <span aria-current="page">{name}</span>
          </nav>

          {image && (
            <div className="relative mt-8 aspect-16/10 overflow-hidden rounded-3xl border border-line bg-noir">
              <Image src={image} alt={`${name} screenshot`} fill priority sizes="(min-width: 1200px) 1200px, 100vw" className="object-cover object-top" />
            </div>
          )}

          <div className="mt-14 grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
            <div>
              <h2 id="about-project" className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                About {name}
              </h2>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{description}</p>
            </div>
            <dl className="h-fit divide-y divide-line rounded-2xl border border-line bg-surface">
              {[
                ['Status', `${status}. ${STATUS_NOTE[status]}`],
                ['Category', category],
                ['Built with', stack?.length ? stack.join(', ') : 'Not yet listed'],
              ].map(([term, value]) => (
                <div key={term} className="grid gap-1 px-5 py-4 sm:grid-cols-[6rem_1fr] sm:gap-4">
                  <dt className="text-sm text-faint">{term}</dt>
                  <dd className="text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section id="answers" aria-labelledby="answers-heading" className="px-5 py-20 sm:px-8">
        <div className="mx-auto grid max-w-wide gap-10 lg:grid-cols-[0.75fr_1.5fr] lg:gap-20">
          <h2 id="answers-heading" className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Questions about {name}
          </h2>
          <dl className="max-w-2xl divide-y divide-line border-y border-line">
            {faqs.map(({ question, answer }) => (
              <div key={question} className="py-6">
                <dt>
                  <h3 className="text-xl font-semibold tracking-tight text-ink">{question}</h3>
                </dt>
                <dd className="mt-2 leading-relaxed text-muted">{answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="more-heading" className="bg-surface-2 px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-wide">
          <h2 id="more-heading" className="text-2xl font-semibold tracking-tight text-ink">
            More from Cogniheim
          </h2>
          <ul className="mt-6 flex flex-wrap gap-3">
            {others.map((p) => (
              <li key={p.slug}>
                <Link
                  href={projectPath(p)}
                  className="inline-flex h-11 items-center rounded-full border border-line bg-surface px-5 text-sm font-medium text-ink transition-colors hover:border-accent/60 hover:text-accent-hover"
                >
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </PageShell>
  );
}
