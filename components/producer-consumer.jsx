"use client"

import { useEffect, useRef, useState } from "react"

class Semaphore {
  constructor(initial) {
    this.value = initial
    this.queue = []
  }

  async acquire() {
    return new Promise((resolve) => {
      const attempt = () => {
        if (this.value > 0) {
          this.value -= 1
          resolve(() => this.release())
        } else {
          this.queue.push(attempt)
        }
      }
      attempt()
    })
  }

  release() {
    this.value += 1
    const next = this.queue.shift()
    if (next) {
      this.value -= 1
      next()
    }
  }

  get count() {
    return this.value
  }
}

class Mutex extends Semaphore {
  constructor() {
    super(1)
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

export function ProducerConsumer() {
  const capacity = 6
  const [buffer, setBuffer] = useState([])
  const [running, setRunning] = useState(false)
  const [unsafe, setUnsafe] = useState(false)
  const nextId = useRef(1)

  // semaphores
  const mutexRef = useRef(new Mutex())
  const emptyRef = useRef(new Semaphore(capacity))
  const fullRef = useRef(new Semaphore(0))
  const stopRef = useRef(false)

  useEffect(() => {
    return () => {
      stopRef.current = true
    }
  }, [])

  async function producerLoop() {
    while (!stopRef.current) {
      await sleep(400 + Math.random() * 600)
      const item = { id: nextId.current++ }

      if (!unsafe) {
        const releaseEmpty = await emptyRef.current.acquire()
        const releaseMutex = await mutexRef.current.acquire()
        setBuffer((b) => [...b, item])
        releaseMutex()
        const releaseFull = await fullRef.current.acquire()
        releaseFull()
      } else {
        // Unsafe mode: no semaphores, direct write
        setBuffer((b) => (b.length < capacity ? [...b, item] : b))
      }
    }
  }

  async function consumerLoop() {
    while (!stopRef.current) {
      await sleep(500 + Math.random() * 700)
      if (!unsafe) {
        const releaseFull = await fullRef.current.acquire()
        const releaseMutex = await mutexRef.current.acquire()
        setBuffer((b) => b.slice(1))
        releaseMutex()
        releaseFull()
      } else {
        setBuffer((b) => (b.length > 0 ? b.slice(1) : b))
      }
    }
  }

  const start = () => {
    if (running) return
    stopRef.current = false
    setRunning(true)
    producerLoop()
    consumerLoop()
  }

  const stop = () => {
    stopRef.current = true
    setRunning(false)
  }

  const reset = () => {
    stop()
    setBuffer([])
    nextId.current = 1
    mutexRef.current = new Mutex()
    emptyRef.current = new Semaphore(capacity)
    fullRef.current = new Semaphore(0)
  }

  return (
    <section className="rounded-lg border bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Producer–Consumer Problem</h3>
        <div className="flex items-center gap-2">
          <label className="text-sm flex items-center gap-1">
            <input
              className="h-4 w-4"
              type="checkbox"
              checked={unsafe}
              onChange={(e) => setUnsafe(e.target.checked)}
              disabled={running}
            />
            Unsafe mode
          </label>
          <button
            onClick={start}
            disabled={running}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Start
          </button>
          <button
            onClick={stop}
            disabled={!running}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Stop
          </button>
          <button
            onClick={reset}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
          >
            Reset
          </button>
        </div>
      </div>
      <p className="mt-2 text-sm text-gray-600">
        Buffer capacity: {capacity}. {unsafe ? 'Running without semaphore protection.' : 'Using empty/full semaphores and mutex for coordination.'}
      </p>
      <div className="mt-6 grid grid-cols-6 gap-3">
        {Array.from({ length: capacity }).map((_, i) => {
          const item = buffer[i]
          return (
            <div
              key={i}
              className={`flex h-20 items-center justify-center rounded-lg border-2 font-semibold transition-colors ${
                item 
                  ? "bg-blue-600 text-white border-blue-700" 
                  : "bg-gray-100 text-gray-400 border-gray-200"
              }`}
              aria-label={item ? `Item ${item.id}` : "Empty slot"}
            >
              {item ? `#${item.id}` : "—"}
            </div>
          )
        })}
      </div>
      <div className="mt-4 flex gap-6 text-sm text-gray-600">
        <span>Items in buffer: {buffer.length}/{capacity}</span>
        <span>Empty slots: {emptyRef.current.count}</span>
        <span>Full slots: {fullRef.current.count}</span>
      </div>
    </section>
  )
}