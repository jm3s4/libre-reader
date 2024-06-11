# Overview

## Architecture

## Building blocks

### LibreReaderNode

A `LibreReaderNode` is a data structure that represents a text fragment in any document. It is the mechanism by which the reader interacts with text indistinguishable from any document format. It is a central data structure in the reader and is the basis for the rendering of sequential text fragments in the reader's display.

A `LibreReaderNode` has the following structure:

```ts
export type LibreReaderNodeKind =
 | 'heading1'
 | 'heading2'
 | 'heading3'
 | 'heading4'
 | 'heading5'
 | 'heading6'
 | 'span'
 | 'paragraph'
 | 'blockquote'
 | 'code'
 | 'link'
 | 'unorderedList'
 | 'orderedList'
 | 'listItem'
 | 'image'
 | 'video'


type LibreReaderNode = {
    id: number;
    kind: LibreReaderNodeKind;
    value: string;
    pageNumber: number;
    positionInPage: number;
    metadata?: {
        [key: string]: any; // Additional metadata for extensibility
    };
    children?: LibreReaderNode[];
    parentId?: number;
}
```

The `Parser` interface defines the method `getNodes()` which makes sure each parser returns an array of `LibreReaderNode`.

### Parsers

### Providers

### Plugins
