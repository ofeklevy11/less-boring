// Everything that is true for the whole deck. The file name of the delivery folder is the title.
export default {
  title: 'שם המצגת',
  lang: 'he',            // 'he' right to left, 'en' left to right
  minutes: 20,           // the clock in the notes window turns red after this
  thread: 'cursor',      // 'cursor': a selection box carries one scene into the next (talks about work, design, AI). 'none': plain camera transitions
  progress: false,       // thin progress line on top, S toggles it
  agent: { name: 'סוכן', color: '#3d5bff' },                     // the helping hand on screen
  hero: { name: 'המרצה', color: '#7df0d2', ink: '#0a2c27' },      // the speaker. his click is what decides
};
