import Link from "next/link"

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <section className="mb-10 rounded-2xl border bg-card/60 p-8 md:p-10 backdrop-blur">
        <div className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          OS Simulations
        </div>
        <h1 className="mt-4 text-balance text-5xl md:text-6xl font-bold tracking-tight">
          Explore Operating Systems through interactive, visual simulations
        </h1>
        <p className="mt-4 max-w-2xl text-pretty text-muted-foreground leading-relaxed">
          Hands-on demos for boot processes, scheduling algorithms, real-time systems, and synchronization—built to
          teach by showing, not just telling.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href="/os-basics"
            aria-label="Start with OS Basics"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Start with OS Basics
          </Link>
          <Link
            href="/scheduling"
            aria-label="Try CPU Scheduling"
            className="rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Try CPU Scheduling
          </Link>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span>FCFS</span>
          <span aria-hidden="true">•</span>
          <span>SJF</span>
          <span aria-hidden="true">•</span>
          <span>RMS</span>
          <span aria-hidden="true">•</span>
          <span>EDF</span>
          <span aria-hidden="true">•</span>
          <span>Semaphores</span>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-2">
        <CardLink
          href="/os-basics"
          title="1) OS Basics"
          description="Boot process, OS types, and system calls with interactive visuals."
        />
        <CardLink
          href="/scheduling"
          title="2) CPU Scheduling"
          description="Simulate FCFS and SJF. View Gantt chart, waiting and turnaround time."
        />
        <CardLink
          href="/real-time"
          title="3) Real-Time Scheduling"
          description="RMS and EDF simulation with timeline plus threads demo using timers."
        />
        <CardLink
          href="/synchronization"
          title="4) Synchronization"
          description="Producer–Consumer, Dining Philosophers, Readers–Writers with semaphores."
        />
      </section>
    </main>
  )
}

function CardLink({ href, title, description }) {
  return (
    <Link
      href={href}
      aria-label={`${title} – open`}
      className="group block rounded-xl border bg-card p-5 transition-all hover:-translate-y-0.5 hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <div className="h-1.5 w-14 rounded-full bg-primary" />
      <h2 className="mt-3 text-lg font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary">
        Open
        <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
          →
        </span>
      </span>
    </Link>
  )
}
