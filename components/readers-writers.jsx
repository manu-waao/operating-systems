"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { Mutex, Semaphore, sleep } from "./semaphore"

export function ReadersWriters() {
  const [running, setRunning] = useState(false)
  const [readerCount, setReaderCount] = useState(0)
  const [activeReaders, setActiveReaders] = useState([])
  const [activeWriter, setActiveWriter] = useState(null)
  const [log, setLog] = useState([])
  const [stats, setStats] = useState({ reads: 0, writes: 0 })
  
  const t0 = useRef(performance.now())
  const stopRef = useRef(false)
  const readerCountRef = useRef(0)

  // Synchronization primitives
  const mutex = useRef(new Mutex()) // protects readerCount
  const writeLock = useRef(new Semaphore(1)) // writers' exclusive access

  useEffect(() => {
    return () => {
      stopRef.current = true
    }
  }, [])

  const addLog = useCallback((msg) => {
    const dt = (performance.now() - t0.current) / 1000
    setLog((l) => [...l.slice(-25), { t: dt, msg }])
  }, [])

  const start = useCallback(() => {
    if (running) return
    
    stopRef.current = false
    setRunning(true)
    t0.current = performance.now()
    setLog([])
    setStats({ reads: 0, writes: 0 })
    setReaderCount(0)
    setActiveReaders([])
    setActiveWriter(null)
    readerCountRef.current = 0
    
    // Reinitialize synchronization primitives
    mutex.current = new Mutex()
    writeLock.current = new Semaphore(1)
    
    // Spawn multiple readers and writers
    spawnReader(1)
    spawnReader(2)
    spawnReader(3)
    spawnWriter(1)
    spawnWriter(2)
  }, [running])

  const stop = useCallback(() => {
    stopRef.current = true
    setRunning(false)
    setActiveReaders([])
    setActiveWriter(null)
  }, [])

  const reset = useCallback(() => {
    stop()
    setTimeout(() => {
      setLog([])
      setStats({ reads: 0, writes: 0 })
      setReaderCount(0)
      readerCountRef.current = 0
    }, 100)
  }, [stop])

  async function spawnReader(id) {
    while (!stopRef.current) {
      // Wait before attempting to read
      await sleep(300 + Math.random() * 700)
      
      if (stopRef.current) break

      // Entry section
      const releaseM = await mutex.current.acquire()
      if (stopRef.current) {
        releaseM()
        break
      }
      
      readerCountRef.current++
      setReaderCount(readerCountRef.current)
      
      // First reader locks out writers
      if (readerCountRef.current === 1) {
        releaseM()
        const releaseW = await writeLock.current.acquire()
        if (stopRef.current) {
          releaseW()
          break
        }
        // Store the write lock release function
        writeLock.current.writerRelease = releaseW
      } else {
        releaseM()
      }

      // Reading section
      setActiveReaders(prev => [...prev, id])
      addLog(`R${id} started reading (total readers: ${readerCountRef.current})`)
      setStats(prev => ({ ...prev, reads: prev.reads + 1 }))
      
      await sleep(400 + Math.random() * 800)
      
      if (stopRef.current) {
        setActiveReaders(prev => prev.filter(r => r !== id))
        break
      }

      // Exit section
      setActiveReaders(prev => prev.filter(r => r !== id))
      addLog(`R${id} finished reading`)
      
      const releaseM2 = await mutex.current.acquire()
      readerCountRef.current--
      setReaderCount(readerCountRef.current)
      
      // Last reader unlocks writers
      if (readerCountRef.current === 0 && writeLock.current.writerRelease) {
        writeLock.current.writerRelease()
        writeLock.current.writerRelease = null
      }
      releaseM2()

      if (stopRef.current) break
    }
  }

  async function spawnWriter(id) {
    while (!stopRef.current) {
      // Wait before attempting to write
      await sleep(1000 + Math.random() * 1500)
      
      if (stopRef.current) break

      // Acquire exclusive access
      addLog(`W${id} waiting to write...`)
      const releaseW = await writeLock.current.acquire()
      
      if (stopRef.current) {
        releaseW()
        break
      }

      // Writing section
      setActiveWriter(id)
      addLog(`W${id} started writing (exclusive access)`)
      setStats(prev => ({ ...prev, writes: prev.writes + 1 }))
      
      await sleep(600 + Math.random() * 800)
      
      setActiveWriter(null)
      addLog(`W${id} finished writing`)
      releaseW()

      if (stopRef.current) break
    }
  }

  return (
    <section className="rounded-lg border bg-card p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Readers-Writers Problem</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Multiple readers can access simultaneously, writers require exclusive access
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={start}
            disabled={running}
            className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50 hover:opacity-90"
          >
            Start
          </button>
          <button
            onClick={stop}
            disabled={!running}
            className="rounded-md border px-4 py-2 text-sm disabled:opacity-50 hover:bg-accent"
          >
            Stop
          </button>
          <button
            onClick={reset}
            disabled={running}
            className="rounded-md border px-4 py-2 text-sm disabled:opacity-50 hover:bg-accent"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Status Grid */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Active Readers */}
        <div className="rounded-lg border-2 border-blue-300 bg-blue-50 p-4">
          <div className="text-sm font-semibold text-blue-900">Active Readers</div>
          <div className="mt-2 text-4xl font-bold font-mono text-blue-700">
            {readerCount}
          </div>
          <div className="mt-2 text-xs text-blue-600">
            {activeReaders.length > 0 ? `Reading: ${activeReaders.map(id => `R${id}`).join(', ')}` : 'None'}
          </div>
        </div>

        {/* Active Writer */}
        <div className={`rounded-lg border-2 p-4 ${
          activeWriter 
            ? 'border-purple-300 bg-purple-50' 
            : 'border-gray-300 bg-gray-50'
        }`}>
          <div className={`text-sm font-semibold ${
            activeWriter ? 'text-purple-900' : 'text-gray-700'
          }`}>
            Active Writer
          </div>
          <div className={`mt-2 text-4xl font-bold font-mono ${
            activeWriter ? 'text-purple-700' : 'text-gray-400'
          }`}>
            {activeWriter ? `W${activeWriter}` : '—'}
          </div>
          <div className={`mt-2 text-xs ${
            activeWriter ? 'text-purple-600' : 'text-gray-500'
          }`}>
            {activeWriter ? 'Writing (exclusive)' : 'No active writer'}
          </div>
        </div>

        {/* Statistics */}
        <div className="rounded-lg border-2 border-green-300 bg-green-50 p-4">
          <div className="text-sm font-semibold text-green-900">Statistics</div>
          <div className="mt-2 space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-green-700">Total Reads:</span>
              <span className="font-mono font-semibold text-green-900">{stats.reads}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-green-700">Total Writes:</span>
              <span className="font-mono font-semibold text-green-900">{stats.writes}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Event Log */}
      <div className="mt-6 rounded-lg border p-4">
        <div className="text-sm font-semibold mb-3">Event Log</div>
        <div className="h-64 overflow-auto bg-muted/30 rounded p-3">
          {log.length === 0 ? (
            <div className="text-sm text-muted-foreground text-center py-8">
              No events yet. Click Start to begin simulation.
            </div>
          ) : (
            <ul className="space-y-1">
              {log.map((e, i) => (
                <li 
                  key={i} 
                  className={`text-sm py-1 px-2 rounded ${
                    e.msg.includes('started reading') ? 'bg-blue-100' :
                    e.msg.includes('started writing') ? 'bg-purple-100' :
                    e.msg.includes('finished') ? 'bg-green-100' :
                    e.msg.includes('waiting') ? 'bg-yellow-100' :
                    ''
                  }`}
                >
                  <span className="font-mono text-xs text-muted-foreground mr-2">
                    {e.t.toFixed(2)}s
                  </span>
                  <span>{e.msg}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Info Section */}
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer font-medium hover:text-primary">
          How it works
        </summary>
        <div className="mt-2 space-y-2 text-muted-foreground">
          <p>• <strong>Readers:</strong> Multiple readers can access the resource simultaneously</p>
          <p>• <strong>Writers:</strong> Writers need exclusive access - no other readers or writers</p>
          <p>• <strong>Mutex:</strong> Protects the reader count variable from race conditions</p>
          <p>• <strong>Write Lock:</strong> First reader acquires it, last reader releases it</p>
          <p>• This implementation gives priority to readers (writer starvation possible)</p>
        </div>
      </details>
    </section>
  )
}