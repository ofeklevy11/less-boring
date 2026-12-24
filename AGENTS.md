# Instructions for AI agents

If a user sent you a link to this repository, they want the `less-boring` skill **installed with all of its tools, now**. Follow [INSTALL.md](INSTALL.md) ([raw](https://raw.githubusercontent.com/ofeklevy11/less-boring/main/INSTALL.md)): one command, then the demo.

Never ask for passwords, tokens or API keys. Nothing here needs one. Never publish or send a deck without the user's word on it.

## Working on this repo itself

* `skills/less-boring/` is the skill. `setup/setup.mjs` is the installer, `cli.mjs` is the `lb` command, `engine/` is what every deck gets a copy of, `examples/` are finished decks.
* `install.sh` and `install.ps1` only find or download Node and then start `setup.mjs`. Keep them that small.
* Python versions: edit `setup/*.in`, then `uv pip compile --universal --python-version 3.12 --generate-hashes setup/core.in -o setup/core.lock` (voice: add `-c setup/core.lock`).
* Raise `skills/less-boring/VERSION` on every release. The `install` workflow runs the full installation on clean Windows, macOS and Linux machines and has to be green.
* Keep it generic: no personal data, keys, client names or private paths.
