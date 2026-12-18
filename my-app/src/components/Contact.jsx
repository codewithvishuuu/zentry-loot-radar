import AnimatedTitle from './AnimatedTitle'
import Button from './Button'
import { FaArrowRight } from 'react-icons/fa6'

const Contact = () => {
  return (
    <section id="contact" className="bg-[#DFDFF0] px-3 py-16 md:px-6 md:py-24">
      <div className="relative flex min-h-[70vh] items-center justify-center overflow-hidden rounded-lg bg-black px-4 py-24 text-[#DFDFF0] md:min-h-[80vh] md:py-32">
        <img
          src="/img/contact-2.webp"
          alt=""
          aria-hidden="true"
          className="clip-contact-2 pointer-events-none absolute -left-10 top-6 w-40 opacity-45 select-none md:-left-6 md:top-10 md:w-64 md:opacity-80"
        />
        <img
          src="/img/contact-1.webp"
          alt=""
          aria-hidden="true"
          className="clip-contact-1 pointer-events-none absolute -left-12 bottom-6 w-48 opacity-45 select-none md:-left-4 md:bottom-10 md:w-80 md:opacity-90"
        />
        <img
          src="/img/swordman.webp"
          alt=""
          aria-hidden="true"
          className="clip-swordman pointer-events-none absolute -right-8 bottom-0 h-[50%] w-auto object-cover object-top opacity-40 select-none md:-right-6 md:h-[94%] md:opacity-100"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.9)_0%,rgba(0,0,0,0.55)_38%,rgba(0,0,0,0)_68%)]"
        />

        <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center text-center">
          <p className="font-general text-[10px] uppercase tracking-[0.4em] text-[#DFDFF0]/55 md:text-xs">
            Join Zentry
          </p>
          <AnimatedTitle
            title="LET'S BUILD THE NEW ERA OF GAMING T<b>O</b>GETHER"
            containerClass="mt-5 text-[clamp(2rem,5.5vw,4.25rem)] leading-[0.95] tracking-tight"
          />
          <Button
            rightIcon={<FaArrowRight aria-hidden="true" className="text-[10px]" />}
            containerClass="mt-8 bg-white text-black hover:bg-[#EDFF66]"
          >
            Contact Us
          </Button>
        </div>
      </div>
    </section>
  )
}

export default Contact
