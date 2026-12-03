import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PostpartumGuideContent } from './postpartum-guide';

describe('postpartum care guide', () => {
  it('renders five expandable English topics, disclaimer, and emergency guidance', () => {
    const markup = renderToStaticMarkup(createElement(PostpartumGuideContent, { language: 'en' }));
    expect((markup.match(/<details\b/g) ?? [])).toHaveLength(5);
    for (const title of ['Physical recovery', 'Nutrition', 'Breastfeeding', 'Mental wellness', 'Warning signs']) {
      expect(markup).toContain(title);
    }
    expect(markup).toContain('tel:112');
    expect(markup).toContain('112');
    expect(markup).toContain('does not replace professional medical advice');
    expect(markup).toContain('Seek urgent medical care');
  });

  it('renders Kannada guide content and the same emergency number', () => {
    const markup = renderToStaticMarkup(createElement(PostpartumGuideContent, { language: 'kn' }));
    for (const title of ['ದೈಹಿಕ ಚೇತರಿಕೆ', 'ಪೌಷ್ಟಿಕತೆ', 'ಸ್ತನ್ಯಪಾನ', 'ಮಾನಸಿಕ ಕ್ಷೇಮ', 'ಎಚ್ಚರಿಕೆಯ ಲಕ್ಷಣಗಳು']) {
      expect(markup).toContain(title);
    }
    expect(markup).toContain('tel:112');
    expect(markup).toContain('ವೃತ್ತಿಪರ ವೈದ್ಯಕೀಯ ಸಲಹೆ');
  });
});
