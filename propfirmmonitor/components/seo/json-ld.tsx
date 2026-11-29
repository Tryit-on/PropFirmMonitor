/** Renders schema.org objects as JSON-LD. `<` is escaped to prevent script-injection. */
export function JsonLd({ data }: { data: object | object[] }) {
  const items = Array.isArray(data) ? data : [data];
  return (
    <>
      {items.map((d, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, "\\u003c") }}
        />
      ))}
    </>
  );
}

/** Visible Q&A list. Must match the FAQPage JSON-LD on the same page. */
export function FaqSection({ title = "Frequently asked questions", faqs }: { title?: string; faqs: { q: string; a: string }[] }) {
  if (!faqs.length) return null;
  return (
    <section className="mt-10" aria-labelledby="faq-heading">
      <h2 id="faq-heading" className="text-xl font-semibold mb-4">{title}</h2>
      <dl className="space-y-4">
        {faqs.map((f) => (
          <div key={f.q}>
            <dt className="font-medium">{f.q}</dt>
            <dd className="text-sm text-muted-foreground mt-1">{f.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
