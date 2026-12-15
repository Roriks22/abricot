"use client";

import { useState } from "react";
import Image from "next/image";
import heroConnexion from "../../assets/images/hero_connexion.jpg";
import heroInscription from "../../assets/images/hero_inscription.jpg";
import logo from "../../assets/images/logo-abricot.png";
import "./AuthPage.scss";

type AuthMode = "login" | "register";

function AuthPage() {
  const [authMode, setAuthMode] = useState<AuthMode>("login");

  const isRegister = authMode === "register";

  return (
    <main className="auth-page">
      <section className="auth-page__form">
        <div className="auth-page__content">
          <Image src={logo} alt="Abricot" className="auth-page__logo" />

          <h1>{isRegister ? "Inscription" : "Connexion"}</h1>

          <form className="auth-form">
            <div className="auth-form__group">
              <label htmlFor="email">Email</label>
              <input type="email" id="email" name="email" required />
            </div>

            <div className="auth-form__group">
              <label htmlFor="password">Mot de passe</label>
              <input type="password" id="password" name="password" required />
            </div>

            <button type="submit" className="auth-form__submit">
              {isRegister ? "S'inscrire" : "Se connecter"}
            </button>
            {!isRegister && (
              <a href="#" className="auth-form__forgot">
                Mot de passe oublié ?
              </a>
            )}
          </form>

          <p className="auth-page__switch">
            {isRegister ? "Déjà inscrit ?" : "Pas encore de compte ?"}
            <button
              type="button"
              onClick={() => setAuthMode(isRegister ? "login" : "register")}
            >
              {isRegister ? "Se connecter" : "Créer un compte"}
            </button>
          </p>
        </div>
      </section>
      {isRegister ? (
        <section className="auth-page__visual">
          <Image src={heroInscription} alt="" />
        </section>
      ) : (
        <section className="auth-page__visual">
          <Image src={heroConnexion} alt="" />
        </section>
      )}
    </main>
  );
}

export default AuthPage;
