"use client";

import { SignIn, SignUp } from "@clerk/nextjs";
import { useState } from "react";

const appearance = {
  variables: {
    colorBackground: "transparent",
    colorForeground: "#f5f5f7",
    colorMutedForeground: "#a1a1aa",
    colorInput: "#1c1c1f",
    colorInputForeground: "#f5f5f7",
    colorPrimary: "#ffffff",
    colorPrimaryForeground: "#0a0a0a",
    colorNeutral: "#ffffff",
    colorBorder: "#2e2e33",
    colorDanger: "#f87171",
    borderRadius: "10px",
    fontFamily: "var(--font-geist-sans), Arial, sans-serif",
  },
  elements: {
    rootBox: "auth-clerk-root",
    cardBox: "auth-clerk-cardbox",
    card: "auth-clerk-card",
    header: "auth-clerk-hidden",
    footer: "auth-clerk-hidden",
    main: "auth-clerk-main",
    socialButtonsRoot: "auth-clerk-social-root",
    socialButtons: "auth-clerk-social-root",
    socialButtonsBlockButton: "auth-clerk-social",
    dividerLine: "auth-clerk-divider",
    formFieldInput: "auth-clerk-input",
    formButtonPrimary: "auth-clerk-primary",
  },
};

const steps = ["Бүртгэлээ үүсгэх", "Дуртай кинонуудаа сонгох", "Үзэх жагсаалтаа хөтлөх"];

export function ProfilePicker() {
  const [mode, setMode] = useState<"sign-up" | "sign-in">("sign-up");
  const signUp = mode === "sign-up";

  return (
    <main className="auth-screen">
      <section className="auth-hero" aria-hidden="true">
        <div className="auth-hero-content">
          <p className="auth-brand"><span className="auth-brand-mark" />TV Tracker</p>
          <h2>Бидэнтэй нэгдээрэй</h2>
          <p className="auth-hero-copy">Хэдхэн алхмаар бүртгүүлээд киноны сангаа ашиглаарай.</p>
          <ol className="auth-steps">
            {steps.map((step, index) => (
              <li key={step} className={index === 0 ? "is-active" : undefined}>
                <span>{index + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="auth-panel" aria-labelledby="auth-title">
        <div className="auth-panel-inner">
          <header className="auth-header">
            <h1 id="auth-title">{signUp ? "Бүртгэл үүсгэх" : "Нэвтрэх"}</h1>
            <p>{signUp ? "Бүртгэл үүсгэхийн тулд мэдээллээ оруулна уу." : "Тавтай морил! Бүртгэлээрээ нэвтэрнэ үү."}</p>
          </header>

          {signUp
            ? <SignUp routing="hash" appearance={appearance} />
            : <SignIn routing="hash" appearance={appearance} />}

          <p className="auth-switch">
            {signUp ? "Бүртгэлтэй юу? " : "Бүртгэлгүй юу? "}
            <button type="button" onClick={() => setMode(signUp ? "sign-in" : "sign-up")}>
              {signUp ? "Нэвтрэх" : "Бүртгүүлэх"}
            </button>
          </p>
        </div>
      </section>
    </main>
  );
}
