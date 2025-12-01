(function(){
  'use strict';
  // Set active nav link based on current path
  const path = location.pathname.replace(/\\/g,'/').split('/').pop().toLowerCase() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(a=>{
    const href = (a.getAttribute('href')||'').split('?')[0].toLowerCase();
    if((path==='index.html' && (href===''||href.endsWith('index.html'))) || href===path){
      a.classList.add('active');
    }
  });
})();