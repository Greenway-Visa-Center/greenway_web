import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/blog/post-card";
import { ConsultCta } from "@/components/blog/consult-cta";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { ArrowRightIcon, ClipboardCheckIcon, FacebookIcon, PhoneIcon, WhatsAppIcon } from "@/components/icons";
import { categoryLabel, formatDate, readMinutes } from "@/lib/blog-schema";
import { getPost, getPosts, getRelatedPosts } from "@/lib/blog-store";
import { headingId, type Block } from "@/lib/content";
import { SITE_URL } from "@/lib/site";
import { getContact } from "@/lib/settings";
import { BodyBlock } from "@/components/content/body-block";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/motion";
import { cn } from "@/lib/utils";


type Props = { params: Promise<{ slug: string }> };

// Articles published later (Admin → Blog) are built on their first visit, then cached like these
export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.date,
      images: [{ url: post.cover.src, width: post.cover.width, height: post.cover.height }],
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const contact = await getContact();
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const toc = post.body.filter((b): b is Extract<Block, { type: "h2" }> => b.type === "h2");
  const related = await getRelatedPosts(post);
  const url = `${SITE_URL}/blog/${post.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    image: `${SITE_URL}${post.cover.src}`,
    author: { "@type": "Organization", name: contact.name },
    publisher: { "@type": "Organization", name: contact.name },
    mainEntityOfPage: url,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <div className="container-page pt-6 pb-10 md:pb-14">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm">
          <ol className="flex flex-wrap gap-2 text-muted">
            <li><Link href="/">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href="/blog">Blog</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href={`/blog?category=${post.category}`}>{categoryLabel(post.category)}</Link></li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-14">
          <article className="min-w-0">
            <Reveal as="header" immediate delay={0.05} y={20} className="max-w-180">
              <div className="flex flex-wrap items-center gap-2.5 text-sm text-muted">
                <Badge variant="mint">{categoryLabel(post.category)}</Badge>
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                <span aria-hidden="true">·</span>
                <span>{readMinutes(post.body)} min read</span>
              </div>
              <h1 className="mt-4 font-display text-[clamp(32px,4vw,48px)] leading-[1.08] font-bold tracking-[-.015em] text-heading">{post.title}</h1>
              <p className="mt-4 text-lg leading-relaxed text-muted">{post.excerpt}</p>
              <p className="mt-5 flex items-center gap-3 text-sm">
                <span aria-hidden="true" className="inline-flex size-9 items-center justify-center rounded-full bg-deep font-display text-sm font-bold text-gold-light">G</span>
                <span>
                  <strong className="block text-heading">{post.author}</strong>
                  <span className="text-muted">Kurunegala</span>
                </span>
              </p>
            </Reveal>

            <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-3xl bg-deep">
              <Image
                src={post.cover.src}
                alt=""
                fill
                preload
                sizes="(min-width: 1280px) 860px, (min-width: 1024px) 66vw, 100vw"
                placeholder={post.cover.blurDataURL ? "blur" : "empty"}
                blurDataURL={post.cover.blurDataURL}
                className="object-cover"
                style={{ objectPosition: post.coverPosition }}
              />
            </div>

            <div className="mt-10 max-w-180">
              {post.body.map((block, i) => (
                <BodyBlock key={i} block={block} />
              ))}

              <p className="mt-10 rounded-lg border border-border bg-background-alt px-4 py-3 text-sm leading-relaxed text-muted">
                This article is general guidance, not legal or immigration advice. Requirements change and differ by country and course —
                please confirm the details for your situation with a consultant.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-border pt-6">
                <span className="text-sm font-semibold text-heading">Share this article</span>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${post.title} ${url}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-md border border-border-strong bg-surface px-3.5 text-sm font-semibold text-heading no-underline hover:border-primary hover:text-heading"
                >
                  <WhatsAppIcon size={18} />
                  WhatsApp
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-md border border-border-strong bg-surface px-3.5 text-sm font-semibold text-heading no-underline hover:border-primary hover:text-heading"
                >
                  <FacebookIcon size={18} />
                  Facebook
                </a>
              </div>
            </div>
          </article>

          <aside aria-label="Article tools" className="flex flex-col gap-5 lg:sticky lg:top-28 lg:self-start">
            {toc.length > 0 && (
              <nav aria-labelledby="toc-h" className="hidden rounded-xl border border-border bg-surface p-5 lg:block">
                <h2 id="toc-h" className="mb-3 text-xs font-semibold tracking-[.08em] text-muted uppercase">On this page</h2>
                <ol className="flex flex-col gap-1 border-l-2 border-border">
                  {toc.map((h) => (
                    <li key={h.text}>
                      <a href={`#${headingId(h.text)}`} className="-ml-0.5 block border-l-2 border-transparent py-1.5 pl-3.5 text-sm text-muted no-underline hover:border-primary hover:text-heading">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}

            <div className="flex flex-col gap-3 rounded-xl bg-deep p-6 text-white">
              <span className="inline-flex size-11 items-center justify-center rounded-md bg-gold-light/16 text-gold-light">
                <ClipboardCheckIcon size={22} />
              </span>
              <h2 className="font-display text-xl font-semibold">Free eligibility check</h2>
              <p className="text-sm text-on-deep-muted">A few quick questions. A consultant follows up with your options.</p>
              <Link href="/eligibility" className={cn(buttonVariants({ variant: "gold", size: "md", block: true }), "mt-1")}>
                Start free check <ArrowRightIcon size={18} />
              </Link>
            </div>

            <div className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-5">
              <h2 className="font-display text-lg font-semibold text-heading">Prefer to talk?</h2>
              <a href={contact.phoneHref} className="inline-flex min-h-11 items-center gap-2 font-semibold">
                <PhoneIcon size={18} />
                {contact.phoneDisplay}
              </a>
              <span className="text-[13px] text-muted">{contact.hours}</span>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section aria-labelledby="related-h" className="mt-16">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <h2 id="related-h" className="font-display text-[26px] font-bold text-heading md:text-[32px]">Related articles</h2>
              <Link href="/blog" className="inline-flex min-h-11 items-center font-semibold">All articles →</Link>
            </div>
            <Stagger className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {related.map((p) => (
                <StaggerItem key={p.slug}>
                  <PostCard post={p} />
                </StaggerItem>
              ))}
            </Stagger>
          </section>
        )}

        <div className="mt-16">
          <ConsultCta />
        </div>
      </div>
    </>
  );
}
