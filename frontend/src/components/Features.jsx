import React from 'react';
import { FiHeadphones, FiZap, FiBookOpen } from 'react-icons/fi';

const features = [
  {
    id: 1,
    icon: <FiHeadphones />,
    title: 'Capture every lecture',
    description:
      'Upload live recordings or podcasts and keep all your learning audio in one focused workspace.',
      image: "/trans.jpeg"
  },
  {
    id: 2,
    icon: <FiBookOpen />,
    title: 'Summarise & organise',
    description:
      'Turn hours of content into concise summaries, timelines, and structured sections automatically.',
      image: "/summ.jpeg"
  },
  {
    id: 3,
    icon: <FiZap />,
    title: 'Generate study material',
    description:
      'Create flashcards and quizzes that stay linked to your original audio and notes.',
      image: "/fl.jpeg"
  },
];

const Features = () => {
  return (
    <div className="section-inner features-section">
      <header className="section-header features-header">
        <p className="eyebrow">Our Features</p>
        <h2>Learn smart. Learn fast.</h2>
        <p className="section-subtitle">
          Every upload becomes a workspace where summaries, highlights, and
          study material stay in sync.
        </p>
      </header>
      <div className="features-grid">
        {features.map((feature, index) => (
          <article
            key={feature.id}
            className="feature-card glass-panel reveal-on-scroll"
            style={{ transitionDelay: `${index * 80}ms` }}
          >
            <div className="feature-icon">{feature.icon}</div>
            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
            <div className="imagePlaceholder small">
                <img
                    src={feature.image}
                    alt={`${feature.title} preview`}
                />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export default Features;


