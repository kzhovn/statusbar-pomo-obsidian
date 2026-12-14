# Changelog

## Unreleased

### Breaking

- Command ids were misspelled (`satusbar`) and are now `start-statusbar-pomo`, `pause-statusbar-pomo` and `quit-statusbar-pomo`. **Hotkeys you assigned to Start pomodoro, Toggle timer pause or Quit timer are dropped; set them again in Settings → Hotkeys.** (#50)

### Fixed

- Quit timer command now has a valid icon (`timer-off`), so it shows up in Commander. (#50)
- Unpausing shows "Continuing pomodoro timer" / "Continuing break timer" instead of "Restarting". (#50)

### Changed

- Ribbon icon is now `timer` instead of `clock`. (#50)
- System notifications use the web `Notification` API instead of `electron.remote`, which Obsidian only keeps as a compatibility shim.
- Start pomodoro, Toggle timer pause and Quit timer no longer need an open pane to be available.
- Bumped the `obsidian` dev dependency, clearing the moment audit advisories. Build only. (#53)
