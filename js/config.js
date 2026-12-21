// Edit this file to change the brand, contact details and products.
window.SITE = {
  brand: "Cardora",
  // WhatsApp number with country code, digits only. PLACEHOLDER - replace.
  whatsapp: "910000000000",
  // Phone shown on the mobile "Call" button. PLACEHOLDER - replace.
  phone: "+910000000000",
  email: "hello@example.com",

  // group: pvc | smart | printers | accessories
  // image: any picture, best at 4:3. Swap in real product photos here.
  products: [
    { group: "pvc", name: "Staff ID cards", spec: "Photo, name and number on each card", image: "img/product-id.svg" },
    { group: "pvc", name: "Membership cards", spec: "Glossy or matte, both sides printed", image: "img/product-member.svg" },
    { group: "pvc", name: "Loyalty cards", spec: "Barcode or QR for your billing system", image: "img/product-barcode.svg" },
    { group: "pvc", name: "Gift cards", spec: "Scratch panel and serial numbers available", image: "img/product-gift.svg" },
    { group: "smart", name: "Proximity cards", spec: "125 kHz, for door and attendance readers", image: "img/product-prox.svg" },
    { group: "smart", name: "MIFARE cards", spec: "13.56 MHz, for access and payments inside your premises", image: "img/product-mifare.svg" },
    { group: "smart", name: "NFC cards", spec: "Tap with a phone to open a link or contact", image: "img/product-nfc.svg" },
    { group: "smart", name: "Hotel key cards", spec: "Matched to your door lock system", image: "img/product-key.svg" },
    { group: "printers", name: "Single-side card printer", spec: "For offices printing cards as people join", image: "img/product-printer1.svg" },
    { group: "printers", name: "Dual-side card printer", spec: "For schools and larger teams", image: "img/product-printer2.svg" },
    { group: "printers", name: "Ribbons and cleaning kits", spec: "Matched to your printer model", image: "img/product-ribbon.svg" },
    { group: "accessories", name: "Printed lanyards", spec: "Your colours and logo", image: "img/product-lanyard.svg" },
    { group: "accessories", name: "Card holders", spec: "Clear or solid, portrait or landscape", image: "img/product-holder.svg" },
    { group: "accessories", name: "Badge reels", spec: "Retractable, clip-on", image: "img/product-reel.svg" }
  ]
};
