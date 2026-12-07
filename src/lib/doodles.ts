// Each article's doodle is one hand-drawn SVG in src/doodles/, named by the
// article's `doodle:` frontmatter. Everything that shows a doodle (home page,
// article header, search results, link preview) reads it from here.
// Not exported from @lib/index so the SVGs stay out of the client bundle.

const files = import.meta.glob<string>("../doodles/*.svg", {
  query: "?raw",
  import: "default",
  eager: true,
});

/** The doodle's SVG markup. It draws in currentColor, so inline it to follow the theme. */
export function doodleSvg(name?: string): string | undefined {
  return name ? files[`../doodles/${name}.svg`] : undefined;
}
