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
    const planetPanels=['about','projects','skills','contact'];
    this.info.classList.toggle('projects-panel',location==='projects');
    this.info.classList.toggle('welcome-panel',location==='home');
    this.info.classList.toggle('planet-panel',planetPanels.includes(location));
    planetPanels.forEach(planet=>this.info.classList.toggle(`planet-panel-${planet}`,location===planet));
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
    this.info.classList.remove('projects-panel','welcome-panel','planet-panel','planet-panel-about','planet-panel-projects','planet-panel-skills','planet-panel-contact');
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
      home:`<div class="welcome-panel-inner"><header class="welcome-heading"><p class="eyebrow">WELCOME</p><h2 id="panel-title">ALI SULEYMANOV</h2><span class="welcome-underline" aria-hidden="true"></span></header><div class="welcome-card-grid"><article class="welcome-card"><span class="welcome-card-icon cap-icon" aria-hidden="true">🎓</span><h3>Computer Science Student</h3><p>Studying at ADA University and learning to build thoughtful digital experiences.</p></article><article class="welcome-card"><span class="welcome-card-icon star-icon" aria-hidden="true">⭐</span><h3>Personal Welcome</h3><p>Explore different planets, interact with unique checkpoints, and discover my journey, projects, skills, and interests across the galaxy.</p></article></div><figure class="welcome-portrait"><img src="./assets/pictures/ali-profile.jpg" alt="Portrait of Ali Suleymanov" width="300" height="300"><span class="portrait-pixel pixel-one" aria-hidden="true"></span><span class="portrait-pixel pixel-two" aria-hidden="true"></span><span class="portrait-pixel pixel-three" aria-hidden="true"></span><span class="portrait-pixel pixel-four" aria-hidden="true"></span></figure></div>`,
      about:`<div class="panel-inner"><p class="eyebrow">THE JOURNEY</p><h2 id="panel-title">ABOUT ME</h2><div class="panel-grid about-grid"><article class="info-card"><h3>Background</h3><p>Computer Science student passionate about technology, programming, and problem-solving.</p></article><article class="info-card"><h3>Education</h3><p>Computer Science student at ADA University.</p></article><article class="info-card"><h3>Qualifications</h3><p>Interested in programming, logical thinking, and developing technical skills. Always eager to learn new technologies and improve my abilities.</p></article><article class="info-card interests-card"><h3>Activities & Interests</h3><div class="interest-list"><section class="interest-item barca-interest" aria-labelledby="barca-interest-title"><div class="interest-icon"><svg viewBox="0 0 48 52" role="img" aria-label="FC Barcelona crest"><defs><clipPath id="barca-crest-clip"><path d="M6 3h36l-1 25c-.5 10-7 17-17 21C14 45 7 38 7 28L6 3Z"/></clipPath></defs><g clip-path="url(#barca-crest-clip)"><rect width="48" height="52" fill="#f2cc60"/><rect x="7" y="4" width="17" height="17" fill="#f3eee1"/><path d="M14 4h4v17h-4zM7 10h17v4H7z" fill="#bf223f"/><rect x="24" y="4" width="17" height="17" fill="#f2cc60"/><path d="M26 4h3v17h-3zm7 0h3v17h-3z" fill="#b41e3a"/><rect x="6" y="21" width="36" height="8" fill="#edcf59"/><text x="24" y="27.5" fill="#182d59" font-family="Arial,sans-serif" font-size="7" font-weight="900" text-anchor="middle">FCB</text><rect x="6" y="29" width="36" height="24" fill="#174384"/><path d="M12 29h5v24h-5zm11 0h5v24h-5zm11 0h5v24h-5z" fill="#b32042"/></g><path d="M6 3h36l-1 25c-.5 10-7 17-17 21C14 45 7 38 7 28L6 3Z" fill="none" stroke="#e1bd63" stroke-width="2"/></svg></div><div class="interest-copy"><h4 id="barca-interest-title">FC BARCELONA <span class="barca-hearts" aria-label="blue and red hearts">💙❤️</span></h4><p>Supporting FC Barcelona since I was 5 years old. Visca Barça! Visca Catalunya!</p></div></section><section class="interest-item chess-interest" aria-labelledby="chess-interest-title"><div class="interest-icon" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M24 5v6m-3-3h6"/><path d="m16 16 3-6 5 4 5-4 3 6-2 4H18l-2-4Z" fill="rgba(244,207,122,.16)"/><path d="M19 21h10l2 14H17l2-14Zm-3 14h16v4H16zm-2 8h20"/></svg></div><div class="interest-copy"><h4 id="chess-interest-title">CHESS</h4><p>My favourite chess player is Bobby Fischer.</p></div></section><section class="interest-item football-interest" aria-labelledby="football-interest-title"><div class="interest-icon" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="24" r="18"/><path d="m24 14 7 5-3 8h-8l-3-8 7-5Zm-7 5-7-2m10 10-4 8m12-8 4 8m-1-16 7-2M10 17l-3-5m30 5 3-5M20 37l-1 4m9-4 1 4"/></svg></div><div class="interest-copy"><h4 id="football-interest-title">FOOTBALL</h4><p>Passionate about football, competition, and teamwork.</p></div></section></div></article><article class="info-card"><h3>Goals</h3><p>To become a skilled software developer, build meaningful projects, and continuously improve my knowledge of computer science.</p></article></div></div>`,
      projects:this.projectsPanelHTML(),
      skills:`<div class="skills-panel-inner panel-inner">
        <header class="skills-header">
          <p class="eyebrow">SKILL ACHIEVEMENTS</p>
          <h2 id="panel-title">MY SKILLS</h2>
        </header>
        <div class="skills-showcase">
          <article class="football-achievement" aria-labelledby="football-achievement-title">
            <div class="achievement-icon" aria-hidden="true">
              <svg viewBox="0 0 64 64">
                <path d="M19 11h26v12c0 9-5 15-12 17v7h10v6H21v-6h10v-7c-7-2-12-8-12-17V11Z" fill="#f3d36a"/>
                <path d="M19 16H9v5c0 8 5 13 14 14m22-19h10v5c0 8-5 13-14 14" fill="none" stroke="#f3d36a" stroke-linecap="round" stroke-linejoin="round" stroke-width="5"/>
                <path d="M28 22h8l2 5-6 4-6-4 2-5Zm-2 5-5 2m17-2 5 2m-13 4v5" fill="none" stroke="#9e702c" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/>
              </svg>
            </div>
            <div class="achievement-copy">
              <p class="achievement-kicker">FOOTBALL · UNLOCKED</p>
              <h3 id="football-achievement-title">Former U15 Sabah FC Player</h3>
              <p>Previously played for Sabah FC at U15 level.</p>
            </div>
            <span class="achievement-rank" aria-label="Former U15 Sabah FC player achievement">FORMER <span>★</span></span>
          </article>
          <section class="languages-section" aria-labelledby="languages-title">
            <header class="languages-heading">
              <div>
                <p class="eyebrow">DEVELOPMENT TOOLKIT</p>
                <h3 id="languages-title">LANGUAGES THAT I KNOW</h3>
              </div>
              <span class="languages-status"><i aria-hidden="true"></i> 04 SKILLS</span>
            </header>
            <div class="language-grid">
              <article class="language-card">
                <svg class="language-logo python-logo" viewBox="0 0 64 64" role="img" aria-labelledby="python-logo-title">
                  <title id="python-logo-title">Python logo</title>
                  <path fill="#3776AB" d="M31.9 5C17.8 5 18.7 11 18.7 11v9h13.5v3.2H13.8S6 22.3 6 36.2c0 13.9 6.8 13.4 6.8 13.4h4.1v-8.6s-.2-7.5 7.3-7.5h12.5s7 .1 7-6.8V12.1S44.8 5 31.9 5Z"/>
                  <circle cx="26" cy="12.5" r="2.2" fill="#fff"/>
                  <path fill="#FFD43B" d="M32.1 59c14.1 0 13.2-6 13.2-6v-9H31.8v-3.2h18.4s7.8.9 7.8-13c0-13.9-6.8-13.4-6.8-13.4h-4.1v8.6s.2 7.5-7.3 7.5H27.3s-7-.1-7 6.8v14.6s-.5 7.1 11.8 7.1Z"/>
                  <circle cx="38" cy="51.5" r="2.2" fill="#233d4d"/>
                </svg>
                <h4>Python</h4><span class="language-type">PYTHON</span>
              </article>
              <article class="language-card">
                <svg class="language-logo javascript-logo" viewBox="0 0 64 64" role="img" aria-labelledby="javascript-logo-title">
                  <title id="javascript-logo-title">JavaScript logo</title>
                  <rect x="4" y="4" width="56" height="56" rx="3" fill="#F7DF1E"/>
                  <path fill="#171717" d="M31 48.5c1.2 2 2.7 3.5 5.4 3.5 2.3 0 3.8-1.1 3.8-2.7 0-1.9-1.5-2.5-4-3.6l-1.4-.6c-4.1-1.7-6.8-3.9-6.8-8.5 0-4.2 3.2-7.4 8.2-7.4 3.6 0 6.2 1.3 8.1 4.8l-4.4 2.8c-1-1.7-2-2.4-3.7-2.4-1.7 0-2.8 1.1-2.8 2.4 0 1.7 1.1 2.4 3.5 3.5l1.4.6c4.9 2.1 7.6 4.1 7.6 8.8 0 5-3.9 7.8-9.2 7.8-5.1 0-8.4-2.4-10-5.7L31 48.5ZM15.7 48c.9 1.6 1.8 2.9 3.9 2.9 2 0 3.2-.8 3.2-3.7V29.5h5.5v17.8c0 6.5-3.8 9.5-9.4 9.5-5 0-7.9-2.6-9.4-5.8l6.2-3Z"/>
                </svg>
                <h4>JavaScript</h4><span class="language-type">JAVASCRIPT</span>
              </article>
              <article class="language-card">
                <svg class="language-logo html-logo" viewBox="0 0 64 64" role="img" aria-labelledby="html-logo-title">
                  <title id="html-logo-title">HTML5 logo</title>
                  <path fill="#E44D26" d="M10 5h44l-4 45-18 9-18-9L10 5Z"/>
                  <path fill="#F16529" d="M32 9h18l-3.4 38L32 54V9Z"/>
                  <path fill="#fff" d="M19 17h27l-.6 6H25l.5 6h19.3l-1.6 17L32 50l-11.2-4-.7-8h6.2l.4 3.8 5.4 1.8 5.7-1.8.6-6.3H19.8L19 17Z"/>
                </svg>
                <h4>HTML</h4><span class="language-type">HTML5</span>
              </article>
              <article class="language-card">
                <svg class="language-logo css-logo" viewBox="0 0 64 64" role="img" aria-labelledby="css-logo-title">
                  <title id="css-logo-title">CSS3 logo</title>
                  <path fill="#1572B6" d="M10 5h44l-4 45-18 9-18-9L10 5Z"/>
                  <path fill="#33A9DC" d="M32 9h18l-3.4 38L32 54V9Z"/>
                  <text x="32" y="49" fill="#fff" font-family="Arial,sans-serif" font-size="39" font-weight="900" text-anchor="middle">3</text>
                </svg>
                <h4>CSS</h4><span class="language-type">CSS3</span>
              </article>
            </div>
          </section>
        </div>
      </div>`,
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