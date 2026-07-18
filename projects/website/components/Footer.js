import Link from "next/link";

export default function Footer({ lng }) {
  const content = {
    en: {
      tagline: "Building a technology-driven, premium real estate ecosystem for international standards.",
      companies: "Subsidiaries",
      quickLinks: "Quick Links",
      contact: "Contact Info",
      address: "Johor Bahru, Johor, Malaysia",
      rights: "© 2026 Gyden Real Estate Group. All rights reserved."
    },
    zh: {
      tagline: "构建技术驱动的高端房地产生态系统，接轨国际标准。",
      companies: "子公司业务",
      quickLinks: "快速链接",
      contact: "联系信息",
      address: "马来西亚 柔佛州 新山市",
      rights: "© 2026 Gyden 房地产集团。版权所有。"
    }
  };

  const c = content[lng] || content.en;

  const subsidiaries = [
    { name: "Gyden Group HQ", code: "GG" },
    { name: "Gyden Real Estate Consultancy", code: "GREC" },
    { name: "Gyden Staycation", code: "GS" },
    { name: "Gyden Property & Rental Care", code: "GPRC" },
    { name: "Gyden Heng Capital", code: "GHC" },
    { name: "Gyden Mortgage Consultancy", code: "GMC" }
  ];

  return (
    <footer className="border-t border-border bg-muted py-12 md:py-16">
      <div className="mx-auto max-w-[1400px] px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 desktop:grid-cols-4">
          {/* Col 1: About */}
          <div className="space-y-4">
            <Link href={`/${lng}`} className="flex items-center gap-2 text-lg font-bold tracking-tight text-mainText">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white font-bold text-xs">GP</span>
              <span>Gyden<span className="text-accent font-semibold">Group</span></span>
            </Link>
            <p className="text-sm text-secondaryText leading-relaxed max-w-[280px]">
              {c.tagline}
            </p>
          </div>

          {/* Col 2: Subsidiaries */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-mutedText">{c.companies}</h4>
            <ul className="space-y-2 text-sm">
              {subsidiaries.map((sub, idx) => (
                <li key={idx} className="text-secondaryText hover:text-accent transition-colors">
                  <span className="font-semibold text-accent/80 text-xs mr-1.5">[{sub.code}]</span>
                  {sub.name}
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Quick Links */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-mutedText">{c.quickLinks}</h4>
            <ul className="space-y-2 text-sm font-medium">
              <li>
                <Link href={`/${lng}`} className="text-secondaryText hover:text-accent transition-colors">
                  {lng === "zh" ? "首页" : "Home"}
                </Link>
              </li>
              <li>
                <Link href={`/${lng}/about`} className="text-secondaryText hover:text-accent transition-colors">
                  {lng === "zh" ? "关于我们" : "About Us"}
                </Link>
              </li>
              <li>
                <Link href={`/${lng}/team`} className="text-secondaryText hover:text-accent transition-colors">
                  {lng === "zh" ? "我们的团队" : "Our Team"}
                </Link>
              </li>
              <li>
                <Link href={`/${lng}/services`} className="text-secondaryText hover:text-accent transition-colors">
                  {lng === "zh" ? "核心服务" : "Services"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-mutedText">{c.contact}</h4>
            <p className="text-sm text-secondaryText leading-relaxed">
              {c.address}<br />
              Tel: +60 14-984 0409<br />
              Email: info@gydenproperty.com
            </p>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 border-t border-border pt-8 text-center text-xs text-mutedText">
          {c.rights}
        </div>
      </div>
    </footer>
  );
}
