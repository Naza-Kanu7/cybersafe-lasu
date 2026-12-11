import { Container } from "@/components/layout/container";

export default function Loading() {
  return (
    <main className="py-8 sm:py-12">
      <Container>
        <p role="status" className="text-base text-muted-foreground">
          Loading this page
        </p>
      </Container>
    </main>
  );
}
