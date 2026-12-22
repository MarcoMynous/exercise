import Image from "next/image";
import { BRAND } from "@/lib/landing-data";

export function CreatorNoteFooter() {
  return (
    <section
      aria-label="Creator's note"
      className="flex items-center gap-5 border-t border-neutral-border pt-7"
    >
      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-neutral-border bg-soft-mist">
        <Image
          src="/images/landing/hero-creator.jpg"
          alt={BRAND.creatorName}
          fill
          sizes="56px"
          className="object-cover"
        />
      </div>
      <div className="flex flex-col gap-1">
        <p className="font-serif text-[21px] italic font-medium leading-[28px] text-deep-charcoal sm:text-[22px]">
          &ldquo;Consistency matters more than perfection. Keep showing up for
          yourself.&rdquo;
        </p>
        <span className="text-[12.5px] text-muted-sage">
          Note from your coach
        </span>
      </div>
    </section>
  );
}
