"use client";

import {
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";

/* ---------------------------------------------------------------------------
 * Iconos
 * ------------------------------------------------------------------------- */

type IconProps = { className?: string };

function IconBase({
  className = "h-4 w-4",
  children,
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function IconLogo({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <circle cx="6" cy="6" r="2.2" />
      <circle cx="18" cy="12" r="2.2" />
      <circle cx="6" cy="18" r="2.2" />
      <path d="M8.2 6.9l7.4 3.3M8.2 17.1l7.4-3.3" />
    </IconBase>
  );
}

export function IconWallet({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <rect x="3" y="6" width="18" height="13" rx="3" />
      <path d="M16 12h2" />
      <path d="M3 9h15a1 1 0 0 1 1 1" />
    </IconBase>
  );
}

export function IconLock({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <rect x="4" y="10" width="16" height="10" rx="2.5" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      <path d="M12 14v3" />
    </IconBase>
  );
}

export function IconTarget({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </IconBase>
  );
}

export function IconBolt({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M13 2 4.5 13.5H11L9.5 22 19 9.5h-6.5L13 2Z" />
    </IconBase>
  );
}

export function IconLayers({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 13 9 5 9-5" />
    </IconBase>
  );
}

export function IconShield({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M12 3 5 6v5c0 4.5 3 8.5 7 10 4-1.5 7-5.5 7-10V6l-7-3Z" />
      <path d="m9.5 12 1.8 1.8 3.4-3.6" />
    </IconBase>
  );
}

export function IconCheck({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </IconBase>
  );
}

export function IconAlert({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M12 4 2.8 19.5h18.4L12 4Z" />
      <path d="M12 10v4.5" />
      <circle cx="12" cy="17.2" r="0.4" fill="currentColor" stroke="none" />
    </IconBase>
  );
}

export function IconInfo({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.5" />
      <circle cx="12" cy="8" r="0.4" fill="currentColor" stroke="none" />
    </IconBase>
  );
}

export function IconExternal({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M14 4h6v6" />
      <path d="M20 4 10.5 13.5" />
      <path d="M19 14.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3.5" />
    </IconBase>
  );
}

export function IconCopy({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5" />
    </IconBase>
  );
}

export function IconX({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M6 6l12 12M18 6 6 18" />
    </IconBase>
  );
}

export function IconArrowRight({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M4 12h15" />
      <path d="m13 6 6 6-6 6" />
    </IconBase>
  );
}

/* ---------------------------------------------------------------------------
 * Spinner
 * ------------------------------------------------------------------------- */

export function Spinner({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      className={`animate-spin ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        className="opacity-20"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-80"
        fill="currentColor"
        d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4Z"
      />
    </svg>
  );
}

/* ---------------------------------------------------------------------------
 * Button
 * ------------------------------------------------------------------------- */

type ButtonVariant = "primary" | "accent" | "outline" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-xl font-semibold " +
  "transition-all duration-150 select-none focus:outline-none " +
  "focus-visible:ring-2 focus-visible:ring-indigo-400/60 focus-visible:ring-offset-2 " +
  "focus-visible:ring-offset-[#070709] disabled:cursor-not-allowed disabled:opacity-50 " +
  "active:scale-[0.98]";

const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    "bg-white text-slate-950 shadow-lg shadow-black/30 hover:bg-slate-200",
  accent:
    "bg-indigo-500 text-white shadow-lg shadow-indigo-500/25 hover:bg-indigo-400",
  outline:
    "border border-white/10 bg-white/[0.03] text-slate-200 hover:border-white/20 hover:bg-white/[0.07]",
  ghost: "text-slate-300 hover:bg-white/[0.06] hover:text-white",
};

const buttonSizes: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2.5 text-sm",
  lg: "px-6 py-3 text-base",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  className = "",
  children,
  disabled,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}) {
  return (
    <button
      {...props}
      type="button"
      disabled={disabled || loading}
      className={`${buttonBase} ${buttonSizes[size]} ${buttonVariants[variant]} ${className}`}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}

/* ---------------------------------------------------------------------------
 * Badge
 * ------------------------------------------------------------------------- */

type BadgeTone = "success" | "warning" | "info" | "danger" | "neutral";

const badgeTones: Record<BadgeTone, string> = {
  success: "border-emerald-400/20 bg-emerald-500/10 text-emerald-300",
  warning: "border-amber-400/20 bg-amber-500/10 text-amber-300",
  info: "border-indigo-400/20 bg-indigo-500/10 text-indigo-300",
  danger: "border-rose-400/20 bg-rose-500/10 text-rose-300",
  neutral: "border-white/10 bg-white/[0.04] text-slate-300",
};

export function Badge({
  tone = "neutral",
  children,
  className = "",
}: {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${badgeTones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

/* ---------------------------------------------------------------------------
 * Card
 * ------------------------------------------------------------------------- */

export function Card({
  id,
  className = "",
  children,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      id={id}
      className={`rounded-2xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-sm ${className}`}
    >
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * InputField
 * ------------------------------------------------------------------------- */

export function InputField({
  label,
  hint,
  error,
  suffix,
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  hint?: string;
  error?: string | null;
  suffix?: string;
}) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={props.id}
          className="block text-sm font-medium text-slate-300"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <input
          {...props}
          className={`w-full rounded-xl border bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 ${
            suffix ? "pr-14" : ""
          } ${
            error
              ? "border-rose-500/50 focus:border-rose-400 focus:ring-2 focus:ring-rose-400/20"
              : "border-white/10 hover:border-white/20 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
          }`}
        />
        {suffix && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            {suffix}
          </span>
        )}
      </div>
      {error ? (
        <p className="text-xs text-rose-400">{error}</p>
      ) : hint ? (
        <p className="text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Alert
 * ------------------------------------------------------------------------- */

type AlertTone = "success" | "error" | "info";

const alertTones: Record<AlertTone, string> = {
  success: "border-emerald-400/20 bg-emerald-500/[0.08] text-emerald-200",
  error: "border-rose-400/20 bg-rose-500/[0.08] text-rose-200",
  info: "border-indigo-400/20 bg-indigo-500/[0.08] text-indigo-200",
};

const alertIcons: Record<AlertTone, ReactNode> = {
  success: <IconCheck className="h-4 w-4" />,
  error: <IconAlert className="h-4 w-4" />,
  info: <IconInfo className="h-4 w-4" />,
};

export function Alert({
  tone = "info",
  title,
  children,
  onClose,
}: {
  tone?: AlertTone;
  title?: string;
  children?: ReactNode;
  onClose?: () => void;
}) {
  return (
    <div
      className={`flex items-start gap-3 rounded-xl border p-4 animate-scale-in ${alertTones[tone]}`}
    >
      <div className="mt-0.5 shrink-0">{alertIcons[tone]}</div>
      <div className="min-w-0 flex-1">
        {title && <p className="text-sm font-semibold">{title}</p>}
        {children && (
          <div className="mt-0.5 text-sm leading-6 opacity-90">{children}</div>
        )}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 rounded-md p-1 opacity-60 transition hover:opacity-100"
          aria-label="Cerrar"
        >
          <IconX className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Stat
 * ------------------------------------------------------------------------- */

export function Stat({
  label,
  value,
  sub,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
}) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <div className="mt-1.5 text-sm font-medium text-slate-200">{value}</div>
      {sub && <div className="mt-0.5 text-xs text-slate-500">{sub}</div>}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * AddressChip
 * ------------------------------------------------------------------------- */

export function AddressChip({
  address,
  className = "",
}: {
  address: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const short = `${address.slice(0, 6)}...${address.slice(-4)}`;

  async function copy() {
    if (!navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Sin acceso al portapapeles; se ignora.
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      title={address}
      className={`group inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-xs text-slate-300 transition hover:border-white/20 hover:text-white ${className}`}
    >
      {short}
      {copied ? (
        <IconCheck className="h-3 w-3 text-emerald-400" />
      ) : (
        <IconCopy className="h-3 w-3 text-slate-500 transition group-hover:text-slate-300" />
      )}
    </button>
  );
}

/* ---------------------------------------------------------------------------
 * SectionHeading
 * ------------------------------------------------------------------------- */

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}) {
  return (
    <div
      className={`space-y-2 ${
        align === "center" ? "mx-auto max-w-2xl text-center" : ""
      }`}
    >
      {eyebrow && (
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
          {eyebrow}
        </p>
      )}
      <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
        {title}
      </h2>
      {description && (
        <p className="max-w-2xl text-sm leading-6 text-slate-400">
          {description}
        </p>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * EmptyState
 * ------------------------------------------------------------------------- */

export function EmptyState({
  icon,
  title,
  description,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 px-6 py-14 text-center">
      {icon && <div className="mb-4 text-slate-600">{icon}</div>}
      <p className="text-sm font-semibold text-slate-200">{title}</p>
      {description && (
        <p className="mt-1.5 max-w-sm text-xs leading-5 text-slate-500">
          {description}
        </p>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Step
 * ------------------------------------------------------------------------- */

export function Step({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="group rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 transition-colors hover:border-indigo-400/30 hover:bg-white/[0.04]">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 font-mono text-sm font-bold text-indigo-300 ring-1 ring-inset ring-indigo-400/20 transition-colors group-hover:bg-indigo-500/20">
        {number}
      </div>
      <h3 className="mb-2 text-base font-semibold text-white">{title}</h3>
      <p className="text-sm leading-6 text-slate-400">{description}</p>
    </div>
  );
}
