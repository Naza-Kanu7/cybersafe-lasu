import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  id?: string;
  title: string;
  description?: string;
  as?: "h2" | "h3";
  className?: string;
};

export function SectionHeading({
  id,
  title,
  description,
  as: Heading = "h2",
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <Heading id={id} className="text-2xl font-semibold text-balance">
        {title}
      </Heading>
      {description ? (
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
      ) : null}
    </div>
  );
}
