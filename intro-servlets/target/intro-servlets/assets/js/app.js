(function(){
  function $(sel){ return document.querySelector(sel); }
  function show(view){
    document.body.dataset.view = view; // CSS can toggle sections via [data-view]
    const listSec = document.getElementById('view-pet-list');
    const formSec = document.getElementById('view-register');
    if (listSec && formSec){
      listSec.classList.toggle('visible', view==='list');
      formSec.classList.toggle('visible', view==='register');
    }
    if(view==='list'){ loadPets(); }
  }
  async function loadPets(){
    try{
      const res = await fetch('../pets?action=list&format=json');
      const data = await res.json();
      const list = $('#pet-list');
      if (!list) return;
      list.innerHTML = data.map(p => `<li data-id="${p.id}">${p.name} - ${p.breed || ''}</li>`).join('');
    }catch(e){ console.error('Failed to load pets', e); }
  }
  function onHash(){
    const hash = location.hash.replace('#','');
    const params = new URLSearchParams(hash);
    const view = params.get('view') || 'list';
    show(view);
  }
  // Buttons
  document.addEventListener('click', function(ev){
    const t = ev.target;
    if (t.id === 'spa-register-link' || t.matches('[data-nav="register"]')){
      ev.preventDefault(); location.hash = 'view=register';
    } else if (t.matches('[data-nav="list"]')){
      ev.preventDefault(); location.hash = 'view=list';
    }
  });
  window.addEventListener('hashchange', onHash);
  onHash();
})();
