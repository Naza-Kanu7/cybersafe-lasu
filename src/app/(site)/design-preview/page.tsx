import type { Metadata } from "next";
import { Award, BookOpen, Inbox, Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/layout/empty-state";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { SectionHeading } from "@/components/layout/section-heading";
import { StatCard } from "@/components/layout/stat-card";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Design preview",
  description: "Review the CyberSafe LASU colour, type, and component system.",
  robots: { index: false, follow: false },
};

const sectionLinks = [
  ["colour", "Colour"],
  ["type", "Type"],
  ["buttons", "Buttons"],
  ["badges", "Badges"],
  ["forms", "Forms"],
  ["cards", "Cards"],
  ["feedback", "Feedback"],
  ["overlays", "Overlays"],
] as const;

type Swatch = {
  step: string;
  hex: string;
  className: string;
  light?: boolean;
};

const blueScale: Swatch[] = [
  { step: "50", hex: "#eff8ff", className: "bg-lasu-blue-50" },
  { step: "100", hex: "#e0eeff", className: "bg-lasu-blue-100" },
  { step: "200", hex: "#cbe0fb", className: "bg-lasu-blue-200" },
  { step: "300", hex: "#abc7eb", className: "bg-lasu-blue-300" },
  { step: "400", hex: "#84a7d4", className: "bg-lasu-blue-400" },
  { step: "500", hex: "#5f89bd", className: "bg-lasu-blue-500" },
  { step: "600", hex: "#3d6aa3", className: "bg-lasu-blue-600", light: true },
  { step: "700", hex: "#27538a", className: "bg-lasu-blue-700", light: true },
  { step: "800", hex: "#0b3a6e", className: "bg-lasu-blue-800", light: true },
  { step: "900", hex: "#072848", className: "bg-lasu-blue-900", light: true },
  { step: "950", hex: "#001030", className: "bg-lasu-blue-950", light: true },
];

const goldScale: Swatch[] = [
  { step: "50", hex: "#fff8e6", className: "bg-lasu-gold-50" },
  { step: "100", hex: "#fbedd1", className: "bg-lasu-gold-100" },
  { step: "200", hex: "#f0dcb1", className: "bg-lasu-gold-200" },
  { step: "300", hex: "#e2c78e", className: "bg-lasu-gold-300" },
  { step: "400", hex: "#d3b36e", className: "bg-lasu-gold-400" },
  { step: "500", hex: "#c4a35a", className: "bg-lasu-gold-500" },
  { step: "600", hex: "#a18137", className: "bg-lasu-gold-600" },
  { step: "700", hex: "#8a6a2f", className: "bg-lasu-gold-700", light: true },
  { step: "800", hex: "#634800", className: "bg-lasu-gold-800", light: true },
  { step: "900", hex: "#442f00", className: "bg-lasu-gold-900", light: true },
  { step: "950", hex: "#261800", className: "bg-lasu-gold-950", light: true },
];

const neutralScale: Swatch[] = [
  { step: "50", hex: "#f6f7f9", className: "bg-neutral-50" },
  { step: "100", hex: "#eef1f5", className: "bg-neutral-100" },
  { step: "200", hex: "#e8edf2", className: "bg-neutral-200" },
  { step: "300", hex: "#d5dbe3", className: "bg-neutral-300" },
  { step: "400", hex: "#b7c0ca", className: "bg-neutral-400" },
  { step: "500", hex: "#8d99a6", className: "bg-neutral-500" },
  { step: "600", hex: "#62707e", className: "bg-neutral-600", light: true },
  { step: "700", hex: "#3e4c5c", className: "bg-neutral-700", light: true },
  { step: "800", hex: "#2c3846", className: "bg-neutral-800", light: true },
  { step: "900", hex: "#1a1c1f", className: "bg-neutral-900", light: true },
  { step: "950", hex: "#101317", className: "bg-neutral-950", light: true },
];

const successScale: Swatch[] = [
  { step: "50", hex: "#ebfcf1", className: "bg-success-50" },
  { step: "100", hex: "#daf5e3", className: "bg-success-100" },
  { step: "600", hex: "#287a50", className: "bg-success-600", light: true },
  { step: "700", hex: "#146c43", className: "bg-success-700", light: true },
];

const warningScale: Swatch[] = [
  { step: "50", hex: "#fff2e8", className: "bg-warning-50" },
  { step: "100", hex: "#ffe5d5", className: "bg-warning-100" },
  { step: "600", hex: "#a14e20", className: "bg-warning-600", light: true },
  { step: "700", hex: "#92400e", className: "bg-warning-700", light: true },
];

const dangerScale: Swatch[] = [
  { step: "50", hex: "#ffedef", className: "bg-danger-50" },
  { step: "100", hex: "#ffdde1", className: "bg-danger-100" },
  { step: "600", hex: "#b62e4b", className: "bg-danger-600", light: true },
  { step: "700", hex: "#9f1239", className: "bg-danger-700", light: true },
];

const infoScale: Swatch[] = [
  { step: "50", hex: "#eaf9ff", className: "bg-info-50" },
  { step: "100", hex: "#d9f1ff", className: "bg-info-100" },
  { step: "600", hex: "#286f9d", className: "bg-info-600", light: true },
  { step: "700", hex: "#075985", className: "bg-info-700", light: true },
];

const typeSamples = [
  { label: "Display large", className: "font-heading text-display-lg font-semibold" },
  { label: "Display", className: "font-heading text-display font-semibold" },
  { label: "Display small", className: "font-heading text-display-sm font-semibold" },
  { label: "Heading large", className: "font-heading text-heading-lg font-semibold" },
  { label: "Heading", className: "font-heading text-heading font-semibold" },
  { label: "Heading small", className: "font-heading text-heading-sm font-semibold" },
  { label: "Body large", className: "text-body-lg" },
  { label: "Body", className: "text-body" },
  { label: "Body small", className: "text-body-sm" },
  { label: "Caption", className: "text-caption text-muted-foreground" },
] as const;

function SwatchRow({ swatches }: { swatches: readonly Swatch[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(5.25rem,1fr))] gap-2">
      {swatches.map((swatch) => (
        <div
          key={swatch.step}
          className={cn(
            "flex min-h-16 flex-col justify-between rounded-lg border border-black/5 p-2",
            swatch.light ? "text-white" : "text-neutral-900",
            swatch.className,
          )}
        >
          <span className="text-xs font-semibold">{swatch.step}</span>
          <span className="font-mono text-[0.65rem] tracking-wide uppercase">{swatch.hex}</span>
        </div>
      ))}
    </div>
  );
}

export default function DesignPreviewPage() {
  return (
    <main>
      <PageContainer className="flex flex-col gap-12">
        <PageHeader
          kicker="CyberSafe LASU"
          title="Design system"
          description="Colour, type, and the shared components for the learning app. This page is for review. Lesson and dashboard content is unchanged."
        />

        <nav aria-label="Design system sections" className="flex flex-wrap gap-2">
          {sectionLinks.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "min-h-11 px-3")}
            >
              {label}
            </a>
          ))}
        </nav>

        <section id="colour" className="flex scroll-mt-24 flex-col gap-6">
          <SectionHeading
            title="Colour"
            description="Blue 800 and gold 500 are the current LASU placeholders. Neutrals carry the page, and gold stays on highlights."
          />
          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-semibold">LASU blue</h3>
            <SwatchRow swatches={blueScale} />
            <h3 className="text-sm font-semibold">LASU gold</h3>
            <SwatchRow swatches={goldScale} />
            <h3 className="text-sm font-semibold">Neutral</h3>
            <SwatchRow swatches={neutralScale} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold">Success</h3>
              <SwatchRow swatches={successScale} />
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold">Warning</h3>
              <SwatchRow swatches={warningScale} />
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold">Danger</h3>
              <SwatchRow swatches={dangerScale} />
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold">Info</h3>
              <SwatchRow swatches={infoScale} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <p className="rounded-xl bg-success-50 px-4 py-3 text-sm leading-6 text-success-800">
              Success. The lesson was saved in this browser.
            </p>
            <p className="rounded-xl bg-warning-50 px-4 py-3 text-sm leading-6 text-warning-800">
              Warning. This link asks for a password. Pause before you continue.
            </p>
            <p className="rounded-xl bg-danger-50 px-4 py-3 text-sm leading-6 text-danger-800">
              Danger. That answer is not saved yet.
            </p>
            <p className="rounded-xl bg-info-50 px-4 py-3 text-sm leading-6 text-info-800">
              Info. The post-assessment opens after every module.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-background p-4 text-sm">Page background</div>
            <div className="rounded-xl border border-border bg-surface p-4 text-sm shadow-sm">Surface</div>
            <div className="rounded-xl border border-border bg-surface-sunken p-4 text-sm">Sunken surface</div>
            <div className="rounded-xl border border-border-strong bg-card p-4 text-sm">Strong border</div>
          </div>
        </section>

        <section id="type" className="flex scroll-mt-24 flex-col gap-6">
          <SectionHeading
            title="Type"
            description="Plus Jakarta Sans for reading and interface text. Outfit for headings and numbers."
          />
          <div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            {typeSamples.map((sample) => (
              <div key={sample.label} className="border-b border-border pb-4 last:border-b-0 last:pb-0">
                <p className="text-caption font-medium tracking-wide text-muted-foreground uppercase">
                  {sample.label}
                </p>
                <p className={cn("mt-1 text-foreground", sample.className)}>Check the sender before you tap</p>
              </div>
            ))}
          </div>
        </section>

        <section id="buttons" className="flex scroll-mt-24 flex-col gap-6">
          <SectionHeading
            title="Buttons"
            description="Primary is the main action. Secondary is the quiet alternative. Gold is for highlights and achievements."
          />
          <div className="flex flex-wrap gap-3">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="gold">Gold</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="destructive">Destructive</Button>
            <Button variant="link">Link</Button>
            <Button variant="primary" disabled>
              Disabled
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="sm">Small</Button>
            <Button>Default</Button>
            <Button size="lg">Large</Button>
          </div>
        </section>

        <section id="badges" className="flex scroll-mt-24 flex-col gap-6">
          <SectionHeading title="Badges" description="Status labels. Gold is reserved for achievements." />
          <div className="flex flex-wrap gap-2">
            <Badge>Primary</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="gold">Achievement</Badge>
            <Badge variant="success">Complete</Badge>
            <Badge variant="warning">Review</Badge>
            <Badge variant="danger">Incorrect</Badge>
            <Badge variant="info">New</Badge>
            <Badge variant="outline">Outline</Badge>
          </div>
        </section>

        <section id="forms" className="flex scroll-mt-24 flex-col gap-6">
          <SectionHeading
            title="Forms"
            description="Labels sit above the field. The border meets the contrast needed for a form control."
          />
          <div className="grid max-w-xl gap-5">
            <div className="flex flex-col gap-2">
              <Label htmlFor="preview-email">Email address</Label>
              <Input
                id="preview-email"
                type="email"
                autoComplete="email"
                placeholder="name@email.com"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="preview-invalid">Matric number</Label>
              <Input id="preview-invalid" defaultValue="abc" aria-invalid="true" aria-describedby="preview-invalid-error" />
              <p id="preview-invalid-error" className="text-sm text-destructive">
                Enter the number on your student ID.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="preview-disabled">Faculty</Label>
              <Input id="preview-disabled" defaultValue="Science" disabled />
            </div>
          </div>
        </section>

        <section id="cards" className="flex scroll-mt-24 flex-col gap-6">
          <SectionHeading title="Cards and stats" description="White surfaces, a soft shadow, and a gold edge only when the item is an achievement." />
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Modules finished"
              value="4"
              hint="Two modules still to open"
              icon={<BookOpen className="size-4" aria-hidden="true" />}
            />
            <StatCard
              label="Day streak"
              value="6"
              hint="Come back tomorrow to keep it"
              icon={<Shield className="size-4" aria-hidden="true" />}
            />
            <StatCard
              label="Badges earned"
              value="3"
              hint="Phishing spotter is the latest"
              tone="gold"
              icon={<Award className="size-4" aria-hidden="true" />}
            />
          </div>
          <Card className="max-w-xl">
            <CardHeader>
              <CardTitle>Password habits</CardTitle>
              <CardDescription>A short lesson on passphrases you can remember.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-6 text-muted-foreground">
                Four random words beat a short word with a symbol on the end.
              </p>
            </CardContent>
            <CardFooter>
              <Button variant="primary" size="sm">
                Open lesson
              </Button>
              <Button variant="ghost" size="sm">
                Later
              </Button>
            </CardFooter>
          </Card>
          <EmptyState
            icon={<Inbox className="size-5" aria-hidden="true" />}
            title="No saved resources yet"
            description="Guides you bookmark will show up here after you sign in."
            action={<Button variant="secondary">Browse resources</Button>}
          />
        </section>

        <section id="feedback" className="flex scroll-mt-24 flex-col gap-6">
          <SectionHeading title="Progress" description="The bar exposes its value to assistive technology." />
          <div className="flex max-w-xl flex-col gap-4">
            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium">Not started</span>
                <span className="text-muted-foreground">0%</span>
              </div>
              <Progress value={0} aria-label="Not started, 0 percent" />
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium">In progress</span>
                <span className="text-muted-foreground">64%</span>
              </div>
              <Progress value={64} aria-label="In progress, 64 percent" />
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium">Complete</span>
                <span className="text-muted-foreground">100%</span>
              </div>
              <Progress value={100} aria-label="Complete, 100 percent" />
            </div>
          </div>
        </section>

        <section id="overlays" className="flex scroll-mt-24 flex-col gap-6">
          <SectionHeading title="Tabs and dialog" description="Tabs keep one panel visible. The dialog traps focus until it closes." />
          <Tabs defaultValue="lessons">
            <TabsList aria-label="Module parts">
              <TabsTrigger value="lessons">Lessons</TabsTrigger>
              <TabsTrigger value="quiz">Quiz</TabsTrigger>
              <TabsTrigger value="scenario">Scenario</TabsTrigger>
            </TabsList>
            <TabsContent value="lessons">Read the lesson, then mark it complete when the idea is clear.</TabsContent>
            <TabsContent value="quiz">The quiz checks the same ideas with a score you can retry.</TabsContent>
            <TabsContent value="scenario">The scenario asks you to choose what you would do with a real message.</TabsContent>
          </Tabs>
          <Dialog>
            <DialogTrigger className={cn(buttonVariants({ variant: "primary" }), "w-fit")}>
              Open dialog
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Pause before you reply</DialogTitle>
                <DialogDescription>
                  This sample dialog explains a suspicious message. Close it with the button, the
                  close icon, or the Escape key.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose className={buttonVariants({ variant: "primary" })}>Got it</DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </section>

        <section className="flex scroll-mt-24 flex-col gap-6">
          <SectionHeading title="Elevation and radius" description="Light shadows and the shared corner scale, from tight controls to large cards." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-card p-4 text-sm shadow-xs">Shadow xs</div>
            <div className="rounded-xl bg-card p-4 text-sm shadow-sm">Shadow sm</div>
            <div className="rounded-xl bg-card p-4 text-sm shadow-md">Shadow md</div>
            <div className="rounded-xl bg-card p-4 text-sm shadow-lg">Shadow lg</div>
          </div>
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex flex-col items-center gap-2">
              <div className="size-16 rounded-md bg-lasu-blue-100" />
              <span className="text-xs text-muted-foreground">md</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="size-16 rounded-lg bg-lasu-blue-100" />
              <span className="text-xs text-muted-foreground">lg</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="size-16 rounded-xl bg-lasu-blue-100" />
              <span className="text-xs text-muted-foreground">xl</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="size-16 rounded-2xl bg-lasu-blue-100" />
              <span className="text-xs text-muted-foreground">2xl</span>
            </div>
          </div>
        </section>
      </PageContainer>
    </main>
  );
}
