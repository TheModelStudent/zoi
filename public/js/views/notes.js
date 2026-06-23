/* ===========================================================
   Zoi — Notes (Notion-style block editor)
   =========================================================== */
const noteIcon = (n) => (n && Icon.has(n.icon)) ? n.icon : 'notes';

Views.notes = {
  activeId: null,
  saveTimer: null,

  render(host, search=''){
    let notes = Store.data.notes.slice();
    const q = (search||'').toLowerCase();
    if (q) notes = notes.filter(n => (n.title||'').toLowerCase().includes(q) || this.plain(n.content).toLowerCase().includes(q));
    notes.sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0) || b.updatedAt-a.updatedAt);

    if (!this.activeId || !Store.note(this.activeId)) this.activeId = notes[0] ? notes[0].id : null;

    host.innerHTML = `
      <div class="section-head">
        <div><h2>${t('notes.title')}</h2><div class="sub">${t('notes.sub',{n:Store.data.notes.length})}</div></div>
        <button class="btn primary" id="newNote">${Icon.svg('plus',{size:16})} ${t('common.newNote')}</button>
      </div>
      <div class="notes-layout">
        <div class="notes-list" id="notesList"></div>
        <div id="editorHost"></div>
      </div>`;

    const listEl = host.querySelector('#notesList');
    if (!notes.length){
      listEl.innerHTML = `<div class="empty" style="padding:30px 16px"><div class="big">${Icon.svg('notes',{size:48,sw:1.5})}</div><h3>${q?'No matches':'No notes'}</h3><p style="font-size:13px">${q?'Try another search':'Create your first note'}</p></div>`;
    } else {
      notes.forEach(n=>listEl.appendChild(this.listItem(n)));
    }
    this.renderEditor(host);

    host.querySelector('#newNote').addEventListener('click',()=>{
      const n = { id:uid(), title:'', content:'', icon:'notes', pinned:false, tags:[], createdAt:Date.now(), updatedAt:Date.now() };
      Store.addNote(n); this.activeId = n.id; this.render(host, ''); App.injectIcons(host);
      setTimeout(()=>{ const ti=document.querySelector('.note-title-input'); ti&&ti.focus(); },60);
    });
  },

  listItem(n){
    const el = document.createElement('div');
    el.className = 'note-list-item' + (n.id===this.activeId?' active':'');
    const prev = this.plain(n.content).slice(0,90);
    el.innerHTML = `
      <div class="nli-title">${n.pinned?Icon.svg('pin',{size:12,cls:'pin-i'}):''}${Icon.svg(noteIcon(n),{size:15})}<span class="t">${escapeHtml(n.title||'Untitled')}</span></div>
      ${prev?`<div class="nli-prev">${escapeHtml(prev)}</div>`:''}
      <div class="nli-date">${D.relTime(n.updatedAt)}</div>`;
    el.addEventListener('click',()=>{ this.activeId=n.id; const host=document.getElementById('viewHost'); this.render(host,''); App.injectIcons(host); });
    return el;
  },

  renderEditor(host){
    const eh = host.querySelector('#editorHost');
    const n = this.activeId ? Store.note(this.activeId) : null;
    if (!n){
      eh.innerHTML = `<div class="note-editor note-empty"><div><div style="color:var(--faint);margin-bottom:10px">${Icon.svg('notes',{size:46,sw:1.5})}</div><p>Select or create a note</p></div></div>`;
      return;
    }
    const tb = (cmd,icon,title)=>`<button class="tb-btn" data-cmd="${cmd}" title="${title}">${Icon.svg(icon,{size:16})}</button>`;
    eh.innerHTML = `
      <div class="note-editor">
        <div class="note-toolbar">
          <button class="note-ico-btn" id="noteIco" title="Change icon">${Icon.svg(noteIcon(n),{size:18})}</button>
          <span class="tb-sep"></span>
          <button class="tb-btn" data-cmd="h1" title="Heading 1">H1</button>
          <button class="tb-btn" data-cmd="h2" title="Heading 2">H2</button>
          <button class="tb-btn" data-cmd="h3" title="Heading 3">H3</button>
          ${tb('p','pilcrow','Text')}
          <span class="tb-sep"></span>
          ${tb('bold','bold','Bold (Ctrl+B)')}
          ${tb('italic','italic','Italic (Ctrl+I)')}
          ${tb('underline','underline','Underline')}
          ${tb('strike','strike','Strikethrough')}
          ${tb('highlight','highlight','Highlight')}
          <span class="tb-sep"></span>
          ${tb('ul','list','Bullet list')}
          ${tb('ol','listOrdered','Numbered list')}
          ${tb('todo','checkSquare','To-do checklist')}
          ${tb('quote','quote','Quote')}
          ${tb('code','code','Code block')}
          ${tb('divider','divider','Divider')}
          ${tb('link','link','Link')}
          <span class="tb-sep"></span>
          ${tb('pin', n.pinned?'pin':'pin', n.pinned?'Unpin note':'Pin note')}
          <button class="tb-btn" data-cmd="delete" title="Delete note" style="color:var(--red)">${Icon.svg('trash',{size:16})}</button>
        </div>
        <input class="note-title-input" id="noteTitle" placeholder="Untitled" value="${escapeHtml(n.title||'')}"/>
        <div class="note-body" id="noteBody" contenteditable="true" data-ph="Start writing, or press “/” for commands…">${n.content||''}</div>
      </div>`;

    const body = eh.querySelector('#noteBody');
    const title = eh.querySelector('#noteTitle');

    title.addEventListener('input', ()=>this.queueSave(host));
    title.addEventListener('keydown', e=>{ if(e.key==='Enter'){ e.preventDefault(); body.focus(); } });
    body.addEventListener('input', ()=>{ this.queueSave(host); });
    body.addEventListener('keyup', e=>this.handleSlash(e, body));
    body.addEventListener('click', e=>{
      if (e.target.tagName==='INPUT' && e.target.type==='checkbox'){
        const li = e.target.closest('li'); if(li){ li.classList.toggle('done', e.target.checked); this.queueSave(host); }
      }
    });

    eh.querySelectorAll('.tb-btn').forEach(b=>b.addEventListener('mousedown', e=>{
      e.preventDefault();
      this.exec(b.dataset.cmd, body, host);
    }));
    eh.querySelector('#noteIco').addEventListener('click',()=>this.iconPicker(n, host));
  },

  exec(cmd, body, host){
    body.focus();
    const map = {
      bold:()=>document.execCommand('bold'),
      italic:()=>document.execCommand('italic'),
      underline:()=>document.execCommand('underline'),
      strike:()=>document.execCommand('strikeThrough'),
      h1:()=>document.execCommand('formatBlock', false, 'H1'),
      h2:()=>document.execCommand('formatBlock', false, 'H2'),
      h3:()=>document.execCommand('formatBlock', false, 'H3'),
      p:()=>document.execCommand('formatBlock', false, 'P'),
      ul:()=>document.execCommand('insertUnorderedList'),
      ol:()=>document.execCommand('insertOrderedList'),
      quote:()=>document.execCommand('formatBlock', false, 'BLOCKQUOTE'),
      highlight:()=>document.execCommand('hiliteColor', false, '#fbbf24') || document.execCommand('backColor', false, '#fbbf24'),
      divider:()=>document.execCommand('insertHTML', false, '<hr><p><br></p>'),
      code:()=>document.execCommand('insertHTML', false, '<pre><code>code…</code></pre><p><br></p>'),
      todo:()=>document.execCommand('insertHTML', false, '<ul class="todo"><li><input type="checkbox"><span>To-do</span></li></ul>'),
      link:()=>{ const url=prompt('Link URL:','https://'); if(url) document.execCommand('createLink', false, url); },
      pin:()=>{ const n=Store.note(this.activeId); Store.updateNote(n.id,{pinned:!n.pinned}); toast(n.pinned?'Unpinned':'Pinned'); this.render(host,''); App.injectIcons(host); },
      delete:()=>this.confirmDelete(host)
    };
    if (cmd==='highlight'){ document.execCommand('styleWithCSS', false, true); }
    (map[cmd]||(()=>{}))();
    if (cmd!=='pin' && cmd!=='delete') this.queueSave(host);
  },

  confirmDelete(host){
    const n = Store.note(this.activeId);
    openModal(`<div class="modal"><div class="modal-head"><h3>Delete note?</h3><button class="x-btn" data-close>${Icon.svg('x',{size:16})}</button></div>
      <div class="modal-body"><p style="margin:0;color:var(--muted)">“${escapeHtml(n.title||'Untitled')}” will be permanently deleted.</p></div>
      <div class="modal-foot"><button class="btn ghost" data-close>Cancel</button><button class="btn danger" id="cdel">Delete</button></div></div>`);
    document.getElementById('cdel').addEventListener('click',()=>{ Store.removeNote(n.id); this.activeId=null; closeModal(); toast('Note deleted'); this.render(host,''); App.injectIcons(host); });
  },

  iconPicker(n, host){
    openModal(`<div class="modal" style="max-width:380px"><div class="modal-head"><h3>Pick an icon</h3><button class="x-btn" data-close>${Icon.svg('x',{size:16})}</button></div>
      <div class="modal-body"><div class="icon-pick">${NOTE_ICON_SET.map(name=>`<button data-i="${name}" class="${name===noteIcon(n)?'sel':''}">${Icon.svg(name,{size:20})}</button>`).join('')}</div></div></div>`);
    document.getElementById('modalRoot').querySelectorAll('[data-i]').forEach(b=>b.addEventListener('click',()=>{
      Store.updateNote(n.id,{icon:b.dataset.i}); closeModal(); this.render(host,''); App.injectIcons(host);
    }));
  },

  /* ---- slash command menu ---- */
  SLASH:[
    {cmd:'h1', ic:'pilcrow', name:'Heading 1', sub:'Big section heading'},
    {cmd:'h2', ic:'pilcrow', name:'Heading 2', sub:'Medium heading'},
    {cmd:'h3', ic:'pilcrow', name:'Heading 3', sub:'Small heading'},
    {cmd:'todo', ic:'checkSquare', name:'To-do list', sub:'Checkbox items'},
    {cmd:'ul', ic:'list', name:'Bulleted list', sub:'Simple bullets'},
    {cmd:'ol', ic:'listOrdered', name:'Numbered list', sub:'Ordered items'},
    {cmd:'quote', ic:'quote', name:'Quote', sub:'Callout / quote'},
    {cmd:'code', ic:'code', name:'Code block', sub:'Monospace block'},
    {cmd:'divider', ic:'divider', name:'Divider', sub:'Horizontal line'}
  ],
  handleSlash(e, body){
    if (['ArrowUp','ArrowDown','Enter','Escape'].includes(e.key) && document.querySelector('.slash-menu')) return;
    const sel = window.getSelection();
    if (!sel.rangeCount) return;
    const range = sel.getRangeAt(0);
    let node = range.startContainer, off = range.startOffset, before;
    if (node.nodeType === 3){
      before = (node.textContent || '').slice(0, off);
    } else {
      const child = node.childNodes[off-1];
      if (child && child.nodeType === 3){ node = child; off = child.textContent.length; before = child.textContent; }
      else { before = ''; }
    }
    const m = before.match(/(^|\s)\/(\w*)$/);
    if (m){
      this.slashNode = node; this.slashOff = off; this.slashQuery = m[2];
      this.showSlashMenu(range, body);
    } else {
      this.closeSlashMenu();
    }
  },
  showSlashMenu(range, body){
    this.closeSlashMenu();
    const rect = range.getBoundingClientRect();
    const items = this.SLASH.filter(s=>!this.slashQuery || s.name.toLowerCase().includes(this.slashQuery.toLowerCase()) || s.cmd.includes(this.slashQuery.toLowerCase()));
    if (!items.length) return;
    const menu = document.createElement('div');
    menu.className = 'slash-menu';
    menu.innerHTML = items.map((s,i)=>`<div class="slash-item ${i===0?'sel':''}" data-cmd="${s.cmd}"><span class="si-ic">${Icon.svg(s.ic,{size:16})}</span><div><div class="si-name">${s.name}</div><div class="si-sub">${s.sub}</div></div></div>`).join('');
    document.body.appendChild(menu);
    const top = rect.bottom + 6, left = rect.left;
    menu.style.top = Math.min(top, innerHeight-menu.offsetHeight-10)+'px';
    menu.style.left = Math.min(left, innerWidth-250)+'px';
    this.slashItems = items;
    this.slashSel = 0;

    menu.querySelectorAll('.slash-item').forEach((it)=>it.addEventListener('mousedown', e=>{
      e.preventDefault(); this.applySlash(it.dataset.cmd, body);
    }));
    this._slashKey = (e)=>{
      const its = menu.querySelectorAll('.slash-item');
      if (e.key==='ArrowDown'){ e.preventDefault(); this.slashSel=(this.slashSel+1)%its.length; }
      else if (e.key==='ArrowUp'){ e.preventDefault(); this.slashSel=(this.slashSel-1+its.length)%its.length; }
      else if (e.key==='Enter'){ e.preventDefault(); this.applySlash(its[this.slashSel].dataset.cmd, body); return; }
      else if (e.key==='Escape'){ this.closeSlashMenu(); return; }
      else return;
      its.forEach((x,i)=>x.classList.toggle('sel', i===this.slashSel));
    };
    body.addEventListener('keydown', this._slashKey);
  },
  applySlash(cmd, body){
    try{
      const node = this.slashNode;
      const txt = node.textContent;
      const off = this.slashOff;
      const slashIdx = txt.lastIndexOf('/', off-1);
      if (slashIdx>=0){
        const r = document.createRange();
        r.setStart(node, slashIdx); r.setEnd(node, off);
        r.deleteContents();
        const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
      }
    }catch(err){}
    this.closeSlashMenu();
    const host = document.getElementById('viewHost');
    this.exec(cmd, body, host);
  },
  closeSlashMenu(){
    const m = document.querySelector('.slash-menu');
    if (m){ if(this._slashKey){ const b=document.getElementById('noteBody'); b&&b.removeEventListener('keydown', this._slashKey); } m.remove(); }
  },

  queueSave(host){
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(()=>{
      const n = Store.note(this.activeId); if(!n) return;
      const title = document.getElementById('noteTitle');
      const body = document.getElementById('noteBody');
      if (!title || !body) return;
      Store.updateNote(n.id, { title:title.value, content:body.innerHTML, updatedAt:Date.now() });
      const li = document.querySelector('.note-list-item.active');
      if (li){
        li.querySelector('.nli-title').innerHTML = `${n.pinned?Icon.svg('pin',{size:12,cls:'pin-i'}):''}${Icon.svg(noteIcon(n),{size:15})}<span class="t">${escapeHtml(title.value||'Untitled')}</span>`;
        let prevEl = li.querySelector('.nli-prev');
        const prevTxt = this.plain(body.innerHTML).slice(0,90);
        if (prevEl) prevEl.textContent = prevTxt;
        li.querySelector('.nli-date').textContent = 'just now';
      }
    }, 400);
  },

  plain(html){
    const d = document.createElement('div'); d.innerHTML = html||'';
    return (d.textContent||'').replace(/\s+/g,' ').trim();
  }
};
