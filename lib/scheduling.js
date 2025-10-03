// Utility: safe number parse
function toNum(v) {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

// FCFS scheduling with idle gaps, computing metrics and timeline
export function scheduleFCFS(inputProcesses = []) {
  // Normalize and shallow-copy input
  const processes = inputProcesses
    .map((p, i) => ({
      pid: p.pid || `P${i + 1}`,
      arrivalTime: Math.max(0, toNum(p.arrivalTime)),
      burstTime: Math.max(0, toNum(p.burstTime)),
    }))
    // stable sort by arrivalTime then by input order
    .sort((a, b) => a.arrivalTime - b.arrivalTime || 0)

  let currentTime = 0
  const timeline = [] // [{ pid, start, end }]
  const metricsByPid = {} // pid -> { startTime, completionTime, waitingTime, turnaroundTime, responseTime }

  for (const p of processes) {
    const start = Math.max(currentTime, p.arrivalTime)

    // insert idle segment if CPU is idle
    if (start > currentTime) {
      timeline.push({ pid: "IDLE", start: currentTime, end: start })
    }

    const end = start + p.burstTime

    // execution segment
    timeline.push({ pid: p.pid, start, end })

    const completionTime = end
    const turnaroundTime = completionTime - p.arrivalTime
    const waitingTime = turnaroundTime - p.burstTime
    const responseTime = start - p.arrivalTime // same as waiting in FCFS

    metricsByPid[p.pid] = {
      pid: p.pid,
      arrivalTime: p.arrivalTime,
      burstTime: p.burstTime,
      startTime: start,
      completionTime,
      waitingTime,
      turnaroundTime,
      responseTime,
    }

    currentTime = end
  }

  // aggregates
  const finished = processes.map((p) => metricsByPid[p.pid])
  const n = finished.length || 1
  const sum = (arr, key) => arr.reduce((acc, x) => acc + (toNum(x[key]) || 0), 0)

  const makespan = timeline.length ? timeline[timeline.length - 1].end : 0
  const averageCompletionTime = sum(finished, "completionTime") / n
  const averageTurnaroundTime = sum(finished, "turnaroundTime") / n
  const averageWaitingTime = sum(finished, "waitingTime") / n

  // "total average time" defined as mean of the three key averages
  const totalAverageTime = (averageCompletionTime + averageTurnaroundTime + averageWaitingTime) / 3

  return {
    timeline, // Gantt segments (includes IDLE)
    processes: finished, // per-process metrics
    aggregates: {
      processCount: finished.length,
      makespan,
      averageCompletionTime,
      averageTurnaroundTime,
      averageWaitingTime,
      totalAverageTime,
    },
  }
}
