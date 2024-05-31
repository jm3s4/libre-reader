import type { TextNode } from "$lib/types";
import { nanoid } from "nanoid";
import type { Parser } from "./parser";

export class PlaintextParser implements Parser {
  #text: string;

  constructor(text: string) {
    this.#text = text;
  }

  getTextNodes(): TextNode[] {
    return this.#text
      .trim()
      .split(" ")
      .filter(Boolean)
      .map((word) => ({ id: nanoid(), kind: "paragraph", value: word }));
  }
}
