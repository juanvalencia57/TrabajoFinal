// Implementación única y limpia de la SPA (vacunas pre-creación soportadas)
(function(){
    'use strict';
    console.log('[pet-registry] SPA script activo (versión limpia)');

    // Utilidades
    const qs = (sel, ctx=document) => ctx.querySelector(sel);
    const qsa = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));
    function esc(str){ return String(str).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c])); }
    function toForm(obj){ const p=new URLSearchParams(); Object.entries(obj).forEach(([k,v])=>{ if(v!=null) p.append(k,String(v)); }); return p.toString(); }
    function showToast(msg, timeout=2200){ const t=qs('#toast'); t.textContent=msg; t.classList.add('show'); setTimeout(()=>t.classList.remove('show'), timeout); }

    // API
    // Base de contexto para rutas (soporta despliegue bajo /intro-servlets)
    const ctxBase = (function(){
      const p = window.location.pathname;
      const i = p.indexOf('/pet-registry');
      const base = i>=0 ? p.substring(0,i) : '';
      console.log('[pet.js] ctxBase:', base, 'pathname:', p);
      return base;
    })();
    const API={
      listPets:()=>fetch(`${ctxBase}/pets?action=list&format=json`).then(r=>r.json()),
      getPet:(id)=>fetch(`${ctxBase}/pets?action=edit&format=json&id=${encodeURIComponent(id)}`).then(r=>r.ok?r.json():null),
      createPet:(data)=>fetch(`${ctxBase}/pets?action=create&format=json`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded; charset=UTF-8'},body:toForm(data)}).then(r=>r.json()),
      updatePet:(data)=>fetch(`${ctxBase}/pets?action=update&format=json`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded; charset=UTF-8'},body:toForm(data)}).then(r=>r.json()),
      deletePet:(id)=>fetch(`${ctxBase}/pets?action=delete&id=${encodeURIComponent(id)}`).then(r=>({ok:r.ok})),
      listVaccines:(petId)=>fetch(`${ctxBase}/vaccines?action=list&format=json&petId=${encodeURIComponent(petId)}`).then(r=>r.json()),
      createVaccine:(petId,v)=>fetch(`${ctxBase}/vaccines?action=create&format=json`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded; charset=UTF-8'},body:toForm(vaccineToPayload(petId,v))}).then(r=>r.json()),
      updateVaccine:(petId,v,id)=>fetch(`${ctxBase}/vaccines?action=update&format=json`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded; charset=UTF-8'},body:toForm(Object.assign(vaccineToPayload(petId,v),{id}))}).then(r=>r.json()),
      deleteVaccine:(id,petId)=>fetch(`${ctxBase}/vaccines?action=delete&format=json&id=${encodeURIComponent(id)}&petId=${encodeURIComponent(petId)}`).then(r=>({ok:r.ok}))
    };
    function vaccineToPayload(petId,v){ return { petId, nombre:v.name, fechaAplicacion:v.date, proximaFecha:v.nextDate||'', veterinario:v.vet||'', observaciones:v.notes||'' }; }

    // Estado
    let pets=[]; let editingId=null; let currentVaccines=[]; let editingVaccineIndex=null;

    // Elementos
    const viewList=qs('#view-pet-list');
    const viewForm=qs('#view-register');
    const viewTitle=qs('#view-title');
    const btnNew=qs('#btn-new');
    const petForm=qs('#petForm');
    const btnDelete=qs('#btn-delete');
    const fields={ id:qs('#id'), name:qs('#name'), breed:qs('#breed'), age:qs('#age'), type:qs('#type'), typeOther:qs('#typeOther'), gender:qs('#gender'), origin:qs('#origin'), admissionDate:qs('#admissionDate'), price:qs('#price'), weight:qs('#weight'), medicalNotes:qs('#medicalNotes'), careHistory:qs('#careHistory') };
    const typeOtherField=qs('#typeOtherField');
    const petsTbody=qs('#petsTable tbody');
    const vaccinesTbody=qs('#vaccinesTable tbody');
    const vaccineForm=qs('#vaccineForm');
    const modalVac=qs('#modal-vaccine');
    const modalVacTitle=qs('#modalVaccineTitle');
    const vFields={ vName:qs('#vName'), vDate:qs('#vDate'), vNextDate:qs('#vNextDate'), vVet:qs('#vVet'), vNotes:qs('#vNotes') };
    const modalConfirm=qs('#modal-confirm'); const confirmDelete=qs('#confirmDelete');
    const filterType=qs('#filterType'); const filterTypeOther=qs('#filterTypeOther'); const filterTypeOtherField=qs('#filterTypeOtherField');
    const filterGender=qs('#filterGender'); const searchName=qs('#searchName'); const filterDate=qs('#filterDate');

    // Render mascotas
    function renderPets(){
      const term=searchName.value.trim().toLowerCase(); const fType=filterType.value; const fTypeOther=(fType==='Otro'?filterTypeOther.value.trim().toLowerCase():''); const fGender=filterGender.value; const fDate=filterDate.value.trim(); const base=['Perro','Gato','Ave'];
      petsTbody.innerHTML = pets
        .filter(p=>{ if(!term) return true; const id=String(p.id).toLowerCase(); const name=String(p.name).toLowerCase(); return id.startsWith(term)||name.startsWith(term); })
        .filter(p=>{ if(!fType) return true; if(fType==='Otro'){ if(fTypeOther) return (p.type||'').toLowerCase().startsWith(fTypeOther); return !base.includes(p.type); } return p.type===fType; })
        .filter(p=>!fGender || p.gender===fGender)
        .filter(p=>!fDate || String(p.admissionDate||'').startsWith(fDate))
        .map(p=>{ return `<tr>
          <td>${esc(p.id)}</td><td>${esc(p.name)}</td><td>${esc(p.breed)}</td><td>${esc(p.type)}</td><td>${esc(p.gender)}</td><td>${p.admissionDate?esc(p.admissionDate):'-'}</td>
          <td><button class="btn" data-action="view" data-id="${encodeURIComponent(p.id)}">Ver</button>
          <button class="btn" data-action="edit" data-id="${encodeURIComponent(p.id)}">Editar</button>
          <button class="btn btn-danger" data-action="delete" data-id="${encodeURIComponent(p.id)}">Eliminar</button></td></tr>`; })
        .join('') || '<tr><td colspan="7">No hay mascotas registradas.</td></tr>';
    }
    function renderVaccines(){ vaccinesTbody.innerHTML = currentVaccines.map((v,i)=>`<tr><td>${esc(v.name)}</td><td>${esc(v.date)}</td><td>${esc(v.nextDate||'')}</td><td>${esc(v.vet||'')}</td><td>${esc(v.notes||'')}</td><td><button type="button" class="btn" data-action="v-edit" data-index="${i}">Editar</button><button type="button" class="btn btn-danger" data-action="v-del" data-index="${i}">Borrar</button></td></tr>`).join('') || '<tr><td colspan="6">Sin vacunas registradas.</td></tr>'; }

    function fillForm(p){
      fields.id.value=p?.id||''; fields.id.disabled=true;
      fields.name.value=p?.name||''; fields.breed.value=p?.breed||''; fields.age.value=p?.age??'';
      const base=['Perro','Gato','Ave'];
      if(p?.type && base.includes(p.type)){ fields.type.value=p.type; typeOtherField.hidden=true; fields.typeOther.value=''; }
      else if(p?.type){ fields.type.value='Otro'; typeOtherField.hidden=false; fields.typeOther.value=p.type; }
      else { fields.type.value=''; typeOtherField.hidden=true; fields.typeOther.value=''; }
      fields.gender.value=p?.gender||''; fields.origin.value=p?.origin||''; fields.admissionDate.value=p?.admissionDate||''; fields.price.value=p?.price??''; fields.weight.value=p?.weight??''; fields.medicalNotes.value=p?.medicalNotes||''; fields.careHistory.value=p?.careHistory||'';
      currentVaccines=Array.isArray(p?.vaccines)?[...p.vaccines]:currentVaccines; renderVaccines(); btnDelete.hidden=!editingId; const app=qs('.app'); if(app) app.classList.toggle('show-id', !!editingId);
    }
    function getFormData(){ const chosen=(fields.type.value==='Otro')?fields.typeOther.value.trim():fields.type.value; return { id:fields.id.value.trim(), name:fields.name.value.trim(), breed:fields.breed.value.trim(), age:Number(fields.age.value), type:chosen, gender:fields.gender.value, origin:fields.origin.value.trim(), admissionDate:fields.admissionDate.value.trim(), price:fields.price.value?Number(fields.price.value):null, weight:Number(fields.weight.value), medicalNotes:fields.medicalNotes.value.trim(), careHistory:fields.careHistory.value.trim(), vaccines:[...currentVaccines] }; }
    function clearErrors(){ qsa('.error').forEach(e=>e.textContent=''); }
    function setError(name,msg){ const el=qs(`[data-error-for="${name}"]`); if(el) el.textContent=msg||''; }
    function validatePet(p){ clearErrors(); let ok=true; const req=[['name',p.name],['breed',p.breed],['age',isFinite(p.age)&&p.age>=0],['type',p.type],['gender',p.gender],['origin',p.origin],['admissionDate',p.admissionDate],['weight',isFinite(p.weight)&&p.weight>=0]]; for(const [k,v] of req){ if(!v){ setError(k,'Campo obligatorio'); ok=false; } } if(fields.type.value==='Otro' && !fields.typeOther.value.trim()){ setError('typeOther','Campo obligatorio'); ok=false; } return ok; }

    // Eventos mascotas
    btnNew.addEventListener('click',()=>{ editingId=null; currentVaccines=[]; fillForm(null); showView('form'); });
    // Menu lateral
    qsa('.menu-item').forEach(b=> b.addEventListener('click',()=>{ 
      qsa('.menu .menu-item').forEach(mi=> mi.classList.remove('active'));
      b.classList.add('active');
      if(b.dataset.view==='register'){
        editingId=null; currentVaccines=[]; fillForm(null); showView('form');
        // update URL hash for direct navigation/bookmarking
        try { window.location.hash = '#view=register'; window.dispatchEvent(new HashChangeEvent('hashchange')); } catch(_){ }
      } else if(b.dataset.view==='pet-list'){
        showView('list');
        try { window.location.hash = '#view=pet-list'; window.dispatchEvent(new HashChangeEvent('hashchange')); } catch(_){ }
      }
    }));
    // Link superior "Registrar Mascota"
    const spaRegisterLink = document.getElementById('spa-register-link');
    if(spaRegisterLink){ spaRegisterLink.addEventListener('click', (e)=>{ e.preventDefault(); editingId=null; currentVaccines=[]; fillForm(null); showView('form'); }); }
    ;[filterType,filterGender,searchName,filterDate].forEach(el=> el.addEventListener('input',renderPets));
    filterType.addEventListener('change',()=>{ 
      const isO = filterType.value==='Otro'; 
      filterTypeOtherField.hidden = !isO; 
      filterTypeOther.disabled = !isO; 
      if(!isO) filterTypeOther.value=''; 
      renderPets(); 
    });
    filterTypeOther.addEventListener('input',renderPets);
    // Initialize filter 'Tipo (especificar)' state on load
    try { filterType.dispatchEvent(new Event('change')); } catch(_){ }
    fields.type.addEventListener('change',()=>{ 
      const o = fields.type.value==='Otro'; 
      typeOtherField.hidden = !o; 
      fields.typeOther.required = o; 
      fields.typeOther.disabled = !o; 
      if(!o) fields.typeOther.value=''; 
    });
    petsTbody.addEventListener('click', async e=>{ const btn=e.target.closest('button'); if(!btn) return; const id=decodeURIComponent(btn.dataset.id||''); const pet=await API.getPet(id); if(!pet){ showToast('Mascota no encontrada'); return; } const a=btn.dataset.action; if(a==='edit'){ editingId=String(pet.id); fillForm(pet); showView('form'); } else if(a==='delete'){ openConfirm(()=>{ API.deletePet(id).then(()=>{ refreshPets(); showToast('Mascota eliminada'); }); }); } else if(a==='view'){ showPetDetails(pet); } });

    function showPetDetails(p){ const m=document.createElement('div'); m.className='modal'; m.style.display='flex'; m.innerHTML=`<div class="modal-card"><header class="modal-header"><h3>Detalle de Mascota</h3></header><div class="modal-body"><div class="grid"><div class="field"><label>ID</label><input value="${esc(p.id)}" disabled></div><div class="field"><label>Nombre</label><input value="${esc(p.name)}" disabled></div><div class="field"><label>Raza</label><input value="${esc(p.breed)}" disabled></div><div class="field"><label>Edad</label><input value="${esc(p.age)}" disabled></div><div class="field"><label>Tipo</label><input value="${esc(p.type)}" disabled></div><div class="field"><label>Género</label><input value="${esc(p.gender)}" disabled></div><div class="field"><label>Origen</label><input value="${esc(p.origin)}" disabled></div><div class="field"><label>Ingreso</label><input value="${esc(p.admissionDate)}" disabled></div><div class="field"><label>Peso</label><input value="${esc(p.weight)}" disabled></div><div class="field"><label>Precio</label><input value="${p.price!=null?esc(p.price):'-'}" disabled></div><div class="field span-2"><label>Observaciones</label><input value="${esc(p.medicalNotes||'') }" disabled></div><div class="field span-2"><label>Historia</label><input value="${esc(p.careHistory||'')}" disabled></div></div><div class="vac-card" style="margin-top:10px"><h4>Vacunas</h4><div class="table-wrap"><table class="table wrap"><thead><tr><th>Vacuna</th><th>Aplicación</th><th>Próxima</th><th>Veterinario</th><th>Obs.</th></tr></thead><tbody>${(p.vaccines||[]).map(v=>`<tr><td>${esc(v.name)}</td><td>${esc(v.date)}</td><td>${esc(v.nextDate||'')}</td><td>${esc(v.vet||'')}</td><td>${esc(v.notes||'')}</td></tr>`).join('') || '<tr><td colspan="5">Sin vacunas</td></tr>'}</tbody></table></div></div></div><footer class="modal-footer"><button class="btn" data-close>Cerrar</button></footer></div>`; document.body.appendChild(m); m.addEventListener('click', ev=>{ if(ev.target===m || ev.target.hasAttribute('data-close')) m.remove(); }); }

    // Vacunas
    qs('#btn-add-vaccine').addEventListener('click',()=>{ 
      editingVaccineIndex=null; 
      vaccineForm.reset(); 
      clearVaccineErrors(); 
      modalVacTitle.textContent= editingId? 'Agregar Vacuna':'Agregar Vacuna (pendiente)'; 
      openModal(modalVac); 
    });
    vaccinesTbody.addEventListener('click',e=>{ 
      e.preventDefault(); 
      e.stopPropagation(); 
      const btn=e.target.closest('button'); 
      if(!btn) return; 
      const a=btn.dataset.action; 
      const i=Number(btn.dataset.index); 
      if(a==='v-edit'){ 
        const v=currentVaccines[i]; 
        if(!v) return; 
        editingVaccineIndex=i; 
        modalVacTitle.textContent='Editar Vacuna'; 
        vFields.vName.value=v.name||''; 
        vFields.vDate.value=v.date||''; 
        vFields.vNextDate.value=v.nextDate||''; 
        vFields.vVet.value=v.vet||''; 
        vFields.vNotes.value=v.notes||''; 
        clearVaccineErrors(); 
        openModal(modalVac); 
      } else if(a==='v-del'){ 
        currentVaccines.splice(i,1); 
        renderVaccines(); 
      } 
    });
    function clearVaccineErrors(){ ['vName','vDate'].forEach(k=> setVaccineError(k,'')); }
    function setVaccineError(name,msg){ const el=qs(`[data-error-for="${name}"]`); if(el) el.textContent=msg||''; }
    vaccineForm.addEventListener('submit',async e=>{ 
      e.preventDefault(); 
      clearVaccineErrors(); 
      const v={ name:vFields.vName.value.trim(), date:vFields.vDate.value.trim(), nextDate:vFields.vNextDate.value.trim(), vet:vFields.vVet.value.trim(), notes:vFields.vNotes.value.trim() }; 
      let ok=true; 
      if(!v.name){ setVaccineError('vName','Campo obligatorio'); ok=false;} 
      if(!v.date){ setVaccineError('vDate','Campo obligatorio'); ok=false;} 
      if(!ok) return; 
      try{
        if(!editingId){ 
          if(editingVaccineIndex==null) currentVaccines.push(v); else currentVaccines[editingVaccineIndex]=v; 
          renderVaccines(); showToast('Vacuna agregada (pendiente)'); 
        } else { 
          if(editingVaccineIndex==null){ 
            console.log('[pet.js] POST create vaccine', {petId:editingId, v});
            const resp = await API.createVaccine(editingId,v);
            console.log('[pet.js] create vaccine resp', resp);
            currentVaccines.push(Object.assign({}, v, {id: resp && resp.id})); 
            renderVaccines(); showToast('Vacuna guardada'); 
          } else { 
            const existing=currentVaccines[editingVaccineIndex]; 
            console.log('[pet.js] POST update vaccine', {petId:editingId, id: existing && existing.id, v});
            await API.updateVaccine(editingId,v,existing.id);
            currentVaccines[editingVaccineIndex]=v; 
            renderVaccines(); showToast('Vacuna actualizada'); 
          } 
        }
      } catch(err){ 
        console.error('Error guardando vacuna', err); 
        showToast('Error guardando vacuna'); 
      } finally {
        closeModal(modalVac);
        // Ensure we return to the pet register view after saving
        try{
          const url = window.location.pathname + '#view=register';
          history.pushState({view:'register'}, '', url);
          window.location.hash = '#view=register';
          window.dispatchEvent(new HashChangeEvent('hashchange'));
        }catch(err){ console.warn('hash set failed', err); }
      }
    });

    // Guardar mascota (incluye batch de vacunas pendientes)
    petForm.addEventListener('submit', async e=>{ e.preventDefault(); const data=getFormData(); if(!validatePet(data)){ showToast('Complete los campos obligatorios'); return; } try { const chosen=(fields.type.value==='Otro')?fields.typeOther.value.trim():fields.type.value; const payload={ name:data.name, breed:data.breed, age:data.age, type:chosen, gender:data.gender, origin:data.origin, admissionDate:data.admissionDate, price:data.price==null?'':data.price, weight:data.weight, medicalNotes:data.medicalNotes, careHistory:data.careHistory };
      if(editingId){ await API.updatePet(Object.assign({id:editingId},payload)); const existing=await API.listVaccines(editingId).catch(()=>[]); for(const v of existing){ await API.deleteVaccine(v.id,editingId); } for(const v of currentVaccines){ await API.createVaccine(editingId,v); } showToast('Mascota actualizada'); }
      else { const resp=await API.createPet(payload); const newId=resp && resp.id!=null? String(resp.id):null; if(newId){ 
          for(const v of currentVaccines){ 
            try { await API.createVaccine(newId,v); } catch(err){ console.error('Error creando vacuna', err); showToast('Error guardando alguna vacuna'); }
          }
          showToast('Mascota registrada'); 
        } else { showToast('Mascota registrada (ID no retornado)'); } }
      editingId=null; currentVaccines=[]; fillForm(null); showView('list'); await refreshPets();
    } catch(err){ console.error(err); showToast('Error al guardar'); } });

    qs('#btn-cancel').addEventListener('click',()=>{ editingId=null; currentVaccines=[]; fillForm(null); showView('list'); });
    btnDelete.addEventListener('click',()=>{ if(!editingId) return; openConfirm(()=>{ API.deletePet(editingId).then(()=>{ editingId=null; currentVaccines=[]; refreshPets(); showView('list'); showToast('Mascota eliminada'); }); }); });

    // Modales
    function openModal(m){ m.setAttribute('aria-hidden','false'); }
    function closeModal(m){ m.setAttribute('aria-hidden','true'); }
    qsa('[data-close]').forEach(el=> el.addEventListener('click',()=> { 
      closeModal(el.closest('.modal'));
      // Restore URL hash to register view when closing vaccine modal
      try{ 
        const url = window.location.pathname + '#view=register';
        history.pushState({view:'register'}, '', url);
        window.location.hash = '#view=register';
        console.log('[pet.js] set hash to #view=register');
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      }catch(err){ console.warn('hash set failed', err); }
    }));
    qsa('.modal').forEach(m=> m.addEventListener('click',e=>{ 
      if(e.target===m){ 
        closeModal(m);
        try{ 
          const url = window.location.pathname + '#view=register';
          history.pushState({view:'register'}, '', url);
          window.location.hash = '#view=register';
          console.log('[pet.js] set hash to #view=register');
          window.dispatchEvent(new HashChangeEvent('hashchange'));
        }catch(err){ console.warn('hash set failed', err); }
      } 
    }));
    function openConfirm(onConfirm){ 
      openModal(modalConfirm); 
      const handler=()=>{ 
        confirmDelete.removeEventListener('click',handler); 
        closeModal(modalConfirm); 
        onConfirm&&onConfirm(); 
        try{ history.pushState({view:'register'}, '', '#view=register'); }catch(_){}
      }; 
      confirmDelete.addEventListener('click',handler,{once:true}); 
    }

    // Export / Import
    qs('#btn-export').addEventListener('click',()=>{ 
      // Open backend PDF generation endpoint in a new tab
      try { window.open(`${ctxBase}/pets?action=pdf`, '_blank'); } catch(e){ console.error('PDF export failed', e); showToast('Error exportando PDF'); }
    });
    // Vaccines PDF export button
    const btnExportVaccines = qs('#btn-export-vaccines');
    if(btnExportVaccines){
      btnExportVaccines.addEventListener('click',()=>{
        try { window.open(`${ctxBase}/pets?action=pdfVaccines`, '_blank'); } catch(e){ console.error('PDF vacunas export failed', e); showToast('Error exportando vacunas'); }
      });
    }

    // Vista
    function showView(which){ qsa('.view').forEach(v=> v.classList.remove('visible')); if(which==='list'){ viewList.classList.add('visible'); viewTitle.textContent='Mascotas Registradas'; btnNew.style.display='inline-flex'; } else { viewForm.classList.add('visible'); viewTitle.textContent= editingId? 'Editar Mascota':'Registrar Mascota'; btnNew.style.display='none'; } }
    async function refreshPets(){ try{ pets=await API.listPets(); renderPets(); } catch(e){ console.error('Error listPets',e); } }
    // Respond to hash changes for vaccine modal routing
    function handleHashRouting(){
      const h = window.location.hash;
      console.log('[pet.js] handleHashRouting', h);
      if(h === '#view=vaccine-add'){
        modalVacTitle.textContent= editingId? 'Agregar Vacuna':'Agregar Vacuna (pendiente)';
        openModal(modalVac);
      } else if(h === '#view=register'){
        closeModal(modalVac);
      }
    }
    window.addEventListener('hashchange', handleHashRouting);
    handleHashRouting();
    // Initialize typeOther visibility on load
    try { fields.type.dispatchEvent(new Event('change')); } catch(_){ }
    refreshPets(); showView('list');
  })();
