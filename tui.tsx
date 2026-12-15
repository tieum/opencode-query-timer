// query-timer — elapsed-time indicator for the running query, shown in the TUI
// prompt footer status row.
//
// Discovered automatically by OpenCode as the `tui` part of this plugin
// directory (<global-config>/plugins/query-timer/tui.tsx). No cli.json entry
// needed; if it ever fails to load, register the directory explicitly:
//   "plugins": ["/Users/tieum/.config/opencode/plugins/query-timer"]
// in cli.json (never both — that would double-load and render twice).
//
// Behavior:
// - While the footer's session has a running query, renders e.g. "⏱ 42s",
//   "⏱ 3m12s", "⏱ 1h05m"; renders nothing when idle.
// - Per-session: keyed off the slot's reactive sessionID input, so switching
//   tabs never mixes up timers between sessions.
// - The 1s interval only exists while a query is running and is cleared on
//   idle, session switch, slot disposal, and plugin hot reload.
//
// Known limitation: if the TUI starts (or this plugin hot-reloads) while a
// query is already running, elapsed seeds at mount time rather than the true
// start time. The status signal flips within milliseconds of the server event,
// so in normal use the seed is accurate.

import { Plugin } from "@opencode/plugin/tui"
import { createEffect, createSignal, onCleanup } from "solid-js"

function formatElapsed(totalSeconds: number): string {
  if (totalSeconds < 60) return `${totalSeconds}s`
  const minutes = Math.floor(totalSeconds / 60)
  if (minutes < 60) {
    const seconds = totalSeconds % 60
    return `${minutes}m${String(seconds).padStart(2, "0")}s`
  }
  const hours = Math.floor(minutes / 60)
  return `${hours}h${String(minutes % 60).padStart(2, "0")}m`
}

export default Plugin.define({
  id: "query-timer",
  setup(context) {
    // The returned unregister function is the plugin cleanup. Signals, effects,
    // and the interval below live in the slot component's render scope and are
    // torn down with it (slot disposal / plugin disable / hot reload).
    return context.ui.slot({
      append: "prompt.footer.status",
      render: (input) => <QueryTimer context={context} input={input} />,
    })
  },
})

function QueryTimer(props) {
  const [elapsed, setElapsed] = createSignal(0)
  const [running, setRunning] = createSignal(false)

  // One effect owns all tracking: it re-runs when the sessionID changes or the
  // session's status flips (data.session.status is a reactive signal), and its
  // onCleanup clears the previous interval before each re-run.
  createEffect(() => {
    const sessionID = props.input.sessionID
    const isRunning =
      sessionID !== undefined && props.context.data.session.status(sessionID) === "running"

    setRunning(isRunning)
    if (!isRunning) {
      setElapsed(0)
      return
    }

    const startedAt = Date.now()
    setElapsed(0)
    const timer = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000))
    }, 1000)
    onCleanup(() => clearInterval(timer))
  })

  // Single template-string child keeps spacing unambiguous; empty string when
  // idle so the footer stays clean.
  return (
    <text fg={props.context.theme.text.muted}>
      {running() ? `⏱ ${formatElapsed(elapsed())}` : ""}
    </text>
  )
}