export class Semaphore {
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

export class Mutex extends Semaphore {
  constructor() {
    super(1)
  }
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))