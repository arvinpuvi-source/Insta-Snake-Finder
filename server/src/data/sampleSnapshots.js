/**
 * Sample Instagram Snapshots for Guest Exploration ("Explore website")
 * Demonstrates:
 *  - Initial Phase snapshot (when close friends followed back)
 *  - Current Phase snapshot (after some "snakes" silently unfollowed!)
 *  - Includes username, profile link, and profile picture where available
 */

export const SAMPLE_BASELINE_SNAPSHOT = {
  id: 'demo-phase-1',
  label: 'Initial Phase — Jan 2026',
  capturedAt: '2026-01-15T10:30:00.000Z',
  followers: [
    {
      username: 'rohan_verma',
      displayName: 'Rohan Verma',
      profileUrl: 'https://www.instagram.com/rohan_verma/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=rohan_verma',
      timestamp: 1736000000,
    },
    {
      username: 'priya_sharma.art',
      displayName: 'Priya Sharma',
      profileUrl: 'https://www.instagram.com/priya_sharma.art/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=priya_sharma',
      timestamp: 1735800000,
    },
    {
      username: 'karthik_dev',
      displayName: 'Karthik Nair',
      profileUrl: 'https://www.instagram.com/karthik_dev/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=karthik_dev',
      timestamp: 1735500000,
    },
    {
      username: 'neha_travels',
      displayName: 'Neha Kapoor',
      profileUrl: 'https://www.instagram.com/neha_travels/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=neha_travels',
      timestamp: 1735200000,
    },
    {
      username: 'arjun_lifts',
      displayName: 'Arjun Mehta',
      profileUrl: 'https://www.instagram.com/arjun_lifts/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=arjun_lifts',
      timestamp: 1735000000,
    },
    {
      username: 'ananya_creates',
      displayName: 'Ananya Rao',
      profileUrl: 'https://www.instagram.com/ananya_creates/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=ananya_creates',
      timestamp: 1734700000,
    },
    {
      username: 'vikram_clicks',
      displayName: 'Vikram Singh',
      profileUrl: 'https://www.instagram.com/vikram_clicks/',
      avatarUrl: null,
      timestamp: 1734400000,
    },
    {
      username: 'college_meme_club',
      displayName: 'Campus Memes',
      profileUrl: 'https://www.instagram.com/college_meme_club/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=college_meme_club',
      timestamp: 1734100000,
    },
  ],
  following: [
    {
      username: 'rohan_verma',
      displayName: 'Rohan Verma',
      profileUrl: 'https://www.instagram.com/rohan_verma/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=rohan_verma',
      timestamp: 1736000100,
    },
    {
      username: 'priya_sharma.art',
      displayName: 'Priya Sharma',
      profileUrl: 'https://www.instagram.com/priya_sharma.art/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=priya_sharma',
      timestamp: 1735800100,
    },
    {
      username: 'karthik_dev',
      displayName: 'Karthik Nair',
      profileUrl: 'https://www.instagram.com/karthik_dev/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=karthik_dev',
      timestamp: 1735500100,
    },
    {
      username: 'neha_travels',
      displayName: 'Neha Kapoor',
      profileUrl: 'https://www.instagram.com/neha_travels/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=neha_travels',
      timestamp: 1735200100,
    },
    {
      username: 'arjun_lifts',
      displayName: 'Arjun Mehta',
      profileUrl: 'https://www.instagram.com/arjun_lifts/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=arjun_lifts',
      timestamp: 1735000100,
    },
    {
      username: 'ananya_creates',
      displayName: 'Ananya Rao',
      profileUrl: 'https://www.instagram.com/ananya_creates/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=ananya_creates',
      timestamp: 1734700100,
    },
    {
      username: 'natgeo',
      displayName: 'National Geographic',
      profileUrl: 'https://www.instagram.com/natgeo/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=natgeo',
      timestamp: 1733000000,
    },
    {
      username: 'nike',
      displayName: 'Nike',
      profileUrl: 'https://www.instagram.com/nike/',
      avatarUrl: null,
      timestamp: 1732500000,
    },
  ],
};

export const SAMPLE_CURRENT_SNAPSHOT = {
  id: 'demo-phase-2',
  label: 'Current Phase — Dec 2026',
  capturedAt: '2026-12-04T12:00:00.000Z',
  followers: [
    // Notice: rohan_verma, neha_travels, and arjun_lifts unfollowed!
    {
      username: 'priya_sharma.art',
      displayName: 'Priya Sharma',
      profileUrl: 'https://www.instagram.com/priya_sharma.art/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=priya_sharma',
      timestamp: 1735800000,
    },
    {
      username: 'karthik_dev',
      displayName: 'Karthik Nair',
      profileUrl: 'https://www.instagram.com/karthik_dev/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=karthik_dev',
      timestamp: 1735500000,
    },
    {
      username: 'ananya_creates',
      displayName: 'Ananya Rao',
      profileUrl: 'https://www.instagram.com/ananya_creates/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=ananya_creates',
      timestamp: 1734700000,
    },
    {
      username: 'vikram_clicks',
      displayName: 'Vikram Singh',
      profileUrl: 'https://www.instagram.com/vikram_clicks/',
      avatarUrl: null,
      timestamp: 1734400000,
    },
    {
      username: 'college_meme_club',
      displayName: 'Campus Memes',
      profileUrl: 'https://www.instagram.com/college_meme_club/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=college_meme_club',
      timestamp: 1734100000,
    },
    {
      username: 'maya_codes',
      displayName: 'Maya Krishnan',
      profileUrl: 'https://www.instagram.com/maya_codes/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=maya_codes',
      timestamp: 1764000000,
    },
    {
      username: 'samir_beats',
      displayName: 'Samir Patel',
      profileUrl: 'https://www.instagram.com/samir_beats/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=samir_beats',
      timestamp: 1764500000,
    },
  ],
  following: [
    {
      username: 'rohan_verma',
      displayName: 'Rohan Verma',
      profileUrl: 'https://www.instagram.com/rohan_verma/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=rohan_verma',
      timestamp: 1736000100,
    },
    {
      username: 'priya_sharma.art',
      displayName: 'Priya Sharma',
      profileUrl: 'https://www.instagram.com/priya_sharma.art/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=priya_sharma',
      timestamp: 1735800100,
    },
    {
      username: 'karthik_dev',
      displayName: 'Karthik Nair',
      profileUrl: 'https://www.instagram.com/karthik_dev/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=karthik_dev',
      timestamp: 1735500100,
    },
    {
      username: 'neha_travels',
      displayName: 'Neha Kapoor',
      profileUrl: 'https://www.instagram.com/neha_travels/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=neha_travels',
      timestamp: 1735200100,
    },
    {
      username: 'arjun_lifts',
      displayName: 'Arjun Mehta',
      profileUrl: 'https://www.instagram.com/arjun_lifts/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=arjun_lifts',
      timestamp: 1735000100,
    },
    {
      username: 'ananya_creates',
      displayName: 'Ananya Rao',
      profileUrl: 'https://www.instagram.com/ananya_creates/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=ananya_creates',
      timestamp: 1734700100,
    },
    {
      username: 'maya_codes',
      displayName: 'Maya Krishnan',
      profileUrl: 'https://www.instagram.com/maya_codes/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=maya_codes',
      timestamp: 1764000500,
    },
    {
      username: 'natgeo',
      displayName: 'National Geographic',
      profileUrl: 'https://www.instagram.com/natgeo/',
      avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=natgeo',
      timestamp: 1733000000,
    },
    {
      username: 'nike',
      displayName: 'Nike',
      profileUrl: 'https://www.instagram.com/nike/',
      avatarUrl: null,
      timestamp: 1732500000,
    },
    {
      username: 'siddharth_vlogs',
      displayName: 'Siddharth Roy',
      profileUrl: 'https://www.instagram.com/siddharth_vlogs/',
      avatarUrl: null,
      timestamp: 1764600000,
    },
  ],
};
