import CPUScheduler from "@/components/cpu-scheduler"

export default function SchedulingPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold">CPU Scheduling & SJF</h1>
      <p className="mt-2 text-muted-foreground">Add processes with arrival and burst times, then simulate.</p>
      <div className="mt-6">
        <CPUScheduler />
      </div>
    </main>
  )
}
