import { ProducerConsumer } from "@/components/producer-consumer"
import { DiningPhilosophers } from "@/components/dining-philosophers"
import { ReadersWriters } from "@/components/readers-writers"

export default function SyncPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold">Classic Synchronization Problems</h1>
      <p className="mt-2 text-muted-foreground">
        Explore how semaphores and locks prevent race conditions and deadlocks.
      </p>
      <div className="mt-6 grid gap-6">
        <ProducerConsumer />
        <DiningPhilosophers />
        <ReadersWriters />
      </div>
    </main>
  )
}
