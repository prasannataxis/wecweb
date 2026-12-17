"use client";
import { useBusiness } from "../theme/SettingsProvider";

/** PCO operator licence line; renders nothing if the admin has left it blank. */
export default function LicenceNote({ className = "" }: { className?: string }) {
  const { pcoLicense, companyName } = useBusiness();
  if (!pcoLicense) return null;
  return (
    <p className={`text-sm text-luxury-muted font-sans ${className}`}>
      <span className="text-gold font-semibold">Licensed</span> · {companyName} · {pcoLicense}
    </p>
  );
}
