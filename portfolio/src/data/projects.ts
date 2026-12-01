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
    kind: 'AI assistant app',
    lead: 'An app that lets AI assistants work on your computer. Runs on Mac, Windows and Linux.',
    sections: [
      {
        label: 'What it is',
        text: 'Blink sits between AI models and your computer. It keeps the chat, talks to the AI models, does tasks on your desktop and saves the history on your own machine.',
      },
      {
        label: 'Platforms',
        text: 'One app for Mac, Windows and Linux, built for each system. It is moving from Electron to Tauri, so it uses less memory and starts faster.',
      },
      {
        label: 'Models',
        text: 'Works with several AI providers, including OpenRouter. It can also run models on your own computer through Ollama. A router written in Rust picks where each request goes.',
      },
      {
        label: 'Automation',
        text: 'The assistant can do tasks on your computer, not just answer in a chat window.',
      },
      {
        label: 'Data',
        text: 'Your history is saved on your computer in an encrypted SQLite database, and you can still search it. Nothing leaves your machine unless you choose an online AI provider.',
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
    kind: 'Wildlife app',
    lead: 'Take a photo of an animal and get up to three guesses for what it is.',
    sections: [
      {
        label: 'What it does',
        text: 'Take or upload a photo. AI suggests up to three species. Pick one and save it with your photo to your collection.',
      },
      {
        label: 'Accuracy',
        text: 'Every suggested name is checked against iNaturalist, a large public species database, before you see it.',
      },
      {
        label: 'Focus',
        text: 'Birds come first.',
      },
      {
        label: 'Platforms',
        text: 'Runs on Android, iPhone and the web, all from one Expo and React Native codebase.',
      },
      {
        label: 'Privacy',
        text: 'It uses your own OpenRouter API key, which is kept in the secure storage on your phone. Your photos are sent to OpenRouter and the AI model it uses.',
      },
    ],
    stack: ['Expo', 'React Native', 'TypeScript'],
    status: 'In progress',
  },
  {
    slug: 'nugget',
    name: 'Nugget',
    kind: 'Desktop app',
    lead: 'A desktop app that keeps your data encrypted on your own computer.',
    sections: [
      {
        label: 'Shell',
        text: 'Built with Tauri. The engine is written in Rust and the screens in React and TypeScript.',
      },
      {
        label: 'Data',
        text: 'Data is saved on your computer with rusqlite and encrypted with AES-GCM.',
      },
      {
        label: 'Interface',
        text: 'Includes a 3D globe made with three.js.',
      },
    ],
    stack: ['Tauri', 'Rust', 'React', 'TypeScript', 'SQLite'],
  },
  {
    slug: 'zest-tty',
    name: 'Zest-TTY',
    kind: 'Code converter',
    lead: 'Converts code into Odin, a programming language, and checks the result.',
    sections: [
      {
        label: 'Approach',
        text: 'No AI involved, so the same input always gives the same output. Your code is turned into a typed intermediate form, cleaned up in a few passes, written out as Odin, then checked.',
      },
      {
        label: 'Scope',
        text: 'The first release supports a documented part of the language, on purpose. Anything unsupported shows up as a warning and a TODO note instead of silently breaking.',
      },
      {
        label: 'Releases',
        text: 'Available for Linux, Mac (Intel and Apple Silicon) and Windows, with SHA256 checksums, SBOMs and installers.',
      },
    ],
    flow: ['Source', 'Parser', 'Typed IR', 'Expression passes', 'Odin emitter', 'Validation'],
    stack: ['Odin', 'CLI'],
  },
];
