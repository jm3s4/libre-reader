import extractorSvelte from "@unocss/extractor-svelte";
import {
  defineConfig,
  presetIcons,
  presetTypography,
  presetUno,
  transformerDirectives,
  transformerVariantGroup,
} from "unocss";

export default defineConfig({
  content: {
    pipeline: {
      include: [
        /\.(vue|svelte|[jt]sx|mdx?|astro|elm|php|phtml|html|pcss)($|\?)/,
        "src/**/*.{js,ts}",
      ],
    },
  },
  theme: {
    container: {
      center: true,
      padding: "2rem",
    },
  },
  extractors: [extractorSvelte()],
  presets: [
    presetUno(),
    presetIcons({
      scale: "auto" as unknown as number,
      prefix: "i-",
      warn: true,
      extraProperties: {
        display: "inline-block",
        "vertical-align": "middle",
      },
    }),
  ],
  transformers: [transformerDirectives(), transformerVariantGroup()],
});
