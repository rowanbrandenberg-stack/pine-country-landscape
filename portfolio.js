/* Hash routes keep links from site navigation, the studio, and past customer emails working. */
(() => {
  const one = s => document.querySelector(s);
  const menu = one('#directory');
  const sheets = [...document.querySelectorAll('dialog.sheet')];
  const open = panel => {
    for(const item of sheets) if(item.open && item !== panel) item.close();
    if(panel && !panel.open) {
      panel.showModal();
      panel.scrollTop = 0;
    }
  };
  function showRoute(){
    const id = location.hash.substring(1);
    const panel = sheets.find(el=>el.id===id);
    open(panel);
    // Skip the service picker only when there is a single calendar option.
    // Leave an existing time selection, confirmation or explicit booking link alone.
    if (panel && id === 'book' && !new URLSearchParams(location.search).get('book')) {
      const only = panel.querySelector('[data-panel="1"]:not([hidden]) #svc-pick .opt:only-child');
      if (only && only.dataset.id === 'estimate') only.click();
    }
  }
  one('.menu-trigger').addEventListener('click',()=>open(menu));
  menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>menu.close()));
  for(const sheet of sheets){
    sheet.querySelector('.dismiss').addEventListener('click',()=>sheet.close());
    sheet.addEventListener('click',e=>{
      if (e.target===sheet && e.clientX < sheet.getBoundingClientRect().left) sheet.close();
    });
    sheet.addEventListener('close',()=>{
      if(!sheet.open && location.hash==='#'+sheet.id)
        history.replaceState(null,'',location.pathname+location.search);
    });
  }
  window.addEventListener('hashchange',showRoute);
  // The existing app selects the matching calendar service after a successful request.
  document.addEventListener('click',e=>{
    const link=e.target.closest('a[data-inq-book]');
    if(link && e.defaultPrevented && link.hash==='#book'){
      history.replaceState(null,'','#book');
      showRoute();
    }
  });
  const query=new URLSearchParams(location.search);
  if(!location.hash && one('#book') && (query.get('book')||query.get('pick')))
    history.replaceState(null,'',query.get('book')?'#book':'#inquiry');
  showRoute();
  const frames=one('.frames');
  if(!frames) return;
  const slides=[...frames.querySelectorAll('img')];
  let index=0, current=0;
  function move(step){
    index=(index+step+slides.length)%slides.length;
    const img=slides[index];
    if(!img.src) img.src=img.dataset.src;
    const show=()=>{
      if(img!==slides[index])return;
      if(!img.naturalWidth){index=current;return}
      slides[current].setAttribute('aria-hidden','true');
      img.removeAttribute('aria-hidden');
      current=index;
    }
    if(img.complete) show();
    else {img.onload=show;img.onerror=show}
  }
  document.querySelectorAll('.switch button').forEach(btn=>{
    btn.addEventListener('click',()=>move(Number(btn.dataset.move)));
  });
  one('.switch').addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')move(e.key==='ArrowLeft'?-1:1);
  });
  let x,y;
  frames.addEventListener('touchstart',e=>{
    x=e.touches.length===1?e.touches[0].clientX:null;y=e.touches[0].clientY;
  },{passive:true});
  frames.addEventListener('touchend',e=>{
    if(x==null)return;
    const dx=x-e.changedTouches[0].clientX;
    if(Math.abs(dx)>45&&Math.abs(dx)>1.8*Math.abs(y-e.changedTouches[0].clientY))move(Math.sign(dx));
    x=null;
  },{passive:true});
})();
