(function(){
  'use strict';

  // ----- Utilities -----
  const qs = (sel, ctx=document) => ctx.querySelector(sel);
  const qsa = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));

  const STORAGE_KEY = 'petRegistry.v1';

  function showToast(msg, timeout=2200){
    const t = qs('#toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(()=> t.classList.remove('show'), timeout);
  }

  // date helpers (dd/mm/yyyy)
  const dateRe = /^(\d{2})\/(\d{2})\/(\d{4})$/;
  function isValidDateDDMMYYYY(str){
    if(!dateRe.test(str)) return false;
    const [_, dd, mm, yyyy] = str.match(dateRe);
    const d = new Date(+yyyy, +mm-1, +dd);
    return d.getFullYear()==+yyyy && (d.getMonth()+1)==+mm && d.getDate()==+dd;
  }
  function fmt(d){
    if(!d) return '';
    const dd = String(d.getDate()).padStart(2,'0');
    const mm = String(d.getMonth()+1).padStart(2,'0');
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }
  function parseDDMMYYYY(str){
    if(!isValidDateDDMMYYYY(str)) return null;
    const [_, dd, mm, yyyy] = str.match(dateRe);
    return new Date(+yyyy, +mm-1, +dd);
  }

  // ----- State -----
  let pets = loadPets();
  let editingId = null; // id string when editing
  let currentVaccines = []; // temp for the form
  let editingVaccineIndex = null;

  // Vaccine DB API
  const ctxBase = (function(){
    const p = window.location.pathname;
    // Prefer base before '/pet-registry' if present, else before '/grayscale'
    const j = p.indexOf('/pet-registry');
    if(j>=0) return p.substring(0,j);
    const i = p.indexOf('/grayscale');
    return i>=0 ? p.substring(0,i) : '';
  })();
  function toForm(obj){ const p=new URLSearchParams(); Object.entries(obj).forEach(([k,v])=>{ if(v!=null) p.append(k,String(v)); }); return p.toString(); }
  const VaccineAPI = {
    list: (petId)=> fetch(`${ctxBase}/vaccines?action=list&format=json&petId=${encodeURIComponent(petId)}`).then(r=>r.json()),
    create: (petId,v)=> fetch(`${ctxBase}/vaccines?action=create&format=json`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded; charset=UTF-8'},body: toForm({petId, nombre:v.name, fechaAplicacion:v.date, proximaFecha:v.nextDate||'', veterinario:v.vet||'', observaciones:v.notes||''})}).then(r=>r.json()),
    update: (petId,v,id)=> fetch(`${ctxBase}/vaccines?action=update&format=json`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded; charset=UTF-8'},body: toForm({id, petId, nombre:v.name, fechaAplicacion:v.date, proximaFecha:v.nextDate||'', veterinario:v.vet||'', observaciones:v.notes||''})}).then(r=>r.json()),
    delete: (id,petId)=> fetch(`${ctxBase}/vaccines?action=delete&format=json&id=${encodeURIComponent(id)}&petId=${encodeURIComponent(petId)}`).then(r=>({ok:r.ok}))
  };

  function loadPets(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      if(!raw) return [];
      const data = JSON.parse(raw);
      return Array.isArray(data) ? data : [];
    }catch(e){
      console.warn('Failed loading pets', e);
      return [];
    }
  }
  function savePets(){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pets));
  }

  // ----- Routing between views -----
  const viewList = qs('#view-pet-list');
  const viewForm = qs('#view-register');
  const viewTitle = qs('#view-title');
  const btnNew = qs('#btn-new');
  const menuButtons = qsa('.menu-item');

  function showView(which){
    qsa('.view').forEach(v=>v.classList.remove('visible'));
    if(which==='list'){
      viewList.classList.add('visible');
      viewTitle.textContent = 'Mascotas Registradas';
      qs('.menu .menu-item.active')?.classList.remove('active');
      qsa('.menu .menu-item').find(b=>b.dataset.view==='pet-list')?.classList.add('active');
      btnNew.style.display='inline-flex';
    }else{
      viewForm.classList.add('visible');
      viewTitle.textContent = editingId ? 'Editar Mascota' : 'Registrar Mascota';
      qs('.menu .menu-item.active')?.classList.remove('active');
      qsa('.menu .menu-item').find(b=>b.dataset.view==='register')?.classList.add('active');
      btnNew.style.display='none';
    }
  }

  // ----- Elements -----
  const petForm = qs('#petForm');
  const fields = {
    id: qs('#id'),
    name: qs('#name'),
    breed: qs('#breed'),
    age: qs('#age'),
    type: qs('#type'),
    typeOther: qs('#typeOther'),
    gender: qs('#gender'),
    origin: qs('#origin'),
    admissionDate: qs('#admissionDate'),
    price: qs('#price'),
    weight: qs('#weight'),
    medicalNotes: qs('#medicalNotes'),
    careHistory: qs('#careHistory')
  };
  const typeOtherField = qs('#typeOtherField');
  const btnSave = qs('#btn-save');
  const btnCancel = qs('#btn-cancel');
  const btnDelete = qs('#btn-delete');

  // vaccine modal
  const modalVac = qs('#modal-vaccine');
  const vaccineForm = qs('#vaccineForm');
  const modalVacTitle = qs('#modalVaccineTitle');
  const vFields = {
    vName: qs('#vName'),
    vDate: qs('#vDate'),
    vNextDate: qs('#vNextDate'),
    vVet: qs('#vVet'),
    vNotes: qs('#vNotes')
  };

  // confirm modal
  const modalConfirm = qs('#modal-confirm');
  const confirmDelete = qs('#confirmDelete');

  // list table and filters
  const petsTbody = qs('#petsTable tbody');
  const vaccinesTbody = qs('#vaccinesTable tbody');
  const filterType = qs('#filterType');
  const filterTypeOther = qs('#filterTypeOther');
  const filterTypeOtherField = qs('#filterTypeOtherField');
  const filterGender = qs('#filterGender');
  const searchName = qs('#searchName');
  const filterDate = qs('#filterDate');

  // ----- Rendering -----
  function renderPets(){
    const term = searchName.value.trim().toLowerCase();
    const fType = filterType.value;
    const fTypeOther = (fType==='Otro') ? (filterTypeOther.value.trim().toLowerCase()) : '';
    const fGender = filterGender.value;
    const fDate = filterDate.value.trim();
    const baseTypes = ['Perro','Gato','Ave'];

    const rows = pets
      // Name/ID prefix search
      .filter(p => {
        if(!term) return true;
        const id = String(p.id).toLowerCase();
        const name = String(p.name).toLowerCase();
        return id.startsWith(term) || name.startsWith(term);
      })
      .filter(p => {
        if(!fType) return true;
        if(fType==='Otro'){
          if(fTypeOther) return (p.type||'').toLowerCase().startsWith(fTypeOther);
          return !baseTypes.includes(p.type);
        }
        return p.type===fType;
      })
      .filter(p => !fGender || p.gender===fGender)
      .filter(p => !fDate || String(p.admissionDate||'').startsWith(fDate))
      .map(p => {
        const lastVac = p.vaccines && p.vaccines.length ? p.vaccines[p.vaccines.length-1] : null;
        return `<tr>
          <td>${escapeHtml(p.id)}</td>
          <td>${escapeHtml(p.name)}</td>
          <td>${escapeHtml(p.breed)}</td>
          <td>${escapeHtml(p.type)}</td>
          <td>${escapeHtml(p.gender)}</td>
          <td>${lastVac ? escapeHtml(lastVac.date) : '-'}</td>
          <td>
            <button class="btn" data-action="view" data-id="${encodeURIComponent(p.id)}">Ver</button>
            <button class="btn" data-action="edit" data-id="${encodeURIComponent(p.id)}">Editar</button>
            <button class="btn btn-danger" data-action="delete" data-id="${encodeURIComponent(p.id)}">Eliminar</button>
          </td>
        </tr>`;
      }).join('');
    petsTbody.innerHTML = rows || '<tr><td colspan="7">No hay mascotas registradas.</td></tr>';
  }

  function renderVaccines(){
    vaccinesTbody.innerHTML = (currentVaccines||[]).map((v,i)=>`
      <tr>
        <td>${escapeHtml(v.name)}</td>
        <td>${escapeHtml(v.date)}</td>
        <td>${escapeHtml(v.nextDate||'')}</td>
        <td>${escapeHtml(v.vet||'')}</td>
        <td>${escapeHtml(v.notes||'')}</td>
        <td>
          <button class="btn" data-action="v-edit" data-index="${i}">Editar</button>
          <button class="btn btn-danger" data-action="v-del" data-index="${i}">Borrar</button>
        </td>
      </tr>
    `).join('') || '<tr><td colspan="6">Sin vacunas registradas.</td></tr>';
  }

  function fillForm(p){
    Object.assign(fields.id, {value:p?.id||''});
    fields.id.disabled = !!editingId; // prevent changing primary key when editing
    fields.name.value = p?.name||'';
    fields.breed.value = p?.breed||'';
    fields.age.value = p?.age??'';
    // Detect base types vs custom
    const baseTypes = ['Perro','Gato','Ave'];
    if(p?.type && baseTypes.includes(p.type)){
      fields.type.value = p.type;
      fields.typeOther.value = '';
      typeOtherField.hidden = true;
    }else if(p?.type){
      fields.type.value = 'Otro';
      fields.typeOther.value = p.type;
      typeOtherField.hidden = false;
    }else{
      fields.type.value = '';
      fields.typeOther.value = '';
      typeOtherField.hidden = true;
    }
    fields.gender.value = p?.gender||'';
    fields.origin.value = p?.origin||'';
    fields.admissionDate.value = p?.admissionDate||'';
    fields.price.value = p?.price??'';
    fields.weight.value = p?.weight??'';
    fields.medicalNotes.value = p?.medicalNotes||'';
    fields.careHistory.value = p?.careHistory||'';
    currentVaccines = Array.isArray(p?.vaccines) ? [...p.vaccines] : [];
    renderVaccines();
    btnDelete.hidden = !editingId;
  }

  function getFormData(){
    const chosenType = (fields.type.value==='Otro') ? fields.typeOther.value.trim() : fields.type.value;
    return {
      id: fields.id.value.trim(),
      name: fields.name.value.trim(),
      breed: fields.breed.value.trim(),
      age: Number(fields.age.value),
      type: chosenType,
      gender: fields.gender.value,
      origin: fields.origin.value.trim(),
      admissionDate: fields.admissionDate.value.trim(),
      price: fields.price.value ? Number(fields.price.value) : null,
      weight: Number(fields.weight.value),
      medicalNotes: fields.medicalNotes.value.trim(),
      careHistory: fields.careHistory.value.trim(),
      vaccines: [...currentVaccines]
    };
  }

  function clearErrors(){
    qsa('.error').forEach(e=>e.textContent='');
  }
  function setError(name, msg){
    const el = qs(`[data-error-for="${name}"]`);
    if(el) el.textContent = msg || '';
  }

  function validatePet(p, isEdit){
    clearErrors();
    let ok = true;
    const required = [
      ['id', p.id],
      ['name', p.name],
      ['breed', p.breed],
      ['age', isFinite(p.age) && p.age>=0],
      ['type', p.type],
      ['gender', p.gender],
      ['origin', p.origin],
      ['admissionDate', p.admissionDate],
      ['weight', isFinite(p.weight) && p.weight>=0]
    ];
    for(const [k,v] of required){ if(!v){ setError(k,'Campo obligatorio'); ok=false; } }
    if(fields.type.value==='Otro' && !fields.typeOther.value.trim()){ setError('typeOther','Campo obligatorio'); ok=false; }
    if(p.id && !isEdit && pets.some(x=>x.id.toLowerCase()===p.id.toLowerCase())){ setError('id','ID ya existe'); ok=false; }
    return ok; // no formato estricto de fecha aquí
  }

  // ----- Event wiring -----
  // top buttons
  btnNew.addEventListener('click', ()=>{
    editingId = null;
    fillForm(null);
    showView('form');
  });

  // left menu basic routing
  menuButtons.forEach(b=>{
    b.addEventListener('click', ()=>{
      if(b.dataset.view==='register'){
        editingId = null; fillForm(null); showView('form');
      } else if(b.dataset.view==='pet-list'){
        showView('list');
      }
    });
  });

  // filters
  ;[filterType, filterGender, searchName, filterDate].forEach(el=>{
    el.addEventListener('input', renderPets);
  });
  filterType.addEventListener('change', ()=>{
    const isOther = filterType.value==='Otro';
    filterTypeOtherField.hidden = !isOther;
    if(!isOther){ filterTypeOther.value=''; }
    renderPets();
  });
  filterTypeOther.addEventListener('input', renderPets);

  // toggle form other-type
  fields.type.addEventListener('change', ()=>{
    const isOther = fields.type.value==='Otro';
    typeOtherField.hidden = !isOther;
    if(!isOther){ fields.typeOther.value=''; setError('typeOther',''); }
  });

  // table actions (view/edit/delete)
  petsTbody.addEventListener('click', (e)=>{
    const btn = e.target.closest('button');
    if(!btn) return;
    const id = decodeURIComponent(btn.dataset.id||'');
    const pet = pets.find(p=>p.id===id);
    if(!pet) return;
    const action = btn.dataset.action;
    if(action==='edit'){
      editingId = id; fillForm(pet);
      VaccineAPI.list(editingId).then(list=>{
        if(Array.isArray(list)){
          currentVaccines = list.map(v=>({
            id: v.id,
            name: v.name || v.nombre || '',
            date: v.date || v.fechaAplicacion || '',
            nextDate: v.nextDate || v.proximaFecha || '',
            vet: v.vet || v.veterinario || '',
            notes: v.notes || v.observaciones || ''
          }));
          renderVaccines();
        }
      }).catch(()=>{});
      showView('form');
    }else if(action==='delete'){
      openConfirm(()=>{
        pets = pets.filter(p=>p.id!==id);
        savePets(); renderPets(); showToast('Mascota eliminada');
      });
    }else if(action==='view'){
      showPetDetails(pet);
    }
  });

  function showPetDetails(p){
    // reuse vaccine modal card as simple viewer? Better quick alert-like modal.
    const m = document.createElement('div');
    m.className = 'modal';
    m.style.display='flex';
    m.innerHTML = `<div class="modal-card">
      <header class="modal-header"><h3>Detalle de Mascota</h3></header>
      <div class="modal-body">
        <div class="grid">
          <div class="field"><label>ID</label><input value="${escapeHtml(p.id)}" disabled></div>
          <div class="field"><label>Nombre</label><input value="${escapeHtml(p.name)}" disabled></div>
          <div class="field"><label>Raza</label><input value="${escapeHtml(p.breed)}" disabled></div>
          <div class="field"><label>Edad</label><input value="${escapeHtml(String(p.age))}" disabled></div>
          <div class="field"><label>Tipo</label><input value="${escapeHtml(p.type)}" disabled></div>
          <div class="field"><label>Género</label><input value="${escapeHtml(p.gender)}" disabled></div>
          <div class="field"><label>Origen</label><input value="${escapeHtml(p.origin)}" disabled></div>
          <div class="field"><label>Ingreso</label><input value="${escapeHtml(p.admissionDate)}" disabled></div>
          <div class="field"><label>Peso</label><input value="${escapeHtml(String(p.weight))}" disabled></div>
          <div class="field"><label>Precio</label><input value="${p.price!=null?escapeHtml(String(p.price)):'-'}" disabled></div>
          <div class="field span-2"><label>Observaciones</label><input value="${escapeHtml(p.medicalNotes||'')}" disabled></div>
          <div class="field span-2"><label>Historia</label><input value="${escapeHtml(p.careHistory||'')}" disabled></div>
        </div>
        <div class="vac-card" style="margin-top:10px">
          <h4>Vacunas</h4>
          <div class="table-wrap"><table class="table wrap"><thead><tr><th>Vacuna</th><th>Aplicación</th><th>Próxima</th><th>Veterinario</th><th>Obs.</th></tr></thead>
          <tbody>
            ${(p.vaccines||[]).map(v=>`<tr><td>${escapeHtml(v.name)}</td><td>${escapeHtml(v.date)}</td><td>${escapeHtml(v.nextDate||'')}</td><td>${escapeHtml(v.vet||'')}</td><td>${escapeHtml(v.notes||'')}</td></tr>`).join('') || '<tr><td colspan="5">Sin vacunas</td></tr>'}
          </tbody></table></div>
        </div>
      </div>
      <footer class="modal-footer"><button class="btn" data-close>Cerrar</button></footer>
    </div>`;
    document.body.appendChild(m);
    m.addEventListener('click', (ev)=>{ if(ev.target===m || ev.target.hasAttribute('data-close')){ m.remove(); }});
  }

  // form submit
  petForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const data = getFormData();
    const ok = validatePet(data, !!editingId);
    if(!ok){ showToast('Complete los campos obligatorios'); return; }
    if(editingId){
      const ix = pets.findIndex(p=>p.id===editingId);
      if(ix>=0){ pets[ix] = data; savePets(); showToast('Mascota actualizada'); }
    }else{
      pets.push(data); savePets(); showToast('Mascota registrada');
      // Try to persist vaccines to DB if user provided an ID
      if(data.id){ currentVaccines.forEach(v=>{ VaccineAPI.create(data.id, v).catch(()=>{}); }); }
    }
    editingId = null; fillForm(null); showView('list'); renderPets();
  });

  btnCancel.addEventListener('click', ()=>{ editingId=null; fillForm(null); showView('list'); });

  btnDelete.addEventListener('click', ()=>{
    if(!editingId) return;
    openConfirm(()=>{
      pets = pets.filter(p=>p.id!==editingId);
      savePets(); showView('list'); renderPets(); showToast('Mascota eliminada');
    });
  });

  // vaccines actions inside form
  qs('#btn-add-vaccine').addEventListener('click', ()=>{
    editingVaccineIndex = null;
    vaccineForm.reset();
    clearVaccineErrors();
    modalVacTitle.textContent = 'Agregar Vacuna';
    openModal(modalVac);
  });

  vaccinesTbody.addEventListener('click', (e)=>{
    const btn = e.target.closest('button');
    if(!btn) return;
    const action = btn.dataset.action;
    const index = Number(btn.dataset.index);
    if(action==='v-edit'){
      const v = currentVaccines[index];
      if(!v) return;
      editingVaccineIndex = index;
      modalVacTitle.textContent = 'Editar Vacuna';
      vFields.vName.value = v.name||'';
      vFields.vDate.value = v.date||'';
      vFields.vNextDate.value = v.nextDate||'';
      vFields.vVet.value = v.vet||'';
      vFields.vNotes.value = v.notes||'';
      clearVaccineErrors();
      openModal(modalVac);
    } else if(action==='v-del'){
      currentVaccines.splice(index,1);
      renderVaccines();
    }
  });

  function clearVaccineErrors(){
    ['vName','vDate'].forEach(k=> setVaccineError(k,''));
  }
  function setVaccineError(name,msg){
    const el = qs(`[data-error-for="${name}"]`);
    if(el) el.textContent = msg || '';
  }

  vaccineForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    clearVaccineErrors();
    const v = {
      name: vFields.vName.value.trim(),
      date: vFields.vDate.value.trim(),
      nextDate: vFields.vNextDate.value.trim(),
      vet: vFields.vVet.value.trim(),
      notes: vFields.vNotes.value.trim()
    };
    let ok = true;
    if(!v.name){ setVaccineError('vName','Campo obligatorio'); ok=false; }
    if(!v.date){ setVaccineError('vDate','Campo obligatorio'); ok=false; }
    if(!ok) return;
    if(editingId){
      if(editingVaccineIndex==null){
        VaccineAPI.create(editingId, v).then(resp=>{
          currentVaccines.push(Object.assign({}, v, {id: resp?.id}));
          renderVaccines(); showToast('Vacuna guardada');
        }).catch(()=>{ currentVaccines.push(v); renderVaccines(); showToast('Vacuna agregada (local)'); });
      } else {
        const existing = currentVaccines[editingVaccineIndex];
        const vid = existing && existing.id;
        if(vid!=null){
          VaccineAPI.update(editingId, v, vid).then(()=>{ currentVaccines[editingVaccineIndex]=Object.assign({}, v, {id: vid}); renderVaccines(); showToast('Vacuna actualizada'); }).catch(()=>{ currentVaccines[editingVaccineIndex]=v; renderVaccines(); showToast('Actualizada localmente'); });
        } else {
          VaccineAPI.create(editingId, v).then(resp=>{ currentVaccines[editingVaccineIndex]=Object.assign({}, v, {id: resp?.id}); renderVaccines(); showToast('Vacuna guardada'); }).catch(()=>{ currentVaccines[editingVaccineIndex]=v; renderVaccines(); showToast('Actualizada localmente'); });
        }
      }
    } else {
      if(editingVaccineIndex==null){ currentVaccines.push(v); } else { currentVaccines[editingVaccineIndex]=v; }
      renderVaccines();
    }
    closeModal(modalVac);
  });

  // ----- Modals helpers -----
  function openModal(m){ m.setAttribute('aria-hidden','false'); }
  function closeModal(m){ m.setAttribute('aria-hidden','true'); }
  qsa('[data-close]').forEach(el=> el.addEventListener('click', ()=> closeModal(el.closest('.modal'))));
  qsa('.modal').forEach(m=> m.addEventListener('click', (e)=>{ if(e.target===m) closeModal(m); }));
  function openConfirm(onConfirm){
    openModal(modalConfirm);
    const handler = ()=>{ confirmDelete.removeEventListener('click', handler); closeModal(modalConfirm); onConfirm&&onConfirm(); };
    const cancelHandler = ()=>{ confirmDelete.removeEventListener('click', handler); };
    confirmDelete.addEventListener('click', handler, {once:true});
    modalConfirm.addEventListener('click', (e)=>{ if(e.target.hasAttribute && e.target.hasAttribute('data-close')) cancelHandler(); }, {once:true});
  }

  // escape
  function escapeHtml(str){
    return String(str).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
  }

  // ----- Import/Export -----
  qs('#btn-export').addEventListener('click', ()=>{
    const blob = new Blob([JSON.stringify(pets, null, 2)], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download='pets.json'; a.click(); URL.revokeObjectURL(url);
  });
  const importFile = qs('#importFile');
  qs('#btn-import').addEventListener('click', ()=> importFile.click());
  importFile.addEventListener('change', async ()=>{
    const f = importFile.files[0]; if(!f) return;
    try{
      const text = await f.text();
      const data = JSON.parse(text);
      if(!Array.isArray(data)) throw new Error('Formato no soportado');
      // ensure unique IDs by filtering duplicates with existing
      const ids = new Set(pets.map(p=>p.id.toLowerCase()));
      const imported = [];
      for(const p of data){
        if(p && p.id && !ids.has(String(p.id).toLowerCase())){ imported.push(p); ids.add(String(p.id).toLowerCase()); }
      }
      pets = pets.concat(imported);
      savePets(); renderPets(); showToast('Importación completada');
    }catch(err){
      console.error(err); showToast('Error al importar');
    }finally{
      importFile.value = '';
    }
  });

  // ----- Init -----
  renderPets();
  showView('list');

})();
