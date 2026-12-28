"use client";

import { useActionState, useState } from "react";
import { login } from "../lib/actions";

const field = "mt-1 w-full rounded-md border border-stone-400 bg-white px-3 py-2";

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, {});
  // Controlled, so a failed attempt does not clear the email.
  const [email, setEmail] = useState("");

  return (
    <main className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-2xl font-bold">Masuk admin</h1>
      <form action={action} className="mt-6 space-y-4">
        <label className="block">
          Email
          <input
            className={field}
            type="email"
            name="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label className="block">
          Kata sandi
          <input className={field} type="password" name="password" autoComplete="current-password" required />
        </label>
        {state.message && (
          <p role="alert" className="text-red-700">
            {state.message}
          </p>
        )}
        <button className="rounded-md bg-stone-800 px-4 py-2 !text-white disabled:opacity-60" disabled={pending}>
          {pending ? "Memeriksa…" : "Masuk"}
        </button>
      </form>
    </main>
  );
}
