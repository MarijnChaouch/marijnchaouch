// Alle ringen. Namen komen uit Ravi's Instagram-posts. Steen en teksten zijn nog tijdelijk (nakijken met Ravi).
// cut     = de ring in de vaste pose (AI-beeld op basis van Ravi's foto's, media/ai/<slug>.png). Alleen ringen met een cut staan op het canvas en in het raster.
// photos  = aantal foto's in media/ig/<slug>-1.jpg ... (alle poses, te zien op de ringpagina)
// tint    = achtergrondkleur van de ringpagina
// ig      = de Instagram-post
window.RINGS = [
  { slug: "thorben", cut: "media/ai/thorben.png", name: "Thorben", metal: "Silver", stone: "Sapphire", photos: 6, tint: "#2E3A4C", ig: "DC1BplwNkRV",
    text: "A heavy signet in sterling silver, its face broken open by molten texture around a deep sapphire." },
  { slug: "ovaa", cut: "media/ai/ovaa.png", name: "Ovaa", metal: "Gold", stone: "Ruby", photos: 10, tint: "#5E1A24", ig: "DL1r85XtWLr",
    text: "Square cut rubies set into a rough cast of yellow gold, like coals still glowing in the fire." },
  { slug: "jan-haye", cut: "media/ai/jan-haye-v2.png", name: "Jan Haye", metal: "Gold", stone: "Ruby", photos: 5, tint: "#7A5A22", ig: "Dcu_9NlDd_o",
    text: "A polished gold signet with a hidden ruby on the shoulder, only visible when the hand turns." },
  { slug: "aloe", cut: "media/ai/aloe.png", name: "Aloe", metal: "Silver", stone: "Peridot", photos: 4, tint: "#5B6530", ig: "DdY7-5giGJE",
    text: "Clean silver planes meet a torn, organic edge that holds a single green peridot." },
  { slug: "hannah-james-1", cut: "media/ai/hannah-james-1.png", name: "Hannah & James I", metal: "Silver", stone: "Smoky quartz", photos: 4, tint: "#6E7378", ig: "Ddlh2PdjaNS",
    text: "One of a pair. Mirror polished silver flowing into raw cast texture around a smoky stone." },
  { slug: "hannah-james-2", cut: "media/ai/hannah-james-2.png", name: "Hannah & James II", metal: "Silver", stone: "Ruby", photos: 4, tint: "#7A1E3E", ig: "DdliEB_jVcB",
    text: "The second of the pair. A bright ruby sunk into the melted crown of a sharp silver band." },
  { slug: "robin", cut: "media/ai/robin.png", name: "Robin", metal: "Silver", stone: "Mixed", photos: 2, tint: "#6A4A33", ig: "DeGqthbiHND",
    text: "Aquamarine at the heart, framed by rubies and citrine in a hand carved silver field." },
  { slug: "luisa-noa", cut: "media/ai/luisa-noa.png", name: "Luisa & Noa", metal: "Gold", stone: "White stones", photos: 6, tint: "#8C7444", ig: "DejXE0rjQml",
    text: "Two interlocking bands in gold, each scattered with white stones set flush in the metal." },
  { slug: "alastair", cut: "media/ai/alastair.png", name: "Alastair", metal: "Silver", stone: "Sapphire", photos: 4, tint: "#1C2A52", ig: "Df1-mH9jc0F",
    text: "Blue sapphires drifting through a dark, oxidised silver face with polished molten borders." },
  { slug: "joep", cut: "media/ai/joep.png", name: "Joep", metal: "Silver", stone: "Topaz", photos: 5, tint: "#262E3A", ig: "DfCs8FtjbiD",
    text: "A blackened signet face lit by one small blue topaz, set like a star in the night sky." },
  { slug: "lizzy", cut: "media/ai/lizzy.png", name: "Lizzy", metal: "Silver", stone: "Tourmaline", photos: 5, tint: "#6B2430", ig: "DgISC3EiEXf",
    text: "An emerald cut pink stone held in a silver bezel that seems to grow around it." }
];
// foto's per ring als lijst
window.RINGS.forEach(r => { r.gallery = Array.from({ length: r.photos }, (_, i) => `media/ig/${r.slug}-${i + 1}.jpg`); r.img = r.gallery[0]; r.focus = "50% 50%"; });
