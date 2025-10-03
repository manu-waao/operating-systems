"use client"

import { useMemo, useState } from "react"
import { GanttChart } from "./gantt-chart"

// ---- FCFS ----
function simulateFCFS(list) {
  const procs = [...list].sort((a, b) => a.arrival - b.arrival)
  const segments = []
  const waiting = {}
  const turnaround = {}
  let time = 0
  for (const p of procs) {
    if (time < p.arrival) time = p.arrival
    const start = time
    const end = start + p.burst
    segments.push({ label: p.id, start, end, color: "var(--color-chart-1)" })
    waiting[p.id] = start - p.arrival
    turnaround[p.id] = end - p.arrival
    time = end
  }
  return { segments, totalTime: segments.at(-1)?.end ?? 0, waiting, turnaround }
}

// ---- SJF (Non-preemptive) ----
function simulateSJF(list) {
  const procs = [...list].sort((a, b) => a.arrival - b.arrival)
  const segments = []
  const waiting = {}
  const turnaround = {}
  let time = 0
  const ready = []
  const remaining = new Set(procs.map((p) => p.id))

  while (remaining.size > 0) {
    // add arrivals to ready queue
    for (const p of procs) {
      if (p.arrival <= time && remaining.has(p.id) && !ready.find((r) => r.id === p.id)) {
        ready.push(p)
      }
    }

    if (ready.length === 0) {
      // jump to next arrival
      const next = procs.find((p) => remaining.has(p.id) && p.arrival > time)
      if (!next) break
      time = next.arrival
      continue
    }

    // pick shortest burst
    ready.sort((a, b) => a.burst - b.burst || a.arrival - b.arrival)
    const p = ready.shift()
    const start = time
    const end = start + p.burst
    segments.push({ label: p.id, start, end, color: "var(--color-chart-2)" })
    waiting[p.id] = start - p.arrival
    turnaround[p.id] = end - p.arrival
    time = end
    remaining.delete(p.id)
  }

  return { segments, totalTime: segments.at(-1)?.end ?? 0, waiting, turnaround }
}

export function FCFSSJFScheduler() {
  const [procs, setProcs] = useState([
    { id: "P1", arrival: 0, burst: 5 },
    { id: "P2", arrival: 1, burst: 3 },
    { id: "P3", arrival: 2, burst: 8 },
  ])
  const [algo, setAlgo] = useState("FCFS")

  const result = useMemo(() => {
    if (algo === "FCFS") return simulateFCFS(procs)
    if (algo === "SJF") return simulateSJF(procs)
    return { segments: [], totalTime: 0, waiting: {}, turnaround: {} }
  }, [algo, procs])

  function addProcess() {
    const id = `P${procs.length + 1}`
    setProcs((p) => [...p, { id, arrival: 0, burst: 1 }])
  }

  function updateProc(idx, key, value) {
    setProcs((arr) =>
      arr.map((p, i) =>
        i === idx
          ? {
              ...p,
              [key]: key === "id" ? value : Math.max(0, Number(value) || 0),
            }
          : p
      )
    )
  }

  const avgWait =
    Object.values(result.waiting).reduce((a, b) => a + b, 0) / (procs.length || 1)
  const avgTat =
    Object.values(result.turnaround).reduce((a, b) => a + b, 0) / (procs.length || 1)

  return (
    <section className="grid gap-6 lg:grid-cols-5">
      {/* Left: process input */}
      <div className="rounded-lg border bg-card p-4 lg:col-span-2">
        <h2 className="text-lg font-medium">Processes</h2>
        <div className="mt-3 space-y-2">
          {procs.map((p, i) => (
            <div key={i} className="grid grid-cols-3 items-center gap-2">
              <input
                aria-label="Process ID"
                value={p.id}
                onChange={(e) => updateProc(i, "id", e.target.value)}
                className="rounded-md border bg-background px-2 py-1"
              />
              <input
                aria-label="Arrival Time"
                type="number"
                value={p.arrival}
                onChange={(e) => updateProc(i, "arrival", e.target.value)}
                className="rounded-md border bg-background px-2 py-1"
                min={0}
              />
              <input
                aria-label="Burst Time"
                type="number"
                value={p.burst}
                onChange={(e) => updateProc(i, "burst", e.target.value)}
                className="rounded-md border bg-background px-2 py-1"
                min={1}
              />
            </div>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <button
            onClick={addProcess}
            className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
          >
            Add Process
          </button>
          <select
            aria-label="Select algorithm"
            value={algo}
            onChange={(e) => setAlgo(e.target.value)}
            className="rounded-md border bg-background px-2 py-2 text-sm"
          >
            <option value="FCFS">FCFS</option>
            <option value="SJF">SJF</option>
          </select>
        </div>
      </div>

      {/* Right: Gantt + table */}
      <div className="rounded-lg border bg-card p-4 lg:col-span-3">
        <h2 className="text-lg font-medium">{algo} Gantt Chart</h2>
        <GanttChart
          segments={result.segments}
          total={result.totalTime}
          className="mt-3"
        />
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground">
              <tr>
                <th className="px-2 py-1">Process</th>
                <th className="px-2 py-1">Waiting</th>
                <th className="px-2 py-1">Turnaround</th>
              </tr>
            </thead>
            <tbody>
              {procs.map((p) => (
                <tr key={p.id} className="border-t">
                  <td className="px-2 py-1">{p.id}</td>
                  <td className="px-2 py-1">{result.waiting[p.id] ?? 0}</td>
                  <td className="px-2 py-1">{result.turnaround[p.id] ?? 0}</td>
                </tr>
              ))}
              <tr className="border-t font-medium">
                <td className="px-2 py-1">Average</td>
                <td className="px-2 py-1">{avgWait.toFixed(2)}</td>
                <td className="px-2 py-1">{avgTat.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
