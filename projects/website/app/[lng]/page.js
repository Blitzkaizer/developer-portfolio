import Link from "next/link";
import { ArrowRight, Cpu, Compass, Shield } from "lucide-react";
import Hero from "@/components/Hero";
import ServiceCard from "@/components/ServiceCard";
import PropertyCard from "@/components/PropertyCard";
import SectionCTA from "@/components/SectionCTA";
import { services } from "@/data/services";
import { properties } from "@/data/properties";

export default function HomePage({ params: { lng } }) {
  const t = {
    en: {
      aboutTitle: "About Gyden Group",
      aboutH2: "A Technology-Driven Real Estate Ecosystem",
      aboutP1: "Gyden Real Estate Group represents a modern transition into an international-standard property ecosystem. We integrate professional consultancy, reliable agency services, short-term rental staycations, and custom mortgage strategies under a unified framework.",
      aboutP2: "Our vision is to empower property owners, buyers, and tenants with transactional transparency and technology-driven operations. By leveraging digital platforms and streamlined management processes, we maximize asset efficiency and deliver premium property care.",
      servicesTitle: "Our Core Services",
      servicesSubtitle: "A modular, scalable range of property solutions built for growth.",
      propertiesTitle: "Featured Properties",
      propertiesSubtitle: "Handpicked real estate opportunities in Johor Bahru from Gyden Property.",
      whyTitle: "Why Choose Gyden",
      whySubtitle: "Our competitive advantages in the modern real estate marketplace.",
      why1Title: "Tech-Driven Approach",
      why1Desc: "Utilizing advanced database systems, short-term rental platforms, and custom digital management workflows.",
      why2Title: "International Standards",
      why2Desc: "Setting premium service benchmarks based on deep market expertise and strict professional compliance.",
      why3Title: "End-to-End Solutions",
      why3Desc: "From property acquisition and mortgage consultancy to renovation, rental care, and hospitality operations."
    },
    zh: {
      aboutTitle: "关于 Gyden 集团",
      aboutH2: "技术驱动的房地产生态系统",
      aboutP1: "Gyden 房地产集团代表着向国际标准房地产生态系统的现代化转型。我们在统一的架构下，集成了专业咨询、可靠的中介服务、短租民宿托管和定制的房贷策略。",
      aboutP2: "我们的愿景是通过技术驱动的运营和透明的交易流程，赋能业主、买家和租户。通过利用数字化平台和精简的管理流程，我们最大化资产效率并提供高品质的物业托管。",
      servicesTitle: "我们的核心服务",
      servicesSubtitle: "为业务增长而构建的模块化、可扩展的物业解决方案。",
      propertiesTitle: "精选房产项目",
      propertiesSubtitle: "来自 Gyden Property 的柔佛新山精选房产项目。",
      whyTitle: "为什么选择 Gyden",
      whySubtitle: "我们在现代房地产市场中的竞争优势。",
      why1Title: "技术驱动方法",
      why1Desc: "利用先进的数据系统、短期租赁管理平台和定制的数字化管理工作流。",
      why2Title: "国际化标准",
      why2Desc: "基于深厚的市场专长和严格的专业合规，树立高端的服务基准。",
      why3Title: "端到端解决方案",
      why3Desc: "从物业收购、房贷咨询，到装修设计、租赁托管和酒店式运营。"
    }
  }[lng] || {
    aboutTitle: "About Gyden Group",
    aboutH2: "A Technology-Driven Real Estate Ecosystem",
    aboutP1: "Gyden Real Estate Group represents a modern transition into an international-standard property ecosystem. We integrate professional consultancy, reliable agency services, short-term rental staycations, and custom mortgage strategies under a unified framework.",
    aboutP2: "Our vision is to empower property owners, buyers, and tenants with transactional transparency and technology-driven operations. By leveraging digital platforms and streamlined management processes, we maximize asset efficiency and deliver premium property care.",
    servicesTitle: "Our Core Services",
    servicesSubtitle: "A modular, scalable range of property solutions built for growth.",
    propertiesTitle: "Featured Properties",
    propertiesSubtitle: "Handpicked real estate opportunities in Johor Bahru from Gyden Property.",
    whyTitle: "Why Choose Gyden",
    whySubtitle: "Our competitive advantages in the modern real estate marketplace.",
    why1Title: "Tech-Driven Approach",
    why1Desc: "Utilizing advanced database systems, short-term rental platforms, and custom digital management workflows.",
    why2Title: "International Standards",
    why2Desc: "Setting premium service benchmarks based on deep market expertise and strict professional compliance.",
    why3Title: "End-to-End Solutions",
    why3Desc: "From property acquisition and mortgage consultancy to renovation, rental care, and hospitality operations."
  };

  return (
    <div className="space-y-20 pb-20">
      {/* Hero */}
      <Hero lng={lng} />

      {/* About Section Teaser */}
      <section id="about" className="mx-auto max-w-[1400px] px-6 py-8 scroll-mt-24">
        <div className="grid grid-cols-1 gap-12 desktop:grid-cols-2 items-center">
          <div className="space-y-6 text-left">
            <div className="text-xs font-bold uppercase tracking-wider text-accent">{t.aboutTitle}</div>
            <h2 className="text-2xl font-bold tracking-tight text-mainText md:text-4xl">
              {t.aboutH2}
            </h2>
            <p className="text-sm text-secondaryText leading-relaxed md:text-base">
              {t.aboutP1}
            </p>
            <p className="text-sm text-secondaryText leading-relaxed md:text-base">
              {t.aboutP2}
            </p>
            <div>
              <Link
                href={`/${lng}/about`}
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-white hover:bg-accent-dark transition-all"
              >
                {lng === "zh" ? "了解更多关于我们" : "Read Full About Us"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          {/* Card Mockup Showcase */}
          <div className="rounded-2xl bg-gradient-to-br from-accent/5 to-accent/20 p-8 border border-accent/10 flex flex-col justify-center items-center h-80">
            <span className="text-5xl font-bold text-accent mb-4">GP</span>
            <span className="text-xl font-bold text-mainText">GYDEN REAL ESTATE GROUP</span>
            <span className="text-xs text-mutedText tracking-widest uppercase mt-2">{lng === "zh" ? "马来西亚 · 新山" : "Johor Bahru · Malaysia"}</span>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="bg-muted py-16 md:py-24 border-y border-border">
        <div className="mx-auto max-w-[1400px] px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-mainText md:text-4xl">
              {t.servicesTitle}
            </h2>
            <p className="text-sm text-secondaryText leading-relaxed">
              {t.servicesSubtitle}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 desktop:grid-cols-3">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} lng={lng} />
            ))}
          </div>
        </div>
      </section>



      {/* Why Choose Us Strip */}
      <section className="mx-auto max-w-[1400px] px-6 py-8">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
          <h2 className="text-2xl font-bold tracking-tight text-mainText md:text-4xl">
            {t.whyTitle}
          </h2>
          <p className="text-sm text-secondaryText leading-relaxed">
            {t.whySubtitle}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 text-left">
          {/* Value 1 */}
          <div className="space-y-4 border border-border p-6 rounded-xl bg-surface shadow-sm">
            <div className="inline-flex p-3 rounded-lg bg-accent/5 text-accent">
              <Cpu className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-mainText">{t.why1Title}</h3>
            <p className="text-xs text-secondaryText leading-relaxed">{t.why1Desc}</p>
          </div>
          {/* Value 2 */}
          <div className="space-y-4 border border-border p-6 rounded-xl bg-surface shadow-sm">
            <div className="inline-flex p-3 rounded-lg bg-accent/5 text-accent">
              <Compass className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-mainText">{t.why2Title}</h3>
            <p className="text-xs text-secondaryText leading-relaxed">{t.why2Desc}</p>
          </div>
          {/* Value 3 */}
          <div className="space-y-4 border border-border p-6 rounded-xl bg-surface shadow-sm">
            <div className="inline-flex p-3 rounded-lg bg-accent/5 text-accent">
              <Shield className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-mainText">{t.why3Title}</h3>
            <p className="text-xs text-secondaryText leading-relaxed">{t.why3Desc}</p>
          </div>
        </div>
      </section>

      {/* Section CTA */}
      <SectionCTA lng={lng} />
    </div>
  );
}
