import { SectionHeader } from "@/components/section-header";
import { TechTabs } from "@/components/tech-tabs";
import { stack } from "@/content/site";

export function TechStack() {
  return (
    <section aria-labelledby="stack-title" className="section-y">
      <div className="shell">
        <SectionHeader id="stack-title" title="Tools I build with" />
        <div className="mt-10 md:mt-12">
          <TechTabs stack={stack} />
        </div>
      </div>
    </section>
  );
}
