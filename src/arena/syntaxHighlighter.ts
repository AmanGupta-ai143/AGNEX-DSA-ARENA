import type { EditorLanguage } from './starterCode.ts'

export type CodeTokenType =
  | 'plain'
  | 'keyword'
  | 'type'
  | 'string'
  | 'number'
  | 'comment'
  | 'function'
  | 'preprocessor'

export interface CodeToken {
  type: CodeTokenType
  value: string
}

const KEYWORDS: Record<EditorLanguage, ReadonlySet<string>> = {
  java: new Set([
    'abstract', 'boolean', 'break', 'byte', 'case', 'catch', 'char', 'class', 'const',
    'continue', 'default', 'do', 'double', 'else', 'enum', 'extends', 'final', 'finally',
    'float', 'for', 'goto', 'if', 'implements', 'import', 'instanceof', 'int', 'interface',
    'long', 'native', 'new', 'package', 'private', 'protected', 'public', 'return', 'short',
    'static', 'strictfp', 'super', 'switch', 'synchronized', 'this', 'throw', 'throws',
    'transient', 'try', 'var', 'void', 'volatile', 'while', 'true', 'false', 'null',
  ]),
  cpp: new Set([
    'alignas', 'auto', 'bool', 'break', 'case', 'catch', 'char', 'class', 'const',
    'constexpr', 'continue', 'default', 'delete', 'do', 'double', 'else', 'enum', 'explicit',
    'extern', 'false', 'float', 'for', 'friend', 'goto', 'if', 'inline', 'int', 'long',
    'mutable', 'namespace', 'new', 'noexcept', 'nullptr', 'operator', 'private', 'protected',
    'public', 'register', 'return', 'short', 'signed', 'sizeof', 'static', 'struct', 'switch',
    'template', 'this', 'throw', 'true', 'try', 'typedef', 'typename', 'union', 'unsigned',
    'using', 'virtual', 'void', 'volatile', 'while',
  ]),
  python: new Set([
    'False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break', 'class',
    'continue', 'def', 'del', 'elif', 'else', 'except', 'finally', 'for', 'from', 'global',
    'if', 'import', 'in', 'is', 'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise', 'return',
    'try', 'while', 'with', 'yield',
  ]),
  javascript: new Set([
    'async', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger',
    'default', 'delete', 'do', 'else', 'export', 'extends', 'false', 'finally', 'for',
    'from', 'function', 'if', 'import', 'in', 'instanceof', 'let', 'new', 'null', 'of',
    'return', 'static', 'super', 'switch', 'this', 'throw', 'true', 'try', 'typeof',
    'undefined', 'var', 'void', 'while', 'with', 'yield',
  ]),
}

const BUILTIN_TYPES: Record<EditorLanguage, ReadonlySet<string>> = {
  java: new Set([
    'String', 'Integer', 'Long', 'Double', 'Boolean', 'Character', 'Object', 'List',
    'ArrayList', 'LinkedList', 'Map', 'HashMap', 'TreeMap', 'Set', 'HashSet', 'TreeSet',
    'Queue', 'Deque', 'ArrayDeque', 'Stack', 'PriorityQueue', 'Arrays', 'Collections',
    'Math', 'System', 'StringBuilder', 'Solution',
  ]),
  cpp: new Set([
    'string', 'vector', 'map', 'unordered_map', 'set', 'unordered_set', 'queue',
    'priority_queue', 'stack', 'deque', 'pair', 'tuple', 'array', 'size_t', 'std',
    'cout', 'cin', 'endl', 'min', 'max', 'sort', 'reverse', 'swap', 'ios', 'nullptr',
  ]),
  python: new Set([
    'int', 'float', 'str', 'bool', 'list', 'dict', 'set', 'tuple', 'len', 'range',
    'enumerate', 'zip', 'sum', 'min', 'max', 'abs', 'sorted', 'reversed', 'print',
    'any', 'all', 'map', 'filter', 'self',
  ]),
  javascript: new Set([
    'Array', 'Object', 'Map', 'Set', 'String', 'Number', 'Boolean', 'Math', 'BigInt',
    'JSON', 'Promise', 'console', 'Infinity', 'NaN', 'parseInt', 'parseFloat',
  ]),
}

function isIdentStart(ch: string): boolean {
  return /[A-Za-z_$]/.test(ch)
}

function isIdentPart(ch: string): boolean {
  return /[A-Za-z0-9_$]/.test(ch)
}

function isDigit(ch: string): boolean {
  return ch >= '0' && ch <= '9'
}

/**
 * Lightweight, zero-dependency syntax tokenizer for Java, C++, Python, and JavaScript.
 * Pure function suitable for unit testing and strict CSP environments (no eval/workers).
 */
export function tokenizeCode(code: string, language: EditorLanguage): CodeToken[] {
  const tokens: CodeToken[] = []
  const kw = KEYWORDS[language]
  const types = BUILTIN_TYPES[language]
  const len = code.length
  let i = 0

  function push(type: CodeTokenType, value: string) {
    if (!value) return
    const prev = tokens[tokens.length - 1]
    if (prev && prev.type === type) {
      prev.value += value
    } else {
      tokens.push({ type, value })
    }
  }

  while (i < len) {
    const ch = code[i]
    const next = code[i + 1] ?? ''

    // Python line comment
    if (language === 'python' && ch === '#') {
      let end = i + 1
      while (end < len && code[end] !== '\n') end += 1
      push('comment', code.slice(i, end))
      i = end
      continue
    }

    // C++ preprocessor directive (#include, #define, etc.)
    if (language === 'cpp' && ch === '#') {
      let end = i + 1
      while (end < len && code[end] !== '\n') end += 1
      push('preprocessor', code.slice(i, end))
      i = end
      continue
    }

    // C-style line comment //
    if (language !== 'python' && ch === '/' && next === '/') {
      let end = i + 2
      while (end < len && code[end] !== '\n') end += 1
      push('comment', code.slice(i, end))
      i = end
      continue
    }

    // C-style block comment /* ... */
    if (language !== 'python' && ch === '/' && next === '*') {
      const closeIdx = code.indexOf('*/', i + 2)
      const end = closeIdx === -1 ? len : closeIdx + 2
      push('comment', code.slice(i, end))
      i = end
      continue
    }

    // Python triple-quoted strings
    if (
      language === 'python' &&
      (code.startsWith('"""', i) || code.startsWith("'''", i))
    ) {
      const quote = code.slice(i, i + 3)
      const closeIdx = code.indexOf(quote, i + 3)
      const end = closeIdx === -1 ? len : closeIdx + 3
      push('string', code.slice(i, end))
      i = end
      continue
    }

    // Single, double, or backtick strings
    if (ch === '"' || ch === "'" || (language === 'javascript' && ch === '`')) {
      const quote = ch
      let end = i + 1
      while (end < len) {
        if (code[end] === '\\') {
          end += 2
          continue
        }
        if (code[end] === quote) {
          end += 1
          break
        }
        if (quote !== '`' && code[end] === '\n') {
          break
        }
        end += 1
      }
      push('string', code.slice(i, Math.min(end, len)))
      i = Math.min(end, len)
      continue
    }

    // Numbers
    if (isDigit(ch)) {
      let end = i + 1
      while (end < len && /[0-9a-fA-FxXoObB._]/.test(code[end])) end += 1
      push('number', code.slice(i, end))
      i = end
      continue
    }

    // Identifiers, keywords, types, and function calls
    if (isIdentStart(ch)) {
      let end = i + 1
      while (end < len && isIdentPart(code[end])) end += 1
      const word = code.slice(i, end)

      let lookahead = end
      while (lookahead < len && code[lookahead] === ' ') lookahead += 1
      const isCall = code[lookahead] === '('

      if (kw.has(word)) {
        push('keyword', word)
      } else if (types.has(word)) {
        push('type', word)
      } else if (isCall) {
        push('function', word)
      } else {
        push('plain', word)
      }
      i = end
      continue
    }

    // Plain character / operator / whitespace
    push('plain', ch)
    i += 1
  }

  return tokens
}
