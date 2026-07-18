import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function SectionCTA({ lng }) {
  const content = {
    en: {
      title: "Ready to Discuss Your Next Venture?",
      subtitle: "Get in touch with our operations team and property specialists for professional consulting, staycation management, and mortgage advisory.",
      btn: "Contact Our Specialists"
    },
    zh: {
      title: "准备好开启您的下一个项目了吗？",
      subtitle: "联系我们的运营团队和物业专家，获取专业的咨询、民宿托管和房贷咨询服务。",
      btn: "联系我们的专家团队"
    }
  };

  const c = content[lng] || content.en;

  return (
    <section className="bg-gradient-to-r from-accent-dark to-accent py-16 md:py-20 text-white relative overflow-hidden">
      {/* Visual Circle Accent */}
      <div className="absolute top-0 right-0 h-64 w-64 rounded-full bg-white/5 blur-2xl -mr-16 -mt-16" />
      <div className="absolute bottom-0 left-0 h-64 w-64 rounded-full bg-white/5 blur-2xl -ml-16 -mb-16" />

      <div className="mx-auto max-w-[1400px] px-6 text-center relative z-10 space-y-6">
        <h2 className="text-2xl font-bold tracking-tight md:text-4xl">
          {c.title}
        </h2>
        <p className="mx-auto max-w-2xl text-sm text-white/80 leading-relaxed md:text-base">
          {c.subtitle}
        </p>
        <div className="pt-4">
          <Link
            href={`/${lng}/contact`}
            className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-accent shadow-md hover:bg-muted hover:shadow-lg transition-all"
          >
            {c.btn}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
