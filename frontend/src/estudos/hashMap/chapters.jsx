import { Database, Key, Clock, FunctionIcon, Folder } from '../icons.jsx'
import { Box, Bullets, Hub, QA, Quiz, Quote, Table, TopicList } from '../ui.jsx'
import { CodeTracer } from '../dsa/player.jsx'
import { ChoiceLab, Recognize } from '../dsa/ui.jsx'
import { BucketAnimation, CountAnimation, DuplicateAnimation, TradeoffAnimation, TwoSumAnimation } from './figures.jsx'
import { CHALLENGES, TRACES } from './logic.js'

// Capítulos do estudo de Hash Map e Set: a ideia com uma analogia, a animação,
// o código de verdade linha a linha e como reconhecer o padrão.

const HUB = [
  [Key, 'Keys'],
  [Folder, 'Buckets'],
  [Database, 'Memory'],
  [Clock, 'O(1) lookups'],
  [FunctionIcon, 'Hashing'],
]

const TOPICS = [
  ['What a hash map is', 'what'],
  ['Counting frequencies', 'counting'],
  ['Finding duplicates with a set', 'duplicates'],
  ['Two Sum (LeetCode 1)', 'two-sum'],
  ['Time vs. space', 'trade-off'],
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
          <span className="text-amber-500">HASH MAP</span> <span className="text-slate-800">& SET</span>
        </p>
        <p className="mx-auto mt-3 inline-block rounded-md bg-pink-100 px-3 py-1 text-sm font-medium text-pink-900">
          Concepts | Animations | Code | Practice
        </p>
        <p className="mt-2 text-sm text-slate-500">The structure that turns "search the whole list" into "jump straight to it"</p>
      </div>

      <Hub items={HUB}>
        <span className="font-mono text-2xl font-black whitespace-nowrap text-indigo-600">k → v</span>
        <span className="font-mono text-[10px] text-slate-500">found in O(1)</span>
      </Hub>

      <div className="grid gap-4 sm:grid-cols-[3fr_2fr] sm:items-center">
        <TopicList topics={TOPICS} />
        <div className="space-y-4">
          <Quote>When you catch yourself searching a list inside a loop, reach for a hash map.</Quote>
          <p className="text-center font-mono text-sm text-slate-500">O(n²) → O(n)</p>
        </div>
      </div>
    </div>
  )
}

export function What() {
  return (
    <>
      <QA core n={1} q="What is a hash map?">
        <p>
          A hash map stores <strong>pairs of key and value</strong>, like a coat check: you hand in a coat (the value) and get a ticket number (the
          key). To get the coat back you show the ticket, and the attendant walks straight to the right hook. Nobody searches every hook.
        </p>
        <p>
          In JavaScript and TypeScript it is {code('Map')} (or a plain object); in Python, {code('dict')}; in Java, {code('HashMap')}. The main
          operations are {code('set(key, value)')}, {code('get(key)')}, {code('has(key)')} and {code('delete(key)')}.
        </p>
      </QA>
      <QA core n={2} q="Why is a lookup O(1) on average?">
        <p>
          Inside, the map keeps an array of <strong>buckets</strong>. A <strong>hash function</strong> turns the key into a number, and the remainder
          of that number by the bucket count says which bucket to use. Reading an array position is O(1), so the map computes the bucket and jumps
          there, the same way {code('list[7]')} jumps to position 7.
        </p>
        <p>
          Two keys can land in the same bucket: that is a <strong>collision</strong>. The bucket then holds a short list, and the map compares only
          the keys inside it. A good hash spreads keys evenly, and the map grows its bucket array when it gets too full, so buckets stay tiny. That is
          why the cost is O(1) on <em>average</em>; in a pathological case where every key collides, it degrades to O(n).
        </p>
      </QA>
      <BucketAnimation />
      <CodeTracer trace={TRACES.bucketOf} title="The hash function of the animation, line by line" />
      <CodeTracer trace={TRACES.get} title="get: jump to one bucket, compare only what is inside" />
      <QA n={3} q="And a hash set?">
        <p>
          A set is a hash map with keys and no values. It answers one question very fast: <strong>have I seen this before?</strong> In JavaScript
          it is {code('Set')}, with {code('add')}, {code('has')} and {code('delete')}, all O(1) on average. A set also ignores repeats: adding 8 twice
          keeps a single 8.
        </p>
      </QA>
      <Table
        tone="purple"
        title="Average cost of each operation"
        columns={['Operation', 'Array (unsorted)', 'Hash map / set']}
        rows={[
          ['Find by value or key', 'O(n)', 'O(1)'],
          ['Insert', 'O(1) at the end', 'O(1)'],
          ['Delete by value or key', 'O(n)', 'O(1)'],
          ['Keep items in order', 'Yes', 'No order by value'],
        ]}
      />
      <Recognize
        signs={['You need to look something up by a key, not by position', 'The question is "have I seen this?"', 'Order does not matter']}
        examples={['Caches and lookups by id', 'Counting and grouping', 'Removing repeats from a list']}
      />
    </>
  )
}

export function Counting() {
  return (
    <>
      <QA core n={4} q="How do I count how many times each item appears?">
        <p>
          Use a map from <strong>item to count</strong>. Walk the list once; for each item, read its current count (0 if it is not there yet) and
          store count + 1. Think of a tally sheet: one row per word, a new mark each time you hear it.
        </p>
        <p>
          The whole count is <strong>O(n) time</strong>: one pass with an O(1) read and write per item. The map uses <strong>O(k) space</strong>,
          where k is the number of different items (at most n).
        </p>
      </QA>
      <CountAnimation />
      <CodeTracer trace={TRACES.countWords} />
      <QA n={5} q="What can I do with the counts?">
        <Bullets
          items={[
            'Find the most (or least) frequent item: one more pass over the map.',
            'Check whether two words are anagrams: count the letters of both and compare the maps.',
            'Find the first unique character: count first, then walk the text and return the first letter with count 1.',
          ]}
        />
      </QA>
      <Box tone="pink" title="Common mistake">
        <p>
          Writing {code('counts.set(w, counts.get(w) + 1)')} without a default. The first time a word shows up, {code('get')} returns undefined and
          the count becomes NaN. Use {code('counts.get(w) ?? 0')}.
        </p>
      </Box>
      <Recognize
        signs={['"How many times…", "most frequent", "appears exactly once"', 'Comparing the content of two lists or words', 'Grouping items by some property']}
        examples={['Word frequency in a text', 'Valid anagram (LeetCode 242)', 'Top K frequent elements (LeetCode 347)']}
      />
    </>
  )
}

export function Duplicates() {
  return (
    <>
      <QA core n={6} q="How do I find a duplicate quickly?">
        <p>
          The naive way compares every item with every other item: two nested loops, <strong>O(n²)</strong>. The hash way walks the list once with
          a set of everything seen so far. For each item, ask the set: if it is there, you found a duplicate; if not, add it.
        </p>
        <p>
          Like a bouncer with a guest list who writes down every name that comes in: the second time a name shows up, it is on the list already.
          That is <strong>O(n) time</strong> and <strong>O(n) space</strong> for the set.
        </p>
      </QA>
      <DuplicateAnimation />
      <CodeTracer trace={TRACES.hasDuplicate} />
      <QA n={7} q="Are there other ways?">
        <p>
          Sorting first puts equal values side by side, so one pass comparing neighbors finds them: <strong>O(n log n) time</strong> but no extra set
          (if you may sort in place). When memory is tight that is a fair trade; when speed matters, the set wins.
        </p>
        <p>
          To remove all duplicates and keep one of each, {code('[...new Set(list)]')} does it in a single line, in O(n).
        </p>
      </QA>
      <Recognize
        signs={['"Contains duplicate", "first repeated", "unique values"', 'A nested loop that compares items for equality', 'You only need yes or no, not a count']}
        examples={['Contains Duplicate (LeetCode 217)', 'Detecting a repeated id in a batch', 'Visited nodes in a graph search']}
      />
    </>
  )
}

export function TwoSum() {
  return (
    <>
      <QA core n={8} q="What is the Two Sum problem?">
        <p>
          Given a list of numbers and a target, return the <strong>indices of the two numbers that add up to the target</strong> (LeetCode 1). For{' '}
          {code('nums = [3, 8, 4, 11, 6]')} and {code('target = 10')} the answer is {code('[2, 4]')}, because 4 + 6 = 10.
        </p>
      </QA>
      <QA core n={9} q="How does a map solve it in one pass?">
        <p>
          Turn the question around. Standing on a number x, you do not need to search for a pair; you know exactly which number would complete it:{' '}
          {code('need = target - x')}. So keep a map of <strong>value → index</strong> for the numbers already passed, and ask it whether
          {' '}{code('need')} is there.
        </p>
        <p>
          If it is, you have both indices. If not, store x with its index and move on: a later number may need it. One pass, one lookup per number:
          <strong> O(n) time, O(n) space</strong>.
        </p>
      </QA>
      <TwoSumAnimation />
      <CodeTracer trace={TRACES.twoSum} />
      <Box tone="pink" title="Common mistake">
        <p>
          Storing every number in the map first and then searching. A number can then pair with itself: for {code('[5, 1]')} and target 10, the 5
          would find its own index. Checking before storing, as above, avoids it.
        </p>
      </Box>
      <Recognize
        signs={['"Find two items that…" with an exact relation (sum, difference)', 'You can compute the partner from the current item', 'The list is not sorted']}
        examples={['Two Sum (LeetCode 1)', 'Pairs with a given difference', 'Matching orders to payments by amount']}
      />
    </>
  )
}

export function TradeOff() {
  return (
    <>
      <QA core n={10} q="What do I pay for the speed?">
        <p>
          <strong>Memory.</strong> Brute force keeps nothing but compares every pair: O(n²) time, O(1) extra space. The hash map remembers what it
          has seen: O(n) time, O(n) extra space. You trade space for time, like writing notes so you do not have to reread the whole book.
        </p>
        <p>
          For a few dozen items both are instant. For 10,000 items, brute force may do about 50 million checks; the map does 10,000 lookups.
        </p>
      </QA>
      <TradeoffAnimation />
      <CodeTracer trace={TRACES.twoSumBrute} title="The brute force version, for comparison" />
      <Table
        tone="blue"
        title="Two Sum: two ways"
        columns={['Approach', 'Time', 'Extra space', 'When it fits']}
        rows={[
          ['Two nested loops', 'O(n²)', 'O(1)', 'Tiny inputs, no memory to spare'],
          ['Sort + two pointers', 'O(n log n)', 'O(1) to O(n)', 'You need values, not original indices'],
          ['Hash map, one pass', 'O(n)', 'O(n)', 'The usual answer'],
        ]}
      />
      <QA n={11} q="When is a hash map not the right tool?">
        <Bullets
          items={[
            'You need the items in sorted order, or the smallest / largest quickly: use sorting or a heap.',
            'Memory is very limited and n is small: the plain loop may be fine.',
            'Keys are small integers in a known range: a plain array indexed by the key is simpler and faster.',
          ]}
        />
      </QA>
      <Recognize
        signs={['A loop with includes / indexOf inside another loop', 'The same search repeated for every item', 'An answer that is "too slow" on big inputs']}
        examples={['Two Sum, duplicates, anagrams', 'Joining two lists by id', 'Memoization (caching results by argument)']}
        signsTitle="Signs a map will help"
        examplesTitle="Classic uses"
      />
    </>
  )
}

const QUIZ = [
  { question: 'On average, looking up a key in a hash map is O(?)', answers: ['O(1)', '1', 'constant'], hint: 'e.g. O(n)' },
  { question: 'Two different keys landing in the same bucket is called a…', answers: ['collision', 'a collision', 'hash collision'], hint: 'one word' },
  { question: 'Two Sum with a map of value → index runs in O(?) time', answers: ['O(n)', 'n', 'linear'], hint: 'e.g. O(n²)' },
  { question: 'Which structure answers only "have I seen this?", with no values?', answers: ['set', 'a set', 'hash set', 'hashset', 'Set'], hint: 'one word' },
]

export function Lab() {
  return (
    <>
      <QA n={12} q="How does the lab work?">
        <p>
          Six short functions that use a map, a set, or neither. For each one, run it line by line, watch the map or set change, then answer the
          question. Some ask for the result, others for the time or space cost.
        </p>
      </QA>
      <ChoiceLab challenges={CHALLENGES} />
      <Quiz items={QUIZ} title="Quick review: type the answer" />
    </>
  )
}
