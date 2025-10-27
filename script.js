/* script.js — dynamic rendering, lazy loading, and small service worker registration.
   Performance considerations:
   - Use defer in HTML so script runs after parsing
   - Render projects via DocumentFragment to minimize reflow
   - Lazy-load images via IntersectionObserver
   - Debounce user input search
   - Register a simple service worker for caching assets (optional)
*/

/* ---------- Sample project data ----------
   In a real app these would come from an API. Keep images inside "images/" folder.
*/
const PROJECTS = [
  {
    id: 'p1',
    title: 'E-commerce Mini',
    desc: 'A small product listing with cart and localStorage persistence.',
    tags: ['web','js'],
    img: 'images/project-ecom.jpg',
    live: '#'
  },
  {
    id: 'p2',
    title: 'Interactive Blog',
    desc: 'Create and search posts, with client-side rendering and indexing.',
    tags: ['web','ui'],
    img: 'images/project-blog.jpg',
    live: '#'
  },
  {
    id: 'p3',
    title: 'Weather Widget',
    desc: 'Lightweight weather widget using fetch and offline caching patterns.',
    tags: ['js'],
    img: 'images/project-weather.jpg',
    live: '#'
  },
  {
    id: 'p4',
    title: 'Portfolio UI Kit',
    desc: 'Reusable components and a design system for consistent UI.',
    tags: ['ui'],
    img: 'images/project-ui.jpg',
    live: '#'
  },
  {
    id: 'p5',
    title: 'Task Manager',
    desc: 'A performant todo app with virtualized lists and keyboard accessibility.',
    tags: ['web','js'],
    img: 'images/project-todo.jpg',
    live: '#'
  }
];

/* ---- Utilities ---- */
const $ = (sel, el=document) => el.querySelector(sel);
const $$ = (sel, el=document) => Array.from(el.querySelectorAll(sel));

/* Debounce helper */
function debounce(fn, wait=250){
  let t;
  return (...args)=>{ clearTimeout(t); t = setTimeout(()=>fn(...args), wait); };
}

/* Render projects */
function renderProjects(list){
  const grid = $('#projectsGrid');
  grid.innerHTML = ''; // clear
  const template = $('#projectTemplate');
  const frag = document.createDocumentFragment();

  list.forEach(p => {
    const node = template.content.cloneNode(true);
    const article = node.querySelector('.project-card');
    const img = node.querySelector('img.lazy');
    const title = node.querySelector('.project-title');
    const tags = node.querySelector('.project-tags');
    const desc = node.querySelector('.project-desc');
    const live = node.querySelector('a.btn-link');

    img.dataset.src = p.img;
    img.alt = p.title + ' screenshot';
    title.textContent = p.title;
    tags.textContent = p.tags.join(' • ');
    desc.textContent = p.desc;
    live.href = p.live;

    // view button opens a lightweight modal (here we use alert for simplicity)
    node.querySelector('.view-btn').addEventListener('click', ()=> openProjectModal(p));
    frag.appendChild(node);
  });

  grid.appendChild(frag);
  observeLazyImages(); // activate lazy-loading
}

/* Lazy loading images with IntersectionObserver */
function observeLazyImages(){
  const imgs = $$('.lazy');
  if('IntersectionObserver' in window){
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          const img = entry.target;
          const src = img.dataset.src;
          if(src){
            img.src = src;
            img.removeAttribute('data-src');
            img.onload = ()=> img.classList.remove('blur');
          }
          obs.unobserve(img);
        }
      });
    }, {rootMargin:'100px 0px'});
    imgs.forEach(i => io.observe(i));
  } else {
    // fallback: load all images
    imgs.forEach(i => { i.src = i.dataset.src; });
  }
}

/* Simple project modal - lightweight accessible modal could be implemented; for demo we use alert */
function openProjectModal(p){
  // For production: create an accessible modal DOM and focus trap.
  const body = document.body;
  // lightweight template: open a new window with details (safer than alert for structure)
  const details = `${p.title}\n\n${p.desc}\n\nTags: ${p.tags.join(', ')}\n\nLive: ${p.live}`;
  alert(details);
}

/* Filter & search */
function filterProjects({filter='all', query='' } = {}){
  query = query.trim().toLowerCase();
  const filtered = PROJECTS.filter(p=>{
    const matchesFilter = filter === 'all' || p.tags.includes(filter);
    const matchesQuery = !query || (p.title+ ' ' + p.desc + ' ' + p.tags.join(' ')).toLowerCase().includes(query);
    return matchesFilter && matchesQuery;
  });
  renderProjects(filtered);
}

/* Contact form handling (no network call; save to localStorage as demo) */
function handleContactSubmit(ev){
  ev.preventDefault();
  const name = $('#name').value.trim();
  const email = $('#email').value.trim();
  const message = $('#message').value.trim();
  const status = $('#formStatus');

  if(!name || !email || !message){
    status.textContent = 'Please fill out all fields.';
    return;
  }

  // Simulate a lightweight async "send" with localStorage
  const submissions = JSON.parse(localStorage.getItem('contactSubmissions') || '[]');
  submissions.push({name, email, message, at: new Date().toISOString()});
  localStorage.setItem('contactSubmissions', JSON.stringify(submissions));
  status.textContent = 'Thanks — message saved locally (demo).';
  ev.target.reset();
}

/* Small progressive enhancement: register service worker for basic caching */
function registerServiceWorker(){
  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('sw.js').catch(err=>{
      // registration failing is non-fatal
      console.warn('SW registration failed:', err);
    });
  }
}

/* Init */
document.addEventListener('DOMContentLoaded', ()=>{
  // Fill year
  $('#year').textContent = new Date().getFullYear();

  // Initial render
  renderProjects(PROJECTS);

  // Controls
  $('#filter').addEventListener('change', ()=> filterProjects({ filter: $('#filter').value, query: $('#search').value }));
  $('#search').addEventListener('input', debounce(()=> filterProjects({ filter: $('#filter').value, query: $('#search').value }), 250));

  // Contact form
  $('#contactForm').addEventListener('submit', handleContactSubmit);

  // Mobile nav toggle
  const menuBtn = $('#menuToggle');
  menuBtn.addEventListener('click', ()=>{
    const nav = $('#mainNav');
    const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
    menuBtn.setAttribute('aria-expanded', String(!expanded));
    nav.style.display = expanded ? '' : 'flex';
  });

  // Progressive enhancement: register SW (optional)
  registerServiceWorker();
});
