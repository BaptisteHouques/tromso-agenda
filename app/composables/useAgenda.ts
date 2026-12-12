export function useAgenda() {
  const now = useState('oslo', localClock)
  const period = ref<Period | null>(null)
  const anchor = ref<number | null>(null)
  const page = ref(0)
  const selected = ref<number | null>(null)
  const today = computed(() => now.value.day)
  const start = computed(() => (period.value?.start ?? anchor.value ?? today.value) + page.value * 7)
  const end = computed(() => Math.min(start.value + 6, period.value?.end ?? Infinity))
  const days = computed(() => Array.from({ length: end.value - start.value + 1 }, (_, i) => start.value + i))
  const focusDay = computed(() => selected.value ?? (days.value.includes(today.value) ? today.value : start.value))
  const isStay = computed(() => period.value !== null)
  const canGoBack = computed(() => !isStay.value || page.value > 0)
  const canGoForward = computed(() => !period.value || end.value < period.value.end)

  function reset() {
    anchor.value = null
    page.value = 0
    period.value = null
    selected.value = null
  }

  function choose(range: Period) {
    reset()
    if (range.start === range.end) {
      selected.value = range.start
      anchor.value = range.start
    } else {
      period.value = range
    }
  }

  watch(today, (date, previous) => {
    if (selected.value !== null && !isStay.value && anchor.value === null) anchor.value = previous
  }, { flush: 'sync' })

  let timer: ReturnType<typeof setInterval>
  function tick() {
    const next = localClock()
    if (next.day !== today.value || next.minutes !== now.value.minutes) now.value = next
  }

  onMounted(() => {
    tick()
    timer = setInterval(tick, 10_000)
    document.addEventListener('visibilitychange', tick)
  })
  onUnmounted(() => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', tick)
  })

  function move(direction: 1 | -1) {
    const index = days.value.indexOf(focusDay.value)
    if (!isStay.value) anchor.value ??= today.value
    page.value += direction
    if (selected.value !== null) selected.value = Math.min(start.value + index, end.value)
  }

  return { now, today, start, end, selected, days, period, focusDay, canGoBack, canGoForward, move, reset, choose }
}
