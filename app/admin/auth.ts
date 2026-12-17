import { supabase } from "../lib/supabase";

export type AdminUser = { id: string; email: string; role: "owner" | "editor" };

/** Signs in with Supabase Auth and returns the staff profile, or null if credentials/profile are invalid. */
export async function signIn(email: string, password: string): Promise<AdminUser | null> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) return null;
  const user = await readUser();
  if (!user) {
    await supabase.auth.signOut();
    return null;
  }
  await supabase.rpc("touch_login");
  return user;
}

/** Current signed-in active staff member (from the persisted session), or null. */
export async function readUser(): Promise<AdminUser | null> {
  const { data } = await supabase.auth.getSession();
  const uid = data.session?.user.id;
  if (!uid) return null;
  const { data: p } = await supabase.from("profiles").select("id,email,role,active").eq("id", uid).maybeSingle();
  if (!p || !p.active) return null;
  return { id: p.id, email: p.email, role: p.role };
}

export async function signOut() {
  await supabase.auth.signOut();
}

/** Access token for calling the /api/admin/* Pages Functions. */
export async function accessToken() {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? "";
}
