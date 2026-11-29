export type ModelId =
  | 'va-3.7-sonnet'
  | 'va-3.5-sonnet'
  | 'va-3-opus'
  | 'va-3.5-haiku';

export interface ModelInfo {
  id: ModelId;
  name: string;
  badge: string;
  description: string;
  contextWindow: string;
  supportsThinking: boolean;
  category: 'flagship' | 'fast' | 'reasoning';
}

export interface Attachment {
  id: string;
  name: string;
  size: number;
  type: string;
  dataUrl?: string;
  textContent?: string;
}

export type ArtifactType =
  | 'application/vnd.ant.code'
  | 'text/html'
  | 'image/svg+xml'
  | 'text/markdown'
  | 'application/vnd.ant.mermaid';

export interface Artifact {
  identifier: string;
  title: string;
  type: ArtifactType;
  language?: string;
  content: string;
  version: number;
  createdAt: number;
}

export interface SearchSource {
  title: string;
  uri: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  thought?: string;
  thoughtDurationSeconds?: number;
  attachments?: Attachment[];
  model?: ModelId;
  timestamp: number;
  artifacts?: Artifact[];
  sources?: SearchSource[];
}

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  model: ModelId;
  projectId?: string;
  isPinned?: boolean;
}

export interface ProjectFile {
  id: string;
  name: string;
  size: number;
  content: string;
  addedAt: number;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  customInstructions: string;
  files: ProjectFile[];
  createdAt: number;
  color: string;
}

export interface UserSettings {
  userName: string;
  userEmail: string;
  theme: 'light' | 'dark' | 'system';
  customInstructions: string;
  defaultModel: ModelId;
  enableThinkingDefault: boolean;
  autoOpenArtifacts: boolean;
  fontSize: 'sm' | 'md' | 'lg';
}
