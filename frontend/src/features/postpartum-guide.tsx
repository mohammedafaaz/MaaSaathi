import { ChevronDown, PhoneCall } from 'lucide-react';
import { PageTop, WorkspaceShell } from '../components/Shells';
import { Badge, Notice, SectionHeading } from '../components/ui';
import { useI18n, type Language } from '../i18n';

type GuideSection = {
  id: string;
  title: string;
  summary: string;
  points: string[];
};

const guideContent: Record<Language, GuideSection[]> = {
  en: [
    {
      id: 'physical-recovery',
      title: 'Physical recovery',
      summary: 'Healing after birth can look different for each person.',
      points: [
        'Follow the guidance given by your maternity care team and attend the postnatal check-ins they recommend.',
        'Rest when you can and accept practical help from people you trust.',
        'Ask a health professional about new, worsening, or worrying symptoms. You do not need to work out a diagnosis yourself.',
      ],
    },
    {
      id: 'nutrition',
      title: 'Nutrition',
      summary: 'Choose familiar foods and fluids that work for you.',
      points: [
        'When possible, choose a variety of foods that are available and comfortable for you to eat.',
        'Drink fluids when you are thirsty and keep water within reach if that is helpful.',
        'Nutrition needs differ. Ask a qualified health professional if you have concerns about eating, drinking, or dietary restrictions.',
      ],
    },
    {
      id: 'breastfeeding',
      title: 'Breastfeeding',
      summary: 'Feeding journeys differ, and support is available.',
      points: [
        'A midwife, lactation professional, or health worker can offer practical support with feeding positions and latch.',
        'Contact a health professional if feeding is painful or you are worried about how feeding is going.',
        'You can ask for feeding support without needing to wait for a routine appointment.',
      ],
    },
    {
      id: 'mental-wellness',
      title: 'Mental wellness',
      summary: 'Your feelings deserve care, too.',
      points: [
        'If you feel overwhelmed, persistently low, or unusually anxious, consider telling someone you trust and speaking with a health professional.',
        'You deserve support even if you are unsure how to describe what you are feeling.',
        'If you have thoughts of harming yourself or your baby, seek urgent professional help now. If there is immediate danger in India, call 112.',
      ],
    },
    {
      id: 'warning-signs',
      title: 'Warning signs',
      summary: 'Some symptoms need urgent professional evaluation.',
      points: [
        'Seek urgent medical care for heavy vaginal bleeding (such as soaking a pad in an hour), trouble breathing, chest pain or a racing heartbeat, fainting, severe headache or vision changes, fever, or severe belly pain.',
        'Urgent evaluation is also needed for new pain or swelling in one leg or arm, or thoughts of harming yourself or your baby.',
        'This list is not complete. If something feels seriously wrong, contact a health professional promptly even if it is not listed here.',
      ],
    },
  ],
  kn: [
    {
      id: 'physical-recovery',
      title: 'ದೈಹಿಕ ಚೇತರಿಕೆ',
      summary: 'ಹೆರಿಗೆಯ ನಂತರದ ಚೇತರಿಕೆ ಪ್ರತಿಯೊಬ್ಬರಲ್ಲೂ ವಿಭಿನ್ನವಾಗಿರಬಹುದು.',
      points: [
        'ನಿಮ್ಮ ಹೆರಿಗೆ ಆರೈಕೆ ತಂಡ ನೀಡಿದ ಮಾರ್ಗದರ್ಶನವನ್ನು ಅನುಸರಿಸಿ ಮತ್ತು ಅವರು ಸೂಚಿಸಿದ ನಂತರದ ಭೇಟಿಗಳಿಗೆ ಹಾಜರಾಗಿ.',
        'ಸಾಧ್ಯವಾದಾಗ ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ ಮತ್ತು ನೀವು ನಂಬುವವರಿಂದ ಪ್ರಾಯೋಗಿಕ ಸಹಾಯ ಸ್ವೀಕರಿಸಿ.',
        'ಹೊಸದು, ಹೆಚ್ಚಾಗುತ್ತಿರುವುದು ಅಥವಾ ಚಿಂತೆಯುಂಟುಮಾಡುವ ಲಕ್ಷಣಗಳ ಬಗ್ಗೆ ಆರೋಗ್ಯ ವೃತ್ತಿಪರರನ್ನು ಕೇಳಿ. ನೀವೇ ರೋಗನಿರ್ಣಯ ಮಾಡಬೇಕಾಗಿಲ್ಲ.',
      ],
    },
    {
      id: 'nutrition',
      title: 'ಪೌಷ್ಟಿಕತೆ',
      summary: 'ನಿಮಗೆ ಹೊಂದುವ ಪರಿಚಿತ ಆಹಾರ ಮತ್ತು ದ್ರವಗಳನ್ನು ಆರಿಸಿ.',
      points: [
        'ಸಾಧ್ಯವಾದಾಗ, ಲಭ್ಯವಿರುವ ಮತ್ತು ನಿಮಗೆ ತಿನ್ನಲು ಅನುಕೂಲವಾದ ವಿವಿಧ ಆಹಾರಗಳನ್ನು ಆರಿಸಿ.',
        'ಬಾಯಾರಿಕೆಯಾದಾಗ ದ್ರವಗಳನ್ನು ಕುಡಿಯಿರಿ; ಅನುಕೂಲವಾದರೆ ನೀರನ್ನು ಹತ್ತಿರದಲ್ಲಿಡಿ.',
        'ಪೌಷ್ಟಿಕ ಅಗತ್ಯಗಳು ವ್ಯಕ್ತಿಯಿಂದ ವ್ಯಕ್ತಿಗೆ ಬದಲಾಗುತ್ತವೆ. ಆಹಾರ, ದ್ರವ ಸೇವನೆ ಅಥವಾ ಆಹಾರ ನಿರ್ಬಂಧಗಳ ಬಗ್ಗೆ ಚಿಂತೆ ಇದ್ದರೆ ಅರ್ಹ ಆರೋಗ್ಯ ವೃತ್ತಿಪರರನ್ನು ಕೇಳಿ.',
      ],
    },
    {
      id: 'breastfeeding',
      title: 'ಸ್ತನ್ಯಪಾನ',
      summary: 'ಮಗುವಿಗೆ ಹಾಲುಣಿಸುವ ಅನುಭವಗಳು ವಿಭಿನ್ನ; ಸಹಾಯ ಲಭ್ಯವಿದೆ.',
      points: [
        'ಹಾಲುಣಿಸುವ ಭಂಗಿ ಮತ್ತು ಮಗುವಿನ ಬಾಯಿ ಹಿಡಿತದ ಬಗ್ಗೆ ಸೂಲಗಿತ್ತಿ, ಸ್ತನ್ಯಪಾನ ತಜ್ಞರು ಅಥವಾ ಆರೋಗ್ಯ ಕಾರ್ಯಕರ್ತರು ಪ್ರಾಯೋಗಿಕ ನೆರವು ನೀಡಬಹುದು.',
        'ಹಾಲುಣಿಸುವಾಗ ನೋವಾಗುತ್ತಿದ್ದರೆ ಅಥವಾ ಹಾಲುಣಿಸುವಿಕೆಯ ಬಗ್ಗೆ ಚಿಂತೆ ಇದ್ದರೆ ಆರೋಗ್ಯ ವೃತ್ತಿಪರರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
        'ನಿಯಮಿತ ಭೇಟಿಯವರೆಗೆ ಕಾಯದೆ ಹಾಲುಣಿಸುವ ಸಹಾಯವನ್ನು ಕೇಳಬಹುದು.',
      ],
    },
    {
      id: 'mental-wellness',
      title: 'ಮಾನಸಿಕ ಕ್ಷೇಮ',
      summary: 'ನಿಮ್ಮ ಭಾವನೆಗಳಿಗೂ ಆರೈಕೆ ಅಗತ್ಯ.',
      points: [
        'ನಿಮಗೆ ತುಂಬಾ ಒತ್ತಡ, ನಿರಂತರ ದುಃಖ ಅಥವಾ ಸಾಮಾನ್ಯಕ್ಕಿಂತ ಹೆಚ್ಚು ಆತಂಕವಾಗಿದ್ದರೆ, ನಂಬಿಕೆಯ ವ್ಯಕ್ತಿಗೆ ತಿಳಿಸಿ ಆರೋಗ್ಯ ವೃತ್ತಿಪರರೊಂದಿಗೆ ಮಾತನಾಡಿ.',
        'ನಿಮ್ಮ ಭಾವನೆಗಳನ್ನು ಹೇಗೆ ವಿವರಿಸಬೇಕೆಂದು ತಿಳಿಯದಿದ್ದರೂ ನಿಮಗೆ ಬೆಂಬಲ ಸಿಗಬೇಕು.',
        'ನಿಮಗೆ ಅಥವಾ ಮಗುವಿಗೆ ಹಾನಿ ಮಾಡುವ ಆಲೋಚನೆಗಳು ಬಂದರೆ ತಕ್ಷಣ ವೃತ್ತಿಪರ ಸಹಾಯ ಪಡೆಯಿರಿ. ಭಾರತದಲ್ಲಿ ತಕ್ಷಣದ ಅಪಾಯವಿದ್ದರೆ 112ಕ್ಕೆ ಕರೆಮಾಡಿ.',
      ],
    },
    {
      id: 'warning-signs',
      title: 'ಎಚ್ಚರಿಕೆಯ ಲಕ್ಷಣಗಳು',
      summary: 'ಕೆಲವು ಲಕ್ಷಣಗಳಿಗೆ ತುರ್ತು ವೃತ್ತಿಪರ ಮೌಲ್ಯಮಾಪನ ಅಗತ್ಯ.',
      points: [
        'ತೀವ್ರ ಯೋನಿ ರಕ್ತಸ್ರಾವ (ಒಂದು ಗಂಟೆಯಲ್ಲಿ ಪ್ಯಾಡ್ ನೆನೆಯುವಷ್ಟು), ಉಸಿರಾಟದ ತೊಂದರೆ, ಎದೆ ನೋವು ಅಥವಾ ವೇಗದ ಹೃದಯ ಬಡಿತ, ಮೂರ್ಛೆ, ತೀವ್ರ ತಲೆನೋವು ಅಥವಾ ದೃಷ್ಟಿ ಬದಲಾವಣೆ, ಜ್ವರ ಅಥವಾ ತೀವ್ರ ಹೊಟ್ಟೆನೋವು ಇದ್ದರೆ ತುರ್ತು ವೈದ್ಯಕೀಯ ಆರೈಕೆ ಪಡೆಯಿರಿ.',
        'ಒಂದು ಕೈ ಅಥವಾ ಕಾಲಿನಲ್ಲಿ ಹೊಸ ನೋವು ಅಥವಾ ಊತ, ಅಥವಾ ನಿಮಗೆ/ಮಗುವಿಗೆ ಹಾನಿ ಮಾಡುವ ಆಲೋಚನೆಗಳಿದ್ದರೂ ತುರ್ತು ಮೌಲ್ಯಮಾಪನ ಪಡೆಯಿರಿ.',
        'ಈ ಪಟ್ಟಿ ಸಂಪೂರ್ಣವಲ್ಲ. ಗಂಭೀರವಾಗಿ ಏನೋ ಸರಿಯಿಲ್ಲವೆಂದು ಅನಿಸಿದರೆ, ಇಲ್ಲಿ ಉಲ್ಲೇಖಿಸದಿದ್ದರೂ ಕೂಡ ತಕ್ಷಣ ಆರೋಗ್ಯ ವೃತ್ತಿಪರರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
      ],
    },
  ],
};

const pageCopy = {
  en: {
    title: 'Postpartum Care Guide',
    description: 'Simple, educational information for the weeks after birth. Open a topic to read more.',
    emergencyTitle: 'Need urgent help?',
    emergencyBody: 'For an emergency in India, call 112. MaaSaathi cannot contact emergency services for you.',
    call: 'Call 112',
    disclaimer: 'This guide is for education only. It does not provide a diagnosis or personalized care plan and does not replace professional medical advice, diagnosis, or treatment. Contact your maternity care team about your own health concerns.',
    sources: 'Sources',
    cdc: 'CDC urgent maternal warning signs',
    who: 'WHO postnatal care recommendations',
    india: 'India Emergency Response Support System',
  },
  kn: {
    title: 'ಹೆರಿಗೆಯ ನಂತರದ ಆರೈಕೆ ಮಾರ್ಗದರ್ಶಿ',
    description: 'ಹೆರಿಗೆಯ ನಂತರದ ವಾರಗಳಿಗಾಗಿ ಸರಳ ಮಾಹಿತಿ. ಇನ್ನಷ್ಟು ಓದಲು ವಿಷಯವನ್ನು ತೆರೆಯಿರಿ.',
    emergencyTitle: 'ತುರ್ತು ಸಹಾಯ ಬೇಕೇ?',
    emergencyBody: 'ಭಾರತದಲ್ಲಿ ತುರ್ತು ಪರಿಸ್ಥಿತಿಯಲ್ಲಿ 112ಕ್ಕೆ ಕರೆಮಾಡಿ. MaaSaathi ನಿಮ್ಮ ಪರವಾಗಿ ತುರ್ತು ಸೇವೆಗಳಿಗೆ ಕರೆ ಮಾಡಲು ಸಾಧ್ಯವಿಲ್ಲ.',
    call: '112ಕ್ಕೆ ಕರೆಮಾಡಿ',
    disclaimer: 'ಈ ಮಾರ್ಗದರ್ಶಿ ಶಿಕ್ಷಣಕ್ಕಾಗಿ ಮಾತ್ರ. ಇದು ರೋಗನಿರ್ಣಯ ಅಥವಾ ವೈಯಕ್ತಿಕ ಆರೈಕೆ ಯೋಜನೆ ನೀಡುವುದಿಲ್ಲ ಮತ್ತು ವೃತ್ತಿಪರ ವೈದ್ಯಕೀಯ ಸಲಹೆ, ರೋಗನಿರ್ಣಯ ಅಥವಾ ಚಿಕಿತ್ಸೆಗೆ ಪರ್ಯಾಯವಲ್ಲ. ನಿಮ್ಮ ಆರೋಗ್ಯದ ಚಿಂತೆಗಳಿಗಾಗಿ ಹೆರಿಗೆ ಆರೈಕೆ ತಂಡವನ್ನು ಸಂಪರ್ಕಿಸಿ.',
    sources: 'ಮಾಹಿತಿ ಮೂಲಗಳು',
    cdc: 'CDC ತುರ್ತು ತಾಯಂದಿರ ಎಚ್ಚರಿಕೆಯ ಲಕ್ಷಣಗಳು',
    who: 'WHO ಹೆರಿಗೆಯ ನಂತರದ ಆರೈಕೆ ಶಿಫಾರಸುಗಳು',
    india: 'ಭಾರತ ತುರ್ತು ಪ್ರತಿಕ್ರಿಯೆ ವ್ಯವಸ್ಥೆ',
  },
} as const;

export function PostpartumCareGuidePage() {
  const { text, language } = useI18n();
  return <WorkspaceShell>
    <PageTop
      backHref="/mother/home"
      eyebrow={text('Mother space', 'ತಾಯಿಯ ಸ್ಥಳ')}
      title={text(pageCopy.en.title, pageCopy.kn.title)}
      description={text(pageCopy.en.description, pageCopy.kn.description)}
    />
    <PostpartumGuideContent language={language} />
  </WorkspaceShell>;
}

export function PostpartumGuideContent({ language }: { language: Language }) {
  const copy = pageCopy[language];
  const sections = guideContent[language];
  return <div className="postpartum-guide">
    <SectionHeading
      eyebrow={language === 'kn' ? 'ಮಾಹಿತಿ ಮತ್ತು ಬೆಂಬಲ' : 'Information and support'}
      title={language === 'kn' ? 'ನಿಮಗೆ ಬೇಕಾದ ವಿಷಯವನ್ನು ಆರಿಸಿ' : 'Choose a topic when you need it'}
      description={language === 'kn' ? 'ಪ್ರತಿ ಕಾರ್ಡ್ ತೆರೆಯಲು ಅದರ ಶೀರ್ಷಿಕೆಯ ಮೇಲೆ ಒತ್ತಿ.' : 'Select a card heading to expand its information.'}
    />
    <div className="postpartum-guide__grid">
      {sections.map((section, index) => <details className={`postpartum-guide__card postpartum-guide__card--${section.id}`} key={section.id}>
        <summary>
          <span className="postpartum-guide__summary-copy">
            <span className="postpartum-guide__number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            <span><strong>{section.title}</strong><small>{section.summary}</small></span>
          </span>
          <ChevronDown size={20} aria-hidden="true" />
        </summary>
        <ul className="postpartum-guide__points">{section.points.map(point => <li key={point}>{point}</li>)}</ul>
      </details>)}
    </div>
    <section className="postpartum-guide__emergency" aria-labelledby="postpartum-emergency-title">
      <div>
        <Badge tone="danger">{copy.emergencyTitle}</Badge>
        <h2 id="postpartum-emergency-title">{copy.emergencyTitle}</h2>
        <p>{copy.emergencyBody}</p>
      </div>
      <a className="button button--danger" href="tel:112"><PhoneCall size={17} aria-hidden="true" />{copy.call}</a>
    </section>
    <Notice tone="info">{copy.disclaimer}</Notice>
    <nav className="postpartum-guide__sources" aria-label={copy.sources}>
      <strong>{copy.sources}</strong>
      <a href="https://www.cdc.gov/hearher/maternal-warning-signs/index.html" target="_blank" rel="noreferrer">{copy.cdc}</a>
      <a href="https://www.who.int/publications/b/63299" target="_blank" rel="noreferrer">{copy.who}</a>
      <a href="https://www.mha.gov.in/emergency-response-support-system-erss" target="_blank" rel="noreferrer">{copy.india}</a>
    </nav>
  </div>;
}
