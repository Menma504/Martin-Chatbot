export function getMockResponse(message, modelName) {
  const input = message.toLowerCase();
  const intro = `Here’s a clear, practical take on that — from **${modelName}**.`;

  if (input.includes("quantum")) {
    return `${intro}

Think of a regular computer as a row of light switches: each one is either **off (0)** or **on (1)**. A quantum computer uses **qubits**, which can behave like a combination of both states until measured.

That’s called **superposition**. Qubits can also be linked through **entanglement**, so measuring one tells you something about another. Together, these properties let quantum computers explore certain kinds of possibilities in ways classical computers cannot.

They won’t make every computer task faster, though. Their promise is in particular problems, like simulating molecules or factoring certain large numbers.`;
  }

  if (input.includes("debug") || input.includes("code") || input.includes("python") || input.includes("program")) {
    return `${intro}

Let’s start with a small, readable example:

\`\`\`python
def greet(name: str) -> str:
    """Return a friendly greeting."""
    clean_name = name.strip()
    if not clean_name:
        raise ValueError("Name cannot be empty")
    return f"Hello, {clean_name}!"


print(greet("world"))
\`\`\`

It trims extra whitespace, checks for empty input, and keeps the function reusable. Share your code and the error you’re seeing, and I can help track down the specific issue.`;
  }

  if (input.includes("machine learning") || input.includes("learning")) {
    return `${intro}

**Machine learning** is a way of teaching computers to recognize patterns from examples, rather than writing a rule for every situation.

Imagine showing a model thousands of photos labeled “cat” or “not a cat.” It looks for patterns in those examples, then uses what it learned to make a guess about a new photo.

The basic loop is:

1. **Collect examples** that represent the task.
2. **Train a model** to find useful patterns in them.
3. **Evaluate it** on examples it hasn’t seen before.
4. **Improve and repeat** when the results aren’t good enough.

The key idea: it learns from data, but the quality of that data and how you evaluate results still matter enormously.`;
  }

  const fallback = [
    `${intro}

That’s a thoughtful question. A useful way to approach it is to break it into a few smaller pieces:

1. **Clarify the goal** — what would a helpful outcome look like?
2. **Explore the context** — what details or constraints matter here?
3. **Take a first step** — what’s the smallest useful thing we can try?

If you share a little more about what you have in mind, I can tailor this into a more specific answer.`,
    `${intro}

Let’s make this concrete. Start by identifying the main outcome you want, then work backward into the decisions or steps that will get you there.

I can help with an explanation, a step-by-step plan, or a more detailed example. Which would be most useful?`,
  ];

  return fallback[Math.floor(Math.random() * fallback.length)];
}
