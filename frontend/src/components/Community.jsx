import React from 'react';
import { FiUsers, FiShare2 } from 'react-icons/fi';

const Community = () => {
  return (
    <div className="section-inner community-vertical">
      <div className="community-text">
        <p className="eyebrow">Save. Share. Learn.</p>
        <h2>Learn with others.</h2>
        <p className="section-subtitle">
          Join shared workspaces with classmates, add your own notes, and keep
          everyone aligned on the same study guide.
        </p>
        <ul className="community-list">
          <li>
            <span className="bullet" />
            Shared workspaces for each course or topic.
          </li>
          <li>
            <span className="bullet" />
            Keep summaries, flashcards, and links in one place.
          </li>
          <li>
            <span className="bullet" />
            Share a single link and everyone stays in sync.
          </li>
        </ul>
      </div>
      <div className="community-visual">
        <div className="imagePlaceholder">
                <img
                src="/home.jpeg"
                alt="WhisperLearn home preview"
                className="placeholderImage"
                />
            </div>
      </div>
    </div>
  );
};

export default Community;


