import { Mail, Phone, Linkedin, BadgeCheck } from "lucide-react";

export default function TeamCard({ member, variant = "core", lng, onClick }) {
  const { name, position, bio, expertise, contact, image } = member;

  // Render Founder Variant (Full-width banner card)
  if (variant === "founder") {
    return (
      <div onClick={onClick} className="relative overflow-hidden rounded-2xl border border-gold/30 bg-surface p-6 shadow-xl hover:shadow-2xl hover:border-gold transition-all duration-300 desktop:p-10 cursor-pointer">
        {/* Decorative Gold Accent */}
        <div className="absolute top-0 right-0 h-2 w-full bg-gradient-to-r from-accent to-gold" />
        
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 items-center">
          {/* Avatar (Placeholder) */}
          <div className="md:col-span-1 flex justify-center">
            <div className="relative h-56 w-56 rounded-full border-4 border-gold/20 bg-muted flex items-center justify-center overflow-hidden shadow-md">
              {image ? (
                <img src={image} alt={name[lng]} className="h-full w-full object-cover" />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-b from-[#e8ecf1] to-[#cbd5e1] flex items-end justify-center">
                  <div className="h-44 w-32 rounded-t-full bg-slate-400 opacity-60" />
                  <div className="absolute top-12 h-16 w-16 rounded-full bg-slate-400 opacity-60" />
                </div>
              )}
              <div className="absolute bottom-4 bg-accent/90 text-white text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded-full border border-white/20">
                {lng === "zh" ? "创始人" : "Founder"}
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="md:col-span-2 space-y-4 text-left">
            <div>
              <div className="inline-block text-xs uppercase tracking-widest text-gold-dark font-semibold bg-gold/10 px-3 py-1 rounded-full mb-2">
                {lng === "zh" ? "集团执行中枢" : "GG HQ Executive"}
              </div>
              <h3 className="text-2xl font-bold text-mainText md:text-3xl flex items-center gap-1.5">
                {name[lng]}
                <BadgeCheck className="h-6 w-6 text-blue-500 fill-blue-500/10 flex-shrink-0" title={lng === "zh" ? "官方认证代表" : "Official Verified Representative"} />
              </h3>
              <p className="text-sm font-semibold text-accent mt-1">{position[lng]}</p>
            </div>
            
            <p className="text-sm text-secondaryText leading-relaxed">
              {bio[lng]}
            </p>

            {/* Expertise Tags */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-mutedText">
                {lng === "zh" ? "核心专业领域" : "Areas of Expertise"}
              </h4>
              <div className="flex flex-wrap gap-2">
                {expertise[lng].map((item, idx) => (
                  <span key={idx} className="rounded bg-muted px-2.5 py-1 text-xs font-medium text-secondaryText border border-border">
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Contact links */}
            <div className="flex items-center gap-3 pt-2">
              {contact.phone && (
                <a href={`tel:${contact.phone}`} onClick={(e) => e.stopPropagation()} className="rounded-full bg-muted p-2 text-secondaryText hover:bg-accent/10 hover:text-accent transition-colors" title={contact.phone}>
                  <Phone className="h-4 w-4" />
                </a>
              )}
              {contact.email && (
                <a href={`mailto:${contact.email}`} onClick={(e) => e.stopPropagation()} className="rounded-full bg-muted p-2 text-secondaryText hover:bg-accent/10 hover:text-accent transition-colors" title={contact.email}>
                  <Mail className="h-4 w-4" />
                </a>
              )}
              {contact.linkedin && (
                <a href={contact.linkedin} onClick={(e) => e.stopPropagation()} target="_blank" rel="noopener noreferrer" className="rounded-full bg-muted p-2 text-secondaryText hover:bg-accent/10 hover:text-accent transition-colors">
                  <Linkedin className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render Management Variant (Standard premium grid card)
  if (variant === "management") {
    return (
      <div onClick={onClick} className="flex flex-col h-full rounded-xl border border-border bg-surface shadow-md hover:shadow-lg hover:border-accent/30 transition-all duration-300 overflow-hidden cursor-pointer">
        <div className="relative h-48 bg-muted flex items-center justify-center overflow-hidden border-b border-border">
          {image ? (
            <img src={image} alt={name[lng]} className="h-full w-full object-cover" />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-b from-[#e8ecf1] to-[#cbd5e1] flex items-end justify-center w-full h-full">
              <div className="h-36 w-28 rounded-t-full bg-slate-400 opacity-60" />
              <div className="absolute top-10 h-14 w-14 rounded-full bg-slate-400 opacity-60" />
            </div>
          )}
          <div className="absolute top-3 right-3 bg-accent/10 text-accent text-[9px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full border border-accent/20">
            {lng === "zh" ? "管理层" : "Management"}
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-col flex-1 p-5 text-left">
          <div className="mb-3">
            <h3 className="text-lg font-bold text-mainText flex items-center gap-1.5">
              {name[lng]}
              <BadgeCheck className="h-5 w-5 text-blue-500 fill-blue-500/10 flex-shrink-0" title={lng === "zh" ? "官方认证代表" : "Official Verified Representative"} />
            </h3>
            <p className="text-xs font-semibold text-accent mt-0.5">{position[lng]}</p>
          </div>

          <p className="text-xs text-secondaryText leading-relaxed flex-1 mb-4">
            {bio[lng]}
          </p>

          {/* Expertise */}
          <div className="space-y-1.5 mb-4">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-mutedText">
              {lng === "zh" ? "专业领域" : "Expertise"}
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {expertise[lng].map((item, idx) => (
                <span key={idx} className="rounded bg-muted px-2 py-0.5 text-[10px] font-medium text-secondaryText border border-border">
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div className="flex items-center gap-2 border-t border-border pt-3.5">
            {contact.phone && (
              <a href={`tel:${contact.phone}`} onClick={(e) => e.stopPropagation()} className="rounded-full bg-muted p-1.5 text-secondaryText hover:bg-accent/10 hover:text-accent transition-colors" title={contact.phone}>
                <Phone className="h-3.5 w-3.5" />
              </a>
            )}
            {contact.email && (
              <a href={`mailto:${contact.email}`} onClick={(e) => e.stopPropagation()} className="rounded-full bg-muted p-1.5 text-secondaryText hover:bg-accent/10 hover:text-accent transition-colors" title={contact.email}>
                <Mail className="h-3.5 w-3.5" />
              </a>
            )}
            {contact.linkedin && (
              <a href={contact.linkedin} onClick={(e) => e.stopPropagation()} target="_blank" rel="noopener noreferrer" className="rounded-full bg-muted p-1.5 text-secondaryText hover:bg-accent/10 hover:text-accent transition-colors">
                <Linkedin className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Render Core Variant (Compact card)
  return (
    <div onClick={onClick} className="flex items-center gap-4 rounded-xl border border-border bg-surface p-4 shadow-sm hover:shadow-md hover:border-accent/20 transition-all duration-300 cursor-pointer">
      <div className="relative h-16 w-16 flex-shrink-0 rounded-full bg-muted flex items-center justify-center overflow-hidden border border-border">
        {image ? (
          <img src={image} alt={name[lng]} className="h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-b from-[#e8ecf1] to-[#cbd5e1] flex items-end justify-center w-full h-full">
            <div className="h-12 w-10 rounded-t-full bg-slate-400 opacity-60" />
            <div className="absolute top-3 h-5 w-5 rounded-full bg-slate-400 opacity-60" />
          </div>
        )}
      </div>

      {/* Details */}
      <div className="flex-1 text-left min-w-0">
        <h3 className="text-sm font-bold text-mainText truncate flex items-center gap-1">
          {name[lng]}
          <BadgeCheck className="h-4 w-4 text-blue-500 fill-blue-500/10 flex-shrink-0" title={lng === "zh" ? "官方认证代表" : "Official Verified Representative"} />
        </h3>
        <p className="text-[11px] font-medium text-accent truncate">{position[lng]}</p>
        <p className="text-[11px] text-secondaryText leading-relaxed mt-1 line-clamp-2">
          {bio[lng]}
        </p>
      </div>

      {/* Contact button */}
      <div className="flex flex-col gap-1.5">
        {contact.linkedin && (
          <a href={contact.linkedin} onClick={(e) => e.stopPropagation()} target="_blank" rel="noopener noreferrer" className="rounded bg-muted p-1.5 text-secondaryText hover:bg-accent/10 hover:text-accent transition-colors">
            <Linkedin className="h-3 w-3" />
          </a>
        )}
        {contact.email && (
          <a href={`mailto:${contact.email}`} onClick={(e) => e.stopPropagation()} className="rounded bg-muted p-1.5 text-secondaryText hover:bg-accent/10 hover:text-accent transition-colors">
            <Mail className="h-3 w-3" />
          </a>
        )}
      </div>
    </div>
  );
}
