"use client"

import { useEffect, useRef, useState } from "react"
import { Mutex, Semaphore, sleep } from "./semaphore"

export function ReadersWriters() {
  const [running, setRunning] = useState(false)
  const [readerCount, setReaderCount] = useState(0)
  const [log, setLog] = useState([])
  const t0 = useRef(performance.now())
  const stopRef = useRef(false)

  // controls
  const mutex = useRef(new Mutex()) // protects readerCount
  const writeLock = useRef(new Semaphore(1)) // writers' exclusive access

  useEffect(() => {
    return () => {
      stopRef.current = true
    }
  }, [])

  const start = () => {
    if (running) return
    stopRef.current = false
    setRunning(true)
    spawnReader(1)
    spawnReader(2)
    spawnWriter(1)
  }

  const stop = () => {
    stopRef.current = true
    setRunning(false)
  }

  async function spawnReader(id) {
    while (!stopRef.current) {
      await sleep(300 + Math.random() * 700)

      // entry section
      const releaseM = await mutex.current.acquire()
      const rcAfter = readerCount + 1
      setReaderCount(rcAfter)
      if (rcAfter === 1) {
        await writeLock.current.acquire()
      }
      releaseM()

      push(`R${id} reading (readers=${rcAfter})`)
      await sleep(200 + Math.random() * 600)

      // exit section
      const releaseM2 = await mutex.current.acquire()
      const rcNew = Math.max(0, rcAfter - 1)
      setReaderCount(rcNew)
      if (rcNew === 0) {
        // allow writers
        writeLock.current.release()
      }
      releaseM2()

      push(`R${id} done`)
    }
  }

  async function spawnWriter(id) {
    while (!stopRef.current) {
      await sleep(800 + Math.random() * 1000)

      const releaseW = await writeLock.current.acquire()
      push(`W${id} writing...`)
      await sleep(500 + Math.random() * 600)
      push(`W${id} done`)
      releaseW()
    }
  }

  function push(msg) {
    const dt = (performance.now() - t0.current) / 1000
    setLog((l) => [...l.slice(-20), { t: dt, msg }])
  }

  return (
    <section className="rounded-lg border bg-card p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Readers–Writers</h3>
        <div className="flex gap-2">
          <button
            onClick={start}
            className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
          >
            Start
          </button>
          <button
            onClick={stop}
            className="rounded-md border px-3 py-2 text-sm"
          >
            Stop
          </button>
        </div>
      </div>

      <p className="mt-2 text-sm text-muted-foreground">
        Readers share access; writers get exclusivity using a write lock and
        reader-count mutex.
      </p>

      <div className="mt-4 grid grid-cols-3 gap-4">
        <div className="rounded-md border p-3">
          <div className="text-sm font-medium">Readers Active</div>
          <div className="mt-2 text-3xl font-mono">{readerCount}</div>
        </div>

        <div className="col-span-2 rounded-md border p-3">
          <div className="text-sm font-medium">Event Log</div>
          <ul className="mt-2 h-40 overflow-auto text-sm">
            {log.map((e, i) => (
              <li key={i} className="border-b py-1 text-muted-foreground">
                <span className="font-mono text-xs">
                  {e.t.toFixed(1)}s
                </span>{" "}
                — {e.msg}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
