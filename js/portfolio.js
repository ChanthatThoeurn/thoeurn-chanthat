(function () {
  'use strict';
  var escape = function (value) { var el = document.createElement('span'); el.textContent = value; return el.innerHTML.replace(/"/g, '&quot;'); };
  var logos = {'Kubernetes':'Kubernetes.png','Terraform':'HashiCorp Terraform.png','Google Cloud':'Google Cloud.png','AWS':'AWS.png','Jenkins':'Jenkins.png','PostgreSQL':'PostgresSQL.png','Kafka':'Apache Kafka.png','Debezium':'Debezium.png','Python':'Python.png','FastAPI':'FastAPI.png','Playwright':'Playwrite.png'};
  var diagrams = [['Google Cloud','Terraform','Kubernetes'],['AWS','Terraform','Jenkins'],['PostgreSQL','Debezium','Kafka'],['Python','FastAPI','Playwright']];
  document.querySelectorAll('[data-gh]').forEach(function (a) { a.href = PROFILE.github; });
  document.querySelectorAll('[data-mail]').forEach(function (a) { a.href = 'mailto:' + PROFILE.email; });
  document.querySelector('#portrait').src = PROFILE.photo;
  document.querySelector('#year').textContent = new Date().getFullYear();
  document.querySelector('#project-count').textContent = String(projs.length).padStart(2,'0');
  document.querySelector('#certificate-count').textContent = String(certs.length).padStart(2,'0');
  document.querySelector('#project-list').innerHTML = projs.map(function (p,i) {
    var diagram = (diagrams[i] || p[6].slice(0,3)).map(function (name) { return '<div class="diagram-node">' + (logos[name] ? '<img src="assets/logos/' + encodeURIComponent(logos[name]) + '" alt="" loading="lazy">' : '') + '<span>' + escape(name) + '</span></div>'; }).join('');
    return '<article class="project"><div class="project-visual"><span class="project-number">PROJECT / ' + String(i+1).padStart(2,'0') + '</span><div class="diagram" aria-label="Key project technologies">' + diagram + '</div><span class="project-kind">' + escape(p[2]) + '</span></div><p class="project-category">' + escape(p[1]) + '</p><h3>' + escape(p[0]) + '</h3><p class="project-description">' + escape(p[5]) + '</p><div class="tags">' + p[6].map(function (t) { return '<span>' + escape(t) + '</span>'; }).join('') + '</div></article>';
  }).join('');
  document.querySelector('#skill-list').innerHTML = cats.map(function (c,i) { return '<article class="skill"><span>' + String(i+1).padStart(2,'0') + ' /</span><h3>' + escape(c[0]) + '</h3><p>' + c[2].map(escape).join(' · ') + '</p></article>'; }).join('');
  document.querySelector('#journey-list').innerHTML = tl.map(function (t) { return '<li><h3>' + escape(t[1]) + '</h3><small>' + escape(t[2]) + '</small><p>' + escape(t[3]) + '</p></li>'; }).join('');
  document.querySelector('#certificate-list').innerHTML = certs.map(function (c,i) { return '<button type="button" class="certificate" data-certificate="' + i + '" aria-haspopup="dialog"><div class="certificate-preview"><img src="' + escape(c.image) + '" alt="' + escape(c.title) + ' certificate" loading="lazy"><span aria-hidden="true">↗</span></div><h3>' + escape(c.title) + '</h3><p>' + escape(c.issuer) + ' · ' + escape(c.date) + '</p></button>'; }).join('');
  var dialog = document.querySelector('#certificate-dialog');
  document.querySelector('#certificate-list').addEventListener('click', function (event) {
    var button = event.target.closest('[data-certificate]');
    if (!button) return;
    var c = certs[Number(button.dataset.certificate)];
    document.querySelector('#certificate-title').textContent = c.title;
    var image = document.querySelector('#certificate-image'); image.src = c.image; image.alt = c.title + ' — ' + c.issuer;
    dialog.showModal();
  });
  document.querySelector('#close-certificate').addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('click', function (event) { if (event.target === dialog) { var r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close(); } });
  var links = Array.from(document.querySelectorAll('.rail nav a'));
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) { if (entry.isIntersecting) { links.forEach(function (a) { if (a.hash === '#' + entry.target.id) a.setAttribute('aria-current','location'); else a.removeAttribute('aria-current'); }); } });
  }, {rootMargin:'-15% 0px -60% 0px',threshold:0});
  document.querySelectorAll('main>section').forEach(function (s) { observer.observe(s); });
}());
