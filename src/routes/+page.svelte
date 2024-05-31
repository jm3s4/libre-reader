<script lang="ts">
  import { PlaintextParser } from "$lib/parsers/plaintext";
  import { sleep } from "$lib/sleep";
  import { MOCKED_PLAINTEXT } from "$lib/mocks/plaintext";
  import type { TextNode } from "$lib/types";
  import deepmerge from "deepmerge";

  const parser = new PlaintextParser(MOCKED_PLAINTEXT);

  const wordsPerMinute = 400;
  const wordsAtATime = 3;
  const textNodes = $state(parser.getTextNodes());
  const estimatedTimeInMinutes = $state(((textNodes.length + 1) / (wordsPerMinute * wordsAtATime)).toFixed(2));
  let current = $state(textNodes.slice(0, wordsAtATime));
  let isPlaying = $state(false);
  let isFinished = $state(false);
  
  const progress = $derived(Math.round((getCurrentIndex() + 1) * 100 / textNodes.length));
 
  async function play(): Promise<void> {
    if (isFinished) {
        current = textNodes.slice(0, wordsAtATime)
    }

    isPlaying = true;

    while (isPlaying) {
      const node = next();      
      if (!node) {
        isFinished = true;
        isPlaying = false;
        break;
      }
      
      await sleep(((60 / wordsPerMinute) * 1000) * wordsAtATime)      
    }
  }

  function stop(): void {
    isPlaying = false;
  }

  function prev(): TextNode[] | undefined {
    const currentIndex = getCurrentIndex();
    if (currentIndex - wordsAtATime < 0) {
        return undefined;
    }
    
    current = textNodes.slice(currentIndex - wordsAtATime, currentIndex)
    return current;
  }

  function next(): TextNode[] | undefined{
    const currentIndex = getCurrentIndex();
    if (currentIndex === textNodes.length - 1) {        
        return undefined
    }

    current = textNodes.slice(currentIndex + 1, currentIndex + 1 + wordsAtATime)
    return current;
  }

  function restart(): void {
    isPlaying = false;
    current = textNodes.slice(0, wordsAtATime)
  }

  function getCurrentIndex(): number {
    return textNodes.findIndex((node) => node.id === current[current.length - 1].id);
  }

  function highlightMiddleCharacter(value: string): string {    
    let middleIndex = Math.floor(value.length / 2);
    let middleChar = value[middleIndex];

    if (middleChar.trim() === '') {
      middleIndex--;
      middleChar = value[middleIndex];      
    }

    const highlighted = `<span class="text-red">${middleChar}</span>`;
    return value.substring(0, middleIndex) + highlighted + value.substring(middleIndex + 1);
  }

  function processCurrentSlice(nodes: TextNode[], options?: {highlightMode?: 'none' | 'single' | 'all'}): string {
    const mergedOptions = deepmerge({highlightMode: 'single'}, options || {});

    const words = nodes.map(node => node.value).join(" ");

    if (mergedOptions?.highlightMode === 'single') {
      return `<span class="text-6xl">${highlightMiddleCharacter(words)}</span>`
    } 
    
    if (mergedOptions?.highlightMode === 'all') {
      const highlightedWords = words.split(" ").filter(Boolean).map(word => highlightMiddleCharacter(word));
      return `<span class="text-6xl">${highlightedWords.join(' ')}</span>`;
    } 
    
    return `<span class="text-6xl">${words}</span>`;
  }
</script>

<div class="container">
    <div class="flex items-center gap-4">
      <span>
        {estimatedTimeInMinutes} min
      </span>

      <span>
        Words {textNodes.length + 1}
      </span>

      <span>
        Words per minute {wordsPerMinute}
      </span>

      <span>
        Words at a time {wordsAtATime}
      </span>

      <span>
        Font size 6xl
      </span>
    </div>

    <div class="border-2 border-red p-12 flex flex-wrap gap-6">        
      <span>{@html processCurrentSlice(current, { highlightMode: 'single' })}</span>      
    </div>

    {progress}%
    <progress value={progress} max="100" class="w-full">
      {progress}%
    </progress>

    <div class="flex items-center justify-end gap-2">
        <button class="border p-1 rounded" onclick={prev}>Prev</button>        
        {#if !isPlaying}
            <button class="border p-1 rounded" onclick={play}>Play</button>
        {:else}
            <button class="border p-1 rounded" onclick={stop}>Stop</button>             
        {/if}
        <button class="border p-1 rounded" onclick={next}>Next</button>
        <button class="border p-1 rounded" onclick={restart}>Restart</button>        
    </div>
</div>