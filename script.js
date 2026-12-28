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

// Hover previews use CSS animations to avoid timer/pointer-event conflicts.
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
  const step=1450;
  const total=step*sources.length;
  const animationName='projectCardSlide'+Math.random().toString(36).slice(2);
  const visiblePct=(100/sources.length)*0.88;
  const style=document.createElement('style');
  style.textContent='@keyframes '+animationName+'{0%, '+visiblePct+'%{opacity:1} '+(visiblePct+2)+'%,100%{opacity:0}}';
  document.head.appendChild(style);
  sources.forEach((src,index)=>{
    const img=document.createElement('img');
    img.src=src;
    img.alt='';
    img.draggable=false;
    img.style.animationName=animationName;
    img.style.animationDuration=total+'ms';
    img.style.animationDelay=(550+index*step)+'ms';
    if(index===0) img.classList.add('is-current');
    gallery.appendChild(img);
  });
  art.appendChild(gallery);

  const indicator=document.createElement('span');
  indicator.className='hover-gallery-indicator';
  indicator.textContent='01 / '+String(sources.length).padStart(2,'0');
  art.appendChild(indicator);
  card.addEventListener('mouseenter',()=>card.classList.add('is-previewing'));
  card.addEventListener('mouseleave',()=>card.classList.remove('is-previewing'));
  card.addEventListener('focusin',()=>card.classList.add('is-previewing'));
  card.addEventListener('focusout',()=>card.classList.remove('is-previewing'));
});
