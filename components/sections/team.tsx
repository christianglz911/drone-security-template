import Image from "next/image";
import { site } from "@/config/site";

const { title, members } = site.team;

export default function Team() {
  return (
    <section
      id="team"
      aria-labelledby="team-title"
      className="gutter relative z-10 bg-paper pt-8 pb-24 text-ink lg:pb-32"
    >
      <div className="border-t border-ink/10 pt-20 lg:pt-28">
        <h2 id="team-title" className="title-section">
          {title}
        </h2>

        <ul className="mt-14 grid gap-14 md:grid-cols-2 md:gap-10 lg:mt-20">
          {members.map((person) => (
            <li key={person.name} className="flex flex-col gap-8 sm:flex-row sm:items-start">
              {/* Two opposite corners cut off. */}
              <div className="relative aspect-[8/9] w-[min(240px,64vw)] shrink-0 bg-ink/10 [clip-path:polygon(0_0,80%_0,100%_18%,100%_100%,20%_100%,0_82%)]">
                <Image
                  src={person.photo}
                  alt={`Portrait of ${person.name}`}
                  fill
                  sizes="240px"
                  className="object-cover contrast-110 grayscale"
                />
              </div>

              <div className="flex flex-1 flex-col gap-5 sm:pt-2">
                <div className="flex flex-col gap-1.5">
                  <span className="eyebrow text-brand">{person.role}</span>
                  <h3 className="title-item">{person.name}</h3>
                </div>
                <ul className="text-sm leading-relaxed text-ink/70">
                  {person.background.map((line) => (
                    <li key={line} className="border-t border-ink/10 py-3">
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
