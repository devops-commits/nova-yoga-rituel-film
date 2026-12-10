(() => {
  const area=document.getElementById('archives-nova'), view=document.getElementById('ny-view'), dialog=area.querySelector('dialog');
  let lastImage=null,serial=0;
  function resolve(route){
    if(typeof route!=='string') return null;
    const [cat,part,...extra]=route.split('/');
    if(!['ateliers','stages-retraites'].includes(cat)||extra.length) return null;
    const card=part?.startsWith('carte-')?part.slice(6):null;
    const id=card||part;
    if(id&&!document.getElementById('ny-vue-'+cat+'/'+id))return null;
    const template=document.getElementById('ny-vue-'+(card?cat:route));
    return template?{cat,card,template}:null;
  }
  function render(r){if(dialog.open)dialog.close();area.dataset.collection=r.cat;view.replaceChildren(r.template.content.cloneNode(true));}
  function position(r) {
    const seq=++serial;
    const el=r.card?view.querySelector('#carte-'+CSS.escape(r.card)):view.querySelector('h1');
    if(!el)return;
    const align=()=>{if(seq!==serial||!area.classList.contains('active'))return;
      const head=document.querySelector('.site-header'),target=r.card?el:area;
      window.scrollTo({top:Math.max(0,window.scrollY+target.getBoundingClientRect().top-(head?.offsetHeight||0)-(r.card?12:0)),behavior:'instant'});
    };
    const focus=r.card?el.querySelector('.ny-discover'):el;
    focus?.focus({preventScroll:true});
    align();requestAnimationFrame(align);
  }
  document.addEventListener('click',e=>{
    if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    const a=e.target.closest('a[data-archive-link]');
    if(a){const route=a.hash.slice(1);if(!resolve(route))return;e.preventDefault();
      const card=a.closest('.ny-card');
      if(card){const from=area.dataset.collection+'/'+card.id;history.replaceState({novaRoute:from},'','#'+from);}
      go(route);return;
    }
    const img=e.target.closest('#archives-nova [data-zoom]');
    if(img&&typeof dialog.showModal==='function'){e.preventDefault();lastImage=img;
      const inside=dialog.querySelector('img'),original=img.querySelector('img');inside.src=original.src;inside.alt=original.alt;
      dialog.querySelector('figcaption').textContent=original.alt;dialog.showModal();}
  });
  dialog.querySelector('button').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  dialog.addEventListener('close',()=>{if(lastImage?.isConnected)lastImage.focus({preventScroll:true});lastImage=null;});
  window.NovaArchives={resolve,render,position};
})();
