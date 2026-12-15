"use client";

import { useState } from "react";
import Image from "next/image";
import heroConnexion from "../../assets/images/hero_connexion.jpg";
import heroInscription from "../../assets/images/hero_inscription.jpg";
import logo from "../../assets/images/logo-abricot.png";
import style from "./AuthPage.module.scss";

type AuthMode = "login" | "register";

function AuthPage() {
  const [authMode, setAuthMode] = useState<AuthMode>("login");

  const isRegister = authMode === "register";

  return (
    <main className={style.page}>
      <header className={style.header}>
        <Image
          src={logo}
          width={252.57}
          height={32.17}
          alt="Abricot"
          className={style.logo}
        />
      </header>
      <section className={style.formPanel}>
        <div className={style.content}>
          <h1 className={style.title}>
            {isRegister ? "Inscription" : "Connexion"}
          </h1>

          <form className={style.form}>
            <div className={style.group}>
              <label htmlFor="email">Email</label>
              <input type="email" id="email" name="email" required />
            </div>

            <div className={style.group}>
              <label htmlFor="password">Mot de passe</label>
              <input type="password" id="password" name="password" required />
            </div>

            <button type="submit" className={style.submit}>
              {isRegister ? "S'inscrire" : "Se connecter"}
            </button>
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
      {isRegister ? (
        <section className={style.visual}>
          <Image src={heroInscription} alt="" />
        </section>
      ) : (
        <section className={style.visual}>
          <Image src={heroConnexion} alt="" />
        </section>
      )}
    </main>
  );
}

export default AuthPage;
