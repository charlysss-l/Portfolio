// =========================
// HELPERS
// =========================

const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const $  = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const L = [
    ["top", "Home"],
    ["about", "About"],
    ["experience", "Experience"],
    ["education", "Education"],
    ["skills", "Skills"],
    ["projects", "Projects"],
    ["contact", "Contact"]
];


// =========================
// MARQUEE + FOOTER YEAR
// =========================

const marqueeText = "<span>Frontend • Backend • API Integration • Databases • Automated Testing •</span>";

$("#mq").innerHTML = Array(2)
    .fill(Array(6).fill(marqueeText).join(""))
    .join("");

$("#yr").textContent = new Date().getFullYear();


// =========================
// MOBILE MENU
// =========================

const bg   = $("#bg");
const menu = $("#menu");

const toggleMenu = open => {
    menu.classList.toggle("o", open);
    bg.setAttribute("aria-expanded", open);
};

bg.onclick = () => toggleMenu(!menu.classList.contains("o"));

menu.onclick = e => {
    if (e.target.closest("a")) toggleMenu(false);
};

addEventListener("keydown", e => {
    if (e.key === "Escape") toggleMenu(false);
});


// =========================
// SKILLS
// format: "Name|icon file name in images/|fallback letters"
// leave the icon empty to show the letters instead
// =========================

const S = [
    ["Frontend", "t w", [
        "HTML|html|H5",
        "CSS|css|C3",
        "JavaScript|javascript|JS",
        "TypeScript|typescript|TS",
        "React|react|Re",
        "Tailwind CSS|tailwind|Tw",
        "SCSS|scss|Sc",
        "Bootstrap||Bs",
        "EJS||Ej"
    ]],
    ["Backend", "d w", [
        "Ruby on Rails|ruby|Rb",
        "Node.js|nodejs|No",
        "Express.js|expressjs|Ex",
        "PHP|php|Php",
        "REST APIs||API"
    ]],
    ["Database & Testing", "", [
        "PostgreSQL|postgresql|Pg",
        "MongoDB|mongodb|Mg",
        "MySQL|mysql|My",
        "RSpec|rspec|Rs",
        "Vitest|vitest|Vt"
    ]],
    ["Dev Tools", "", [
        "Git|git|Git",
        "GitHub|github|Gh",
        "Postman|postman|Pm",
        "GitHub Actions||CI",
        "Docker||Dk",
        "DBeaver||Db"
    ]],
    ["Design", "w", [
        "Figma|figma|Fg",
        "Photoshop|photoshop|Ps",
        "Illustrator|illustrator|Ai",
        "Canva|canva|Cv"
    ]],
    ["Platforms & Learning", "p w", [
        "WordPress|wordpress|Wp",
        "AWS (learning)||AWS"
    ]]
];

const tile = x => {
    const [name, icon, letters] = x.split("|");

    const inner = icon
        ? `<img src="images/${icon}.png" alt="" onerror="this.replaceWith(document.createTextNode('${letters}'))">`
        : letters;

    return `
        <div class="tile" data-r="pop">
            <div class="t ${icon ? "im" : ""}">${inner}</div>
            ${name}
        </div>`;
};

$("#bento").innerHTML = S.map(g => `
    <div class="bc ${g[1]}">
        <span class="k" style="${/^(d|p)/.test(g[1]) ? "color:inherit" : ""}">${g[0]}</span>
        <div class="tl">${g[2].map(tile).join("")}</div>
    </div>`).join("");


// =========================
// PROJECTS (data comes from projects.js)
// =========================

const GROUPS = [
    ["fullstack", "Full-Stack"],
    ["frontend", "Frontend"],
    ["wordpress", "WordPress"]
];
const LBL = Object.fromEntries(GROUPS);

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

let cur   = Object.keys(projects)[0];
let idx   = 0;
let openG = projects[cur].category;


// ----- sidebar -----

function list() {
    $("#plist").innerHTML = GROUPS.map(([g, name]) => {

        const keys = Object.keys(projects).filter(k => projects[k].category === g);
        const isOpen = openG === g;

        return `
            <div>
                <button class="gh" data-g="${g}" aria-expanded="${isOpen}">
                    <span class="s">${name}</span>
                    <span class="k">${keys.length} ${isOpen ? "−" : "+"}</span>
                </button>

                <div class="gl ${isOpen ? "o" : ""}">
                    <div>
                        ${keys.map(k => `
                            <button class="pi ${k === cur ? "on" : ""}" data-p="${k}">
                                <span>${esc(projects[k].title)}</span>
                                <small>${projects[k].images.length}</small>
                            </button>`).join("")}
                    </div>
                </div>
            </div>`;
    }).join("");
}


// ----- project details -----

function detail() {
    const p = projects[cur];
    const n = p.images;
    idx = 0;

    $("#pd").innerHTML = `
        <div class="top">

            <div>
                <div class="k">${LBL[p.category]} · ${esc(p.type)} · ${p.year}</div>
                <h3 class="s">${esc(p.title)}</h3>
                <p>${esc(p.desc)}</p>
                <div class="chips">
                    ${p.tools.split(",").map(t => `<span>${esc(t.trim())}</span>`).join("")}
                </div>
            </div>

            <div class="lk">
                ${p.website ? `<a class="btn b" target="_blank" rel="noopener noreferrer" href="${p.website}">Live site ↗</a>` : ""}
                ${p.github ? `<a class="btn" target="_blank" rel="noopener noreferrer" href="${p.github}">GitHub ↗</a>` : ""}
                ${p.website || p.github ? "" : "<span style='color:var(--mut);font-size:13px'>No links yet</span>"}
            </div>

        </div>

        <div class="vw">
            <button class="shot main" id="mn" aria-label="Enlarge screenshot">
                <img id="mi" alt="">
            </button>

            ${n.length > 1 ? `
                <button class="nb v" data-a="-1" aria-label="Previous screenshot">‹</button>
                <button class="nb n" data-a="1" aria-label="Next screenshot" style="background:var(--pk);color:#111">›</button>` : ""}

            <span class="ct" id="ct"></span>
        </div>

        ${n.length > 1 ? `
            <div class="ths">
                ${n.map((src, i) => `
                    <button class="shot th" data-i="${i}" aria-label="Screenshot ${i + 1}">
                        <img src="${src}" alt="" loading="lazy">
                    </button>`).join("")}
            </div>` : ""}
    `;

    show(0, true);
}


// ----- show one screenshot -----

function show(i, first) {
    const p = projects[cur];
    const n = p.images;

    idx = (i + n.length) % n.length;

    const mi = $("#mi");
    mi.src = n[idx];
    mi.alt = p.title + " screenshot " + (idx + 1);

    $("#ct").textContent = (idx + 1) + " / " + n.length;

    $$(".th").forEach((t, j) => t.classList.toggle("on", j === idx));

    const thumb = $$(".th")[idx];

    if (thumb && !first) {
        thumb.scrollIntoView({
            inline: "center",
            block: "nearest",
            behavior: RM ? "auto" : "smooth"
        });
    }

    if (!first && !RM) {
        $("#mn").animate(
            [
                { opacity: .2, transform: "scale(1.02)" },
                { opacity: 1, transform: "none" }
            ],
            { duration: 380, easing: "ease-out" }
        );
    }
}


// ----- switch project -----

function pick(k) {
    if (k === cur && $("#pd").innerHTML) return;

    cur = k;
    openG = projects[k].category;
    list();

    const d = $("#pd");

    if (RM) {
        detail();
        return;
    }

    d.classList.add("sw");

    setTimeout(() => {
        detail();
        d.classList.remove("sw");
    }, 220);
}


// ----- clicks -----

$("#plist").onclick = e => {
    const g = e.target.closest("[data-g]");
    const p = e.target.closest("[data-p]");

    if (p) {
        pick(p.dataset.p);
    } else if (g) {
        openG = openG === g.dataset.g ? "" : g.dataset.g;
        list();
    }
};

$("#pd").onclick = e => {
    const a = e.target.closest("[data-a]");
    const t = e.target.closest("[data-i]");

    if (a) show(idx + +a.dataset.a);
    else if (t) show(+t.dataset.i);
    else if (e.target.closest("#mn")) lbOpen();
};

list();
detail();


// =========================
// LIGHTBOX
// =========================

const lb = $("#lb");
let last;

function lbShow() {
    const p = projects[cur];
    const n = p.images;

    $("#lt").textContent = p.title;
    $("#lc").textContent = String(idx + 1).padStart(2, "0") + " / " + String(n.length).padStart(2, "0");
    $("#li").src = n[idx];
    $("#li").alt = p.title + " screenshot " + (idx + 1);

    $("#lp").hidden = $("#ln").hidden = n.length < 2;
}

function lbOpen() {
    last = document.activeElement;
    lbShow();
    lb.classList.add("o");
    $("#lx").focus();
}

function lbClose() {
    lb.classList.remove("o");
    last && last.focus();
}

$("#lx").onclick = lbClose;

lb.onclick = e => {
    if (e.target === lb || e.target.classList.contains("stage")) lbClose();
};

$("#lp").onclick = () => { show(idx - 1, true); lbShow(); };
$("#ln").onclick = () => { show(idx + 1, true); lbShow(); };

addEventListener("keydown", e => {
    if (!lb.classList.contains("o")) return;

    if (e.key === "Escape")     lbClose();
    if (e.key === "ArrowLeft")  { show(idx - 1, true); lbShow(); }
    if (e.key === "ArrowRight") { show(idx + 1, true); lbShow(); }
});


// =========================
// REVEAL ON SCROLL (staggered)
// =========================

const siblings = new Map();

$$("[data-r]").forEach(el => {
    const count = siblings.get(el.parentNode) || 0;
    el.style.setProperty("--i", Math.min(count, 10));
    siblings.set(el.parentNode, count + 1);
});

const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (!e.isIntersecting) return;

        const el = e.target;
        el.classList.add("in");
        io.unobserve(el);

        setTimeout(() => el.style.setProperty("--i", 0), 1800);
    });
}, { threshold: .15, rootMargin: "0px 0px -6% 0px" });

$$("[data-r]").forEach(el => io.observe(el));


// =========================
// NAV INDICATOR + SCROLL PROGRESS
// =========================

const links = $$("#nav a");
const ind   = $(".ind");
let curA;

function mv(a) {
    curA = a;
    ind.style.left  = a.offsetLeft + "px";
    ind.style.width = a.offsetWidth + "px";
}

const so = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (!e.isIntersecting) return;

        const a = links.find(l => l.getAttribute("href") === "#" + e.target.id);
        a && mv(a);
    });
}, { rootMargin: "-45% 0px -50% 0px" });

L.forEach(l => {
    const s = document.getElementById(l[0]);
    s && so.observe(s);
});

addEventListener("load",   () => mv(links[0]));
addEventListener("resize", () => mv(curA || links[0]));

const pg = $(".pg");

addEventListener("scroll", () => {
    pg.style.setProperty("--p", scrollY / (document.documentElement.scrollHeight - innerHeight));
}, { passive: true });

$("#top-btn").onclick = () => scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" });


// =========================
// CURSOR FOLLOWER
// =========================

const cf = $(".cf");

if (!RM && matchMedia("(pointer:fine)").matches) {

    addEventListener("pointermove", e => {
        cf.style.opacity = 1;
        cf.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
    });

    document.addEventListener("pointerover", e => {
        cf.classList.toggle("big", !!e.target.closest("a,button"));
    });
}
