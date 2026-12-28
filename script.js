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
  gallery.classList.add('project-carousel');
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


// Project-card hover previews: after a short hover, cycle through the images
// already displayed in that project's detail gallery. Leaving the card resets it.
document.querySelectorAll('.grid .card[href^="#"]').forEach(card=>{
  const target=card.getAttribute('href').slice(1);
  const detail=document.getElementById(target);
  const art=card.querySelector('.project-art');
  if(!detail||!art)return;
  const sources=[...detail.querySelectorAll('.school-gallery img')]
    .map(img=>img.getAttribute('src')).filter(Boolean);
  if(sources.length<2)return;
  const gallery=document.createElement('div');
  gallery.className='project-hover-gallery';
  gallery.setAttribute('aria-hidden','true');
  sources.forEach((src,index)=>{
    const img=document.createElement('img');
    img.src=src;
    img.alt='';
    img.loading='lazy';
    if(index===0)img.classList.add('is-current');
    gallery.appendChild(img);
  });
  art.appendChild(gallery);
  const indicator=document.createElement('span');
  indicator.className='hover-gallery-indicator';
  indicator.textContent='01 / '+String(sources.length).padStart(2,'0');
  art.appendChild(indicator);
  const images=[...gallery.querySelectorAll('img')];
  let current=0,startTimer=null,cycleTimer=null;
  const show=index=>{
    current=(index+images.length)%images.length;
    images.forEach((img,i)=>img.classList.toggle('is-current',i===current));
    indicator.textContent=String(current+1).padStart(2,'0')+' / '+String(images.length).padStart(2,'0');
  };
  const stop=()=>{
    window.clearTimeout(startTimer);
    window.clearInterval(cycleTimer);
    startTimer=cycleTimer=null;
    card.classList.remove('is-previewing');
    show(0);
  };
  card.addEventListener('mouseenter',()=>{
    window.clearTimeout(startTimer);
    startTimer=window.setTimeout(()=>{
      card.classList.add('is-previewing');
      show(1);
      cycleTimer=window.setInterval(()=>show(current+1),1450);
    },850);
  });
  card.addEventListener('mouseleave',stop);
  card.addEventListener('focus',()=>{
    if(startTimer||cycleTimer)return;
    startTimer=window.setTimeout(()=>{
      card.classList.add('is-previewing');
      show(1);
      cycleTimer=window.setInterval(()=>show(current+1),1450);
    },850);
  });
  card.addEventListener('blur',stop);
});
