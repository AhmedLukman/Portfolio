import SectionHeader from "@/components/wrappers/SectionHeader"
import { Project } from "@/lib/types"
import CaseStudyCard from "./CaseStudyCard"

const CaseStudy = ({ project: { caseStudy } }: { project: Project }) => {
  return (
    <section id="case-study" className="mt-20 scroll-mt-12">
      <SectionHeader className="text-center">Case Study</SectionHeader>
      <div className="mx-auto mt-10 grid w-full max-w-sm gap-4 md:max-w-none md:grid-cols-3">
        {caseStudy.map((study) => (
          <CaseStudyCard
            key={study.title}
            icon={study.icon}
            title={study.title}
            description={study.description}
            colors={study.colors}
          />
        ))}
      </div>
    </section>
  )
}

export default CaseStudy
