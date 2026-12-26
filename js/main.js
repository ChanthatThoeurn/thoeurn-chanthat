var $ = function (s) {
  return document.querySelector(s);
};
var all = Object.keys(T),
  m = all
    .map(function (n) {
      return '<div class="pill">' + ic(n) + n + "</div>";
    })
    .join("");
$("#marq").innerHTML = m + m;
$("#cats").innerHTML = cats
  .map(function (c) {
    return (
      '<div class="cat rv" style="--a:' +
      c[1] +
      '"><h3>' +
      c[0] +
      '</h3><div class="tech">' +
      c[2]
        .map(function (n) {
          return '<div class="t">' + ic(n) + "<span>" + n + "</span></div>";
        })
        .join("") +
      "</div></div>"
    );
  })
  .join("");
$("#tl").innerHTML = tl
  .map(function (e) {
    return (
      '<div class="ev rv" style="--c:' +
      e[0] +
      '"><small>' +
      e[1] +
      "</small><h3>" +
      e[2] +
      "</h3><p>" +
      e[3] +
      "</p></div>"
    );
  })
  .join("");
$("#projs").innerHTML = projs
  .map(function (p) {
    return (
      '<article class="proj rv" style="--a:' +
      p[4] +
      '"><span class="badge">' +
      p[2] +
      '</span><div class="pi">' +
      p[3] +
      '</div><small style="color:var(--mut)">' +
      p[1] +
      "</small><h3>" +
      p[0] +
      "</h3><p>" +
      p[5] +
      '</p><div class="chips">' +
      p[6]
        .map(function (n) {
          return "<span>" + ic(n) + n + "</span>";
        })
        .join("") +
      "</div></article>"
    );
  })
  .join("");
var sats = [
  ["AWS", 8, 8],
  ["Tf", 74, 2],
  ["K8", 88, 60],
  ["Dk", 70, 86],
  ["Gf", 6, 64],
];
$("#orb").insertAdjacentHTML(
  "beforeend",
  [
    ["AWS", 2, 10],
    ["Terraform", 78, 2],
    ["Kubernetes", 90, 56],
    ["Docker", 68, 88],
    ["Grafana", 0, 62],
  ]
    .map(function (s, i) {
      return (
        '<div class="sat" style="left:' +
        s[1] +
        "%;top:" +
        s[2] +
        "%;animation-delay:-" +
        i +
        's">' +
        ic(s[0]) +
        "</div>"
      );
    })
    .join(""),
);
var ph = $("#photo");
ph.onload = function () {
  ph.hidden = false;
  $("#ini").hidden = true;
};
ph.onerror = function () {
  ph.hidden = true;
};
ph.src = PROFILE.photo;
// certificates
$("#certs-grid").innerHTML = certs
  .map(function (c, i) {
    return (
      '<button class="cert rv" data-i="' +
      i +
      '" style="--a:' +
      c.color +
      '"><div class="thumb">' +
      ic(c.icon) +
      (c.image
        ? '<img src="' +
          c.image +
          '" alt="" loading="lazy" onerror="this.remove()">'
        : "") +
      '</div><div class="cbody"><h3>' +
      c.title +
      '</h3><div class="meta">' +
      ic(c.icon) +
      "<span>" +
      c.issuer +
      " · " +
      c.date +
      "</span></div>" +
      (c.id ? '<div class="cid mono">ID: ' + c.id + "</div>" : "") +
      (c.link
        ? '<a class="cv" href="' +
          c.link +
          '" target="_blank" rel="noreferrer">Verify credential ↗</a>'
        : "") +
      "</div></button>"
    );
  })
  .join("");
var lb = $("#lb"),
  lbi = $("#lbi");
function closeLb() {
  lb.hidden = true;
}
$("#certs-grid").onclick = function (e) {
  if (e.target.closest("a")) return;
  var b = e.target.closest(".cert");
  if (!b) return;
  var c = certs[b.dataset.i];
  if (!c.image) return;
  lbi.src = c.image;
  lbi.alt = c.title;
  lb.hidden = false;
};
lb.onclick = function (e) {
  if (e.target !== lbi) closeLb();
};
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") closeLb();
});
// typing
var words = PROFILE.words,
  wi = 0,
  ci = 0,
  del = false;
function tick() {
  var w = words[wi];
  $("#type").textContent = "> " + w.slice(0, ci);
  if (!del && ci < w.length) {
    ci++;
    setTimeout(tick, 70);
  } else if (!del) {
    del = true;
    setTimeout(tick, 1300);
  } else if (ci > 0) {
    ci--;
    setTimeout(tick, 35);
  } else {
    del = false;
    wi = (wi + 1) % words.length;
    setTimeout(tick, 300);
  }
}
tick();
// reveal + counters
var io = new IntersectionObserver(
  function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  },
  { threshold: 0.12 },
);
document.querySelectorAll(".rv").forEach(function (el, i) {
  el.style.transitionDelay = (i % 4) * 70 + "ms";
  io.observe(el);
});
document.querySelectorAll("[data-n]").forEach(function (el) {
  var n = +el.dataset.n,
    v = 0,
    s = setInterval(function () {
      v++;
      el.textContent = v;
      if (v >= n) clearInterval(s);
    }, 900 / n);
});
// card glow
document.querySelectorAll(".proj").forEach(function (c) {
  c.addEventListener("pointermove", function (e) {
    var r = c.getBoundingClientRect();
    c.style.setProperty(
      "--m",
      e.clientX - r.left + "px " + (e.clientY - r.top) + "px",
    );
    c.style.transform =
      "perspective(800px) rotateX(" +
      ((e.clientY - r.top) / r.height - 0.5) * -6 +
      "deg) rotateY(" +
      ((e.clientX - r.left) / r.width - 0.5) * 6 +
      "deg)";
  });
  c.addEventListener("pointerleave", function () {
    c.style.transform = "";
  });
});
// progress, menu, year
addEventListener("scroll", function () {
  var d = document.documentElement;
  $("#prog").style.width =
    (scrollY / (d.scrollHeight - innerHeight)) * 100 + "%";
});
$("#mb").onclick = function () {
  $("#nav").classList.toggle("open");
};
$("#nav").onclick = function () {
  $("#nav").classList.remove("open");
};
$("#yr").textContent = new Date().getFullYear();
// theme
var root = document.documentElement,
  tb = $("#theme");
function setT(t) {
  root.dataset.theme = t;
  tb.textContent = t === "dark" ? "☀" : "☾";
  try {
    localStorage.setItem("theme", t);
  } catch (e) {}
}
try {
  var sv = localStorage.getItem("theme");
  if (sv) setT(sv);
} catch (e) {}
tb.onclick = function () {
  setT(root.dataset.theme === "dark" ? "light" : "dark");
};
// terminal
var cmds = {
  help: ["Commands: whoami, skills, projects, status, clear"],
  whoami: [
    "thoeurn-chanthat",
    "Role: DevOps Engineer",
    "Focus: Cloud, Kubernetes, Automation, CI/CD",
  ],
  skills: [
    "Cloud: AWS, Google Cloud, Cloudflare",
    "IaC: Terraform, Ansible",
    "Containers: Docker, Kubernetes",
    "CI/CD: Jenkins, GitHub Actions",
    "Observability: Prometheus, Grafana",
  ],
  projects: projs.map(function (p, i) {
    return i + 1 + ". " + p[0];
  }),
  status: [
    "Portfolio: running in your browser",
    "Live metrics: not connected",
    "Deployment: static page",
  ],
};
document.querySelectorAll("[data-gh]").forEach(function (a) {
  a.href = PROFILE.github;
});
document.querySelectorAll("[data-mail]").forEach(function (a) {
  a.href = "mailto:" + PROFILE.email;
});
document.querySelectorAll("[data-domain]").forEach(function (a) {
  a.textContent = PROFILE.domain;
});
var out = $("#out");
function pr(t, c) {
  var d = document.createElement("div");
  if (c) d.className = c;
  d.textContent = t;
  out.appendChild(d);
  out.scrollTop = out.scrollHeight;
}
pr("Welcome to chanthat.dev");
pr('Type "help" to explore.');
function run(c) {
  c = c.trim().toLowerCase();
  if (!c) return;
  if (c === "clear") {
    out.innerHTML = "";
    return;
  }
  pr("visitor@chanthat:~$ " + c, "c");
  (cmds[c] || ['Command not found. Type "help".']).forEach(function (l) {
    pr(l);
  });
}
$("#f").onsubmit = function (e) {
  e.preventDefault();
  run($("#in").value);
  $("#in").value = "";
};
$("#chips").innerHTML = Object.keys(cmds)
  .concat("clear")
  .map(function (c) {
    return '<button class="chip" data-c="' + c + '">' + c + "</button>";
  })
  .join("");
$("#chips").onclick = function (e) {
  if (e.target.dataset.c) run(e.target.dataset.c);
};

// Local architecture walkthrough: no deployment or cloud API calls.
(function () {
  var stages = [
    ["Git", "CodeCommit · CodePipeline", "A commit starts the delivery workflow and gives every artifact a traceable source revision.", "Versioned source code", "Source artifact and commit ID"],
    ["SonarQube", "CodeBuild · Dependency-Check · PHPStan · SonarQube", "Scan dependencies and source code with SCA and SAST. Failed quality gates stop promotion. Dynamic testing happens after staging.", "Source code and dependencies", "Scan reports and quality-gate result"],
    ["AWS", "CodeBuild · Amazon S3", "Compile, run tests and package a versioned release. Store artifacts in S3 for downstream deployment stages.", "Source artifact and build configuration", "Versioned deployment artifact"],
    ["AWS", "CodePipeline manual approval · SNS", "A reviewer inspects build and security results before approving a release. SNS can notify the reviewer.", "Build artifact and scan results", "Approval or rejection decision"],
    ["AWS", "Deployment stage · Elastic Beanstalk", "Deploy the candidate release to staging for integration checks and dynamic security testing.", "Versioned release artifact", "Staging application endpoint"],
    ["AWS", "CodeBuild · OWASP ZAP", "Run DAST against the authorized staging endpoint. Review findings before promoting the release.", "Running staging application", "Dynamic scan report and release decision"],
    ["AWS", "Deployment stage · Elastic Beanstalk", "Promote the tested artifact to production. Retain the previous version for rollback if health checks fail.", "Tested release artifact", "Production application version"],
    ["AWS", "CloudWatch · CloudTrail · AWS Config · Security Hub", "Monitor health, audit API activity and track configuration changes. Lambda can process scan findings for Security Hub, with notifications for follow-up.", "Logs, metrics, audit events and scan reports", "Alerts, findings and operational feedback"]
  ];
  var buttons = Array.from(document.querySelectorAll(".flow-step"));
  var current = 0;
  var timer = null;
  function pause() {
    clearInterval(timer);
    timer = null;
    $("#flow-play").textContent = "▶ Play flow";
    $("#flow-play").setAttribute("aria-pressed", "false");
  }
  function drawLines() {
    var group = $("#flow-paths");
    group.replaceChildren();
    buttons.slice(0, -1).forEach(function (button, i) {
      var next = buttons[i + 1];
      var sameRow = button.offsetTop === next.offsetTop;
      var forward = next.offsetLeft > button.offsetLeft;
      var x1 = sameRow ? button.offsetLeft + (forward ? button.offsetWidth : 0) : button.offsetLeft + button.offsetWidth / 2;
      var y1 = button.offsetTop + (sameRow ? button.offsetHeight / 2 : button.offsetHeight);
      var x2 = sameRow ? next.offsetLeft + (forward ? 0 : next.offsetWidth) : next.offsetLeft + next.offsetWidth / 2;
      var y2 = next.offsetTop + (sameRow ? next.offsetHeight / 2 : 0);
      var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", "M " + x1 + " " + y1 + " L " + x2 + " " + y2);
      path.setAttribute("marker-end", "url(#flow-arrow)");
      path.setAttribute("class", "flow-line" + (i < current ? " traversed" : "") + (i === current - 1 ? " active" : ""));
      group.appendChild(path);
    });
  }
  function select(index) {
    current = Math.max(0, Math.min(stages.length - 1, index));
    var stage = stages[current];
    buttons.forEach(function (button, i) {
      button.setAttribute("aria-pressed", String(i === current));
    });
    $("#flow-detail").innerHTML = '<div class="flow-detail-heading">' + ic(stage[0]) +
      '<h4>' + buttons[current].querySelector("b").textContent + '</h4></div><p>' +
      stage[2] + '</p><dl><div><dt>Tools</dt><dd>' + stage[1] +
      '</dd></div><div><dt>Input</dt><dd>' + stage[3] +
      '</dd></div><div><dt>Output</dt><dd>' + stage[4] + '</dd></div></dl>';
    $("#flow-position").textContent = (current + 1) + " / " + stages.length;
    $("#flow-prev").disabled = current === 0;
    $("#flow-next").disabled = current === stages.length - 1;
    drawLines();
  }
  buttons.forEach(function (button, index) {
    button.addEventListener("click", function () { pause(); select(index); });
  });
  $("#flow-prev").addEventListener("click", function () { pause(); select(current - 1); });
  $("#flow-next").addEventListener("click", function () { pause(); select(current + 1); });
  $("#flow-play").addEventListener("click", function () {
    if (timer !== null) { pause(); return; }
    if (current === stages.length - 1) select(0);
    this.textContent = "Ⅱ Pause flow";
    this.setAttribute("aria-pressed", "true");
    timer = setInterval(function () {
      select(current + 1);
      if (current === stages.length - 1) pause();
    }, 2200);
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) pause();
  });
  new ResizeObserver(drawLines).observe(document.querySelector(".flow-steps"));
  select(0);
})();
