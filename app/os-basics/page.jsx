"use client"

import { useMemo, useState } from "react"

const bootSteps = [
  {
    title: "1) Power On & Firmware",
    description: "CPU resets to a known address; firmware (BIOS/UEFI) performs POST and finds a bootable device.",
  },
  {
    title: "2) Bootloader",
    description: "Firmware loads the bootloader (e.g., GRUB) which locates the kernel and initramfs.",
  },
  {
    title: "3) Kernel Initialization",
    description: "Kernel sets up memory management, device drivers, process scheduler, and mounts root filesystem.",
  },
  {
    title: "4) Init System",
    description: "Init (systemd, SysVinit) starts essential services and targets run levels / units.",
  },
  {
    title: "5) User Space",
    description: "Login manager, shells, and applications start. The system is ready for interaction.",
  },
]

const osTypes = [
  { name: "Batch", notes: "Jobs processed in batches with minimal user interaction." },
  { name: "Time-Sharing (Multitasking)", notes: "CPU switches among users/processes for interactive use." },
  { name: "Real-Time", notes: "Hard/soft real-time guarantees for deadlines." },
  { name: "Distributed", notes: "Multiple nodes present a single system image." },
  { name: "Embedded", notes: "Resource-constrained systems with specialized kernels." },
]

export default function OSBasicsPage() {
  const [step, setStep] = useState(0)
  const [logs, setLogs] = useState([])
  const [pidSeq, setPidSeq] = useState(100)

  const now = () => Number((performance.now() / 1000).toFixed(2))

  function log(msg) {
    setLogs((l) => [...l.slice(-30), { ts: now(), msg }])
  }

  // Mock system call demos
  function forkProcess() {
    const pid = pidSeq + 1
    setPidSeq(pid)
    log(`process.create -> fork() => child PID ${pid}`)
  }

  function openFile() {
    log(`file.open -> open("/var/log/syslog", O_RDONLY) => fd 3`)
  }

  function readDevice() {
    log(`device.ioctl -> ioctl(fd=7, REQ=GET_STATUS) => OK`)
  }

  const stepPct = useMemo(() => ((step + 1) / bootSteps.length) * 100, [step])

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold">OS Basics, Types, and System Calls</h1>

      {/* Boot process */}
      <section className="mt-6 rounded-lg border bg-card p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Booting Process</h2>
          <div className="text-sm text-muted-foreground">
            Step {step + 1} / {bootSteps.length}
          </div>
        </div>
        <div className="mt-3 h-2 w-full rounded bg-secondary">
          <div
            className="h-2 rounded bg-primary"
            style={{ width: `${stepPct}%` }}
            aria-hidden
          />
        </div>
        <div className="mt-4 grid gap-3 md-cols-3">
          {bootSteps.map((s, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className={`rounded-md border p-3 text-left transition-colors ${
                step === i ? "bg-primary text-primary-foreground" : "hover-secondary"
              }`}
              aria-pressed={step === i}
            >
              <div className="font-medium">{s.title}</div>
              <div className="mt-1 text-sm opacity-90">{s.description}</div>
            </button>
          ))}
        </div>
      </section>

      {/* OS types */}
      <section className="mt-6 rounded-lg border bg-card p-4">
        <h2 className="text-lg font-medium">Types of Operating Systems</h2>
        <div className="mt-4 grid gap-3 md-cols-3">
          {osTypes.map((t) => (
            <div key={t.name} className="rounded-md border p-3">
              <div className="font-medium">{t.name}</div>
              <div className="mt-1 text-sm text-muted-foreground">{t.notes}</div>
            </div>
          ))}
        </div>
      </section>

      {/* System calls */}
      <section className="mt-6 rounded-lg border bg-card p-4">
        <h2 className="text-lg font-medium">System Calls Examples</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Try process, file, and device management system calls.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            onClick={forkProcess}
            className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
          >
            Process()
          </button>
          <button
            onClick={openFile}
            className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
          >
            File()
          </button>
          <button
            onClick={readDevice}
            className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
          >
            Device()
          </button>
        </div>
        <div className="mt-4">
          <div className="text-sm font-medium">Syscall Log</div>
          <ul className="mt-2 max-h-56 overflow-auto rounded-md border bg-background p-2 text-sm">
            {logs.map((l, i) => (
              <li key={i} className="border-b py-1 text-muted-foreground">
                <span className="font-mono text-xs">{l.ts.toFixed(2)}s</span> — {l.msg}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  )
}
