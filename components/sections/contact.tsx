import ContactForm from "@/components/sections/contact-form";
import { site } from "@/config/site";

const { title, body } = site.contact;

export default function Contact() {
  return (
    // Dark again after the light sections, on the same rounded rise.
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="gutter relative z-10 -mt-4 rounded-t-card bg-ink pt-20 pb-16 text-white lg:pt-28 lg:pb-24"
    >
      <div className="grid gap-16 lg:grid-cols-[1fr_1.1fr] lg:gap-24">
        <p className="max-w-[460px] text-[15px] leading-relaxed text-white/70 lg:pt-3">{body}</p>
        <div className="flex flex-col gap-8">
          <h2 id="contact-title" className="title-section">
            {title}
          </h2>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
