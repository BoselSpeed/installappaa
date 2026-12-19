import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from './UI/Icon';

const FRAME_QUERY = '(min-width: 1024px)';

const formatTime = (language) =>
  new Intl.DateTimeFormat(language?.startsWith('ar') ? 'ar' : 'en', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());

/**
 * The stage is a presentation shell, not a second app: at desktop widths the
 * real app is rendered in a phone-sized browsing context so every route,
 * breakpoint and RTL/LTR rule behaves exactly as it does on a handset.
 * Below the breakpoint there is no shell at all — the app is the page.
 */
export const usePhoneStage = () => {
  const [framed, setFramed] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(FRAME_QUERY).matches
  );
  const exited = useRef(false);

  useEffect(() => {
    const query = window.matchMedia(FRAME_QUERY);
    const onChange = (event) => setFramed(!exited.current && event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const exit = useCallback(() => {
    exited.current = true;
    setFramed(false);
  }, []);

  return [framed, exit];
};

const StatusBar = ({ language }) => {
  const [time, setTime] = useState(() => formatTime(language));

  useEffect(() => {
    const update = () => setTime(formatTime(language));
    update();
    const timer = window.setInterval(update, 30_000);
    return () => window.clearInterval(timer);
  }, [language]);

  return (
    <div className="phone-device__status" aria-hidden="true">
      <span className="phone-device__time">{time}</span>
      <span className="phone-device__island" />
      <span className="phone-device__signals">
        <svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor">
          <rect x="0" y="8" width="2.5" height="4" rx="0.6" />
          <rect x="4.5" y="6" width="2.5" height="6" rx="0.6" />
          <rect x="9" y="3" width="2.5" height="9" rx="0.6" />
          <rect x="13.5" y="0" width="2.5" height="12" rx="0.6" />
        </svg>
        <svg width="15" height="12" viewBox="0 0 15 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <path d="M1 4.2a10 10 0 0 1 13 0" />
          <path d="M3.6 7a6.2 6.2 0 0 1 7.8 0" />
          <circle cx="7.5" cy="10" r="1.1" fill="currentColor" stroke="none" />
        </svg>
        <svg width="23" height="12" viewBox="0 0 23 12" fill="none" stroke="currentColor" strokeWidth="1.2">
          <rect x="0.6" y="0.6" width="19" height="10.8" rx="3" />
          <rect x="2.2" y="2.2" width="14" height="7.6" rx="1.8" fill="currentColor" stroke="none" />
          <path d="M21.2 4v4a2 2 0 0 0 0-4z" fill="currentColor" stroke="none" />
        </svg>
      </span>
    </div>
  );
};

export const PhoneStage = ({ onExit }) => {
  const { t, i18n } = useTranslation();
  const frameRef = useRef(null);
  const initialPath = useRef(
    typeof window === 'undefined'
      ? '/'
      : window.location.pathname + window.location.search + window.location.hash
  );

  useEffect(() => {
    const onRoute = (event) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data;
      if (!data || data.type !== 'fiqh:route' || typeof data.path !== 'string') return;
      if (!data.path.startsWith('/')) return;
      window.history.replaceState(window.history.state, '', data.path);
    };
    window.addEventListener('message', onRoute);
    return () => window.removeEventListener('message', onRoute);
  }, []);

  const openFullScreen = () => {
    let path = initialPath.current;
    try {
      const frameWindow = frameRef.current?.contentWindow;
      if (frameWindow && frameWindow.location.origin === window.location.origin) {
        path =
          frameWindow.location.pathname +
          frameWindow.location.search +
          frameWindow.location.hash;
      }
    } catch {
      // A blocked frame just keeps the path the stage opened with.
    }
    window.history.replaceState(window.history.state, '', path || '/');
    onExit();
  };

  return (
    <div className="phone-stage">
      <svg className="phone-stage__motif" viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <rect x="25" y="10" width="50" height="80" rx="1" stroke="currentColor" strokeWidth="1" />
        <rect x="10" y="25" width="80" height="50" rx="1" stroke="currentColor" strokeWidth="1" transform="rotate(45 50 50)" />
      </svg>

      <div className="phone-stage__inner">
        <div className="phone-stage__mast">
          <Icon name="book" size="sm" />
          <span>{t('app_name')}</span>
        </div>

        <div className="phone-device">
          <span className="phone-device__button phone-device__button--volume" aria-hidden="true" />
          <span className="phone-device__button phone-device__button--mute" aria-hidden="true" />
          <span className="phone-device__button phone-device__button--power" aria-hidden="true" />

          <div className="phone-device__screen">
            <StatusBar language={i18n.language} />
            <iframe
              ref={frameRef}
              className="phone-device__frame"
              src={initialPath.current}
              title={t('app_name')}
            />
          </div>

          <span className="phone-device__home" aria-hidden="true" />
        </div>

        <p className="phone-stage__caption">{t('stage_caption')}</p>
        <button type="button" className="phone-stage__action" onClick={openFullScreen}>
          <Icon name="maximize" size="sm" />
          <span>{t('open_full_app')}</span>
        </button>
      </div>
    </div>
  );
};
