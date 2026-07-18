import ContactForm from "@/components/ContactForm";
import { Mail, Phone, MapPin } from "lucide-react";

export default function ContactPage({ params: { lng } }) {
  const t = {
    en: {
      title: "Contact Our Team",
      subtitle: "Have questions? Our operations and hospitality specialists are here to assist you. Get in touch with us today.",
      infoTitle: "HQ Contact Information",
      addressLabel: "Headquarters Address",
      addressVal: "Johor Bahru, Johor, Malaysia",
      phoneLabel: "Phone Number",
      emailLabel: "Email Address",
      mapPlaceholder: "Google Maps Integration Block"
    },
    zh: {
      title: "联络我们的团队",
      subtitle: "有任何疑问？我们的运营和民宿专家随时为您提供协助。欢迎今天与我们联系。",
      infoTitle: "总部联络信息",
      addressLabel: "总部地址",
      addressVal: "马来西亚 柔佛州 新山市",
      phoneLabel: "联络电话",
      emailLabel: "电子邮箱",
      mapPlaceholder: "谷歌地图集成展示区域"
    }
  }[lng] || {
    title: "Contact Our Team",
    subtitle: "Have questions? Our operations and hospitality specialists are here to assist you. Get in touch with us today.",
    infoTitle: "HQ Contact Information",
    addressLabel: "Headquarters Address",
    addressVal: "Johor Bahru, Johor, Malaysia",
    phoneLabel: "Phone Number",
    emailLabel: "Email Address",
    mapPlaceholder: "Google Maps Integration Block"
  };

  return (
    <div className="bg-surface py-12 md:py-20">
      <div className="mx-auto max-w-[1400px] px-6">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-block text-xs uppercase tracking-widest text-accent font-bold bg-accent/5 px-4 py-1.5 rounded-full">
            {lng === "zh" ? "联络我们" : "Contact Us"}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-mainText md:text-4xl desktop:text-5xl">
            {t.title}
          </h1>
          <p className="text-sm text-secondaryText leading-relaxed md:text-base">
            {t.subtitle}
          </p>
        </div>

        {/* Form and Info Grid */}
        <div className="grid grid-cols-1 gap-12 desktop:grid-cols-12 max-w-6xl mx-auto items-start">
          {/* Info Details (Left) */}
          <div className="desktop:col-span-5 space-y-8 text-left">
            <h2 className="text-xl font-bold text-mainText">{t.infoTitle}</h2>

            <div className="space-y-6">
              {/* Address */}
              <div className="flex items-start gap-4">
                <div className="rounded-lg bg-accent/5 p-2.5 text-accent mt-1">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-mutedText">{t.addressLabel}</h4>
                  <p className="text-sm font-semibold text-secondaryText mt-1">{t.addressVal}</p>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-4">
                <div className="rounded-lg bg-accent/5 p-2.5 text-accent mt-1">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-mutedText">{t.phoneLabel}</h4>
                  <p className="text-sm font-semibold text-secondaryText mt-1">+60 14-984 0409</p>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start gap-4">
                <div className="rounded-lg bg-accent/5 p-2.5 text-accent mt-1">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-mutedText">{t.emailLabel}</h4>
                  <p className="text-sm font-semibold text-secondaryText mt-1">info@gydenproperty.com</p>
                </div>
              </div>
            </div>

            {/* Google Map Mock */}
            <div className="rounded-xl border border-border bg-muted h-52 flex flex-col justify-center items-center p-4">
              <MapPin className="h-8 w-8 text-accent/40 mb-2" />
              <span className="text-xs font-bold text-secondaryText uppercase tracking-wider">{t.mapPlaceholder}</span>
            </div>
          </div>

          {/* Contact Form (Right) */}
          <div className="desktop:col-span-7">
            <ContactForm lng={lng} />
          </div>
        </div>

      </div>
    </div>
  );
}
