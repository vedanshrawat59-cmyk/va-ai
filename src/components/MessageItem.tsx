import React, { useState } from 'react';
import {
  Brain,
  ChevronDown,
  ChevronRight,
  Copy,
  Check,
  RotateCcw,
  Volume2,
  VolumeX,
  ThumbsUp,
  ThumbsDown,
  Code2,
  ExternalLink,
  Edit2,
  FileCode,
  Globe,
  FileText,
} from 'lucide-react';
import { Message, Artifact } from '../types';
import { getArtifactTypeLabel } from '../utils/artifactParser';
import { speakText, stopSpeech, isSpeaking } from '../utils/speech';

interface MessageItemProps {
  message: Message;
  isLastAssistant: boolean;
  onRetry?: () => void;
  onEdit?: (messageId: string, newContent: string) => void;
  onOpenArtifact: (artifact: Artifact) => void;
}

export const MessageItem: React.FC<MessageItemProps> = ({
  message,
  isLastAssistant,
  onRetry,
  onEdit,
  onOpenArtifact,
}) => {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);
  const [thoughtExpanded, setThoughtExpanded] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleSpeak = () => {
    if (speaking) {
      stopSpeech();
      setSpeaking(false);
    } else {
      setSpeaking(true);
      const started = speakText(
        message.content,
        () => setSpeaking(false),
        () => setSpeaking(false)
      );
      if (!started) setSpeaking(false);
    }
  };

  const handleSaveEdit = () => {
    if (editContent.trim() && onEdit) {
      onEdit(message.id, editContent.trim());
    }
    setIsEditing(false);
  };

  // Render markdown content safely with support for code blocks, tables, bold, quotes
  const renderFormattedContent = (content: string) => {
    // Hide raw <antArtifact> tags in the chat stream, as they are rendered via interactive Artifact cards
    const cleanedContent = content.replace(/<antArtifact[\s\S]*?(?:<\/antArtifact>|$)/g, '');

    const lines = cleanedContent.split('\n');
    const elements: React.ReactNode[] = [];
    let inCodeBlock = false;
    let codeLanguage = '';
    let codeLines: string[] = [];

    lines.forEach((line, index) => {
      // Code block start/end
      if (line.trim().startsWith('```')) {
        if (!inCodeBlock) {
          inCodeBlock = true;
          codeLanguage = line.trim().slice(3).trim();
          codeLines = [];
        } else {
          inCodeBlock = false;
          const codeString = codeLines.join('\n');
          elements.push(
            <div
              key={`code-${index}`}
              className="my-3 rounded-xl overflow-hidden border border-[#E3DFD8] dark:border-[#332F2A] bg-[#221F1C] text-[#E8E6E3] font-mono text-xs shadow-xs"
            >
              <div className="flex items-center justify-between px-3 py-1.5 bg-[#181614] border-b border-[#2C2825] text-xs text-[#9E978F]">
                <span>{codeLanguage || 'code'}</span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(codeString);
                  }}
                  className="flex items-center gap-1 hover:text-white transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </button>
              </div>
              <pre className="p-3 overflow-x-auto text-xs leading-relaxed">
                <code>{codeString}</code>
              </pre>
            </div>
          );
        }
        return;
      }

      if (inCodeBlock) {
        codeLines.push(line);
        return;
      }

      // Headers
      if (line.startsWith('### ')) {
        elements.push(
          <h3 key={index} className="font-serif font-bold text-base mt-4 mb-2 text-[#1F1E1D] dark:text-[#FAF8F5]">
            {line.replace('### ', '')}
          </h3>
        );
      } else if (line.startsWith('## ')) {
        elements.push(
          <h2 key={index} className="font-serif font-bold text-lg mt-5 mb-2 text-[#1F1E1D] dark:text-[#FAF8F5]">
            {line.replace('## ', '')}
          </h2>
        );
      } else if (line.startsWith('# ')) {
        elements.push(
          <h1 key={index} className="font-serif font-bold text-xl mt-6 mb-3 text-[#1F1E1D] dark:text-[#FAF8F5]">
            {line.replace('# ', '')}
          </h1>
        );
      } else if (line.startsWith('> ')) {
        elements.push(
          <blockquote key={index} className="border-l-3 border-[#D97746] pl-3 py-1 my-2 text-[#6B655F] dark:text-[#A8A199] italic">
            {line.replace('> ', '')}
          </blockquote>
        );
      } else if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        elements.push(
          <li key={index} className="ml-5 list-disc my-1 text-[#2C2825] dark:text-[#DCD7D0] leading-relaxed">
            {renderInlineMarkdown(line.trim().slice(2))}
          </li>
        );
      } else if (/^\d+\.\s/.test(line.trim())) {
        elements.push(
          <li key={index} className="ml-5 list-decimal my-1 text-[#2C2825] dark:text-[#DCD7D0] leading-relaxed">
            {renderInlineMarkdown(line.trim().replace(/^\d+\.\s/, ''))}
          </li>
        );
      } else if (line.trim() === '') {
        elements.push(<div key={index} className="h-2" />);
      } else {
        elements.push(
          <p key={index} className="my-1.5 text-[#2C2825] dark:text-[#DCD7D0] leading-relaxed font-sans">
            {renderInlineMarkdown(line)}
          </p>
        );
      }
    });

    return elements;
  };

  // Helper to render inline markdown like bold, code, links
  const renderInlineMarkdown = (text: string) => {
    const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code
            key={i}
            className="px-1.5 py-0.5 rounded text-xs font-mono bg-[#EFECE6] dark:bg-[#2B2723] text-[#C35C2B] dark:text-[#E28859]"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-semibold text-[#1F1E1D] dark:text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  return (
    <div
      className={`group w-full max-w-3xl mx-auto px-4 py-4 transition-colors ${
        isUser ? 'flex justify-end' : ''
      }`}
    >
      {isUser ? (
        /* USER MESSAGE */
        <div className="max-w-[85%] space-y-2">
          {/* Attached Files Pill */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="flex flex-wrap justify-end gap-2">
              {message.attachments.map((att) => (
                <div
                  key={att.id}
                  className="flex items-center gap-2 p-1.5 pr-2.5 rounded-xl bg-[#FAF8F5] dark:bg-[#201D1A] border border-[#E3DFD8] dark:border-[#332F2A] text-xs shadow-xs"
                >
                  {att.dataUrl ? (
                    <img
                      src={att.dataUrl}
                      alt={att.name}
                      className="w-7 h-7 rounded-lg object-cover"
                    />
                  ) : (
                    <FileText className="w-4 h-4 text-[#D97746]" />
                  )}
                  <div className="text-left">
                    <div className="font-medium text-[#1F1E1D] dark:text-[#FAF8F5] truncate max-w-[120px]">
                      {att.name}
                    </div>
                    <div className="text-[10px] text-[#8A847C]">
                      {Math.round(att.size / 1024)} KB
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* User Text Bubble */}
          <div className="relative rounded-2xl rounded-tr-sm bg-[#EFECE6] dark:bg-[#2A2623] px-4 py-3 text-sm text-[#1F1E1D] dark:text-[#FAF8F5] shadow-xs">
            {isEditing ? (
              <div className="space-y-2">
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full bg-white dark:bg-[#1E1B18] border border-[#D97746] rounded-xl p-2 text-sm outline-none text-[#1F1E1D] dark:text-white"
                  rows={3}
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-2.5 py-1 text-xs text-[#8A847C] hover:text-[#1F1E1D]"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    className="px-3 py-1 text-xs rounded-lg bg-[#D97746] text-white font-medium"
                  >
                    Save & Submit
                  </button>
                </div>
              </div>
            ) : (
              <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
            )}

            {/* Hover Edit & Copy Actions */}
            {!isEditing && (
              <div className="absolute right-2 -bottom-6 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-[#FAF8F5] dark:bg-[#1E1B18] px-1.5 py-0.5 rounded-lg border border-[#E3DFD8] dark:border-[#38332D] shadow-xs">
                <button
                  onClick={() => setIsEditing(true)}
                  className="p-1 text-[#8A847C] hover:text-[#1F1E1D] dark:hover:text-white"
                  title="Edit prompt"
                >
                  <Edit2 className="w-3 h-3" />
                </button>
                <button
                  onClick={handleCopy}
                  className="p-1 text-[#8A847C] hover:text-[#1F1E1D] dark:hover:text-white"
                  title="Copy prompt"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ASSISTANT MESSAGE (VA AI) */
        <div className="space-y-3">
          {/* Header Row: VA Icon, Name, and Model Badge */}
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-[#D97746] flex items-center justify-center text-white shadow-xs">
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 32 32">
                <path d="M16 2a2 2 0 0 1 2 2v8.586l6.071-6.072a2 2 0 1 1 2.828 2.828L20.828 15.414H29.5a2 2 0 1 1 0 4h-8.672l6.072 6.071a2 2 0 1 1-2.828 2.828L18 22.242V30a2 2 0 1 1-4 0v-7.758l-6.071 6.072a2 2 0 1 1-2.828-2.828L11.172 19.414H2.5a2 2 0 1 1 0-4h8.672L5.1 9.342a2 2 0 1 1 2.828-2.828L14 12.586V4a2 2 0 0 1 2-2z" />
              </svg>
            </div>
            <span className="font-serif font-semibold text-sm text-[#1F1E1D] dark:text-[#FAF8F5]">
              VA AI
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#D97746]/10 text-[#C35C2B] dark:text-[#E28859]">
              3.7 Sonnet
            </span>
          </div>

          {/* Claude 3.7 Extended Thinking Accordion */}
          {message.thought && (
            <div className="border border-[#E3DFD8] dark:border-[#332F2A] rounded-xl bg-[#FAF8F5] dark:bg-[#1C1A18] overflow-hidden text-xs">
              <button
                onClick={() => setThoughtExpanded(!thoughtExpanded)}
                className="w-full flex items-center justify-between px-3 py-2 text-[#736D66] dark:text-[#9E978F] hover:bg-[#F3EFE9] dark:hover:bg-[#25221F] transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Brain className="w-3.5 h-3.5 text-[#D97746]" />
                  <span className="font-medium">
                    {message.thoughtDurationSeconds
                      ? `Thought for ${message.thoughtDurationSeconds} seconds`
                      : 'Thinking process'}
                  </span>
                </div>
                {thoughtExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5" />
                )}
              </button>

              {thoughtExpanded && (
                <div className="p-3 border-t border-[#EFECE6] dark:border-[#2C2723] bg-[#F7F4EE] dark:bg-[#181614] text-[#6B655F] dark:text-[#A8A199] font-mono text-[11px] leading-relaxed whitespace-pre-wrap">
                  {message.thought}
                </div>
              )}
            </div>
          )}

          {/* Assistant Text Stream */}
          <div className="text-sm text-[#1F1E1D] dark:text-[#FAF8F5] prose dark:prose-invert max-w-none">
            {renderFormattedContent(message.content)}
          </div>

          {/* Interactive Artifact Cards (Claude Artifacts) */}
          {message.artifacts && message.artifacts.length > 0 && (
            <div className="space-y-2 pt-1">
              {message.artifacts.map((artifact) => {
                const label = getArtifactTypeLabel(artifact.type, artifact.language);
                return (
                  <div
                    key={artifact.identifier}
                    onClick={() => onOpenArtifact(artifact)}
                    className="flex items-center justify-between p-3.5 rounded-2xl border border-[#E3DFD8] dark:border-[#38332D] bg-[#FAF8F5] dark:bg-[#1E1B18] hover:border-[#D97746] dark:hover:border-[#D97746] hover:shadow-md cursor-pointer transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#D97746]/10 text-[#C35C2B] dark:text-[#E28859] flex items-center justify-center group-hover:bg-[#D97746] group-hover:text-white transition-colors">
                        {artifact.type === 'text/html' ? (
                          <Globe className="w-5 h-5" />
                        ) : artifact.type === 'image/svg+xml' ? (
                          <FileText className="w-5 h-5" />
                        ) : (
                          <Code2 className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-[#1F1E1D] dark:text-[#FAF8F5] group-hover:text-[#D97746] transition-colors">
                          {artifact.title}
                        </div>
                        <div className="text-xs text-[#8A847C] dark:text-[#9A938A] flex items-center gap-2">
                          <span>{label}</span>
                          <span>•</span>
                          <span>Version {artifact.version}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-medium text-[#C35C2B] dark:text-[#E28859] bg-[#D97746]/10 px-2.5 py-1 rounded-lg">
                      <span>Open Artifact</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Live Web Grounding Citations */}
          {message.sources && message.sources.length > 0 && (
            <div className="pt-2 border-t border-[#EFECE6] dark:border-[#2C2825] space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8A847C] dark:text-[#9A938A] uppercase tracking-wider">
                <Globe className="w-3.5 h-3.5 text-[#D97746]" />
                <span>Web Sources & Citations ({message.sources.length})</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {message.sources.map((source, i) => (
                  <a
                    key={i}
                    href={source.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF8F5] dark:bg-[#1E1B18] border border-[#E3DFD8] dark:border-[#332F2A] hover:border-[#D97746] text-[11px] text-[#4A4540] dark:text-[#C5BFB7] hover:text-[#D97746] transition-colors max-w-xs truncate"
                    title={source.uri}
                  >
                    <ExternalLink className="w-3 h-3 shrink-0 text-[#D97746]" />
                    <span className="truncate">{source.title || source.uri}</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Message Action Bar */}
          <div className="flex items-center gap-2 pt-1 text-xs text-[#8A847C] dark:text-[#888177]">
            <button
              onClick={handleCopy}
              className="p-1.5 rounded-lg hover:bg-[#EFECE6] dark:hover:bg-[#282421] hover:text-[#1F1E1D] dark:hover:text-white transition-colors flex items-center gap-1"
              title="Copy answer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>

            {onRetry && (
              <button
                onClick={onRetry}
                className="p-1.5 rounded-lg hover:bg-[#EFECE6] dark:hover:bg-[#282421] hover:text-[#1F1E1D] dark:hover:text-white transition-colors flex items-center gap-1"
                title="Regenerate response"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            )}

            <button
              onClick={handleToggleSpeak}
              className={`p-1.5 rounded-lg hover:bg-[#EFECE6] dark:hover:bg-[#282421] hover:text-[#1F1E1D] dark:hover:text-white transition-colors flex items-center gap-1 ${
                speaking ? 'text-[#D97746] font-medium' : ''
              }`}
              title={speaking ? 'Stop speaking' : 'Read aloud'}
            >
              {speaking ? <VolumeX className="w-3.5 h-3.5 text-[#D97746]" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{speaking ? 'Stop' : 'Listen'}</span>
            </button>

            <div className="h-3 w-[1px] bg-[#E3DFD8] dark:bg-[#332F2A] mx-1" />

            <button
              onClick={() => setFeedback(feedback === 'up' ? null : 'up')}
              className={`p-1.5 rounded-lg hover:bg-[#EFECE6] dark:hover:bg-[#282421] transition-colors ${
                feedback === 'up' ? 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20' : ''
              }`}
              title="Good response"
            >
              <ThumbsUp className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => setFeedback(feedback === 'down' ? null : 'down')}
              className={`p-1.5 rounded-lg hover:bg-[#EFECE6] dark:hover:bg-[#282421] transition-colors ${
                feedback === 'down' ? 'text-red-500 bg-red-50 dark:bg-red-950/20' : ''
              }`}
              title="Poor response"
            >
              <ThumbsDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
