const nav=document.querySelector('#navlinks');
const menu=document.querySelector('#menu');
menu?.addEventListener('click',()=>nav.classList.toggle('open'));
nav?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>nav.classList.remove('open')));
const progress=document.querySelector('#progress');
const updateProgress=()=>{const max=document.documentElement.scrollHeight-window.innerHeight;progress.style.width=(max>0?window.scrollY/max*100:0)+'%'};
window.addEventListener('scroll',updateProgress,{passive:true});updateProgress();
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.12});
document.querySelectorAll('.section').forEach(section=>{section.classList.add('reveal');observer.observe(section)});

// Project image galleries: show one image at a time inside each project.
document.querySelectorAll('.school-gallery').forEach(gallery=>{
  const figures=[...gallery.querySelectorAll('figure')];
  if(figures.length<2)return;
  let current=0;
  const show=(index)=>{
    current=(index+figures.length)%figures.length;
    figures.forEach((figure,i)=>{
      figure.classList.toggle('is-active',i===current);
      figure.setAttribute('aria-hidden',i===current?'false':'true');
    });
    const count=gallery.querySelector('.carousel-count');
    if(count)count.textContent=(current+1)+' / '+figures.length;
  };
  const controls=document.createElement('div');
  controls.className='carousel-controls';
  controls.innerHTML='<button class="carousel-arrow" type="button" aria-label="Previous project image">← Previous</button><span class="carousel-count" aria-live="polite"></span><button class="carousel-arrow" type="button" aria-label="Next project image">Next →</button>';
  gallery.appendChild(controls);
  controls.querySelector('button:first-child').addEventListener('click',()=>show(current-1));
  controls.querySelector('button:last-child').addEventListener('click',()=>show(current+1));
  show(0);
});

// On the project overview, keep one cover image visible and cycle the
// remaining project images only while the visitor hovers over that card.
document.querySelectorAll('.card[href^="#"]').forEach(card=>{
  const target=document.querySelector(card.getAttribute('href'));
  const images=target?[...target.querySelectorAll('.school-gallery figure img')].map(img=>img.getAttribute('src')):[];
  const cover=card.querySelector('.project-art img');
  if(!cover||images.length<2)return;
  let timer=null,index=0;
  card.addEventListener('pointerenter',()=>{
    index=0;
    timer=window.setInterval(()=>{
      index=(index+1)%images.length;
      cover.src=images[index];
    },1250);
  });
  const reset=()=>{
    if(timer)window.clearInterval(timer);
    timer=null;index=0;cover.src=images[0];
  };
  card.addEventListener('pointerleave',reset);
  card.addEventListener('focus',()=>{
    if(timer)return;
    timer=window.setInterval(()=>{
      index=(index+1)%images.length;cover.src=images[index];
    },1250);
  });
  card.addEventListener('blur',reset);
});
