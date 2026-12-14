import { Plugin, TFile, moment } from 'obsidian';
import { PomoSettingTab, PomoSettings, DEFAULT_SETTINGS } from './settings';
import { Mode, Timer } from './timer';
import { getDailyNote, createDailyNote, getAllDailyNotes, getDailyNoteSettings } from 'obsidian-daily-notes-interface';


export default class PomoTimerPlugin extends Plugin {
	settings: PomoSettings;
	statusBar: HTMLElement;
	timer: Timer;

	async onload() {
		console.log('Loading status bar pomodoro timer');

		await this.loadSettings();
		this.addSettingTab(new PomoSettingTab(this.app, this));

		this.statusBar = this.addStatusBarItem();
		this.statusBar.addClass("statusbar-pomo");
		if (this.settings.logging === true) {
			this.openLogFileOnClick();
		}

		this.timer = new Timer(this);

		/*Adds icon to the left side bar which starts the pomo timer when clicked
		  if no timer is currently running, and otherwise quits current timer*/
		if (this.settings.ribbonIcon === true) {
			this.addRibbonIcon('timer', 'Start pomodoro', async () => {
				this.timer.onRibbonIconClick();
			});
		}

		/*Update status bar timer ever half second
		  Ideally should change so only updating when in timer mode
		  - regular conditional doesn't remove after quit, need unload*/
		this.registerInterval(window.setInterval(async () =>
			this.statusBar.setText(await this.timer.setStatusBarText()), 500));

		this.addCommand({
			id: 'start-statusbar-pomo',
			name: 'Start pomodoro',
			icon: 'play',
			callback: () => this.timer.startTimer(Mode.Pomo)
		});

		this.addCommand({
			id: 'pause-statusbar-pomo',
			name: 'Toggle timer pause',
			icon: 'pause',
			checkCallback: (checking: boolean) => {
				if (this.timer.mode !== Mode.NoTimer) {
					if (!checking) {
						this.timer.togglePause();
					}
					return true;
				}
				return false;
			}
		});

		this.addCommand({
			id: 'quit-statusbar-pomo',
			name: 'Quit timer',
			icon: 'timer-off',
			checkCallback: (checking: boolean) => {
				if (this.timer.mode !== Mode.NoTimer) {
					if (!checking) {
						this.timer.quitTimer();
					}
					return true;
				}
				return false;
			}
		});

		this.app.workspace.onLayoutReady(() => this.migrateHotkeys());
	}

	// Ids were misspelled 'satusbar' up to 0.1.15: move users' hotkeys to the fixed ids.
	// hotkeyManager is undocumented, so any failure just leaves the old hotkeys unbound.
	migrateHotkeys() {
		try {
			const hotkeys = (this.app as any).hotkeyManager;
			let moved = false;
			for (const cmd of ['start', 'pause', 'quit']) {
				const oldId = `${this.manifest.id}:${cmd}-satusbar-pomo`;
				const newId = `${this.manifest.id}:${cmd}-statusbar-pomo`;
				const keys = hotkeys.customKeys[oldId];
				if (!keys) continue;
				if (!hotkeys.customKeys[newId]) hotkeys.setHotkeys(newId, keys);
				hotkeys.removeHotkeys(oldId);
				moved = true;
			}
			if (moved) hotkeys.save();
		} catch (error) {
			console.log('Could not migrate pomodoro hotkeys', error);
		}
	}


	//on click, open log file; from Day Planner https://github.com/lynchjames/obsidian-day-planner/blob/c8d4d33af294bde4586a943463e8042c0f6a3a2d/src/status-bar.ts#L53
	openLogFileOnClick() {
		this.statusBar.addClass("statusbar-pomo-logging");

		this.statusBar.onClickEvent(async (ev: any) => {
			if (this.settings.logging === true) { //this is hacky, ideally I'd just unwatch the onClickEvent as soon as I turned logging off
				try {
					var file: string;
					if (this.settings.logToDaily === true) {
						file = (await this.getDailyNoteFile()).path;
					} else {
						file = this.settings.logFile;
					}

					this.app.workspace.openLinkText(file, '', false);
				} catch (error) {
					console.log(error);
				}
			}
		});
	}

	onunload() {
		this.timer.quitTimer();
		console.log('Unloading status bar pomodoro timer');
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	async getDailyNoteFile(): Promise<TFile> {
		try {
			let file = getDailyNote(moment() as any, getAllDailyNotes()); // as any, because getDailyNote is importing its own Moment and I'm using Obsidian's

			if (!file) {
				file = await createDailyNote(moment() as any);
				console.log("Created daily note: " + file.path);
			}
			return file as any;
		}
		catch (error) { // If entire folder does not exist
			let dailyNoteFolder = getDailyNoteSettings().folder;
			console.log("Creating daily note folder: " + dailyNoteFolder);
			this.app.vault.createFolder(dailyNoteFolder);
			let file = await createDailyNote(moment() as any);
			return file as any;
		}
	}
}