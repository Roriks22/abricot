import type { AuthResponse, User } from "@/types/auth";

export async function getCurrentUser(): Promise<User> {
  const response = await fetch("/api/auth/profile", {
    cache: "no-store",
  });
  const data: AuthResponse = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur lors de la récupération du profil.");
  }

  return data.data.user;
}

export function getUserDisplayName(user: User) {
  return user.name?.trim() || user.email;
}

export function getUserInitials(user: User) {
  return getUserDisplayName(user)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase() || "?";
}
