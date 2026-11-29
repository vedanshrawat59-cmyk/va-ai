import { Chat, Project, UserSettings } from '../types';
import { DEFAULT_USER_SETTINGS, INITIAL_PROJECTS, SEED_CHAT } from './constants';

const CHATS_STORAGE_KEY = 'va_ai_chats_v1';
const PROJECTS_STORAGE_KEY = 'va_ai_projects_v1';
const SETTINGS_STORAGE_KEY = 'va_ai_settings_v1';
const ACTIVE_CHAT_KEY = 'va_ai_active_chat_id';

export function loadChats(): Chat[] {
  try {
    const raw = localStorage.getItem(CHATS_STORAGE_KEY);
    if (!raw) {
      const initial = [SEED_CHAT];
      saveChats(initial);
      return initial;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [SEED_CHAT];
  } catch (e) {
    console.error('Failed to load chats from localStorage:', e);
    return [SEED_CHAT];
  }
}

export function saveChats(chats: Chat[]): void {
  try {
    localStorage.setItem(CHATS_STORAGE_KEY, JSON.stringify(chats));
  } catch (e) {
    console.error('Failed to save chats to localStorage:', e);
  }
}

export function loadProjects(): Project[] {
  try {
    const raw = localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (!raw) {
      saveProjects(INITIAL_PROJECTS);
      return INITIAL_PROJECTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_PROJECTS;
  } catch (e) {
    console.error('Failed to load projects from localStorage:', e);
    return INITIAL_PROJECTS;
  }
}

export function saveProjects(projects: Project[]): void {
  try {
    localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
  } catch (e) {
    console.error('Failed to save projects to localStorage:', e);
  }
}

export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      saveSettings(DEFAULT_USER_SETTINGS);
      return DEFAULT_USER_SETTINGS;
    }
    return { ...DEFAULT_USER_SETTINGS, ...JSON.parse(raw) };
  } catch (e) {
    console.error('Failed to load settings from localStorage:', e);
    return DEFAULT_USER_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings to localStorage:', e);
  }
}

export function getActiveChatId(): string {
  return localStorage.getItem(ACTIVE_CHAT_KEY) || SEED_CHAT.id;
}

export function setActiveChatId(id: string): void {
  localStorage.setItem(ACTIVE_CHAT_KEY, id);
}
