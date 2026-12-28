"use client";

import { useActionState, useState } from "react";
import { login } from "../lib/actions";

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, {});
  // Controlled, so a failed attempt does not clear the email.
  const [email, setEmail] = useState("");

  return (
    <main className="adm adm-login">
      <form action={action}>
        <h1>Masuk admin</h1>
        <label className="adm-label">
          Email
          <input
            className="adm-input"
            type="email"
            name="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label className="adm-label">
          Kata sandi
          <input className="adm-input" type="password" name="password" autoComplete="current-password" required />
        </label>
        {state.message && (
          <p role="alert" className="adm-problem">
            {state.message}
          </p>
        )}
        <button className="adm-btn is-primary" disabled={pending}>
          {pending ? "Memeriksa…" : "Masuk"}
        </button>
      </form>
    </main>
  );
}
