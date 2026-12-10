import { Clock, Database, FileIcon, FunctionIcon, TerminalIcon } from '../icons.jsx'
import { Box, Bullets, Hub, QA, Quiz, Quote, Table, TopicList } from '../ui.jsx'
import { CodeTracer } from '../dsa/player.jsx'
import { ChoiceLab, Recognize } from '../dsa/ui.jsx'
import { CompareAnimation, FixedWindowAnimation, StockAnimation, VariableWindowAnimation } from './figures.jsx'
import { CHALLENGES, TRACES } from './logic.js'

// Capítulos do estudo de Sliding Window: a ideia com uma analogia, a animação,
// o código de verdade linha a linha e como reconhecer o padrão.

const HUB = [
  [FileIcon, 'Arrays'],
  [TerminalIcon, 'Strings'],
  [Clock, 'One pass'],
  [Database, 'Running state'],
  [FunctionIcon, 'Subarrays'],
]

const TOPICS = [
  ['Fixed-size window: max sum of k items', 'fixed'],
  ['Variable window: longest substring without repeats', 'variable'],
  ['Best time to buy and sell stock (LeetCode 121)', 'stock'],
  ['Why it is O(n)', 'why-linear'],
  ['Practice lab', 'lab'],
]

const code = (text) => <code className="rounded bg-slate-100 px-1 sm:whitespace-nowrap">{text}</code>

export function Cover() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <p className="text-sm font-medium text-sky-600">Learn · Build · Grow</p>
        <p className="mt-2 text-lg font-semibold text-slate-600">Data Structures & Algorithms</p>
        <p className="text-4xl font-black tracking-tight sm:text-5xl">
          <span className="text-amber-500">SLIDING</span> <span className="text-slate-800">WINDOW</span>
        </p>
        <p className="mx-auto mt-3 inline-block rounded-md bg-pink-100 px-3 py-1 text-sm font-medium text-pink-900">
          Concepts | Animations | Code | Practice
        </p>
        <p className="mt-2 text-sm text-slate-500">Answer questions about every stretch of a list without recomputing each one</p>
      </div>

      <Hub items={HUB}>
        <span className="font-mono text-2xl font-black whitespace-nowrap text-indigo-600">[k] →</span>
        <span className="font-mono text-[10px] text-slate-500">one in, one out</span>
      </Hub>

      <div className="grid gap-4 sm:grid-cols-[3fr_2fr] sm:items-center">
        <TopicList topics={TOPICS} />
        <div className="space-y-4">
          <Quote>Do not start over for every window. Keep what is still inside and fix only the edges.</Quote>
          <p className="text-center font-mono text-sm text-slate-500">O(n·k) → O(n)</p>
        </div>
      </div>
    </div>
  )
}

export function Fixed() {
  return (
    <>
      <QA core n={1} q="What is a sliding window?">
        <p>
          A <strong>window</strong> is a stretch of consecutive items in a list or string, marked by a start and an end index. Many questions ask
          about every such stretch: the largest sum of 3 days in a row, the longest piece of text without a repeated letter. Instead of building each
          stretch from scratch, you <strong>slide</strong> one window along and update its summary as items enter and leave.
        </p>
        <p>
          Think of a train window: as the train moves, one tree leaves the view on one side and a new one appears on the other. Everything in
          between is still there; you do not need to look at it again.
        </p>
      </QA>
      <QA core n={2} q="How does a fixed-size window find the max sum of k items?">
        <p>
          Add the first k items once. Then, for each step, the window moves one position to the right: <strong>add the item that enters and
          subtract the one that leaves</strong>. That is {code('sum += nums[i] - nums[i - k]')}, two operations whatever k is. Keep the best sum
          seen so far.
        </p>
        <p>
          The list is walked once: <strong>O(n) time</strong>, and the window is just two numbers (sum and best): <strong>O(1) space</strong>.
        </p>
      </QA>
      <FixedWindowAnimation />
      <CodeTracer trace={TRACES.maxSum} />
      <Box tone="pink" title="Common mistake">
        <p>
          Off-by-one on the leaving item. When the new item is at index i, the one leaving is at {code('i - k')}, not {code('i - k + 1')}.
          Check on paper: with k = 3 and i = 3, the window becomes positions 1 to 3, so position 0 leaves.
        </p>
      </Box>
      <Recognize
        signs={['"k consecutive", "subarray of size k", "every window of length k"', 'A sum, average or count over a stretch of fixed length', 'The brute force recomputes overlapping stretches']}
        examples={['Maximum Average Subarray I (LeetCode 643)', 'Moving average of the last 7 days', 'Counting vowels in every substring of length k']}
      />
    </>
  )
}

export function Variable() {
  return (
    <>
      <QA core n={3} q="What if the window size is not fixed?">
        <p>
          Then the window has two edges that move on their own: {code('right')} grows the window one item at a time, and {code('left')} shrinks it
          when the window breaks a rule. The classic example is the <strong>longest substring without repeating characters</strong> (LeetCode 3):
          for {code('"pwwkew"')} the answer is 3, from "wke".
        </p>
      </QA>
      <QA core n={4} q="How does the window know when to shrink?">
        <p>
          Keep a set of the letters inside the window. Each new letter on the right asks the set: am I already here? If not, it enters and the window
          grows. If it is, move left forward, removing letters from the set, until the old copy is gone. Then the new letter enters. After every
          step, the window is a valid stretch with no repeats, so you compare its length with the best.
        </p>
        <p>
          Like a queue at a counter where no two people may wear the same color: when someone in red arrives and there is already a red shirt in the
          queue, people leave from the front until the red shirt is out.
        </p>
      </QA>
      <VariableWindowAnimation />
      <CodeTracer trace={TRACES.longestUnique} />
      <QA n={5} q="Is it still O(n) with a loop inside a loop?">
        <p>
          Yes. The inner while does not restart for each letter: left only ever moves forward. Over the whole run, right moves n times and left
          moves at most n times, so the total work is at most 2n steps: <strong>O(n) time</strong>. The set holds at most one copy of each letter:
          <strong> O(k) space</strong>, where k is the size of the alphabet.
        </p>
      </QA>
      <Recognize
        signs={['"Longest" or "shortest" stretch that satisfies a rule', 'A rule that breaks when an item is added and is fixed by removing from the front', 'Contiguous items: substring, subarray']}
        examples={['Longest Substring Without Repeating Characters (LeetCode 3)', 'Minimum Size Subarray Sum (LeetCode 209)', 'Longest Repeating Character Replacement (LeetCode 424)']}
      />
    </>
  )
}

export function Stock() {
  return (
    <>
      <QA core n={6} q="What does Best Time to Buy and Sell Stock ask?">
        <p>
          You get the price of a stock for each day. Buy on one day and sell on a <strong>later</strong> day; return the largest profit, or 0 if no
          trade makes money (LeetCode 121). For {code('[7, 1, 5, 3, 6, 4]')} the answer is 5: buy at 1, sell at 6.
        </p>
      </QA>
      <QA core n={7} q="Why is this a window, and why is one pass enough?">
        <p>
          Picture a window from the buy day (left) to the sell day (right). For each day as the sell day, the best buy day is simply the
          <strong> cheapest day before it</strong>. So you do not need to try every pair: keep the minimum price seen so far and, each day, check
          what selling today would earn.
        </p>
        <p>
          When a new lowest price shows up, the left edge jumps there: no earlier day can be a better buy for any future sale. One pass and two
          variables: <strong>O(n) time, O(1) space</strong>, against O(n²) for trying every buy and sell pair.
        </p>
      </QA>
      <StockAnimation />
      <CodeTracer trace={TRACES.maxProfit} />
      <Box tone="pink" title="Common mistake">
        <p>
          Subtracting the global minimum from the global maximum. In {code('[5, 9, 1]')} that gives 9 - 1 = 8, but the 1 comes after the 9: you
          cannot sell before you buy. The correct answer is 4. The running minimum only looks at days already passed, so it respects the order.
        </p>
      </Box>
      <Recognize
        signs={['"Best pair (i, j) with i before j"', 'The best left choice for each right is a running min or max', 'Order matters: you cannot use a future value']}
        examples={['Best Time to Buy and Sell Stock (LeetCode 121)', 'Maximum difference between increasing elements', 'Largest drop in a temperature series']}
      />
    </>
  )
}

export function WhyLinear() {
  return (
    <>
      <QA core n={8} q="Where does the speed-up come from?">
        <p>
          Two neighboring windows share almost everything. For a window of k items, the next window has the same k - 1 items plus one new and one
          gone. Brute force throws that work away and adds all k again: about <strong>n·k</strong> operations, which becomes{' '}
          <strong>O(n²)</strong> when k grows with n. The sliding window keeps the shared part and pays only for the two edges: about{' '}
          <strong>2n</strong> operations, <strong>O(n)</strong>.
        </p>
      </QA>
      <CompareAnimation />
      <CodeTracer trace={TRACES.maxSumBrute} title="The brute force version: every window from scratch" />
      <Table
        tone="blue"
        title="Brute force vs. sliding window"
        columns={['Problem', 'Brute force', 'Sliding window']}
        rows={[
          ['Max sum of k items', 'O(n·k)', 'O(n)'],
          ['Longest substring without repeats', 'O(n²) or worse', 'O(n)'],
          ['Best time to buy and sell', 'O(n²)', 'O(n)'],
        ]}
      />
      <QA n={9} q="When does a sliding window not work?">
        <Bullets
          items={[
            'The items do not need to be consecutive: that is a subset problem, not a window.',
            'Shrinking the window does not reliably fix the rule. Example: sums with negative numbers, where removing an item can make the sum go up.',
            'You need the window summary to support removal, and it cannot (a plain max, for instance, needs an extra structure such as a deque).',
          ]}
        />
      </QA>
      <Recognize
        signs={['Contiguous stretch: subarray or substring', 'Overlapping windows recomputed in a nested loop', 'The summary can be updated by adding one item and removing one']}
        examples={['Moving averages and rolling sums', 'Rate limiting over the last 60 seconds', 'Longest or shortest substring with a rule']}
        signsTitle="Signs a window will help"
        examplesTitle="Classic uses"
      />
    </>
  )
}

const QUIZ = [
  { question: 'When a fixed window slides one position, how many items leave it?', answers: ['1', 'one'], hint: 'a number' },
  { question: 'Max sum of k consecutive items with a sliding window is O(?) time', answers: ['O(n)', 'n', 'linear'], hint: 'e.g. O(n·k)' },
  { question: 'In longest substring without repeats, which edge moves when a repeat enters?', answers: ['left', 'the left edge', 'left edge', 'left pointer'], hint: 'left or right' },
  {
    question: 'Besides the best profit, what single value does maxProfit keep while scanning?',
    answers: ['min price', 'minimum price', 'minPrice', 'min', 'minimum', 'lowest price', 'the minimum price', 'cheapest price'],
    hint: 'e.g. max price',
  },
]

export function Lab() {
  return (
    <>
      <QA n={10} q="How does the lab work?">
        <p>
          Six short challenges with the functions from this study, on new inputs. Run each one line by line and watch the window move, then answer:
          what it returns, which edge moves, or what it costs.
        </p>
      </QA>
      <ChoiceLab challenges={CHALLENGES} />
      <Quiz items={QUIZ} title="Quick review: type the answer" />
    </>
  )
}
