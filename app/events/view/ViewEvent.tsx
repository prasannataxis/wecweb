"use client";
import { useSearchParams } from "next/navigation";
import EventDetail from "../EventDetail";

export default function ViewEvent() {
  return <EventDetail slug={useSearchParams().get("e") ?? ""} />;
}
