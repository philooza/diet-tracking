"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const [message, setMessage] = useState("");

  async function signIn() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseAnon) {
      setMessage("Supabase is not configured yet. Create a Supabase project and add env vars.");
      return;
    }
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) setMessage(error.message);
  }

  return (
    <main className="min-h-screen bg-stone-950 text-stone-50 flex items-center justify-center p-6">
      <section className="w-full max-w-md rounded-3xl border border-lime-300/20 bg-stone-900 p-8 shadow-2xl">
        <p className="text-sm uppercase tracking-[0.3em] text-lime-300">Diet Tracking</p>
        <h1 className="mt-3 text-3xl font-semibold">Sign in</h1>
        <p className="mt-3 text-stone-300">Google sign-in is handled by Supabase Auth. Once configured, your meals and body readings stay tied to your account.</p>
        <Button className="mt-6 w-full" onClick={signIn}>Continue with Google</Button>
        {message && <p className="mt-4 rounded-xl bg-amber-400/10 p-3 text-sm text-amber-200">{message}</p>}
      </section>
    </main>
  );
}
