"use client"

import { useEffect, useRef, useState } from "react"

function busyWait(ms) {
  const start = performance.now()
  while (performance.now() - start < ms) {
    // block main thread
  }
}

export function ThreadsDemo() {
  const [userTick, setUserTick] = useState(0)
  const [kernelTick, setKernelTick] = useState(0)
  const [blocked, setBlocked] = useState(false)
  const userTimer = useRef(null)
  const kernelTimer = useRef(null)

  useEffect(() => {
    // Simulate "user-level threads" by multiplexing on a single timer slice
    userTimer.current = window.setInterval(() => {
      setUserTick((t) => t + 1)
    }, 500)

    // Simulate "kernel-level threads" with a separate timer, but both share the same JS thread
    kernelTimer.current = window.setInterval(() => {
      setKernelTick((t) => t + 1)
    }, 700)

    return () => {
      if (userTimer.current) clearInterval(userTimer.current)
      if (kernelTimer.current) clearInterval(kernelTimer.current)
    }
  }, [])

  const doBlock = () => {
    setBlocked(true)
    busyWait(3000) // both counters will "freeze" since JS is single-threaded
    setBlocked(false)
  }

  return (
    <section className="rounded-lg border bg-card p-4">
      <h2 className="text-lg font-medium">Threads Demo (Conceptual)</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Both user-level and kernel-level threads are demonstrated with timers. 
        Press "Block Main Thread" to simulate a long system call. 
        Since JS is single-threaded, both timers pause, illustrating how blocking affects all user-space threads.
      </p>

      <div className="mt-4 grid gap-4 md-cols-2">
        <div className="rounded-md border p-3">
          <h3 className="font-medium">User-level Threads</h3>
          <p className="mt-1 text-sm text-muted-foreground">Cooperative multiplexing on a single thread.</p>
          <div className="mt-2 text-3xl font-mono">{userTick}</div>
        </div>

        <div className="rounded-md border p-3">
          <h3 className="font-medium">Kernel-level Threads</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Conceptually scheduled by the kernel, but here represented by another timer.
          </p>
          <div className="mt-2 text-3xl font-mono">{kernelTick}</div>
        </div>
      </div>

      <div className="mt-4">
        <button
          onClick={doBlock}
          className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
        >
          Block Main Thread (3s)
        </button>
        {blocked && <span className="ml-3 text-sm text-destructive">Blocking...</span>}
      </div>
    </section>
  )
}
