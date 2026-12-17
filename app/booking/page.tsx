import { redirect } from "next/navigation";

// Online booking isn't offered yet; old links go to the quote request page.
export default function BookingPage() {
  redirect("/quote");
}
