
import { UserProfile } from "../types";

const STORAGE_KEY = "mosque_builder_profiles";

export const getProfiles = (): Record<string, UserProfile> => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return {};
  try {
    return JSON.parse(data);
  } catch {
    return {};
  }
};

export const getLeaderboard = (): UserProfile[] => {
  const profiles = Object.values(getProfiles());
  return profiles
    .sort((a, b) => b.highScore - a.highScore || b.maxProgress - a.maxProgress)
    .slice(0, 5);
};

export const getProfile = (name: string): UserProfile | null => {
  const profiles = getProfiles();
  return profiles[name.toLowerCase()] || null;
};

export const saveProfile = (profile: UserProfile): void => {
  const profiles = getProfiles();
  profiles[profile.name.toLowerCase()] = profile;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
};

export const updateStats = (name: string, score: number, progress: number): UserProfile => {
  const existing = getProfile(name);
  const newProfile: UserProfile = {
    name,
    highScore: Math.max(existing?.highScore || 0, score),
    maxProgress: Math.max(existing?.maxProgress || 0, progress),
    gamesPlayed: (existing?.gamesPlayed || 0) + 1,
  };
  saveProfile(newProfile);
  return newProfile;
};
