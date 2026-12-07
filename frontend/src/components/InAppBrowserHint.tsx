import { useEffect, useState } from 'react';
import { copyText, currentInAppBrowser, type InAppPlatform, intentUrl } from '../lib/in-app-browser.ts';
import { Button } from './ui/Button.tsx';
import { buttonClass } from './ui/button-styles.ts';
import { Check, Copy, ExternalLink } from './ui/icons.tsx';

const COPIED_MS = 2500;

/** What to do where no button can do it. On Android the "Abrir no navegador" button says it all. */
const WAY_OUT: Record<InAppPlatform, string> = {
  android: '',
  ios: 'Abra o menu do app e escolha “Abrir no navegador”, ou copie o link e cole no Safari.',
  other: 'Abra o menu do app e escolha “Abrir no navegador”, ou copie o link e cole no seu navegador.',
};

type CopyState = 'idle' | 'copied' | 'failed';

/**
 * Above Google's button, only inside an app's browser (Instagram, LinkedIn, Facebook...), where Google refuses the
 * sign-in: says so and offers the way out. Ported from Scalex.
 */
export function InAppBrowserHint() {
  const [platform] = useState(currentInAppBrowser);
  const [copy, setCopy] = useState<CopyState>('idle');

  useEffect(() => {
    if (copy === 'idle') return;
    const timer = setTimeout(() => setCopy('idle'), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copy]);

  if (!platform) return null;

  async function copyLink() {
    setCopy((await copyText(window.location.href)) ? 'copied' : 'failed');
  }

  return (
    <div data-testid="in-app-hint" className="w-full max-w-[320px] rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-3 text-left text-sm leading-relaxed">
      <p className="m-0">
        <strong className="font-semibold">O login com o Google pode não funcionar no navegador deste app.</strong> {WAY_OUT[platform]}
      </p>
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        {platform === 'android' && (
          <a href={intentUrl()} className={buttonClass({ variant: 'primary', size: 'sm' }, 'whitespace-nowrap no-underline')}>
            <span aria-hidden="true" className="inline-flex"><ExternalLink size={16} /></span>
            Abrir no navegador
          </a>
        )}
        <Button size="sm" icon={copy === 'copied' ? <Check size={16} /> : <Copy size={16} />} onClick={() => void copyLink()} className="min-w-[8.5rem] whitespace-nowrap">
          {copy === 'copied' ? 'Link copiado' : 'Copiar link'}
        </Button>
        <output className={copy === 'failed' ? 'text-xs text-[var(--warn-ink)]' : 'sr-only'}>
          {copy === 'copied' ? 'Link copiado' : copy === 'failed' ? 'Não foi possível copiar. Use o menu do app.' : ''}
        </output>
      </div>
    </div>
  );
}
