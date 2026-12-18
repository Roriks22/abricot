"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import heroConnexion from "../../assets/images/hero_connexion.jpg";
import heroInscription from "../../assets/images/hero_inscription.jpg";
import logo from "../../assets/images/logo-abricot.png";
import style from "./AuthPage.module.scss";
import type { FormEvent } from "react";
import { login, register } from "@/services/auth";

type AuthMode = "login" | "register";

function AuthPage() {
  const router = useRouter();
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const isRegister = authMode === "register";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    const formData = new FormData(event.currentTarget);

    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    try {
      const result = isRegister
        ? await register({ email, password })
        : await login({ email, password });

      if (!isRegister) {
        router.replace("/dashboard");
        return;
      }

      setSuccess(result.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={style.page}>
      <header className={style.header}>
        <Image
          src={logo}
          width={252.57}
          height={32.17}
          preload
          alt="Abricot"
          className={style.logo}
        />
      </header>
      <section className={style.formPanel}>
        <div className={style.content}>
          <h1 className={style.title}>
            {isRegister ? "Inscription" : "Connexion"}
          </h1>

          <form className={style.form} onSubmit={handleSubmit}>
            <div className={style.group}>
              <label htmlFor="email">Email</label>
              <input type="email" id="email" name="email" required />
            </div>

            <div className={style.group}>
              <label htmlFor="password">Mot de passe</label>
              <input type="password" id="password" name="password" required />
            </div>

            <button type="submit" className={style.submit} disabled={loading}>
              {loading
                ? "Chargement..."
                : isRegister
                  ? "S'inscrire"
                  : "Se connecter"}
            </button>
            {error && (
              <p className={style.error} role="alert">
                {error}
              </p>
            )}
            {success && (
              <p className={style.success} role="status">
                {success}
              </p>
            )}
            {!isRegister && (
              <a href="#" className={style.forgot}>
                Mot de passe oublié ?
              </a>
            )}
          </form>

          <p className={style.switch}>
            {isRegister ? "Déjà inscrit ?" : "Pas encore de compte ?"}
            <button
              type="button"
              className={style.switchButton}
              onClick={() => setAuthMode(isRegister ? "login" : "register")}
            >
              {isRegister ? "Se connecter" : "Créer un compte"}
            </button>
          </p>
        </div>
      </section>
      <section className={style.visual}>
        <Image
          src={isRegister ? heroInscription : heroConnexion}
          alt=""
          fill
          preload
          sizes="50vw"
        />
      </section>
    </main>
  );
}

export default AuthPage;
