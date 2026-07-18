import { Bed, Bath, Ruler, Tag } from "lucide-react";

export default function PropertyCard({ property, lng }) {
  const { id, title, type, status, badge, price, beds, baths, size, furnishing, image } = property;

  return (
    <div className="flex flex-col h-full rounded-xl border border-border bg-surface overflow-hidden shadow-md hover:shadow-lg hover:border-accent/30 transition-all duration-300">
      {/* Property Thumbnail (Placeholder) */}
      <div className="relative h-48 bg-muted flex items-center justify-center border-b border-border overflow-hidden">
        {/* Decorative Grid Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-accent/15 flex flex-col justify-center items-center p-4">
          <span className="text-xs font-bold text-accent tracking-widest uppercase mb-1">
            {lng === "zh" ? "房产项目图片" : "Property Photo"}
          </span>
          <span className="text-[10px] text-mutedText text-center max-w-[180px]">
            {title[lng]}
          </span>
        </div>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          <span className="rounded bg-accent px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            {status[lng]}
          </span>
          {badge && (
            <span className="rounded bg-gold px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              {badge[lng]}
            </span>
          )}
        </div>

        {/* ID tag */}
        <span className="absolute bottom-3 right-3 text-[10px] font-mono font-semibold text-mutedText bg-surface px-2 py-0.5 rounded border border-border shadow-sm">
          REF: {id}
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-col flex-1 p-5 text-left">
        {/* Type & Title */}
        <div className="mb-3">
          <span className="text-[10px] uppercase font-bold text-accent tracking-wider">
            {type[lng]}
          </span>
          <h3 className="text-base font-bold text-mainText mt-0.5 line-clamp-1">
            {title[lng]}
          </h3>
        </div>

        {/* Price */}
        <div className="text-lg font-extrabold text-accent mb-4">
          {price}
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-3 border-t border-border pt-4 text-xs text-secondaryText mb-4">
          <div className="flex items-center gap-1.5">
            <Bed className="h-4 w-4 text-mutedText" />
            <span>{beds}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Bath className="h-4 w-4 text-mutedText" />
            <span>{baths}</span>
          </div>
          <div className="flex items-center gap-1.5 col-span-2">
            <Ruler className="h-4 w-4 text-mutedText" />
            <span>{size} ({furnishing[lng]})</span>
          </div>
        </div>

        {/* Link / CTA */}
        <a
          href="https://gydenproperty.com"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto block w-full text-center rounded-lg border border-border bg-muted py-2 text-xs font-semibold text-secondaryText hover:bg-accent/10 hover:text-accent hover:border-accent/20 transition-all"
        >
          {lng === "zh" ? "前往 Gyden Property 查看详情" : "View Listing on Gyden Property"}
        </a>
      </div>
    </div>
  );
}
