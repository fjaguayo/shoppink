/*
  Qué consumibles sirven para cada grupo de impresoras de seed-data.ts, según el
  número de cartucho que aparece en el nombre. Las tarifas no traen la lista de
  impresoras, así que el resto se completa desde el panel.
*/
export const CONSUMABLES: Record<string, [brand: string, re: RegExp]> = {
  hp305: ["HP", /nº\s?305\b|\b305 ?XL\b/i],
  hp303: ["HP", /nº\s?303\b|\b303 ?XL\b/i],
  hp912: ["HP", /nº\s?912\b|\b912 ?XL\b/i],
  canon540: ["Canon", /\b(PG-? ?540|CL-? ?541)(L|XL)?\b/i],
  canon580: ["Canon", /\b(PGI-? ?580|CLI-? ?581)/i],
  epson603: ["Epson", /\b603 ?(XL)?\b/i],
  epsonT071: ["Epson", /\bT071\d\b/i],
  epson502: ["Epson", /\b502 ?(XL|XXL)?\b/i],
  brotherLC3211: ["Brother", /\bLC-?321[13]/i],
  brotherLC422: ["Brother", /\bLC-?422/i],
  brotherTN2420: ["Brother", /\b(TN-?24[12]0|DR-?2400)\b/i],
  hp59a: ["HP", /\bCF259[AX]\b|nº\s?59[AX]\b/i],
  hp207: ["HP", /\bW221\d[AX]\b|nº\s?207[AX]\b/i],
  hp85a: ["HP", /\bCE285A\b|nº\s?85A\b/i],
  samsung111: ["Samsung", /\bD111[SL]\b/i],
  samsung116: ["Samsung", /\bD116[SL]\b/i],
  canon054: ["Canon", /\b054 ?H?\b/i],
};
