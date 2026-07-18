export default function AboutPage({ params: { lng } }) {
  const t = {
    en: {
      title: "About Gyden Group",
      subtitle: "Discover our story, mission, and the core values that guide our property ecosystem operations.",
      cultureTitle: "Our Company Culture",
      cultureDesc: "At Gyden Group, we foster a culture of professional excellence, collaboration, and continuous innovation. We believe in empowering our teams (from operations to guest relations) to deliver their best, ensuring high-quality property care and absolute transparency for our clients.",
      visionTitle: "Our Vision",
      visionDesc: "To be the globally recognized benchmark for premium, technology-driven real estate solutions.",
      missionTitle: "Our Mission",
      missionDesc: "Empowering clients through innovative property solutions, transparent consulting, and unparalleled market expertise.",
      valuesTitle: "Core Values",
      v1: "Trust",
      v1d: "We build long-term relationships through transparent transactions and high-integrity consulting.",
      v2: "Innovation",
      v2d: "We leverage modern technology, Short-Term rental systems, and advanced workflows to optimize asset performance.",
      v3: "Excellence",
      v3d: "We settle for nothing less than premium-standard results across all our operations and hospitality projects.",
      v4: "Integrity",
      v4d: "We operate with strict ethical codes, ensuring client interests and compliance are prioritized."
    },
    zh: {
      title: "关于 Gyden 集团",
      subtitle: "了解我们的发展历程、使命以及指引我们房地产生态运营的核心价值观。",
      cultureTitle: "我们的公司文化",
      cultureDesc: "在 Gyden 集团，我们培育专业卓越、通力合作与持续创新的企业文化。我们坚信赋能团队（从系统运营到民宿接待人员）能激发最佳表现，从而为客户确保高品质的物业托管和绝对透明的交易流程。",
      visionTitle: "我们的愿景",
      visionDesc: "成为全球公认的高端、技术驱动型房地产解决方案的行业标杆。",
      missionTitle: "我们的使命",
      missionDesc: "通过创新的房产解决方案、透明的咨询服务和无与伦比的市场专长，赋能我们的客户。",
      valuesTitle: "核心价值观",
      v1: "信赖",
      v1d: "我们通过透明的交易和高度诚信的咨询服务建立长期的合作关系。",
      v2: "创新",
      v2d: "我们利用现代科技、短租托管系统和先进的工作流来优化资产表现。",
      v3: "卓越",
      v3d: "我们在所有运营和酒店式民宿项目中，只追求高端标准的业务结果。",
      v4: "诚信",
      v4d: "我们以严格的道德准则运营，确保将客户利益和行业合规放在首位。"
    }
  }[lng] || {
    title: "About Gyden Group",
    subtitle: "Discover our story, mission, and the core values that guide our property ecosystem operations.",
    cultureTitle: "Our Company Culture",
    cultureDesc: "At Gyden Group, we foster a culture of professional excellence, collaboration, and continuous innovation. We believe in empowering our teams (from operations to guest relations) to deliver their best, ensuring high-quality property care and absolute transparency for our clients.",
    visionTitle: "Our Vision",
    visionDesc: "To be the globally recognized benchmark for premium, technology-driven real estate solutions.",
    missionTitle: "Our Mission",
    missionDesc: "Empowering clients through innovative property solutions, transparent consulting, and unparalleled market expertise.",
    valuesTitle: "Core Values",
    v1: "Trust",
    v1d: "We build long-term relationships through transparent transactions and high-integrity consulting.",
    v2: "Innovation",
    v2d: "We leverage modern technology, Short-Term rental systems, and advanced workflows to optimize asset performance.",
    v3: "Excellence",
    v3d: "We settle for nothing less than premium-standard results across all our operations and hospitality projects.",
    v4: "Integrity",
    v4d: "We operate with strict ethical codes, ensuring client interests and compliance are prioritized."
  };

  const valuesList = [
    { title: t.v1, desc: t.v1d },
    { title: t.v2, desc: t.v2d },
    { title: t.v3, desc: t.v3d },
    { title: t.v4, desc: t.v4d }
  ];

  return (
    <div className="bg-surface py-12 md:py-20 space-y-20">
      <div className="mx-auto max-w-[1400px] px-6 text-left">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-block text-xs uppercase tracking-widest text-accent font-bold bg-accent/5 px-4 py-1.5 rounded-full">
            {lng === "zh" ? "关于我们" : "About Us"}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-mainText md:text-4xl desktop:text-5xl">
            {t.title}
          </h1>
          <p className="text-sm text-secondaryText leading-relaxed md:text-base">
            {t.subtitle}
          </p>
        </div>

        {/* Culture Section */}
        <section id="culture" className="scroll-mt-24 max-w-4xl mx-auto border border-border p-8 md:p-12 rounded-2xl bg-muted/20">
          <h2 className="text-2xl font-bold text-mainText mb-6">{t.cultureTitle}</h2>
          <p className="text-sm text-secondaryText leading-relaxed md:text-base">
            {t.cultureDesc}
          </p>
        </section>

        {/* Vision & Mission Grid */}
        <section id="vision" className="scroll-mt-24 grid grid-cols-1 gap-8 md:grid-cols-2 max-w-4xl mx-auto pt-8">
          {/* Vision */}
          <div className="border border-border p-8 rounded-2xl bg-surface shadow-sm space-y-4">
            <h3 className="text-xl font-bold text-accent">{t.visionTitle}</h3>
            <p className="text-sm text-secondaryText leading-relaxed">
              "{t.visionDesc}"
            </p>
          </div>
          {/* Mission */}
          <div className="border border-border p-8 rounded-2xl bg-surface shadow-sm space-y-4">
            <h3 className="text-xl font-bold text-accent">{t.missionTitle}</h3>
            <p className="text-sm text-secondaryText leading-relaxed">
              {t.missionDesc}
            </p>
          </div>
        </section>

        {/* Core Values */}
        <section className="max-w-4xl mx-auto pt-8">
          <h2 className="text-2xl font-bold text-mainText mb-10 text-center">{t.valuesTitle}</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {valuesList.map((val, idx) => (
              <div key={idx} className="border border-border p-6 rounded-xl bg-surface space-y-2">
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent/10 text-accent font-bold text-xs">
                    0{idx + 1}
                  </span>
                  <h3 className="font-bold text-mainText">{val.title}</h3>
                </div>
                <p className="text-xs text-secondaryText leading-relaxed pl-10">
                  {val.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
}
