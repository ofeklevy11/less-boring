# Tests

`run.mjs` uses a finished installation the way a person does: a new deck, pictures, a film, the checks of the example deck, a spoken recording that becomes text, a second installation, an update.

```bash
node tests/run.mjs                          # the installation of this user
node tests/run.mjs --clean <empty folder>   # install first, for a made up user who has nothing on the computer
```

Every push runs it on new computers of GitHub (Windows, Mac with Apple chip, Mac with Intel chip, Linux), after installing with the same one line command that people use: `.github/workflows/install.yml`.

The last results are in [results](results).
