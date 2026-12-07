/* ===========================================================
   Zoi — command palette (⌘K / Ctrl+K)
   Quick navigation, actions & global search in one box.
   =========================================================== */
const Palette = {
  open: false, sel: 0, items: [],

  actions(){
    const nav = [
      { ico:'grid',        label:t('nav.dashboard'), group:t('pal.nav'), run:()=>App.go('dashboard') },
      { ico:'checkSquare', label:t('nav.tasks'),     group:t('pal.nav'), run:()=>App.go('tasks') },
      { ico:'habits',      label:t('nav.habits'),    group:t('pal.nav'), run:()=>App.go('habits') },
      { ico:'timer',       label:t('nav.focus'),     group:t('pal.nav'), run:()=>App.go('focus') },
      { ico:'heartPulse',  label:t('nav.selfcare'),  group:t('pal.nav'), run:()=>App.go('selfcare') },
      { ico:'parking',     label:t('nav.thoughts'),  group:t('pal.nav'), run:()=>App.go('thoughts') },
      { ico:'notes',       label:t('nav.notes'),     group:t('pal.nav'), run:()=>App.go('notes') },
      { ico:'chart',       label:t('nav.review'),    group:t('pal.nav'), run:()=>App.go('review') },
      { ico:'settings',    label:t('nav.settings'),  group:t('pal.nav'), run:()=>App.go('settings') }
    ];
    const act = [
      { ico:'plus',     label:t('pal.newHabit'),   group:t('pal.actions'), kbd:'H', run:()=>{ App.go('habits'); Habits.openEditor(); } },
      { ico:'plus',     label:t('pal.newTask'),    group:t('pal.actions'), kbd:'T', run:()=>{ App.go('tasks'); Views.tasks.openEditor(); } },
      { ico:'pencil',   label:t('pal.newNote'),    group:t('pal.actions'), run:()=>{ App.go('notes'); const b=document.getElementById('newNote'); if(b) b.click(); } },
      { ico:'parking',  label:t('pal.parkThought'),group:t('pal.actions'), run:()=>{ App.go('thoughts'); const i=document.getElementById('thoughtInput'); if(i) i.focus(); } },
      { ico:'timer',    label:t('pal.startFocus'), group:t('pal.actions'), run:()=>{ App.go('focus'); Focus.start(); } },
      { ico:Store.data.settings.theme==='light'?'moon':'sun', label:t('pal.toggleTheme'), group:t('pal.actions'),
        run:()=>{ const s=Store.data.settings; s.theme = s.theme==='light'?'dark':'light'; Store.save(); App.applyTheme(); } },
      { ico:'film',     label:t('pal.replayIntro'), group:t('pal.actions'), run:()=>Intro.play() }
    ];
    const skies = Sky.ORDER.map(k=>({
      ico: k==='night'?'moon' : k==='rain'?'droplet' : k==='auto'?'clock' : 'sun',
      label: `${t('pal.sky')}: ${t('sky.'+k)}`, group: t('pal.sky'),
      run: ()=>{ const s=Store.data.settings; s.sky=k; Store.save(); App.applyTheme(); }
    }));
    return nav.concat(act, skies);
  },

  searchables(q){
    const out = [];
    const ql = q.toLowerCase();
    Store.habits().forEach(h => { if (h.name.toLowerCase().includes(ql))
      out.push({ ico:iconName(h), label:h.name, group:t('nav.habits'), run:()=>{ App.go('habits'); } }); });
    Store.data.tasks.forEach(tk => { if ((tk.title||'').toLowerCase().includes(ql))
      out.push({ ico:tk.icon||'checkSquare', label:tk.title, group:t('nav.tasks'), run:()=>{ App.go('tasks'); Views.tasks.openEditor(tk.id); } }); });
    Store.data.notes.forEach(n => { if ((n.title||'').toLowerCase().includes(ql))
      out.push({ ico:n.icon||'notes', label:n.title||'Untitled', group:t('nav.notes'), run:()=>{ Views.notes.activeId=n.id; App.go('notes'); } }); });
    Store.data.thoughts.forEach(th => { if ((th.text||'').toLowerCase().includes(ql))
      out.push({ ico:'parking', label:th.text.slice(0,60), group:t('nav.thoughts'), run:()=>App.go('thoughts') }); });
    return out.slice(0, 12);
  },

  show(){
    if (this.open) return;
    this.open = true; this.sel = 0;
    Sound.play('open');
    const root = document.createElement('div');
    root.id = 'palRoot';
    root.innerHTML = `
      <div class="pal-backdrop"></div>
      <div class="pal-box" role="dialog" aria-label="Command palette">
        <div class="pal-input-row">
          ${Icon.svg('search',{size:17})}
          <input id="palInput" placeholder="${t('pal.placeholder')}" autocomplete="off" spellcheck="false"/>
          <kbd>esc</kbd>
        </div>
        <div class="pal-list" id="palList"></div>
      </div>`;
    document.body.appendChild(root);
    root.querySelector('.pal-backdrop').addEventListener('click', () => this.hide());
    const input = root.querySelector('#palInput');
    input.addEventListener('input', () => { this.sel = 0; this.renderList(input.value); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown'){ e.preventDefault(); this.sel = Math.min(this.sel + 1, this.items.length - 1); this.paint(); }
      else if (e.key === 'ArrowUp'){ e.preventDefault(); this.sel = Math.max(this.sel - 1, 0); this.paint(); }
      else if (e.key === 'Enter'){ e.preventDefault(); this.runSel(); }
      else if (e.key === 'Escape'){ this.hide(); }
    });
    this.renderList('');
    setTimeout(() => input.focus(), 30);
  },

  hide(){
    const r = document.getElementById('palRoot');
    if (r){ r.classList.add('out'); setTimeout(() => r.remove(), 160); }
    this.open = false;
  },

  toggle(){ this.open ? this.hide() : this.show(); },

  renderList(q){
    const base = this.actions();
    this.items = q
      ? base.filter(i => i.label.toLowerCase().includes(q.toLowerCase())).concat(this.searchables(q))
      : base;
    const list = document.getElementById('palList');
    if (!this.items.length){ list.innerHTML = `<div class="pal-empty">${t('pal.noResults')}</div>`; return; }
    let html = '', lastGroup = null;
    this.items.forEach((it, i) => {
      if (it.group !== lastGroup){ html += `<div class="pal-group">${it.group}</div>`; lastGroup = it.group; }
      html += `<button class="pal-item ${i === this.sel ? 'sel' : ''}" data-i="${i}">
        <span class="pi-ic">${Icon.svg(it.ico, {size:16})}</span>
        <span class="pi-label">${escapeHtml(it.label)}</span>
        ${it.kbd ? `<kbd>${it.kbd}</kbd>` : ''}
      </button>`;
    });
    list.innerHTML = html;
    list.querySelectorAll('.pal-item').forEach(b => {
      b.addEventListener('click', () => { this.sel = +b.dataset.i; this.runSel(); });
      b.addEventListener('mousemove', () => { if (this.sel !== +b.dataset.i){ this.sel = +b.dataset.i; this.paint(); } });
    });
  },

  paint(){
    document.querySelectorAll('.pal-item').forEach(b => b.classList.toggle('sel', +b.dataset.i === this.sel));
    const el = document.querySelector('.pal-item.sel');
    if (el) el.scrollIntoView({ block: 'nearest' });
  },

  runSel(){
    const it = this.items[this.sel];
    if (!it) return;
    this.hide();
    setTimeout(() => it.run(), 10);
  }
};
window.Palette = Palette;

document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'){
    e.preventDefault(); Palette.toggle();
  }
});
