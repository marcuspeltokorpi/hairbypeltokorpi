// =====================================================================
//  BILDSPEL – inställningar
//  Bilderna hämtas automatiskt från Instagram (gallery-instagram.js).
//  Listan "images" nedan används bara om Instagram-bilderna saknas.
//  1. Lägg bildfilerna i mappen "images" (jpg, png eller webp).
//  2. Lägg till en rad per bild nedan. Ordningen här = ordningen i bildspelet.
//  Tips: stående bilder (t.ex. 1080 × 1350, samma format som Instagram) blir snyggast.
//        Håll varje fil under ca 300 KB så laddar sidan snabbt.
// =====================================================================
window.SALON_GALLERY = {
  useInstagram: true, // hämta bilderna från Instagram (via Behold) när det är uppsatt
  autoplay: true,   // byt bild automatiskt (pausas när man interagerar)
  interval: 5000,   // millisekunder mellan bildbyten

  images: [
    { src: "images/galleri-1.jpg", alt: "Balayage i ljusa toner", caption: "Balayage" },
    { src: "images/galleri-2.jpg", alt: "Klippning med mjuka lager", caption: "Klippning" },
    { src: "images/galleri-3.jpg", alt: "Folieslingor med naturligt resultat", caption: "Folieslingor" },
    { src: "images/galleri-4.jpg", alt: "BHBD-extensions för längd och volym", caption: "BHBD Extensions" },
    { src: "images/galleri-5.jpg", alt: "Nyansering och glans", caption: "Nyansering / Gloss" },
    { src: "images/galleri-6.jpg", alt: "Uppsättning inför fest", caption: "Styling" },
  ],
};
