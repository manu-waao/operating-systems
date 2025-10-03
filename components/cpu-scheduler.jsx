"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

// ============== SCHEDULING ALGORITHMS ==============

function scheduleFCFS(processes) {
  const procs = processes.map((p) => ({ ...p })).sort((a, b) => a.arrivalTime - b.arrivalTime)
  const timeline = []
  let currentTime = 0
  const results = []

  for (const proc of procs) {
    if (currentTime < proc.arrivalTime) {
      timeline.push({ pid: "IDLE", start: currentTime, end: proc.arrivalTime })
      currentTime = proc.arrivalTime
    }
    const startTime = currentTime
    const completionTime = currentTime + proc.burstTime
    const turnaroundTime = completionTime - proc.arrivalTime
    const waitingTime = turnaroundTime - proc.burstTime
    const responseTime = startTime - proc.arrivalTime

    timeline.push({ pid: proc.pid, start: startTime, end: completionTime })
    results.push({
      pid: proc.pid,
      arrivalTime: proc.arrivalTime,
      burstTime: proc.burstTime,
      startTime,
      completionTime,
      turnaroundTime,
      waitingTime,
      responseTime,
    })
    currentTime = completionTime
  }

  const aggregates = computeAggregates(results, currentTime)
  return { processes: results, timeline, aggregates }
}

function scheduleSJF(processes, preemptive = false) {
  if (!preemptive) {
    return scheduleSJFNonPreemptive(processes)
  } else {
    return scheduleSJFPreemptive(processes)
  }
}

function scheduleSJFNonPreemptive(processes) {
  const procs = processes.map((p) => ({ ...p, remainingTime: p.burstTime }))
  const timeline = []
  const results = []
  const completed = new Set()
  let currentTime = 0

  while (completed.size < procs.length) {
    const available = procs.filter((p) => !completed.has(p.pid) && p.arrivalTime <= currentTime)

    if (available.length === 0) {
      const nextArrival = Math.min(...procs.filter((p) => !completed.has(p.pid)).map((p) => p.arrivalTime))
      timeline.push({ pid: "IDLE", start: currentTime, end: nextArrival })
      currentTime = nextArrival
      continue
    }

    available.sort((a, b) => a.burstTime - b.burstTime || a.arrivalTime - b.arrivalTime)
    const proc = available[0]

    const startTime = currentTime
    const completionTime = currentTime + proc.burstTime
    const turnaroundTime = completionTime - proc.arrivalTime
    const waitingTime = turnaroundTime - proc.burstTime
    const responseTime = startTime - proc.arrivalTime

    timeline.push({ pid: proc.pid, start: startTime, end: completionTime })
    results.push({
      pid: proc.pid,
      arrivalTime: proc.arrivalTime,
      burstTime: proc.burstTime,
      startTime,
      completionTime,
      turnaroundTime,
      waitingTime,
      responseTime,
    })
    completed.add(proc.pid)
    currentTime = completionTime
  }

  const aggregates = computeAggregates(results, currentTime)
  return { processes: results, timeline, aggregates }
}

function scheduleSJFPreemptive(processes) {
  const procs = processes.map((p) => ({ 
    ...p, 
    remainingTime: p.burstTime,
    startTime: null 
  }))
  const timeline = []
  const results = []
  let currentTime = 0
  const maxTime = Math.max(...procs.map(p => p.arrivalTime)) + procs.reduce((sum, p) => sum + p.burstTime, 0)

  while (currentTime <= maxTime) {
    const available = procs.filter((p) => p.arrivalTime <= currentTime && p.remainingTime > 0)

    if (available.length === 0) {
      const nextArrival = procs.filter(p => p.remainingTime > 0 && p.arrivalTime > currentTime)
      if (nextArrival.length === 0) break
      
      const nextTime = Math.min(...nextArrival.map(p => p.arrivalTime))
      timeline.push({ pid: "IDLE", start: currentTime, end: nextTime })
      currentTime = nextTime
      continue
    }

    available.sort((a, b) => a.remainingTime - b.remainingTime || a.arrivalTime - b.arrivalTime)
    const proc = available[0]

    if (proc.startTime === null) {
      proc.startTime = currentTime
    }

    const lastSegment = timeline[timeline.length - 1]
    if (lastSegment && lastSegment.pid === proc.pid) {
      lastSegment.end = currentTime + 1
    } else {
      timeline.push({ pid: proc.pid, start: currentTime, end: currentTime + 1 })
    }

    proc.remainingTime--
    currentTime++

    if (proc.remainingTime === 0) {
      const completionTime = currentTime
      const turnaroundTime = completionTime - proc.arrivalTime
      const waitingTime = turnaroundTime - proc.burstTime
      const responseTime = proc.startTime - proc.arrivalTime

      results.push({
        pid: proc.pid,
        arrivalTime: proc.arrivalTime,
        burstTime: proc.burstTime,
        startTime: proc.startTime,
        completionTime,
        turnaroundTime,
        waitingTime,
        responseTime,
      })
    }
  }

  const aggregates = computeAggregates(results, currentTime)
  return { processes: results, timeline, aggregates }
}

function computeAggregates(results, makespan) {
  const n = results.length
  if (n === 0) return {}
  
  const sumCompletion = results.reduce((s, r) => s + r.completionTime, 0)
  const sumTurnaround = results.reduce((s, r) => s + r.turnaroundTime, 0)
  const sumWaiting = results.reduce((s, r) => s + r.waitingTime, 0)
  
  return {
    processCount: n,
    makespan,
    averageCompletionTime: sumCompletion / n,
    averageTurnaroundTime: sumTurnaround / n,
    averageWaitingTime: sumWaiting / n,
    totalAverageTime: (sumCompletion + sumTurnaround + sumWaiting) / (3 * n),
  }
}

// ============== COMPONENTS ==============

function GanttChart({ segments, total, unitWidth }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center overflow-x-auto pb-2">
        {segments.map((seg, i) => (
          <div
            key={i}
            style={{
              width: `${(seg.end - seg.start) * unitWidth}px`,
              backgroundColor: seg.color,
            }}
            className="h-16 flex flex-col items-center justify-center text-xs font-medium border-r border-white relative"
          >
            <div className="font-semibold text-white">{seg.label}</div>
            <div className="text-[10px] text-white opacity-90">
              {seg.start} - {seg.end}
            </div>
            <div className="text-[10px] text-white opacity-75">
              ({seg.end - seg.start})
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center overflow-x-auto text-xs opacity-70">
        {segments.map((seg, i) => (
          <div
            key={i}
            style={{ width: `${(seg.end - seg.start) * unitWidth}px` }}
            className="relative h-4"
          >
            <div className="absolute left-0 top-0 h-2 w-px bg-gray-400"></div>
            <span className="absolute left-0 top-2 text-[11px] font-medium">{seg.start}</span>
            {i === segments.length - 1 && (
              <>
                <div className="absolute right-0 top-0 h-2 w-px bg-gray-400"></div>
                <span className="absolute right-0 top-2 text-[11px] font-medium">{seg.end}</span>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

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

function SchedulerResults({ result, unitWidth }) {
  if (!result) return null
  
  const aggregates = result.aggregates
  const rows = result.processes || []
  const timeline = result.timeline || []
  const total = result.aggregates?.makespan || 0
  const pids = Array.from(new Set(timeline.filter((s) => s.pid !== "IDLE").map((s) => s.pid)))
  
  const palette = [
    "#3b82f6",
    "#10b981", 
    "#f59e0b",
    "#ef4444",
    "#8b5cf6",
  ]
  
  const colorOf = (pid) =>
    pid === "IDLE"
      ? "#94a3b8"
      : palette[pids.indexOf(pid) % palette.length]

  const segments = timeline.map((s) => ({
    label: s.pid,
    start: s.start,
    end: s.end,
    color: colorOf(s.pid),
  }))

  return (
    <>
      <section aria-labelledby="gantt-title" className="flex flex-col gap-3">
        <h3 id="gantt-title" className="text-sm font-medium">
          Gantt Chart
        </h3>
        <GanttChart segments={segments} total={total} unitWidth={unitWidth} />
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
  )
}

export default function CPUScheduler() {
  const [processesFCFS, setProcessesFCFS] = React.useState([
    { pid: "P1", arrivalTime: 0, burstTime: 5 },
    { pid: "P2", arrivalTime: 2, burstTime: 3 },
    { pid: "P3", arrivalTime: 4, burstTime: 2 },
  ])

  const [processesSJF, setProcessesSJF] = React.useState([
    { pid: "P1", arrivalTime: 0, burstTime: 7 },
    { pid: "P2", arrivalTime: 2, burstTime: 4 },
    { pid: "P3", arrivalTime: 4, burstTime: 1 },
    { pid: "P4", arrivalTime: 5, burstTime: 4 },
  ])

  const [resultFCFS, setResultFCFS] = React.useState(null)
  const [resultSJF, setResultSJF] = React.useState(null)
  const [unitWidthFCFS, setUnitWidthFCFS] = React.useState(40)
  const [unitWidthSJF, setUnitWidthSJF] = React.useState(40)
  const [sjfMode, setSjfMode] = React.useState("non-preemptive")

  function updateProcessFCFS(idx, next) {
    const copy = processesFCFS.slice()
    copy[idx] = next
    setProcessesFCFS(copy)
  }

  function removeProcessFCFS(idx) {
    const copy = processesFCFS.slice()
    copy.splice(idx, 1)
    setProcessesFCFS(copy)
  }

  function addProcessFCFS() {
    const nextIndex = processesFCFS.length + 1
    setProcessesFCFS([...processesFCFS, { pid: `P${nextIndex}`, arrivalTime: 0, burstTime: 1 }])
  }

  function runFCFS() {
    const data = scheduleFCFS(processesFCFS)
    setResultFCFS(data)
  }

  function updateProcessSJF(idx, next) {
    const copy = processesSJF.slice()
    copy[idx] = next
    setProcessesSJF(copy)
  }

  function removeProcessSJF(idx) {
    const copy = processesSJF.slice()
    copy.splice(idx, 1)
    setProcessesSJF(copy)
  }

  function addProcessSJF() {
    const nextIndex = processesSJF.length + 1
    setProcessesSJF([...processesSJF, { pid: `P${nextIndex}`, arrivalTime: 0, burstTime: 1 }])
  }

  function runSJF() {
    const data = scheduleSJF(processesSJF, sjfMode === "preemptive")
    setResultSJF(data)
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-balance">CPU Scheduling (FCFS) with Gantt Chart</CardTitle>
          <CardDescription className="text-pretty">
            Enter processes with Arrival Time and Burst Time. Run FCFS to see the Gantt chart and computed metrics: completion time, waiting time, turnaround time, plus averages.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium">Processes</h3>
              <div className="flex items-center gap-2">
                <Label htmlFor="unitWidthFCFS" className="text-xs">
                  Time unit width (px)
                </Label>
                <Input
                  id="unitWidthFCFS"
                  type="number"
                  min={10}
                  max={120}
                  value={unitWidthFCFS}
                  onChange={(e) => setUnitWidthFCFS(Number(e.target.value) || 40)}
                  className="w-28"
                />
                <Button type="button" variant="secondary" onClick={addProcessFCFS}>
                  Add Process
                </Button>
                <Button type="button" onClick={runFCFS}>Run FCFS</Button>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              {processesFCFS.map((p, idx) => (
                <ProcessRow key={idx} idx={idx} proc={p} onChange={updateProcessFCFS} onRemove={removeProcessFCFS} />
              ))}
            </div>
          </div>

          <SchedulerResults result={resultFCFS} unitWidth={unitWidthFCFS} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-balance">CPU Scheduling (SJF) with Gantt Chart</CardTitle>
          <CardDescription className="text-pretty">
            Shortest Job First scheduling - Select preemptive or non-preemptive mode. Run SJF to see the Gantt chart and computed metrics: completion time, waiting time, turnaround time, plus averages.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <Label>SJF Mode:</Label>
            <Tabs value={sjfMode} onValueChange={setSjfMode}>
              <TabsList>
                <TabsTrigger value="non-preemptive">Non-Preemptive</TabsTrigger>
                <TabsTrigger value="preemptive">Preemptive (SRTF)</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium">Processes</h3>
              <div className="flex items-center gap-2">
                <Label htmlFor="unitWidthSJF" className="text-xs">
                  Time unit width (px)
                </Label>
                <Input
                  id="unitWidthSJF"
                  type="number"
                  min={10}
                  max={120}
                  value={unitWidthSJF}
                  onChange={(e) => setUnitWidthSJF(Number(e.target.value) || 40)}
                  className="w-28"
                />
                <Button type="button" variant="secondary" onClick={addProcessSJF}>
                  Add Process
                </Button>
                <Button type="button" onClick={runSJF}>Run SJF</Button>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              {processesSJF.map((p, idx) => (
                <ProcessRow key={idx} idx={idx} proc={p} onChange={updateProcessSJF} onRemove={removeProcessSJF} />
              ))}
            </div>
          </div>

          <SchedulerResults result={resultSJF} unitWidth={unitWidthSJF} />
        </CardContent>
      </Card>
    </div>
  )
}