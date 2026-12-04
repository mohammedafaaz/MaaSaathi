import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AlertTriangle, MessageCircle, RotateCcw, Send } from 'lucide-react';
import { Button, Notice } from '../components/ui';
import { useI18n } from '../i18n';
import { ServiceError, services, type AIConversationTurn } from '../integrations/api/services';

type ChatMessage = AIConversationTurn & {
  id: number;
  disclaimer?: string;
  emergency?: boolean;
};

type CompanionAccess = 'loading' | 'ready' | 'unauthenticated' | 'forbidden' | 'consent_required' | 'profile_missing' | 'unavailable';
type RetryRequest = { message: string; context: AIConversationTurn[] };

const MAX_MESSAGE_LENGTH = 2_000;
const MAX_CONTEXT_MESSAGES = 8;
const MAX_CONTEXT_CHARACTERS = 10_000;
const API_DISCLAIMER = 'MaaSaathi provides general information, not a diagnosis or a substitute for professional medical care.';

function getContext(messages: ChatMessage[], message: string): AIConversationTurn[] {
  const recent = messages.slice(-MAX_CONTEXT_MESSAGES);
  const context: AIConversationTurn[] = [];
  let characters = message.length;

  for (const turn of [...recent].reverse()) {
    if (characters + turn.content.length > MAX_CONTEXT_CHARACTERS) break;
    context.unshift({ role: turn.role, content: turn.content });
    characters += turn.content.length;
  }

  return context;
}

function conversationError(error: unknown, text: (english: string, kannada: string) => string): string {
  const status = error instanceof ServiceError ? error.status : 0;
  switch (status) {
    case 401: return text('Your sign-in has expired. Sign in again to continue.', 'ನಿಮ್ಮ ಸೈನ್-ಇನ್ ಅವಧಿ ಮುಗಿದಿದೆ. ಮುಂದುವರಿಸಲು ಮತ್ತೆ ಸೈನ್ ಇನ್ ಮಾಡಿ.');
    case 403: return text('This session can no longer use AI support. Review your AI consent in Privacy.', 'ಈ ಸೆಷನ್‌ನಲ್ಲಿ AI ಬೆಂಬಲ ಲಭ್ಯವಿಲ್ಲ. ಗೌಪ್ಯತೆ ವಿಭಾಗದಲ್ಲಿ ನಿಮ್ಮ AI ಸಮ್ಮತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.');
    case 413: return text('This message and recent conversation are too long. Shorten it and try again.', 'ಈ ಸಂದೇಶ ಮತ್ತು ಹಿಂದಿನ ಸಂಭಾಷಣೆ ತುಂಬಾ ಉದ್ದವಾಗಿದೆ. ಚಿಕ್ಕದಾಗಿ ಮಾಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.');
    case 422: return text('This message could not be validated. Check it and try again.', 'ಈ ಸಂದೇಶವನ್ನು ಪರಿಶೀಲಿಸಲಾಗಲಿಲ್ಲ. ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.');
    case 502: return text('The AI service could not provide a usable response. Please retry.', 'AI ಸೇವೆಯಿಂದ ಬಳಸಬಹುದಾದ ಉತ್ತರ ಸಿಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.');
    case 503: return text('AI support is temporarily unavailable. Please try again later or contact a care worker.', 'AI ಬೆಂಬಲ ತಾತ್ಕಾಲಿಕವಾಗಿ ಲಭ್ಯವಿಲ್ಲ. ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಆರೈಕೆ ಕಾರ್ಯಕರ್ತರನ್ನು ಸಂಪರ್ಕಿಸಿ.');
    case 504: return text('The response took too long. Please try again.', 'ಉತ್ತರ ಬರಲು ಹೆಚ್ಚು ಸಮಯವಾಯಿತು. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.');
    case 0: return text('Could not reach MaaSaathi. Check your connection and try again.', 'MaaSaathi ಅನ್ನು ಸಂಪರ್ಕಿಸಲಾಗಲಿಲ್ಲ. ನಿಮ್ಮ ಸಂಪರ್ಕವನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.');
    default: return text('Your message was not sent. Please try again.', 'ನಿಮ್ಮ ಸಂದೇಶ ಕಳುಹಿಸಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.');
  }
}

export function AICompanion() {
  const { text, language } = useI18n();
  const [access, setAccess] = useState<CompanionAccess>('loading');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [retryRequest, setRetryRequest] = useState<RetryRequest | null>(null);
  const messageId = useRef(0);

  useEffect(() => {
    let active = true;
    services.profile().then(profile => {
      if (active) setAccess(profile.consent.aiContact ? 'ready' : 'consent_required');
    }).catch(cause => {
      if (!active) return;
      if (cause instanceof ServiceError && cause.status === 401) setAccess('unauthenticated');
      else if (cause instanceof ServiceError && cause.status === 403) setAccess('forbidden');
      else if (cause instanceof ServiceError && cause.status === 404) setAccess('profile_missing');
      else setAccess('unavailable');
    });
    return () => { active = false; };
  }, []);

  const clearConversation = () => {
    setMessages([]);
    setDraft('');
    setError('');
    setRetryRequest(null);
  };

  const sendMessage = async (message: string, context: AIConversationTurn[]) => {
    const userMessageId = ++messageId.current;
    const userMessage: ChatMessage = { id: userMessageId, role: 'user', content: message };
    setMessages(current => [...current, userMessage].slice(-40));
    setDraft('');
    setBusy(true);
    setError('');
    setRetryRequest(null);

    try {
      const result = await services.aiConversation(message, context);
      const assistantMessage: ChatMessage = {
        id: ++messageId.current,
        role: 'assistant',
        content: result.response,
        disclaimer: result.disclaimer,
        emergency: result.emergency,
      };
      setMessages(current => [...current, assistantMessage].slice(-40));
    } catch (cause) {
      const status = cause instanceof ServiceError ? cause.status : 0;
      setMessages(current => current.filter(item => item.id !== userMessageId));
      if (status === 401 || status === 403) {
        setMessages([]);
        setAccess(status === 401 ? 'unauthenticated' : 'consent_required');
      } else {
        setError(conversationError(cause, text));
        setRetryRequest({ message, context });
      }
    } finally {
      setBusy(false);
    }
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = draft.trim();
    if (!message || busy || access !== 'ready') return;
    void sendMessage(message, getContext(messages, message));
  };

  const retry = () => {
    if (!retryRequest || busy) return;
    void sendMessage(retryRequest.message, retryRequest.context);
  };

  const latestEmergency = [...messages].reverse().find(item => item.role === 'assistant' && item.emergency);

  return (
    <section className="card ai-companion" aria-labelledby="ai-companion-title">
      <header className="ai-companion__header">
        <div>
          <span className="ai-companion__eyebrow"><MessageCircle size={16} /> {text('Private text conversation', 'ಖಾಸಗಿ ಪಠ್ಯ ಸಂಭಾಷಣೆ')}</span>
          <h2 id="ai-companion-title">{text('Your AI Companion', 'ನಿಮ್ಮ AI ಸಂಗಾತಿ')}</h2>
          <p>{text('Ask general postpartum questions in English or Kannada. Your messages stay in this page only and are not saved to your browser.', 'ಹೆರಿಗೆಯ ನಂತರದ ಸಾಮಾನ್ಯ ಪ್ರಶ್ನೆಗಳನ್ನು ಇಂಗ್ಲಿಷ್ ಅಥವಾ ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ. ನಿಮ್ಮ ಸಂದೇಶಗಳು ಈ ಪುಟದಲ್ಲಷ್ಟೇ ಇರುತ್ತವೆ; ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗುವುದಿಲ್ಲ.')}</p>
        </div>
        <Button
          type="button"
          variant="secondary"
          className="ai-companion__reset"
          onClick={clearConversation}
          disabled={busy || messages.length === 0}
          icon={<RotateCcw size={16} />}
        >
          {text('New conversation', 'ಹೊಸ ಸಂಭಾಷಣೆ')}
        </Button>
      </header>

      <Notice>
        {text('MaaSaathi offers general information, not diagnosis or treatment. For urgent danger, call local emergency services; in India call 112.', 'MaaSaathi ಸಾಮಾನ್ಯ ಮಾಹಿತಿಯನ್ನು ಮಾತ್ರ ನೀಡುತ್ತದೆ; ರೋಗನಿರ್ಣಯ ಅಥವಾ ಚಿಕಿತ್ಸೆ ಅಲ್ಲ. ತುರ್ತು ಅಪಾಯವಿದ್ದರೆ ಸ್ಥಳೀಯ ತುರ್ತು ಸೇವೆಗೆ ಕರೆ ಮಾಡಿ; ಭಾರತದಲ್ಲಿ 112ಕ್ಕೆ ಕರೆ ಮಾಡಿ.')}
      </Notice>

      {access === 'loading' && <p className="ai-companion__status" role="status">{text('Checking your session and AI consent…', 'ನಿಮ್ಮ ಸೆಷನ್ ಮತ್ತು AI ಸಮ್ಮತಿಯನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…')}</p>}
      {access === 'unauthenticated' && (
        <Notice tone="warning">{text('Please sign in with your mother account to use AI support.', 'AI ಬೆಂಬಲ ಬಳಸಲು ನಿಮ್ಮ ತಾಯಿ ಖಾತೆಯೊಂದಿಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ.')} <a href="/sign-in">{text('Sign in', 'ಸೈನ್ ಇನ್')}</a></Notice>
      )}
      {access === 'forbidden' && <Notice tone="danger">{text('This area is available only to an authorized mother account.', 'ಈ ವಿಭಾಗ ಅಧಿಕೃತ ತಾಯಿ ಖಾತೆಗೆ ಮಾತ್ರ ಲಭ್ಯವಿದೆ.')}</Notice>}
      {access === 'consent_required' && (
        <Notice tone="warning">{text('AI support is off because consent is not active. Review your choice in Privacy before starting a conversation.', 'ಸಮ್ಮತಿ ಸಕ್ರಿಯವಿಲ್ಲದ ಕಾರಣ AI ಬೆಂಬಲ ನಿಷ್ಕ್ರಿಯವಾಗಿದೆ. ಸಂಭಾಷಣೆ ಆರಂಭಿಸುವ ಮೊದಲು ಗೌಪ್ಯತೆ ವಿಭಾಗದಲ್ಲಿ ನಿಮ್ಮ ಆಯ್ಕೆಯನ್ನು ಪರಿಶೀಲಿಸಿ.')} <a href="/mother/privacy">{text('Review Privacy', 'ಗೌಪ್ಯತೆ ಪರಿಶೀಲಿಸಿ')}</a></Notice>
      )}
      {access === 'profile_missing' && (
        <Notice tone="warning">{text('Complete your mother profile before using AI support.', 'AI ಬೆಂಬಲ ಬಳಸುವ ಮೊದಲು ನಿಮ್ಮ ತಾಯಿ ಪ್ರೊಫೈಲ್ ಪೂರ್ಣಗೊಳಿಸಿ.')} <a href="/mother/register">{text('Complete profile', 'ಪ್ರೊಫೈಲ್ ಪೂರ್ಣಗೊಳಿಸಿ')}</a></Notice>
      )}
      {access === 'unavailable' && <Notice tone="danger">{text('We could not verify your session or AI consent. Please reload or try again later.', 'ನಿಮ್ಮ ಸೆಷನ್ ಅಥವಾ AI ಸಮ್ಮತಿಯನ್ನು ಪರಿಶೀಲಿಸಲಾಗಲಿಲ್ಲ. ಪುಟವನ್ನು ಮರುಲೋಡ್ ಮಾಡಿ ಅಥವಾ ನಂತರ ಪ್ರಯತ್ನಿಸಿ.')}</Notice>}

      {access === 'ready' && (
        <>
          {latestEmergency && (
            <div className="ai-companion__emergency" role="alert">
              <AlertTriangle size={21} aria-hidden="true" />
              <div>
                <strong>{text('Urgent help may be needed', 'ತುರ್ತು ಸಹಾಯ ಬೇಕಾಗಬಹುದು')}</strong>
                <p>{text('Please seek in-person help now. In India, call emergency services at 112. MaaSaathi has not contacted anyone for you.', 'ಈಗಲೇ ನೇರ ಸಹಾಯ ಪಡೆಯಿರಿ. ಭಾರತದಲ್ಲಿ 112ಕ್ಕೆ ಕರೆ ಮಾಡಿ. MaaSaathi ನಿಮ್ಮ ಪರವಾಗಿ ಯಾರನ್ನೂ ಸಂಪರ್ಕಿಸಿಲ್ಲ.')}</p>
                <a className="button button--danger" href="tel:112">{text('Call 112', '112ಕ್ಕೆ ಕರೆ ಮಾಡಿ')}</a>
              </div>
            </div>
          )}

          <div className="ai-companion__messages" role="log" aria-live="polite" aria-relevant="additions text">
            {messages.length === 0
              ? <p className="ai-companion__empty">{text('You can begin with what feels important today.', 'ಇಂದು ನಿಮಗೆ ಮುಖ್ಯವೆನಿಸುವ ವಿಷಯದಿಂದ ಆರಂಭಿಸಬಹುದು.')}</p>
              : messages.map(message => (
                <article className={`ai-companion__message ai-companion__message--${message.role}`} key={message.id}>
                  <strong>{message.role === 'user' ? text('You', 'ನೀವು') : 'MaaSaathi'}</strong>
                  <p>{message.content}</p>
                  {message.disclaimer && (
                    <small>
                      {message.disclaimer === API_DISCLAIMER
                        ? text(API_DISCLAIMER, 'MaaSaathi ಸಾಮಾನ್ಯ ಮಾಹಿತಿಯನ್ನು ಮಾತ್ರ ನೀಡುತ್ತದೆ; ಇದು ರೋಗನಿರ್ಣಯ ಅಥವಾ ವೃತ್ತಿಪರ ವೈದ್ಯಕೀಯ ಆರೈಕೆಗೆ ಪರ್ಯಾಯವಲ್ಲ.')
                        : message.disclaimer}
                    </small>
                  )}
                </article>
              ))}
            {busy && <p className="ai-companion__status" role="status">{text('MaaSaathi is preparing a response…', 'MaaSaathi ಉತ್ತರ ಸಿದ್ಧಪಡಿಸುತ್ತಿದೆ…')}</p>}
          </div>

          {error && (
            <div className="ai-companion__error" role="alert">
              <span>{error}</span>
              {retryRequest && <Button type="button" variant="secondary" onClick={retry} disabled={busy}>{text('Retry', 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ')}</Button>}
            </div>
          )}

          <form className="ai-companion__form" onSubmit={submit}>
            <label htmlFor="ai-companion-input">{text('Your message', 'ನಿಮ್ಮ ಸಂದೇಶ')}</label>
            <textarea
              id="ai-companion-input"
              value={draft}
              onChange={event => setDraft(event.target.value)}
              maxLength={MAX_MESSAGE_LENGTH}
              rows={3}
              disabled={busy}
              placeholder={text('What would you like to ask?', 'ನೀವು ಏನು ಕೇಳಲು ಬಯಸುತ್ತೀರಿ?')}
              aria-describedby="ai-companion-limit"
            />
            <div className="ai-companion__form-footer">
              <small id="ai-companion-limit">{text(`${draft.length}/${MAX_MESSAGE_LENGTH} characters`, `${draft.length}/${MAX_MESSAGE_LENGTH} ಅಕ್ಷರಗಳು`)}</small>
              <Button type="submit" disabled={busy || !draft.trim()} icon={<Send size={16} />}>
                {busy ? text('Thinking…', 'ಯೋಚಿಸುತ್ತಿದೆ…') : text('Send message', 'ಸಂದೇಶ ಕಳುಹಿಸಿ')}
              </Button>
            </div>
          </form>

          <p className="ai-companion__privacy">
            {text('Conversation history is held in page memory only. Closing or resetting this page clears it.', 'ಸಂಭಾಷಣೆ ಇತಿಹಾಸ ಪುಟದ ಮೆಮೊರಿಯಲ್ಲಿ ಮಾತ್ರ ಇರುತ್ತದೆ. ಪುಟ ಮುಚ್ಚಿದರೆ ಅಥವಾ ಮರುಹೊಂದಿಸಿದರೆ ಅಳಿಯುತ್ತದೆ.')}
            {' '}<a href="/mother/privacy">{text('Privacy choices', 'ಗೌಪ್ಯತೆ ಆಯ್ಕೆಗಳು')}</a>
          </p>
        </>
      )}
    </section>
  );
}
