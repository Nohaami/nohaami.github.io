const nav=document.querySelector('#navlinks');
const menu=document.querySelector('#menu');
menu?.addEventListener('click',()=>nav?.classList.toggle('open'));
nav?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>nav.classList.remove('open')));

const progress=document.querySelector('#progress');
const updateProgress=()=>{
  if(!progress) return;
  const max=document.documentElement.scrollHeight-window.innerHeight;
  progress.style.width=(max>0?window.scrollY/max*100:0)+'%';
};
window.addEventListener('scroll',updateProgress,{passive:true});
updateProgress();

if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}
  }),{threshold:.12});
  document.querySelectorAll('.section').forEach(section=>{
    section.classList.add('reveal');
    observer.observe(section);
  });
}

// Preview the images belonging to each project's detail gallery on hover.
document.querySelectorAll('#grid .card[data-project]').forEach(card=>{
  const detail=document.getElementById(card.dataset.project);
  const art=card.querySelector('.project-art');
  if(!detail || !art) return;
  const sources=[...detail.querySelectorAll('.school-gallery img')].map(img=>img.getAttribute('src')).filter(Boolean);
  if(sources.length<2) return;
  const gallery=document.createElement('div');
  gallery.className='project-hover-gallery';
  gallery.setAttribute('aria-hidden','true');
  sources.forEach((src,index)=>{
    const img=document.createElement('img');
    img.src=src;img.alt='';img.draggable=false;
    if(index===0) img.classList.add('is-current');
    gallery.appendChild(img);
  });
  art.appendChild(gallery);
  const indicator=document.createElement('span');
  indicator.className='hover-gallery-indicator';
  indicator.textContent='01 / '+String(sources.length).padStart(2,'0');
  art.appendChild(indicator);
  const images=[...gallery.querySelectorAll('img')];
  let current=0,delayTimer=null,cycleTimer=null;
  const show=index=>{
    current=(index+images.length)%images.length;
    images.forEach((img,i)=>img.classList.toggle('is-current',i===current));
    indicator.textContent=String(current+1).padStart(2,'0')+' / '+String(images.length).padStart(2,'0');
  };
  const stop=()=>{
    if(delayTimer!==null) clearTimeout(delayTimer);
    if(cycleTimer!==null) clearInterval(cycleTimer);
    delayTimer=null;cycleTimer=null;card.classList.remove('is-previewing');show(0);
  };
  const start=()=>{
    if(delayTimer!==null||cycleTimer!==null) return;
    delayTimer=setTimeout(()=>{
      delayTimer=null;card.classList.add('is-previewing');show(1);
      cycleTimer=setInterval(()=>show(current+1),1450);
    },550);
  };
  card.addEventListener('mouseenter',start);
  card.addEventListener('mouseleave',stop);
  card.addEventListener('focusin',start);
  card.addEventListener('focusout',event=>{if(!card.contains(event.relatedTarget)) stop();});
});


// Featured projects carousel: auto-advance with manual arrow and dot controls.
(()=>{
 const root=document.querySelector('.feature-carousel');
 if(!root) return;
 const slides=[...root.querySelectorAll('.feature-slide')];
 const dots=[...root.querySelectorAll('.feature-dots button')];
 const prev=root.querySelector('.feature-prev');
 const next=root.querySelector('.feature-next');
 if(slides.length<2) return;
 let active=0,timer=null;
 const show=index=>{
   active=(index+slides.length)%slides.length;
   slides.forEach((slide,i)=>{
     const selected=i===active;
     slide.classList.toggle('is-active',selected);
     slide.setAttribute('aria-hidden',String(!selected));
   });
   dots.forEach((dot,i)=>dot.setAttribute('aria-current',String(i===active)));
 };
 const stop=()=>{if(timer!==null){clearInterval(timer);timer=null;}};
 const start=()=>{stop();if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches) timer=setInterval(()=>show(active+1),5200);};
 prev?.addEventListener('click',()=>{show(active-1);start();});
 next?.addEventListener('click',()=>{show(active+1);start();});
 dots.forEach((dot,i)=>dot.addEventListener('click',()=>{show(i);start();}));
 root.addEventListener('mouseenter',stop);
 root.addEventListener('mouseleave',start);
 root.addEventListener('focusin',stop);
 root.addEventListener('focusout',event=>{if(!root.contains(event.relatedTarget)) start();});
 document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
 show(0);start();
})();
