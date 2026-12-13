import { useRef, useState } from 'react';
import { Send, Smile } from 'lucide-react';

const QUICK_EMOJIS = ['👋', '🔥', '🚀', '💡', '👏', '❤️', '🎉', '✅', '👀', '💯'];
const MAX_LENGTH = 1000;

export default function MessageInput({ roomName, onSend, disabled = false }) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  const textareaRef = useRef(null);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || sending || disabled) return;

    setSending(true);
    setShowEmojis(false);
    try {
      await onSend(trimmed);
      setText('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleChange = (e) => {
    setText(e.target.value);
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
    }
  };

  const insertEmoji = (emoji) => {
    setText((prev) => `${prev}${emoji}`);
    setShowEmojis(false);
    textareaRef.current?.focus();
  };

  return (
    <div className="relative border-t border-white/6 bg-[#0f121b]/95 px-4 py-3.5 backdrop-blur-md sm:px-6">
      {showEmojis && (
        <div className="animate-fade-slide-up absolute bottom-20 left-4 z-20 flex flex-wrap gap-1.5 rounded-2xl border border-white/10 bg-[#1a1f2e] p-2.5 shadow-2xl sm:left-6">
          {QUICK_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => insertEmoji(emoji)}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-lg transition hover:scale-110 hover:bg-white/10"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="flex items-end gap-2.5 rounded-2xl border border-white/10 bg-[#1a1f2e] px-3 py-2 shadow-inner transition focus-within:border-[#5865f2]/70 focus-within:ring-2 focus-within:ring-[#5865f2]/20"
      >
        <button
          type="button"
          onClick={() => setShowEmojis((prev) => !prev)}
          aria-label="Insert emoji"
          className="mb-0.5 rounded-xl p-2 text-slate-400 transition hover:bg-white/8 hover:text-indigo-300"
        >
          <Smile className="h-5 w-5" />
        </button>

        <textarea
          ref={textareaRef}
          rows={1}
          maxLength={MAX_LENGTH}
          disabled={disabled}
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={`Message #${roomName || 'channel'}  (Enter to send, Shift+Enter for new line)`}
          className="max-h-36 flex-1 resize-none bg-transparent py-2 text-sm text-white placeholder-slate-500 outline-none disabled:opacity-50"
        />

        {text.length > 400 && (
          <span className="mb-2 text-[11px] font-medium text-slate-400">
            {text.length}/{MAX_LENGTH}
          </span>
        )}

        <button
          type="submit"
          disabled={!text.trim() || sending || disabled}
          aria-label="Send message"
          className="mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#5865f2] to-indigo-500 text-white shadow-md shadow-indigo-500/25 transition hover:from-[#4e5be6] hover:to-indigo-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:from-slate-700 disabled:to-slate-700 disabled:opacity-45 disabled:shadow-none"
        >
          {sending ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </button>
      </form>
    </div>
  );
}
