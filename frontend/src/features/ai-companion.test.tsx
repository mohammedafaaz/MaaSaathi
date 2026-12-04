// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../i18n';
import { ServiceError, services, type AIConversationResponse, type MotherProfile } from '../integrations/api/services';
import { AICompanion } from './ai-companion';

vi.mock('../integrations/api/services', () => ({
  ServiceError: class ServiceError extends Error {
    constructor(public readonly status: number, message: string) {
      super(message);
      this.name = 'ServiceError';
    }
  },
  services: {
    profile: vi.fn(),
    aiConversation: vi.fn(),
  },
}));

const profile: MotherProfile = {
  id: 'mother-test',
  name: 'Test Mother',
  age: 28,
  preferredLanguage: 'en',
  contactMethod: 'none',
  consent: { storeReports: false, aiContact: true, professionalSharing: false },
  demo_only: false,
};

const answer: AIConversationResponse = {
  response: 'Rest when you can and contact your care team with concerns.',
  disclaimer: 'MaaSaathi provides general information, not a diagnosis or a substitute for professional medical care.',
  emergency: false,
};

function renderCompanion(language: 'en' | 'kn' = 'en') {
  window.localStorage.clear();
  window.sessionStorage.clear();
  if (language === 'kn') window.localStorage.setItem('maasaathi-language', 'kn');
  return render(<I18nProvider><AICompanion /></I18nProvider>);
}

async function readyComposer() {
  return screen.findByRole('textbox', { name: 'Your message' });
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(services.profile).mockResolvedValue(profile);
  vi.mocked(services.aiConversation).mockResolvedValue(answer);
});

afterEach(cleanup);

describe('AI Companion', () => {
  it('sends a message, shows the response and disclaimer, and passes in-memory context', async () => {
    renderCompanion();
    const composer = await readyComposer();
    fireEvent.change(composer, { target: { value: 'How can I rest after delivery?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    expect(await screen.findByText(answer.response)).not.toBeNull();
    expect(screen.getByText(answer.disclaimer)).not.toBeNull();
    expect(services.aiConversation).toHaveBeenCalledWith('How can I rest after delivery?', []);
  });

  it('shows a loading state while the request is pending', async () => {
    let resolveResponse!: (result: AIConversationResponse) => void;
    vi.mocked(services.aiConversation).mockReturnValueOnce(new Promise(resolve => { resolveResponse = resolve; }));
    renderCompanion();
    const composer = await readyComposer();
    fireEvent.change(composer, { target: { value: 'What can help me rest?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    expect(screen.getByRole('status').textContent).toContain('preparing a response');
    expect(screen.getByRole('button', { name: 'Thinking…' }).hasAttribute('disabled')).toBe(true);
    await act(async () => resolveResponse(answer));
    expect(await screen.findByText(answer.response)).not.toBeNull();
  });

  it('offers retry for network and AI service failures', async () => {
    const failures = [
      [0, 'Could not reach MaaSaathi'],
      [413, 'too long'],
      [422, 'could not be validated'],
      [502, 'usable response'],
      [503, 'temporarily unavailable'],
      [504, 'too long'],
    ] as const;

    for (const [status, message] of failures) {
      vi.resetAllMocks();
      vi.mocked(services.profile).mockResolvedValue(profile);
      vi.mocked(services.aiConversation)
        .mockRejectedValueOnce(new ServiceError(status, 'backend detail'))
        .mockResolvedValueOnce(answer);
      const { unmount } = renderCompanion();
      const composer = await readyComposer();
      fireEvent.change(composer, { target: { value: 'Please help me understand recovery.' } });
      fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

      const alert = await screen.findByRole('alert');
      expect(alert.textContent).toContain(message);
      fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
      expect(await screen.findByText(answer.response)).not.toBeNull();
      expect(services.aiConversation).toHaveBeenCalledTimes(2);
      unmount();
    }
  });

  it('blocks chat when consent is missing and after the API revokes consent', async () => {
    vi.mocked(services.profile).mockResolvedValue({
      ...profile,
      consent: { ...profile.consent, aiContact: false },
    });
    const firstRender = renderCompanion();
    expect(await screen.findByText(/AI support is off because consent is not active/)).not.toBeNull();
    expect(screen.queryByRole('textbox', { name: 'Your message' })).toBeNull();
    expect(services.aiConversation).not.toHaveBeenCalled();

    firstRender.unmount();
    vi.resetAllMocks();
    vi.mocked(services.profile).mockResolvedValue(profile);
    vi.mocked(services.aiConversation).mockRejectedValueOnce(new ServiceError(403, 'consent required'));
    renderCompanion();
    const composer = await readyComposer();
    fireEvent.change(composer, { target: { value: 'A private concern' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));
    expect(await screen.findByText(/AI support is off because consent is not active/)).not.toBeNull();
    expect(screen.queryByText('A private concern')).toBeNull();
  });

  it('handles unauthorized sessions without retaining the conversation', async () => {
    vi.mocked(services.profile).mockRejectedValueOnce(new ServiceError(401, 'unauthorized'));
    renderCompanion();
    expect(await screen.findByRole('link', { name: 'Sign in' })).not.toBeNull();
    expect(screen.queryByRole('textbox', { name: 'Your message' })).toBeNull();
  });

  it('clears the in-memory conversation when the conversation API returns 401', async () => {
    vi.mocked(services.aiConversation).mockRejectedValueOnce(new ServiceError(401, 'unauthorized'));
    renderCompanion();
    const composer = await readyComposer();
    fireEvent.change(composer, { target: { value: 'A private question' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    expect(await screen.findByRole('link', { name: 'Sign in' })).not.toBeNull();
    expect(screen.queryByText('A private question')).toBeNull();
    expect(screen.queryByRole('textbox', { name: 'Your message' })).toBeNull();
  });

  it('prominently displays emergency guidance and a user-initiated dial link', async () => {
    vi.mocked(services.aiConversation).mockResolvedValueOnce({
      ...answer,
      response: 'Seek urgent help now.',
      emergency: true,
    });
    renderCompanion();
    const composer = await readyComposer();
    fireEvent.change(composer, { target: { value: 'I may need urgent help.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    expect(await screen.findByRole('alert')).not.toBeNull();
    expect(screen.getByRole('link', { name: 'Call 112' }).getAttribute('href')).toBe('tel:112');
    expect(screen.getByText('Seek urgent help now.')).not.toBeNull();
  });

  it('renders Kannada controls and clears a conversation on reset without browser persistence', async () => {
    vi.mocked(services.aiConversation)
      .mockResolvedValueOnce(answer)
      .mockResolvedValueOnce({ ...answer, response: 'A second response.' });
    renderCompanion('kn');
    const composer = await screen.findByRole('textbox', { name: 'ನಿಮ್ಮ ಸಂದೇಶ' });
    expect(screen.getByRole('heading', { name: 'ನಿಮ್ಮ AI ಸಂಗಾತಿ' })).not.toBeNull();

    fireEvent.change(composer, { target: { value: 'How can I rest?' } });
    fireEvent.click(screen.getByRole('button', { name: 'ಸಂದೇಶ ಕಳುಹಿಸಿ' }));
    expect(await screen.findByText(answer.response)).not.toBeNull();
    expect(screen.getByText('MaaSaathi ಸಾಮಾನ್ಯ ಮಾಹಿತಿಯನ್ನು ಮಾತ್ರ ನೀಡುತ್ತದೆ; ಇದು ರೋಗನಿರ್ಣಯ ಅಥವಾ ವೃತ್ತಿಪರ ವೈದ್ಯಕೀಯ ಆರೈಕೆಗೆ ಪರ್ಯಾಯವಲ್ಲ.')).not.toBeNull();
    fireEvent.change(screen.getByRole('textbox', { name: 'ನಿಮ್ಮ ಸಂದೇಶ' }), { target: { value: 'Another question' } });
    fireEvent.click(screen.getByRole('button', { name: 'ಸಂದೇಶ ಕಳುಹಿಸಿ' }));
    await screen.findByText('A second response.');

    expect(services.aiConversation).toHaveBeenNthCalledWith(2, 'Another question', [
      { role: 'user', content: 'How can I rest?' },
      { role: 'assistant', content: answer.response },
    ]);
    expect(window.localStorage.getItem('How can I rest?')).toBeNull();
    expect(window.sessionStorage.length).toBe(0);

    fireEvent.click(screen.getByRole('button', { name: 'ಹೊಸ ಸಂಭಾಷಣೆ' }));
    await waitFor(() => expect(screen.queryByText('A second response.')).toBeNull());
    expect(screen.getByText('ಇಂದು ನಿಮಗೆ ಮುಖ್ಯವೆನಿಸುವ ವಿಷಯದಿಂದ ಆರಂಭಿಸಬಹುದು.')).not.toBeNull();
  });
});
