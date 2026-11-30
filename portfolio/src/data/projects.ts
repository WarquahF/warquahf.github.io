export type Section = { label: string; text: string };

export type Project = {
  slug: string;
  name: string;
  kind: string;
  lead: string;
  sections: Section[];
  flow?: string[];
  stack: string[];
  status?: string;
};

export const projects: Project[] = [
  {
    slug: 'blink',
    name: 'Blink',
    kind: 'Agent harness',
    lead: 'An agent harness built natively for macOS, Windows and the Linux distros.',
    sections: [
      {
        label: 'What it is',
        text: 'Blink is the layer between AI models and your computer. It holds the conversation, talks to the models, acts on the desktop and keeps the history on your machine.',
      },
      {
        label: 'Platforms',
        text: 'One app for macOS, Windows and the Linux distros, built natively for each. It is moving from Electron to Tauri for a lighter footprint and a faster start.',
      },
      {
        label: 'Models',
        text: 'Connects to multiple AI providers, including OpenRouter. Local models run through Ollama when that fits the job. A provider router written in Rust decides where each prompt goes.',
      },
      {
        label: 'Automation',
        text: 'Desktop automation lets the agent do work on the machine, not only answer in a chat window.',
      },
      {
        label: 'Data',
        text: 'History is stored locally in SQLite, encrypted, and stays queryable. Nothing has to leave the machine unless you pick a hosted provider.',
      },
      {
        label: 'Next',
        text: 'Connectors and plugins are planned.',
      },
    ],
    flow: ['Prompt', 'Provider router (Rust)', 'OpenRouter or Ollama', 'Response', 'Encrypted SQLite log'],
    stack: ['Tauri', 'Rust', 'TypeScript', 'SQLite'],
    status: 'In development',
  },
  {
    slug: 'ecoquest',
    name: 'Ecoquest',
    kind: 'Wildlife identification',
    lead: 'Photograph an animal and get up to three suggested species.',
    sections: [
      {
        label: 'What it does',
        text: 'Take or upload a photo. AI suggests up to three species. Pick one and save it with the photo to your collection.',
      },
      {
        label: 'Accuracy',
        text: 'Suggested species names are checked against iNaturalist before they reach you.',
      },
      {
        label: 'Focus',
        text: 'Birds first.',
      },
      {
        label: 'Platforms',
        text: 'Android, iOS and web from one Expo and React Native codebase.',
      },
      {
        label: 'Privacy',
        text: 'It uses your own OpenRouter API key. On a phone the key sits in secure storage. Photos go to OpenRouter and its model provider.',
      },
    ],
    stack: ['Expo', 'React Native', 'TypeScript'],
    status: 'In progress',
  },
  {
    slug: 'nugget',
    name: 'Nugget',
    kind: 'Desktop app',
    lead: 'A desktop app that keeps its data encrypted on your machine.',
    sections: [
      {
        label: 'Shell',
        text: 'Built with Tauri. A Rust backend and a React and TypeScript frontend.',
      },
      {
        label: 'Data',
        text: 'Stored locally with rusqlite. Stored data is encrypted with AES-GCM.',
      },
      {
        label: 'Interface',
        text: 'Includes a three.js globe component.',
      },
    ],
    stack: ['Tauri', 'Rust', 'React', 'TypeScript', 'SQLite'],
  },
  {
    slug: 'zest-tty',
    name: 'Zest-TTY',
    kind: 'Source-to-Odin transpiler',
    lead: 'Converts supported source code into validated Odin code.',
    sections: [
      {
        label: 'Approach',
        text: 'Deterministic, with no AI layer. Source goes through a typed intermediate representation and expression passes. The Odin emitter output is then validated.',
      },
      {
        label: 'Scope',
        text: 'The first release covers a documented subset on purpose. Unsupported constructs become warnings and TODO output instead of pretending to work.',
      },
      {
        label: 'Releases',
        text: 'Linux x86_64, macOS x86_64 and ARM64, Windows x86_64, with SHA256 checksums, SBOMs and installers.',
      },
    ],
    flow: ['Source', 'Parser', 'Typed IR', 'Expression passes', 'Odin emitter', 'Validation'],
    stack: ['Odin', 'CLI'],
  },
];
