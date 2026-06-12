# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Status

This project is currently empty — no source code, build configuration, or dependencies exist yet.
Once the project is scaffolded, update this file with:

- **Commands**: how to build, run, test (including a single test), and lint.
- **Architecture**: the big-picture structure that spans multiple files and isn't obvious from a quick directory scan.

## Repository note

The git repository for this directory is rooted at the user's **home directory**
(`/Users/waelboussabat`), not at this project folder. This appears to be an accidental
`git init` in `$HOME` — it tracks an unrelated, now-deleted project (`operate/`,
`evaluate.py`) and exposes sensitive files (`.ssh/`, `.gnupg/`, `Passwords.kdbx`) as
untracked. Before committing anything, initialize a dedicated git repo inside this
project folder so commits don't accidentally capture home-directory contents.
