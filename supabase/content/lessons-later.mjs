// Opening lessons for Stages 2 to 6. More lessons are added from the admin area.

export const laterModules = {
  2: [
    {
      order: 1,
      title: 'Storing and deciding',
      description: 'Variables, data types and conditions.',
      lessons: [
        {
          slug: 'variables-and-data-types',
          title: 'Variables and data types',
          description: 'Strings, numbers, booleans, and when to use let or const.',
          minutes: 12, skill: 'javascript', companion: 'byte',
          blocks: [
            { type: 'explanation', title: 'Types of values', body: 'Every value in JavaScript has a **type**:\n\n- **string**: text in quotes, `"hello"`\n- **number**: `42`, `3.5`\n- **boolean**: `true` or `false`\n- **undefined**: a variable with no value yet\n\nThe type decides what you can do. You can add numbers, but adding strings joins them.' },
            { type: 'code_example', language: 'javascript', code: 'const name = "Wanjiru";   // will not change\nlet score = 0;            // will change\nscore = score + 10;\n\nconsole.log(typeof name);  // "string"\nconsole.log(typeof score); // "number"',
              notes: [{ line: 1, text: 'const means this variable cannot be reassigned.' }, { line: 2, text: 'let means it can change later.' }] },
            { type: 'callout', tone: 'tip', title: 'Default to const', body: 'Use const unless you know the value will change. It prevents accidental changes and tells readers your intent.' },
            { type: 'exercise', ref: 1 },
            { type: 'exercise', ref: 2 },
            { type: 'summary', points: ['Values have types: string, number, boolean and more.', 'Use const by default and let when a value changes.', 'typeof tells you a value\'s type.'] },
          ],
          exercises: [
            { type: 'predict_output', instructions: 'What does this print?\n\nconsole.log("5" + 5);',
              hints: ['One of these is a string.'],
              answer: { expected: ['55', '"55"'], explanation: 'When one side of + is a string, JavaScript joins them as text, so "5" + 5 becomes "55".', option_feedback: { '10': 'That is what 5 + 5 gives. With quotes, "5" is text, so + joins instead of adding.' } } },
            { type: 'code', language: 'javascript', instructions: 'Create a const called course set to "CodeTrail" and a let called lessonsDone set to 0. Then add 1 to lessonsDone and print it.',
              starter_code: '',
              checks: [
                { type: 'global_equals', name: 'course', value: 'CodeTrail', message: 'Create const course = "CodeTrail".' },
                { type: 'global_equals', name: 'lessonsDone', value: 1, message: 'lessonsDone should end up as 1.' },
                { type: 'console_includes', text: '1', message: 'Print lessonsDone with console.log.' },
              ],
              hints: ['lessonsDone = lessonsDone + 1;'],
              answer: { explanation: 'const for values that stay the same, let for values that change.', solution: 'const course = "CodeTrail";\nlet lessonsDone = 0;\nlessonsDone = lessonsDone + 1;\nconsole.log(lessonsDone);' } },
          ],
        },
        {
          slug: 'making-decisions',
          title: 'Making decisions with if',
          description: 'Run different code depending on conditions.',
          minutes: 12, skill: 'javascript', companion: 'pixel',
          blocks: [
            { type: 'explanation', title: 'If this, then that', body: 'Programs make decisions with `if`. The code inside the braces only runs when the condition is `true`. `else` runs when it is not.' },
            { type: 'code_example', language: 'javascript', code: 'const age = 17;\n\nif (age >= 18) {\n  console.log("You can vote");\n} else {\n  console.log("Not yet");\n}',
              notes: [{ line: 3, text: '>= means greater than or equal to.' }] },
            { type: 'callout', tone: 'warning', title: '= is not ===', body: '`=` puts a value into a variable. `===` checks whether two values are equal. Mixing them up is one of the most common beginner bugs.' },
            { type: 'exercise', ref: 1 },
            { type: 'exercise', ref: 2 },
            { type: 'summary', points: ['if runs code only when a condition is true.', 'else handles the other case.', 'Use === to compare and = to assign.'] },
          ],
          exercises: [
            { type: 'predict_output', instructions: 'What does this print?\n\nconst temp = 30;\nif (temp > 25) {\n  console.log("hot");\n} else {\n  console.log("cool");\n}',
              hints: ['Is 30 greater than 25?'],
              answer: { expected: ['hot'], explanation: '30 is greater than 25, so the condition is true and the first block runs.' } },
            { type: 'code', language: 'javascript', instructions: 'Write a function-free program: create const score = 72. If score is 50 or more, print "Pass", otherwise print "Try again".',
              starter_code: 'const score = 72;\n',
              checks: [{ type: 'console_includes', text: 'Pass', message: 'With a score of 72 your program should print "Pass".' }],
              hints: ['if (score >= 50) { ... } else { ... }'],
              answer: { explanation: 'The condition score >= 50 is true for 72, so "Pass" is printed.', solution: 'const score = 72;\nif (score >= 50) {\n  console.log("Pass");\n} else {\n  console.log("Try again");\n}' } },
          ],
        },
      ],
    },
    {
      order: 2,
      title: 'Repeating and reusing',
      description: 'Loops and functions.',
      lessons: [
        {
          slug: 'loops',
          title: 'Loops: doing things many times',
          description: 'Repeat work without copying code.',
          minutes: 12, skill: 'javascript', companion: 'byte',
          blocks: [
            { type: 'explanation', title: 'Why loops', body: 'If you need to do something ten times, you do not write it ten times. A **loop** repeats a block of code while a condition is true.' },
            { type: 'code_example', language: 'javascript', code: 'for (let i = 1; i <= 3; i++) {\n  console.log("Lap " + i);\n}',
              notes: [{ line: 1, text: 'Start at 1; keep going while i <= 3; add 1 each time.' }] },
            { type: 'exercise', ref: 1 },
            { type: 'exercise', ref: 2 },
            { type: 'summary', points: ['Loops repeat code.', 'A for loop has a start, a condition and a step.', 'i++ adds one to i.'] },
          ],
          exercises: [
            { type: 'predict_output', instructions: 'How many times does this print "hi"?\n\nfor (let i = 0; i < 4; i++) {\n  console.log("hi");\n}',
              hints: ['Count i: 0, 1, 2, ...'],
              answer: { expected: ['4', 'four'], explanation: 'i takes the values 0, 1, 2 and 3. At 4 the condition i < 4 is false, so it stops after four times.', option_feedback: { '5': 'Close. It stops when i reaches 4, because 4 < 4 is false.' } } },
            { type: 'code', language: 'javascript', instructions: 'Use a loop to add the numbers 1 to 10 into a variable called total, then print total.',
              starter_code: 'let total = 0;\n',
              checks: [{ type: 'global_equals', name: 'total', value: 55, message: 'total should be 55 after the loop.' }, { type: 'console_includes', text: '55', message: 'Print total.' }],
              hints: ['for (let i = 1; i <= 10; i++) { total = total + i; }'],
              answer: { explanation: 'Each pass adds the current number to the running total.', solution: 'let total = 0;\nfor (let i = 1; i <= 10; i++) {\n  total = total + i;\n}\nconsole.log(total);' } },
          ],
        },
        {
          slug: 'functions',
          title: 'Functions: reusable instructions',
          description: 'Name a set of steps, give it inputs, get an output.',
          minutes: 13, skill: 'javascript', companion: 'pixel',
          blocks: [
            { type: 'explanation', title: 'A named recipe', body: 'A **function** is a reusable set of steps with a name. It can take **parameters** (inputs) and **return** a result (output).' },
            { type: 'code_example', language: 'javascript', code: 'function greet(name) {\n  return "Hello, " + name + "!";\n}\n\nconsole.log(greet("Baraka"));\nconsole.log(greet("Njeri"));',
              notes: [{ line: 1, text: 'name is a parameter: a placeholder for the input.' }, { line: 2, text: 'return sends a value back to whoever called the function.' }] },
            { type: 'exercise', ref: 1 },
            { type: 'summary', points: ['Functions bundle steps under a name.', 'Parameters are inputs; return gives an output.', 'Write once, use many times.'] },
          ],
          exercises: [
            { type: 'code', language: 'javascript', instructions: 'Write a function called double that takes a number and returns it multiplied by 2.',
              starter_code: 'function double(n) {\n  // your code\n}\n\nconsole.log(double(4));',
              checks: [{ type: 'function_returns', name: 'double', args: [4], value: 8, message: 'double(4) should return 8.' }, { type: 'function_returns', name: 'double', args: [0], value: 0, message: 'double(0) should return 0.' }],
              hints: ['Use return n * 2;'],
              answer: { explanation: 'return sends the result back so it can be printed or used elsewhere.', solution: 'function double(n) {\n  return n * 2;\n}' } },
          ],
        },
      ],
    },
  ],
  3: [
    {
      order: 1,
      title: 'Talking to other applications',
      description: 'HTTP, JSON and APIs.',
      lessons: [
        {
          slug: 'what-is-an-api',
          title: 'What is an API?',
          description: 'How applications ask each other for data.',
          minutes: 10, skill: 'apis', companion: 'sprout',
          blocks: [
            { type: 'explanation', title: 'A menu for programs', body: 'An **API** (Application Programming Interface) is a set of rules for how one program can ask another for data or actions. Like a restaurant menu: you do not go into the kitchen, you order from the menu and get a dish back.\n\nWhen a weather app shows today\'s forecast, it asks a weather service\'s API and gets data back.' },
            { type: 'illustration', title: 'A request to an API', steps: [
              { label: 'Your app', note: 'fetch("https://api.example.com/weather?city=Nairobi")' },
              { label: 'The API', note: 'Checks the request and finds the data' },
              { label: 'Response', note: 'Sends back JSON: { "temp": 24 }' },
              { label: 'Your app', note: 'Shows 24° on screen' },
            ], caption: 'Most web APIs send data as JSON.' },
            { type: 'code_example', language: 'javascript', code: '{\n  "city": "Nairobi",\n  "temp": 24,\n  "conditions": "Partly cloudy"\n}',
              notes: [{ line: 1, text: 'JSON looks like a JavaScript object, with quoted keys.' }] },
            { type: 'exercise', ref: 1 },
            { type: 'summary', points: ['An API lets programs request data or actions from each other.', 'Requests go out, responses come back.', 'JSON is the common format for the data.'] },
          ],
          exercises: [
            { type: 'multiple_choice', instructions: 'Your app shows live football scores. Where do the scores most likely come from?',
              options: [{ id: 'a', text: 'They are written into the HTML by hand every minute' }, { id: 'b', text: 'The app requests them from a sports data API' }, { id: 'c', text: 'The browser guesses them' }],
              hints: ['Live data has to come from somewhere that already has it.'],
              answer: { expected: 'b', explanation: 'Apps request live data from APIs that collect and serve it.', option_feedback: { a: 'Nobody could keep up with that, and it would not update without a refresh.', c: 'Browsers only show what they receive.' } } },
          ],
        },
      ],
    },
  ],
  4: [
    {
      order: 1,
      title: 'Thinking in components',
      description: 'Why React splits interfaces into pieces.',
      lessons: [
        {
          slug: 'thinking-in-components',
          title: 'Thinking in components',
          description: 'Break an interface into reusable pieces before writing any React.',
          minutes: 10, skill: 'react', companion: 'pixel',
          blocks: [
            { type: 'explanation', title: 'Lego for interfaces', body: 'React builds interfaces from **components**: small, reusable pieces that each do one job. A product page might be a Header, a ProductCard repeated many times, and a Footer.\n\nBefore writing code, professionals sketch the page and draw boxes around the pieces.' },
            { type: 'code_example', language: 'javascript', code: 'function ProductCard({ name, price }) {\n  return (\n    <article>\n      <h3>{name}</h3>\n      <p>KES {price}</p>\n    </article>\n  );\n}',
              notes: [{ line: 1, text: 'A component is a function. Its inputs are called props.' }, { line: 3, text: 'It returns JSX, which looks like HTML.' }] },
            { type: 'exercise', ref: 1 },
            { type: 'summary', points: ['Components are reusable pieces of interface.', 'Props are the inputs to a component.', 'Sketch the component tree before coding.'] },
          ],
          exercises: [
            { type: 'multiple_choice', instructions: 'A music app shows 20 songs, each with a title, artist and play button. How many components would you write for the songs?',
              options: [{ id: 'a', text: '20, one for each song' }, { id: 'b', text: '1 SongRow component, used 20 times with different props' }, { id: 'c', text: 'None, just write the HTML' }],
              hints: ['What changes between songs, and what stays the same?'],
              answer: { expected: 'b', explanation: 'One component with props for the parts that change is the core idea of React.', option_feedback: { a: 'That repeats the same code 20 times. Any fix would need 20 changes.', c: 'That works for static pages, but it gets hard to change as the app grows.' } } },
          ],
        },
      ],
    },
  ],
  5: [
    {
      order: 1,
      title: 'Frontend and backend',
      description: 'Where code runs and where data lives.',
      lessons: [
        {
          slug: 'frontend-vs-backend',
          title: 'Frontend versus backend',
          description: 'What runs in the browser, what runs on a server, and why it matters for security.',
          minutes: 10, skill: 'backend', companion: 'byte',
          blocks: [
            { type: 'explanation', title: 'Two sides of an app', body: 'The **frontend** is everything that runs in the user\'s browser: HTML, CSS and JavaScript. Users can see and change it.\n\nThe **backend** runs on servers you control. It stores data in a **database**, checks who is signed in, and decides who can see what.' },
            { type: 'callout', tone: 'warning', title: 'The golden rule', body: 'Never trust the frontend. Anything in the browser can be changed by the user, so important checks and secret keys belong on the backend.' },
            { type: 'exercise', ref: 1 },
            { type: 'summary', points: ['Frontend runs in the browser; backend runs on servers.', 'Databases live on the backend.', 'Secrets and important checks belong on the backend.'] },
          ],
          exercises: [
            { type: 'multiple_choice', instructions: 'Where should the check "is this user allowed to delete this post?" happen?',
              options: [{ id: 'a', text: 'Only in the frontend, by hiding the delete button' }, { id: 'b', text: 'On the backend, for example with database rules' }, { id: 'c', text: 'Nowhere, users will behave' }],
              hints: ['Can a user change frontend code?'],
              answer: { expected: 'b', explanation: 'Hiding a button is good design, but only the backend can enforce the rule. Supabase does this with Row Level Security.', option_feedback: { a: 'A user can still send a delete request without the button. Hiding it is not security.', c: 'Security assumes someone eventually will not.' } } },
          ],
        },
      ],
    },
  ],
  6: [
    {
      order: 1,
      title: 'Apps that feel native',
      description: 'Progressive Web Apps and deployment.',
      lessons: [
        {
          slug: 'what-is-a-pwa',
          title: 'What is a Progressive Web App?',
          description: 'Websites that install, work offline and feel like apps.',
          minutes: 10, skill: 'pwa', companion: 'sprout',
          blocks: [
            { type: 'explanation', title: 'A website that installs', body: 'A **Progressive Web App** is a website that can be installed to a phone\'s home screen, open in its own window and keep working with a poor connection. CodeTrail itself is one.\n\nIt needs three things: **HTTPS**, a **web app manifest** (name, icons, colours) and a **service worker** (a script that can cache files for offline use).' },
            { type: 'code_example', language: 'javascript', code: '{\n  "name": "My Finance Tracker",\n  "short_name": "Finance",\n  "start_url": "/",\n  "display": "standalone",\n  "theme_color": "#17212B",\n  "icons": [{ "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" }]\n}',
              notes: [{ line: 5, text: 'standalone hides the browser bar so it feels like an app.' }] },
            { type: 'exercise', ref: 1 },
            { type: 'summary', points: ['PWAs are installable, offline-friendly websites.', 'They need HTTPS, a manifest and a service worker.', 'They reach users without an app store.'] },
          ],
          exercises: [
            { type: 'multiple_choice', instructions: 'Which part of a PWA lets it show pages when there is no internet connection?',
              options: [{ id: 'a', text: 'The manifest' }, { id: 'b', text: 'The service worker' }, { id: 'c', text: 'The favicon' }],
              hints: ['One of these is a script that can store files.'],
              answer: { expected: 'b', explanation: 'The service worker can cache files and serve them when the network is unavailable.', option_feedback: { a: 'The manifest describes the app (name, icons), but it cannot store pages.', c: 'A favicon is just the small tab icon.' } } },
          ],
        },
      ],
    },
  ],
};
