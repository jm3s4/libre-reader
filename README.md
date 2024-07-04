<a href="https://libre-reader.github.io">
  <img src="./.github/assets/banner.png" alt="libre-reader banner" width="100%" height="200" style="object-fit: cover; margin-bottom: 1rem" />
</a>

<div align="center">
   <img alt="GitHub Actions Workflow Status" src="https://img.shields.io/github/actions/workflow/status/jm2097/libre-reader/ci.yaml?style=flat&colorA=18181B&colorB=F0DB4F">
   <img alt="GitHub License" src="https://img.shields.io/github/license/jm2097/libre-reader?style=flat&colorA=18181B&colorB=F0DB4F">

   <table>
      <tbody>
         <tr>
            <td>
               <a href="https://libre-reader.com">📚 Documentation</a>
            </td>
            <td>
               <a href="https://chromewebstore.google.com/">🔌 Chrome extension</a>
            </td>
            <td>
               <a href="https://playground.libre-reader.com">🎮 Web playground</a>
            </td>
         </tr>
      </tbody>
   </table>
</div>

## What is LibreReader?

> **TL;DR:** LibreReader is a free, highly customizable, and accessible speed reading tool that helps you read faster, stay focused, and improve comprehension. It's available as a Chrome extension, web playground, or NPM packages, and can be extended with plugins.

LibreReader is a free, open-source speed reading tool with a high degree of customization. It uses a method called rapid serial visual presentation (RSVP), which displays words one at a time in quick succession, allowing for much faster reading than traditional methods. This makes reading PDFs, EPUBs, MOBIs, or simple plain text not only more efficient but also more accessible and enjoyable, ultimately boosting your productivity.

The main benefits of using a reading tool like LibreReader are:

- **Enhanced reading speed**: LibreReader facilitates a rapid reading pace, which can lead to an unconscious improvement in your reading speed over time with consistent use.
- **Improved comprenhension and retention**: With its RSVP-based reading method, LibreReader can potentially improve comprehension and retention of information by allowing you to focus on the content you are reading and not on the reading process.
- **Stay focus and avoid distractions**: LibreReader provides a minimalistic interface, reducing the need for constant user interaction such as scrolling or turning pages. This allows for a more focused reading experience.
- **Productivity boost**: By enabling faster reading and reducing distractions, LibreReader can significantly enhance productivity, especially for students, professionals, or anyone who needs to process large amounts of text.
- **Accessibility**: LibreReader is designed to be accessible to everyone, regardless of their technical abilities. It is also easy to use and install. It offers dyslexia font, high-contrast themes, text-to-speech and good UX.
- **Convenience**: LibreReader plugins allow you to do various things such as creating reading playlists, adding bookmarks for text you find interesting, effortlessly play ambient music while reading to improve concentration and more.
- **Advanced search**: LibreReader offers advanced search capabilities, allowing you to find specific keywords, phrases, passages within your reading material.

You can use LibreReader as a Chrome extension, as a web playground, or as a Node.js package (NPM) for your own projects. If you are a developer, you can extend the functionality of LibreReader using a simple plugin interface and share it with others to use.

## Install the Chrome extension

## Use the web playground

## Build your own app using LibreReader

LibreReader provides core packages that enables developers to create custom RSVP-based speed readers, similar to the LibreReader Chrome extension or web playground.

### Set up your project

1. **Install core package**: Begin by installing the essential LibreReader core package, which contains the building blocks and core functionality:

    ```sh
    npm install @libre-reader/core

    # or using your preferred package manager (pnpm, yarn, bun)
    ```

2. **Create a reader instance**: Use the factory function `createReader()` to instantiate a new reader object. You'll need to provide an array of `LibreReaderNode` objects, which represent the text content to be read.

    ```ts
    import { createReader } from "@libre-reader/core";

    const reader = createReader({
        nodes: [
            { id: 0, kind: "paragraph", value: "Hello," },
            { id: 1, kind: "paragraph", value: "world!" },
            // ... more nodes
        ],
    });
    ```

### Use a parser

Instead of manually creating nodes, you can use parsers to extract `LibreReaderNode` objects from various text formats.

1. **Install parsers**: Install the parsers for the specific file types you want to support:

    ```sh
    # Example: Install parser for plain text

    npm install @libre-reader/parser-txt    
    ```

2. **Use the parser**: Create a parser instance and pass your text string or buffer to it. Then, provide this parser to the `createReader()` function. The reader will utilize the parser's lazy-loading mechanism to extract nodes as needed.

    ```ts
    import { Parser } from "@libre-reader/parser-txt";
    import { createReader } from "@libre-reader/core";

    const parser = new Parser("Hello, world! This is LibreReader!");
    
    const reader = createReader({ parser });
    ```

### Enhance with plugins

LibreReader offers a variety of plugins to extend the reader's capabilities.

1. **Install plugins**: Install the plugins you want to use:

    ```sh
    npm install @libre-reader/plugin-essentials @libre-reader/plugin-orp @libre-reader/plugin-keyboard-shortcuts
    ```

2. **Include in reader**: Add your chosen plugins to the plugins array when creating the reader instance:

    ```ts
    // ... (previous imports)

    import pluginEssentials from '@libre-reader/plugin-essentials';
    import pluginKeyboardShortcuts from '@libre-reader/plugin-keyboard-shortcuts';
    import pluginOrp from '@libre-reader/plugin-orp';

    const reader = createReader({ 
        parser,
        plugins: [
            pluginEssentials(),
            pluginKeyboardShortcuts(),
            pluginOrp(),            
        ],
    });
    ```

#### Available plugins

- **Built-in**:
  - [**plugin-library**](https://github.com/jm2097/libre-reader/tree/main/packages/plugin-library): Manage playlist and bookmarks.
  - [**plugin-zen-mode**](https://github.com/jm2097/libre-reader/tree/main/packages/plugin-zen-mode): Create a distraction-free, fullscreen reading experience.
  - [**plugin-vim-mode**](https://github.com/jm2097/libre-reader/tree/main/packages/plugin-vim-mode): Load Vim keybindings into LibreReader

- **Community**:
  - Explore [community-created plugins on GitHub](https://github.com/search?q=libre-reader&type=repositories) (Consider submitting a PR to add your own plugin to this list!)

### Display the Reader in the browser

For web applications, use the `@libre-reader/dom` package to mount the reader to a DOM element.

1. Install DOM Package:

    ```sh
    npm install @libre-reader/dom
    ```

2. Mount the reader to a DOM element:

    ```html
    <!-- Markup -->
    <div id="app"></div>
    ```

    ```ts
    // ... (previous imports)
    import { mountReader } from "@libre-reader/dom";

    const reader = createReader({ parser }); 

    mountReader(reader, {
        attachTo: document.querySelector("#app"), 
    });
    ```

### Styling

When using the DOM package, custom data attributes will be added automatically to the reader DOM elements. These can be used to style the reader.

```css
[data-libre-reader-element="reader"] {
    /* ... */
}
```

### Themes

LibreReader themes are implemented using this custom data attributes. All available themes can be found in the [themes package](./packages/themes):

LibreReader provides pre-built themes (found in the [themes package](./packages/themes)) that are built using the custom data attributes mentioned above.

1. **Install themes package**: Install the themes package using the `@libre-reader/themes` package:

    ```sh
    npm install @libre-reader/themes
    ```

2. **Import theme**: Import the theme you want to use in your main entry file:

    ```ts
    import '@libre-reader/themes/<theme-name>';
    ```

> [!TIP]
> You can support multiple themes by creating a theme switcher that changes the data-attribute `[data-libre-reader-theme]`.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for details on how to contribute.

## License

[MIT](./LICENSE)
