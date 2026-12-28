const nav=document.querySelector('#navlinks');
const menu=document.querySelector('#menu');
menu?.addEventListener('click',()=>nav.classList.toggle('open'));
nav?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>nav.classList.remove('open')));
const progress=document.querySelector('#progress');
const updateProgress=()=>{const max=document.documentElement.scrollHeight-window.innerHeight;progress.style.width=(max>0?window.scrollY/max*100:0)+'%'};
window.addEventListener('scroll',updateProgress,{passive:true});updateProgress();
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.12});
document.querySelectorAll('.section').forEach(section=>{section.classList.add('reveal');observer.observe(section)});

// Project cards: open the matching project detail and scroll to its gallery.
document.querySelectorAll('#grid .card[href^="#"]').forEach(card=>{
  const targetId=card.getAttribute('href').slice(1);
  const detail=document.getElementById(targetId);
  if(!detail || !detail.classList.contains('school-detail')) return;
  const openProject=(event)=>{
    event.preventDefault();
    document.querySelectorAll('.school-detail.is-open').forEach(item=>{
      item.classList.remove('is-open');
      item.setAttribute('aria-hidden','true');
    });
    detail.classList.add('is-open');
    detail.setAttribute('aria-hidden','false');
    history.replaceState(null,'','#'+targetId);
    requestAnimationFrame(()=>detail.scrollIntoView({behavior:'smooth',block:'start'}));
  };
  card.addEventListener('click',openProject);
  const arrow=card.querySelector('.go');
  if(arrow){
    arrow.style.pointerEvents='auto';
    arrow.style.cursor='pointer';
    arrow.addEventListener('click',event=>{event.stopPropagation();openProject(event);});
  }
});

// Hover slideshow: switch one image at a time after a short hover delay.
document.querySelectorAll('#grid .card[href^="#"]').forEach(card=>{
  const detail=document.getElementById(card.getAttribute('href').slice(1));
  const art=card.querySelector('.project-art');
  if(!detail || !art) return;
  const sources=[...detail.querySelectorAll('.school-gallery img')]
    .map(img=>img.getAttribute('src')).filter(Boolean);
  if(sources.length<2) return;

  const gallery=document.createElement('div');
  gallery.className='project-hover-gallery';
  gallery.setAttribute('aria-hidden','true');
  sources.forEach((src,index)=>{
    const img=document.createElement('img');
    img.src=src;
    img.alt='';
    img.draggable=false;
    if(index===0) img.classList.add('is-current');
    gallery.appendChild(img);
  });
  art.appendChild(gallery);

  const indicator=document.createElement('span');
  indicator.className='hover-gallery-indicator';
  indicator.textContent='01 / '+String(sources.length).padStart(2,'0');
  art.appendChild(indicator);

  const images=[...gallery.querySelectorAll('img')];
  let current=0, delayTimer=null, cycleTimer=null;
  const show=index=>{
    current=(index+images.length)%images.length;
    images.forEach((img,i)=>img.classList.toggle('is-current',i===current));
    indicator.textContent=String(current+1).padStart(2,'0')+' / '+String(images.length).padStart(2,'0');
  };
  const stop=()=>{
    if(delayTimer!==null) clearTimeout(delayTimer);
    if(cycleTimer!==null) clearInterval(cycleTimer);
    delayTimer=null; cycleTimer=null;
    card.classList.remove('is-previewing');
    show(0);
  };
  const start=()=>{
    if(delayTimer!==null || cycleTimer!==null) return;
    delayTimer=setTimeout(()=>{
      delayTimer=null;
      card.classList.add('is-previewing');
      show(1);
      cycleTimer=setInterval(()=>show(current+1),1450);
    },550);
  };
  card.addEventListener('mouseenter',start);
  card.addEventListener('mouseleave',stop);
  card.addEventListener('focusin',start);
  card.addEventListener('focusout',event=>{
    if(!card.contains(event.relatedTarget)) stop();
  });
});
