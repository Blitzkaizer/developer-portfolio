import { X, Mail, Phone, Linkedin, BadgeCheck, ExternalLink } from "lucide-react";

export default function TeamModal({ member, onClose, lng }) {
  const { name, position, bio, expertise, contact, image } = member;

  const t = {
    en: {
      close: "Close",
      verified: "Official Verified Representative",
      contactTitle: "Direct Contact Channels",
      expertiseTitle: "Areas of Expertise",
      phoneLabel: "Call Mobile",
      emailLabel: "Send Email",
      linkedinLabel: "View LinkedIn"
    },
    zh: {
      close: "关闭",
      verified: "官方认证代表",
      contactTitle: "直接联系方式",
      expertiseTitle: "核心专业领域",
      phoneLabel: "拨打电话",
      emailLabel: "发送邮件",
      linkedinLabel: "查看领英"
    }
  }[lng] || {
    close: "Close",
    verified: "Official Verified Representative",
    contactTitle: "Direct Contact Channels",
    expertiseTitle: "Areas of Expertise",
    phoneLabel: "Call Mobile",
    emailLabel: "Send Email",
    linkedinLabel: "View LinkedIn"
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      {/* Backdrop click closer */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Modal Container */}
      <div className="relative w-full max-w-2xl bg-surface rounded-2xl border border-border shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh] md:max-h-[85vh] animate-fade-in duration-200 z-10">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 rounded-full bg-surface/80 p-2 text-secondaryText border border-border hover:bg-muted transition-colors"
          aria-label={t.close}
        >
          <X className="h-5 w-5" />
        </button>

        {/* Left Side: Avatar Panel */}
        <div className="w-full md:w-2/5 bg-muted/30 border-b md:border-b-0 md:border-r border-border flex flex-col items-center justify-center p-6 md:p-8">
          <div className="relative h-40 w-40 rounded-full border-4 border-gold/20 bg-muted flex items-center justify-center overflow-hidden shadow-md mb-4">
            {image ? (
              <img src={image} alt={name[lng]} className="h-full w-full object-cover" />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-b from-[#e8ecf1] to-[#cbd5e1] flex items-end justify-center w-full h-full">
                <div className="h-32 w-24 rounded-t-full bg-slate-400 opacity-60" />
                <div className="absolute top-8 h-12 w-12 rounded-full bg-slate-400 opacity-60" />
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-1 text-center justify-center text-blue-600 font-semibold text-[11px] uppercase tracking-wider bg-blue-50 border border-blue-200/55 px-3 py-1 rounded-full">
            <BadgeCheck className="h-4 w-4 fill-blue-500/10" />
            <span>{lng === "zh" ? "官方认证" : "Verified"}</span>
          </div>
        </div>

        {/* Right Side: Details Panel */}
        <div className="w-full md:w-3/5 p-6 md:p-8 overflow-y-auto flex flex-col justify-between text-left">
          <div className="space-y-5">
            {/* Header */}
            <div>
              <h3 className="text-xl font-bold text-mainText flex items-center gap-1.5 md:text-2xl">
                {name[lng]}
                <BadgeCheck className="h-5 w-5 text-blue-500 fill-blue-500/10 flex-shrink-0" title={t.verified} />
              </h3>
              <p className="text-sm font-semibold text-accent mt-1">{position[lng]}</p>
            </div>

            {/* Bio */}
            <p className="text-xs text-secondaryText leading-relaxed">
              {bio[lng]}
            </p>

            {/* Expertise Tags */}
            <div className="space-y-2">
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-mutedText border-b border-border pb-1">
                {t.expertiseTitle}
              </h4>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {expertise[lng].map((tag, idx) => (
                  <span
                    key={idx}
                    className="rounded bg-accent/5 border border-accent/10 px-2.5 py-0.5 text-[10px] font-semibold text-accent"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Contact Action Grid */}
          <div className="space-y-2.5 mt-6 border-t border-border pt-5">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-mutedText">
              {t.contactTitle}
            </h4>
            
            <div className="grid grid-cols-1 gap-2 pt-1">
              {/* Phone */}
              {contact.phone && (
                <a
                  href={`tel:${contact.phone}`}
                  className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-secondaryText hover:bg-accent/5 hover:text-accent hover:border-accent/20 transition-all"
                >
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-mutedText" />
                    <span>{t.phoneLabel}</span>
                  </div>
                  <span className="text-[10px] font-mono text-mutedText">{contact.phone}</span>
                </a>
              )}

              {/* Email */}
              {contact.email && (
                <a
                  href={`mailto:${contact.email}`}
                  className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-secondaryText hover:bg-accent/5 hover:text-accent hover:border-accent/20 transition-all"
                >
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-mutedText" />
                    <span>{t.emailLabel}</span>
                  </div>
                  <span className="text-[10px] font-mono text-mutedText truncate max-w-[150px]">{contact.email}</span>
                </a>
              )}

              {/* LinkedIn */}
              {contact.linkedin && (
                <a
                  href={contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-secondaryText hover:bg-accent/5 hover:text-accent hover:border-accent/20 transition-all"
                >
                  <div className="flex items-center gap-2">
                    <Linkedin className="h-4 w-4 text-mutedText" />
                    <span>{t.linkedinLabel}</span>
                  </div>
                  <ExternalLink className="h-3 w-3 text-mutedText" />
                </a>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
