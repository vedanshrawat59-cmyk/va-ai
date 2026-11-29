import React, { useState } from 'react';
import { X, Share2, Copy, Check, Download, Link2, FileText } from 'lucide-react';
import { Chat } from '../types';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  chat: Chat | null;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, chat }) => {
  if (!isOpen || !chat) return null;

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedTranscript, setCopiedTranscript] = useState(false);

  const shareUrl = `${window.location.origin}?chat=${chat.id}`;

  const generateMarkdownTranscript = () => {
    let md = `# ${chat.title}\n\n*Created on ${new Date(chat.createdAt).toLocaleDateString()} with VA AI (${chat.model})*\n\n---\n\n`;
    for (const msg of chat.messages) {
      const author = msg.role === 'user' ? '👤 **User**' : '✨ **VA AI**';
      md += `${author}:\n\n${msg.content}\n\n---\n\n`;
    }
    return md;
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyTranscript = () => {
    navigator.clipboard.writeText(generateMarkdownTranscript());
    setCopiedTranscript(true);
    setTimeout(() => setCopiedTranscript(false), 2000);
  };

  const handleDownloadTranscript = () => {
    const md = generateMarkdownTranscript();
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${chat.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl bg-[#FAF8F5] dark:bg-[#1C1A18] border border-[#E3DFD8] dark:border-[#38332D] shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="h-14 px-6 border-b border-[#E8E4DF] dark:border-[#2C2825] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Share2 className="w-4 h-4 text-[#D97746]" />
            <h2 className="font-serif font-bold text-base text-[#1F1E1D] dark:text-[#FAF8F5]">
              Share Conversation
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#8A847C] hover:bg-[#EFECE6] dark:hover:bg-[#282421]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 text-xs">
          <div className="p-3.5 rounded-xl bg-white dark:bg-[#151312] border border-[#E3DFD8] dark:border-[#332F2A]">
            <h3 className="font-semibold text-sm text-[#1F1E1D] dark:text-[#FAF8F5] truncate">
              {chat.title}
            </h3>
            <p className="text-[11px] text-[#8A847C] mt-0.5">
              {chat.messages.length} messages • Model: {chat.model}
            </p>
          </div>

          {/* Share Link Row */}
          <div className="space-y-1.5">
            <label className="font-semibold text-[#1F1E1D] dark:text-[#FAF8F5]">
              Public Share Link
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="flex-1 bg-white dark:bg-[#151312] border border-[#E3DFD8] dark:border-[#332F2A] rounded-xl px-3 py-2 text-xs text-[#6B655F] dark:text-[#A8A199] outline-none"
              />
              <button
                onClick={handleCopyLink}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#D97746] hover:bg-[#C35C2B] text-white font-medium shrink-0 shadow-xs"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-white" /> : <Link2 className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Export Options */}
          <div className="pt-2 border-t border-[#E8E4DF] dark:border-[#2C2825] space-y-2">
            <div className="font-semibold text-[#1F1E1D] dark:text-[#FAF8F5]">
              Export Transcript
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyTranscript}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#EFECE6] dark:bg-[#282421] hover:bg-[#E5E1D9] text-[#1F1E1D] dark:text-[#FAF8F5] font-medium"
              >
                {copiedTranscript ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedTranscript ? 'Copied' : 'Copy Markdown'}</span>
              </button>

              <button
                onClick={handleDownloadTranscript}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#EFECE6] dark:bg-[#282421] hover:bg-[#E5E1D9] text-[#1F1E1D] dark:text-[#FAF8F5] font-medium"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .md</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="h-12 px-6 border-t border-[#E8E4DF] dark:border-[#2C2825] flex items-center justify-end shrink-0 bg-[#FAF8F5]/80 dark:bg-[#1C1A18]/80">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-[#EFECE6] dark:bg-[#282421] text-xs font-medium text-[#1F1E1D] dark:text-[#FAF8F5]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
