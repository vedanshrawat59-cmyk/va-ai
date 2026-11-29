import React, { useRef, useEffect, useState } from 'react';
import {
  ArrowUp,
  Square,
  Paperclip,
  Brain,
  Globe,
  X,
  FileCode,
  FileText,
  ChevronDown,
  Mic,
  MicOff,
  Sparkles,
  Gamepad2,
  BarChart3,
  Palette,
  Calculator,
  Code2,
  Zap,
  Terminal,
} from 'lucide-react';
import { Attachment, ModelId } from '../types';
import { MODELS } from '../utils/constants';

interface PromptInputProps {
  onSendMessage: (
    text: string,
    attachments: Attachment[],
    webSearch?: boolean,
    unlimitedCode?: boolean
  ) => void;
  isStreaming: boolean;
  onStopStreaming: () => void;
  selectedModel: ModelId;
  onSelectModel: (model: ModelId) => void;
  enableThinking: boolean;
  onToggleThinking: () => void;
  onOpenSkills?: () => void;
  placeholder?: string;
}

export const PromptInput: React.FC<PromptInputProps> = ({
  onSendMessage,
  isStreaming,
  onStopStreaming,
  selectedModel,
  onSelectModel,
  enableThinking,
  onToggleThinking,
  onOpenSkills,
  placeholder = 'How can VA help you today?',
}) => {
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [webSearchEnabled, setWebSearchEnabled] = useState(false);
  const [unlimitedCodeEnabled, setUnlimitedCodeEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [modelDropdownOpen, setModelDropdownOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  // Auto-resize textarea height
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(scrollHeight, 260)}px`;
    }
  }, [text]);

  // Cleanup speech recognition on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    if ((!text.trim() && attachments.length === 0) || isStreaming) {
      return;
    }
    const finalAttachments = [...attachments];
    let finalText = text;
    onSendMessage(finalText, finalAttachments, webSearchEnabled, unlimitedCodeEnabled);
    setText('');
    setAttachments([]);
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  // Voice dictation toggle via Web Speech API
  const toggleListening = () => {
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const lastIndex = event.results.length - 1;
        const transcript = event.results[lastIndex][0].transcript;
        if (transcript) {
          setText((prev) => (prev ? `${prev.trim()} ${transcript}` : transcript));
        }
      };

      recognition.onerror = (e: any) => {
        console.warn('Speech recognition error:', e);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Failed to start speech recognition:', err);
      setIsListening(false);
    }
  };

  // Prompt enhancer: transforms simple phrases into deep high-caliber prompts
  const enhancePrompt = () => {
    if (!text.trim()) {
      setText(
        'Build an interactive 3D particle gravity simulation in HTML5 Canvas with customizable speed, particle count, and planetary masses, packaged as an interactive artifact.'
      );
      return;
    }
    const enhanced = `Please provide a deeply reasoned, comprehensive, and production-grade solution for: "${text.trim()}". Include complete code and an interactive artifact with live preview where applicable.`;
    setText(enhanced);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newAttachments: Attachment[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const isImage = file.type.startsWith('image/');

      if (isImage) {
        const dataUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });

        newAttachments.push({
          id: `att-${Date.now()}-${i}`,
          name: file.name,
          size: file.size,
          type: file.type,
          dataUrl,
        });
      } else {
        const textContent = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve((reader.result as string) || '');
          reader.readAsText(file);
        });

        newAttachments.push({
          id: `att-${Date.now()}-${i}`,
          name: file.name,
          size: file.size,
          type: file.type || 'text/plain',
          textContent,
        });
      }
    }

    setAttachments((prev) => [...prev, ...newAttachments]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const currentModelInfo = MODELS.find((m) => m.id === selectedModel) || MODELS[0];
  const canSubmit = text.trim().length > 0 || attachments.length > 0;

  return (
    <div className="relative w-full max-w-3xl mx-auto px-4 pb-4">
      {/* Quick Action Pills for "Do Anything" Capabilities */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none text-[11px] text-[#736D66] dark:text-[#9E978F]">
        <button
          onClick={() =>
            setText(
              'Build a fully playable retro Space Invaders arcade game with score tracking, alien formations, shields, and sound effects in an interactive HTML artifact.'
            )
          }
          className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF8F5] dark:bg-[#1C1A18] border border-[#E3DFD8] dark:border-[#332F2A] hover:border-[#D97746] whitespace-nowrap transition-colors"
        >
          <Gamepad2 className="w-3 h-3 text-[#D97746]" />
          <span>Playable Arcade Game</span>
        </button>

        <button
          onClick={() =>
            setText(
              'Create a live financial portfolio tracker dashboard with interactive ROI calculator, asset allocation charts, and CSV upload in an interactive artifact.'
            )
          }
          className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF8F5] dark:bg-[#1C1A18] border border-[#E3DFD8] dark:border-[#332F2A] hover:border-[#D97746] whitespace-nowrap transition-colors"
        >
          <BarChart3 className="w-3 h-3 text-[#3B82F6]" />
          <span>Interactive Dashboard</span>
        </button>

        <button
          onClick={() =>
            setText(
              'Design an intricate, luminous SVG vector illustration of a robotic cybernetic hummingbird with glowing neon circuits in an SVG artifact.'
            )
          }
          className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF8F5] dark:bg-[#1C1A18] border border-[#E3DFD8] dark:border-[#332F2A] hover:border-[#D97746] whitespace-nowrap transition-colors"
        >
          <Palette className="w-3 h-3 text-[#10B981]" />
          <span>Vector Illustration</span>
        </button>

        <button
          onClick={() => {
            setWebSearchEnabled(true);
            setText(
              'What are the most significant breakthroughs in quantum computing and AI hardware announced in 2026? Search the web and provide detailed citations.'
            );
          }}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF8F5] dark:bg-[#1C1A18] border border-[#E3DFD8] dark:border-[#332F2A] hover:border-[#D97746] whitespace-nowrap transition-colors"
        >
          <Globe className="w-3 h-3 text-[#F59E0B]" />
          <span>Search Live Web</span>
        </button>

        <button
          onClick={() =>
            setText(
              'Solve and explain the Navier-Stokes existence and smoothness Millennium Prize problem, along with historical approaches and numeric approximations.'
            )
          }
          className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF8F5] dark:bg-[#1C1A18] border border-[#E3DFD8] dark:border-[#332F2A] hover:border-[#D97746] whitespace-nowrap transition-colors"
        >
          <Calculator className="w-3 h-3 text-[#8B5CF6]" />
          <span>Deep STEM Proof</span>
        </button>
      </div>

      {/* Container Card */}
      <div className="relative rounded-2xl bg-[#FAF8F5] dark:bg-[#1E1B18] border border-[#E3DFD8] dark:border-[#38332D] shadow-md focus-within:border-[#D97746]/60 focus-within:ring-2 focus-within:ring-[#D97746]/20 transition-all p-3.5 space-y-2">
        {/* Attachment preview tray */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 pb-2 border-b border-[#EFECE6] dark:border-[#2C2723]">
            {attachments.map((att) => (
              <div
                key={att.id}
                className="flex items-center gap-2 pl-2 pr-1.5 py-1 rounded-xl bg-[#EFECE6] dark:bg-[#282421] text-xs text-[#1F1E1D] dark:text-[#FAF8F5] border border-[#E0DCD4] dark:border-[#332F2A]"
              >
                {att.dataUrl ? (
                  <img
                    src={att.dataUrl}
                    alt={att.name}
                    className="w-5 h-5 rounded object-cover"
                  />
                ) : att.name.endsWith('.ts') || att.name.endsWith('.js') || att.name.endsWith('.py') ? (
                  <FileCode className="w-4 h-4 text-[#D97746]" />
                ) : (
                  <FileText className="w-4 h-4 text-[#6B655F]" />
                )}
                <span className="truncate max-w-[140px] font-medium">{att.name}</span>
                <span className="text-[10px] text-[#8A847C]">
                  ({Math.round(att.size / 1024)} KB)
                </span>
                <button
                  onClick={() => removeAttachment(att.id)}
                  className="p-1 rounded-md text-[#8A847C] hover:text-red-500 hover:bg-white dark:hover:bg-[#151312] transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Text Input Area */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isListening ? 'Listening to your voice...' : placeholder}
          rows={1}
          className="w-full bg-transparent resize-none outline-none text-[#1F1E1D] dark:text-[#FAF8F5] placeholder-[#8A847C] dark:placeholder-[#736D66] text-base leading-relaxed max-h-64 font-sans"
        />

        {/* Bottom Control Bar */}
        <div className="flex items-center justify-between pt-1 gap-2">
          {/* Left Controls */}
          <div className="flex items-center flex-wrap gap-1.5 sm:gap-2">
            {/* Model Dropdown Trigger */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setModelDropdownOpen(!modelDropdownOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-[#5A554E] dark:text-[#C5BFB7] hover:bg-[#EFECE6] dark:hover:bg-[#282421] border border-[#E3DFD8] dark:border-[#332F2A] transition-colors"
              >
                <span className="font-serif font-semibold">{currentModelInfo.name}</span>
                <ChevronDown className="w-3 h-3 text-[#8A847C]" />
              </button>

              {/* Model Dropdown */}
              {modelDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setModelDropdownOpen(false)}
                  />
                  <div className="absolute left-0 bottom-full mb-2 w-72 rounded-2xl bg-[#FAF8F5] dark:bg-[#1E1B18] border border-[#E3DFD8] dark:border-[#38332D] shadow-xl p-2 z-40 space-y-1">
                    {MODELS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          onSelectModel(m.id);
                          setModelDropdownOpen(false);
                        }}
                        className={`w-full text-left p-2.5 rounded-xl transition-all flex items-center justify-between text-xs ${
                          m.id === selectedModel
                            ? 'bg-[#EFECE6] dark:bg-[#2B2723] text-[#1F1E1D] dark:text-[#FAF8F5] font-semibold'
                            : 'hover:bg-[#F3EFE9] dark:hover:bg-[#25221F] text-[#4A4540] dark:text-[#C5BFB7]'
                        }`}
                      >
                        <div>
                          <div className="font-serif font-semibold">{m.name}</div>
                          <div className="text-[11px] text-[#736D66] dark:text-[#888177]">
                            {m.badge}
                          </div>
                        </div>
                        {m.supportsThinking && (
                          <Brain className="w-3.5 h-3.5 text-[#D97746]" />
                        )}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Extended Thinking Toggle (Claude 3.7 feature) */}
            <button
              type="button"
              onClick={onToggleThinking}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                enableThinking
                  ? 'bg-[#D97746]/15 text-[#C35C2B] dark:text-[#E28859] border border-[#D97746]/30 shadow-xs'
                  : 'text-[#8A847C] hover:bg-[#EFECE6] dark:hover:bg-[#282421]'
              }`}
              title={
                enableThinking
                  ? 'Extended thinking is ON (Claude 3.7 hybrid reasoning)'
                  : 'Extended thinking is OFF'
              }
            >
              <Brain className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Thinking</span>
            </button>

            {/* File Attachment Trigger */}
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 rounded-lg text-[#6B655F] dark:text-[#A8A199] hover:bg-[#EFECE6] dark:hover:bg-[#282421] transition-colors"
              title="Attach documents, images, code files, or data"
            >
              <Paperclip className="w-4 h-4" />
            </button>

            {/* Live Web Search Grounding Toggle */}
            <button
              type="button"
              onClick={() => setWebSearchEnabled(!webSearchEnabled)}
              className={`flex items-center gap-1 p-1.5 rounded-lg transition-colors text-xs font-medium ${
                webSearchEnabled
                  ? 'text-[#C35C2B] dark:text-[#E28859] bg-[#D97746]/15 border border-[#D97746]/30'
                  : 'text-[#6B655F] dark:text-[#A8A199] hover:bg-[#EFECE6] dark:hover:bg-[#282421]'
              }`}
              title={webSearchEnabled ? 'Live Google Web Search enabled' : 'Enable Live Web Search'}
            >
              <Globe className="w-4 h-4" />
              <span className="hidden md:inline">Search</span>
            </button>

            {/* Unlimited Code Mode Toggle */}
            <button
              type="button"
              onClick={() => setUnlimitedCodeEnabled(!unlimitedCodeEnabled)}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg transition-all text-xs font-medium ${
                unlimitedCodeEnabled
                  ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/15 border border-emerald-500/30'
                  : 'text-[#6B655F] dark:text-[#A8A199] hover:bg-[#EFECE6] dark:hover:bg-[#282421]'
              }`}
              title={
                unlimitedCodeEnabled
                  ? 'Unlimited Free Code Mode is ON (No placeholders, 100% full implementations)'
                  : 'Toggle Unlimited Free Code Mode'
              }
            >
              <Code2 className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Unlimited Code</span>
            </button>

            {/* Claude Skills Hub Trigger */}
            {onOpenSkills && (
              <button
                type="button"
                onClick={onOpenSkills}
                className="flex items-center gap-1 px-2 py-1 rounded-lg text-amber-700 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 transition-colors text-xs font-medium"
                title="Open Claude Skills Hub"
              >
                <Zap className="w-3.5 h-3.5 fill-current" />
                <span className="hidden xl:inline">Skills</span>
              </button>
            )}

            {/* Voice Dictation (Microphone) */}
            <button
              type="button"
              onClick={toggleListening}
              className={`p-1.5 rounded-lg transition-all ${
                isListening
                  ? 'text-red-500 bg-red-100 dark:bg-red-950/40 animate-pulse'
                  : 'text-[#6B655F] dark:text-[#A8A199] hover:bg-[#EFECE6] dark:hover:bg-[#282421]'
              }`}
              title={isListening ? 'Stop listening' : 'Voice dictation (click to speak)'}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            {/* Prompt Enhancer */}
            <button
              type="button"
              onClick={enhancePrompt}
              className="p-1.5 rounded-lg text-[#6B655F] dark:text-[#A8A199] hover:bg-[#EFECE6] dark:hover:bg-[#282421] transition-colors"
              title="Enhance prompt with deep instructions"
            >
              <Sparkles className="w-4 h-4 text-[#D97746]" />
            </button>
          </div>

          {/* Right Controls: Send / Stop Button */}
          <div className="flex items-center gap-2">
            {isStreaming ? (
              <button
                type="button"
                onClick={onStopStreaming}
                className="w-8 h-8 rounded-xl bg-[#1F1E1D] dark:bg-[#FAF8F5] text-white dark:text-[#1F1E1D] flex items-center justify-center hover:opacity-85 transition-opacity shadow-xs"
                title="Stop response"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!canSubmit}
                className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                  canSubmit
                    ? 'bg-[#D97746] hover:bg-[#C35C2B] text-white shadow-xs cursor-pointer'
                    : 'bg-[#E5DFD5] dark:bg-[#2C2723] text-[#8A847C] dark:text-[#5E5750] cursor-not-allowed'
                }`}
                title="Send message (Enter)"
              >
                <ArrowUp className="w-4 h-4 stroke-[2.5]" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Helpful subtle footer hint */}
      <div className="text-center mt-2 text-[11px] text-[#8A847C] dark:text-[#78726A]">
        VA 3.7 can reason, code, create interactive artifacts, browse live web, and analyze any document.
      </div>
    </div>
  );
};
