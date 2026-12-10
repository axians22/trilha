import { Clock, Database, FunctionIcon, Server, TerminalIcon } from '../icons.jsx'
import { Box, Bullets, Hub, QA, Quiz, Quote, Table, TopicList } from '../ui.jsx'
import { ChoiceLab, Recognize } from '../dsa/ui.jsx'
import { CodeTracer } from '../dsa/player.jsx'
import { AnswerAnimation, BoundaryAnimation, ClassicAnimation, CostAnimation, LowerBoundAnimation } from './figures.jsx'
import { CHALLENGES, TRACES } from './logic.js'

// Capítulos do estudo de Binary Search: a ideia com uma analogia, a animação, o
// código rodando linha a linha e como reconhecer; o último é o laboratório.

const code = 'rounded bg-slate-100 px-1 font-mono sm:whitespace-nowrap'

const HUB = [
  [Database, 'Sorted data'],
  [TerminalIcon, 'Code'],
  [FunctionIcon, 'Condition'],
  [Server, 'Scale'],
  [Clock, 'O(log n)'],
]

const TOPICS = [
  ['Searching a sorted list', 'classic'],
  ['The loop condition and off-by-one traps', 'boundaries'],
  ['First position where a condition is true', 'lower-bound'],
  ['Binary search on the answer', 'on-answer'],
  ['Why it is O(log n)', 'cost'],
  ['Practice lab', 'lab'],
]

export function Cover() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <p className="text-sm font-medium text-sky-600">Learn · Build · Grow</p>
        <p className="mt-2 text-lg font-semibold text-slate-600">Data Structures & Algorithms</p>
        <p className="text-4xl font-black tracking-tight sm:text-5xl">
          <span className="text-amber-500">BINARY</span> <span className="text-slate-800">SEARCH</span>
        </p>
        <p className="mx-auto mt-3 inline-block rounded-md bg-pink-100 px-3 py-1 text-sm font-medium text-pink-900">
          Concepts | Animations | Code | Practice
        </p>
        <p className="mt-2 text-sm text-slate-500">Find anything in a million sorted items with 20 looks</p>
      </div>

      <Hub items={HUB}>
        <span className="font-mono text-2xl font-black text-indigo-600">½ ½ ½</span>
        <span className="font-mono text-[10px] whitespace-nowrap text-slate-500">halve every step</span>
      </Hub>

      <div className="grid gap-4 sm:grid-cols-[3fr_2fr] sm:items-center">
        <TopicList topics={TOPICS} />
        <div className="space-y-4">
          <Quote>If the answers line up as no, no, no, yes, yes, you can binary search it.</Quote>
          <p className="text-center font-mono text-sm text-slate-500">left ≤ mid ≤ right</p>
        </div>
      </div>
    </div>
  )
}

export function Classic() {
  return (
    <>
      <QA core n={1} q="What is binary search?">
        <p>
          A way to find a value in a <strong>sorted</strong> list by looking at the middle and throwing away the half that cannot hold it. Think of
          a paper dictionary: you open it in the middle, see that your word comes later, and never look at the first half again.
        </p>
        <p>
          Each look removes half of what is left, so a list of a million items needs about 20 looks instead of up to a million.
        </p>
      </QA>
      <QA core n={2} q="How does the code keep track of the search?">
        <p>
          Two positions mark the range that can still hold the target: <code className={code}>left</code> (first candidate) and{' '}
          <code className={code}>right</code> (last candidate). Each round:
        </p>
        <Bullets
          items={[
            <>
              Compute <code className={code}>mid</code>, the position in the middle of the range.
            </>,
            <>If nums[mid] is the target, return mid.</>,
            <>
              If nums[mid] is smaller, the target can only be to the right: <code className={code}>left = mid + 1</code>.
            </>,
            <>
              If nums[mid] is bigger, it can only be to the left: <code className={code}>right = mid - 1</code>.
            </>,
          ]}
        />
        <p>
          When left passes right, the range is empty: the target is not there, return -1. This is LeetCode 704.
        </p>
      </QA>
      <ClassicAnimation />
      <CodeTracer trace={TRACES.search} />
      <QA n={3} q="How much does it cost?">
        <p>
          <strong>O(log n) time</strong>, because the range is halved each round. <strong>O(1) space</strong>: only three numbers (left, right,
          mid), whatever the size of the list.
        </p>
      </QA>
      <Box tone="pink" title="Common mistake">
        <p>Running binary search on a list that is not sorted. The "drop half" step is only safe because everything on one side is smaller.</p>
      </Box>
      <Recognize
        signs={['The input is sorted (or can be sorted once)', 'You need to find a value or a position fast', 'O(n) is too slow, O(log n) is expected']}
        examples={['Search in a sorted array', 'Lookups in a sorted index', 'git bisect: find the commit that broke the build']}
      />
    </>
  )
}

export function Boundaries() {
  return (
    <>
      <QA core n={4} q="Why left <= right and not left < right?">
        <p>
          In this version, left and right are both <strong>inclusive</strong>: every position from left to right, including both ends, is still a
          candidate. When left equals right there is exactly one candidate left, and it still has to be checked.
        </p>
        <p>
          With <code className={code}>left &lt; right</code>, the loop stops as soon as left meets right, and that last candidate is never looked
          at. The search misses targets that sit right there.
        </p>
      </QA>
      <BoundaryAnimation />
      <QA core n={5} q="Why mid + 1 and mid - 1, and not just mid?">
        <p>
          Because nums[mid] was already checked and it is not the target. Keeping it in the range is wasted work and, worse, it can make the loop
          run forever: with left = 3 and right = 4, mid is 3; if you set <code className={code}>left = mid</code>, left stays 3 and nothing changes.
        </p>
        <p>The rule: every round must make the range strictly smaller.</p>
      </QA>
      <QA n={6} q="What is the overflow-safe mid?">
        <p>
          In languages with fixed-size integers (Java, C++, Go), <code className={code}>left + right</code> can be bigger than the largest int and
          wrap around to a negative number. Writing <code className={code}>left + (right - left) / 2</code> gives the same middle and never adds two
          big numbers. JavaScript numbers do not overflow this way, but the safe form is the habit interviewers look for.
        </p>
      </QA>
      <CodeTracer trace={TRACES.safeSearch} title="Run the safe version line by line" />
      <Table
        tone="purple"
        title="Two styles, keep them consistent"
        columns={['Style', 'right starts at', 'Loop', 'Shrink']}
        rows={[
          [
            'Inclusive [left, right]',
            <code key="c1" className={code}>n - 1</code>,
            <code key="c2" className={code}>left &lt;= right</code>,
            <div key="c3" className="space-y-1">
              <code key="c4" className={`${code} block w-max`}>left = mid + 1</code>
              <code key="c5" className={`${code} block w-max`}>right = mid - 1</code>
            </div>,
          ],
          [
            'Half-open [left, right)',
            <code key="c6" className={code}>n</code>,
            <code key="c7" className={code}>left &lt; right</code>,
            <div key="c8" className="space-y-1">
              <code key="c9" className={`${code} block w-max`}>left = mid + 1</code>
              <code key="c10" className={`${code} block w-max`}>right = mid</code>
            </div>,
          ],
        ]}
      />
      <Box tone="pink" title="Common mistake">
        <p>Mixing the two styles: right = n with left &lt;= right reads past the end of the array; right = n - 1 with left &lt; right misses the last item.</p>
      </Box>
    </>
  )
}

export function LowerBound() {
  return (
    <>
      <QA core n={7} q="What if the value repeats, or is not there at all?">
        <p>
          Often the question is not "is it there?" but "where is the <strong>first</strong> position where something becomes true?". For a sorted
          list and a target, ask at each position: is <code className={code}>nums[i] &gt;= target</code>? The answers always look like{' '}
          <code className={code}>no no no yes yes yes</code>. The first "yes" is called the <strong>lower bound</strong>.
        </p>
        <p>
          It answers several questions at once: the first copy of a repeated value, where to insert a new value to keep the list sorted (LeetCode 35),
          and how many items are smaller than the target (exactly the lower bound).
        </p>
      </QA>
      <QA core n={8} q="How is the loop different?">
        <p>
          The range is half-open: right starts at <code className={code}>nums.length</code>, because if no item passes, the answer is "after the
          last one". When nums[mid] passes, mid itself might be the first "yes", so it stays: <code className={code}>right = mid</code>. When it
          fails, mid and everything before it fail too: <code className={code}>left = mid + 1</code>. The loop stops when left meets right, and
          that position is the answer.
        </p>
      </QA>
      <LowerBoundAnimation />
      <CodeTracer trace={TRACES.lowerBound} />
      <QA n={9} q="Is it still O(log n)?">
        <p>
          Yes. Every round still halves the range, so it is <strong>O(log n) time</strong> and <strong>O(1) space</strong>. A linear scan for the
          first 5 would be O(n).
        </p>
      </QA>
      <Recognize
        signs={['"First", "smallest", "leftmost" position that satisfies something', 'Duplicates in a sorted list', 'Where would this value be inserted?']}
        examples={['First and last position of a value (LeetCode 34)', 'Search insert position (LeetCode 35)', 'First bad version (LeetCode 278)']}
      />
    </>
  )
}

export function OnAnswer() {
  return (
    <>
      <QA core n={10} q="Can binary search work without a sorted list?">
        <p>
          Yes, when the thing you search is the <strong>answer itself</strong>. If you can check any candidate answer with a yes/no question, and
          the answers line up as no, no, yes, yes, you can binary search the range of possible answers.
        </p>
        <p>
          Example (LeetCode 875): Koko has piles of bananas <code className={code}>[3, 6, 7, 11]</code> and 8 hours. At speed k she eats up to k
          bananas from one pile per hour. What is the slowest k that finishes in time? If speed 5 works, every speed above 5 works too: the
          condition is monotonic.
        </p>
      </QA>
      <QA core n={11} q="What does the code need?">
        <Bullets
          items={[
            'A range of possible answers: here, from 1 to the biggest pile (at that speed each pile takes one hour).',
            'A feasibility check: hoursAt(piles, k) adds up ceil(pile / k) for every pile and compares it with h.',
            'The lower-bound loop: when k works, keep it (hi = mid); when it is too slow, go faster (lo = mid + 1).',
          ]}
          check
        />
        <p>
          The same idea finds an integer square root (the biggest k with k × k ≤ x), the smallest ship capacity that delivers packages in D days, and
          many "minimum maximum" problems.
        </p>
      </QA>
      <AnswerAnimation />
      <CodeTracer trace={TRACES.eating} title="Run minEatingSpeed line by line (it calls hoursAt each round)" />
      <QA n={12} q="How much does it cost?">
        <p>
          With n piles and a biggest pile of m: about log m speeds are tried, and each check walks the n piles. Total{' '}
          <strong>O(n log m) time</strong> and <strong>O(1) space</strong>. Trying every speed from 1 to m would be O(n · m).
        </p>
      </QA>
      <Recognize
        signs={['"Minimum speed / capacity / time such that…"', 'Checking a given answer is easy, finding it directly is hard', 'Bigger answers always work once one works']}
        examples={['Koko eating bananas (LeetCode 875)', 'Capacity to ship packages in D days (LeetCode 1011)', 'Integer square root (LeetCode 69)']}
      />
    </>
  )
}

export function Cost() {
  return (
    <>
      <QA core n={13} q="Why is binary search O(log n)?">
        <p>
          Count how many times n can be cut in half before nothing is left. That number is about log₂ n. 8 items take at most 4 checks, 1,000
          items at most 10, and 1,000,000 items at most 20.
        </p>
        <p>
          Doubling the input adds only <strong>one</strong> more check. That is why binary search barely notices huge inputs.
        </p>
      </QA>
      <CostAnimation />
      <CodeTracer trace={TRACES.checks} />
      <Table
        tone="blue"
        title="Worst-case checks"
        columns={['Items', 'Linear search', 'Binary search']}
        rows={[
          ['100', '100', '7'],
          ['1,000', '1,000', '10'],
          ['1,000,000', '1,000,000', '20'],
          ['1,000,000,000', '1,000,000,000', '30'],
        ]}
      />
      <Box tone="yellow" title="The price">
        <p>
          The list must be sorted. Sorting costs O(n log n), so for a single search on unsorted data a linear scan is cheaper. Sort once, then search
          many times.
        </p>
      </Box>
    </>
  )
}

const QUIZ = [
  { question: 'Binary search on a sorted list of n items is O(?)', answers: ['O(log n)', 'log n', 'O(logn)', 'logarithmic'], hint: 'e.g. O(n)' },
  { question: 'At most how many checks does binary search need for 1,000 items?', answers: ['10'], hint: 'a number' },
  {
    question: 'With inclusive left and right, the loop condition is left ?? right. Type the operator.',
    answers: ['<=', 'left <= right'],
    hint: 'e.g. <',
  },
  { question: 'The first position where nums[i] >= target is called the lower ___', answers: ['bound', 'lower bound'], hint: 'one word' },
]

export function Lab() {
  return (
    <>
      <QA n={14} q="How does the lab work?">
        <p>
          Six short challenges. Run each one line by line, watch left, right and mid move in the values panel, then pick the answer. If you miss,
          step through again and see where the range shrinks.
        </p>
      </QA>
      <ChoiceLab challenges={CHALLENGES} />
      <Quiz items={QUIZ} title="Quick review: type the answer" />
    </>
  )
}
