import Link from "next/link";
import { SHOW_PRICES } from "@/lib/shop";
import { Icon, type IconName } from "./Icon";
import s from "./ui.module.css";

/* ---------- Botón ---------- */
type BtnVariant = "primary" | "secondary" | "dark" | "ghost" | "whatsapp";
type BtnProps = {
  variant?: BtnVariant;
  size?: "sm" | "md" | "lg";
  icon?: IconName;
  block?: boolean;
  children: React.ReactNode;
  className?: string;
};

function btnClass({ variant = "primary", size = "md", block, className = "" }: Partial<BtnProps>) {
  return `${s.btn} ${s[variant]} ${s[size]} ${block ? s.block : ""} ${className}`;
}

export function Button({
  variant,
  size,
  icon,
  block,
  children,
  className,
  ...rest
}: BtnProps & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={btnClass({ variant, size, block, className })} {...rest}>
      {icon && <Icon name={icon} size={size === "sm" ? 16 : 20} />}
      <span>{children}</span>
    </button>
  );
}

export function ButtonLink({ href, variant, size, icon, block, children, className }: BtnProps & { href: string }) {
  return (
    <Link href={href} className={btnClass({ variant, size, block, className })}>
      {icon && <Icon name={icon} size={size === "sm" ? 16 : 20} />}
      <span>{children}</span>
    </Link>
  );
}

/* ---------- Distintivos ---------- */
type BadgeTone = "offer" | "original" | "compatible" | "new" | "refurb" | "out" | "neutral";
export function Badge({ tone = "neutral", children }: { tone?: BadgeTone; children: React.ReactNode }) {
  return <span className={`${s.badge} ${s[`b_${tone}`]}`}>{children}</span>;
}

/** Grado de reacondicionado con su explicación corta. */
export function Grade({ grade }: { grade: "A" | "B" | "C" }) {
  const text = { A: "Como nuevo", B: "Marcas leves", C: "Marcas visibles" }[grade];
  return (
    <span className={`${s.grade} ${s[`g_${grade}`]}`}>
      <b>{grade}</b>
      <span>
        Grado {grade} · {text}
      </span>
    </span>
  );
}

/* ---------- Precio ---------- */
const eur = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });
export const formatEur = (n: number) => eur.format(n);

export function Price({
  price,
  was,
  size = "md",
}: {
  price: number;
  was?: number | null;
  size?: "sm" | "md" | "lg";
}) {
  if (!SHOW_PRICES || price <= 0) return null;
  const onSale = !!was && was > price;
  const [int, dec] = price.toFixed(2).split(".");
  return (
    <div className={`${s.price} ${s[`p_${size}`]}`}>
      {onSale && (
        <p className={s.was}>
          <span className="sr-only">Antes </span>
          <s>{eur.format(was!)}</s>
          <span className={s.save}>Ahorras {eur.format(was! - price)}</span>
        </p>
      )}
      <p className={`${s.amount} ${onSale ? s.sale : ""}`}>
        <span className="sr-only">{onSale ? "Ahora " : "Precio "}{eur.format(price)}</span>
        <span aria-hidden="true">
          {Number(int).toLocaleString("es-ES", { useGrouping: "always" } as Intl.NumberFormatOptions)}
          <span className={s.dec}>,{dec}</span>
          <span className={s.cur}>€</span>
        </span>
      </p>
      <p className={s.vat}>IVA incluido</p>
    </div>
  );
}

/* ---------- Disponibilidad por tienda ---------- */
export type StoreStock = { store: string; qty: number };

function stockState(qty: number) {
  if (qty <= 0) return { tone: "out" as const, text: "Sin stock" };
  if (qty <= 2) return { tone: "low" as const, text: qty === 1 ? "Última unidad" : `Últimas ${qty} uds.` };
  return { tone: "ok" as const, text: qty >= 10 ? "Disponible" : `${qty} uds.` };
}

/** Nivel del "cartucho" de stock: 10 unidades o más = lleno. */
const inkLevel = (qty: number) => (qty <= 0 ? 0 : Math.max(0.2, Math.min(qty, 10) / 10));

export function StockList({ stock, compact = false }: { stock: StoreStock[]; compact?: boolean }) {
  return (
    <ul className={`${s.stock} ${compact ? s.stockCompact : ""}`}>
      {stock.map((st) => {
        const { tone, text } = stockState(st.qty);
        return (
          <li key={st.store} className={s[`st_${tone}`]}>
            <span className={s.dot} aria-hidden="true" style={{ "--lvl": inkLevel(st.qty) } as React.CSSProperties}>
              <span />
            </span>
            <span className={s.stStore}>{st.store}:</span> <span className={s.stText}>{text}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** Artículo que no está en tienda pero se puede pedir al proveedor. */
export function OnOrder() {
  return (
    <p className={s.onOrder}>
      <Icon name="refresh" size={16} /> Por encargo, lo recoges en tienda
    </p>
  );
}

/* ---------- Campos de formulario ---------- */
export function Field({
  label,
  hint,
  error,
  id,
  optional,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  id: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={`${s.field} ${error ? s.hasError : ""}`}>
      <label htmlFor={id} className={s.label}>
        {label}
        {optional && <span className={s.optional}> (opcional)</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className={s.hint}>
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className={s.error}>
          <Icon name="alert" size={16} />
          {error}
        </p>
      )}
    </div>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${s.input} ${props.className ?? ""}`} />;
}
export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${s.input} ${s.select} ${props.className ?? ""}`} />;
}
export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${s.input} ${s.textarea} ${props.className ?? ""}`} />;
}

/* ---------- Avisos ---------- */
export function Notice({
  tone = "info",
  title,
  children,
}: {
  tone?: "info" | "ok" | "warn" | "err";
  title?: string;
  children: React.ReactNode;
}) {
  const icon: IconName = tone === "ok" ? "check" : tone === "info" ? "info" : "alert";
  return (
    <div className={`${s.notice} ${s[`n_${tone}`]}`} role={tone === "err" ? "alert" : "status"}>
      <Icon name={icon} size={20} />
      <div>
        {title && <p className={s.noticeTitle}>{title}</p>}
        <div className={s.noticeBody}>{children}</div>
      </div>
    </div>
  );
}
