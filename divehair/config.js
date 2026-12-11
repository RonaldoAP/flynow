/* ============================================================
   DIVEHAIR — ficha da oferta (único lugar para trocar preços e links)
   Preços conforme print aprovado. Falta confirmar o link do kit de 6.
   Parcelas são transcritas, nunca calculadas. Não usar "com acréscimo" nem "sem juros".
   ============================================================ */
window.DIVEHAIR = {
  produto: "Divehair",
  estoque: 13,                       // "Restam apenas 13 kits"
  whatsapp: "5511936219724",
  instagram: "https://www.instagram.com/divessencebeauty/",
  redtrack: {
    dominio: "https://red.track.divessencebeauty.com.br",
    // PENDENTE: confirmar a campanha do Divehair no RedTrack (hoje = campanha da PV GHK-Cu)
    campanhaPadrao: "6a5908f939d1b65f467961dd"
  },
  kits: {
    k1: { de: 239, agora: 147.90, porFrasco: "147,90",
          link: "https://red.track.divessencebeauty.com.br/click/1" },
    k3: { de: 717, agora: 297.90, porFrasco: "99,30",
          link: "https://red.track.divessencebeauty.com.br/click/2" },
    k6: { de: 1434, agora: 489.90, porFrasco: "81,65", link: null }
  }
};
