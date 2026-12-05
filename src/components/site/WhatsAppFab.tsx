import { WhatsAppGlyph } from "@/components/ui/Icons";

export default function WhatsAppFab({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="wa-pulse group fixed bottom-5 end-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-2xl shadow-black/30 transition-transform hover:scale-110 sm:bottom-7 sm:end-7 sm:h-16 sm:w-16"
    >
      <WhatsAppGlyph className="h-7 w-7 sm:h-8 sm:w-8" />
      <span className="pointer-events-none absolute end-full me-3 hidden whitespace-nowrap rounded-full bg-night-900/90 px-3 py-1.5 text-xs font-semibold text-sand-100 opacity-0 transition-opacity group-hover:opacity-100 md:block">
        {label}
      </span>
    </a>
  );
}
