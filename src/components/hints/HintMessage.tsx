interface HintMessageProps {
  role: 'user' | 'assistant';
  content: string;
}

export function HintMessage({ role, content }: HintMessageProps) {
  const isUser = role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}>
      <div
        className={`
          max-w-[85%] px-3 py-2 rounded-lg text-sm leading-relaxed whitespace-pre-wrap
          ${isUser
            ? 'bg-cell-input text-white rounded-br-sm'
            : 'bg-hint-bg border border-hint-border text-text-primary rounded-bl-sm'
          }
        `}
      >
        {content}
      </div>
    </div>
  );
}
