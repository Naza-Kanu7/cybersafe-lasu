type LessonBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered: boolean; items: readonly string[] };

function parseLessonContent(content: string): LessonBlock[] {
  const blocks = content
    .trim()
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter((block) => block.length > 0);

  return blocks.map((block) => {
    const lines = block
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    const heading = lines.length === 1 ? /^##\s+(.+)$/.exec(lines[0] ?? "") : null;

    if (heading?.[1]) {
      return { type: "heading", text: heading[1] };
    }

    if (lines.length > 0 && lines.every((line) => line.startsWith("- "))) {
      return {
        type: "list",
        ordered: false,
        items: lines.map((line) => line.slice(2)),
      };
    }

    if (lines.length > 0 && lines.every((line) => /^\d+\.\s+/.test(line))) {
      return {
        type: "list",
        ordered: true,
        items: lines.map((line) => line.replace(/^\d+\.\s+/, "")),
      };
    }

    return { type: "paragraph", text: lines.join(" ") };
  });
}

type LessonBodyProps = {
  content: string;
  /**
   * The lesson page uses h2. The admin preview sits under another heading,
   * so it uses h3 for the same blocks.
   */
  headingLevel?: "h2" | "h3";
};

/** Renders the lesson Markdown used in src/data: headings, paragraphs, and lists. */
export function LessonBody({ content, headingLevel = "h2" }: LessonBodyProps) {
  const blocks = parseLessonContent(content);
  const HeadingTag = headingLevel === "h3" ? "h3" : "h2";

  return (
    <div className="max-w-[65ch] space-y-5 text-lg leading-8 break-words text-foreground">
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          return (
            <HeadingTag
              key={index}
              className="scroll-mt-32 pt-3 font-heading text-2xl font-semibold tracking-tight text-balance text-foreground"
            >
              {block.text}
            </HeadingTag>
          );
        }

        if (block.type === "list") {
          const ListTag = block.ordered ? "ol" : "ul";
          return (
            <ListTag
              key={index}
              className={
                block.ordered
                  ? "list-decimal space-y-3 pl-6 marker:font-semibold marker:text-primary"
                  : "list-disc space-y-3 pl-6 marker:text-primary"
              }
            >
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex} className="pl-1">
                  {item}
                </li>
              ))}
            </ListTag>
          );
        }

        return (
          <p key={index} className="text-pretty">
            {block.text}
          </p>
        );
      })}
    </div>
  );
}
