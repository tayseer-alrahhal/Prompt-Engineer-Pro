import type { Dictionary } from "@/lib/i18n";

interface HeroProps {
  dict: Dictionary;
}

/** Refined editorial masthead introducing the generator. */
export default function Hero({ dict }: HeroProps) {
  return (
    <section className="pb-2 pt-2 sm:pt-4">
      <p className="inline-flex max-w-full items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted rtl:tracking-normal sm:text-xs">
        <span
          className="h-px w-6 shrink-0 bg-[var(--wheat-300)]"
          aria-hidden="true"
        />
        <span>{dict.hero.badge}</span>
      </p>
      <h1 className="text-balance mt-5 max-w-4xl text-[32px] font-bold leading-[1.16] tracking-[-0.03em] text-ink rtl:leading-[1.45] rtl:tracking-normal sm:text-[44px] sm:leading-[1.12] lg:text-[56px]">
        {dict.hero.titleLead}{" "}
        <span className="text-[var(--hero-accent-fg)]">
          {dict.hero.titleAccent}
        </span>
      </h1>
      <p className="mt-5 max-w-2xl text-[15px] font-normal leading-[1.85] text-ink-soft sm:mt-6 sm:text-[17px]">
        {dict.hero.subtitle}
      </p>
    </section>
  );
}
