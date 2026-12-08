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
  showHint(text){const el=document.querySelector('#interaction-hint');el.textContent=text;el.classList.toggle('hidden',!text)}
  discover(text){const el=document.querySelector('#discovery');el.textContent=text;el.classList.remove('hidden');clearTimeout(this.discoveryTimer);this.discoveryTimer=setTimeout(()=>el.classList.add('hidden'),2600)}
  openPanel(location){
    const content=document.querySelector('#panel-content');
    content.innerHTML=this.panelHTML(location);
    this.info.classList.remove('hidden');
  }
  closePanel(){this.info.classList.add('hidden')}
  openPause(){this.pause.classList.remove('hidden')}
  closePause(){this.pause.classList.add('hidden')}
  panelHTML(location){
    const panels={
      home:`<div class="panel-inner"><p class="eyebrow">WELCOME</p><h2 id="panel-title">ALI SULEYMANOV</h2><div class="panel-grid"><article class="info-card"><h3>Computer Science Student</h3><p>Studying at ADA University and learning to build thoughtful digital experiences.</p></article><article class="info-card"><h3>Personal Welcome</h3><p>Welcome to my interactive portfolio adventure. Explore the forest to discover my work and interests.</p></article></div></div>`,
      about:`<div class="panel-inner"><p class="eyebrow">THE JOURNEY</p><h2 id="panel-title">ABOUT ME</h2><div class="panel-grid about-grid"><article class="info-card"><h3>Background</h3><p>Computer Science student passionate about technology, programming, and problem-solving.</p></article><article class="info-card"><h3>Education</h3><p>Computer Science student at ADA University.</p></article><article class="info-card"><h3>Qualifications</h3><p>Interested in programming, logical thinking, and developing technical skills. Always eager to learn new technologies and improve my abilities.</p></article><article class="info-card"><h3>Activities & Interests</h3><p>Playing football and chess. I enjoy strategic thinking, competition, and staying active.</p></article><article class="info-card"><h3>Goals</h3><p>To become a skilled software developer, build meaningful projects, and continuously improve my knowledge of computer science.</p></article></div></div>`,
      projects:`<div class="panel-inner"><p class="eyebrow">PORTFOLIO QUEST</p><h2 id="panel-title">MY PROJECTS</h2><div class="project-tabs" role="tablist"><button type="button" class="project-tab active" data-project-tab="1">PROJECT 1</button><button type="button" class="project-tab" data-project-tab="2">PROJECT 2 — HOUR OF CODE</button><button type="button" class="project-tab" data-project-tab="3">PROJECT 3 — ROBOTICS</button></div><div id="project-slides"><article class="project-card project-slide" data-project-slide="1"><img src="./images/projects/project1/placeholder.svg" alt="Project 1 screenshot placeholder"><div><h3>Project 1</h3><p>[Title and description]</p><p><b>What I developed:</b> [Editable]</p><p><b>What I learned:</b> [Editable]</p></div></article><article class="project-card project-slide hidden" data-project-slide="2"><img src="./images/projects/project2/placeholder.svg" alt="Hour of Code screenshot placeholder"><div><h3>Project 2 — Hour of Code</h3><p>[Title and explanation]</p></div></article><article class="project-card project-slide hidden" data-project-slide="3"><img src="./images/projects/project3/placeholder.svg" alt="Robotics screenshot placeholder"><div><h3>Project 3 — Robotics</h3><p>[Title and explanation]</p></div></article></div></div>`,
      project1:`<div class="panel-inner"><p class="eyebrow">PROJECT 1</p><h2 id="panel-title">PROJECT 1</h2><article class="project-card"><img src="./images/projects/project1/placeholder.svg" alt="Project 1 screenshot placeholder"><div><h3>[Project title]</h3><p>[Project description]</p><p><b>What I developed:</b> [Editable]</p><p><b>What I learned:</b> [Editable]</p></div></article></div>`,
      project2:`<div class="panel-inner"><p class="eyebrow">PROJECT 2</p><h2 id="panel-title">HOUR OF CODE</h2><article class="project-card"><img src="./images/projects/project2/placeholder.svg" alt="Hour of Code screenshot placeholder"><div><h3>[Hour of Code title]</h3><p>[Description and explanation of the Hour of Code project.]</p></div></article></div>`,
      project3:`<div class="panel-inner"><p class="eyebrow">PROJECT 3</p><h2 id="panel-title">ROBOTICS</h2><article class="project-card"><img src="./images/projects/project3/placeholder.svg" alt="Robotics screenshot placeholder"><div><h3>[Robotics title]</h3><p>[Description and explanation of the Robotics project.]</p></div></article></div>`,
      skills:`<div class="panel-inner"><p class="eyebrow">SKILL ACHIEVEMENTS</p><h2 id="panel-title">MY SKILLS</h2><div class="skill-grid"><div class="skill-badge"><div><span>PY</span>PYTHON</div></div><div class="skill-badge"><div><span>‹/›</span>HTML</div></div><div class="skill-badge"><div><span>#</span>CSS</div></div><div class="skill-badge"><div><span>JS</span>JAVASCRIPT</div></div></div></div>`,
      contact:`<div class="panel-inner"><p class="eyebrow">SEND A MESSAGE</p><h2 id="panel-title">CONTACT</h2><div class="panel-grid"><article class="info-card"><h3>Ali Suleymanov</h3><p>[Contact information placeholder]</p></article><article class="info-card"><h3>GitHub</h3><p><a href="#" target="_blank" rel="noopener" style="color:#dcbaff">GitHub repository placeholder</a></p></article><article class="info-card"><h3>Social Links</h3><p>[Optional social links]</p></article></div></div>`,
      github:`<div class="panel-inner"><p class="eyebrow">SOURCE CODE</p><h2 id="panel-title">GITHUB</h2><div class="info-card"><h3>Ali Suleymanov's Repository</h3><p>Repository link configured later: <a id="github-link-placeholder" href="#" target="_blank" rel="noopener" style="color:#dcbaff">Add GitHub URL</a></p></div></div>`
    };
    return panels[location]||panels.home;
  }
}