"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { createClient } from "@/lib/supabase/client";
import { AlignedFormField } from "./AlignedFormField";
import { AlertBanner } from "./ui/AlertBanner";
import { Button } from "./ui/Button";

export function LoginForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const supabase = createClient();

    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setMessage({ type: "error", text: error.message });
        setLoading(false);
        return;
      }
      setMessage({
        type: "success",
        text: "Account created! You can log in now.",
      });
      setMode("login");
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      setMessage({ type: "error", text: error.message });
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="card-glass w-full max-w-md"
    >
      <div className="card-body">
        <div role="tablist" className="tabs tabs-boxed bg-base-200/80 mb-4">
          <button
            type="button"
            role="tab"
            className={`tab flex-1 ${mode === "login" ? "tab-active" : ""}`}
            onClick={() => {
              setMode("login");
              setMessage(null);
            }}
          >
            Log in
          </button>
          <button
            type="button"
            role="tab"
            className={`tab flex-1 ${mode === "signup" ? "tab-active" : ""}`}
            onClick={() => {
              setMode("signup");
              setMessage(null);
            }}
          >
            Sign up
          </button>
        </div>

        <h2 className="text-section-title text-center">
          {mode === "login" ? "Welcome back" : "Create your account"}
        </h2>
        <p className="text-center text-sm text-base-content/70 -mt-1 mb-3">
          {mode === "login"
            ? "Log in to track your concert spending and fun."
            : "Sign up to start logging concerts and costs."}
        </p>

        {message && (
          <AlertBanner
            type={message.type}
            message={message.text}
            onDismiss={() => setMessage(null)}
          />
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <AlignedFormField label="Email" htmlFor="email" required>
            <input
              id="email"
              type="email"
              className="input input-bordered input-field"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
              autoComplete="email"
            />
          </AlignedFormField>

          <AlignedFormField label="Password" htmlFor="password" required>
            <input
              id="password"
              type="password"
              className="input input-bordered input-field"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              disabled={loading}
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
            />
          </AlignedFormField>

          <Button
            type="submit"
            loading={loading}
            className="w-full mt-2"
            size="lg"
          >
            {mode === "login" ? "Log in" : "Sign up"}
          </Button>
        </form>
      </div>
    </motion.div>
  );
}
