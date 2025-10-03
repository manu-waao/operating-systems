"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { Mutex, sleep } from "./semaphore"

export function DiningPhilosophers() {
  const n = 5
  const [states, setStates] = useState(Array(n).fill("thinking"))
  const [running, setRunning] = useState(false)
  const [naive, setNaive] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [deadlockDetected, setDeadlockDetected] = useState(false)
  const [stats, setStats] = useState({
    thinking: Array(n).fill(0),
    hungry: Array(n).fill(0),
    eating: Array(n).fill(0)
  })
  
  const stopRef = useRef(false)
  const forks = useRef([])
  const philosopherRefs = useRef([])
  const deadlockTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      stopRef.current = true
      if (deadlockTimerRef.current) {
        clearTimeout(deadlockTimerRef.current)
      }
    }
  }, [])

  const left = useCallback((i) => i, [])
  const right = useCallback((i) => (i + 1) % n, [n])

  const detectDeadlock = useCallback(() => {
    if (deadlockTimerRef.current) {
      clearTimeout(deadlockTimerRef.current)
    }
    
    deadlockTimerRef.current = setTimeout(() => {
      setStates(current => {
        const allHungry = current.every(s => s === "hungry")
        if (allHungry && naive && running) {
          setDeadlockDetected(true)
        }
        return current
      })
    }, 3000)
  }, [naive, running])

  const updateState = useCallback((i, state) => {
    setStates(s => {
      const copy = [...s]
      copy[i] = state
      return copy
    })
    
    setStats(prev => ({
      ...prev,
      [state]: prev[state].map((count, idx) => idx === i ? count + 1 : count)
    }))

    if (state === "hungry" && naive) {
      detectDeadlock()
    }
  }, [naive, detectDeadlock])

  const start = useCallback(() => {
    if (running) return
    
    stopRef.current = false
    setRunning(true)
    setDeadlockDetected(false)
    setStats({
      thinking: Array(n).fill(0),
      hungry: Array(n).fill(0),
      eating: Array(n).fill(0)
    })
    
    forks.current = Array.from({ length: n }, () => new Mutex())
    setStates(Array(n).fill("thinking"))
    
    philosopherRefs.current = []
    for (let i = 0; i < n; i++) {
      philosopherRefs.current.push(runPhilosopher(i))
    }
  }, [running, n])

  const stop = useCallback(() => {
    stopRef.current = true
    setRunning(false)
    setDeadlockDetected(false)
    
    if (deadlockTimerRef.current) {
      clearTimeout(deadlockTimerRef.current)
    }
    
    setTimeout(() => {
      setStates(Array(n).fill("thinking"))
    }, 100)
  }, [n])

  const reset = useCallback(() => {
    stop()
    setTimeout(() => {
      setStats({
        thinking: Array(n).fill(0),
        hungry: Array(n).fill(0),
        eating: Array(n).fill(0)
      })
    }, 150)
  }, [stop, n])

  async function runPhilosopher(i) {
    const thinkTime = () => (400 + Math.random() * 600) / speed
    const eatTime = () => (400 + Math.random() * 600) / speed
    
    while (!stopRef.current) {
      // Thinking
      updateState(i, "thinking")
      await sleep(thinkTime())

      if (stopRef.current) break

      // Hungry
      updateState(i, "hungry")

      try {
        if (naive) {
          // Naive: always left then right (can deadlock)
          const releaseL = await forks.current[left(i)].acquire()
          if (stopRef.current) {
            releaseL()
            break
          }
          
          const releaseR = await forks.current[right(i)].acquire()
          if (stopRef.current) {
            releaseR()
            releaseL()
            break
          }
          
          updateState(i, "eating")
          await sleep(eatTime())
          releaseR()
          releaseL()
        } else {
          // Asymmetric: last philosopher reverses order
          const first = i === n - 1 ? right(i) : left(i)
          const second = i === n - 1 ? left(i) : right(i)
          
          const release1 = await forks.current[first].acquire()
          if (stopRef.current) {
            release1()
            break
          }
          
          const release2 = await forks.current[second].acquire()
          if (stopRef.current) {
            release2()
            release1()
            break
          }
          
          updateState(i, "eating")
          await sleep(eatTime())
          release2()
          release1()
        }
      } catch (error) {
        console.error(`Philosopher ${i} error:`, error)
      }

      if (stopRef.current) break
      await sleep((200 + Math.random() * 400) / speed)
    }
  }

  const getStateIcon = (state) => {
    switch(state) {
      case "eating": return "E"
      case "hungry": return "H"
      default: return "T"
    }
  }

  const getTotalActions = (philIndex) => {
    return stats.thinking[philIndex] + stats.hungry[philIndex] + stats.eating[philIndex]
  }

  return (
    <section className="rounded-lg border bg-card p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold">Dining Philosophers Problem</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {naive 
              ? "Naive approach: All pick left fork first - potential deadlock" 
              : "Asymmetric solution: Last philosopher reverses order - no deadlock"}
          </p>
        </div>
        
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={naive}
                onChange={(e) => setNaive(e.target.checked)}
                disabled={running}
                className="rounded"
              />
              Naive Mode
            </label>
            
            <label className="flex items-center gap-2 text-sm">
              <span>Speed:</span>
              <input
                type="range"
                min="0.5"
                max="3"
                step="0.5"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                disabled={running}
                className="w-20"
              />
              <span className="w-8">{speed}x</span>
            </label>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={start}
              disabled={running}
              className="rounded-md bg-primary px-4 py-1.5 text-sm text-primary-foreground disabled:opacity-50 hover:opacity-90"
            >
              Start
            </button>
            <button
              onClick={stop}
              disabled={!running}
              className="rounded-md border px-4 py-1.5 text-sm disabled:opacity-50 hover:bg-accent"
            >
              Stop
            </button>
            <button
              onClick={reset}
              disabled={running}
              className="rounded-md border px-4 py-1.5 text-sm disabled:opacity-50 hover:bg-accent"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Deadlock Warning */}
      {deadlockDetected && (
        <div className="mt-4 rounded-md bg-destructive/10 border border-destructive/20 p-3">
          <p className="text-sm font-medium text-destructive">
            DEADLOCK DETECTED! All philosophers are stuck holding one fork.
          </p>
        </div>
      )}

      {/* Philosophers Grid */}
      <div className="mt-6 grid grid-cols-5 gap-3">
        {states.map((st, i) => (
          <div
            key={i}
            className={`relative flex flex-col items-center justify-center rounded-lg border-2 p-4 text-center transition-all duration-300 ${
              st === "eating"
                ? "border-green-500 bg-green-50 shadow-md scale-105"
                : st === "hungry"
                ? "border-yellow-500 bg-yellow-50"
                : "border-gray-300 bg-gray-50"
            }`}
          >
            <div className="text-2xl mb-2 font-bold">{getStateIcon(st)}</div>
            <div className="text-sm font-semibold">P{i}</div>
            <div className="text-xs mt-1 capitalize font-medium">{st}</div>
            {getTotalActions(i) > 0 && (
              <div className="text-xs text-muted-foreground mt-1">
                {stats.eating[i]} meals
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Info Section */}
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer font-medium hover:text-primary">
          How it works
        </summary>
        <div className="mt-2 space-y-2 text-muted-foreground">
          <p>• 5 philosophers sit at a round table with 5 forks between them</p>
          <p>• Each philosopher needs both left and right forks to eat</p>
          <p>• <strong>Naive:</strong> All pick left fork first → circular wait → deadlock</p>
          <p>• <strong>Asymmetric:</strong> P4 picks right fork first → breaks circular dependency</p>
        </div>
      </details>
    </section>
  )
}