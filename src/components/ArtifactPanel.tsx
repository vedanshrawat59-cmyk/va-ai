import React, { useState, useEffect } from 'react';
import {
  X,
  Copy,
  Check,
  Download,
  RotateCw,
  Maximize2,
  Minimize2,
  Code2,
  Eye,
  FileText,
  Globe,
  FileCode,
} from 'lucide-react';
import { Artifact } from '../types';
import { getArtifactExtension, getArtifactTypeLabel } from '../utils/artifactParser';

interface ArtifactPanelProps {
  artifact: Artifact | null;
  allArtifacts: Artifact[];
  onSelectArtifact: (artifact: Artifact) => void;
  onClose: () => void;
}

export const ArtifactPanel: React.FC<ArtifactPanelProps> = ({
  artifact,
  allArtifacts,
  onSelectArtifact,
  onClose,
}) => {
  if (!artifact) return null;

  const [activeTab, setActiveTab] = useState<'preview' | 'code'>(
    artifact.type === 'application/vnd.ant.code' ? 'code' : 'preview'
  );
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);

  // Sync tab if artifact type changes
  useEffect(() => {
    if (artifact.type === 'application/vnd.ant.code') {
      setActiveTab('code');
    } else {
      setActiveTab('preview');
    }
  }, [artifact.identifier, artifact.type]);

  const handleCopy = () => {
    navigator.clipboard.writeText(artifact.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const ext = getArtifactExtension(artifact.type, artifact.language);
    const filename = `${artifact.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.${ext}`;
    const blob = new Blob([artifact.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const lineCount = artifact.content.split('\n').length;
  const wordCount = artifact.content.split(/\s+/).filter(Boolean).length;
  const typeLabel = getArtifactTypeLabel(artifact.type, artifact.language);

  // Find other versions of this artifact (same identifier)
  const versions = allArtifacts.filter((a) => a.identifier === artifact.identifier);

  return (
    <aside
      className={`fixed lg:relative top-0 bottom-0 right-0 z-40 bg-[#FAF8F5] dark:bg-[#181614] border-l border-[#E8E4DF] dark:border-[#2C2825] flex flex-col shadow-2xl lg:shadow-none transition-all duration-300 ${
        isFullscreen
          ? 'fixed inset-0 z-50 w-screen h-screen'
          : 'w-full lg:w-[48vw] xl:w-[45vw] h-full'
      }`}
    >
      {/* Artifact Header */}
      <div className="h-14 border-b border-[#E8E4DF] dark:border-[#2C2825] px-4 flex items-center justify-between shrink-0 bg-[#FAF8F5]/90 dark:bg-[#181614]/90 backdrop-blur-md">
        {/* Title & Version info */}
        <div className="flex items-center gap-2.5 truncate mr-2">
          <div className="w-7 h-7 rounded-lg bg-[#D97746]/10 text-[#C35C2B] dark:text-[#E28859] flex items-center justify-center shrink-0">
            {artifact.type === 'text/html' ? (
              <Globe className="w-4 h-4" />
            ) : artifact.type === 'image/svg+xml' ? (
              <FileText className="w-4 h-4" />
            ) : (
              <Code2 className="w-4 h-4" />
            )}
          </div>
          <div className="truncate">
            <h3 className="font-serif font-bold text-sm text-[#1F1E1D] dark:text-[#FAF8F5] truncate">
              {artifact.title}
            </h3>
            <div className="flex items-center gap-2 text-[10px] text-[#8A847C]">
              <span>{typeLabel}</span>
              {versions.length > 1 && (
                <span className="font-mono text-[#D97746]">
                  v{artifact.version} of {versions.length}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* View mode toggle (Preview / Code) */}
        <div className="flex items-center gap-1">
          {artifact.type !== 'application/vnd.ant.code' && (
            <div className="flex items-center p-0.5 rounded-xl bg-[#EFECE6] dark:bg-[#282421] border border-[#E0DCD4] dark:border-[#332F2A] mr-2 text-xs">
              <button
                onClick={() => setActiveTab('preview')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium transition-all ${
                  activeTab === 'preview'
                    ? 'bg-white dark:bg-[#181614] text-[#1F1E1D] dark:text-[#FAF8F5] shadow-xs'
                    : 'text-[#736D66] dark:text-[#9E978F] hover:text-[#1F1E1D]'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview</span>
              </button>

              <button
                onClick={() => setActiveTab('code')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium transition-all ${
                  activeTab === 'code'
                    ? 'bg-white dark:bg-[#181614] text-[#1F1E1D] dark:text-[#FAF8F5] shadow-xs'
                    : 'text-[#736D66] dark:text-[#9E978F] hover:text-[#1F1E1D]'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Code</span>
              </button>
            </div>
          )}

          {/* Action buttons */}
          {activeTab === 'preview' && artifact.type === 'text/html' && (
            <button
              onClick={() => setIframeKey((k) => k + 1)}
              className="p-1.5 rounded-lg text-[#6B655F] dark:text-[#A8A199] hover:bg-[#EFECE6] dark:hover:bg-[#262320]"
              title="Refresh interactive sandbox"
            >
              <RotateCw className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={handleCopy}
            className="p-1.5 rounded-lg text-[#6B655F] dark:text-[#A8A199] hover:bg-[#EFECE6] dark:hover:bg-[#262320]"
            title="Copy code"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
          </button>

          <button
            onClick={handleDownload}
            className="p-1.5 rounded-lg text-[#6B655F] dark:text-[#A8A199] hover:bg-[#EFECE6] dark:hover:bg-[#262320]"
            title="Download artifact file"
          >
            <Download className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg text-[#6B655F] dark:text-[#A8A199] hover:bg-[#EFECE6] dark:hover:bg-[#262320] hidden sm:block"
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6B655F] dark:text-[#A8A199] hover:bg-[#EFECE6] dark:hover:bg-[#262320]"
            title="Close artifact panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Artifact Body */}
      <div className="flex-1 overflow-hidden relative bg-[#F7F4EE] dark:bg-[#141211]">
        {activeTab === 'preview' ? (
          /* PREVIEW MODE */
          artifact.type === 'text/html' ? (
            <iframe
              key={iframeKey}
              srcDoc={artifact.content}
              title={artifact.title}
              sandbox="allow-scripts allow-modals allow-forms allow-same-origin"
              className="w-full h-full border-none bg-white"
            />
          ) : artifact.type === 'image/svg+xml' ? (
            <div className="w-full h-full flex items-center justify-center p-6 bg-white dark:bg-[#181614] overflow-auto">
              <div
                className="max-w-full max-h-full flex items-center justify-center"
                dangerouslySetInnerHTML={{ __html: artifact.content }}
              />
            </div>
          ) : artifact.type === 'text/markdown' ? (
            <div className="w-full h-full overflow-y-auto p-6 bg-white dark:bg-[#181614] text-[#1F1E1D] dark:text-[#FAF8F5] prose dark:prose-invert max-w-3xl mx-auto">
              <pre className="whitespace-pre-wrap font-sans leading-relaxed">
                {artifact.content}
              </pre>
            </div>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-[#8A847C]">
              <FileCode className="w-12 h-12 mb-3 text-[#D97746]" />
              <p className="font-medium text-sm text-[#1F1E1D] dark:text-[#FAF8F5]">
                Source Code File
              </p>
              <p className="text-xs mt-1">
                Switch to the "Code" tab to view and inspect syntax.
              </p>
            </div>
          )
        ) : (
          /* CODE MODE */
          <div className="w-full h-full flex flex-col bg-[#1A1816] text-[#E8E6E3]">
            {/* Code subheader */}
            <div className="px-4 py-2 border-b border-[#2C2723] bg-[#141211] flex items-center justify-between text-xs text-[#8A847C]">
              <span className="font-mono text-[#D97746]">
                {artifact.language || 'text'} • {lineCount} lines • {wordCount} words
              </span>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-2 py-0.5 rounded hover:bg-[#282421] text-xs transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy code'}</span>
              </button>
            </div>

            {/* Code with Line Numbers */}
            <div className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed flex">
              <div className="select-none pr-4 text-right text-[#5A554E] border-r border-[#2C2723] mr-4">
                {artifact.content.split('\n').map((_, i) => (
                  <div key={i}>{i + 1}</div>
                ))}
              </div>
              <pre className="flex-1 overflow-x-auto text-[#FAF8F5]">
                <code>{artifact.content}</code>
              </pre>
            </div>
          </div>
        )}
      </div>

      {/* Artifact Footer */}
      <div className="h-9 border-t border-[#E8E4DF] dark:border-[#2C2825] px-4 flex items-center justify-between text-[11px] text-[#8A847C] bg-[#FAF8F5] dark:bg-[#181614] shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span>Artifact Active in Workspace</span>
        </div>
        <div>
          <span>VA Artifact Engine v3.7</span>
        </div>
      </div>
    </aside>
  );
};
