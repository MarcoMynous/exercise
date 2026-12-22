interface PersonalWelcomeProps {
  firstName: string;
  primaryGoal: string | null;
}

export function PersonalWelcome({
  firstName,
  primaryGoal,
}: PersonalWelcomeProps) {
  const formattedDate = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  })
    .format(new Date())
    .toUpperCase();

  return (
    <section aria-label="Personal welcome" className="flex flex-col gap-1">
      <span className="text-[12px] font-semibold uppercase tracking-[1.5px] text-muted-sage">
        {formattedDate}
      </span>
      <h1 className="font-serif text-[32px] font-medium leading-[1.15] tracking-[-0.35px] text-deep-charcoal sm:text-[40px]">
        Good morning, {firstName}.
      </h1>
      <p className="text-[15.5px] leading-[26px] text-muted-sage sm:text-[16px]">
        {primaryGoal
          ? `Let’s make today count — Focus: ${primaryGoal}.`
          : "Let’s make today count."}
      </p>
    </section>
  );
}
