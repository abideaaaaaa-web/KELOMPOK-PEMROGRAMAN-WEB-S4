const puzzleSlots = [
  {
    id: "sumatra",
    label: "Sumatra",
    hint: "Bagian Barat Indonesia",
    viewBox: "0 0 200 180",
    path: "M45,35 L55,25 L75,20 L95,35 L120,60 L160,110 L155,130 L130,140 L100,125 L70,110 L50,90 L40,70 L35,50 Z",
    target: { left: 20, top: 50, width: 180 },
  },
  {
    id: "jawa",
    label: "Jawa",
    hint: "Pulau Padat Penduduk",
    viewBox: "0 0 200 80",
    path: "M20,40 L60,35 L100,35 L150,45 L180,55 L175,65 L140,70 L90,70 L40,65 L20,55 Z",
    target: { left: 130, top: 165, width: 190 },
  },
  {
    id: "kalimantan",
    label: "Kalimantan",
    hint: "Pulau Terbesar Kedua",
    viewBox: "0 0 200 180",
    path: "M50,40 L90,20 L130,25 L160,50 L165,90 L140,130 L100,140 L60,130 L40,100 L35,70 Z",
    target: { left: 165, top: 40, width: 175 },
  },
  {
    id: "sulawesi",
    label: "Sulawesi",
    hint: "Bentuk Huruf K",
    viewBox: "0 0 150 180",
    path: "M40,30 L70,25 L85,45 L75,70 L110,80 L140,65 L150,85 L120,110 L95,115 L110,150 L85,165 L70,135 L55,100 L35,90 L20,65 Z",
    target: { left: 320, top: 65, width: 140 },
  },
  {
    id: "bali-nusra",
    label: "Bali & Nusa Tenggara",
    hint: "Gugusan Kepulauan",
    viewBox: "0 0 250 100",
    path: "M10,50 L35,45 L55,55 L80,50 L105,60 L135,55 L165,65 L200,60 L235,65 L240,80 L200,85 L150,80 L100,75 L50,75 L15,70 Z",
    target: { left: 320, top: 175, width: 220 },
  },
  {
    id: "malpap",
    label: "Maluku & Papua",
    hint: "Timur Indonesia",
    viewBox: "0 0 300 200",
    path: "M20,100 L45,85 L65,95 L85,80 L100,95 L90,120 L65,125 L45,115 Z M140,70 L190,45 L240,50 L280,80 L285,130 L250,165 L200,175 L160,150 L135,110 Z",
    target: { left: 450, top: 45, width: 250 },
  },
];

let slotLayer,
  piecesContainer,
  statusEl,
  resetBtn,
  provinceSection,
  lockedMessage,
  provinceList,
  provinceDetail;
let completedSlots = 0;

function createRegionSvg({
  id,
  viewBox,
  path,
  fillClass,
  strokeClass = "stroke-cyan-400/60",
}) {
  const pathId = id ? `path-${id}` : "";
  return `<svg viewBox="${viewBox}" class="h-full w-full pointer-events-none" aria-hidden="true">
      <path id="${pathId}" d="${path}" class="${fillClass} ${strokeClass} transition-all duration-500" stroke-width="2" vector-effect="non-scaling-stroke" />
    </svg>`;
}

function createPuzzleBoard() {
  slotLayer.innerHTML = "";
  puzzleSlots.forEach((slot) => {
    const zone = document.createElement("div");
    zone.dataset.accept = slot.id;
    zone.className = "absolute transition-all duration-300";
    zone.style.left = `${slot.target.left}px`;
    zone.style.top = `${slot.target.top}px`;
    zone.style.width = `${slot.target.width}px`;
    zone.style.height = `${Math.round(slot.target.width * 0.6)}px`;
    zone.innerHTML = `<div class="relative h-full w-full opacity-30">${createRegionSvg({ ...slot, id: null, fillClass: "fill-slate-800" })}</div>`;

    zone.addEventListener("dragover", (e) => e.preventDefault());
    zone.addEventListener("drop", (e) => {
      e.preventDefault();
      const pieceId = e.dataTransfer.getData("text/plain");
      const pieceEl = document.getElementById(pieceId);
      if (pieceEl && pieceEl.dataset.region === zone.dataset.accept) {
        zone.innerHTML = `<div class="h-full w-full drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]">${createRegionSvg({ ...slot, id: slot.id, fillClass: "fill-emerald-500", strokeClass: "stroke-emerald-200" })}</div>`;
        pieceEl.style.visibility = "hidden";
        completedSlots++;
        statusEl.textContent = `Progres: ${completedSlots}/${puzzleSlots.length}`;
        if (completedSlots === puzzleSlots.length) unlockProvinceInfo();
      }
    });
    slotLayer.appendChild(zone);
  });
}

function createPieces() {
  piecesContainer.innerHTML = "";
  [...puzzleSlots]
    .sort(() => Math.random() - 0.5)
    .forEach((slot) => {
      const piece = document.createElement("div");
      piece.id = `piece-${slot.id}`;
      piece.dataset.region = slot.id;
      piece.draggable = true;
      piece.className =
        "cursor-grab active:cursor-grabbing p-2 bg-slate-800/50 rounded-lg hover:bg-slate-700/50 transition";
      piece.innerHTML = `<div class="h-12 w-20 mx-auto">${createRegionSvg({ ...slot, id: null, fillClass: "fill-cyan-400" })}</div><p class="text-[10px] mt-1 text-center font-medium">${slot.label}</p>`;
      piece.addEventListener("dragstart", (e) =>
        e.dataTransfer.setData("text/plain", piece.id),
      );
      piecesContainer.appendChild(piece);
    });
}

function unlockProvinceInfo() {
  statusEl.textContent = "Peta Lengkap! Silakan pelajari provinsi di bawah.";
  provinceSection.classList.remove("hidden");
  lockedMessage.classList.add("hidden");
  renderProvinceList();
}

function renderProvinceList() {
  provinceList.innerHTML = "";
  // Mengambil data dari data.js (provincesData)
  provincesData
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach((province) => {
      const li = document.createElement("li");
      li.innerHTML = `<button class="w-full text-left px-3 py-2 rounded bg-slate-800 hover:bg-cyan-600 transition text-sm">${province.name}</button>`;
      li.onclick = () => showProvinceDetail(province);
      provinceList.appendChild(li);
    });
}

function showProvinceDetail(province) {
  puzzleSlots.forEach((s) => {
    const p = document.getElementById(`path-${s.id}`);
    if (p) p.classList.remove("island-highlight");
  });

  const islandMap = {
    Sumatra: "sumatra",
    Jawa: "jawa",
    Kalimantan: "kalimantan",
    Sulawesi: "sulawesi",
    "Bali & Nusa Tenggara": "bali-nusra",
    "Maluku & Papua": "malpap",
  };
  const targetPath = document.getElementById(
    `path-${islandMap[province.island]}`,
  );
  if (targetPath) targetPath.classList.add("island-highlight");

  provinceDetail.innerHTML = `
    <h3 class="text-xl font-bold text-cyan-400">${province.name}</h3>
    <div class="grid grid-cols-2 gap-2 mt-2 text-sm">
      <p><span class="text-slate-400">Ibu Kota:</span> ${province.capital}</p>
      <p><span class="text-slate-400">Pulau:</span> ${province.island}</p>
    </div>
    <p class="mt-4 p-3 bg-slate-900 rounded border border-slate-700 text-sm italic">"${province.fact}"</p>
  `;
}

function resetGame() {
  completedSlots = 0;
  statusEl.textContent = "Tarik kepingan pulau ke posisinya!";
  provinceSection.classList.add("hidden");
  lockedMessage.classList.remove("hidden");
  createPuzzleBoard();
  createPieces();
}

document.addEventListener("DOMContentLoaded", () => {
  slotLayer = document.getElementById("slot-layer");
  piecesContainer = document.getElementById("pieces");
  statusEl = document.getElementById("status");
  resetBtn = document.getElementById("reset-btn");
  provinceSection = document.getElementById("province-section");
  lockedMessage = document.getElementById("locked-message");
  provinceList = document.getElementById("province-list");
  provinceDetail = document.getElementById("province-detail");
  resetBtn.onclick = resetGame;
  resetGame();
});
