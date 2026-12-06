# Insta Snake Finder 🐍

**Instagram Follower Relationship Analysis Platform (MERN Stack)**

Spot accounts you follow who don't follow you back, and compare manual Instagram JSON snapshots across time to catch people who followed you initially and silently unfollowed you later — **without ever entering your Instagram password**.

## Architecture & Features (v1 Normal Release)

- **Stack**: MongoDB (Mongoose), Express.js, React (Vite), Node.js
- **Responsive Design**: Built for mobile, tablet, and laptop/desktop screens (with collapsible mobile navigation drawer)
- **Data Acquisition**: Official Instagram JSON export upload (`followers_1.json`, `followers_N.json`, `following.json`, plus extended JSON with optional profile picture URLs)
- **Account Access**: Owner / authorized manager registration with ownership attestation
- **Snapshot Management**: Manual upload, naming, notes, inspection, deletion, Safe-List tagging, CSV/JSON export, and Snapshot A vs Snapshot B Snake Diff comparison
- **Guest Access**: Public landing page, interactive Initial-vs-Current demo sandbox, and ephemeral JSON scan
- **Analysis Display**: Username, profile picture (when present in JSON, with clean fallback initials), direct clickable Instagram profile link, relationship badges, and recorded timestamp
  
