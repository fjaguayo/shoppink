/*
  Datos de demostración. Precios y stock ficticios pero coherentes con el
  mercado español (IVA incluido). Se regeneran con `npm run db:seed`.
*/

export const STORES = [
  {
    slug: "fuengirola",
    name: "Fuengirola",
    address: "Calle Salvador Cortés, Local 1",
    postalCode: "29640",
    city: "Fuengirola",
    province: "Málaga",
    phone: "951 25 43 51",
    hours: "Lunes a viernes: 9:30-14:00\nTardes: solo con cita previa\nSábados: cerrado",
    hoursSpec: [{ days: ["Mo", "Tu", "We", "Th", "Fr"], opens: "09:30", closes: "14:00" }],
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Calle+Salvador+Cort%C3%A9s+1+29640+Fuengirola",
    sortOrder: 1,
  },
  {
    slug: "marbella",
    name: "Marbella",
    address: "Avenida General López Domínguez, 16",
    postalCode: "29603",
    city: "Marbella",
    province: "Málaga",
    phone: "951 25 86 89",
    hours: "Lunes a viernes: 9:30-14:30\nSábados: cerrado",
    hoursSpec: [{ days: ["Mo", "Tu", "We", "Th", "Fr"], opens: "09:30", closes: "14:30" }],
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Avenida+General+L%C3%B3pez+Dom%C3%ADnguez+16+29603+Marbella",
    sortOrder: 2,
  },
] as const;

export const CATEGORIES = [
  { slug: "cartuchos-de-tinta", name: "Cartuchos de tinta", section: "tinta-y-toner" },
  { slug: "toner", name: "Tóner", section: "tinta-y-toner" },
  { slug: "portatiles", name: "Portátiles", section: "informatica" },
  { slug: "sobremesa", name: "Ordenadores de sobremesa", section: "informatica" },
  { slug: "componentes", name: "Componentes", section: "informatica" },
  { slug: "perifericos", name: "Periféricos", section: "informatica" },
  { slug: "impresoras", name: "Impresoras", section: "informatica" },
  { slug: "smartphones", name: "Smartphones", section: "otros-productos" },
  { slug: "tablets", name: "Tablets", section: "otros-productos" },
  { slug: "consolas", name: "Consolas", section: "otros-productos" },
  { slug: "electronica", name: "Electrónica", section: "otros-productos" },
  { slug: "hogar", name: "Hogar", section: "otros-productos" },
  { slug: "portatiles-reacondicionados", name: "Portátiles reacondicionados", section: "reacondicionados" },
  { slug: "sobremesa-reacondicionados", name: "Sobremesa reacondicionados", section: "reacondicionados" },
  { slug: "moviles-reacondicionados", name: "Móviles y tablets reacondicionados", section: "reacondicionados" },
] as const;

export const BRANDS: { name: string; printer?: boolean }[] = [
  { name: "HP", printer: true },
  { name: "Canon", printer: true },
  { name: "Epson", printer: true },
  { name: "Brother", printer: true },
  { name: "Samsung", printer: true },
  { name: "Lexmark", printer: true },
  { name: "Lenovo" },
  { name: "ASUS" },
  { name: "Dell" },
  { name: "Apple" },
  { name: "Xiaomi" },
  { name: "Logitech" },
  { name: "LG" },
  { name: "Kingston" },
  { name: "Crucial" },
  { name: "Nintendo" },
  { name: "Sony" },
  { name: "JBL" },
  { name: "Cosori" },
  { name: "TP-Link" },
];

/** Grupos de impresoras compatibles: [marca, modelos] */
export const PRINTER_GROUPS: Record<string, [string, string[]]> = {
  hp305: ["HP", ["DeskJet 2710", "DeskJet 2720", "DeskJet 2720e", "DeskJet 4120", "DeskJet Plus 4120e", "ENVY 6020", "ENVY 6030"]],
  hp303: ["HP", ["ENVY Photo 6220", "ENVY Photo 6230", "ENVY Photo 7130", "ENVY Photo 7830", "Tango", "Tango X"]],
  hp912: ["HP", ["OfficeJet 8010", "OfficeJet 8012", "OfficeJet 8013", "OfficeJet 8014", "OfficeJet Pro 8022", "OfficeJet Pro 8024", "OfficeJet Pro 8025"]],
  canon540: ["Canon", ["PIXMA MG3550", "PIXMA MG3650", "PIXMA MG3650S", "PIXMA MX475", "PIXMA TS5150", "PIXMA TS5151"]],
  canon580: ["Canon", ["PIXMA TS6150", "PIXMA TS6250", "PIXMA TS8150", "PIXMA TS8250", "PIXMA TR7550", "PIXMA TS9550"]],
  epson603: ["Epson", ["Expression Home XP-2100", "Expression Home XP-2105", "Expression Home XP-3100", "Expression Home XP-3105", "Expression Home XP-4100", "WorkForce WF-2810", "WorkForce WF-2830", "WorkForce WF-2850"]],
  epsonT071: ["Epson", ["Stylus D78", "Stylus DX4000", "Stylus DX4050", "Stylus SX115", "Stylus SX215"]],
  epson502: ["Epson", ["Expression Home XP-5100", "Expression Home XP-5105", "WorkForce WF-2860", "WorkForce WF-2865"]],
  brotherLC3211: ["Brother", ["DCP-J572DW", "DCP-J772DW", "DCP-J774DW", "MFC-J890DW", "MFC-J895DW"]],
  brotherLC422: ["Brother", ["MFC-J5340DW", "MFC-J5740DW", "MFC-J6540DW", "MFC-J6940DW"]],
  brotherTN2420: ["Brother", ["HL-L2310D", "HL-L2350DW", "HL-L2370DN", "DCP-L2510D", "DCP-L2530DW", "MFC-L2710DW", "MFC-L2750DW"]],
  hp59a: ["HP", ["LaserJet Pro M404dn", "LaserJet Pro M404n", "LaserJet Pro MFP M428dw", "LaserJet Pro MFP M428fdw"]],
  hp207: ["HP", ["Color LaserJet Pro M255dw", "Color LaserJet Pro MFP M282nw", "Color LaserJet Pro MFP M283fdw"]],
  hp85a: ["HP", ["LaserJet Pro P1102", "LaserJet Pro P1102w", "LaserJet Pro M1132 MFP", "LaserJet Pro M1212nf"]],
  samsung111: ["Samsung", ["Xpress M2020", "Xpress M2020W", "Xpress M2022", "Xpress M2070", "Xpress M2070W"]],
  samsung116: ["Samsung", ["Xpress M2625", "Xpress M2675", "Xpress M2825", "Xpress M2875"]],
  lexmark56: ["Lexmark", ["MS321dn", "MS421dn", "MS521dn", "MX321adn", "MX421ade"]],
  lexmark50: ["Lexmark", ["MS310d", "MS310dn", "MS410d", "MS410dn", "MS510dn", "MS610dn"]],
  canon054: ["Canon", ["i-SENSYS LBP621Cw", "i-SENSYS LBP623Cdw", "i-SENSYS MF641Cw", "i-SENSYS MF643Cdw", "i-SENSYS MF645Cx"]],
};

type Ink = "black" | "cyan" | "magenta" | "yellow" | "tricolor" | "photo-black" | "multipack";
type Art = "cartridge" | "toner" | "laptop" | "phone" | "console" | "desktop";

export type SeedProduct = {
  ref: string;
  name: string;
  cat: (typeof CATEGORIES)[number]["slug"];
  brand?: string;
  price: number;
  sale?: number;
  type?: "original" | "compatible";
  ink?: Ink;
  yield?: number;
  printers?: (keyof typeof PRINTER_GROUPS)[];
  /** [Fuengirola, Marbella] */
  stock: [number, number];
  art: Art;
  featured?: boolean;
  hidden?: boolean;
  grade?: "A" | "B" | "C";
  battery?: number;
  warranty?: number;
  condition?: string;
  specs?: [string, string][];
};

export const PRODUCTS: SeedProduct[] = [
  /* ===================== Cartuchos de tinta ===================== */
  { ref: "C-HP305XL-BK", name: "Cartucho compatible HP 305XL Negro", cat: "cartuchos-de-tinta", brand: "HP", type: "compatible", ink: "black", yield: 480, price: 18.9, sale: 14.9, printers: ["hp305"], stock: [12, 2], art: "cartridge", featured: true },
  { ref: "3YM62AE", name: "Cartucho HP 305XL Negro original", cat: "cartuchos-de-tinta", brand: "HP", type: "original", ink: "black", yield: 240, price: 27.9, printers: ["hp305"], stock: [6, 4], art: "cartridge" },
  { ref: "3YM60AE", name: "Cartucho HP 305 Tricolor original", cat: "cartuchos-de-tinta", brand: "HP", type: "original", ink: "tricolor", yield: 100, price: 15.9, printers: ["hp305"], stock: [8, 5], art: "cartridge" },
  { ref: "T6N04AE", name: "Cartucho HP 303XL Negro original", cat: "cartuchos-de-tinta", brand: "HP", type: "original", ink: "black", yield: 600, price: 36.9, printers: ["hp303"], stock: [3, 0], art: "cartridge" },
  { ref: "C-HP303XL-CL", name: "Cartucho compatible HP 303XL Tricolor", cat: "cartuchos-de-tinta", brand: "HP", type: "compatible", ink: "tricolor", yield: 415, price: 19.9, printers: ["hp303"], stock: [5, 3], art: "cartridge" },
  { ref: "3YL84AE", name: "Cartucho HP 912XL Negro original", cat: "cartuchos-de-tinta", brand: "HP", type: "original", ink: "black", yield: 825, price: 39.9, sale: 35.9, printers: ["hp912"], stock: [4, 2], art: "cartridge", featured: true },
  { ref: "C-HP912-CMY", name: "Pack 3 cartuchos compatibles HP 912XL Cian, Magenta, Amarillo", cat: "cartuchos-de-tinta", brand: "HP", type: "compatible", ink: "multipack", yield: 825, price: 22.9, printers: ["hp912"], stock: [7, 0], art: "cartridge" },
  { ref: "5225B005", name: "Cartucho Canon PG-540L Negro original", cat: "cartuchos-de-tinta", brand: "Canon", type: "original", ink: "black", yield: 300, price: 24.9, printers: ["canon540"], stock: [4, 6], art: "cartridge" },
  { ref: "C-CL541XL", name: "Cartucho compatible Canon CL-541XL Color", cat: "cartuchos-de-tinta", brand: "Canon", type: "compatible", ink: "tricolor", yield: 400, price: 17.9, printers: ["canon540"], stock: [9, 4], art: "cartridge" },
  { ref: "C-PGI580XXL", name: "Cartucho compatible Canon PGI-580PGBK XXL Negro", cat: "cartuchos-de-tinta", brand: "Canon", type: "compatible", ink: "black", yield: 600, price: 9.9, printers: ["canon580"], stock: [15, 10], art: "cartridge" },
  { ref: "C-CLI581XL-C", name: "Cartucho compatible Canon CLI-581XL Cian", cat: "cartuchos-de-tinta", brand: "Canon", type: "compatible", ink: "cyan", yield: 515, price: 7.9, printers: ["canon580"], stock: [11, 7], art: "cartridge" },
  { ref: "2103C004", name: "Multipack Canon CLI-581 BK/C/M/Y original", cat: "cartuchos-de-tinta", brand: "Canon", type: "original", ink: "multipack", yield: 200, price: 54.9, printers: ["canon580"], stock: [2, 1], art: "cartridge" },
  { ref: "C13T03A14010", name: "Cartucho Epson 603XL Negro original", cat: "cartuchos-de-tinta", brand: "Epson", type: "original", ink: "black", yield: 500, price: 26.9, printers: ["epson603"], stock: [5, 5], art: "cartridge" },
  { ref: "C13T03U34010", name: "Cartucho Epson 603 Magenta original", cat: "cartuchos-de-tinta", brand: "Epson", type: "original", ink: "magenta", yield: 130, price: 11.5, printers: ["epson603"], stock: [5, 0], art: "cartridge" },
  { ref: "C-EP603XL-PK4", name: "Pack 4 cartuchos compatibles Epson 603XL", cat: "cartuchos-de-tinta", brand: "Epson", type: "compatible", ink: "multipack", yield: 500, price: 32.9, sale: 24.9, printers: ["epson603"], stock: [14, 9], art: "cartridge", featured: true },
  { ref: "C-EPT0715-PK4", name: "Pack 4 cartuchos compatibles Epson T0715", cat: "cartuchos-de-tinta", brand: "Epson", type: "compatible", ink: "multipack", yield: 250, price: 18.9, printers: ["epsonT071"], stock: [3, 2], art: "cartridge" },
  { ref: "C-EP502XL-BK", name: "Cartucho compatible Epson 502XL Negro", cat: "cartuchos-de-tinta", brand: "Epson", type: "compatible", ink: "black", yield: 550, price: 12.9, printers: ["epson502"], stock: [0, 6], art: "cartridge" },
  { ref: "C-LC3211-PK4", name: "Pack 4 cartuchos compatibles Brother LC3211", cat: "cartuchos-de-tinta", brand: "Brother", type: "compatible", ink: "multipack", yield: 200, price: 19.9, printers: ["brotherLC3211"], stock: [6, 4], art: "cartridge" },
  { ref: "LC422XLC", name: "Cartucho Brother LC422XL Cian original", cat: "cartuchos-de-tinta", brand: "Brother", type: "original", ink: "cyan", yield: 1500, price: 26.9, printers: ["brotherLC422"], stock: [1, 2], art: "cartridge" },

  /* ===================== Tóner ===================== */
  { ref: "C-TN2420", name: "Tóner compatible Brother TN-2420 Negro", cat: "toner", brand: "Brother", type: "compatible", ink: "black", yield: 3000, price: 27.9, printers: ["brotherTN2420"], stock: [0, 0], art: "toner" },
  { ref: "TN2420", name: "Tóner Brother TN-2420 Negro original", cat: "toner", brand: "Brother", type: "original", ink: "black", yield: 3000, price: 79.9, printers: ["brotherTN2420"], stock: [3, 2], art: "toner" },
  { ref: "C-CF259A", name: "Tóner compatible HP 59A (CF259A) Negro", cat: "toner", brand: "HP", type: "compatible", ink: "black", yield: 3000, price: 49.9, printers: ["hp59a"], stock: [4, 1], art: "toner" },
  { ref: "W2210A", name: "Tóner HP 207A Negro original", cat: "toner", brand: "HP", type: "original", ink: "black", yield: 1350, price: 79.9, printers: ["hp207"], stock: [2, 0], art: "toner" },
  { ref: "C-CE285A", name: "Tóner compatible HP 85A (CE285A) Negro", cat: "toner", brand: "HP", type: "compatible", ink: "black", yield: 1600, price: 19.9, sale: 16.9, printers: ["hp85a"], stock: [10, 8], art: "toner", featured: true },
  { ref: "C-MLTD111S", name: "Tóner compatible Samsung MLT-D111S Negro", cat: "toner", brand: "Samsung", type: "compatible", ink: "black", yield: 1000, price: 19.9, printers: ["samsung111"], stock: [5, 3], art: "toner" },
  { ref: "MLT-D116L", name: "Tóner Samsung MLT-D116L Negro original", cat: "toner", brand: "Samsung", type: "original", ink: "black", yield: 3000, price: 84.9, printers: ["samsung116"], stock: [0, 0], art: "toner" },
  { ref: "56F2H00", name: "Tóner Lexmark 56F2H00 Negro original alto rendimiento", cat: "toner", brand: "Lexmark", type: "original", ink: "black", yield: 15000, price: 189, printers: ["lexmark56"], stock: [1, 0], art: "toner" },
  { ref: "C-50F2H00", name: "Tóner compatible Lexmark 502H (50F2H00) Negro", cat: "toner", brand: "Lexmark", type: "compatible", ink: "black", yield: 5000, price: 49.9, printers: ["lexmark50"], stock: [2, 3], art: "toner" },
  { ref: "C-054H-BK", name: "Tóner compatible Canon 054H Negro", cat: "toner", brand: "Canon", type: "compatible", ink: "black", yield: 3100, price: 39.9, printers: ["canon054"], stock: [3, 0], art: "toner" },

  /* ===================== Informática ===================== */
  { ref: "HP15-FD0094NS", name: "Portátil HP 15-fd0 15,6\" Intel Core i5-1334U, 16 GB, 512 GB SSD", cat: "portatiles", brand: "HP", price: 649, sale: 599, warranty: 36, stock: [2, 1], art: "laptop", featured: true, specs: [["Procesador", "Intel Core i5-1334U"], ["Memoria", "16 GB DDR4"], ["Almacenamiento", "512 GB SSD NVMe"], ["Pantalla", "15,6\" Full HD IPS"], ["Sistema", "Windows 11 Home"]] },
  { ref: "83EL007DSP", name: "Portátil Lenovo IdeaPad Slim 3 15\" Intel Core i5-13420H, 16 GB, 512 GB SSD", cat: "portatiles", brand: "Lenovo", price: 699, warranty: 36, stock: [1, 2], art: "laptop", specs: [["Procesador", "Intel Core i5-13420H"], ["Memoria", "16 GB LPDDR5"], ["Almacenamiento", "512 GB SSD"], ["Pantalla", "15,3\" WUXGA"], ["Sistema", "Windows 11 Home"]] },
  { ref: "X1504VA-NJ1210W", name: "Portátil ASUS Vivobook 15 Intel Core i3-1315U, 8 GB, 512 GB SSD", cat: "portatiles", brand: "ASUS", price: 449, warranty: 36, stock: [3, 0], art: "laptop", specs: [["Procesador", "Intel Core i3-1315U"], ["Memoria", "8 GB"], ["Almacenamiento", "512 GB SSD"], ["Pantalla", "15,6\" Full HD"], ["Sistema", "Windows 11 Home"]] },
  { ref: "12JF003SSP", name: "Ordenador Lenovo ThinkCentre neo 50s Intel Core i5, 16 GB, 512 GB SSD", cat: "sobremesa", brand: "Lenovo", price: 749, warranty: 36, stock: [1, 1], art: "desktop", specs: [["Procesador", "Intel Core i5-13400"], ["Memoria", "16 GB DDR4"], ["Almacenamiento", "512 GB SSD"], ["Sistema", "Windows 11 Pro"]] },
  { ref: "SNV3S/1000G", name: "SSD Kingston NV3 1 TB M.2 NVMe PCIe 4.0", cat: "componentes", brand: "Kingston", price: 69.9, warranty: 36, stock: [6, 4], art: "desktop" },
  { ref: "CT16G4SFRA32A", name: "Memoria RAM Crucial 16 GB DDR4 3200 MHz SO-DIMM", cat: "componentes", brand: "Crucial", price: 39.9, warranty: 36, stock: [5, 2], art: "desktop" },
  { ref: "920-004513", name: "Teclado y ratón inalámbricos Logitech MK270", cat: "perifericos", brand: "Logitech", price: 29.9, warranty: 36, stock: [8, 6], art: "desktop" },
  { ref: "910-002238", name: "Ratón inalámbrico Logitech M185 Gris", cat: "perifericos", brand: "Logitech", price: 14.9, warranty: 36, stock: [12, 9], art: "desktop" },
  { ref: "24MR400-B", name: "Monitor LG 24MR400 23,8\" IPS Full HD 100 Hz", cat: "perifericos", brand: "LG", price: 109.9, sale: 99.9, warranty: 36, stock: [3, 2], art: "desktop", featured: true },
  { ref: "960-001063", name: "Webcam Logitech C270 HD 720p", cat: "perifericos", brand: "Logitech", price: 29.9, warranty: 36, stock: [4, 0], art: "desktop" },
  { ref: "26K67B", name: "Impresora multifunción HP DeskJet 2720e WiFi", cat: "impresoras", brand: "HP", price: 59.9, warranty: 36, stock: [4, 3], art: "desktop", specs: [["Tipo", "Inyección de tinta, multifunción"], ["Conexión", "WiFi, USB"], ["Cartuchos", "HP 305 / 305XL"]] },
  { ref: "C11CJ67405", name: "Impresora multifunción Epson EcoTank ET-2860", cat: "impresoras", brand: "Epson", price: 229, warranty: 36, stock: [1, 1], art: "desktop", specs: [["Tipo", "Depósito de tinta, multifunción"], ["Conexión", "WiFi, USB"]] },
  { ref: "HLL2350DW", name: "Impresora láser Brother HL-L2350DW monocromo WiFi", cat: "impresoras", brand: "Brother", price: 129.9, warranty: 36, stock: [2, 0], art: "desktop", specs: [["Tipo", "Láser monocromo"], ["Dúplex", "Automático"], ["Tóner", "TN-2410 / TN-2420"]] },

  /* ===================== Otros productos ===================== */
  { ref: "SM-A165F-128", name: "Samsung Galaxy A16 4 GB, 128 GB Negro", cat: "smartphones", brand: "Samsung", price: 189, warranty: 36, stock: [3, 2], art: "phone" },
  { ref: "RN14-8-256", name: "Xiaomi Redmi Note 14 8 GB, 256 GB", cat: "smartphones", brand: "Xiaomi", price: 249, sale: 229, warranty: 36, stock: [2, 2], art: "phone", featured: true },
  { ref: "SM-X210-64", name: "Samsung Galaxy Tab A9+ 11\" 64 GB WiFi", cat: "tablets", brand: "Samsung", price: 199, warranty: 36, stock: [2, 1], art: "phone" },
  { ref: "ZADA0188ES", name: "Lenovo Tab M11 4 GB, 128 GB WiFi", cat: "tablets", brand: "Lenovo", price: 179, warranty: 36, stock: [0, 2], art: "phone" },
  { ref: "NSW2-CONSOLE", name: "Consola Nintendo Switch 2", cat: "consolas", brand: "Nintendo", price: 469.9, warranty: 36, stock: [1, 0], art: "console" },
  { ref: "CFI-2016-DIG", name: "Consola PlayStation 5 Slim Digital Edition", cat: "consolas", brand: "Sony", price: 449.9, warranty: 36, stock: [0, 0], art: "console" },
  { ref: "CFI-ZCT1W", name: "Mando inalámbrico DualSense para PS5 Blanco", cat: "consolas", brand: "Sony", price: 74.9, warranty: 36, stock: [4, 3], art: "console" },
  { ref: "WHCH520B", name: "Auriculares inalámbricos Sony WH-CH520 Negro", cat: "electronica", brand: "Sony", price: 49.9, warranty: 36, stock: [5, 4], art: "phone" },
  { ref: "JBLFLIP6BLK", name: "Altavoz Bluetooth JBL Flip 6 resistente al agua", cat: "electronica", brand: "JBL", price: 109, sale: 99, warranty: 36, stock: [2, 3], art: "phone" },
  { ref: "CAF-L501", name: "Freidora de aire Cosori 5,5 L", cat: "hogar", brand: "Cosori", price: 99.9, warranty: 36, stock: [2, 1], art: "desktop" },
  { ref: "TAPO-P110", name: "Enchufe inteligente WiFi TP-Link Tapo P110 con medición de consumo", cat: "hogar", brand: "TP-Link", price: 14.9, warranty: 36, stock: [10, 6], art: "phone" },

  /* ===================== Reacondicionados ===================== */
  { ref: "RC-T480-8-256", name: "Lenovo ThinkPad T480 14\" Intel Core i5, 8 GB, 256 GB SSD", cat: "portatiles-reacondicionados", brand: "Lenovo", price: 329, sale: 289, grade: "A", battery: 89, warranty: 12, condition: "Sin marcas visibles. Teclado en español.", stock: [3, 1], art: "laptop", featured: true, specs: [["Procesador", "Intel Core i5-8350U"], ["Memoria", "8 GB DDR4"], ["Almacenamiento", "256 GB SSD"], ["Pantalla", "14\" Full HD"], ["Sistema", "Windows 11 Pro"]] },
  { ref: "RC-LAT5490-8-256", name: "Dell Latitude 5490 14\" Intel Core i5, 8 GB, 256 GB SSD", cat: "portatiles-reacondicionados", brand: "Dell", price: 229, grade: "B", battery: 82, warranty: 12, condition: "Pequeñas marcas de uso en la tapa.", stock: [2, 0], art: "laptop", specs: [["Procesador", "Intel Core i5-8250U"], ["Memoria", "8 GB"], ["Almacenamiento", "256 GB SSD"], ["Sistema", "Windows 11 Pro"]] },
  { ref: "RC-EB840G6-16-512", name: "HP EliteBook 840 G6 14\" Intel Core i5, 16 GB, 512 GB SSD", cat: "portatiles-reacondicionados", brand: "HP", price: 349, grade: "A", battery: 91, warranty: 12, condition: "Aspecto como nuevo.", stock: [1, 1], art: "laptop", specs: [["Procesador", "Intel Core i5-8365U"], ["Memoria", "16 GB"], ["Almacenamiento", "512 GB SSD"], ["Sistema", "Windows 11 Pro"]] },
  { ref: "RC-MBA-M1-8-256", name: "Apple MacBook Air 13\" M1, 8 GB, 256 GB", cat: "portatiles-reacondicionados", brand: "Apple", price: 549, grade: "B", battery: 88, warranty: 12, condition: "Marcas leves en la base. Pantalla perfecta.", stock: [0, 0], art: "laptop" },
  { ref: "RC-EDG4-MINI", name: "HP EliteDesk 800 G4 Mini Intel Core i5, 16 GB, 256 GB SSD", cat: "sobremesa-reacondicionados", brand: "HP", price: 219, grade: "A", warranty: 12, condition: "Sin marcas. Incluye fuente de alimentación.", stock: [4, 2], art: "desktop" },
  { ref: "RC-OPX7070-SFF", name: "Dell OptiPlex 7070 SFF Intel Core i5, 8 GB, 256 GB SSD", cat: "sobremesa-reacondicionados", brand: "Dell", price: 199, grade: "B", warranty: 12, condition: "Rozaduras leves en la carcasa.", stock: [2, 1], art: "desktop" },
  { ref: "RC-IP13-128", name: "Apple iPhone 13 128 GB Medianoche", cat: "moviles-reacondicionados", brand: "Apple", price: 399, grade: "A", battery: 91, warranty: 12, condition: "Pantalla y carcasa sin marcas.", stock: [1, 1], art: "phone", featured: true },
  { ref: "RC-IP12-64", name: "Apple iPhone 12 64 GB Azul", cat: "moviles-reacondicionados", brand: "Apple", price: 279, grade: "B", battery: 86, warranty: 12, condition: "Microarañazos en el marco.", stock: [0, 1], art: "phone" },
  { ref: "RC-S21-128", name: "Samsung Galaxy S21 5G 128 GB Gris", cat: "moviles-reacondicionados", brand: "Samsung", price: 199, grade: "C", battery: 84, warranty: 12, condition: "Marcas visibles en la trasera. Pantalla sin arañazos.", stock: [1, 0], art: "phone" },
  { ref: "RC-IPAD9-64", name: "Apple iPad 10,2\" 9.ª generación 64 GB WiFi", cat: "moviles-reacondicionados", brand: "Apple", price: 229, grade: "A", battery: 92, warranty: 12, condition: "Como nuevo.", stock: [2, 0], art: "phone" },
];

export const COPIER_PLANS = [
  {
    name: "Básico B/N",
    monthlyCents: 3500,
    includedPages: 1000,
    extraPageMils: 12,
    colorExtraPageMils: null,
    features: ["Multifunción láser monocromo A4", "1.000 copias al mes incluidas", "Tóner y mantenimiento incluidos", "Asistencia en 24-48 h laborables"],
    highlighted: false,
  },
  {
    name: "Oficina Color",
    monthlyCents: 6900,
    includedPages: 2000,
    extraPageMils: 10,
    colorExtraPageMils: 60,
    features: ["Multifunción color A4/A3", "2.000 copias B/N al mes incluidas", "Escáner a correo y carpeta", "Tóner y mantenimiento incluidos", "Asistencia en 24 h laborables"],
    highlighted: true,
  },
  {
    name: "Empresa",
    monthlyCents: 12900,
    includedPages: 5000,
    extraPageMils: 8,
    colorExtraPageMils: 50,
    features: ["Multifunción color de alta velocidad", "5.000 copias B/N al mes incluidas", "Finalizador y grapadora", "Equipo de sustitución si hay avería", "Revisión preventiva trimestral"],
    highlighted: false,
  },
];

export const DEMO_REQUESTS = [
  { kind: "reserva", status: "nueva", name: "Carmen Ruiz", phone: "600 11 22 33", store: "fuengirola", contactPreference: "whatsapp", message: "Paso el jueves por la mañana.", items: [["C-HP305XL-BK", 2]] },
  { kind: "reserva", status: "lista", name: "John Miller", phone: "611 22 33 44", store: "marbella", contactPreference: "telefono", message: null, items: [["C-EP603XL-PK4", 1]] },
  { kind: "consulta", status: "nueva", name: "Antonio Gómez", phone: "622 33 44 55", store: "fuengirola", contactPreference: "telefono", message: "¿Os llegará el tóner compatible TN-2420 esta semana?", items: [["C-TN2420", 1]] },
  { kind: "fotocopiadora", status: "en-curso", name: "Laura Fernández", phone: "633 44 55 66", email: "laura@ejemplo.com", store: "marbella", contactPreference: "email", message: "Somos una gestoría con 6 puestos.", meta: { empresa: "Gestoría Ejemplo S.L.", plan: "Oficina Color", volumen: "Unas 2.500 copias al mes" } },
  { kind: "contacto", status: "cerrada", name: "Pedro Martín", email: "pedro@ejemplo.com", store: null, contactPreference: "email", message: "¿Recogéis cartuchos vacíos para reciclar?" },
] as const;
