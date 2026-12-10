import { Clock, Database, FunctionIcon, Server, TerminalIcon } from '../icons.jsx'
import { Box, Bullets, Hub, QA, Quiz, Quote, Table, TopicList } from '../ui.jsx'
import {
  ArrayAnimation,
  BarRace,
  ConstantAnimation,
  ExponentialAnimation,
  GrowthChart,
  LinearAnimation,
  LogAnimation,
  MergeLevelsAnimation,
  QuadraticAnimation,
  SpaceAnimation,
} from './figures.jsx'
import { TRACES } from './complexity.js'
import { PracticeLab } from './lab.jsx'
import { CodeTracer } from '../dsa/player.jsx'

// Capítulos do estudo de Big O. Cada um explica a ideia com uma analogia, mostra
// a animação, roda um código de verdade linha a linha e fecha com como reconhecer.

const HUB = [
  [Clock, 'Time'],
  [Database, 'Memory'],
  [Server, 'Scale'],
  [TerminalIcon, 'Code'],
  [FunctionIcon, 'Growth'],
]

const TOPICS = [
  ['What Big O measures', 'what'],
  ['O(1): constant time', 'constant'],
  ['O(log n): logarithmic time', 'logarithmic'],
  ['O(n): linear time', 'linear'],
  ['O(n log n): linearithmic time', 'linearithmic'],
  ['O(n²): quadratic time', 'quadratic'],
  ['O(2ⁿ): exponential time', 'exponential'],
  ['Space complexity', 'space'],
  ['Arrays and strings: cost, traversing, reversing', 'arrays-strings'],
  ['Comparing the classes', 'comparing'],
  ['Practice lab', 'lab'],
]

export function Cover() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <p className="text-sm font-medium text-sky-600">Learn · Build · Grow</p>
        <p className="mt-2 text-lg font-semibold text-slate-600">Data Structures & Algorithms</p>
        <p className="text-4xl font-black tracking-tight sm:text-5xl">
          <span className="text-amber-500">BIG O</span>
        </p>
        <p className="text-2xl font-black tracking-tight text-slate-800 sm:text-3xl">ARRAYS AND STRINGS</p>
        <p className="mx-auto mt-3 inline-block rounded-md bg-pink-100 px-3 py-1 text-sm font-medium text-pink-900">
          Concepts | Animations | Code | Practice
        </p>
        <p className="mt-2 text-sm text-slate-500">How to tell, before running it, whether your code will survive a big input, in time and in memory</p>
      </div>

      <Hub items={HUB}>
        <span className="font-mono text-2xl font-black text-indigo-600">O(n)</span>
        <span className="font-mono text-[10px] text-slate-500">steps as n grows</span>
      </Hub>

      <div className="grid gap-4 sm:grid-cols-[3fr_2fr] sm:items-center">
        <TopicList topics={TOPICS} />
        <div className="space-y-4">
          <Quote>Fast on 10 items means nothing. Big O tells you what happens on 10 million.</Quote>
          <p className="text-center font-mono text-sm text-slate-500">n → ∞</p>
        </div>
      </div>
    </div>
  )
}

function Recognize({ signs, examples }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Box tone="green" title="How to recognize it">
        <Bullets items={signs} check />
      </Box>
      <Box tone="yellow" title="Where you see it">
        <Bullets items={examples} />
      </Box>
    </div>
  )
}

export function What() {
  return (
    <>
      <QA core n={1} q="What is Big O notation?">
        <p>
          Big O describes <strong>how the work of an algorithm grows when its input grows</strong>. It does not measure seconds: seconds depend on the
          computer, the language and what else is running. Instead, it counts the basic steps (comparisons, reads, additions) as a function of
          <strong> n</strong>, the size of the input.
        </p>
        <p>
          Example: if a list has n items and your code looks at each item once, it does about n steps. Double the list, double the work. We write
          that as <code className="rounded bg-slate-100 px-1">O(n)</code>.
        </p>
      </QA>
      <QA core n={2} q="Why do we ignore constants and small terms?">
        <p>
          Because Big O is about the <em>shape</em> of growth, not the exact count. Code that does <code className="rounded bg-slate-100 px-1">3n + 5</code> steps
          and code that does <code className="rounded bg-slate-100 px-1">n</code> steps both double when n doubles, so both are O(n). For big n, the
          biggest term wins: in <code className="rounded bg-slate-100 px-1">n² + n</code>, the n² part dominates, so it is O(n²).
        </p>
      </QA>
      <QA n={3} q="Best, average or worst case?">
        <p>
          Unless someone says otherwise, Big O means the <strong>worst case</strong>: the most work the algorithm could need. Searching a list for an
          item might find it in the first position, but you plan for the case where it is the last one, or missing.
        </p>
      </QA>
      <GrowthChart />
      <Table
        tone="purple"
        title="The classes in this study, from cheapest to most expensive"
        columns={['Notation', 'Name', 'In plain words']}
        rows={[
          ['O(1)', 'Constant', 'Same work for any input size'],
          ['O(log n)', 'Logarithmic', 'Cuts the problem in half each step'],
          ['O(n)', 'Linear', 'Touches each item once'],
          ['O(n log n)', 'Linearithmic', 'Splits in halves, then touches every item per level'],
          ['O(n²)', 'Quadratic', 'Compares every item with every other item'],
          ['O(2ⁿ)', 'Exponential', 'Doubles the work for each extra item'],
        ]}
      />
    </>
  )
}

export function Constant() {
  return (
    <>
      <QA core n={4} q="What does O(1) mean?">
        <p>
          The algorithm does the <strong>same amount of work no matter how big the input is</strong>. Think of a locker room where every locker has a
          number: if you know your number, you walk straight to it. It does not matter whether there are 8 lockers or 800.
        </p>
        <p>
          Why can it skip the search? An array stores its items <strong>side by side in memory, all with the same size</strong>. So the position of
          any item is a simple calculation: <code className="rounded bg-slate-100 px-1">start + index × size</code>. The computer does that one
          calculation and jumps straight to the item, without looking at any other slot.
        </p>
        <p>The same idea works for a hash map: the key is turned into a position by a function (the hash), and the computer jumps there.</p>
      </QA>
      <ConstantAnimation />
      <CodeTracer trace={TRACES.firstItem} />
      <Recognize
        signs={['No loop that depends on n', 'Direct access by position or by key', 'A fixed number of operations']}
        examples={['list[i] in an array', 'get / set in a hash map', 'push / pop on a stack']}
      />
    </>
  )
}

export function Logarithmic() {
  return (
    <>
      <QA core n={5} q="What does O(log n) mean?">
        <p>
          Every step <strong>throws away half of what is left</strong>. Think of looking up a word in a paper dictionary: you open it in the middle,
          see whether your word comes before or after, and ignore the other half. Then repeat.
        </p>
        <p>
          The number of steps is how many times you can cut n in half until 1 item is left: that is log₂ n. Going from 1,000 to 1,000,000 items only
          takes you from about 10 steps to about 20.
        </p>
      </QA>
      <LogAnimation />
      <CodeTracer trace={TRACES.binarySearch} />
      <Recognize
        signs={['A loop where n is divided (n / 2) each round', 'Works on sorted data', 'A search that discards half of the options']}
        examples={['Binary search', 'Lookups in balanced trees (B-trees in databases)', 'Finding a value by halving a range']}
      />
    </>
  )
}

export function Linear() {
  return (
    <>
      <QA core n={6} q="What does O(n) mean?">
        <p>
          The work <strong>grows in the same proportion as the input</strong>. Like checking every ticket in a line of people: 10 people, 10 checks;
          1,000 people, 1,000 checks.
        </p>
        <p>When the data is not sorted and you do not know where something is, going through it once is usually the best you can do.</p>
      </QA>
      <LinearAnimation />
      <CodeTracer trace={TRACES.linearSearch} />
      <Recognize
        signs={['One loop that goes through the input once', 'Two loops one after the other (n + n is still O(n))', 'Built-ins like map, filter, includes']}
        examples={['Searching an unsorted list', 'Sum, max or min of a list', 'Reading a file line by line']}
      />
    </>
  )
}

export function Linearithmic() {
  return (
    <>
      <QA core n={7} q="What does O(n log n) mean?">
        <p>
          The algorithm <strong>splits the input in halves (log n levels) and does n work at each level</strong>. That is the cost of a good sorting
          algorithm, such as merge sort.
        </p>
        <p>
          It grows a bit faster than O(n), but far slower than O(n²). Sorting 1,000,000 items takes about 20 million steps with merge sort, against a
          trillion with a naive sort.
        </p>
      </QA>
      <MergeLevelsAnimation />
      <CodeTracer trace={TRACES.mergeSort} title="Run merge sort line by line (each call shows its own parameter)" />
      <Recognize
        signs={['Divide in halves, solve each half, then combine', 'Sorting the input before working on it', 'A loop of n around an O(log n) operation']}
        examples={['Merge sort, heap sort, quick sort (average)', 'Array.prototype.sort in most engines', 'Sorting before a binary search']}
      />
    </>
  )
}

export function Quadratic() {
  return (
    <>
      <QA core n={8} q="What does O(n²) mean?">
        <p>
          For every item, the algorithm <strong>looks at every other item</strong>. Picture a meeting where everyone must shake hands with everyone
          else: each new person adds a handshake with each person already there.
        </p>
        <p>
          Double n and the work grows about 4 times. With 1,000 items that is about 1,000,000 steps, still fine. With 1,000,000 items it is a trillion,
          and your request times out.
        </p>
      </QA>
      <QuadraticAnimation />
      <CodeTracer trace={TRACES.bubbleSort} />
      <Recognize
        signs={['A loop inside a loop, both over the input', 'Comparing every pair of items', 'Calling includes or indexOf inside a loop']}
        examples={['Bubble sort, insertion sort, selection sort', 'Finding duplicates by comparing all pairs', 'Naive matching of two lists']}
      />
      <Box tone="pink" title="Common fix">
        <p>
          Many O(n²) problems become O(n) with a hash set or map: instead of comparing each item with all the others, store what you have seen and ask
          the set in O(1).
        </p>
      </Box>
    </>
  )
}

export function Exponential() {
  return (
    <>
      <QA core n={9} q="What does O(2ⁿ) mean?">
        <p>
          Every extra item <strong>doubles the work</strong>. This happens when code tries every possible combination: each item can be in or out,
          so n items give 2ⁿ combinations.
        </p>
        <p>
          It is fine for n = 10 (1,024 steps). For n = 100, even at a billion steps per second, it would take around 40 trillion years. In practice,
          exponential code only works for very small inputs.
        </p>
      </QA>
      <ExponentialAnimation />
      <CodeTracer trace={TRACES.subsets} title="Run subsets line by line (watch the result double)" />
      <Recognize
        signs={['A recursive function that calls itself twice or more', 'Trying every subset or every combination', 'No memory of results already computed']}
        examples={['All subsets of a set', 'Naive recursive Fibonacci', 'Brute-force passwords (per extra character)']}
      />
      <Box tone="pink" title="Common fix">
        <p>
          When the same sub-problem is computed again and again, store the answer the first time (memoization or dynamic programming). Fibonacci goes
          from O(2ⁿ) to O(n) this way.
        </p>
      </Box>
    </>
  )
}

export function Space() {
  return (
    <>
      <QA core n={10} q="What is space complexity?">
        <p>
          Time complexity counts steps; <strong>space complexity counts the extra memory</strong> an algorithm needs, as a function of n. The input
          itself is usually not counted: it was already in memory before your function ran. What counts is what your code adds: variables, new
          arrays, maps, and calls waiting on the stack.
        </p>
        <p>
          Think of cooking from a recipe. The ingredients are the input. Space is how many extra bowls you take out of the cupboard while you cook.
        </p>
      </QA>
      <QA core n={11} q="What is the difference between O(1) and O(n) extra space?">
        <p>
          <strong>O(1) extra</strong>: a fixed number of variables, whatever the size of the input. Summing a list needs <code className="rounded bg-slate-100 px-1">total</code> and{' '}
          <code className="rounded bg-slate-100 px-1">i</code>, for 4 items or 4 million.
        </p>
        <p>
          <strong>O(n) extra</strong>: memory that grows with the input. Building a copy, a filtered list or a hash set of everything you have seen
          costs one slot per item.
        </p>
      </QA>
      <QA n={12} q="Does recursion use memory even without arrays?">
        <p>
          Yes. Every call that has not finished yet keeps a <strong>frame</strong> on the <strong>call stack</strong>: its parameters, its local
          variables and the place to return to. If the recursion goes n calls deep, there are n frames at the same time, so the space is O(n). Go
          deep enough (tens of thousands of calls in JS) and you get a stack overflow error.
        </p>
      </QA>
      <SpaceAnimation />
      <CodeTracer trace={TRACES.sumTo} title="Run sumTo line by line (watch the call level grow)" />
      <Table
        tone="purple"
        title="In place or copy?"
        columns={['Approach', 'Extra space', 'Trade-off']}
        rows={[
          ['In place: change the input itself', 'O(1)', 'Saves memory, but the caller loses the original'],
          ['Copy: build a new array or string', 'O(n)', 'Safe and simple, costs one slot per item'],
          ['Recursion n levels deep', 'O(n)', 'Short code, but one stack frame per level'],
        ]}
      />
      <Recognize
        signs={[
          'Count new arrays, maps, sets and strings, and their size',
          'A fixed set of variables is O(1)',
          'Recursion: the deepest chain of calls is the stack space',
        ]}
        examples={['reverse() and sort() work in place', 'map, filter, slice and spread create copies', 'A hash set of seen items: O(n) space to save time']}
      />
      <Box tone="pink" title="Common mistake">
        <p>
          Saying a recursive function is O(1) space because it creates no arrays. The call stack is memory too: count how deep the calls go.
        </p>
      </Box>
    </>
  )
}

export function ArraysStrings() {
  return (
    <>
      <QA core n={13} q="Why is reading list[i] instant, but inserting in the middle slow?">
        <p>
          An array is a <strong>row of slots side by side in memory</strong>, like seats in a cinema row. Finding seat 7 is a calculation, so reading
          or writing any index is O(1).
        </p>
        <p>
          But the seats are bolted to the floor. To fit someone into seat 2, everyone from seat 2 onward has to stand up and move one seat to the
          right. Inserting or deleting near the start moves almost every item: O(n). At the end, nobody moves: push and pop are O(1).
        </p>
      </QA>
      <Table
        tone="blue"
        title="Cost of each array operation"
        columns={['Operation', 'Time', 'Why']}
        rows={[
          ['list[i] (read or write)', 'O(1)', 'The address is a calculation'],
          ['push / pop (at the end)', 'O(1)*', 'Nothing else moves'],
          ['unshift / shift (at the start)', 'O(n)', 'Every item slides one slot'],
          ['splice in the middle', 'O(n)', 'The items after it slide'],
          ['includes / indexOf', 'O(n)', 'Checks the items one by one'],
          ['for loop over every item', 'O(n)', 'Touches each item once'],
        ]}
      />
      <QA n={14} q="Why is push only O(1) amortized?">
        <p>
          The runtime reserves spare slots at the end. When they run out, it allocates a bigger block (often twice the size) and copies everything
          over: that one push costs O(n). But it happens so rarely that, spread over all the pushes, each one still costs O(1) on average. That is
          what <strong>amortized</strong> means (the * in the table).
        </p>
      </QA>
      <QA core n={15} q="What is a string, for the computer?">
        <p>
          A string is an <strong>array of characters</strong>: <code className="rounded bg-slate-100 px-1">s[0]</code> is O(1) and{' '}
          <code className="rounded bg-slate-100 px-1">s.length</code> is O(1). The big difference in JavaScript is that strings are{' '}
          <strong>immutable</strong>: <code className="rounded bg-slate-100 px-1">s[0] = 'x'</code> silently does nothing, and every
          "change" creates a new string.
        </p>
        <p>
          So <code className="rounded bg-slate-100 px-1">result += char</code> inside a loop can copy the whole string built so far on each round:
          1 + 2 + … + n characters, O(n²) in the worst case. Engines optimize this in many cases, but the safe habit is to collect the pieces in an
          array and call <code className="rounded bg-slate-100 px-1">join('')</code> once at the end: O(n).
        </p>
      </QA>
      <QA core n={16} q="How do you reverse an array in place?">
        <p>
          With <strong>two indices</strong>: <code className="rounded bg-slate-100 px-1">left</code> at the start and{' '}
          <code className="rounded bg-slate-100 px-1">right</code> at the end. Swap the two items, move both one step toward the middle, and stop
          when they meet. That is n / 2 swaps, so O(n) time, and only two variables, so O(1) extra space.
        </p>
        <p>
          A string cannot be changed in place, so to reverse one you split it into an array of characters (O(n) space), reverse that array with the
          same two indices, and join it back.
        </p>
      </QA>
      <ArrayAnimation />
      <CodeTracer trace={TRACES.reverseInPlace} title="Reverse an array in place, line by line" />
      <CodeTracer trace={TRACES.reverseString} title="Reverse a string: split, swap, join" />
      <Recognize
        signs={[
          'Traversing once with a for loop: O(n) time, O(1) space',
          'Two indices moving toward each other: in place',
          'unshift, shift or splice inside a loop: a hidden O(n²)',
        ]}
        examples={['Reverse an array or a string', 'Check whether a word is a palindrome', 'Remove items while keeping the order']}
      />
      <Box tone="pink" title="Common mistake">
        <p>
          Calling <code className="rounded bg-slate-100 px-1">unshift</code> or <code className="rounded bg-slate-100 px-1">shift</code> in a loop,
          or building a long string with <code className="rounded bg-slate-100 px-1">+=</code>. Each call looks like one step, but each one moves
          or copies up to n items. Use push and reverse once, or collect pieces and join once.
        </p>
      </Box>
    </>
  )
}

export function Comparing() {
  return (
    <>
      <QA core n={17} q="How different are the classes in practice?">
        <p>
          For tiny inputs, all of them are fast. The difference shows up as n grows, and it becomes huge: the gap between O(n log n) and O(n²) is the gap
          between a sort that takes a second and one that takes days.
        </p>
      </QA>
      <BarRace />
      <Table
        tone="blue"
        title="Steps needed for each input size"
        columns={['Class', 'n = 10', 'n = 100', 'n = 1,000']}
        rows={[
          ['O(1)', '1', '1', '1'],
          ['O(log n)', '≈ 3', '≈ 7', '≈ 10'],
          ['O(n)', '10', '100', '1,000'],
          ['O(n log n)', '≈ 33', '≈ 664', '≈ 9,966'],
          ['O(n²)', '100', '10,000', '1,000,000'],
          ['O(2ⁿ)', '1,024', '≈ 1.3 × 10³⁰', '≈ 1.1 × 10³⁰¹'],
        ]}
      />
      <QA n={18} q="How do I find the Big O of my own code?">
        <Bullets
          items={[
            'Find the loops. A loop over the input is n; a loop inside it multiplies (n × n).',
            'Steps one after another add up, and only the biggest term stays: O(n) + O(n²) = O(n²).',
            'If n is halved each round, that part is log n.',
            'Recursion: count how many calls each call makes and how deep it goes.',
            'Library calls have a cost too: sort is n log n, includes on a list is n, unshift and splice are n.',
            'Then do the same for memory: new arrays, maps and the depth of the recursion.',
          ]}
          check
        />
      </QA>
    </>
  )
}

const QUIZ = [
  { question: 'Reading list[500] from an array of 1,000,000 items is O(?)', answers: ['O(1)', '1', 'constant'], hint: 'e.g. O(n)' },
  { question: 'A loop over the list, with another loop over the same list inside it, is O(?)', answers: ['O(n²)', 'O(n^2)', 'n²', 'n^2', 'quadratic'], hint: 'e.g. O(n)' },
  { question: 'Binary search on a sorted list is O(?)', answers: ['O(log n)', 'log n', 'O(logn)', 'logarithmic'], hint: 'e.g. O(n)' },
  { question: 'Code that runs in 3n + 20 steps simplifies to O(?)', answers: ['O(n)', 'n', 'linear'], hint: 'e.g. O(n²)' },
]

export function Lab() {
  return (
    <>
      <QA n={19} q="How does the lab work?">
        <p>
          Eight short functions: one for each class, plus two ways to reverse an array. For each one: run it line by line to see what it does with its parameters, measure how many operations
          it makes as n grows, and pick its complexity. The growth factor (×) gives the answer away: ×1 is O(1), ×2 when n doubles is O(n), ×4 is O(n²).
        </p>
      </QA>
      <PracticeLab />
      <Quiz items={QUIZ} title="Quick review: type the answer" />
    </>
  )
}
