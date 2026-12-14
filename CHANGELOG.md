# Changelog

## Unreleased

### Breaking

- Command ids were misspelled (`satusbar`) and are now `start-statusbar-pomo`, `pause-statusbar-pomo` and `quit-statusbar-pomo`. Hotkeys move over automatically. **Commander buttons and macros, URI links and anything else that runs these commands by id must be set up again.** (#50)

### Fixed

- Quit timer command now has a valid icon (`timer-off`), so it shows up in Commander. (#50)
- Unpausing shows "Continuing pomodoro timer" / "Continuing break timer" instead of "Restarting". (#50)

### Changed

- Ribbon icon is now `timer` instead of `clock`. (#50)
- System notifications use the web `Notification` API instead of `electron.remote`, which Obsidian only keeps as a compatibility shim.
- Start pomodoro, Toggle timer pause and Quit timer no longer need an open pane to be available.
- Requires Obsidian 0.14.7 or later (was 0.9.12), the first with the `timer` and `timer-off` icons.
- Bumped the `obsidian` dev dependency, clearing the moment audit advisories. Build only. (#53)
