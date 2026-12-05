import { Button } from "@/components/ui/button";

// Placeholder home page. The real shell and landing page come in T04.
export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-4xl font-bold tracking-tight">PlayForge</h1>
      <p className="text-lg text-muted-foreground">
        A game store for indie and small developers. Instant-play browser
        games, low fees.
      </p>
      <Button disabled>Coming soon</Button>
    </main>
  );
}
