/* Gen AI Builder Program · behaviour
   config → DOM, reveal-on-scroll, word split, odometers, countdown,
   hero product demo, Claude Code terminal, sprint timeline, checkout modal */
(function () {
  "use strict";
  var C = window.EMC || {};
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var inr = function (n) { return "₹" + Number(n).toLocaleString("en-IN"); };

  /* ---------- 1. data-bind ---------- */
  var derived = { trialPrice: inr(C.trialPrice || 999), fullFee: inr(C.fullFee || 42999), balance: inr((C.fullFee || 42999) - (C.trialPrice || 999)) };
  $$("[data-bind]").forEach(function (el) {
    var path = el.getAttribute("data-bind");
    var v = derived[path];
    if (v === undefined) v = path.split(".").reduce(function (o, k) { return o == null ? o : o[k]; }, C);
    if (v !== undefined && v !== null && v !== "") el.textContent = v;
  });

  /* ---------- 2. word split (blur-in words) ---------- */
  function splitWords(root, baseDelay, step) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/);
          if (!n.textContent.trim()) return;
          var frag = document.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(" ")); return; }
            var s = document.createElement("span");
            s.className = "w";
            s.textContent = p;
            s.style.setProperty("--wd", (baseDelay + i++ * step).toFixed(3) + "s");
            frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    })(root);
    return i;
  }
  $$("[data-words]").forEach(function (el) {
    splitWords(el, parseFloat(el.getAttribute("data-words-delay") || "0.1"), 0.06);
  });
  $$("[data-split]").forEach(function (el) { splitWords(el, 0.05, 0.045); });

  /* hero marker highlight */
  var hero = $("#hero");
  if (hero) { hero.style.setProperty("--md", "1.25s"); requestAnimationFrame(function () { hero.classList.add("is-shown"); }); }

  /* ---------- 3. odometers ---------- */
  $$(".odo").forEach(function (el) {
    var val = el.getAttribute("data-odo") || el.textContent;
    el.textContent = "";
    el.setAttribute("aria-label", val);
    var di = 0;
    val.split("").forEach(function (ch) {
      if (/\d/.test(ch)) {
        var d = document.createElement("span"); d.className = "odo-d"; d.setAttribute("aria-hidden", "true");
        var t = document.createElement("span"); t.className = "odo-t";
        for (var k = 0; k < 20; k++) { var s = document.createElement("span"); s.textContent = k % 10; t.appendChild(s); }
        t.dataset.to = 10 + Number(ch);
        t.style.setProperty("--d", (di++ * 0.08) + "s");
        d.appendChild(t); el.appendChild(d);
      } else {
        var c = document.createElement("span"); c.textContent = ch; c.setAttribute("aria-hidden", "true"); el.appendChild(c);
      }
    });
  });
  function runOdo(el) {
    $$(".odo-t", el).forEach(function (t) { t.style.transform = "translateY(-" + t.dataset.to + "em)"; });
  }

  /* ---------- 4. reveal on scroll ---------- */
  var revealEls = $$("[data-reveal]");
  if (!("IntersectionObserver" in window) || reduce) {
    revealEls.forEach(function (e) { e.setAttribute("data-shown", ""); });
    $$(".odo").forEach(runOdo);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.setAttribute("data-shown", "");
        io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    revealEls.forEach(function (e) { io.observe(e); });

    var odoIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { setTimeout(function () { runOdo(en.target); }, 250); odoIO.unobserve(en.target); } });
    }, { threshold: 0.4 });
    $$(".odo").forEach(function (e) { odoIO.observe(e); });
  }

  /* ---------- 5. tools marquee ---------- */
  var TOOLS = {
    build: [["Claude Code", "claude", "main coding assistant", 1], ["GitHub Copilot", "githubcopilot", "optional"], ["ChatGPT", "openai"], ["Claude", "claude"], ["NotebookLM", ""], ["Wispr Flow", ""], ["Gamma", ""]],
    genai: [["Google Gemini & AI Studio", "googlegemini"], ["OpenAI / Claude API", "openai"], ["Ollama", "ollama"], ["Zod", "zod"], ["LangChain.js", "langchain"], ["LangGraph.js", "langgraph"], ["Supabase pgvector", "supabase"], ["MCP", "modelcontextprotocol"], ["LangSmith", "langchain"]],
    eng: [["VS Code", "vscodium"], ["GitHub", "github"], ["Mermaid", "mermaid"], ["Supabase", "supabase"], ["Postman", "postman"], ["Gmail API", "gmail"], ["n8n", "n8n"], ["Playwright", ""], ["k6", "k6"], ["Vercel / Render", "vercel"]]
  };
  function toolHTML(t) {
    var name = t[0], slug = t[1], note = t[2], main = t[3];
    var letter = name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2);
    var icon = slug
      ? '<img src="https://cdn.simpleicons.org/' + slug + '" alt="" loading="lazy" width="30" height="30" data-l="' + letter + '">'
      : '<span class="tl">' + letter + "</span>";
    return '<span class="tool' + (main ? " main" : "") + '">' + icon + "<span>" + name + (note ? " <small>· " + note + "</small>" : "") + "</span></span>";
  }
  $$("[data-tools]").forEach(function (row) {
    var list = TOOLS[row.getAttribute("data-tools")] || [];
    var set = '<div class="tool-set">' + list.map(toolHTML).join("") + "</div>";
    // repeat so the loop stays full on wide screens
    var half = set + set;
    row.innerHTML = half + half.replace(/class="tool-set"/g, 'class="tool-set" aria-hidden="true"');
  });
  document.addEventListener("error", function (e) {
    var img = e.target;
    if (img && img.tagName === "IMG" && img.dataset && img.dataset.l) {
      var s = document.createElement("span"); s.className = "tl"; s.textContent = img.dataset.l; img.replaceWith(s);
    }
  }, true);

  /* ---------- 6. countdown ---------- */
  var start = new Date(C.batchStartISO || "2026-12-17T00:00:00+05:30").getTime();
  var cd = { d: $("#cdD"), h: $("#cdH"), m: $("#cdM"), s: $("#cdS") };
  var last = {};
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function setTick(key, val) {
    if (!cd[key] || last[key] === val) return;
    last[key] = val; cd[key].textContent = val;
    if (!reduce) { cd[key].classList.remove("tick"); void cd[key].offsetWidth; cd[key].classList.add("tick"); }
  }
  function tickCountdown() {
    var diff = start - Date.now();
    var label;
    if (diff <= 0) {
      label = "Batch is live now";
      ["d", "h", "m", "s"].forEach(function (k) { setTick(k, "00"); });
    } else {
      var d = Math.floor(diff / 864e5), h = Math.floor(diff / 36e5) % 24, m = Math.floor(diff / 6e4) % 60, s = Math.floor(diff / 1e3) % 60;
      setTick("d", pad(d)); setTick("h", pad(h)); setTick("m", pad(m)); setTick("s", pad(s));
      label = d >= 1 ? "Starts in " + d + (d === 1 ? " day" : " days") : (h >= 1 ? "Starts in " + h + " hours" : "Starts today");
    }
    ["#countText", "#countText2"].forEach(function (id) { var el = $(id); if (el && el.textContent !== label) el.textContent = label; });
  }
  tickCountdown(); setInterval(tickCountdown, 1000);

  /* ---------- 7. hero product demo (loops) ---------- */
  var EMAIL = "Hi, I'm Priya from Acme Retail. We need a demo of your billing tool for 40 stores. Can we talk Friday?";
  var FIELDS = ["Priya", "Acme Retail", "Billing tool · 40 stores", "New lead"];
  var ANSWER = "3 leads have had no reply in 5+ days: Acme Retail, Nova Foods and Zen Labs. Want me to draft follow-ups?";
  var paste = $("#mPaste"), ans = $("#mAnswer"), src = $("#mSrc"), agent = $("#mAgent");
  var fEls = $$(".mm-fields .f");
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function typeInto(el, text, speed) {
    return new Promise(function (res) {
      var i = 0;
      (function step() {
        el.textContent = text.slice(0, ++i);
        if (i < text.length) setTimeout(step, speed + Math.random() * speed * 0.6); else res();
      })();
    });
  }
  function resetDemo() {
    if (paste) paste.textContent = "";
    if (ans) ans.textContent = "";
    fEls.forEach(function (f) { f.textContent = ""; f.classList.remove("filled"); });
    if (src) src.classList.remove("on");
    if (agent) agent.classList.remove("on", "approved");
  }
  async function heroDemo() {
    if (!paste) return;
    if (reduce) {
      paste.textContent = EMAIL; fEls.forEach(function (f, i) { f.textContent = FIELDS[i]; });
      ans.textContent = ANSWER; src.classList.add("on"); agent.classList.add("on"); return;
    }
    await sleep(2600);
    while (true) {
      resetDemo();
      await typeInto(paste, EMAIL, 16);
      await sleep(350);
      for (var i = 0; i < fEls.length; i++) { fEls[i].textContent = FIELDS[i]; fEls[i].classList.add("filled"); await sleep(320); }
      await sleep(500);
      await typeInto(ans, ANSWER, 18);
      src.classList.add("on");
      await sleep(900);
      agent.classList.add("on");
      await sleep(1600);
      agent.classList.add("approved");
      await sleep(3800);
    }
  }
  heroDemo();

  /* ---------- 8. Claude Code terminal ---------- */
  var term = $("#term");
  var TERM_LINES = [
    ['<span class="t-dim">● Reading src/features/leads … 14 files</span>', 600],
    ['<span class="t-dim">● Plan:</span> add summarizeLead() with LangChain, show sources in the UI', 700],
    ['<span class="t-file">  edit</span> src/ai/summarize.ts <span class="t-add">+42</span>', 500],
    ['<span class="t-file">  edit</span> src/components/LeadCard.tsx <span class="t-add">+18</span>', 500],
    ['<span class="t-file">  new </span> tests/summarize.test.ts <span class="t-add">+27</span>', 500],
    ['<span class="t-dim">● Running tests …</span>', 900],
    ['<span class="t-ok">✓ 12 passed</span> <span class="t-dim">· 0 failed</span>', 600],
    ['<span class="t-ok">✓ Done.</span> Here is what changed and why, line by line.', 0]
  ];
  async function runTerm() {
    if (!term) return;
    var typeEl = $(".t-type", term);
    var cmd = typeEl.getAttribute("data-text");
    var firstLine = typeEl.parentNode;
    while (true) {
      $$(".t-out", term).forEach(function (n) { n.remove(); });
      typeEl.textContent = "";
      if (reduce) typeEl.textContent = cmd; else await typeInto(typeEl, cmd, 32);
      await sleep(500);
      for (var i = 0; i < TERM_LINES.length; i++) {
        var d = document.createElement("div");
        d.className = "t-line t-out in"; d.innerHTML = TERM_LINES[i][0];
        term.appendChild(d);
        if (!reduce) await sleep(TERM_LINES[i][1]);
      }
      if (reduce) return;
      await sleep(4200);
    }
  }
  if (term && "IntersectionObserver" in window) {
    var tio = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { runTerm(); tio.disconnect(); } }, { threshold: 0.35 });
    tio.observe(term);
  } else runTerm();

  /* ---------- 9. scroll-linked: progress, header, mock tilt, timeline ---------- */
  var bar = $("#progressBar"), header = $("#header"), mock = $(".mock"), dock = $("#dock");
  var tl = $("#timeline"), tlFill = $("#tlFill"), sprints = $$(".sprint");
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY, H = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = "scaleX(" + (H > 0 ? y / H : 0) + ")";
    if (header) header.classList.toggle("scrolled", y > 10);
    if (dock) dock.classList.toggle("show", y > 520);
    if (mock && !reduce) {
      var r = mock.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, 1 - r.top / innerHeight));
      mock.style.setProperty("--rx", (8 - p * 8).toFixed(2) + "deg");
    }
    if (tl && tlFill) {
      var tr = tl.getBoundingClientRect();
      var mid = innerHeight * 0.6;
      var prog = Math.min(1, Math.max(0, (mid - tr.top) / tr.height));
      tlFill.style.transform = "scaleY(" + prog.toFixed(3) + ")";
      sprints.forEach(function (s) {
        var sr = s.getBoundingClientRect();
        s.classList.toggle("lit", sr.top + sr.height / 2 < mid);
      });
    }
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* active nav link */
  var navLinks = $$(".nav a, .dock a:not(.btn):not(.dock-up)");
  if ("IntersectionObserver" in window) {
    var nio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main > section[id]").forEach(function (s) { nio.observe(s); });
  }

  /* mobile menu */
  var menuBtn = $("#menuBtn"), mnav = $("#mnav");
  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      var open = mnav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open);
    });
    $$("a", mnav).forEach(function (a) { a.addEventListener("click", function () { mnav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }); });
  }

  /* ---------- 10. enquiry form: every CTA opens it ---------- */
  var modal = $("#modal"), form = $("#leadForm"), done = $("#leadDone"), submitBtn = $("#leadSubmit"), errEl = $("#lfErr"), lastFocus = null;
  if (submitBtn && !C.leadEndpoint && C.highlightPlaceholders) { submitBtn.classList.add("todo"); submitBtn.title = "TODO: set leadEndpoint in config.js"; }
  function openModal() {
    lastFocus = document.activeElement;
    modal.hidden = false; document.body.style.overflow = "hidden";
    if (window.fbq) window.fbq("track", "InitiateCheckout");
    setTimeout(function () { var f = form && !form.hidden ? form.querySelector("input") : $("#leadDone button"); f && f.focus(); }, 60);
  }
  function closeModal() {
    modal.hidden = true; document.body.style.overflow = "";
    if (form && form.hidden) { form.reset(); form.hidden = false; done.hidden = true; }
    lastFocus && lastFocus.focus && lastFocus.focus();
  }
  $$("[data-checkout]").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); openModal(); }); });
  $$("[data-close]", modal).forEach(function (b) { b.addEventListener("click", closeModal); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && modal && !modal.hidden) closeModal(); });

  if (form) {
    var phone = form.elements.phone;
    phone.addEventListener("input", function () { var d = phone.value.replace(/\D/g, "").slice(0, 10); phone.value = d.length > 5 ? d.slice(0, 5) + " " + d.slice(5) : d; });
    function fieldError(msg, el) {
      errEl.textContent = msg; errEl.hidden = false;
      if (el) { var box = el.closest(".fld, .lf-chips"); box && box.classList.add("bad"); el.focus && el.focus(); }
    }
    form.addEventListener("input", function (e) { var box = e.target.closest(".fld, .lf-chips"); box && box.classList.remove("bad"); errEl.hidden = true; });
    form.addEventListener("change", function (e) { var box = e.target.closest(".fld, .lf-chips"); box && box.classList.remove("bad"); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = form.elements, digits = f.phone.value.replace(/\D/g, "");
      $$(".bad", form).forEach(function (b) { b.classList.remove("bad"); });
      if (f.name.value.trim().length < 2) return fieldError("Please enter your name.", f.name);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim())) return fieldError("Please enter a valid email address.", f.email);
      if (!/^[6-9]\d{9}$/.test(digits)) return fieldError("Please enter a valid 10-digit mobile number.", f.phone);
      if (!f.profession.value) return fieldError("Please tell us what you do now.", f.profession);
      if (!f.gradYear.value) return fieldError("Please select your year of graduation.", f.gradYear);
      if (!form.querySelector("[name=checkedFee]:checked")) return fieldError("Did you check the program fee? Pick one.", form.querySelector("[name=checkedFee]"));
      if (!form.querySelector("[name=readyToJoin]:checked")) return fieldError("Are you ready to join? Pick one.", form.querySelector("[name=readyToJoin]"));

      var data = new URLSearchParams(new FormData(form));
      data.set("phone", "+91" + digits);
      data.set("program", C.programName || "Gen AI Builder Program");
      data.set("batch", C.batchLabel || "");
      data.set("page", location.href.split("#")[0]);
      data.set("submittedAt", new Date().toISOString());

      function showDone() {
        $("#ldName").textContent = f.name.value.trim().split(" ")[0];
        $("#ldPhone").textContent = "+91 " + digits.slice(0, 5) + " " + digits.slice(5);
        form.hidden = true; done.hidden = false; $("#leadDone button").focus();
        if (window.fbq) window.fbq("track", "Lead");
        if (window.gtag) window.gtag("event", "generate_lead");
      }
      if (!C.leadEndpoint) { console.warn("[EMC] leadEndpoint is empty in config.js, so this enquiry was not sent anywhere:", Object.fromEntries(data)); showDone(); return; }
      submitBtn.disabled = true; submitBtn.querySelector("span").textContent = "Sending…";
      fetch(C.leadEndpoint, { method: "POST", body: data, mode: "no-cors" })
        .then(showDone)
        .catch(function () { fieldError("Couldn't send your details. Please check your connection, or call +91 63800 85196."); })
        .finally(function () { submitBtn.disabled = false; submitBtn.querySelector("span").textContent = "Submit"; });
    });
  }

  /* ---------- 11. hiring network logos ---------- */
  var HB = "https://dev.errormakesclever.com/aifullstack-bootcamp/images/companies/";
  var HIRE = [
    [["Wipro", "wipro.svg"], ["Accenture", "accenture.svg"], ["TATA", "tata.svg"], ["Eurofins", "eurofins.svg"], ["WorkIndia", "workindia.svg"], ["Resulticks", "resultik.svg"], ["Magure", "magure.svg"], ["2Base Technologies", "2base.svg"], ["Reizend", "reizend.png"], ["7Eagles", "7eagles.svg"], ["Innspark", "innspark.png"]],
    [["bitsCrunch", "bits-crunch.svg"], ["Greentiq", "greentiq.png"], ["Vish Gyana Technology Solutions", "vish-gyana.svg"], ["Innovatiq", "innovatiq.png"], ["Almighty Software (ASPL)", "aspl.png"], ["HandBuilt Apps", "hand-built-apps.svg"], ["Xplore Intellects", "xplore-intellects.png"], ["Augst.ai", "augst.svg"], ["Zuke", "zuke.svg"], ["FlexTenure Solutions"], ["Credang AI"]],
    [["Pickmyad", "pickmyadd.svg"], ["Bversity School of Bioscience", "bversity.svg"], ["Chennai Jobs Today", "chennai-jobs-today.svg"], ["icrewsystems", "icrewsystems.svg"], ["NUKE", "nuke.svg"], ["say about us", "say-about-us.svg"], ["Social Sculpt", "social-sculpt.svg"], ["Ant Pool", "ant-pool.svg"], ["Head", "head.svg"], ["ApplogiQ"], ["Link2Build Technologies"], ["Cube AI Solutions"]]
  ];
  $$("[data-hire]").forEach(function (row) {
    var list = HIRE[+row.getAttribute("data-hire")] || [];
    var set = '<div class="hire-set">' + list.map(function (c) {
      return '<span class="hire-tile" title="' + c[0] + '">' + (c[1] ? '<img src="' + HB + c[1] + '" alt="' + c[0] + '" loading="lazy" data-n="' + c[0] + '">' : "<b>" + c[0] + "</b>") + "</span>";
    }).join("") + "</div>";
    row.innerHTML = set + set.replace('class="hire-set"', 'class="hire-set" aria-hidden="true"');
  });
  document.addEventListener("error", function (e) {
    var img = e.target;
    if (img && img.tagName === "IMG" && img.dataset && img.dataset.n) { var b = document.createElement("b"); b.textContent = img.dataset.n; img.replaceWith(b); }
  }, true);

  /* ---------- 12. student reviews carousel ---------- */
  var RB = "https://dev.errormakesclever.com/aifullstack-bootcamp/images/students/testimonials/";
  var REVIEWS = [
    ["Muhammad Firas", "firas", "A place where you want to develop your skills in a easier way and become better day by day. There teaching is the simplest way of explaining things how they really work. Thank you for giving this opportunity and I was able see my full potential and implement in development so that I have been awarded as outstanding student. Thank you for everything ❤️"],
    ["Harisurya", "harisurya", "I completed my MERN Stack course at Error Makes Clever Academy, and it was an excellent experience! The course was well-structured, with hands-on projects that made learning easy and practical. Even though I am currently working as an SDET (Software Development Engineer in Test), the knowledge I gained from this MERN Stack training was incredibly helpful during my interview. It strengthened my understanding of JavaScript, backend development, and automation, making me a more well-rounded tech professional. I highly recommend Error Makes Clever Academy to anyone looking to enhance their skills and boost their career in tech!"],
    ["Ashley Jenifer J", "ashley", "EMC was a turning point for me. I started with no prior coding knowledge, but through their MERN stack developer course, I learned the full stack development. The mentors were incredibly supportive, always ready to help resolve any queries, even with limited time. I was able to complete over five projects on my own, and this experience has been invaluable in my career transition to the software industry."],
    ["Hariharan R", "hariharan", "🌟 Exciting Milestone Unlocked! 🎊\nI am incredibly grateful for the journey so far and happy to share that I have successfully completed my course and secured a placement! 🎯\nA huge thanks to John Bro for his invaluable teaching and guidance throughout the course. 🙌\nSpecial thanks to my mentors Akshy Bro & Abdul Bro for their continuous support and motivation! 💡\nAnd last but not least, my heartfelt gratitude to Shaghana Mam & Meena Mam for their amazing placement support, helping me take this next big step in my career. 🎉\nExcited for what’s ahead! 🚀 Looking forward to growing, learning, and making an impact."],
    ["Arthi", "arthi", "Best Place to Learn Full Stack Development!\nI had no prior experience in coding as I came from a non-IT background (B.A. English Literature). But EMC made my learning journey smooth and effective.\nJohn Sir’s teaching was clear and easy to understand, and the recorded videos helped me revise concepts whenever needed. Mentor Arjun Sir and Co-Mentor Priya guided me throughout the process.\nWeekly tasks given by EMC helped me apply what I learned, and uploading them on LinkedIn gave me great visibility. The weekend live sessions were excellent for clearing doubts.\nThanks to EMC, I became a Full Stack Developer in just 5 months! I even received an interview call through LinkedIn because of the projects I uploaded.\nIf you’re from a non-IT background but want to build a tech career, EMC is the best place to start!\nA big thanks to John Sir, Arjun Sir, and Priya for their amazing support!"],
    ["Varshan", "varshan", "ErrorMakesClever Academy greatly enhanced my understanding of MERN Stack Development!\nCourse Content & Structure: The course covers Tailwind CSS, JavaScript, React.js, Redux, Node.js, Express.js, Firebase, and MongoDB in a well-structured manner, making it easy to grasp even for beginners.\nTeaching & Guidance: The instructors, Agnel John and Akshy Ganesh, have a clear and engaging teaching style, making complex concepts easy to understand. They emphasize practical learning, and their hands-on approach and mentorship create a supportive and fulfilling learning experience.\nProjects & Assignments: One of the best parts of the course is the project-based learning approach. From small tasks to a full-fledged MERN stack application (eCom Application), the projects helped me gain hands-on practical knowledge.\nSupport & Community: The academy provides excellent support and doubt-clearing sessions. The community is active, and the instructors are always available to help, making it a great environment for learners."],
    ["Nikitha", "nikitha", "I didn’t know what software development really meant. I had no idea where to start or how things worked. I didn’t even know how to write a single line of code.\nBut everything changed when I joined ERROR MAKES CLEVER (EMC).\nThrough their detailed learning sessions, continuous support, and inspiring meetings, I started understanding the foundation of software development. I learned how websites are built, how they function, and how every small detail plays a big role.\nWith the guidance of John Bro, who made complex topics so easy to understand, and Akshy Bro & Abdul Bro, who constantly motivated and guided me through every step, I now find myself working on a real-time UK project! It feels amazing to be part of an intensive, real-world opportunity, and I truly believe this happened because of EMC.\nThanks to EMC, I stepped into a whole new world of learning and growth."],
    ["Bharanikumar", "bharanikumar", "Practical and Effective MERN Training\nI have successfully completed the MERN Stack course at Error Makes Clever Academy (Batch No: FSWD 20B), and the journey was truly rewarding. The trainers broke down each concept step by step, from fundamentals to advanced topics, and backed it up with real-time examples that made learning easier.\nI'd like to express my gratitude to Mr. Agnel John, CEO of Error Makes Clever, for building such a learning platform, and to my mentor Ms. Gowri, whose guidance and support throughout the training helped me gain confidence. The hands-on projects were especially valuable in strengthening my practical knowledge.\nBefore enrolling, I was working in the technical support team at my office. After completing this course, my developer team recognized my skills and offered me an opportunity to join them. This career transition wouldn't have been possible without the academy's structured training."],
    ["Karunya Ganesan", "karunya", "I am a BCA graduate. Despite completing a 3-year degree, I lacked practical skills until I joined EMC Academy's 3-month MERN Full Stack Web Development Course. The clear lessons, live mentor-led sessions, and hands-on weekly projects transformed my learning experience.\nThe mentors provided exceptional support throughout the journey, making complex topics easy to understand. This course equipped me with real-time project-building skills and boosted my confidence.\nSeeing people use the projects I created has been incredibly rewarding. Thanks to EMC Academy, I discovered my potential and secured an internship. This program has truly been life-changing, providing me with valuable skills and belief in myself."],
    ["M.Prem kumar", "premkumar", "I recently completed my MERN Stack course at Error Makes Clever Academy, and it was an absolutely fantastic experience! The course was well-structured, blending theory with hands-on projects, making learning both engaging and practical.\nAs a Software Development Engineer (SDE), this training was incredibly valuable, especially during my interviews. It strengthened my JavaScript, backend development, and automation skills, helping me grow into a well-rounded tech professional.\nIf you're looking to enhance your skills and advance your tech career, I highly recommend Error Makes Clever Academy. Would definitely recommend to aspiring developers! 🚀💯"]
  ];
  var rv = $("#rv");
  if (rv) {
    var rvI = 0, rvTimer = null, rvText = $("#rvText"), rvMore = $("#rvMore"), rvImg = $("#rvImg"), rvDots = $("#rvDots");
    $("#rvT").textContent = pad(REVIEWS.length);
    rvDots.innerHTML = REVIEWS.map(function (r, i) { return '<button type="button" aria-label="Review ' + (i + 1) + ", " + r[0] + '"></button>'; }).join("");
    REVIEWS.forEach(function (r) { var im = new Image(); im.src = RB + r[1] + ".webp"; });
    function esc(t) { return t.replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }
    function showReview(i) {
      rvI = (i + REVIEWS.length) % REVIEWS.length;
      var r = REVIEWS[rvI];
      rv.classList.remove("swap"); void rv.offsetWidth; rv.classList.add("swap");
      rv.classList.remove("open"); rvMore.textContent = "Read more";
      rvText.innerHTML = r[2].split("\n").map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
      $("#rvN").textContent = pad(rvI + 1);
      $("#rvName").textContent = r[0]; $("#rvRole").textContent = "Developer";
      rvImg.src = RB + r[1] + ".webp"; rvImg.alt = r[0];
      $$("button", rvDots).forEach(function (d, k) { d.classList.toggle("on", k === rvI); d.setAttribute("aria-current", k === rvI ? "true" : "false"); });
      requestAnimationFrame(function () { rvMore.hidden = rvText.scrollHeight <= rvText.clientHeight + 4; });
    }
    function autoplay() { clearInterval(rvTimer); if (!reduce) rvTimer = setInterval(function () { if (!rv.classList.contains("open")) showReview(rvI + 1); }, 8000); }
    $("#rvPrev").addEventListener("click", function () { showReview(rvI - 1); autoplay(); });
    $("#rvNext").addEventListener("click", function () { showReview(rvI + 1); autoplay(); });
    rvDots.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { showReview($$("button", rvDots).indexOf(b)); autoplay(); } });
    rvMore.addEventListener("click", function () { var o = rv.classList.toggle("open"); rvMore.textContent = o ? "Show less" : "Read more"; });
    rv.addEventListener("mouseenter", function () { clearInterval(rvTimer); });
    rv.addEventListener("mouseleave", autoplay);
    showReview(0); autoplay();
  }

  /* FAQ: only one open at a time */
  var dets = $$(".faqs details");
  dets.forEach(function (d) { d.addEventListener("toggle", function () { if (d.open) dets.forEach(function (o) { if (o !== d) o.open = false; }); }); });
})();
