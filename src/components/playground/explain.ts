/**
 * "What's in my code": a transparent glossary of the elements, properties and
 * keywords found in the learner's code. It describes, it does not judge.
 */
const HTML: Record<string, string> = {
  html: 'The root of the page.', head: 'Information about the page, not shown directly.', body: 'Everything visible on the page.', title: 'Text shown in the browser tab.', meta: 'Extra information for the browser, such as the character set or viewport.',
  h1: 'The main heading. Use one per page.', h2: 'A section heading.', h3: 'A sub-section heading.', p: 'A paragraph of text.', a: 'A link. href says where it goes.', img: 'An image. src is the file, alt describes it.',
  ul: 'A bulleted list.', ol: 'A numbered list.', li: 'One item in a list.', div: 'A generic box with no special meaning.', span: 'A generic inline wrapper.',
  header: 'Introductory content for the page or a section.', nav: 'A group of navigation links.', main: 'The main content of the page.', section: 'A themed group of content.', article: 'A self-contained piece of content.', footer: 'Closing content, like contact details.',
  form: 'A form that collects input.', label: 'Names an input. Connect it with for and id.', input: 'A field the user types into.', textarea: 'A multi-line text field.', button: 'A clickable button.', style: 'CSS written inside the page.', script: 'JavaScript inside the page.', strong: 'Important text, usually bold.', em: 'Emphasised text, usually italic.',
};
const CSS: Record<string, string> = {
  color: 'Text colour.', 'background-color': 'Background colour.', background: 'Background shorthand.', 'font-size': 'Size of text.', 'font-family': 'Which font to use.', 'font-weight': 'How bold text is.',
  margin: 'Space outside the border.', padding: 'Space inside the border.', border: 'The edge: width, style and colour.', 'border-radius': 'Rounds the corners.', width: 'How wide the element is.', 'max-width': 'The widest it may grow.', height: 'How tall the element is.',
  display: 'How the element is laid out, for example block, flex or grid.', 'justify-content': 'Spaces flex or grid items along the main direction.', 'align-items': 'Aligns items across the main direction.', gap: 'Space between flex or grid items.',
  'grid-template-columns': 'Defines the columns of a grid.', 'flex-direction': 'Row or column for flex items.', 'text-align': 'Aligns text left, centre or right.', 'box-sizing': 'Whether width includes padding and border.', 'line-height': 'Space between lines of text.',
};
const JS: Record<string, string> = {
  let: 'Creates a variable that can change.', const: 'Creates a variable that cannot be reassigned.', var: 'An older way to create a variable.', function: 'Defines reusable steps.', return: 'Sends a value back from a function.',
  if: 'Runs code only when a condition is true.', else: 'Runs when the if condition is false.', for: 'Repeats code a number of times.', while: 'Repeats while a condition is true.', 'console.log': 'Prints to the console.',
  'document.querySelector': 'Finds the first element matching a selector.', addEventListener: 'Runs code when something happens, like a click.', '===': 'Checks if two values are equal.', '=>': 'An arrow function, a shorter way to write a function.',
};

export function explainCode(code: string, language: string) {
  const found: { term: string; meaning: string; kind: string }[] = [];
  const seen = new Set<string>();
  const add = (term: string, meaning: string, kind: string) => {
    if (!seen.has(term)) { seen.add(term); found.push({ term, meaning, kind }); }
  };
  if (language !== 'javascript') {
    for (const m of code.matchAll(/<([a-zA-Z][a-zA-Z0-9]*)\b/g)) {
      const t = m[1].toLowerCase();
      if (HTML[t]) add(`<${t}>`, HTML[t], 'HTML');
    }
    for (const m of code.matchAll(/([a-z-]+)\s*:/g)) if (CSS[m[1]]) add(m[1], CSS[m[1]], 'CSS');
  }
  const scripts = language === 'javascript' ? code : [...code.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).join('\n');
  for (const k of Object.keys(JS)) {
    const re = /^[a-z]/i.test(k) ? new RegExp(`\\b${k.replace('.', '\\.')}\\b`) : new RegExp(k.replace(/[=>]/g, (c) => `\\${c}`));
    if (re.test(scripts)) add(k, JS[k], 'JavaScript');
  }
  return found;
}
