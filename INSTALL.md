# INSTALL (for AI agents)

**A user sent you this repo link? Install it for them now, from start to finish.** One command does everything. Do not install Node, Python or ffmpeg yourself, and do not go through the steps by hand.

## 1. Say one sentence

In the user's language: this installs the skill and all of its tools into their own user folder, about 3 GB, usually around 10 minutes, no admin password. Most of the size is a speech model that turns recordings into text on their own computer.

Works on Windows 10 or 11, macOS 14 or newer (Apple or Intel chip) and Linux.

If they are short on space or on a slow connection, offer `--no-voice` (about 1 GB). Everything works except turning recordings into text. It can be added later with `lb setup`.

## 2. Run one command, in the background

It takes longer than a normal command may run, so start it as a background task or with the longest timeout you have.

macOS, Linux, or Bash on Windows (Git Bash):

```bash
curl -fsSL https://raw.githubusercontent.com/ofeklevy11/less-boring/main/install.sh | sh
```

Windows PowerShell:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/ofeklevy11/less-boring/main/install.ps1 | iex"
```

Already cloned the repo? Run `sh install.sh` or `.\install.ps1` inside it.

Without the speech model: `curl -fsSL .../install.sh | sh -s -- --no-voice`, or set `$env:LESS_BORING_ARGS='--no-voice'` before the PowerShell line.

## 3. Read the last lines

* `READY`: done. It already built, drew and filmed real slides on this computer.
* `NOT COMPLETE` or `STOPPED`: the line above says what failed. Run the same command again. It continues from where it stopped. The full log is `~/.less-boring/install.log`.
* On Linux without root the browser may miss system libraries. Give the user this line to run: `sudo npx playwright install-deps chromium`.
* If your sandbox blocks the download or writing to the home folder, ask the user to approve the command, or give them the line to run in their own terminal. Do not work around the sandbox.

## 4. Show it

Run `"$HOME/.less-boring/bin/lb" demo` (PowerShell: `& "$HOME/.less-boring/bin/lb.cmd" demo`). A finished example deck opens in their browser. Then tell them: open a new chat and write `/less-boring` with what the talk is about, or attach a recording. In Codex the skill is `$less-boring`.

To build a deck right now, in this same chat, read `SKILL.md` in the installed folder (`lb where` prints it).

## What it puts where

| Folder | What |
|---|---|
| `~/.claude/skills/less-boring` | the skill, for Claude Code |
| `~/.agents/skills/less-boring` | the skill, for Codex, only when Codex is on the computer |
| `~/.less-boring` | private Node (only if theirs is missing or old), Python 3.12, test browser, ffmpeg, speech model, the `lb` command |
| `~/less-boring-decks` | the decks. another place: `--root <folder>` |

Nothing is added to PATH, no system setting changes, and their own Node and Python are not touched. A skill with the same name that was there before is saved in `~/.less-boring/backup`. Downloads come from nodejs.org, npm, PyPI, GitHub (uv), the Playwright browser servers and Hugging Face. Node, uv and every package are checked against hashes written in this repo.

## Later

| | |
|---|---|
| `lb update` | the newest version |
| `lb doctor` | test everything again |
| `lb setup` | repair, or add what was left out |
| `lb uninstall` | prints the folders to delete |
