// Uploaded photos live in the public Supabase Storage bucket "site-media" and are referenced
// by their full public URL. Legacy "idb:<id>" refs (this browser's old IndexedDB) still load.
import { backendEnabled, supabase } from "../lib/supabase";

const DB = "wl-vehicle-photos";
const STORE = "photos";
const BUCKET = "site-media";
const MAX_W = 1600;

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function resize(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, MAX_W / bmp.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("resize failed"))), "image/jpeg", 0.85)
  );
}

export async function uploadBlob(blob: Blob): Promise<string> {
  if (!backendEnabled) throw new Error("Backend is not configured");
  const path = `photos/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const up = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
  if (up.error) throw new Error(up.error.message);
  const { error } = await supabase.from("media").insert({ path });
  if (error) throw new Error(error.message);
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

export async function savePhoto(file: File): Promise<string> {
  return uploadBlob(await resize(file));
}

/** Loads a legacy "idb:<id>" photo from this browser's IndexedDB. */
export async function loadPhoto(ref: string): Promise<Blob | undefined> {
  return tx<Blob | undefined>("readonly", (s) => s.get(ref.slice(4)));
}

const storagePath = (ref: string) => {
  const m = ref.match(new RegExp(`/storage/v1/object/public/${BUCKET}/(.+)$`));
  return m ? decodeURIComponent(m[1]) : null;
};

export async function deletePhoto(ref: string) {
  const path = storagePath(ref);
  if (!path || !backendEnabled) return;
  await supabase.storage.from(BUCKET).remove([path]);
  await supabase.from("media").delete().eq("path", path);
}

// Deletes are held back until the admin presses Save, so Discard can bring the photo back.
const pending: Record<string, Set<string>> = {};
export function queueDelete(owner: string, ref: string) {
  if (storagePath(ref)) (pending[owner] ??= new Set()).add(ref);
}
export async function flushDeletes(owner: string) {
  const refs = Array.from(pending[owner] ?? []);
  delete pending[owner];
  for (const r of refs) await deletePhoto(r).catch(() => {});
}
export function clearDeletes(owner: string) {
  delete pending[owner];
}
