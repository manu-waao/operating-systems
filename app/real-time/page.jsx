import { RMSEDFSceduler } from "@/components/rms-edf-scheduler"
import { ThreadsDemo } from "@/components/threads-demo"

export default function RealTimePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold">Real-Time Scheduling & EDF</h1>
      <p className="mt-2 text-muted-foreground">
        Preemptive scheduling of periodic tasks. Check deadline misses and visualize timelines.
      </p>
      <div className="mt-6">
        <RMSEDFSceduler />
      </div>
      <div className="mt-8">
        <ThreadsDemo />
      </div>
    </main>
  )
}
