const projectData = [
  {
    id:'1',
    tabTitle:'Project 1 – Logic Gates',
    title:'Logic Gates',
    description:'A project about logic gates. I built the AND, OR and NOT gates and tested how each one turns its inputs into an output.',
    developed:'The AND, OR and NOT gates, and tests to check that each one gives the right output.',
    learned:'How a gate decides its output from 1s and 0s, and how simple gates can be combined into bigger logic.',
    photoPath:'./projects/project1/photo.png',
    youtubeId:'xlB8bjCHlRU'
  },
  {
    id:'2',
    tabTitle:'Project 2 – Hour of AI',
    title:'Hour of AI',
    description:'My Hour of AI activity, an introduction to how artificial intelligence works.',
    developed:'I completed the activity and tried the AI tools hands-on.',
    learned:'The basic idea of how AI learns from data, and why it can get things wrong.',
    photoPath:'./projects/project2/photo.png',
    youtubeId:'fPgjDA2SlWQ'
  },
  {
    id:'3',
    tabTitle:'Project 3 – Robotics',
    title:'Robotics',
    description:'A LEGO robot that follows a path on its own.',
    developed:'I built the LEGO robot and wrote the program that makes it follow a path.',
    learned:"How the robot's program reacts to what its sensors read, and how to test and adjust it until it stays on the path.",
    photoPath:'./projects/project3/photo.png',
    youtubeId:'bM6X9_57TtU'
  }
];

export class UI {
  constructor(){
    this.intro=document.querySelector('#intro');
    this.hud=document.querySelector('#hud');
    this.info=document.querySelector('#info-panel');
    this.pause=document.querySelector('#pause-menu');
    this.touch=document.querySelector('#touch-controls');
  }
  started(){this.intro.classList.add('hidden');this.hud.classList.remove('hidden')}
  showTouch(show){this.touch.classList.toggle('hidden',!show)}
  setLocation(name){document.querySelector('#location-indicator').textContent=name}
  showHint(text){
    const el=document.querySelector('#interaction-hint');
    if(el.textContent!==text)el.textContent=text;
    el.setAttribute('aria-label',text?`${text}. Activate to interact.`:'');
    el.classList.toggle('hidden',!text);
  }
  discover(text){const el=document.querySelector('#discovery');el.textContent=text;el.classList.remove('hidden');clearTimeout(this.discoveryTimer);this.discoveryTimer=setTimeout(()=>el.classList.add('hidden'),2600)}
  openPanel(location){
    const content=document.querySelector('#panel-content');
    this.info.classList.toggle('projects-panel',location==='projects');
    this.info.classList.toggle('welcome-panel',location==='home');
    content.innerHTML=this.panelHTML(location);
    this.info.classList.remove('hidden');
    if(location==='projects'){
      content.querySelectorAll('.project-photo').forEach(image=>{
        image.addEventListener('error',()=>{
          image.src=image.dataset.fallback;
        },{once:true});
      });
      this.selectProjectTab(projectData[0].id);
    }
  }
  closePanel(){
    this.stopProjectVideos();
    this.info.classList.add('hidden');
    this.info.classList.remove('projects-panel','welcome-panel');
  }
  selectProjectTab(id){
    if(!projectData.some(project=>project.id===id))return;
    this.info.querySelectorAll('[data-project-tab]').forEach(tab=>{
      const active=tab.dataset.projectTab===id;
      tab.classList.toggle('active',active);
      tab.setAttribute('aria-selected',String(active));
    });
    this.info.querySelectorAll('[data-project-slide]').forEach(slide=>{
      slide.classList.toggle('hidden',slide.dataset.projectSlide!==id);
    });
    this.stopProjectVideos();
    const activeVideo=this.info.querySelector(`[data-project-video="${id}"]`);
    if(activeVideo)activeVideo.src=activeVideo.dataset.videoSrc;
  }
  stopProjectVideos(){
    this.info.querySelectorAll('[data-project-video]').forEach(video=>video.removeAttribute('src'));
  }
  openPause(){this.pause.classList.remove('hidden')}
  closePause(){this.pause.classList.add('hidden')}
  panelHTML(location){
    const panels={
      home:`<div class="welcome-panel-inner"><header class="welcome-heading"><p class="eyebrow">WELCOME</p><h2 id="panel-title">ALI SULEYMANOV</h2><span class="welcome-underline" aria-hidden="true"></span></header><div class="welcome-card-grid"><article class="welcome-card"><span class="welcome-card-icon cap-icon" aria-hidden="true">🎓</span><h3>Computer Science Student</h3><p>Studying at ADA University and learning to build thoughtful digital experiences.</p></article><article class="welcome-card"><span class="welcome-card-icon star-icon" aria-hidden="true">⭐</span><h3>Personal Welcome</h3><p>Welcome to my interactive portfolio adventure. Explore the forest to discover my work and interests.</p></article></div><figure class="welcome-portrait"><img src="./assets/pictures/ali-profile.jpg" alt="Portrait of Ali Suleymanov" width="300" height="300"><span class="portrait-pixel pixel-one" aria-hidden="true"></span><span class="portrait-pixel pixel-two" aria-hidden="true"></span><span class="portrait-pixel pixel-three" aria-hidden="true"></span><span class="portrait-pixel pixel-four" aria-hidden="true"></span></figure></div>`,
      about:`<div class="panel-inner"><p class="eyebrow">THE JOURNEY</p><h2 id="panel-title">ABOUT ME</h2><div class="panel-grid about-grid"><article class="info-card"><h3>Background</h3><p>Computer Science student passionate about technology, programming, and problem-solving.</p></article><article class="info-card"><h3>Education</h3><p>Computer Science student at ADA University.</p></article><article class="info-card"><h3>Qualifications</h3><p>Interested in programming, logical thinking, and developing technical skills. Always eager to learn new technologies and improve my abilities.</p></article><article class="info-card"><h3>Activities & Interests</h3><p>Playing football and chess. I enjoy strategic thinking, competition, and staying active.</p></article><article class="info-card"><h3>Goals</h3><p>To become a skilled software developer, build meaningful projects, and continuously improve my knowledge of computer science.</p></article></div></div>`,
      projects:this.projectsPanelHTML(),
      skills:`<div class="panel-inner"><p class="eyebrow">SKILL ACHIEVEMENTS</p><h2 id="panel-title">MY SKILLS</h2><div class="skill-grid"><div class="skill-badge"><div><span>PY</span>PYTHON</div></div><div class="skill-badge"><div><span>‹/›</span>HTML</div></div><div class="skill-badge"><div><span>#</span>CSS</div></div><div class="skill-badge"><div><span>JS</span>JAVASCRIPT</div></div></div></div>`,
      contact:`<div class="panel-inner"><p class="eyebrow">SEND A MESSAGE</p><h2 id="panel-title">CONTACT</h2><div class="panel-grid"><article class="info-card"><h3>Ali Suleymanov</h3><p>Email: <a class="contact-link" href="mailto:asuleymanov27961@ada.edu.az">asuleymanov27961@ada.edu.az</a></p></article><article class="info-card"><h3>GitHub</h3><p><a class="github-profile-card-link" href="https://github.com/Alithecreator-max" target="_blank" rel="noopener noreferrer"><img src="./assets/github-mark.svg" width="24" height="24" alt="" aria-hidden="true"><span>Alithecreator-max</span></a></p></article><article class="info-card"><h3>Social Links</h3><p><a class="instagram-profile-card-link" href="https://www.instagram.com/aali_thecreatorr/" target="_blank" rel="noopener noreferrer"><img src="./assets/instagram-mark.svg" width="24" height="24" alt="" aria-hidden="true"><span>Instagram @aali_thecreatorr</span></a></p></article></div></div>`,
      github:`<div class="panel-inner"><p class="eyebrow">SOURCE CODE</p><h2 id="panel-title">GITHUB</h2><div class="info-card"><h3>Ali Suleymanov's Repository</h3><p>Repository link configured later: <a id="github-link-placeholder" href="#" target="_blank" rel="noopener" style="color:#dcbaff">Add GitHub URL</a></p></div></div>`
    };
    return panels[location]||panels.home;
  }
  projectsPanelHTML(){
    const tabs=projectData.map((project,index)=>`<button type="button" class="project-tab${index===0?' active':''}" id="project-tab-${project.id}" role="tab" aria-controls="project-slide-${project.id}" aria-selected="${index===0}" data-project-tab="${project.id}">${project.tabTitle}</button>`).join('');
    const slides=projectData.map((project,index)=>{
      const fallbackPath=project.photoPath.replace(/photo\.png$/,'placeholder.svg');
      return `<article class="project-slide${index===0?'':' hidden'}" id="project-slide-${project.id}" role="tabpanel" aria-labelledby="project-tab-${project.id}" data-project-slide="${project.id}">
        <div class="project-text">
          <h3>${project.title}</h3>
          <p>${project.description}</p>
          <p><b>What I developed:</b> ${project.developed}</p>
          <p><b>What I learned:</b> ${project.learned}</p>
        </div>
        <section class="project-media" aria-label="Photos and videos">
          <h4>Photos and videos</h4>
          <div class="project-media-grid">
            <div class="project-media-card"><img class="project-photo" src="${project.photoPath}" data-fallback="${fallbackPath}" alt="${project.title} project photo" loading="lazy"></div>
            <div class="project-media-card"><iframe data-project-video="${project.id}" data-video-src="https://www.youtube.com/embed/${project.youtubeId}" title="${project.title} YouTube video" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>
          </div>
        </section>
      </article>`;
    }).join('');
    return `<div class="project-panel-inner panel-inner">
      <header class="project-header">
        <p class="eyebrow">PORTFOLIO QUEST</p>
        <h2 id="panel-title">MY PROJECTS</h2>
        <div class="project-tabs" role="tablist" aria-label="Projects">${tabs}</div>
      </header>
      <div id="project-slides" class="project-scroll">${slides}</div>
    </div>`;
  }
}