# opencode-query-timer

An [OpenCode](https://opencode.ai) TUI plugin that shows how long the current query has been running, right in the prompt footer status row.

While a query is running it renders e.g. `⏱ 42s`, `⏱ 3m12s`, `⏱ 1h05m`; nothing is rendered when idle.

## Install

Copy this directory into your OpenCode global config as a plugin:

```sh
mkdir -p ~/.config/opencode/plugins/query-timer
cp tui.tsx ~/.config/opencode/plugins/query-timer/
```

OpenCode discovers it automatically as the `tui` part of the plugin directory — no config entry needed.

If it ever fails to load, register the directory explicitly in `cli.json`:

```json
{
  "plugins": ["~/.config/opencode/plugins/query-timer"]
}
```

Never do both — that would double-load and render twice.

## Behavior

- **Per-session**: keyed off the slot's reactive `sessionID` input, so switching tabs never mixes up timers between sessions.
- **No idle cost**: the 1s interval only exists while a query is running, and is cleared on idle, session switch, slot disposal, and plugin hot reload.

## Known limitation

If the TUI starts (or this plugin hot-reloads) while a query is already running, elapsed seeds at mount time rather than the true start time. The status signal flips within milliseconds of the server event, so in normal use the seed is accurate.

## Disclaimer

This code was generated with the Qwen4 model, via [OpenCode](https://opencode.ai).