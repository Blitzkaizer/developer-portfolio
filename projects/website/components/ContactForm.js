"use client";

import { useState } from "react";
import { Send, CheckCircle2 } from "lucide-react";

export default function ContactForm({ lng }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const t = {
    en: {
      name: "Your Name",
      email: "Email Address",
      phone: "Phone Number",
      subject: "Subject / Subsidiary Interested",
      message: "Your Message",
      send: "Send Message",
      sending: "Sending...",
      successTitle: "Thank You!",
      successDesc: "Your message has been sent successfully. Our operations team will get in touch with you shortly.",
      placeholderSubject: "e.g., Gyden Staycation, Property Investment"
    },
    zh: {
      name: "您的姓名",
      email: "电子邮箱",
      phone: "联系电话",
      subject: "主题 / 咨询业务",
      message: "您的留言信息",
      send: "提交留言",
      sending: "正在发送...",
      successTitle: "感谢您的联络！",
      successDesc: "您的留言已成功发送。我们的运营团队将尽快与您取得联系。",
      placeholderSubject: "例如：Gyden 民宿运营, 物业投资咨询"
    }
  }[lng] || {
    name: "Your Name",
    email: "Email Address",
    phone: "Phone Number",
    subject: "Subject / Subsidiary Interested",
    message: "Your Message",
    send: "Send Message",
    sending: "Sending...",
    successTitle: "Thank You!",
    successDesc: "Your message has been sent successfully. Our operations team will get in touch with you shortly.",
    placeholderSubject: "e.g., Gyden Staycation, Property Investment"
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate API request delay
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsSubmitting(false);
    setIsSuccess(true);
    setFormData({ name: "", email: "", phone: "", subject: "", message: "" });
  };

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center p-8 border border-border bg-muted/30 rounded-2xl text-center space-y-4 animate-fade-in">
        <div className="rounded-full bg-accent/10 p-3.5 text-accent">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h3 className="text-xl font-bold text-mainText">{t.successTitle}</h3>
        <p className="text-sm text-secondaryText leading-relaxed max-w-sm">
          {t.successDesc}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 bg-surface border border-border p-6 md:p-8 rounded-2xl shadow-sm text-left">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Name */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-secondaryText">{t.name}</label>
          <input
            type="text"
            name="name"
            required
            value={formData.name}
            onChange={handleChange}
            className="w-full rounded-lg border border-border bg-muted/35 px-4 py-2.5 text-sm text-mainText focus:border-accent focus:bg-surface focus:outline-none transition-all"
          />
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-secondaryText">{t.email}</label>
          <input
            type="email"
            name="email"
            required
            value={formData.email}
            onChange={handleChange}
            className="w-full rounded-lg border border-border bg-muted/35 px-4 py-2.5 text-sm text-mainText focus:border-accent focus:bg-surface focus:outline-none transition-all"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Phone */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-secondaryText">{t.phone}</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className="w-full rounded-lg border border-border bg-muted/35 px-4 py-2.5 text-sm text-mainText focus:border-accent focus:bg-surface focus:outline-none transition-all"
          />
        </div>

        {/* Subject */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-secondaryText">{t.subject}</label>
          <input
            type="text"
            name="subject"
            placeholder={t.placeholderSubject}
            value={formData.subject}
            onChange={handleChange}
            className="w-full rounded-lg border border-border bg-muted/35 px-4 py-2.5 text-sm text-mainText focus:border-accent focus:bg-surface focus:outline-none placeholder:text-mutedText/50 transition-all"
          />
        </div>
      </div>

      {/* Message */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-secondaryText">{t.message}</label>
        <textarea
          name="message"
          rows={5}
          required
          value={formData.message}
          onChange={handleChange}
          className="w-full rounded-lg border border-border bg-muted/35 px-4 py-2.5 text-sm text-mainText focus:border-accent focus:bg-surface focus:outline-none transition-all"
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-accent-dark disabled:opacity-50 transition-all"
      >
        {isSubmitting ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            {t.sending}
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            {t.send}
          </>
        )}
      </button>
    </form>
  );
}
