import React from 'react';

interface CodeHighlightProps {
  code: string;
  language: 'sql' | 'dax' | 'python' | 'm';
}

const KEYWORDS = new Set([
  'WITH', 'AS', 'SELECT', 'FROM', 'JOIN', 'ON', 'WHERE', 'GROUP', 'BY', 'ORDER',
  'DESC', 'ASC', 'OVER', 'PARTITION', 'AND', 'OR', 'NOT', 'IS', 'NULL', 'IN',
  'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'CREATE', 'TABLE', 'INSERT', 'INTO',
  'VAR', 'RETURN', 'TRUE', 'FALSE', 'let', 'in', 'each', 'type', 'def', 'import',
  'from', 'for', 'if', 'else', 'return',
]);

const FUNCTIONS = new Set([
  'ROW_NUMBER', 'SUM', 'LAG', 'ROUND', 'NULLIF', 'COUNT', 'AVG', 'COALESCE',
  'CALCULATE', 'SAMEPERIODLASTYEAR', 'DIVIDE', 'AVERAGEX', 'VALUES', 'USERPRINCIPALNAME',
  'TOTALYTD', 'DATESINPERIOD', 'DATEADD', 'SWITCH', 'ALLSELECTED', 'SUMX', 'FILTER',
]);

export function CodeHighlight({ code }: CodeHighlightProps) {
  const lines = code.split('\n');

  const renderTokens = (line: string) => {
    // Handle trailing or full-line comments (-- or // or #)
    const commentMatch = /(\/\/.*|--.*|#.*)$/.exec(line);
    const codePart = commentMatch ? line.slice(0, commentMatch.index) : line;
    const commentPart = commentMatch ? commentMatch[0] : '';

    const tokenRegex = /('[^']*'|"[^"]*"|\b[A-Za-z_][A-Za-z0-9_]*\b|\b\d+(?:\.\d+)?\b|\[[^\]]+\])/g;
    const nodes: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = tokenRegex.exec(codePart)) !== null) {
      if (match.index > lastIndex) {
        nodes.push(codePart.slice(lastIndex, match.index));
      }
      const token = match[0];
      let cls = 'text-[#E8EEF5]';

      if (token.startsWith("'") || token.startsWith('"')) {
        cls = 'text-[#86EFAC]';
      } else if (token.startsWith('[')) {
        cls = 'text-[#FDE68A]';
      } else if (/^\d/.test(token)) {
        cls = 'text-[#FCA5A5]';
      } else if (KEYWORDS.has(token) || KEYWORDS.has(token.toUpperCase())) {
        cls = 'text-[#4FC3F7] font-semibold';
      } else if (FUNCTIONS.has(token) || FUNCTIONS.has(token.toUpperCase())) {
        cls = 'text-[#D4A95F] font-medium';
      }

      nodes.push(
        <span key={`${match.index}-${token}`} className={cls}>
          {token}
        </span>
      );
      lastIndex = tokenRegex.lastIndex;
    }

    if (lastIndex < codePart.length) {
      nodes.push(codePart.slice(lastIndex));
    }
    if (commentPart) {
      nodes.push(
        <span key="comment" className="text-[#7E94AC] italic">
          {commentPart}
        </span>
      );
    }

    return nodes;
  };

  return (
    <pre className="p-4 sm:p-5 text-xs sm:text-[13px] leading-relaxed font-mono bg-[#081423] text-[#E8EEF5] overflow-x-auto">
      {lines.map((line, i) => (
        <div key={i} className="min-h-[1.35em]">
          <span className="inline-block w-6 select-none text-[#536880] text-[11px] mr-3 text-right tabular-nums">
            {i + 1}
          </span>
          {renderTokens(line)}
        </div>
      ))}
    </pre>
  );
}
