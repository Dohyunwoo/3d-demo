'use client';

const KEYWORDS = new Set([
  'uniform', 'varying', 'attribute', 'void', 'return', 'if', 'else', 'for', 'while',
  'in', 'out', 'inout', 'const', 'discard', 'precision', 'highp', 'mediump', 'lowp',
  'float', 'int', 'bool', 'vec2', 'vec3', 'vec4', 'ivec2', 'ivec3', 'ivec4',
  'mat2', 'mat3', 'mat4', 'sampler2D', 'samplerCube', 'true', 'false',
]);

const BUILTINS = new Set([
  'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'pow', 'exp', 'log', 'sqrt', 'inversesqrt',
  'abs', 'sign', 'floor', 'ceil', 'fract', 'mod', 'min', 'max', 'clamp', 'mix', 'step',
  'smoothstep', 'length', 'distance', 'dot', 'cross', 'normalize', 'reflect', 'refract',
  'texture2D', 'texture', 'gl_Position', 'gl_FragColor', 'gl_FragCoord',
  'modelMatrix', 'viewMatrix', 'projectionMatrix', 'modelViewMatrix', 'normalMatrix',
  'cameraPosition', 'position', 'normal', 'uv',
]);

export type Token = { kind: 'kw' | 'fn' | 'cm' | 'num' | 'str' | 'op' | 'id' | 'ws'; value: string };

export function tokenize(src: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];

    // newline / whitespace preserved as-is
    if (c === '\n' || c === ' ' || c === '\t') {
      let j = i;
      while (j < src.length && (src[j] === ' ' || src[j] === '\t' || src[j] === '\n')) j++;
      out.push({ kind: 'ws', value: src.slice(i, j) });
      i = j;
      continue;
    }

    // line comment
    if (c === '/' && src[i + 1] === '/') {
      let j = src.indexOf('\n', i);
      if (j === -1) j = src.length;
      out.push({ kind: 'cm', value: src.slice(i, j) });
      i = j;
      continue;
    }

    // block comment
    if (c === '/' && src[i + 1] === '*') {
      let j = src.indexOf('*/', i + 2);
      j = j === -1 ? src.length : j + 2;
      out.push({ kind: 'cm', value: src.slice(i, j) });
      i = j;
      continue;
    }

    // number
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] ?? ''))) {
      let j = i;
      while (j < src.length && /[0-9.eE+\-]/.test(src[j])) {
        // avoid swallowing operators after a digit-only run; stop on +/- unless preceded by e/E
        if ((src[j] === '+' || src[j] === '-') && !/[eE]/.test(src[j - 1] ?? '')) break;
        j++;
      }
      out.push({ kind: 'num', value: src.slice(i, j) });
      i = j;
      continue;
    }

    // identifier
    if (/[A-Za-z_]/.test(c)) {
      let j = i;
      while (j < src.length && /[A-Za-z0-9_]/.test(src[j])) j++;
      const word = src.slice(i, j);
      let kind: Token['kind'] = 'id';
      if (KEYWORDS.has(word)) kind = 'kw';
      else if (BUILTINS.has(word)) kind = 'fn';
      out.push({ kind, value: word });
      i = j;
      continue;
    }

    // operator / punctuation (single char)
    out.push({ kind: 'op', value: c });
    i++;
  }
  return out;
}

export const TOKEN_CLASS: Record<Token['kind'], string> = {
  kw: 'text-[#c79bff]',
  fn: 'text-[#7ec1ff]',
  cm: 'text-white/35 italic',
  num: 'text-[#ffb18a]',
  str: 'text-[#9be09b]',
  op: 'text-white/55',
  id: 'text-white/85',
  ws: '',
};
