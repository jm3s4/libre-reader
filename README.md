<a href="https://librereader.github.io">
  <img src="./.github/assets/banner.png" alt="librereader banner" width="100%" height="200" style="object-fit: cover; margin-bottom: 1rem" />
</a>

<div align="center">
   <img alt="GitHub Actions Workflow Status" src="https://img.shields.io/github/actions/workflow/status/jm2097/librereader/ci.yaml">
   <img alt="GitHub License" src="https://img.shields.io/github/license/jm2097/librereader">

   <table>
      <tbody>
         <tr>
            <td>
               <a href="https://librereader.com">📚 Documentation</a>
            </td>
            <td>
               <a href="https://chromewebstore.google.com/">🔌 Chrome extension</a>
            </td>
            <td>
               <a href="https://playground.librereader.com">🎮 Web playground</a>
            </td>
         </tr>
      </tbody>
   </table>
</div>

## What is LibreReader?

> **TL;DR:** LibreReader is a free, highly customizable, and accessible speed reading tool that helps you read faster, stay focused, and improve comprehension. It's available as a Chrome extension, web app, or NPM package, and can be extended with plugins.

LibreReader is a highly customizable, open-source, and 100% free RSVP-based speed reader tool that makes reading more accessible and enjoyable. It enhances your productivity by allowing you to read PDFs, EPUBs, MOBIs, or simple plain text as fast as possible.

The main benefits of using a reading tool like LibreReader are:

- **Enhanced reading speed**: LibreReader facilitates a rapid reading pace, which can lead to an unconscious improvement in your reading speed over time with consistent use.
- **Improved comprenhension and retention**: With its RSVP-based reading method, LibreReader can potentially improve comprehension and retention of information by allowing you to focus on the content you are reading and not on the reading process.
- **Stay focus and avoid distractions**: LibreReader provides a minimalistic interface, reducing the need for constant user interaction such as scrolling or turning pages. This allows for a more focused reading experience.
- **Productivity boost**: By enabling faster reading and reducing distractions, LibreReader can significantly enhance productivity, especially for students, professionals, or anyone who needs to process large amounts of text.
- **Accessibility**: LibreReader is designed to be accessible to everyone, regardless of their technical abilities. It is also easy to use and install. It offers dyslexia font, high-contrast themes, text-to-speech and good UX.
- **Convenience**: LibreReader plugins allow you to do various things such as creating reading playlists, adding bookmarks for text you find interesting, effortlessly play ambient music while reading to improve concentration and more.
- **Advanced search**: LibreReader offers advanced search capabilities, allowing you to find specific keywords, phrases, passages within your reading material.

You can use LibreReader as a Chrome extension, as a web app that can be installed as a PWA, or as a Node.js package (NPM) for your own projects. If you are a developer, you can extend the functionality of LibreReader with a simple plugin interface and share it with the world for others to use.

## Why?

I wanted to create a project that offers a comprehensive set of features, is highly customizable, and provides full functionality without any monthly/yearly subscription requirements.

## Install the Chrome extension

## Develop your own app using LibreReader

LibreReader exports core packages that enables developers to create similar RSVP-based speed readers like the LibreReader chrome extension or web playground.

### Install dependencies

1. Install the LibreReader NPM package which contains all the building blocks and core functionality.

    ```sh
    npm install librereader

    # or
    pnpm add librereader

    # or
    yarn add librereader

    # or
    bun add librereader
    ```

2. (_Optional_) Install LibreReader parsers as needed to support different formats.

    ```sh
    # If you need to support PlainText
    npm install @librereader/parser-plain

    # If you need to support PDF
    npm install @librereader/parser-pdf

    # If you need to support HTML
    npm install @librereader/parser-html
    
    # If you need to support Markdown
    npm install @librereader/parser-markdown

    # If you need to support eBook
    npm install @librereader/parser-ebook

    # If you need to support EPUB
    npm install @librereader/parser-epub

    # If you need to support Mobi
    npm install @librereader/parser-mobi
    ```

3. (_Optional_) Install LibreReader plugins as needed to enhance and extend the functionality of the core package.

    ```sh
    npm install @librereader/plugin-zen-mode

    npm install @librereader/plugin-vim-mode

    npm install @librereader/plugin-library
    ```

    > [!TIP]
    > [See if there are any community plugins](https://github.com/search?q=librereader&type=repositories)

4. Use the factory function to create a new reader instance.

    ```ts
    import { createReader } from "librereader";

    const reader = createReader([
        { id: 0, kind: 'paragraph', value: 'Hello,' },
        { id: 1, kind: 'paragraph', value: 'world!' },
        { id: 2, kind: 'paragraph', value: 'This' },
        { id: 3, kind: 'paragraph', value: 'is' },
        { id: 4, kind: 'paragraph', value: 'LibreReader!' },
    ]);
    ```

5. (_Optional_) Specify options as needed to change the behavior of the reader.

    ```ts
    import { createReader } from "librereader";

    const nodes = [
        { id: 0, kind: 'paragraph', value: 'Hello,' },
        { id: 1, kind: 'paragraph', value: 'world!' },
        { id: 2, kind: 'paragraph', value: 'This' },
        { id: 3, kind: 'paragraph', value: 'is' },
        { id: 4, kind: 'paragraph', value: 'LibreReader!' },
    ];

    createReader({
        nodes,
        options: {
            wordsPerMinute: 200,
            wordsPerCycle: 2,        
            highlightMode: 'all',
            theme: 'solarized-dark',
        }, 
    });
    ```

6. (_Optional_) Use providers to extend the functionality of the reader and give context to plugins.

    ```ts
    import { createReader } from "librereader";

    const nodes = [
        { id: 0, kind: 'paragraph', value: 'Hello,' },
        { id: 1, kind: 'paragraph', value: 'world!' },
        { id: 2, kind: 'paragraph', value: 'This' },
        { id: 3, kind: 'paragraph', value: 'is' },
        { id: 4, kind: 'paragraph', value: 'LibreReader!' },
    ];

    createReader({
        nodes,
        options: {
            wordsPerMinute: 200,
            wordsPerCycle: 2,        
            highlightMode: 'all',
            theme: 'solarized-dark',
        },
        providers: [
            provideShortcuts(),
            provideInterfaceControls(),
        ],      
    });
    ```

7. (_Optional_) Use plugins to enhance and extend the functionality of the reader.

    ```ts
    import { createReader } from "librereader";

    const nodes = [
        { id: 0, kind: 'paragraph', value: 'Hello,' },
        { id: 1, kind: 'paragraph', value: 'world!' },
        { id: 2, kind: 'paragraph', value: 'This' },
        { id: 3, kind: 'paragraph', value: 'is' },
        { id: 4, kind: 'paragraph', value: 'LibreReader!' },
    ];

    createReader({
        nodes,
        options: {
            wordsPerMinute: 200,
            wordsPerCycle: 2,        
            highlightMode: 'all',
            theme: 'solarized-dark',
        },
        providers: [
            provideShortcuts(),
            provideInterfaceControls(),
        ],
        plugins: [
            pluginZenMode({
                focusElement: document.body,
            }),
            pluginVimMode(),
        ],
    });
    ```

8. (_Optional_) Instead of hardcoding the nodes, use a parser to extract the nodes from a text material.

    ```ts
    import { createReader } from "librereader";
    import { Parser } from "@librereader/parser-plain";

    const nodes = new Parser('Hello, world! This is LibreReader!').getNodes();

    createReader({
        nodes,
        options: {
            wordsPerMinute: 200,
            wordsPerCycle: 2,        
            highlightMode: 'all',
            theme: 'solarized-dark',
        },
        providers: [
            provideShortcuts(),
            provideInterfaceControls(),
        ],
        plugins: [
            pluginZenMode({
                focusElement: document.body,
            }),
            pluginVimMode(),
        ],
    });
    ```

9. (_Optional_) Add web component to render the reader.

    ```ts
    // Main JS/TS entry file
    import "@librereader/web-component";    
    import type { LibreReaderWebComponent } from '@librereader/web-component';    

    const libreReader = document.querySelector<LibreReaderWebComponent>('libre-reader');

    libreReader?.addEventListener('finish', () => {
        alert('Finished!');
    });
    ```

    ```html
    <!-- Markup -->    
    <libre-reader></libre-reader>
    ```

### Setup for a specific environment

LibreReader is completely agnostic and supports the main JS frameworks. If the framework is not supported, it can easily be integrated using the core libraries.

- [**Web Components**](https://librereader.com/gettings-started/web-components)
- [**Svelte**](https://librereader.com/gettings-started/svelte)
- [**Vue**](https://librereader.com/gettings-started/vue)
- [**Solid**](https://librereader.com/gettings-started/solid)
- [**Angular**](https://librereader.com/gettings-started/angular)
- [**React**](https://librereader.com/gettings-started/react)

## Built-in plugins

- [**plugin-library**](https://github.com/jm2097/librereader/tree/main/packages/plugin-library): Add playlists and bookmarks to LibreReader
- [**plugin-zen-mode**](https://github.com/jm2097/librereader/tree/main/packages/plugin-zen-mode): Remove distractions and make the window fullscreen
- [**plugin-vim-mode**](https://github.com/jm2097/librereader/tree/main/packages/plugin-vim-mode): Load Vim keybindings into LibreReader

## Community plugins

> [!NOTE]
> Submit a PR if you want to include your plugin on the list.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for details on how to contribute.

## License

[MIT](./LICENSE)
