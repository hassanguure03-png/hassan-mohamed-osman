import Image from "next/image";

import { Dotted } from "@/components/heading";
import { PlaceholderNote } from "@/components/placeholder-note";
import { about, site } from "@/content/site";

export function AboutSection() {
  const { portrait, showPlaceholders } = site;
  const showExperience = about.experience.length > 0 || showPlaceholders;
  const showAchievements = about.achievements.length > 0 || showPlaceholders;
  const showPortrait = portrait !== null || showPlaceholders;

  return (
    <section id="about" aria-labelledby="about-title" className="section-y bg-white">
      <div className="shell">
        <div className="grid gap-x-8 gap-y-12 md:grid-cols-12 lg:gap-x-16">
          {showPortrait && (
            <div className="reveal max-w-sm md:col-span-4">
              {portrait ? (
                <Image
                  src={portrait.src}
                  width={portrait.width}
                  height={portrait.height}
                  alt={`Portrait of ${site.name}`}
                  sizes="(min-width: 768px) 30vw, 90vw"
                  className="h-auto w-full rounded-lg"
                />
              ) : (
                <div className="flex aspect-[4/5] flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-ink/35 bg-white p-6 text-center">
                  <p className="font-semibold">Photo to be added</p>
                  <p className="text-sm text-muted-foreground">public/brand/portrait.jpg</p>
                </div>
              )}
            </div>
          )}
          <div className={showPortrait ? "md:col-span-8" : "md:col-span-10"}>
            <h2 id="about-title" className="reveal font-display text-display">
              <Dotted>{about.heading}</Dotted>
            </h2>
            <div className="text-lead mt-8 grid max-w-[40rem] gap-5">
              {about.bio.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <h3 className="mt-12 font-semibold">Education</h3>
            <p className="mt-2 text-muted-foreground">{about.education}</p>
            <h3 className="mt-10 font-semibold">Core expertise</h3>
            <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
              {about.expertise.map((item) => (
                <li key={item} className="border-t border-ink/20 py-3.5">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-20 md:mt-28">
          <h3 className="font-display text-title">How I think about building</h3>
          <dl className="mt-8 grid gap-x-8 gap-y-8 md:grid-cols-3 lg:gap-x-16">
            {about.philosophy.map(({ title, body }) => (
              <div key={title} className="border-t-2 border-ember pt-5">
                <dt className="text-lg font-semibold">{title}</dt>
                <dd className="mt-2 max-w-[28rem] text-muted-foreground">{body}</dd>
              </div>
            ))}
          </dl>
        </div>

        {(showExperience || showAchievements) && (
          <div className="mt-20 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:gap-x-16">
            {showExperience && (
              <div>
                <h3 className="font-display text-title">Experience</h3>
                {about.experience.length > 0 ? (
                  <ul className="mt-6">
                    {about.experience.map(({ period, title, place }) => (
                      <li key={`${period}-${title}`} className="border-t border-ink/20 py-4">
                        <p className="font-semibold">{title}</p>
                        <p className="text-muted-foreground">
                          {place}, {period}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <PlaceholderNote className="mt-6">roles, places and dates.</PlaceholderNote>
                )}
              </div>
            )}
            {showAchievements && (
              <div>
                <h3 className="font-display text-title">Selected achievements</h3>
                {about.achievements.length > 0 ? (
                  <ul className="mt-6">
                    {about.achievements.map((item) => (
                      <li key={item} className="border-t border-ink/20 py-4">
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <PlaceholderNote className="mt-6">results you can point to.</PlaceholderNote>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
