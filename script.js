const nav=document.querySelector('#navlinks');
const menu=document.querySelector('#menu');
menu?.addEventListener('click',()=>nav.classList.toggle('open'));
nav?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>nav.classList.remove('open')));
const progress=document.querySelector('#progress');
const updateProgress=()=>{const max=document.documentElement.scrollHeight-window.innerHeight;progress.style.width=(max>0?window.scrollY/max*100:0)+'%'};
window.addEventListener('scroll',updateProgress,{passive:true});updateProgress();
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.12});
document.querySelectorAll('.section').forEach(section=>{section.classList.add('reveal');observer.observe(section)});

// Project detail galleries are opened only when their matching card is selected.
document.querySelectorAll('.school-detail').forEach(detail=>{
  detail.classList.remove('is-open');
  detail.setAttribute('aria-hidden','true');
});

document.querySelectorAll('.card[href^="#"]').forEach(card=>{
  const id=card.getAttribute('href').slice(1);
  const detail=document.getElementById(id);
  if(!detail || !detail.classList.contains('school-detail')) return;
  card.addEventListener('click',event=>{
    event.preventDefault();
    document.querySelectorAll('.school-detail.is-open').forEach(open=>{
      open.classList.remove('is-open');
      open.setAttribute('aria-hidden','true');
    });
    detail.classList.add('is-open');
    detail.setAttribute('aria-hidden','false');
    history.replaceState(null,'','#'+id);
    detail.scrollIntoView({behavior:'smooth',block:'start'});
  });
});

// Hover preview: after a short pause, cycle through the selected project's detail images.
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
  let current=0, startTimer=null, cycleTimer=null;
  const show=index=>{
    current=(index+images.length)%images.length;
    images.forEach((img,i)=>img.classList.toggle('is-current',i===current));
    indicator.textContent=String(current+1).padStart(2,'0')+' / '+String(images.length).padStart(2,'0');
  };
  const stop=()=>{
    if(startTimer) window.clearTimeout(startTimer);
    if(cycleTimer) window.clearInterval(cycleTimer);
    startTimer=null;
    cycleTimer=null;
    card.classList.remove('is-previewing');
    show(0);
  };
  const start=()=>{
    if(startTimer!==null || cycleTimer!==null) return;
    startTimer=window.setTimeout(()=>{
      startTimer=null;
      card.classList.add('is-previewing');
      show(1);
      cycleTimer=window.setInterval(()=>show(current+1),1250);
    },550);
  };
  card.addEventListener('pointerenter',start);
  card.addEventListener('pointerleave',stop);
  card.addEventListener('focusin',start);
  card.addEventListener('focusout',stop);
});
