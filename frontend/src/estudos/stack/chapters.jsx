import { Clock, Database, FunctionIcon, Globe, TerminalIcon } from '../icons.jsx'
import { Box, Bullets, Hub, QA, Quiz, Quote, Table, TopicList } from '../ui.jsx'
import { ChoiceLab, Recognize } from '../dsa/ui.jsx'
import { CodeTracer } from '../dsa/player.jsx'
import { CallStackAnimation, NextGreaterAnimation, OpsAnimation, ParenAnimation } from './figures.jsx'
import { CHALLENGES, TRACES } from './logic.js'

// Capítulos do estudo de Stack: a ideia com uma analogia, a animação, o código
// rodando linha a linha e como reconhecer; o último é o laboratório.

const code = 'rounded bg-slate-100 px-1 font-mono sm:whitespace-nowrap'

const HUB = [
  [Database, 'Data'],
  [FunctionIcon, 'Calls'],
  [Globe, 'Browser'],
  [TerminalIcon, 'Code'],
  [Clock, 'O(1)'],
]

const TOPICS = [
  ['What a stack is: LIFO, push, pop, peek', 'what'],
  ['Valid parentheses', 'parentheses'],
  ['Next greater element: the monotonic stack', 'next-greater'],
  ['Where stacks appear', 'where'],
  ['Practice lab', 'lab'],
]

export function Cover() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <p className="text-sm font-medium text-sky-600">Learn · Build · Grow</p>
        <p className="mt-2 text-lg font-semibold text-slate-600">Data Structures & Algorithms</p>
        <p className="text-4xl font-black tracking-tight sm:text-5xl">
          <span className="text-amber-500">STACK</span>
        </p>
        <p className="mx-auto mt-3 inline-block rounded-md bg-pink-100 px-3 py-1 text-sm font-medium text-pink-900">
          Concepts | Animations | Code | Practice
        </p>
        <p className="mt-2 text-sm text-slate-500">The last thing in is the first thing out, and that solves more problems than it seems</p>
      </div>

      <Hub items={HUB}>
        <span className="font-mono text-2xl font-black text-indigo-600">LIFO</span>
        <span className="font-mono text-[10px] whitespace-nowrap text-slate-500">last in, first out</span>
      </Hub>

      <div className="grid gap-4 sm:grid-cols-[3fr_2fr] sm:items-center">
        <TopicList topics={TOPICS} />
        <div className="space-y-4">
          <Quote>When the most recent thing is the next thing you need, reach for a stack.</Quote>
          <p className="text-center font-mono text-sm text-slate-500">push → top → pop</p>
        </div>
      </div>
    </div>
  )
}

export function What() {
  return (
    <>
      <QA core n={1} q="What is a stack?">
        <p>
          A stack is a list where you can only add and remove at one end, called the <strong>top</strong>. Think of a pile of plates: you put a
          clean plate on top, and you take the plate from the top. You never pull one from the middle.
        </p>
        <p>
          That rule has a name: <strong>LIFO</strong>, last in, first out. The item you added most recently is always the first one to leave.
        </p>
      </QA>
      <QA core n={2} q="Which operations does it have, and how fast are they?">
        <Bullets
          items={[
            <>
              <code className={code}>push(x)</code>: put x on the top.
            </>,
            <>
              <code className={code}>pop()</code>: remove the top item and return it.
            </>,
            <>
              <code className={code}>peek()</code>: read the top item without removing it.
            </>,
            <>
              <code className={code}>isEmpty()</code>: check whether there is anything left.
            </>,
          ]}
        />
        <p>
          All of them are <strong>O(1)</strong>: they only touch the top, so the size of the stack does not matter. In JavaScript, an array is
          already a stack: <code className={code}>push</code> and <code className={code}>pop</code> work on its end, and{' '}
          <code className={code}>arr[arr.length - 1]</code> is the peek.
        </p>
      </QA>
      <OpsAnimation />
      <CodeTracer trace={TRACES.basics} />
      <Table
        tone="purple"
        title="Cost of each operation"
        columns={['Operation', 'Time', 'Why']}
        rows={[
          ['push', 'O(1)', 'Writes one slot at the end'],
          ['pop', 'O(1)', 'Removes one slot from the end'],
          ['peek', 'O(1)', 'Reads one slot at the end'],
          ['search for a value', 'O(n)', 'Not what a stack is for: you would scan every item'],
        ]}
      />
      <Box tone="pink" title="Common mistake">
        <p>
          Using <code className={code}>shift</code> or <code className={code}>unshift</code> (the front of an array) as the top. They move every other
          item one slot, so each call costs O(n). Keep the top at the end.
        </p>
      </Box>
    </>
  )
}

export function Parentheses() {
  return (
    <>
      <QA core n={3} q="What is the valid parentheses problem?">
        <p>
          Given a string made of <code className={code}>( ) [ ] {'{ }'}</code>, decide whether every bracket is closed by the right type, in the
          right order (LeetCode 20). <code className={code}>{'"{[()]}"'}</code> is valid; <code className={code}>{'"([)]"'}</code> is not, because
          the <code className={code}>[</code> must close before the <code className={code}>(</code> that came before it.
        </p>
      </QA>
      <QA core n={4} q="Why does a stack solve it?">
        <p>
          A closing bracket must match the <strong>most recent</strong> bracket that is still open. "Most recent" is exactly what the top of a stack
          gives you. So: push every opening bracket; on a closing bracket, pop the top and check that it is the right partner.
        </p>
        <p>
          A small map makes the check easy: each closing bracket points to the opening bracket it needs,{' '}
          <code className={code}>{'")" → "("'}</code>, <code className={code}>{'"]" → "["'}</code>, <code className={code}>{'"}" → "{"'}</code>.
        </p>
        <p>The string is valid only if no check fails and the stack is empty at the end (nothing left open).</p>
      </QA>
      <ParenAnimation />
      <CodeTracer trace={TRACES.isValid} />
      <QA n={5} q="How much does it cost?">
        <p>
          <strong>O(n) time</strong>: each character is read once, and each read does one O(1) push or pop. <strong>O(n) space</strong> in the
          worst case, for a string of only opening brackets like <code className={code}>{'"(((("'}</code>.
        </p>
      </QA>
      <Box tone="pink" title="Common mistake">
        <p>
          Forgetting the final check. <code className={code}>{'"(("'}</code> never fails a match, but it is not valid: the stack still holds two
          brackets. Always return <code className={code}>stack.length === 0</code>, not just true.
        </p>
      </Box>
      <Recognize
        signs={['Things that open and close, and must nest', 'The newest open item must be handled first', 'You need to match each item with an earlier one']}
        examples={['Bracket checking in editors and compilers', 'HTML or XML tags that must close in order', 'Evaluating expressions like 3 * (2 + 1)']}
      />
    </>
  )
}

export function NextGreater() {
  return (
    <>
      <QA core n={6} q="What is the next greater element problem?">
        <p>
          For each number in a list, find the first number to its right that is bigger. If there is none, the answer is -1. For{' '}
          <code className={code}>[2, 1, 5, 3, 4]</code> the answer is <code className={code}>[5, 5, -1, 4, -1]</code>.
        </p>
        <p>
          The obvious way checks, for each number, every number to its right: two loops, <strong>O(n²)</strong>.
        </p>
      </QA>
      <QA core n={7} q="How does a monotonic stack do it in one pass?">
        <p>
          Picture people in a queue, each waiting to see someone taller arrive. Keep a stack of the <strong>positions still waiting</strong>. When a
          new number arrives, it answers everyone on top of the stack who is smaller than it: pop them and write the new number as their answer.
          Then the new number joins the stack and waits too.
        </p>
        <p>
          Because smaller numbers are always popped before a bigger one is pushed, the values on the stack only go down from bottom to top. That is
          why it is called a <strong>monotonic</strong> (always decreasing) stack. The stack stores positions, not values, so we know where to write
          each answer.
        </p>
      </QA>
      <NextGreaterAnimation />
      <CodeTracer trace={TRACES.nextGreater} />
      <QA core n={8} q="There is a while loop inside the for loop. Why is it still O(n)?">
        <p>
          Do not count loops; count what each item can go through. Every position is <strong>pushed exactly once</strong> and{' '}
          <strong>popped at most once</strong>. A single while loop may pop several items, but then later loops have fewer items to pop. Over the
          whole run, the while loop body executes at most n times in total.
        </p>
        <p>
          So the total work is at most n pushes + n pops = 2n, which is <strong>O(n) time</strong>. The stack uses <strong>O(n) space</strong> in
          the worst case, for a list that only goes down, like <code className={code}>[5, 4, 3, 2, 1]</code>.
        </p>
      </QA>
      <Recognize
        signs={[
          '"Next greater", "next smaller", "previous greater"',
          'For each item, find the nearest item to one side that beats it',
          'A brute force with two loops that you need to make O(n)',
        ]}
        examples={['Daily temperatures (days until a warmer day)', 'Stock span (how many days the price was lower)', 'Largest rectangle in a histogram']}
      />
    </>
  )
}

export function Where() {
  return (
    <>
      <QA core n={9} q="Where do stacks appear in real software?">
        <p>Any time the most recent thing is the next thing you need to go back to:</p>
        <Bullets
          items={[
            <>
              <strong>Undo</strong> in an editor: each change is pushed; Ctrl+Z pops the last one and reverts it.
            </>,
            <>
              <strong>The call stack</strong>: each function call pushes a frame with its variables; when it returns, its frame is popped and the
              caller continues.
            </>,
            <>
              <strong>The browser back button</strong>: each page you leave is pushed; back pops the last one.
            </>,
            <>
              <strong>Depth-first search</strong>: go as deep as possible, then come back to the most recent branch.
            </>,
          ]}
        />
      </QA>
      <QA n={10} q="How does the call stack work?">
        <p>
          When <code className={code}>fact(3)</code> calls <code className={code}>fact(2)</code>, fact(3) cannot finish yet: it waits on the stack
          while fact(2) runs on top of it. Only the top frame runs. When a call returns, its frame is popped and the one below continues from where
          it stopped.
        </p>
        <p>
          A recursion that never reaches its base case keeps pushing frames until memory for the stack runs out. That error is the famous{' '}
          <strong>stack overflow</strong>.
        </p>
      </QA>
      <CallStackAnimation />
      <QA n={11} q="And the back button?">
        <p>
          Opening a new page pushes the current page onto a <code className={code}>back</code> stack. Pressing back pops the top and returns to it.
          The code below runs a short browsing session.
        </p>
      </QA>
      <CodeTracer trace={TRACES.browse} />
      <Recognize
        signs={['You need to go back in reverse order', 'Nested things: calls inside calls, tags inside tags', 'The newest item is always handled first']}
        examples={['Undo and redo (two stacks)', 'Function calls and recursion', 'Browser history, DFS, expression parsing']}
      />
    </>
  )
}

const QUIZ = [
  { question: 'The order of a stack is called (four letters):', answers: ['LIFO', 'last in first out', 'last in, first out'], hint: 'e.g. FIFO' },
  { question: 'push, pop and peek on a stack are O(?)', answers: ['O(1)', '1', 'constant'], hint: 'e.g. O(n)' },
  { question: 'Valid parentheses on a string of length n runs in O(?) time', answers: ['O(n)', 'n', 'linear'], hint: 'e.g. O(n²)' },
  {
    question: 'The error you get when recursion never stops pushing frames is a stack ___',
    answers: ['overflow', 'stack overflow'],
    hint: 'one word',
  },
]

export function Lab() {
  return (
    <>
      <QA n={12} q="How does the lab work?">
        <p>
          Six short challenges. In each one, run the code line by line and watch the stack in the values panel, then pick the answer. If you miss,
          step through again: the stack shows you exactly what is on top at every line.
        </p>
      </QA>
      <ChoiceLab challenges={CHALLENGES} />
      <Quiz items={QUIZ} title="Quick review: type the answer" />
    </>
  )
}
