import type { TextNode } from "$lib/types";

export interface Parser {
  getTextNodes(): TextNode[];
}
