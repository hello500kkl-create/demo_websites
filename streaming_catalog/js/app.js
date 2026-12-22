
const root = document.getElementById("app");

const styles = `
*{box-sizing:border-box}
body{margin:0;background:#080914;color:#fff;font-family:Arial,sans-serif}
button{cursor:pointer;border:0}
.app{min-height:100vh;background:radial-gradient(ellipse at 80% 0%,#25205b 0%,#080914 48%);padding-bottom:50px}
.nav{height:75px;padding:0 6%;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #ffffff15}
.logo{font-size:25px;font-weight:900;letter-spacing:-1px}
.logo span{color:#a78bfa}
.navtag{font-size:12px;color:#c4b5fd;border:1px solid #7656ca;padding:9px 14px;border-radius:20px}
.hero{padding:65px 6% 45px}
.eyebrow{color:#a78bfa;font-size:12px;letter-spacing:3px;font-weight:bold}
.hero h1{font-size:clamp(38px,7vw,65px);max-width:650px;line-height:1.05;margin:18px 0}
.hero h1 span{background:linear-gradient(90deg,#a78bfa,#60a5fa);background-clip:text;color:transparent}
.hero p{color:#aaaac2;max-width:480px;line-height:1.7}
.search{margin-top:25px;width:min(420px,100%);padding:14px 18px;border-radius:12px;border:1px solid #ffffff25;background:#ffffff0b;color:white;outline:none}
.section{padding:15px 6% 35px}
.section h2{font-size:21px;margin-bottom:20px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:20px}
.card{background:#151526;border:1px solid #ffffff12;border-radius:15px;overflow:hidden;transition:.2s}
.card:hover{transform:translateY(-5px);border-color:#8b5cf6}
.cover{width:100%;height:240px;object-fit:cover;background:linear-gradient(135deg,#28204e,#10182f)}
.info{padding:14px}
.info h3{font-size:15px;line-height:1.4;min-height:40px;margin:0 0 8px}
.meta{font-size:12px;color:#9999b5;margin-bottom:14px}
.actions{display:flex;gap:7px;flex-wrap:wrap}
.btn{padding:9px 12px;border-radius:8px;font-size:12px;font-weight:bold}
.primary{background:linear-gradient(90deg,#7c3aed,#4f46e5);color:white}
.secondary{background:#292943;color:#ddd}
.empty{color:#aaa;padding:20px 0}
.footer{text-align:center;color:#77778f;font-size:12px;padding:30px}
.overlay{position:fixed;inset:0;background:#000e;z-index:10;display:flex;align-items:center;justify-content:center;padding:20px}
.player{width:min(850px,100%);background:#151526;border:1px solid #ffffff25;border-radius:16px;padding:15px}
.player video{width:100%;max-height:65vh;background:black}
.close{float:right;background:#292943;color:white;padding:9px 14px;border-radius:8px;margin-bottom:12px}
@media(max-width:500px){.hero{padding-top:45px}.cover{height:210px}.nav{padding:0 5%}}
`;

const style = document.createElement("style");
style.textContent = styles;
document.head.appendChild(style);

let items = [];

function getLumen() {
  return window.lumen || null;
}

async function resolveMedia(value) {
  const lumen = getLumen();

  if (lumen && typeof lumen.resolveUrl === "function") {
    try {
      return await lumen.resolveUrl(value);
    } catch (e) {}
  }

  if (value.startsWith("http")) return value;

  if (value.startsWith("lumen://ipfs/")) {
    const cid = value.replace("lumen://ipfs/", "");
    return "https://ipfs.io/ipfs/" + cid;
  }

  return value;
}

function render() {
  root.innerHTML = `
    <div class="app">
      <nav class="nav">
        <div class="logo">LUMEN<span>STREAM</span></div>
        <div class="navtag">POWERED BY LUMEN</div>
      </nav>

      <header class="hero">
        <div class="eyebrow">THE DECENTRALIZED ENTERTAINMENT NETWORK</div>
        <h1>Watch beyond <span>limits.</span></h1>
        <p>Discover and stream open content through decentralized technology. Your content, your network, your freedom.</p>
        <input class="search" id="search" placeholder="Search movies and videos..." />
      </header>

      <section class="section">
        <h2>Explore the collection ✦</h2>
        <div class="grid" id="catalog">
          <div class="empty">Loading your collection...</div>
        </div>
      </section>

      <footer class="footer">
        Built for the Lumen Network · Decentralized content for everyone
      </footer>
    </div>
  `;

  document.getElementById("search").addEventListener("input", e => {
    showItems(e.target.value);
  });

  showItems();
}

async function showItems(search = "") {
  const container = document.getElementById("catalog");
  if (!container) return;

  const filtered = items.filter(item =>
    item.title.toLowerCase().includes(search.toLowerCase())
  );

  if (!filtered.length) {
    container.innerHTML = '<div class="empty">No videos found.</div>';
    return;
  }

  container.innerHTML = filtered.map((item, index) => `
    <article class="card">
      <img class="cover" id="cover-${index}" alt="${escapeHTML(item.title)}" />
      <div class="info">
        <h3>${escapeHTML(item.title)}</h3>
        <div class="meta">${item.year || "Open content"} · ${escapeHTML(item.category || "Collection")}</div>
        <div class="actions">
          <button class="btn primary" data-play="${index}">▶ Watch</button>
          <button class="btn secondary" data-save="${index}">Save</button>
          <button class="btn secondary" data-tip="${index}">Tip 1 LMN</button>
        </div>
      </div>
    </article>
  `).join("");

  for (let i = 0; i < filtered.length; i++) {
    try {
      const url = await resolveMedia(filtered[i].cover);
      const img = document.getElementById("cover-" + i);
      if (img) img.src = url;
    } catch (e) {}
  }

  container.querySelectorAll("[data-play]").forEach(button => {
    button.onclick = () => playVideo(filtered[button.dataset.play]);
  });

  container.querySelectorAll("[data-save]").forEach(button => {
    button.onclick = () => saveVideo(filtered[button.dataset.save]);
  });

  container.querySelectorAll("[data-tip]").forEach(button => {
    button.onclick = () => tipAuthor(filtered[button.dataset.tip]);
  });
}

function escapeHTML(text) {
  return String(text).replace(/[&<>"']/g, char => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
  })[char]);
}

async function playVideo(item) {
  const url = await resolveMedia(item.cid);

  const overlay = document.createElement("div");
  overlay.className = "overlay";
  overlay.innerHTML = `
    <div class="player">
      <button class="close">Close ✕</button>
      <h3>${escapeHTML(item.title)}</h3>
      <video controls autoplay playsinline src="${escapeHTML(url)}"></video>
      <p class="meta">Streaming decentralized content through Lumen</p>
    </div>
  `;

  overlay.querySelector(".close").onclick = () => overlay.remove();
  overlay.onclick = e => {
    if (e.target === overlay) overlay.remove();
  };

  document.body.appendChild(overlay);
}

async function saveVideo(item) {
  const lumen = getLumen();

  if (!lumen) {
    alert("Please open LumenStream inside Lumen Browser to use this feature.");
    return;
  }

  try {
    if (typeof lumen.save === "function") {
      await lumen.save({
        cidOrUrl: item.cid,
        name: item.title
      });
    } else if (typeof lumen.pin === "function") {
      await lumen.pin({
        cidOrUrl: item.cid,
        name: item.title
      });
    } else {
      alert("Save feature is not available in this Lumen Browser version.");
      return;
    }

    alert("Save request sent!");
  } catch (error) {
    alert("Could not save this content: " + error.message);
  }
}

async function tipAuthor(item) {
  const lumen = getLumen();

  if (!lumen || typeof lumen.sendToken !== "function") {
    alert("Open LumenStream in Lumen Browser to send an LMN tip.");
    return;
  }

  if (!item.author) {
    alert("No creator wallet is available for this video.");
    return;
  }

  if (!confirm("Send 1 LMN to this creator?")) return;

  try {
    await lumen.sendToken({
      to: item.author,
      memo: "Tip from LumenStream",
      amountLmn: 1
    });
    alert("Tip request sent!");
  } catch (error) {
    alert("Tip failed: " + error.message);
  }
}

async function loadCatalog() {
  try {
    const response = await fetch("./Catalog.json");
    if (!response.ok) throw new Error("Catalog.json could not be loaded");

    const data = await response.json();
    items = (data.items || []).filter(item => item.title && item.cid && item.cover);

    render();
  } catch (error) {
    render();
    document.getElementById("catalog").innerHTML =
      '<div class="empty">Could not load Catalog.json. Please check the file name and location.</div>';
    console.error(error);
  }
}

loadCatalog();
