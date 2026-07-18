import SectionCTA from "@/components/SectionCTA";
import { services } from "@/data/services";
import * as Icons from "lucide-react";

export default function ServicesPage({ params: { lng } }) {
  const t = {
    en: {
      title: "Our Core Services",
      subtitle: "Discover how Gyden Real Estate Group connects technology and market expertise to deliver premium, reliable, and end-to-end property solutions."
    },
    zh: {
      title: "我们的核心服务",
      subtitle: "了解 Gyden 房地产集团如何结合科技与市场专业知识，提供高端、可靠且端到端的物业解决方案。"
    }
  }[lng] || {
    title: "Our Core Services",
    subtitle: "Discover how Gyden Real Estate Group connects technology and market expertise to deliver premium, reliable, and end-to-end property solutions."
  };

  return (
    <div className="bg-surface space-y-16">
      {/* Header */}
      <div className="mx-auto max-w-[1400px] px-6 pt-12 md:pt-20">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-block text-xs uppercase tracking-widest text-accent font-bold bg-accent/5 px-4 py-1.5 rounded-full">
            {lng === "zh" ? "核心业务" : "Services"}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-mainText md:text-4xl desktop:text-5xl">
            {t.title}
          </h1>
          <p className="text-sm text-secondaryText leading-relaxed md:text-base">
            {t.subtitle}
          </p>
        </div>
      </div>

      {/* Services List (Alternating Layout) */}
      <div className="mx-auto max-w-[1400px] px-6 space-y-16 py-8">
        {services.map((service, idx) => {
          const { id, title, longDesc, icon } = service;
          const IconComponent = Icons[icon] || Icons.HelpCircle;
          const isEven = idx % 2 === 0;

          return (
            <section
              key={id}
              id={id}
              className={`scroll-mt-24 grid grid-cols-1 gap-10 md:grid-cols-2 items-center border-b border-border pb-16 last:border-b-0 ${
                isEven ? "" : "md:flex-row-reverse"
              }`}
            >
              {/* Text Area */}
              <div className={`space-y-5 text-left ${isEven ? "md:order-1" : "md:order-2"}`}>
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-accent/5 text-accent">
                  <IconComponent className="h-6 w-6" />
                </div>
                <h2 className="text-2xl font-bold text-mainText">{title[lng]}</h2>
                <p className="text-sm text-secondaryText leading-relaxed md:text-base">
                  {longDesc[lng]}
                </p>
              </div>

              {/* Graphic Placeholder Area */}
              <div
                className={`h-64 rounded-2xl bg-gradient-to-br from-muted to-border flex flex-col justify-center items-center p-8 border border-border shadow-sm ${
                  isEven ? "md:order-2" : "md:order-1"
                }`}
              >
                <span className="text-sm font-bold text-accent tracking-widest uppercase mb-1">
                  {lng === "zh" ? "业务模块展示" : "Service Module"}
                </span>
                <span className="text-xs text-mutedText text-center max-w-[200px]">
                  {title[lng]}
                </span>
              </div>
            </section>
          );
        })}
      </div>

      {/* CTA */}
      <SectionCTA lng={lng} />
    </div>
  );
}
