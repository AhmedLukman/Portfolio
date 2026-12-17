import { TESTIMONIALS } from "@/lib/data"
import Image from "next/image"
import SectionHeader from "../../wrappers/SectionHeader"
import SectionWrapper from "../../wrappers/SectionWrapper"
import { AnimatedTestimonials } from "./AnimatedTestimonials"

const Testimonials = () => {
  const testimonials = TESTIMONIALS.map(
    ({ name, designation, quote, src }) => ({
      quote,
      portrait: (
        <Image
          src={src}
          alt={name}
          draggable={false}
          fill
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 40vw, (min-width: 424px) 352px, calc(100vw - 72px)"
          className="rounded-3xl object-cover object-top"
        />
      ),
      author: (
        <>
          <h3 className="inline-block purple-gradient! text-xl font-bold">
            {name}
          </h3>
          <p className="text-sm">{designation}</p>
        </>
      ),
    }),
  )
  if (!testimonials.length) return null

  return (
    <SectionWrapper>
      <SectionHeader>Testimonials</SectionHeader>
      <div className="mx-auto max-w-sm px-4 antialiased sm:max-w-none md:max-w-4xl md:px-8 lg:px-12">
        <AnimatedTestimonials testimonials={testimonials} />
      </div>
    </SectionWrapper>
  )
}

export default Testimonials
