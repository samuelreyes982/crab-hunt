# crab-hunt

Duck Hunt-style fidget game that pops up while Claude Code is thinking and disappears when the response arrives.

The Claude crab plays the role of the Duck Hunt dog: pops up from the grass holding bugs you've squashed, laughs when bugs escape. Your mouse is the crosshair. Click to shoot the robot virus bugs. Score is session-only — each new "wait" starts fresh.

## Setup

```bash
npm install
npm start
```

The Electron app starts hidden and listens on `localhost:43117` for show/hide signals.

Test it manually:
```bash
curl localhost:43117/show   # window appears, game starts
curl localhost:43117/hide   # soft fade with "squashed N while you waited" tally
```

## Wire it into Claude Code

Add to `~/.claude/settings.json`:

```json
{
  "hooks": {
    "UserPromptSubmit": [
      {
        "hooks": [
          { "type": "command", "command": "curl -s -X POST --data-binary @- localhost:43117/show >/dev/null 2>&1 &" }
        ]
      }
    ],
    "Stop": [
      {
        "hooks": [
          { "type": "command", "command": "curl -s localhost:43117/hide >/dev/null 2>&1 &" }
        ]
      }
    ]
  }
}
```

The `UserPromptSubmit` hook pipes its JSON payload (which contains your prompt text) into the POST body so the game can show it as a banner — keeps you anchored on what you asked while you wait. The server falls back gracefully if no body is sent.

Then keep `npm start` running in a terminal (or set it to launch on login). Each prompt → game appears with banner. Each response → game fades.

## Standalone preview

Open `index.html` in a browser to play without Electron. Keyboard:
- `s` — start/reset game
- `h` — trigger the hide/fade animation
