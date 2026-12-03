import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CodeBlock, CopyButton } from "@/components/code";
import { Playground, ExampleDemo } from "@/components/playground";
import { Pager } from "@/components/pager";
import { Toc, type TocItem } from "@/components/toc";
import { ALL_DOCS, getDoc, INSTALL } from "@/lib/registry";

export function generateStaticParams() {
  return ALL_DOCS.map((doc) => ({ slug: doc.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = getDoc(slug);
  if (!doc) return { title: "Not found" };
  return { title: doc.name, description: doc.description };
}

const h2 = "mt-11 mb-3.5 flex scroll-mt-20 items-center gap-2 text-xl font-medium tracking-[-0.02em]";
const h3 = "mt-7 mb-2.5 scroll-mt-20 text-[15.5px] font-semibold tracking-[-0.01em]";
const p = "my-3 text-[14.5px] leading-[1.7] text-pretty text-foreground/78";

export default async function ComponentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = getDoc(slug);
  if (!doc) notFound();

  const toc: TocItem[] = [
    { id: "installation", label: "Installation" },
    { id: "usage", label: "Usage" },
    ...(doc.examples?.length ? [{ id: "examples", label: "Examples" }] : []),
    { id: "props", label: "Props" },
  ];

  return (
    <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-12 px-5 pt-6 pb-24 xl:grid-cols-[minmax(0,1fr)_220px] xl:px-10 xl:pt-8">
      <article className="min-w-0 max-w-[780px]">
        <div className="flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
          <Link href="/docs" className="hover:text-foreground">
            Docs
          </Link>
          <svg viewBox="0 0 12 12" fill="none" aria-hidden="true" className="size-3 opacity-50">
            <path d="M4.5 2.5 8 6l-3.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <span>Text</span>
          <svg viewBox="0 0 12 12" fill="none" aria-hidden="true" className="size-3 opacity-50">
            <path d="M4.5 2.5 8 6l-3.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <span className="text-foreground">{doc.name}</span>
        </div>

        <div className="mt-4.5 flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <h1 className="text-[clamp(1.9rem,1.4rem+1.4vw,2.4rem)] leading-[1.1] font-medium tracking-[-0.035em]">
              {doc.name}
            </h1>
            {doc.isNew ? (
              <span className="rounded-md bg-brand/10 px-1.5 py-px text-[10.5px] font-medium text-brand">New</span>
            ) : null}
          </div>
          <CopyButton value={doc.usage} label="Copy page" variant="page" />
        </div>

        <p className="mt-3 text-[15.5px] leading-relaxed text-pretty text-muted-foreground">{doc.description}</p>

        <Playground doc={doc} />

        <h2 className={h2} id="installation">
          Installation
        </h2>
        <div className="flex items-center gap-2.5 overflow-x-auto rounded-[10px] bg-foreground/3 px-3 py-2.5 font-mono text-[12.5px] shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_7%,transparent)]">
          <span className="select-none text-muted-foreground">$</span>
          <code className="flex-1 whitespace-nowrap">{INSTALL(doc.slug)}</code>
          <CopyButton value={INSTALL(doc.slug)} label="Copy" />
        </div>

        <h2 className={h2} id="usage">
          Usage
        </h2>
        <div className="overflow-hidden rounded-[14px] bg-background shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_8%,transparent),var(--shadow-soft)]">
          <div className="flex items-center justify-between gap-2 border-b border-foreground/7 p-2">
            <span className="px-1.5 text-xs text-muted-foreground">{doc.slug}.tsx</span>
            <CopyButton value={doc.usage} label="Copy" />
          </div>
          <div className="overflow-auto bg-foreground/[0.025] px-4.5 py-4 font-mono text-[12.5px] leading-7 text-foreground/80">
            <CodeBlock code={doc.usage} />
          </div>
        </div>

        {doc.paragraphs.map((paragraph, i) => (
          <p key={i} className={p}>
            {paragraph}
          </p>
        ))}

        {doc.examples?.length ? (
          <>
            <h2 className={h2} id="examples">
              Examples
            </h2>
            {doc.examples.map((example) => (
              <section key={example.title}>
                <h3 className={h3}>{example.title}</h3>
                {example.body ? <p className={p}>{example.body}</p> : null}
                <ExampleDemo demo={example.demo} slug={doc.slug} />
              </section>
            ))}
          </>
        ) : null}

        <h2 className={h2} id="props">
          Props
        </h2>
        <table className="mt-3 w-full border-collapse text-[13px]">
          <thead>
            <tr>
              {["Prop", "Type", "Default", "Description"].map((heading) => (
                <th
                  key={heading}
                  className="border-b border-border px-2.5 py-2 text-left text-[11.5px] font-medium tracking-[0.04em] uppercase text-muted-foreground"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {doc.props.map((prop) => (
              <tr key={prop.name}>
                <td className="border-b border-foreground/6 px-2.5 py-2.5 align-top font-mono text-xs whitespace-nowrap text-foreground">
                  {prop.name}
                </td>
                <td className="border-b border-foreground/6 px-2.5 py-2.5 align-top font-mono text-[11.5px] text-muted-foreground">
                  {prop.type}
                </td>
                <td className="border-b border-foreground/6 px-2.5 py-2.5 align-top font-mono text-[11.5px] whitespace-nowrap text-muted-foreground">
                  {prop.def}
                </td>
                <td className="border-b border-foreground/6 px-2.5 py-2.5 align-top leading-[1.55] text-foreground/78">
                  {prop.desc}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <Pager href={`/docs/components/${doc.slug}`} />
      </article>

      <Toc items={toc} />
    </div>
  );
}
