
import React from 'react';
import { Instagram, Linkedin, ArrowUpRight } from 'lucide-react';

export function DeveloperProfile() {
  return (
    <section className="developer-section">
      <div className="developer-container">
        <div className="developer-heading">
          <span className="developer-eyebrow">THE CREATOR</span>
          <h2>Behind the <span>Build.</span></h2>
        </div>

        <div className="developer-card">
          <div className="developer-photo">
            <img
              src="/images/arvin-profile.webp"
              alt="Arvin Puvitharan"
            />
          </div>

          <div className="developer-info">
            <span className="developer-label">DEVELOPER</span>

            <h3>Arvin Puvitharan</h3>

            <p>
              I'm Arvin Puvitharan, an IT undergraduate.
              Building ideas into reality, one line of code at a time.
            </p>

            <div className="developer-socials">
              <a
                href="https://www.instagram.com/arvin__05/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <Instagram size={19} />
                Instagram
                <ArrowUpRight size={15} />
              </a>

              <a
                href="https://www.linkedin.com/in/arvin-puvitharan/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
              >
                <Linkedin size={19} />
                LinkedIn
                <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default DeveloperProfile;
