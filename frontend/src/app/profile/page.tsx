"use client";

import { useEffect, useState, type FormEvent } from "react";
import DashboardNavigation from "@/components/Dashboard/DashboardNavigation";
import {
  getCurrentUser,
  getUserDisplayName,
  updateCurrentUserPassword,
  updateCurrentUserProfile,
} from "@/services/user";
import type { User } from "@/types/auth";
import style from "./Profile.module.scss";

function splitName(name: string | null) {
  const [firstName = "", ...lastNameParts] = name?.trim().split(/\s+/) ?? [];
  return { firstName, lastName: lastNameParts.join(" ") };
}

function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    getCurrentUser()
      .then((currentUser) => {
        setUser(currentUser);
        const name = splitName(currentUser.name);
        setFirstName(name.firstName);
        setLastName(name.lastName);
        setEmail(currentUser.email);
      })
      .catch((loadError: unknown) => {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Impossible de charger votre profil.",
        );
      })
      .finally(() => setIsLoading(false));
  }, []);

  /** Modifie d’abord le mot de passe, puis le profil, en signalant les succès partiels. */
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsSubmitting(true);

    let passwordWasUpdated = false;

    try {
      if (newPassword) {
        await updateCurrentUserPassword(currentPassword, newPassword);
        passwordWasUpdated = true;
      }

      const result = await updateCurrentUserProfile({
        name: `${firstName.trim()} ${lastName.trim()}`.trim(),
        email: email.trim(),
      });
      setUser(result.data.user);

      const updatedName = splitName(result.data.user.name);
      setFirstName(updatedName.firstName);
      setLastName(updatedName.lastName);
      setEmail(result.data.user.email);
      setNewPassword("");
      setCurrentPassword("");
      setSuccess("Vos informations ont été mises à jour.");
    } catch (saveError) {
      const message =
        saveError instanceof Error
          ? saveError.message
          : "Impossible de mettre à jour vos informations.";
      setError(
        passwordWasUpdated
          ? `Le mot de passe a été modifié, mais le profil n’a pas pu être enregistré. ${message}`
          : message,
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const canSubmit =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    email.trim().length > 0 &&
    (!newPassword || currentPassword.length > 0);

  return (
    <main className={style.page}>
      <DashboardNavigation activePage="profile" />

      <div className={style.content}>
        {isLoading && (
          <p className={style.message} role="status">
            Chargement de votre profil...
          </p>
        )}

        {!isLoading && error && !user && (
          <p className={`${style.message} ${style.error}`} role="alert">
            {error}
          </p>
        )}

        {!isLoading && user && (
          <section className={style.profileCard} aria-labelledby="profile-title">
            <header className={style.profileHeader}>
              <h1 id="profile-title">Mon compte</h1>
              <p>{getUserDisplayName(user)}</p>
            </header>

            <form className={style.form} onSubmit={handleSubmit}>
              <label>
                Nom
                <input
                  type="text"
                  name="lastName"
                  autoComplete="family-name"
                  required
                  maxLength={100}
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                />
              </label>

              <label>
                Prénom
                <input
                  type="text"
                  name="firstName"
                  autoComplete="given-name"
                  required
                  maxLength={100}
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                />
              </label>

              <label>
                Email
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>

              <label>
                Mot de passe
                <input
                  type="password"
                  name="newPassword"
                  autoComplete="new-password"
                  minLength={8}
                  placeholder="••••••••••"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                />
              </label>

              {newPassword && (
                <label>
                  Mot de passe actuel
                  <input
                    type="password"
                    name="currentPassword"
                    autoComplete="current-password"
                    required
                    value={currentPassword}
                    onChange={(event) =>
                      setCurrentPassword(event.target.value)
                    }
                  />
                </label>
              )}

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

              <button
                type="submit"
                className={style.submitButton}
                disabled={!canSubmit || isSubmitting}
              >
                {isSubmitting
                  ? "Enregistrement..."
                  : "Modifier les informations"}
              </button>
            </form>
          </section>
        )}
      </div>

      <footer className={style.footer}>
        <span className={style.footerBrand}>ABRICOT</span>
        <span>Abricot 2025</span>
      </footer>
    </main>
  );
}

export default ProfilePage;
