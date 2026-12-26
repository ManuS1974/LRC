import React, { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { ThemeSwitch } from './ThemeSwitch';

export const ACCESS_SESSION_KEY = 'lrc-access-digest';
export const ACCESS_CODE_SHA256 =
  'a3cc3a2577634711375ffb0c9207d934f71437b56d5d1a737adf7e2dc3f994e5';

interface AccessGateProps {
  isDark: boolean;
  onSetDark: (dark: boolean) => void;
  onUnlock: () => void;
}

function sha256Fallback(ascii: string): string {
  const bytes = new TextEncoder().encode(ascii);
  const words: number[] = [];
  for (let i = 0; i < bytes.length; i++) {
    words[i >> 2] |= bytes[i] << (24 - (i % 4) * 8);
  }
  const bitLen = bytes.length * 8;
  words[bitLen >> 5] |= 0x80 << (24 - (bitLen % 32));
  words[((bitLen + 64) >> 9 << 4) + 15] = bitLen;

  const k = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
    0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
    0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
    0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
    0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
    0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
    0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
    0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const h = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];
  const w = new Array<number>(64);
  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n));

  for (let i = 0; i < words.length; i += 16) {
    let [a, b, c, d, e, f, g, hh] = h;
    for (let t = 0; t < 64; t++) {
      if (t < 16) {
        w[t] = words[i + t] | 0;
      } else {
        const s0 = rotr(7, w[t - 15]) ^ rotr(18, w[t - 15]) ^ (w[t - 15] >>> 3);
        const s1 = rotr(17, w[t - 2]) ^ rotr(19, w[t - 2]) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (hh + S1 + ch + k[t] + w[t]) | 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) | 0;

      hh = g;
      g = f;
      f = e;
      e = (d + temp1) | 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) | 0;
    }
    h[0] = (h[0] + a) | 0;
    h[1] = (h[1] + b) | 0;
    h[2] = (h[2] + c) | 0;
    h[3] = (h[3] + d) | 0;
    h[4] = (h[4] + e) | 0;
    h[5] = (h[5] + f) | 0;
    h[6] = (h[6] + g) | 0;
    h[7] = (h[7] + hh) | 0;
  }

  return h.map((v) => (v >>> 0).toString(16).padStart(8, '0')).join('');
}

async function computeSha256Hex(value: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const data = new TextEncoder().encode(value);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  return sha256Fallback(value);
}

export const AccessGate: React.FC<AccessGateProps> = ({
  isDark,
  onSetDark,
  onUnlock,
}) => {
  const [code, setCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const candidate = code.trim();
    if (!candidate) {
      setError('Introduceți codul de acces primit pentru clasă.');
      return;
    }

    setChecking(true);
    setError(null);
    try {
      const digest = await computeSha256Hex(candidate);
      if (digest === ACCESS_CODE_SHA256) {
        try {
          sessionStorage.setItem(ACCESS_SESSION_KEY, digest);
        } catch {
          // ignore sessionStorage restrictions in private/sandboxed frames
        }
        onUnlock();
      } else {
        setError(
          'Cod de acces incorect. Verificați caracterele (majuscule și cifre) și încercați din nou.'
        );
      }
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF9F5] dark:bg-[#141210] text-[#1C1917] dark:text-[#F5F2EB] flex flex-col justify-between transition-colors">
      <div className="w-full max-w-4xl mx-auto px-5 sm:px-8 pt-6 flex justify-end">
        <ThemeSwitch isDark={isDark} onSetDark={onSetDark} />
      </div>

      <main className="w-full max-w-md mx-auto px-5 py-8 flex-1 flex flex-col justify-center">
        <div className="text-center pb-6">
          <h1 className="font-serif text-[clamp(1.85rem,4.5vw,2.75rem)] font-semibold tracking-tight text-[#1C1917] dark:text-[#F5F2EB] leading-[1.15]">
            Limba română{' '}
            <span className="italic font-semibold text-[#7C1D26] dark:text-[#E06C78]">
              corectă
            </span>{' '}
            <span className="font-medium text-[#44403C] dark:text-[#B8B0A4]">(LRC)</span>
          </h1>
          <div
            className="mx-auto mt-4 flex items-center justify-center gap-3"
            aria-hidden="true"
          >
            <span className="h-px w-12 bg-[#C7BEB0] dark:bg-[#3F3831]" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#7C1D26] dark:bg-[#E06C78]" />
            <span className="h-px w-12 bg-[#C7BEB0] dark:bg-[#3F3831]" />
          </div>
        </div>

        <section className="bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-[#F2EDE4] dark:bg-[#25211D] border border-[#DED7CA] dark:border-[#332D27] flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4 text-[#7C1D26] dark:text-[#E06C78]" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
                Acces rezervat clasei de studiu
              </h2>
              <p className="text-xs text-[#57534E] dark:text-[#B8B0A4] mt-0.5">
                Introduceți codul de acces pentru a deschide materialul.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="lrc-access-code"
                className="block text-xs font-semibold text-[#44403C] dark:text-[#D6CFC4]"
              >
                Cod de acces
              </label>
              <div className="relative">
                <input
                  id="lrc-access-code"
                  type={showCode ? 'text' : 'password'}
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    if (error) setError(null);
                  }}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Introduceți codul de acces..."
                  className="w-full pl-3.5 pr-11 py-2.5 text-sm bg-[#FBF9F5] dark:bg-[#141210] border border-[#D6CEBE] dark:border-[#332D27] rounded-md text-[#1C1917] dark:text-[#F5F2EB] placeholder:text-[#78716C] dark:placeholder:text-[#8E867B] focus:outline-none focus:border-[#7C1D26] dark:focus:border-[#E06C78]"
                />
                <button
                  type="button"
                  onClick={() => setShowCode((prev) => !prev)}
                  aria-label={showCode ? 'Ascunde codul' : 'Afișează codul'}
                  title={showCode ? 'Ascunde codul' : 'Afișează codul'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#78716C] dark:text-[#A39A8E] hover:text-[#1C1917] dark:hover:text-[#F5F2EB] rounded cursor-pointer"
                >
                  {showCode ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5] bg-[#FEF2F2] dark:bg-[#7F1D1D]/30 border border-[#FECACA] dark:border-[#991B1B] rounded-md px-3 py-2"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={checking}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] disabled:opacity-60 rounded-md transition-colors min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78] cursor-pointer"
            >
              {checking ? 'Se verifică...' : 'Accesează materialul'}
            </button>
          </form>
        </section>
      </main>

      <footer className="w-full max-w-4xl mx-auto px-5 sm:px-8 pb-6 text-center">
        <p className="text-xs text-[#78716C] dark:text-[#A39A8E]">
          Material educațional cu acces rezervat clasei · Redistribuirea neautorizată este interzisă.
        </p>
      </footer>
    </div>
  );
};
