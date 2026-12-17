"use client";
import { useSearchParams } from "next/navigation";
import EventEditor from "../../EventEditor";

export default function EventEditorLoader() {
  return <EventEditor slug={useSearchParams().get("e") ?? ""} />;
}
