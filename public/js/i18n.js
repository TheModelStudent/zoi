/* ===========================================================
   Zoi — internationalisation (en / de / hi)
   t('key', {vars}) returns the translated string.
   =========================================================== */
const I18N = {
  en: {
    'brand.tagline':'stay consistent',
    'nav.dashboard':'Dashboard','nav.habits':'Habits','nav.thoughts':'Thought Parking','nav.notes':'Notes','nav.nutrition':'Nutrition','nav.settings':'Settings',
    'search.placeholder':'Search habits, thoughts, notes…',
    'streak.label':'day streak',

    'common.save':'Save','common.cancel':'Cancel','common.delete':'Delete','common.add':'Add','common.all':'All',
    'common.newHabit':'New Habit','common.newNote':'New Note','common.keepGoing':'Keep going','common.perfectDay':'Perfect day','common.today':'today',

    'dash.greet.morning':'Good morning','dash.greet.afternoon':'Good afternoon','dash.greet.evening':'Good evening',
    'dash.left':'{n} habit(s) left today','dash.caughtUp':'all caught up',
    'kpi.doneToday':'Done today','kpi.bestStreak':'Best streak','kpi.avg30':'30-day average','kpi.total':'Total completions',
    'kpi.complete':'complete','kpi.consistency':'consistency','kpi.allTime':'all time','kpi.startOne':'start one today',
    'card.today':'Today’s progress','card.last7':'Last 7 days completion','card.trend30':'30-day consistency trend',
    'card.category':'Habits by category','card.heatmap':'Overall activity heatmap','card.habitsCompleted':'habits completed',
    'card.hydration':'Hydration','card.macros':'Calories & protein',

    'hab.title':'Habits','hab.sub':'{a} active · {b} completed today','hab.allHabits':'All habits',
    'hab.empty.title':'No habits yet','hab.empty.sub':'Create your first habit and start a streak today.','hab.create':'Create a habit',
    'hab.streak':'streak',

    'nut.title':'Nutrition','nut.water':'Water','nut.food':'Food',
    'water.sub':'Stay hydrated through the day.','water.intake':'Intake','water.goal':'Goal','water.remaining':'{n} ml to go',
    'water.reached':'Goal reached — nice!','water.ofGoal':'of goal','water.glass':'Glass','water.bottle':'Bottle','water.custom':'Custom','water.undo':'Undo last','water.last7':'Water — last 7 days',
    'food.sub':'Track approximate calories & protein.','food.calories':'Calories','food.protein':'Protein','food.kcal':'kcal','food.g':'g',
    'food.search':'Search foods (e.g. roti, quark, dal)…','food.today':'Today’s food','food.empty':'No food logged yet today.',
    'food.indian':'Indian','food.german':'German','food.serving':'serving','food.add':'Add','food.quickAdd':'Quick add','food.name':'Food name',
    'food.left':'{n} {unit} left','food.over':'{n} {unit} over',

    'thoughts.title':'Thought Parking','thoughts.sub':'Park rough thoughts here and come back when you’re ready. {n} parked.',
    'thoughts.placeholder':'Park a thought… (press Enter)','thoughts.parkIt':'Park it',
    'thoughts.parked':'Parked','thoughts.reminders':'Reminders','thoughts.cleared':'Cleared',

    'notes.title':'Notes','notes.sub':'{n} note(s) · type “/” for blocks',

    'nav.tasks':'Tasks','nav.selfcare':'Self-care','nav.focus':'Focus','dash.todayTasks':'Today’s tasks',

    /* v5.0 — the opening, palette, focus */
    'intro.tagline':'Step into your world','intro.skip':'Skip',
    'intro.enter':'Tap to enter','intro.pre':'A world above the clouds',
    'game.rankShort':'AR','game.rankLong':'Adventure Rank','game.levelUp':'Rank Up!','game.tapToClose':'Tap anywhere to continue',
    'game.achievements':'Achievements','game.achUnlocked':'Achievement unlocked',
    'quest.title':'Daily commissions','quest.habits':'Complete {n} habit(s)','quest.water':'Reach your water goal','quest.tasks':'Finish 2 tasks','quest.focus':'Complete a focus session',
    'pal.placeholder':'Search or run a command…','pal.nav':'Go to','pal.actions':'Actions','pal.noResults':'No matches found',
    'pal.newHabit':'New habit','pal.newTask':'New task','pal.newNote':'New note','pal.parkThought':'Park a thought',
    'pal.startFocus':'Start a focus session','pal.toggleTheme':'Toggle light / dark theme','pal.replayIntro':'Replay opening cinematic',
    'focus.title':'Focus','focus.sub':'Deep work sessions with a built-in break rhythm.',
    'focus.focusing':'Focusing','focus.break':'Break','focus.start':'Start','focus.pause':'Pause','focus.resume':'Resume','focus.reset':'Reset',
    'focus.stats':'Your sessions','focus.today':'sessions today','focus.minToday':'minutes today','focus.allSessions':'total sessions','focus.hoursTotal':'hours overall',
    'focus.ritual':'The ritual','focus.ritualBody':'Pick a single task, silence the noise, and let the ring run down. Small, repeated sessions of deep focus compound into mastery.',
    'focus.perSession':'per session','focus.doneTitle':'Focus complete','focus.doneBody':'{n} focused minutes — take your break.',
    'focus.breakOverTitle':'Break over','focus.breakOverBody':'Ready for the next round?',
    'set.sound':'Sound effects','set.soundSub':'Chimes on completions & rank-ups','set.intro':'Opening cinematic','set.introSub':'Plays once per session on launch','set.replayIntro':'Replay cinematic',
    'set.themeAuto':'Auto',
    'set.dataCounts':'{h} habits · {l} logs · {t} thoughts · {n} notes.',
    'set.whereCloud':'Synced to your account and mirrored on this device.',
    'set.savedOnMac':'Your data file','set.showFinder':'Show in Finder','set.changeFolder':'Change folder…',
    'set.lastSaved':'Last saved {time}',
    'set.backup':'Backup','set.uploadBackup':'Upload backup',
    'set.backupHint':'Backup saves everything to one file. Upload backup brings it back, on this device or another one.',
    'set.install':'Install Zoi','set.installBtn':'Install on this device',
    'set.installed':'Zoi is installed here. It opens like an app and works offline.',
    'set.installIos':'On iPhone or iPad: open this page in Safari, tap Share, then “Add to Home Screen”.',
    'set.installOther':'On Android: browser menu → “Install app”. On iPhone: Safari → Share → “Add to Home Screen”. On a computer: the install icon in Chrome or Edge’s address bar.',
    'set.installNote':'Each device keeps its own copy. To move your data between phone and computer, make a Backup on one and Upload it on the other.',
    'set.inBrowser':'Saved in this browser','set.persisted':'Protected: the browser won’t clear it on its own.',
    'set.notPersisted':'The browser may clear this site’s data if space runs low (Safari does after 7 days unused). Make a Backup now and then, or install Zoi.',
    'set.noFolderApi':'This browser can’t save to a folder on your computer. Chrome and Edge can, and so can the Mac app.',
    'set.chooseFolder':'Save to a folder…','set.folderWhy':'Pick a folder and Zoi keeps your data there as a file, updated after every change.',
    'set.autoSaveTo':'Also saved to a file','set.folderPaused':'Paused: Zoi needs your OK to use “{name}” again',
    'set.reconnect':'Reconnect folder','set.folderBack':'Saving to your folder again','set.folderSet':'Zoi will keep your data in that folder',
    'set.folderFailed':'Couldn’t use that folder','set.notSavedYet':'Not saved yet: it’s written after your first change.',
    'set.syncNote':'Put this folder in iCloud Drive, Dropbox or Google Drive and every device using it stays in step: Zoi merges their changes.',
    'disk.adopt':'Loaded the latest data from your folder','disk.merge':'Merged changes from your other device',
    'auth.onDevice':'On this device',
    'rem.onSystem':'Reminders are on. They arrive even when Zoi is closed.','rem.onPanel':'Reminders are on. Zoi shows them in the corner of your screen while it’s open or in the menu bar.',
    'rem.habit':'Time for this habit. Keep the streak going.','rem.thought':'Parked thought','rem.task':'Task','rem.taskNow':'Scheduled for now.','set.exported':'Exported to {file}','set.exportFailed':'Export failed','set.downloaded':'Backup downloaded',
    'set.importBad':'That file isn’t a Zoi backup','set.importQ':'Replace your data?',
    'set.importBody':'Everything in Zoi will be replaced with the contents of {file}. Make a Backup first if you want to keep what’s here now.',
    'set.importGo':'Replace & import','set.importCounts':'This file has {h} habits, {k} tasks, {t} thoughts and {n} notes.','set.imported':'Data imported',
    'set.sky':'Skyworld','set.skySub':'The living sky follows your clock — sunrise mornings, rainy afternoons, sunsets, the odd snowfall and moonlit nights. Or pin the scene you love.',
    'nav.thoughtsShort':'Thoughts',
    'sky.auto':'My clock','sky.dawn':'Sunrise','sky.day':'Clear day','sky.rain':'Rainfall','sky.dusk':'Sunset','sky.snow':'Snowfall','sky.night':'Night',
    'pal.sky':'Skyworld',
    'tasks.title':'Tasks','tasks.sub':'Capture it, prioritize it, then schedule it.',
    'tasks.list':'List','tasks.calendar':'Calendar','tasks.add':'Add a task…','tasks.addBtn':'Add','tasks.added':'Task added',
    'tasks.important':'Important','tasks.urgent':'Urgent','tasks.byPriority':'Priority first',
    'tasks.f.active':'Active','tasks.f.today':'Today','tasks.f.done':'Done',
    'tasks.overdue':'Overdue','tasks.schedule':'Schedule','tasks.unschedule':'Unschedule','tasks.scheduled':'Scheduled','tasks.date':'Date','tasks.time':'Time','tasks.duration':'Duration',
    'tasks.empty.title':'No tasks yet','tasks.empty.sub':'Add one above and set its priority.',
    'tasks.today':'Today','tasks.unscheduled':'Unscheduled','tasks.allScheduled':'Everything is scheduled.','tasks.calEmpty':'Nothing scheduled — add times from the tray.',
    'tasks.new':'New task','tasks.newTitle':'New task','tasks.editTitle':'Edit task',
    'tasks.kind':'Type','tasks.regular':'Regular','tasks.recurring':'Recurring',
    'tasks.regularSub':'A task you finish once or a set number of times.','tasks.recurringSub':'Repeats on a schedule, forever.',
    'tasks.repeatMode':'How often','tasks.once':'One time','tasks.countTimes':'Repeat N times',
    'tasks.repeatTarget':'Number of times','tasks.times':'times','tasks.left':'{n} left',
    'tasks.priority':'Priority','tasks.p.normal':'Normal','tasks.p.important':'Important','tasks.p.urgent':'Urgent','tasks.p.critical':'Critical',
    'tasks.tags':'Tags','tasks.tagsPh':'Add a tag and press Enter','tasks.icon':'Icon','tasks.notesLabel':'Notes','tasks.notesPh':'Add details…',
    'tasks.subtasks':'Subtasks','tasks.addSubtask':'Add a subtask','tasks.subtaskPh':'Subtask…','tasks.subDone':'{a}/{b}',
    'tasks.recurrence':'Schedule','tasks.daily':'Daily','tasks.days':'Days','tasks.perWeek':'X / week','tasks.timesWeek':'Times per week',
    'tasks.cat.all':'All','tasks.cat.recurring':'Recurring','tasks.cat.regular':'Regular',
    'tasks.section.recurring':'Recurring','tasks.section.regular':'Regular','tasks.streak':'streak',
    'tasks.create':'Create task','tasks.save':'Save changes','tasks.updated':'Task updated','tasks.deleteQ':'Delete task?',
    'tasks.deleteBody':'“{name}” and its history will be permanently removed.','tasks.doneToday':'Done for today','tasks.untitled':'Untitled task',
    'tasks.allTitle':'Give your task a title','tasks.completed':'Completed','tasks.repeatHint':'Done {a} of {b}',
    'hab.tags':'Tags','hab.tagsPh':'Add a tag and press Enter','hab.checklist':'Checklist','hab.addStep':'Add a step',
    'hab.stepPh':'Step…','hab.checklistNote':'When set, the habit counts as done once every step is checked.',
    'auth.account':'Account','auth.signin':'Sign in','auth.signout':'Sign out','auth.signedInAs':'Signed in as','auth.guest':'Guest','auth.guestNote':'You’re using Zoi as a guest. Sign in to keep your data under your account.',

    'sleep.tab':'Sleep','sleep.sub':'Log when you slept and watch your sleep quality over time.','sleep.log':'Log last night','sleep.bed':'Bedtime','sleep.wake':'Wake time','sleep.save':'Save sleep','sleep.saved':'Sleep logged','sleep.clear':'Clear','sleep.stats':'Sleep stats','sleep.lastNight':'Last night','sleep.avg7':'7-day average','sleep.quality':'Quality','sleep.last7':'Last 7 nights','sleep.hint':'Aim for 7–9 hours for the best rest.','sleep.q.good':'Good','sleep.q.short':'Short','sleep.q.long':'Long','sleep.q.ok':'OK',
    'ex.tab':'Exercise','ex.sub':'Log workouts and see if you’re staying active.','ex.log':'Log a session','ex.type':'Activity','ex.from':'From','ex.to':'To','ex.add':'Add session','ex.added':'Session logged','ex.invalid':'Check the times','ex.stats':'Exercise stats','ex.today':'Today','ex.week':'This week','ex.activeDays':'Active days','ex.last7':'Last 7 days','ex.todaySessions':'Today’s sessions',
    'ex.t.Jog':'Jog','ex.t.Walk':'Walk','ex.t.Workout':'Workout','ex.t.Gym':'Gym','ex.t.Yoga':'Yoga','ex.t.Cycling':'Cycling','ex.t.Swim':'Swim','ex.t.Sports':'Sports',

    'set.title':'Settings','set.subtitle':'Personalize Zoi and manage your data',
    'set.profile':'Profile','set.yourName':'Your name','set.namePh':'What should we call you?','set.weekStart':'Week starts on','set.sunday':'Sunday','set.monday':'Monday',
    'set.appearance':'Appearance','set.theme':'Theme','set.dark':'Dark','set.light':'Light','set.language':'Language',
    'set.accent':'Accent theme','set.accentNote':'The color that flows through Zoi.',
    'set.experience':'Experience','set.motion':'Motion & animations','set.motionSub':'Entrance, chart & hover motion','set.ambient':'Ambient background','set.ambientSub':'Aurora glow & film grain',
    'set.goals':'Daily goals','set.waterGoal':'Water goal (ml)','set.calorieGoal':'Calorie goal (kcal)','set.proteinGoal':'Protein goal (g)',
    'set.reminders':'Reminders','set.notifs':'Browser notifications','set.notifsSub':'For thought & habit reminders','set.enable':'Enable','set.enabled':'Enabled',
    'set.notifsInApp':'Reminders also show in-app while Zoi is open.',
    'set.data':'Your data','set.dataSub':'{h} habits · {l} logs · {t} thoughts · {n} notes. Stored locally in your browser.',
    'set.export':'Export backup','set.import':'Import','set.clear':'Clear all data',
    'set.demo':'Demo','set.demoSub':'Want to see Zoi with example data?','set.loadSample':'Load sample data',
    'set.about':'About','set.aboutBody':'Zoi — habits with streaks & charts, tasks, focus sessions, self-care, Thought Parking and notes. Use it as a guest or with an account; your data stays on your own server or Mac. No ads, no tracking.'
  },

  de: {
    'intro.pre':'Eine Welt über den Wolken',
    'set.themeAuto':'Auto',
    'set.sky':'Himmelswelt','set.skySub':'Der lebendige Himmel folgt deiner Uhr — Sonnenaufgang am Morgen, Regen am Nachmittag, Sonnenuntergänge, gelegentlich Schneefall und Mondnächte. Oder wähle deine Lieblingsszene.',
    'nav.thoughtsShort':'Gedanken',
    'sky.auto':'Meine Uhr','sky.dawn':'Sonnenaufgang','sky.day':'Klarer Tag','sky.rain':'Regen','sky.dusk':'Sonnenuntergang','sky.snow':'Schneefall','sky.night':'Nacht',
    'pal.sky':'Himmelswelt',
    'brand.tagline':'bleib dran',
    'nav.dashboard':'Übersicht','nav.habits':'Gewohnheiten','nav.thoughts':'Gedanken-Parkplatz','nav.notes':'Notizen','nav.nutrition':'Ernährung','nav.settings':'Einstellungen',
    'search.placeholder':'Gewohnheiten, Gedanken, Notizen…',
    'streak.label':'Tage Serie',

    'common.save':'Speichern','common.cancel':'Abbrechen','common.delete':'Löschen','common.add':'Hinzufügen','common.all':'Alle',
    'common.newHabit':'Neue Gewohnheit','common.newNote':'Neue Notiz','common.keepGoing':'Weiter so','common.perfectDay':'Perfekter Tag','common.today':'heute',

    'dash.greet.morning':'Guten Morgen','dash.greet.afternoon':'Guten Tag','dash.greet.evening':'Guten Abend',
    'dash.left':'noch {n} heute','dash.caughtUp':'alles erledigt',
    'kpi.doneToday':'Heute erledigt','kpi.bestStreak':'Beste Serie','kpi.avg30':'30-Tage-Schnitt','kpi.total':'Gesamt erledigt',
    'kpi.complete':'erledigt','kpi.consistency':'Beständigkeit','kpi.allTime':'insgesamt','kpi.startOne':'heute starten',
    'card.today':'Heutiger Fortschritt','card.last7':'Letzte 7 Tage','card.trend30':'30-Tage-Trend',
    'card.category':'Nach Kategorie','card.heatmap':'Aktivitäts-Heatmap','card.habitsCompleted':'Gewohnheiten erledigt',
    'card.hydration':'Flüssigkeit','card.macros':'Kalorien & Protein',

    'hab.title':'Gewohnheiten','hab.sub':'{a} aktiv · {b} heute erledigt','hab.allHabits':'Alle',
    'hab.empty.title':'Noch keine Gewohnheiten','hab.empty.sub':'Erstelle deine erste Gewohnheit und starte eine Serie.','hab.create':'Gewohnheit erstellen',
    'hab.streak':'Serie',

    'nut.title':'Ernährung','nut.water':'Wasser','nut.food':'Essen',
    'water.sub':'Bleib den ganzen Tag hydriert.','water.intake':'Aufnahme','water.goal':'Ziel','water.remaining':'noch {n} ml',
    'water.reached':'Ziel erreicht — super!','water.ofGoal':'vom Ziel','water.glass':'Glas','water.bottle':'Flasche','water.custom':'Eigene','water.undo':'Rückgängig','water.last7':'Wasser — letzte 7 Tage',
    'food.sub':'Ungefähre Kalorien & Protein erfassen.','food.calories':'Kalorien','food.protein':'Protein','food.kcal':'kcal','food.g':'g',
    'food.search':'Essen suchen (z. B. Roti, Quark, Dal)…','food.today':'Heutiges Essen','food.empty':'Heute noch nichts erfasst.',
    'food.indian':'Indisch','food.german':'Deutsch','food.serving':'Portion','food.add':'Hinzufügen','food.quickAdd':'Schnell hinzufügen','food.name':'Name',
    'food.left':'noch {n} {unit}','food.over':'{n} {unit} über Ziel',

    'thoughts.title':'Gedanken-Parkplatz','thoughts.sub':'Parke grobe Gedanken und komm später zurück. {n} geparkt.',
    'thoughts.placeholder':'Gedanke parken… (Enter)','thoughts.parkIt':'Parken',
    'thoughts.parked':'Geparkt','thoughts.reminders':'Erinnerungen','thoughts.cleared':'Erledigt',

    'notes.title':'Notizen','notes.sub':'{n} Notiz(en) · tippe „/“ für Blöcke',

    'nav.tasks':'Aufgaben','nav.selfcare':'Selbstfürsorge','dash.todayTasks':'Heutige Aufgaben',
    'tasks.title':'Aufgaben','tasks.sub':'Erfassen, priorisieren, dann planen.',
    'tasks.list':'Liste','tasks.calendar':'Kalender','tasks.add':'Aufgabe hinzufügen…','tasks.addBtn':'Hinzufügen','tasks.added':'Aufgabe hinzugefügt',
    'tasks.important':'Wichtig','tasks.urgent':'Dringend','tasks.byPriority':'Nach Priorität',
    'tasks.f.active':'Offen','tasks.f.today':'Heute','tasks.f.done':'Erledigt',
    'tasks.overdue':'Überfällig','tasks.schedule':'Planen','tasks.unschedule':'Entplanen','tasks.scheduled':'Geplant','tasks.date':'Datum','tasks.time':'Zeit','tasks.duration':'Dauer',
    'tasks.empty.title':'Noch keine Aufgaben','tasks.empty.sub':'Füge oben eine hinzu und setze die Priorität.',
    'tasks.today':'Heute','tasks.unscheduled':'Ungeplant','tasks.allScheduled':'Alles ist geplant.','tasks.calEmpty':'Nichts geplant — plane aus der Ablage.',
    'auth.account':'Konto','auth.signin':'Anmelden','auth.signout':'Abmelden','auth.signedInAs':'Angemeldet als','auth.guest':'Gast','auth.guestNote':'Du nutzt Zoi als Gast. Melde dich an, um deine Daten zu sichern.',
    'sleep.tab':'Schlaf','sleep.sub':'Erfasse deinen Schlaf und sieh deine Schlafqualität.','sleep.log':'Letzte Nacht','sleep.bed':'Schlafenszeit','sleep.wake':'Aufwachzeit','sleep.save':'Speichern','sleep.saved':'Schlaf gespeichert','sleep.clear':'Löschen','sleep.stats':'Schlaf-Statistik','sleep.lastNight':'Letzte Nacht','sleep.avg7':'7-Tage-Schnitt','sleep.quality':'Qualität','sleep.last7':'Letzte 7 Nächte','sleep.hint':'7–9 Stunden sind ideal.','sleep.q.good':'Gut','sleep.q.short':'Kurz','sleep.q.long':'Lang','sleep.q.ok':'OK',
    'ex.tab':'Sport','ex.sub':'Erfasse Workouts und bleib aktiv.','ex.log':'Einheit erfassen','ex.type':'Aktivität','ex.from':'Von','ex.to':'Bis','ex.add':'Hinzufügen','ex.added':'Erfasst','ex.invalid':'Zeiten prüfen','ex.stats':'Sport-Statistik','ex.today':'Heute','ex.week':'Diese Woche','ex.activeDays':'Aktive Tage','ex.last7':'Letzte 7 Tage','ex.todaySessions':'Heutige Einheiten',
    'ex.t.Jog':'Joggen','ex.t.Walk':'Gehen','ex.t.Workout':'Workout','ex.t.Gym':'Fitness','ex.t.Yoga':'Yoga','ex.t.Cycling':'Radfahren','ex.t.Swim':'Schwimmen','ex.t.Sports':'Sport',

    'set.title':'Einstellungen','set.subtitle':'Passe Zoi an und verwalte deine Daten',
    'set.profile':'Profil','set.yourName':'Dein Name','set.namePh':'Wie sollen wir dich nennen?','set.weekStart':'Woche beginnt am','set.sunday':'Sonntag','set.monday':'Montag',
    'set.appearance':'Erscheinungsbild','set.theme':'Design','set.dark':'Dunkel','set.light':'Hell','set.language':'Sprache',
    'set.accent':'Akzentfarbe','set.accentNote':'Die Farbe, die durch Zoi fließt.',
    'set.experience':'Erlebnis','set.motion':'Bewegung & Animationen','set.motionSub':'Eingangs-, Diagramm- & Hover-Bewegung','set.ambient':'Umgebungshintergrund','set.ambientSub':'Aurora-Schein & Filmkorn',
    'set.goals':'Tagesziele','set.waterGoal':'Wasserziel (ml)','set.calorieGoal':'Kalorienziel (kcal)','set.proteinGoal':'Proteinziel (g)',
    'set.reminders':'Erinnerungen','set.notifs':'Browser-Benachrichtigungen','set.notifsSub':'Für Gedanken- & Gewohnheits-Erinnerungen','set.enable':'Aktivieren','set.enabled':'Aktiviert',
    'set.notifsInApp':'Erinnerungen erscheinen auch in der App.',
    'set.data':'Deine Daten','set.dataSub':'{h} Gewohnheiten · {l} Einträge · {t} Gedanken · {n} Notizen. Lokal im Browser gespeichert.',
    'set.export':'Backup exportieren','set.import':'Importieren','set.clear':'Alle Daten löschen',
    'set.demo':'Demo','set.demoSub':'Zoi mit Beispieldaten ansehen?','set.loadSample':'Beispieldaten laden',
    'set.about':'Über','set.aboutBody':'Zoi — Gewohnheiten mit Serien & Diagrammen, Aufgaben, Fokus, Selbstfürsorge, Gedanken-Parkplatz und Notizen. Als Gast oder mit Konto; deine Daten bleiben auf deinem Server oder Mac. Keine Werbung, kein Tracking.'
  },

  hi: {
    'intro.pre':'बादलों के ऊपर एक दुनिया',
    'set.themeAuto':'ऑटो',
    'set.sky':'आकाशलोक','set.skySub':'जीवित आकाश आपकी घड़ी के साथ चलता है — सुबह सूर्योदय, दोपहर की बारिश, सूर्यास्त, कभी-कभी बर्फ़ और चाँदनी रातें। या अपनी पसंदीदा झलक चुनें।',
    'nav.thoughtsShort':'विचार',
    'sky.auto':'मेरी घड़ी','sky.dawn':'सूर्योदय','sky.day':'साफ़ दिन','sky.rain':'बारिश','sky.dusk':'सूर्यास्त','sky.snow':'बर्फ़बारी','sky.night':'रात',
    'pal.sky':'आकाशलोक',
    'brand.tagline':'लगातार बने रहें',
    'nav.dashboard':'डैशबोर्ड','nav.habits':'आदतें','nav.thoughts':'विचार पार्किंग','nav.notes':'नोट्स','nav.nutrition':'पोषण','nav.settings':'सेटिंग्स',
    'search.placeholder':'आदतें, विचार, नोट्स खोजें…',
    'streak.label':'दिन की श्रृंखला',

    'common.save':'सहेजें','common.cancel':'रद्द करें','common.delete':'हटाएं','common.add':'जोड़ें','common.all':'सभी',
    'common.newHabit':'नई आदत','common.newNote':'नया नोट','common.keepGoing':'जारी रखें','common.perfectDay':'उत्तम दिन','common.today':'आज',

    'dash.greet.morning':'सुप्रभात','dash.greet.afternoon':'नमस्कार','dash.greet.evening':'शुभ संध्या',
    'dash.left':'आज {n} आदतें बाकी','dash.caughtUp':'सब पूरा हुआ',
    'kpi.doneToday':'आज पूर्ण','kpi.bestStreak':'सर्वश्रेष्ठ श्रृंखला','kpi.avg30':'30-दिन औसत','kpi.total':'कुल पूर्ण',
    'kpi.complete':'पूर्ण','kpi.consistency':'निरंतरता','kpi.allTime':'कुल','kpi.startOne':'आज शुरू करें',
    'card.today':'आज की प्रगति','card.last7':'पिछले 7 दिन','card.trend30':'30-दिन रुझान',
    'card.category':'श्रेणी अनुसार आदतें','card.heatmap':'समग्र गतिविधि हीटमैप','card.habitsCompleted':'आदतें पूरी',
    'card.hydration':'हाइड्रेशन','card.macros':'कैलोरी और प्रोटीन',

    'hab.title':'आदतें','hab.sub':'{a} सक्रिय · आज {b} पूर्ण','hab.allHabits':'सभी आदतें',
    'hab.empty.title':'अभी कोई आदत नहीं','hab.empty.sub':'अपनी पहली आदत बनाएं और आज से श्रृंखला शुरू करें।','hab.create':'आदत बनाएं',
    'hab.streak':'श्रृंखला',

    'nut.title':'पोषण','nut.water':'पानी','nut.food':'भोजन',
    'water.sub':'दिनभर हाइड्रेटेड रहें।','water.intake':'सेवन','water.goal':'लक्ष्य','water.remaining':'{n} ml बाकी',
    'water.reached':'लक्ष्य पूरा — बढ़िया!','water.ofGoal':'लक्ष्य का','water.glass':'गिलास','water.bottle':'बोतल','water.custom':'कस्टम','water.undo':'पूर्ववत करें','water.last7':'पानी — पिछले 7 दिन',
    'food.sub':'अनुमानित कैलोरी और प्रोटीन ट्रैक करें।','food.calories':'कैलोरी','food.protein':'प्रोटीन','food.kcal':'kcal','food.g':'g',
    'food.search':'भोजन खोजें (जैसे रोटी, क्वार्क, दाल)…','food.today':'आज का भोजन','food.empty':'आज अभी कुछ दर्ज नहीं।',
    'food.indian':'भारतीय','food.german':'जर्मन','food.serving':'सर्विंग','food.add':'जोड़ें','food.quickAdd':'जल्दी जोड़ें','food.name':'भोजन का नाम',
    'food.left':'{n} {unit} बाकी','food.over':'{n} {unit} अधिक',

    'thoughts.title':'विचार पार्किंग','thoughts.sub':'विचारों को यहाँ पार्क करें और बाद में लौटें। {n} पार्क किए।',
    'thoughts.placeholder':'विचार पार्क करें… (Enter दबाएं)','thoughts.parkIt':'पार्क करें',
    'thoughts.parked':'पार्क किए','thoughts.reminders':'अनुस्मारक','thoughts.cleared':'साफ़',

    'notes.title':'नोट्स','notes.sub':'{n} नोट · ब्लॉक के लिए “/” टाइप करें',

    'nav.tasks':'कार्य','nav.selfcare':'स्वयं की देखभाल','dash.todayTasks':'आज के कार्य',
    'tasks.title':'कार्य','tasks.sub':'लिखें, प्राथमिकता दें, फिर शेड्यूल करें।',
    'tasks.list':'सूची','tasks.calendar':'कैलेंडर','tasks.add':'कार्य जोड़ें…','tasks.addBtn':'जोड़ें','tasks.added':'कार्य जोड़ा गया',
    'tasks.important':'महत्वपूर्ण','tasks.urgent':'अत्यावश्यक','tasks.byPriority':'प्राथमिकता अनुसार',
    'tasks.f.active':'सक्रिय','tasks.f.today':'आज','tasks.f.done':'पूर्ण',
    'tasks.schedule':'शेड्यूल','tasks.unschedule':'हटाएं','tasks.scheduled':'शेड्यूल किया','tasks.date':'तारीख','tasks.time':'समय','tasks.duration':'अवधि',
    'tasks.empty.title':'अभी कोई कार्य नहीं','tasks.empty.sub':'ऊपर एक जोड़ें और प्राथमिकता तय करें।',
    'tasks.today':'आज','tasks.unscheduled':'अनिर्धारित','tasks.allScheduled':'सब शेड्यूल हो गया।','tasks.calEmpty':'कुछ शेड्यूल नहीं — ट्रे से समय जोड़ें।',
    'auth.account':'खाता','auth.signin':'साइन इन','auth.signout':'साइन आउट','auth.signedInAs':'साइन इन','auth.guest':'अतिथि','auth.guestNote':'आप अतिथि के रूप में Zoi उपयोग कर रहे हैं। डेटा सहेजने हेतु साइन इन करें।',
    'sleep.tab':'नींद','sleep.sub':'अपनी नींद दर्ज करें और गुणवत्ता देखें।','sleep.log':'पिछली रात','sleep.bed':'सोने का समय','sleep.wake':'जागने का समय','sleep.save':'सहेजें','sleep.saved':'नींद दर्ज','sleep.clear':'हटाएं','sleep.stats':'नींद आँकड़े','sleep.lastNight':'पिछली रात','sleep.avg7':'7-दिन औसत','sleep.quality':'गुणवत्ता','sleep.last7':'पिछली 7 रातें','sleep.hint':'अच्छी नींद के लिए 7–9 घंटे लें।','sleep.q.good':'अच्छी','sleep.q.short':'कम','sleep.q.long':'अधिक','sleep.q.ok':'ठीक',
    'ex.tab':'व्यायाम','ex.sub':'वर्कआउट दर्ज करें और सक्रिय रहें।','ex.log':'सत्र दर्ज करें','ex.type':'गतिविधि','ex.from':'से','ex.to':'तक','ex.add':'जोड़ें','ex.added':'दर्ज किया','ex.invalid':'समय जांचें','ex.stats':'व्यायाम आँकड़े','ex.today':'आज','ex.week':'इस सप्ताह','ex.activeDays':'सक्रिय दिन','ex.last7':'पिछले 7 दिन','ex.todaySessions':'आज के सत्र',
    'ex.t.Jog':'जॉगिंग','ex.t.Walk':'टहलना','ex.t.Workout':'वर्कआउट','ex.t.Gym':'जिम','ex.t.Yoga':'योग','ex.t.Cycling':'साइक्लिंग','ex.t.Swim':'तैराकी','ex.t.Sports':'खेल',

    'set.title':'सेटिंग्स','set.subtitle':'Zoi को निजीकृत करें और डेटा प्रबंधित करें',
    'set.profile':'प्रोफ़ाइल','set.yourName':'आपका नाम','set.namePh':'हम आपको क्या कहें?','set.weekStart':'सप्ताह आरंभ','set.sunday':'रविवार','set.monday':'सोमवार',
    'set.appearance':'दिखावट','set.theme':'थीम','set.dark':'गहरा','set.light':'हल्का','set.language':'भाषा',
    'set.accent':'एक्सेंट रंग','set.accentNote':'वह रंग जो पूरे Zoi में बहता है।',
    'set.experience':'अनुभव','set.motion':'मोशन और एनिमेशन','set.motionSub':'प्रवेश, चार्ट और होवर मोशन','set.ambient':'परिवेश पृष्ठभूमि','set.ambientSub':'ऑरोरा चमक और फ़िल्म ग्रेन',
    'set.goals':'दैनिक लक्ष्य','set.waterGoal':'पानी लक्ष्य (ml)','set.calorieGoal':'कैलोरी लक्ष्य (kcal)','set.proteinGoal':'प्रोटीन लक्ष्य (g)',
    'set.reminders':'अनुस्मारक','set.notifs':'ब्राउज़र सूचनाएं','set.notifsSub':'विचार और आदत अनुस्मारक हेतु','set.enable':'सक्षम करें','set.enabled':'सक्षम',
    'set.notifsInApp':'Zoi खुले रहने पर अनुस्मारक ऐप में भी दिखते हैं।',
    'set.data':'आपका डेटा','set.dataSub':'{h} आदतें · {l} लॉग · {t} विचार · {n} नोट्स। आपके ब्राउज़र में स्थानीय रूप से संग्रहीत।',
    'set.export':'बैकअप निर्यात','set.import':'आयात','set.clear':'सभी डेटा हटाएं',
    'set.demo':'डेमो','set.demoSub':'उदाहरण डेटा के साथ Zoi देखना चाहते हैं?','set.loadSample':'नमूना डेटा लोड करें',
    'set.about':'परिचय','set.aboutBody':'Zoi — श्रृंखला और चार्ट के साथ आदतें, कार्य, फ़ोकस, सेल्फ़-केयर, विचार पार्किंग और नोट्स। अतिथि के रूप में या खाते के साथ; आपका डेटा आपके सर्वर या Mac पर रहता है। कोई विज्ञापन नहीं, कोई ट्रैकिंग नहीं।'
  }
};

const LANG_LABELS = { en:'English', de:'Deutsch', hi:'हिन्दी' };
let LANG = 'en';

function t(key, vars){
  const dict = I18N[LANG] || I18N.en;
  let s = (dict[key] != null) ? dict[key] : (I18N.en[key] != null ? I18N.en[key] : key);
  if (vars) for (const k in vars) s = s.replace(new RegExp('\\{'+k+'\\}','g'), vars[k]);
  return s;
}
function setLang(l){ LANG = I18N[l] ? l : 'en'; }
function getLang(){ return LANG; }
window.t = t; window.setLang = setLang; window.getLang = getLang;
window.I18N = I18N; window.LANG_LABELS = LANG_LABELS;
