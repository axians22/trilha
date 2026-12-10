import { Clock, Database, FileIcon, FunctionIcon, TerminalIcon } from '../icons.jsx'
import { Box, Bullets, Hub, QA, Quiz, Quote, Table, TopicList } from '../ui.jsx'
import { CodeTracer } from '../dsa/player.jsx'
import { ChoiceLab, Recognize } from '../dsa/ui.jsx'
import { PairSumAnimation, PalindromeAnimation, RemoveAnimation, ReverseAnimation } from './figures.jsx'
import { CHALLENGES, TRACES } from './logic.js'

// Capítulos do estudo de Two Pointers: a ideia com uma analogia, a animação,
// o código de verdade linha a linha e como reconhecer o padrão.

const HUB = [
  [FileIcon, 'Arrays'],
  [TerminalIcon, 'Strings'],
  [Clock, 'One pass'],
  [Database, 'In place'],
  [FunctionIcon, 'Sorted data'],
]

const TOPICS = [
  ['The pattern: reverse from the ends', 'pattern'],
  ['Pair with a target sum (sorted)', 'pair-sum'],
  ['Valid palindrome (LeetCode 125)', 'palindrome'],
  ['Removing duplicates in place', 'remove-duplicates'],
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
          <span className="text-amber-500">TWO</span> <span className="text-slate-800">POINTERS</span>
        </p>
        <p className="mx-auto mt-3 inline-block rounded-md bg-pink-100 px-3 py-1 text-sm font-medium text-pink-900">
          Concepts | Animations | Code | Practice
        </p>
        <p className="mt-2 text-sm text-slate-500">Two indices walking through one list, so you never need a loop inside a loop</p>
      </div>

      <Hub items={HUB}>
        <span className="font-mono text-xl font-black whitespace-nowrap text-indigo-600">L → ← R</span>
        <span className="font-mono text-[10px] text-slate-500">one pass, O(1) memory</span>
      </Hub>

      <div className="grid gap-4 sm:grid-cols-[3fr_2fr] sm:items-center">
        <TopicList topics={TOPICS} />
        <div className="space-y-4">
          <Quote>Every step rules something out for good. That is why two pointers never look back.</Quote>
          <p className="text-center font-mono text-sm text-slate-500">O(n²) → O(n)</p>
        </div>
      </div>
    </div>
  )
}

export function Pattern() {
  return (
    <>
      <QA core n={1} q="What is the two-pointer pattern?">
        <p>
          Instead of one index walking through a list, you keep <strong>two indices</strong> and move them by a rule. Each step looks at the two
          items they point to, decides something, and moves one or both pointers. Since a pointer never goes back, the whole walk is at most n
          steps: <strong>O(n) time</strong>, and only two numbers of extra memory: <strong>O(1) space</strong>.
        </p>
      </QA>
      <QA core n={2} q="Which shapes does it take?">
        <Bullets
          items={[
            <>
              <strong>Opposite ends:</strong> {code('left = 0')} and {code('right = n - 1')} walk toward each other until they meet. Used for
              reversing, palindromes and pair sums in a sorted list.
            </>,
            <>
              <strong>Same direction:</strong> a {code('slow')} and a {code('fast')} pointer both start at the front; fast scouts, slow writes or
              marks. Used for removing items in place, and for linked lists (finding the middle, detecting a cycle).
            </>,
          ]}
        />
      </QA>
      <QA core n={3} q="What is the simplest example?">
        <p>
          Reversing a list in place. Think of two people at the ends of a row of chairs: they swap the people in their chairs, each takes one step
          toward the middle, and they repeat until they meet. A list of n items needs n / 2 swaps and no second list.
        </p>
      </QA>
      <ReverseAnimation />
      <CodeTracer trace={TRACES.reverse} />
      <Box tone="pink" title="Common mistake">
        <p>
          Using {code('left <= right')} as the loop condition. When both pointers reach the middle item it swaps the item with itself: harmless
          here, but in other problems (a pair sum) it would pair an item with itself. For pairs, the condition is {code('left < right')}.
        </p>
      </Box>
      <Recognize
        signs={['The answer depends on items at both ends', 'You must change the list in place, with O(1) extra memory', 'The brute force is a loop inside a loop']}
        examples={['Reverse String (LeetCode 344)', 'Rotating an array (reverse three times)', 'Mirrored strings and lists']}
      />
    </>
  )
}

export function PairSum() {
  return (
    <>
      <QA core n={4} q="How do I find a pair with a target sum in a sorted list?">
        <p>
          Put {code('left')} on the smallest number and {code('right')} on the largest, and add them. Because the list is sorted, the sum tells
          you exactly what to do:
        </p>
        <Bullets
          items={[
            'Sum equals the target: done.',
            'Sum too small: moving right would only make it smaller, so move left forward to a bigger number.',
            'Sum too big: moving left would only make it bigger, so move right back to a smaller number.',
          ]}
          check
        />
      </QA>
      <QA core n={5} q="Why is it safe to throw an item away?">
        <p>
          When the sum is too small, the left number was paired with the <strong>largest</strong> number available and still fell short. No other
          partner can work for it, so it is out for good. The same reasoning removes the right number when the sum is too big. Each step rules out
          one item, so the search takes at most n - 1 steps: <strong>O(n) time, O(1) space</strong>, against O(n²) for trying every pair.
        </p>
      </QA>
      <PairSumAnimation />
      <CodeTracer trace={TRACES.pairSum} />
      <Box tone="yellow" title="Sorted or not?">
        <p>
          This only works on <strong>sorted</strong> data. On an unsorted list, either sort first (O(n log n), and the original indices are lost) or
          use a hash map of value → index (O(n) time, O(n) memory), as in Two Sum (LeetCode 1). With a sorted input, as in Two Sum II (LeetCode
          167), two pointers win: same speed, no extra memory.
        </p>
      </Box>
      <Recognize
        signs={['The input is sorted, or you are allowed to sort it', 'You look for two items with a sum, difference or product', 'You can tell from one comparison which side is "too much"']}
        examples={['Two Sum II (LeetCode 167)', '3Sum (LeetCode 15): fix one number, two pointers on the rest', 'Squares of a Sorted Array (LeetCode 977)']}
      />
    </>
  )
}

export function Palindrome() {
  return (
    <>
      <QA core n={6} q="What does Valid Palindrome ask?">
        <p>
          A phrase is a palindrome if it reads the same forwards and backwards <strong>after ignoring case and everything that is not a letter or
          digit</strong> (LeetCode 125). {code('"Taco cat!"')} is one: keep only letters and it is "tacocat". {code('"race a car"')} is not:
          "raceacar" read backwards is "racaecar".
        </p>
      </QA>
      <QA core n={7} q="How do two pointers check it without building a new string?">
        <p>
          Start one pointer at each end. Before comparing, each pointer skips forward (or back) over spaces and punctuation. Then compare the two
          characters in lower case: if they differ, it is not a palindrome; if they match, both move in. When the pointers meet, every pair has
          matched.
        </p>
        <p>
          Each character is visited at most once: <strong>O(n) time</strong>. No cleaned-up copy of the string: <strong>O(1) space</strong>.
        </p>
      </QA>
      <PalindromeAnimation />
      <CodeTracer trace={TRACES.palindrome} />
      <Box tone="pink" title="Common mistake">
        <p>
          Forgetting {code('left < right')} inside the skipping loops. A string made only of punctuation, like {code('".,"')}, would push left past
          the end of the string. Keeping the check in the inner loops stops them at the meeting point.
        </p>
      </Box>
      <Table
        tone="purple"
        title="Two ways to check a palindrome"
        columns={['Approach', 'Time', 'Extra space']}
        rows={[
          ['Clean the string, reverse it, compare', 'O(n)', 'O(n)'],
          ['Two pointers, skipping in place', 'O(n)', 'O(1)'],
        ]}
      />
      <Recognize
        signs={['"Reads the same both ways", "mirror", "symmetric"', 'You compare position i with position n - 1 - i', 'Some characters must be ignored']}
        examples={['Valid Palindrome (LeetCode 125)', 'Valid Palindrome II: allow one deletion (LeetCode 680)', 'Checking a number reads the same reversed']}
      />
    </>
  )
}

export function RemoveDuplicates() {
  return (
    <>
      <QA core n={8} q="How do I remove duplicates from a sorted list in place?">
        <p>
          In a sorted list, equal values sit side by side. Use two pointers moving in the <strong>same direction</strong>: {code('slow')} marks the
          last value you kept, and {code('fast')} scouts ahead. When fast finds a value different from the one at slow, slow steps forward and
          copies it there. When fast finds a repeat, slow does nothing.
        </p>
        <p>
          Like packing a bookshelf: you walk along the books (fast), and each time you find a title you do not have yet, you place it right after
          the last book you kept (slow). At the end, the first {code('slow + 1')} positions hold every value once (LeetCode 26).
        </p>
      </QA>
      <RemoveAnimation />
      <CodeTracer trace={TRACES.removeDuplicates} />
      <QA n={9} q="What does it cost?">
        <p>
          fast visits each item once: <strong>O(n) time</strong>. Nothing is copied to a new list: <strong>O(1) space</strong>. The values after
          position slow are leftovers; the function returns the new length and the caller ignores the rest.
        </p>
        <p>
          The same slow/fast idea solves "move all zeros to the end" (LeetCode 283) and "remove every copy of a value" (LeetCode 27): fast decides
          what to keep, slow says where it goes.
        </p>
      </QA>
      <Recognize
        signs={['"In place", "without extra memory", "return the new length"', 'Keep some items and drop others, preserving order', 'A sorted list where repeats are neighbors']}
        examples={['Remove Duplicates from Sorted Array (LeetCode 26)', 'Move Zeroes (LeetCode 283)', 'Middle of a linked list (fast moves 2, slow moves 1)']}
      />
    </>
  )
}

const QUIZ = [
  { question: 'In a sorted list, the sum of left and right is too small. Which pointer moves?', answers: ['left', 'the left pointer', 'left pointer', 'l'], hint: 'left or right' },
  { question: 'Finding a pair with a target sum in a sorted list with two pointers is O(?) time', answers: ['O(n)', 'n', 'linear'], hint: 'e.g. O(n²)' },
  { question: 'In remove duplicates, which pointer marks the end of the unique part?', answers: ['slow', 'the slow pointer', 'slow pointer'], hint: 'slow or fast' },
  { question: 'Reversing an array in place with two pointers uses O(?) extra memory', answers: ['O(1)', '1', 'constant'], hint: 'e.g. O(n)' },
]

export function Lab() {
  return (
    <>
      <QA n={10} q="How does the lab work?">
        <p>
          Six short challenges with the functions from this study, on new inputs. Run each one line by line and watch the pointers move, then
          answer: what it returns, which pointer moves, or what it costs.
        </p>
      </QA>
      <ChoiceLab challenges={CHALLENGES} />
      <Quiz items={QUIZ} title="Quick review: type the answer" />
    </>
  )
}
