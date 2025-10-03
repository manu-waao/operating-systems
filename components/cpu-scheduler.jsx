"use client"

import React from "react"
import { scheduleFCFS } from "@/lib/scheduling"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import GanttChart from "./gantt-chart"

function ProcessRow({ idx, proc, onChange, onRemove }) {
  return (
    <div className="grid grid-cols-12 gap-3 items-end">
      <div className="col-span-3">
        <Label htmlFor={`pid-${idx}`}>PID</Label>
        <Input
          id={`pid-${idx}`}
          value={proc.pid}
          onChange={(e) => onChange(idx, { ...proc, pid: e.target.value })}
          placeholder="e.g., P1"
        />
      </div>
      <div className="col-span-3">
        <Label htmlFor={`arr-${idx}`}>Arrival Time</Label>
        <Input
          id={`arr-${idx}`}
          type="number"
          min={0}
          value={proc.arrivalTime}
          onChange={(e) => onChange(idx, { ...proc, arrivalTime: Number(e.target.value) })}
          placeholder="0"
        />
      </div>
      <div className="col-span-3">
        <Label htmlFor={`burst-${idx}`}>Burst Time</Label>
        <Input
          id={`burst-${idx}`}
          type="number"
          min={0}
          value={proc.burstTime}
          onChange={(e) => onChange(idx, { ...proc, burstTime: Number(e.target.value) })}
          placeholder="5"
        />
      </div>
      <div className="col-span-3 flex gap-2">
        <Button variant="destructive" type="button" onClick={() => onRemove(idx)}>
          Remove
        </Button>
      </div>
    </div>
  )
}

export default function CPUScheduler() {
  const [processes, setProcesses] = React.useState([
    { pid: "P1", arrivalTime: 0, burstTime: 5 },
    { pid: "P2", arrivalTime: 2, burstTime: 3 },
    { pid: "P3", arrivalTime: 4, burstTime: 2 },
  ])
  const [result, setResult] = React.useState(null)
  const [unitWidth, setUnitWidth] = React.useState(40)

  function updateProcess(idx, next) {
    const copy = processes.slice()
    copy[idx] = next
    setProcesses(copy)
  }

  function removeProcess(idx) {
    const copy = processes.slice()
    copy.splice(idx, 1)
    setProcesses(copy)
  }

  function addProcess() {
    const nextIndex = processes.length + 1
    setProcesses([...processes, { pid: `P${nextIndex}`, arrivalTime: 0, burstTime: 1 }])
  }

  function runFCFS(e) {
    e?.preventDefault?.()
    const data = scheduleFCFS(processes)
    setResult(data)
  }

  const aggregates = result?.aggregates
  const rows = result?.processes || []

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-balance">CPU Scheduling (FCFS) with Gantt Chart</CardTitle>
        <CardDescription className="text-pretty">
          Enter processes with Arrival Time and Burst Time. Run FCFS to see the Gantt chart and computed metrics time, waiting time, turnaround time, plus averages.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <form onSubmit={runFCFS} className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">Processes</h3>
            <div className="flex items-center gap-2">
              <Label htmlFor="unitWidth" className="text-xs">
                Time unit width (px)
              </Label>
              <Input
                id="unitWidth"
                type="number"
                min={10}
                max={120}
                value={unitWidth}
                onChange={(e) => setUnitWidth(Number(e.target.value) || 40)}
                className="w-28"
              />
              <Button type="button" variant="secondary" onClick={addProcess}>
                Add Process
              </Button>
              <Button type="submit">Run FCFS</Button>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            {processes.map((p, idx) => (
              <ProcessRow key={idx} idx={idx} proc={p} onChange={updateProcess} onRemove={removeProcess} />
            ))}
          </div>
        </form>

        {result && (
          <>
            <section aria-labelledby="gantt-title" className="flex flex-col gap-3">
              <h3 id="gantt-title" className="text-sm font-medium">
                Gantt Chart
              </h3>
              {(() => {
                const timeline = result.timeline || []
                const total = result.aggregates?.makespan || 0
                const pids = Array.from(new Set(timeline.filter((s) => s.pid !== "IDLE").map((s) => s.pid)))
                const palette = [
                  "var(--color-chart-1)",
                  "var(--color-chart-2)",
                  "var(--color-chart-3)",
                  "var(--color-chart-4)",
                  "var(--color-chart-5)",
                ]
                const colorOf = (pid) =>
                  pid === "IDLE"
                    ? "color-mix(in oklch, var(--color-secondary) 70%, var(--color-foreground) 5%)"
                    : palette[pids.indexOf(pid) % palette.length]

                const segments = timeline.map((s) => ({
                  label: s.pid,
                  start: s.start,
                  end: s.end,
                  color: colorOf(s.pid),
                }))

                return <GanttChart segments={segments} total={total} unitWidth={unitWidth} />
              })()}
            </section>

            <section aria-labelledby="metrics-title" className="flex flex-col gap-3">
              <h3 id="metrics-title" className="text-sm font-medium">
                Per-Process Metrics
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-left">
                    <tr className="border-b">
                      <th className="py-2 pr-3">PID</th>
                      <th className="py-2 pr-3">Arrival Time</th>
                      <th className="py-2 pr-3">Burst Time</th>
                      <th className="py-2 pr-3">Start Time</th>
                      <th className="py-2 pr-3">Completion Time</th>
                      <th className="py-2 pr-3">Waiting Time</th>
                      <th className="py-2 pr-3">Turnaround Time</th>
                      <th className="py-2 pr-3">Response Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.pid} className="border-b last:border-b-0">
                        <td className="py-2 pr-3 font-medium">{r.pid}</td>
                        <td className="py-2 pr-3 tabular-nums">{r.arrivalTime}</td>
                        <td className="py-2 pr-3 tabular-nums">{r.burstTime}</td>
                        <td className="py-2 pr-3 tabular-nums">{r.startTime}</td>
                        <td className="py-2 pr-3 tabular-nums">{r.completionTime}</td>
                        <td className="py-2 pr-3 tabular-nums">{r.waitingTime}</td>
                        <td className="py-2 pr-3 tabular-nums">{r.turnaroundTime}</td>
                        <td className="py-2 pr-3 tabular-nums">{r.responseTime}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section aria-labelledby="agg-title" className="flex flex-col gap-2">
              <h3 id="agg-title" className="text-sm font-medium">
                Aggregates
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <Stat label="Process Count" value={aggregates.processCount} />
                <Stat label="Makespan (Total Time)" value={aggregates.makespan} />
                <Stat label="Average Completion Time" value={round2(aggregates.averageCompletionTime)} />
                <Stat label="Average Turnaround Time" value={round2(aggregates.averageTurnaroundTime)} />
                <Stat label="Average Waiting Time" value={round2(aggregates.averageWaitingTime)} />
                <Stat label="Total Average Time" value={round2(aggregates.totalAverageTime)} />
              </div>
            </section>
          </>
        )}
      </CardContent>
    </Card>
  )
}

function Stat({ label, value }) {
  return (
    <div className="rounded-md border p-3 bg-card">
      <div className="text-xs opacity-70">{label}</div>
      <div className="text-base font-semibold tabular-nums">{value}</div>
    </div>
  )
}

function round2(n) {
  const x = Number(n)
  if (!Number.isFinite(x)) return "-"
  return Math.round(x * 100) / 100
}
