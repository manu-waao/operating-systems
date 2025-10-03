"use client"

import { useMemo, useState } from "react"
import { GanttChart } from "./gantt-chart"

function lcm(a, b) {
  const gcd = (x, y) => (y === 0 ? x : gcd(y, x % y))
  return (a * b) / gcd(a, b)
}

function horizonFor(tasks) {
  if (tasks.length === 0) return 50
  let h = tasks[0].period
  for (let i = 1; i < tasks.length; i++) h = lcm(h, tasks[i].period)
  return Math.min(h, 60)
}

function simulate(tasks, algo) {
  const H = horizonFor(tasks)
  const colors = [
    "var(--color-chart-1)",
    "var(--color-chart-2)",
    "var(--color-chart-3)",
    "var(--color-chart-4)",
    "var(--color-chart-5)",
  ]
  const colorMap = Object.fromEntries(tasks.map((t, i) => [t.id, colors[i % colors.length]]))
  const jobs = []
  for (const t of tasks) {
    for (let r = 0; r < H; r += t.period) {
      jobs.push({ taskId: t.id, release: r, deadline: r + t.period, remaining: t.exec })
    }
  }
  const segments = []
  let running = null
  let runStart = 0
  const misses = {}

  for (let time = 0; time < H; time++) {
    // release jobs at time (reset remaining if needed)
    for (const j of jobs) {
      if (j.release === time && j.remaining === 0) {
        j.remaining = tasks.find((t) => t.id === j.taskId).exec
      }
    }

    // check deadline misses
    for (const j of jobs) {
      if (j.deadline === time && j.remaining > 0) {
        misses[j.taskId] = (misses[j.taskId] || 0) + 1
      }
    }

    const ready = jobs.filter((j) => j.release <= time && j.remaining > 0 && j.deadline > time)
    let chosen = null
    if (ready.length > 0) {
      if (algo === "RMS") {
        ready.sort((a, b) => {
          const pa = tasks.find((t) => t.id === a.taskId).period
          const pb = tasks.find((t) => t.id === b.taskId).period
          return pa - pb
        })
      } else {
        ready.sort((a, b) => a.deadline - b.deadline)
      }
      chosen = ready[0]
    }

    if (running?.taskId !== chosen?.taskId) {
      if (running) {
        segments.push({
          label: running.taskId,
          start: runStart,
          end: time,
          color: colorMap[running.taskId],
        })
      }
      running = chosen
      runStart = time
    }

    if (running) {
      running.remaining = Math.max(0, running.remaining - 1)
    }
  }

  if (running) {
    segments.push({
      label: running.taskId,
      start: runStart,
      end: H,
      color: colorMap[running.taskId],
    })
  }

  return { segments, H, misses }
}

export function RMSEDFSceduler() {
  const [tasks, setTasks] = useState([
    { id: "T1", exec: 1, period: 4 },
    { id: "T2", exec: 2, period: 5 },
    { id: "T3", exec: 1, period: 6 },
  ])
  const [algo, setAlgo] = useState("RMS")

  const result = useMemo(() => simulate(tasks, algo), [tasks, algo])

  const addTask = () => setTasks((t) => [...t, { id: `T${t.length + 1}`, exec: 1, period: 5 }])

  function update(idx, key, value) {
    setTasks((arr) =>
      arr.map((t, i) => (i === idx ? { ...t, [key]: Math.max(1, Number(value) || 1) } : t))
    )
  }

  return (
    <section className="grid gap-6 lg-cols-5">
      <div className="rounded-lg border bg-card p-4 lg-span-2">
        <h2 className="text-lg font-medium">Periodic Tasks</h2>
        <div className="mt-3 space-y-2">
          {tasks.map((t, i) => (
            <div key={i} className="grid grid-cols-3 items-center gap-2">
              <input
                aria-label="Task ID"
                value={t.id}
                onChange={(e) =>
                  setTasks((arr) => arr.map((x, j) => (j === i ? { ...x, id: e.target.value } : x)))
                }
                className="rounded-md border bg-background px-2 py-1"
              />
              <input
                aria-label="Execution time"
                type="number"
                value={t.exec}
                onChange={(e) => update(i, "exec", e.target.value)}
                className="rounded-md border bg-background px-2 py-1"
                min={1}
              />
              <input
                aria-label="Period"
                type="number"
                value={t.period}
                onChange={(e) => update(i, "period", e.target.value)}
                className="rounded-md border bg-background px-2 py-1"
                min={1}
              />
            </div>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <button
            onClick={addTask}
            className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
          >
            Add Task
          </button>
          <select
            value={algo}
            onChange={(e) => setAlgo(e.target.value)}
            className="rounded-md border bg-background px-2 py-2 text-sm"
            aria-label="Select algorithm"
          >
            <option value="RMS">RMS</option>
            <option value="EDF">EDF</option>
          </select>
        </div>
      </div>

      <div className="rounded-lg border bg-card p-4 lg-span-3">
        <h2 className="text-lg font-medium">
          {algo} Timeline (H={result.H})
        </h2>
        <GanttChart segments={result.segments} total={result.H} className="mt-3" />
        <div className="mt-4">
          <h3 className="font-medium">Deadline Misses</h3>
          <ul className="mt-2 text-sm text-muted-foreground">
            {tasks.map((t) => (
              <li key={t.id}>
                {t.id}: {result.misses[t.id] || 0}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
