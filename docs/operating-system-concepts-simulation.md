# Operating System Concepts Simulation — Documentation

## Overview
This project is an interactive Next.js App Router application that demonstrates core Operating System concepts through visual, hands-on simulations:
- OS Basics (boot sequence, OS types, simple system call demos)
- CPU Scheduling (FCFS, non-preemptive SJF) with Gantt charts and metrics
- Real-Time Scheduling (RMS, EDF) with periodic task timelines and deadline misses
- Synchronization (Producer–Consumer, Dining Philosophers, Readers–Writers) using semaphores and mutexes

Tech stack and patterns:
- Next.js App Router with client components for simulations
- Tailwind CSS v4 and shadcn/ui primitives
- Theming via CSS variables (app/globals.css) with a cobalt/cyan palette
- Accessible, semantic UI with ARIA labels and keyboard-focus states

## App Structure
Routes:
- `/` (Home): Quick intro and navigation
- `/os-basics`: Boot process steps, OS types, and mock system call logger
- `/scheduling`: CPU Scheduling (FCFS & SJF) with editable process list and Gantt chart
- `/real-time`: Real-time scheduling (RMS & EDF) timeline with deadline misses and a threads concept demo
- `/synchronization`: Producer–Consumer, Dining Philosophers, Readers–Writers simulations

Primary components:
- components/navbar.jsx — Top navigation with active route highlighting
- components/gantt-chart.jsx — Generic timeline renderer for scheduling visualizations
- components/fcfs-sjf-scheduler.jsx — CPU scheduling simulation (FCFS, SJF)
- components/rms-edf-scheduler.jsx — Real-time scheduling (RMS, EDF) simulation
- components/threads-demo.jsx — Conceptual “user-level vs kernel-level threads” timing demo
- components/producer-consumer.jsx — Producer–Consumer with counting semaphores and mutex
- components/dining-philosophers.jsx — Asymmetric fork-pickup solution to avoid deadlock
- components/readers-writers.jsx — Readers preference with readerCount mutex + writers’ semaphore
- components/semaphore.ts — Semaphore, Mutex, and sleep helpers
- lib/utils.ts — cn utility (Tailwind merge)

## CPU Scheduling
Page: app/scheduling/page.jsx
Component: components/fcfs-sjf-scheduler.jsx
- Inputs: processes with id, arrival time, and burst time
- Algorithms:
  - FCFS: Executes in order of arrival, with CPU idling until the next process arrives if needed
  - SJF (non-preemptive): Among ready processes, picks the shortest burst; idles or jumps to next arrival if no process is ready
- Visualization: Gantt chart rendered by components/gantt-chart.jsx
- Metrics (for each process i):
  - Waiting time: **$$W_i = \text{start}_i - \text{arrival}_i$$**
  - Turnaround time: **$$T_i = \text{finish}_i - \text{arrival}_i$$**
  - Averages: **$$\overline{W} = \frac{1}{n}\sum_i W_i,\quad \overline{T} = \frac{1}{n}\sum_i T_i$$**

Data flow:
- Local component state holds the process list and selected algorithm
- useMemo recalculates schedule and metrics when inputs change
- GanttChart consumes segments = [{ label, start, end, color }], total = total time

## Real-Time Scheduling
Page: app/real-time/page.jsx
Component: components/rms-edf-scheduler.jsx
- Inputs: periodic tasks with execution time C and period T
- Simulation horizon: LCM of periods (capped at 60 for readability)
- RMS policy: Highest priority = smallest period
- EDF policy: Highest priority = nearest absolute deadline
- Deadline misses: Counted if a job still has remaining time at its deadline
- Visualization: Gantt chart per time unit across the hyperperiod

Useful theory:
- RMS utilization bound (sufficient condition for schedulability):
  - **$$U=\sum_{i=1}^{n}\frac{C_i}{T_i}\le n\left(2^{1/n}-1\right)$$**
- EDF (with independent periodic tasks, deadlines = periods) schedulable if:
  - **$$U=\sum_{i=1}^{n}\frac{C_i}{T_i}\le 1$$**

Threads Demo (components/threads-demo.jsx):
- Conceptual illustration using timers that both pause under a busy-wait, highlighting main-thread blocking effects

## Synchronization
Helpers: components/semaphore.ts
- Semaphore: counts available permits; acquire returns a release function; queued attempts wake FIFO
- Mutex: semaphore with capacity 1
- sleep: Promise-based delay utility

Producer–Consumer (components/producer-consumer.jsx):
- Buffer capacity N with counting semaphores:
  - empty: initially N; decremented by producers before enqueue; released by consumers after dequeue
  - full: initially 0; decremented by consumers before dequeue; released by producers after enqueue
  - mutex: guards critical section on buffer
- “Unsafe” mode disables semaphores to demonstrate race conditions

Dining Philosophers (components/dining-philosophers.jsx):
- Naive mode (always left then right) can deadlock
- Asymmetric solution: last philosopher picks up right first, breaking circular wait

Readers–Writers (components/readers-writers.jsx):
- Readers share the resource; writers need exclusive access
- readerCount guarded by mutex; first reader acquires writeLock; last reader releases it
- Writers acquire writeLock for exclusive section

## UI & Theming
Global styles: app/globals.css
- Color tokens (cobalt primary with cyan accent, accessible neutrals)
- Chart palette: five analogous blue/teal hues
- Tailwind v4 theme tokens mapped to CSS variables
- Fonts: Geist Sans and Mono registered in layout, used via font utility classes

Accessibility:
- ARIA labels for buttons/links and role="img" or aria-label for charts
- Focus-visible ring tokens and semantic HTML
- Tables and lists marked up for screen readers

## Extending the Project
- CPU Scheduling: Add Priority, Round Robin (quantum), Preemptive SJF (SRTF), add response time:
  - **$$R_i = \text{first\_run}_i - \text{arrival}_i$$**
- Real-Time: Add sporadic/aperiodic jobs, blocking times, fixed/relative deadlines
- Synchronization: Add barriers, monitors, or lock-free queues; showcase deadlock detection/avoidance (Banker’s Algorithm)
- Disk Scheduling: FCFS, SSTF, SCAN/LOOK simulations with head movement plot

## Known Limitations
- Simulations are educational, not optimized for large datasets
- JS runs on a single thread; “threads” demo is conceptual
- Real-time simulation uses discrete steps per time unit and a capped hyperperiod

## File Reference
Pages:
- app/page.jsx — Home
- app/os-basics/page.jsx — OS basics: boot steps, types, syscalls
- app/scheduling/page.jsx — CPU scheduling page
- app/real-time/page.jsx — Real-time scheduling page
- app/synchronization/page.jsx — Synchronization demos

Core components:
- components/gantt-chart.jsx — Timeline renderer
- components/fcfs-sjf-scheduler.jsx — FCFS/SJF simulation
- components/rms-edf-scheduler.jsx — RMS/EDF simulation
- components/threads-demo.jsx — Timers/blocking demo
- components/producer-consumer.jsx — Producer–Consumer
- components/dining-philosophers.jsx — Dining Philosophers
- components/readers-writers.jsx — Readers–Writers
- components/semaphore.ts — Semaphore/Mutex/sleep utilities
- components/navbar.jsx — Top navigation
- app/globals.css — Theme tokens & Tailwind v4 setup
- lib/utils.ts — cn helper

## Using and Deploying
- Preview and publish via the v0 “Preview” and “Publish” flows
- To install locally or elsewhere, use the v0 GitHub export or ZIP download, and prefer the shadcn UI setup via its CLI when prompted by v0
