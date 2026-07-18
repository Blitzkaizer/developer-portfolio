"use client";

import { useState } from "react";
import TeamCard from "@/components/TeamCard";
import TeamModal from "@/components/TeamModal";
import { teamMembers } from "@/data/team";

export default function TeamPage({ params: { lng } }) {
  const [selectedMember, setSelectedMember] = useState(null);
  const t = {
    en: {
      title: "Our Leadership & Core Team",
      subtitle: "Meet the professionals behind the Gyden Real Estate Group ecosystem, driving premium, technology-integrated solutions across Malaysia and Singapore.",
      founderTitle: "Founder & Group Leadership",
      mgmtTitle: "Management Team",
      coreTitle: "Systems & Operations Team"
    },
    zh: {
      title: "我们的领导层与核心团队",
      subtitle: "了解 Gyden 房地产集团生态系统背后的专业人士，共同在马来西亚和新加坡推进科技集成的高端解决方案。",
      founderTitle: "创始人与集团领导层",
      mgmtTitle: "管理团队",
      coreTitle: "系统与运营团队"
    }
  }[lng] || {
    title: "Our Leadership & Core Team",
    subtitle: "Meet the professionals behind the Gyden Real Estate Group ecosystem, driving premium, technology-integrated solutions across Malaysia and Singapore.",
    founderTitle: "Founder & Group Leadership",
    mgmtTitle: "Management Team",
    coreTitle: "Systems & Operations Team"
  };

  // Filter team members by category
  const founder = teamMembers.find((m) => m.category === "founder");
  const managementList = teamMembers.filter((m) => m.category === "management");
  const coreList = teamMembers.filter((m) => m.category === "core");

  return (
    <div className="bg-surface py-12 md:py-20">
      <div className="mx-auto max-w-[1400px] px-6">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-block text-xs uppercase tracking-widest text-accent font-bold bg-accent/5 px-4 py-1.5 rounded-full">
            {lng === "zh" ? "专业团队" : "Our Professionals"}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-mainText md:text-4xl desktop:text-5xl">
            {t.title}
          </h1>
          <p className="text-sm text-secondaryText leading-relaxed md:text-base">
            {t.subtitle}
          </p>
        </div>

        {/* 1. Founder Section */}
        {founder && (
          <section id="founder" className="mb-20 scroll-mt-24">
            <h2 className="text-lg font-bold uppercase tracking-wider text-mutedText border-b border-border pb-3 mb-8 text-left">
              {t.founderTitle}
            </h2>
            <TeamCard member={founder} variant="founder" lng={lng} onClick={() => setSelectedMember(founder)} />
          </section>
        )}

        {/* 2. Management Team Grid */}
        {managementList.length > 0 && (
          <section id="management" className="mb-20 scroll-mt-24">
            <h2 className="text-lg font-bold uppercase tracking-wider text-mutedText border-b border-border pb-3 mb-8 text-left">
              {t.mgmtTitle}
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 desktop:grid-cols-3">
              {managementList.map((member) => (
                <TeamCard key={member.id} member={member} variant="management" lng={lng} onClick={() => setSelectedMember(member)} />
              ))}
            </div>
          </section>
        )}

        {/* 3. Core Operations Team Grid */}
        {coreList.length > 0 && (
          <section id="core" className="scroll-mt-24">
            <h2 className="text-lg font-bold uppercase tracking-wider text-mutedText border-b border-border pb-3 mb-8 text-left">
              {t.coreTitle}
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 desktop:grid-cols-3">
              {coreList.map((member) => (
                <TeamCard key={member.id} member={member} variant="core" lng={lng} onClick={() => setSelectedMember(member)} />
              ))}
            </div>
          </section>
        )}

        {/* Team Detail Popup Modal */}
        {selectedMember && (
          <TeamModal member={selectedMember} onClose={() => setSelectedMember(null)} lng={lng} />
        )}

      </div>
    </div>
  );
}
