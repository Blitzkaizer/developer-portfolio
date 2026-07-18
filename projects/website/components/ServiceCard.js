import Link from "next/link";
import * as Icons from "lucide-react";

export default function ServiceCard({ service, lng }) {
  const { id, title, shortDesc, icon } = service;

  // Dynamically resolve icon component
  const IconComponent = Icons[icon] || Icons.HelpCircle;

  return (
    <div className="flex flex-col h-full rounded-xl border border-border bg-surface p-6 shadow-md hover:shadow-lg hover:border-accent/30 transition-all duration-300">
      {/* Icon Wrapper */}
      <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-accent/5 text-accent mb-5">
        <IconComponent className="h-6 w-6" />
      </div>

      {/* Heading */}
      <h3 className="text-lg font-bold text-mainText mb-2 text-left">{title[lng]}</h3>

      {/* Description */}
      <p className="text-sm text-secondaryText leading-relaxed flex-1 mb-6 text-left">
        {shortDesc[lng]}
      </p>

      {/* Link */}
      <Link
        href={`/${lng}/services#${id}`}
        className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:text-accent-dark transition-all text-left"
      >
        {lng === "zh" ? "了解更多" : "Read More"}
        <span className="text-xs">&rarr;</span>
      </Link>
    </div>
  );
}
