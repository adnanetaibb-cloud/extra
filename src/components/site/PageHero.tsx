import { Reveal } from "@/components/ui/Reveal";

export default function PageHero({
  image,
  eyebrow,
  title,
  text,
}: {
  image: string;
  eyebrow?: string;
  title: string;
  text?: string;
}) {
  return (
    <section className="relative flex min-h-[58vh] items-end overflow-hidden bg-night-900 pt-32 pb-16">
      <img
        src={image}
        alt={title}
        className="absolute inset-0 h-full w-full object-cover"
        loading="eager"
        decoding="async"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-night-900 via-night-900/60 to-night-900/40" />
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          {eyebrow && (
            <p className="tracking-luxe flex items-center gap-3 text-[10px] font-bold uppercase text-gold-400 sm:text-xs">
              <span className="h-px w-10 bg-gold-500" />
              {eyebrow}
            </p>
          )}
          <h1 className="font-display mt-5 max-w-3xl text-4xl leading-tight font-semibold text-balance text-white sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          {text && <p className="mt-5 max-w-2xl text-sm leading-relaxed text-sand-200/85 sm:text-base">{text}</p>}
        </Reveal>
      </div>
    </section>
  );
}
