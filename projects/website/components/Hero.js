import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function Hero({ lng }) {
  const content = {
    en: {
      headline: "Pioneering the Future of Property Ecosystems",
      subheadline: "Gyden Real Estate Group delivers technology-driven, transparent, and premium property solutions across Malaysia and Singapore, setting new benchmarks in asset management.",
      cta: "Discover Our Services",
      secondaryCta: "Meet the Team"
    },
    zh: {
      headline: "开拓房地产行业未来的全新生态",
      subheadline: "Gyden 房地产集团在马来西亚和新加坡提供技术驱动、透明且高端的物业解决方案，树立资产管理的全新行业基准。",
      cta: "探索我们的服务",
      secondaryCta: "了解我们的团队"
    }
  };

  const c = content[lng] || content.en;

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-white via-[#f4f7fa] to-white py-20 md:py-32 border-b border-border">
      {/* Background Graphic Accents */}
      <div className="absolute top-0 right-0 -z-10 h-72 w-72 rounded-full bg-accent/5 blur-3xl" />
      <div className="absolute bottom-0 left-0 -z-10 h-96 w-96 rounded-full bg-gold/5 blur-3xl" />

      <div className="mx-auto max-w-[1400px] px-6 text-center">
        {/* Headline */}
        <h1 className="mx-auto max-w-4xl text-3xl font-bold tracking-tight text-mainText md:text-5xl desktop:text-6xl leading-[1.1] animate-fade-in animate-fade-in-delay-1">
          {c.headline}
        </h1>

        {/* Subheadline */}
        <p className="mx-auto mt-6 max-w-2xl text-base text-secondaryText leading-relaxed md:text-lg animate-fade-in animate-fade-in-delay-2">
          {c.subheadline}
        </p>

        {/* CTAs */}
        <div className="mt-10 flex flex-wrap justify-center gap-4 animate-fade-in animate-fade-in-delay-3">
          <Link
            href={`/${lng}/services`}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-accent-dark hover:shadow-lg transition-all"
          >
            {c.cta}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href={`/${lng}/team`}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-6 py-3.5 text-sm font-semibold text-secondaryText hover:bg-muted transition-all"
          >
            {c.secondaryCta}
          </Link>
        </div>
      </div>
    </section>
  );
}
