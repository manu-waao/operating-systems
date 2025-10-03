"use client"

import { useEffect, useRef, useState } from "react"
import { Mutex, sleep } from "./semaphore"

export function DiningPhilosophers() {
  const n = 5
  const [states, setStates] = useState(Array(n).fill("thinking"))
  const [running, setRunning] = useState(false)
  const [naive, setNaive] = useState(false)
  const stopRef = useRef(false)
  const forks = useRef(Array.from({ length: n }, () => new Mutex()))

  useEffect(() => {
    return () => {
      stopRef.current = true
    }
  }, [])

  function left(i) {
    return i
  }

  function right(i) {
    return (i + 1) % n
  }

  const start = () => {
    if (running) return
    stopRef.current = false
    setRunning(true)
    for (let i = 0; i < n; i++) runPhilosopher(i)
  }

  const stop = () => {
    stopRef.current = true
    setRunning(false)
  }

  async function runPhilosopher(i) {
    while (!stopRef.current) {
      // thinking
      setStates((s) => update(s, i, "thinking"))
      await sleep(400 + Math.random() * 600)

      // hungry
      setStates((s) => update(s, i, "hungry"))

      if (naive) {
        // naive left then right -> can deadlock
        const releaseL = await forks.current[left(i)].acquire()
        const releaseR = await forks.current[right(i)].acquire()
        setStates((s) => update(s, i, "eating"))
        await sleep(400 + Math.random() * 600)
        releaseR()
        releaseL()
      } else {
        const first = i === n - 1 ? right(i) : left(i)
        const second = i === n - 1 ? left(i) : right(i)
        const release1 = await forks.current[first].acquire()
        const release2 = await forks.current[second].acquire()
        setStates((s) => update(s, i, "eating"))
        await sleep(400 + Math.random() * 600)
        release2()
        release1()
      }

      await sleep(200 + Math.random() * 400)
    }
  }

  function update(s, i, value) {
    const copy = s.slice()
    copy[i] = value
    return copy
  }

  return (
    <section className="rounded-lg border bg-card p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Dining Philosophers</h3>
        <div className="flex items-center gap-2">
          <label className="text-sm">
            <input
              className="mr-1"
              type="checkbox"
              checked={naive}
              onChange={(e) => setNaive(e.target.checked)}
            />
            Naive (possible deadlock)
          </label>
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
        Asymmetric solution avoids circular wait and prevents deadlock.
      </p>

      <div className="mt-6 grid grid-cols-5 gap-4">
        {states.map((st, i) => (
          <div
            key={i}
            className={`flex flex-col items-center justify-center rounded-md border p-3 text-center ${
              st === "eating"
                ? "bg-primary text-primary-foreground"
                : st === "hungry"
                ? "bg-accent"
                : "bg-secondary"
            }`}
          >
            <div className="text-sm font-medium">P{i}</div>
            <div className="text-xs text-muted-foreground">{st}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
