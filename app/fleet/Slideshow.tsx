"use client";
import { useEffect, useState } from "react";
import { Photo } from "./vehicles";
import { VehiclePhoto } from "./VehicleProvider";

export default function Slideshow({ photos, alt, seconds = 4, offset = 0, fade = 1, zoom = true, className = "" }: {
  photos: Photo[]; alt: string; seconds?: number; offset?: number; fade?: number; zoom?: boolean; className?: string;
}) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (photos.length < 2) return;
    let t: ReturnType<typeof setInterval>;
    const start = setTimeout(() => {
      setI((c) => (c + 1) % photos.length);
      t = setInterval(() => setI((c) => (c + 1) % photos.length), seconds * 1000);
    }, offset);
    return () => { clearTimeout(start); clearInterval(t); };
  }, [photos.length, seconds, offset]);

  return (
    <div className={`relative overflow-hidden bg-luxury-dark ${className}`}>
      {photos.map((p, n) => (
        <VehiclePhoto
          key={p.src}
          src={p.src}
          alt={n === i ? alt : ""}
          className="absolute inset-0 w-full h-full object-cover"
          style={{
            opacity: n === i % photos.length ? 1 : 0,
            transform: zoom && n === i ? "scale(1.06)" : "scale(1)",
            transition: `opacity ${fade}s ease-in-out${zoom ? ", transform 6s ease-out" : ""}`,
          }}
        />
      ))}
    </div>
  );
}
