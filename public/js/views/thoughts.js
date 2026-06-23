/* ===========================================================
   Zoi — Thought Parking (park rough thoughts, set reminders)
   =========================================================== */
Views.thoughts = {
  filter: 'active',

  render(host, search=''){
    const all = Store.data.thoughts;
    const q = (search||'').toLowerCase();
    let list = all;
    if (this.filter==='active') list = list.filter(t=>!t.resolved);
    else if (this.filter==='resolved') list = list.filter(t=>t.resolved);
    else if (this.filter==='reminders') list = list.filter(t=>t.reminderAt && !t.resolved);
    if (q) list = list.filter(t=>t.text.toLowerCase().includes(q) || (t.tags||[]).join(' ').toLowerCase().includes(q));
    list = list.slice().sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0) || b.createdAt-a.createdAt);

    const counts = {
      active: all.filter(t=>!t.resolved).length,
      reminders: all.filter(t=>t.reminderAt && !t.resolved).length,
      resolved: all.filter(t=>t.resolved).length,
      all: all.length
    };

    host.innerHTML = `
      <div class="section-head">
        <div>
          <h2>${t('thoughts.title')}</h2>
          <div class="sub">${t('thoughts.sub',{n:counts.active})}</div>
        </div>
      </div>

      <div class="thoughts-toolbar">
        <div class="park-input">
          <span class="road">${Icon.svg('parking',{size:18})}</span>
          <input id="thoughtInput" placeholder="${t('thoughts.placeholder')}" />
          <button class="icon-btn" id="addReminderToggle" title="Add a reminder" style="width:36px;height:36px">${Icon.svg('clock',{size:16})}</button>
          <button class="btn primary" id="parkBtn">${t('thoughts.parkIt')}</button>
        </div>
      </div>
      <div id="reminderRow" style="display:none;margin:-8px 0 16px">
        <div class="grid-2" style="max-width:420px">
          <label class="field" style="margin:0"><span>Remind me on</span><input class="input" id="remDate" type="date"/></label>
          <label class="field" style="margin:0"><span>At</span><input class="input" id="remTime" type="time"/></label>
        </div>
      </div>

      <div class="btn-row" style="margin-bottom:18px">
        <span class="chip ${this.filter==='active'?'active':''}" data-f="active">${Icon.svg('parking',{size:13})} ${t('thoughts.parked')} (${counts.active})</span>
        <span class="chip ${this.filter==='reminders'?'active':''}" data-f="reminders">${Icon.svg('clock',{size:13})} ${t('thoughts.reminders')} (${counts.reminders})</span>
        <span class="chip ${this.filter==='resolved'?'active':''}" data-f="resolved">${Icon.svg('check',{size:13})} ${t('thoughts.cleared')} (${counts.resolved})</span>
        <span class="chip ${this.filter==='all'?'active':''}" data-f="all">${t('common.all')} (${counts.all})</span>
      </div>

      <div id="lotHost"></div>`;

    const lotHost = host.querySelector('#lotHost');
    if (!list.length){
      lotHost.innerHTML = `<div class="empty"><div class="big">${Icon.svg('parking',{size:48,sw:1.5})}</div><h3>${q?'No matching thoughts':'The lot is empty'}</h3><p>${q?'Try another search.':'Type a thought above and park it for later.'}</p></div>`;
    } else {
      const lot = document.createElement('div');
      lot.className = 'lot';
      list.forEach((t,i)=> lot.appendChild(this.spot(t, i+1)));
      lotHost.appendChild(lot);
    }

    const input = host.querySelector('#thoughtInput');
    const park = ()=>{
      const text = input.value.trim();
      if (!text){ input.focus(); return; }
      let reminderAt = null;
      const date = host.querySelector('#remDate').value, time = host.querySelector('#remTime').value;
      if (date){
        reminderAt = new Date(`${date}T${time||'09:00'}`).getTime();
        if (isNaN(reminderAt)) reminderAt = null;
      }
      Store.addThought({ id:uid(), text, createdAt:Date.now(), tags:this.extractTags(text), reminderAt, reminded:false, resolved:false, pinned:false });
      toast(reminderAt?`Parked · reminder ${D.relFuture(reminderAt)}`:'Thought parked','success', reminderAt?'clock':'parking');
      if (reminderAt) App.maybeRequestNotif();
      this.render(host, search); App.injectIcons(host);
    };
    host.querySelector('#parkBtn').addEventListener('click', park);
    input.addEventListener('keydown', e=>{ if(e.key==='Enter') park(); });
    host.querySelector('#addReminderToggle').addEventListener('click', e=>{
      const row = host.querySelector('#reminderRow');
      const show = row.style.display==='none';
      row.style.display = show?'block':'none';
      e.currentTarget.classList.toggle('on', show);
      if (show && !host.querySelector('#remDate').value){ host.querySelector('#remDate').value = D.today(); }
    });
    host.querySelectorAll('[data-f]').forEach(c=>c.addEventListener('click',()=>{ this.filter=c.dataset.f; this.render(host, search); App.injectIcons(host); }));

    setTimeout(()=>input && input.focus(), 50);
  },

  spot(t, num){
    const el = document.createElement('div');
    el.className = 'spot fade-in' + (t.resolved?' resolved':'');
    el.style.borderTopColor = t.color || 'var(--accent)';
    const due = t.reminderAt && t.reminderAt <= Date.now();
    el.innerHTML = `
      <div class="ptag">P</div>
      <div class="txt">${this.linkify(escapeHtml(t.text))}</div>
      <div class="meta">
        <span>${D.relTime(t.createdAt)}</span>
        ${t.reminderAt?`<span class="reminder-badge ${due?'due':''}">${Icon.svg('clock',{size:12})} ${due?'due now':D.relFuture(t.reminderAt)}</span>`:''}
        ${(t.tags||[]).map(tg=>`<span class="tag">#${escapeHtml(tg)}</span>`).join('')}
      </div>
      <div class="spot-actions">
        <button class="mini-btn" data-act="resolve" title="${t.resolved?'Restore':'Clear'}">${Icon.svg(t.resolved?'rotate':'check',{size:14})}</button>
        <button class="mini-btn ${t.pinned?'on':''}" data-act="pin" title="${t.pinned?'Unpin':'Pin'}">${Icon.svg('pin',{size:14})}</button>
        <button class="mini-btn ${t.reminderAt?'on':''}" data-act="remind" title="Reminder">${Icon.svg('clock',{size:14})}</button>
        <button class="mini-btn" data-act="edit" title="Edit">${Icon.svg('pencil',{size:14})}</button>
        <button class="mini-btn" data-act="del" title="Delete">${Icon.svg('trash',{size:14})}</button>
      </div>`;

    el.querySelectorAll('[data-act]').forEach(b=>b.addEventListener('click', e=>{
      e.stopPropagation();
      const act = b.dataset.act;
      if (act==='resolve'){ Store.updateThought(t.id,{resolved:!t.resolved}); toast(t.resolved?'Restored':'Cleared'); App.refresh(); }
      else if (act==='pin'){ Store.updateThought(t.id,{pinned:!t.pinned}); App.refresh(); }
      else if (act==='del'){ Store.removeThought(t.id); toast('Removed'); App.refresh(); }
      else if (act==='edit'){ this.editModal(t); }
      else if (act==='remind'){ this.remindModal(t); }
    }));
    return el;
  },

  editModal(t){
    openModal(`<div class="modal"><div class="modal-head"><h3>Edit thought</h3><button class="x-btn" data-close>${Icon.svg('x',{size:16})}</button></div>
      <div class="modal-body"><textarea class="input" id="edTxt" rows="5">${escapeHtml(t.text)}</textarea></div>
      <div class="modal-foot"><button class="btn ghost" data-close>Cancel</button><button class="btn primary" id="edSave">Save</button></div></div>`);
    document.getElementById('edSave').addEventListener('click',()=>{
      const v = document.getElementById('edTxt').value.trim();
      if(!v){ toast('Thought is empty','warn'); return; }
      Store.updateThought(t.id,{text:v, tags:this.extractTags(v)});
      closeModal(); toast('Saved'); App.refresh();
    });
  },

  remindModal(t){
    const d = t.reminderAt ? new Date(t.reminderAt) : new Date(Date.now()+3600000);
    const dateVal = D.key(d);
    const timeVal = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
    openModal(`<div class="modal"><div class="modal-head"><h3>Set reminder</h3><button class="x-btn" data-close>${Icon.svg('x',{size:16})}</button></div>
      <div class="modal-body">
        <p style="margin:0 0 14px;color:var(--muted)">“${escapeHtml(t.text.slice(0,80))}${t.text.length>80?'…':''}”</p>
        <div class="grid-2"><label class="field" style="margin:0"><span>Date</span><input class="input" id="rmD" type="date" value="${dateVal}"/></label>
        <label class="field" style="margin:0"><span>Time</span><input class="input" id="rmT" type="time" value="${timeVal}"/></label></div>
        <div class="btn-row" style="margin-top:6px">
          <button class="chip" data-quick="1">In 1 hour</button>
          <button class="chip" data-quick="3">In 3 hours</button>
          <button class="chip" data-quick="tom">Tomorrow 9am</button>
          <button class="chip" data-quick="week">Next week</button>
        </div>
      </div>
      <div class="modal-foot">${t.reminderAt?'<button class="btn danger" id="rmClear" style="margin-right:auto">Remove</button>':''}<button class="btn ghost" data-close>Cancel</button><button class="btn primary" id="rmSave">Set reminder</button></div></div>`);
    const root = document.getElementById('modalRoot');
    root.querySelectorAll('[data-quick]').forEach(b=>b.addEventListener('click',()=>{
      const q=b.dataset.quick; let dt=new Date();
      if(q==='1')dt=new Date(Date.now()+3600000); else if(q==='3')dt=new Date(Date.now()+3*3600000);
      else if(q==='tom'){dt=new Date();dt.setDate(dt.getDate()+1);dt.setHours(9,0,0,0);}
      else if(q==='week'){dt=new Date();dt.setDate(dt.getDate()+7);dt.setHours(9,0,0,0);}
      root.querySelector('#rmD').value=D.key(dt);
      root.querySelector('#rmT').value=`${String(dt.getHours()).padStart(2,'0')}:${String(dt.getMinutes()).padStart(2,'0')}`;
    }));
    root.querySelector('#rmSave').addEventListener('click',()=>{
      const date=root.querySelector('#rmD').value, time=root.querySelector('#rmT').value||'09:00';
      const ts=new Date(`${date}T${time}`).getTime();
      if(isNaN(ts)){ toast('Pick a valid date','warn'); return; }
      Store.updateThought(t.id,{reminderAt:ts, reminded:ts>Date.now()?false:true});
      closeModal(); toast(`Reminder set · ${D.relFuture(ts)}`,'success','clock');
      App.maybeRequestNotif();
      App.refresh();
    });
    const clr=root.querySelector('#rmClear'); if(clr)clr.addEventListener('click',()=>{ Store.updateThought(t.id,{reminderAt:null,reminded:false}); closeModal(); toast('Reminder removed'); App.refresh(); });
  },

  extractTags(text){
    const m = text.match(/#([\w-]+)/g) || [];
    return [...new Set(m.map(t=>t.slice(1)))];
  },
  linkify(html){
    return html
      .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener" style="color:var(--accent-2)">$1</a>')
      .replace(/#([\w-]+)/g, '<span style="color:var(--accent-2)">#$1</span>');
  }
};
