import { Artifact, ArtifactType } from '../types';

export interface ParsedMessageResult {
  displayText: string;
  artifacts: Artifact[];
  activeArtifact?: Artifact;
}

/**
 * Parses <antArtifact ...>...</antArtifact> tags from message content.
 * Handles both complete tags and streaming in-progress tags.
 */
export function parseArtifactsFromContent(
  content: string,
  existingArtifacts: Artifact[] = []
): ParsedMessageResult {
  const artifacts: Artifact[] = [...existingArtifacts];
  const artifactRegex = /<antArtifact\s+([^>]+)>([\s\S]*?)(?:<\/antArtifact>|$)/g;

  let match: RegExpExecArray | null;
  let cleanedText = content;
  const replacedRanges: Array<{ start: number; end: number; artifact: Artifact }> = [];

  while ((match = artifactRegex.exec(content)) !== null) {
    const fullTag = match[0];
    const attributesString = match[1];
    const artifactBody = match[2];

    const identifierMatch = attributesString.match(/identifier=["']([^"']+)["']/i);
    const typeMatch = attributesString.match(/type=["']([^"']+)["']/i);
    const titleMatch = attributesString.match(/title=["']([^"']+)["']/i);
    const languageMatch = attributesString.match(/language=["']([^"']+)["']/i);

    const identifier = identifierMatch ? identifierMatch[1] : `artifact-${Date.now()}`;
    const type = (typeMatch ? typeMatch[1] : 'application/vnd.ant.code') as ArtifactType;
    const title = titleMatch ? titleMatch[1] : 'Interactive Artifact';
    const language = languageMatch ? languageMatch[1] : undefined;

    // Check versioning if this identifier already exists in chat
    const existingIndex = artifacts.findIndex((a) => a.identifier === identifier);
    const version = existingIndex >= 0 ? artifacts[existingIndex].version + 1 : 1;

    const artifact: Artifact = {
      identifier,
      title,
      type,
      language,
      content: artifactBody.trim(),
      version,
      createdAt: Date.now(),
    };

    if (existingIndex >= 0) {
      artifacts[existingIndex] = artifact;
    } else {
      artifacts.push(artifact);
    }

    replacedRanges.push({
      start: match.index,
      end: match.index + fullTag.length,
      artifact,
    });
  }

  // Replace each <antArtifact>...</antArtifact> in displayText with a clean reference marker
  // so the user sees a pristine message and a clickable artifact card
  let offset = 0;
  for (const range of replacedRanges) {
    const marker = `\n\n[Artifact: ${range.artifact.title} (${range.artifact.identifier})]\n\n`;
    const before = cleanedText.slice(0, range.start - offset);
    const after = cleanedText.slice(range.end - offset);
    cleanedText = before + marker + after;
    offset += (range.end - range.start) - marker.length;
  }

  return {
    displayText: cleanedText.trim(),
    artifacts,
    activeArtifact: artifacts.length > 0 ? artifacts[artifacts.length - 1] : undefined,
  };
}

/**
 * Returns a human-friendly label and icon name for artifact types
 */
export function getArtifactTypeLabel(type: ArtifactType, language?: string): string {
  switch (type) {
    case 'text/html':
      return 'Web Application';
    case 'image/svg+xml':
      return 'Vector Graphic (SVG)';
    case 'text/markdown':
      return 'Document';
    case 'application/vnd.ant.mermaid':
      return 'Architecture Diagram';
    case 'application/vnd.ant.code':
    default:
      return language ? `${language.toUpperCase()} Code` : 'Code Snippet';
  }
}

/**
 * Default file extension for download based on artifact type
 */
export function getArtifactExtension(type: ArtifactType, language?: string): string {
  if (type === 'text/html') return 'html';
  if (type === 'image/svg+xml') return 'svg';
  if (type === 'text/markdown') return 'md';
  if (type === 'application/vnd.ant.mermaid') return 'mermaid';

  switch (language?.toLowerCase()) {
    case 'typescript':
    case 'ts':
      return 'ts';
    case 'tsx':
      return 'tsx';
    case 'javascript':
    case 'js':
      return 'js';
    case 'jsx':
      return 'jsx';
    case 'python':
    case 'py':
      return 'py';
    case 'css':
      return 'css';
    case 'json':
      return 'json';
    case 'sql':
      return 'sql';
    default:
      return 'txt';
  }
}
