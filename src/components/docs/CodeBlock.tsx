import React, { useEffect, useRef, useState } from 'react';
import { Highlight, themes, type PrismTheme } from 'prism-react-renderer';
import { Check, Copy, Terminal } from 'lucide-react';
import { Prism } from '../../lib/prismSetup';
import 'prismjs/components/prism-bash';
import { useTheme } from '../../context/ThemeContext';
import { copyTextToClipboard } from '../../lib/clipboard';

export type CodeLanguage = 'python' | 'bash' | 'text';

interface CodeBlockProps {
  code: string;
  language?: CodeLanguage;
  label?: string;
  showLineNumbers?: boolean;
}

const LIGHT_THEME: PrismTheme = {
  ...themes.github,
  plain: {
    ...themes.github.plain,
    backgroundColor: 'transparent',
    color: '#1F2937',
  },
};

const DARK_THEME: PrismTheme = {
  ...themes.oneDark,
  plain: {
    ...themes.oneDark.plain,
    backgroundColor: 'transparent',
    color: '#E5E7EB',
  },
};

const LANGUAGE_LABELS: Record<CodeLanguage, string> = {
  python: 'Python',
  bash: 'Bash',
  text: 'Output',
};

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  language = 'python',
  label,
  showLineNumbers = false,
}) => {
  const { theme } = useTheme();
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  const trimmedCode = code.trimEnd();
  const displayLabel = label ?? LANGUAGE_LABELS[language];
  const prismTheme = theme === 'dark' ? DARK_THEME : LIGHT_THEME;

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(trimmedCode);
    if (ok) {
      setCopied(true);
    }

    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 1800);
  };

  return (
    <div className="my-5 overflow-hidden rounded-xl border border-[#EAECEF] bg-[#F9FAFB] dark:border-[#1F2430] dark:bg-[#13161F]">
      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-[#EAECEF] bg-white/60 px-4 py-2 dark:border-[#1F2430] dark:bg-[#0B0D12]/40">
        <div className="flex items-center gap-2">
          {language === 'bash' || language === 'text' ? (
            <Terminal className="h-3.5 w-3.5 text-[#6B7280] dark:text-[#9CA3AF]" />
          ) : (
            <span className="h-2 w-2 rounded-full bg-[#2563EB] dark:bg-[#3B82F6]" aria-hidden="true" />
          )}
          <span className="font-mono text-[11.5px] font-medium uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
            {displayLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? 'Copied code to clipboard' : 'Copy code to clipboard'}
          className={`focus-ring inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
            copied
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
              : 'border-[#EAECEF] bg-white text-[#4B5563] hover:border-gray-300 hover:text-[#111827] dark:border-[#1F2430] dark:bg-[#13161F] dark:text-[#9CA3AF] dark:hover:border-slate-700 dark:hover:text-[#F9FAFB]'
          }`}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code body */}
      <div className="overflow-x-auto p-4">
        {language === 'text' ? (
          <pre className="font-mono text-[13px] leading-[1.65] text-[#1F2937] dark:text-[#E5E7EB]">
            <code>{trimmedCode}</code>
          </pre>
        ) : (
          <Highlight
            prism={Prism}
            theme={prismTheme}
            code={trimmedCode}
            language={language}
          >
            {({ className, style, tokens, getLineProps, getTokenProps }) => (
              <pre
                className={`${className} font-mono text-[13px] leading-[1.65]`}
                style={{ ...style, backgroundColor: 'transparent', margin: 0 }}
              >
                {tokens.map((line, i) => {
                  const lineProps = getLineProps({ line });
                  return (
                    <div
                      key={i}
                      {...lineProps}
                      className={`${lineProps.className ?? ''} table-row`}
                    >
                      {showLineNumbers && (
                        <span className="table-cell select-none pr-4 text-right text-[11.5px] text-[#9CA3AF] dark:text-slate-600">
                          {i + 1}
                        </span>
                      )}
                      <span className="table-cell">
                        {line.map((token, key) => (
                          <span key={key} {...getTokenProps({ token })} />
                        ))}
                      </span>
                    </div>
                  );
                })}
              </pre>
            )}
          </Highlight>
        )}
      </div>
    </div>
  );
};
