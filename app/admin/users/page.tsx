import type { Metadata } from "next";
import AdminGate from "../AdminGate";
import UsersPanel from "./UsersPanel";

export const metadata: Metadata = {
  title: "Users | Wimbledon Executive Chauffeurs",
  robots: { index: false, follow: false },
};

export default function UsersPage() {
  return (
    <main className="page-enter">
      <AdminGate>
        <UsersPanel />
      </AdminGate>
    </main>
  );
}
