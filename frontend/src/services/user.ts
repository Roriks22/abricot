import type { AuthResponse, User } from "@/types/auth";

type UserSearchResponse = {
  success: boolean;
  message: string;
  data: { users: User[] };
};

export async function updateCurrentUserProfile(
  profile: { name: string; email: string },
): Promise<AuthResponse> {
  const response = await fetch("/api/auth/profile", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(profile),
  });
  const data: AuthResponse = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur lors de la mise à jour du profil.");
  }

  return data;
}

export async function updateCurrentUserPassword(
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const response = await fetch("/api/auth/password", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  const data: { message?: string } = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur lors de la mise à jour du mot de passe.");
  }
}

export async function searchUsers(query: string): Promise<User[]> {
  const response = await fetch(
    `/api/users/search?query=${encodeURIComponent(query)}`,
    { cache: "no-store" },
  );
  const data: UserSearchResponse = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur lors de la recherche d’utilisateurs.");
  }

  return data.data.users;
}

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
