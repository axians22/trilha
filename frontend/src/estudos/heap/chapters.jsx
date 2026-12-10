import { Clock, Database, Server, TerminalIcon, User } from '../icons.jsx'
import { Box, Hub, QA, Quiz, Quote, Table, TopicList } from '../ui.jsx'
import { CodeTracer } from '../dsa/player.jsx'
import { ChoiceLab, Recognize } from '../dsa/ui.jsx'
import { KthAnimation, MergeAnimation, PopAnimation, PushAnimation, ShapeAnimation, TopKAnimation } from './figures.jsx'
import { CHALLENGES, TRACES } from './logic.js'

// Capítulos do estudo de heap: a ideia com uma analogia, a animação, o código
// rodando linha a linha e como reconhecer o padrão. O último é o laboratório.

const code = 'rounded bg-slate-100 px-1 font-mono text-[13px] sm:whitespace-nowrap'

const HUB = [
  [Clock, 'Schedulers'],
  [Server, 'Task queues'],
  [Database, 'Top k'],
  [User, 'Rankings'],
  [TerminalIcon, 'Code'],
]

const TOPICS = [
  ['A tree stored in an array', 'heap-array'],
  ['Push and sift-up', 'push'],
  ['Pop and sift-down', 'pop'],
  ['Top k largest with a min-heap', 'top-k'],
  ['Kth largest in a stream', 'kth-stream'],
  ['Merge k sorted lists', 'merge-k'],
  ['Practice lab', 'lab'],
]

export function Cover() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <p className="text-sm font-medium text-sky-600">Learn · Build · Grow</p>
        <p className="mt-2 text-lg font-semibold text-slate-600">Data Structures & Algorithms</p>
        <p className="text-4xl font-black tracking-tight sm:text-5xl">
          <span className="text-amber-500">HEAP</span> <span className="text-slate-800">PRIORITY QUEUE</span>
        </p>
        <p className="mx-auto mt-3 inline-block rounded-md bg-pink-100 px-3 py-1 text-sm font-medium text-pink-900">
          Concepts | Animations | Code | Practice
        </p>
        <p className="mt-2 text-sm text-slate-500">Always know the smallest (or largest) item, even while items keep arriving</p>
      </div>

      <Hub items={HUB}>
        <span className="font-mono text-2xl font-black text-indigo-600">min</span>
        <span className="font-mono text-[10px] whitespace-nowrap text-slate-500">always on top</span>
      </Hub>

      <div className="grid gap-4 sm:grid-cols-[3fr_2fr] sm:items-center">
        <TopicList topics={TOPICS} />
        <div className="space-y-4">
          <Quote>You do not need everything sorted. You only need to know who is next.</Quote>
          <p className="text-center font-mono text-sm text-slate-500">push · pop: O(log n)</p>
        </div>
      </div>
    </div>
  )
}

export function HeapArray() {
  return (
    <>
      <QA core n={1} q="What is a heap?">
        <p>
          A heap is a structure that always gives you the <strong>smallest</strong> item (min-heap) or the <strong>largest</strong> item (max-heap)
          in O(1), and lets you add or remove items in O(log n). Think of a hospital emergency room: patients arrive in any order, but the most urgent
          one is always seen next.
        </p>
        <p>
          That &quot;who is next&quot; structure is called a <strong>priority queue</strong>, and a heap is the usual way to build one.
        </p>
      </QA>
      <QA core n={2} q="How can a tree live inside an array?">
        <p>
          A heap is a <strong>complete binary tree</strong>: every level is full, except the last, which fills from the left. Number the nodes level
          by level and you get array indexes with no gaps, so no pointers are needed:
        </p>
        <Table
          tone="blue"
          columns={['To find', 'Formula', 'Example (i = 1)']}
          rows={[
            ['Left child', '2i + 1', '3'],
            ['Right child', '2i + 2', '4'],
            ['Parent', 'floor((i - 1) / 2)', '0'],
          ]}
        />
      </QA>
      <ShapeAnimation />
      <CodeTracer trace={TRACES.isMinHeap} title="Check the heap rule with the index formulas, line by line" />
      <Box tone="pink" title="Common mistake">
        <p>
          Thinking the heap array is sorted. <code className={code}>[1, 5, 2, 9, 6, 8, 3]</code> is a valid min-heap. Only the top is guaranteed; to
          get everything in order you pop n times, which is heap sort, O(n log n).
        </p>
      </Box>
      <Recognize
        signs={['You need the min or max over and over', 'Items keep arriving or leaving', 'Sorting everything would be wasted work']}
        examples={['PriorityQueue in Java, heapq in Python', 'Operating system schedulers', 'Dijkstra shortest paths, event simulations']}
      />
    </>
  )
}

export function Push() {
  return (
    <>
      <QA core n={3} q="How does push work?">
        <p>
          Two moves. First, put the new value at the <strong>end of the array</strong>: that is the next free spot in the tree, so the shape stays
          complete. Second, <strong>sift up</strong>: while the value is smaller than its parent, swap them.
        </p>
        <p>
          Picture a new employee who turns out to be more senior than their manager: they swap places, then compare with the next manager up, until
          the order makes sense again.
        </p>
      </QA>
      <PushAnimation />
      <CodeTracer trace={TRACES.push} title="push with sift-up, line by line" />
      <QA n={4} q="Why is push O(log n)?">
        <p>
          Each swap moves the value one level up, and a complete tree with n nodes has about log₂ n levels. A heap with 1,000,000 items has about 20
          levels, so push does at most about 20 swaps.
        </p>
      </QA>
      <Recognize
        signs={['Add an item and keep the min or max ready', 'Insert while also reading the top', 'Parent index (i - 1) / 2 in the code']}
        examples={['heapq.heappush in Python', 'PriorityQueue.offer in Java', 'Adding tasks to a job scheduler']}
      />
    </>
  )
}

export function Pop() {
  return (
    <>
      <QA core n={5} q="How does pop work?">
        <p>
          The answer is at index 0. Removing it leaves a hole at the top, and the only item you can remove without breaking the shape is the last
          one. So: save the top, <strong>move the last item to the root</strong>, then <strong>sift down</strong>: while it is bigger than a child,
          swap it with the <strong>smaller</strong> child.
        </p>
      </QA>
      <PopAnimation />
      <CodeTracer trace={TRACES.pop} title="pop with sift-down, line by line" />
      <QA n={6} q="Why swap with the smaller child?">
        <p>
          The child that moves up becomes the parent of the other child. If you moved up the bigger one, it would sit above a smaller value and break
          the rule. Choosing the smaller one keeps the new parent smaller than both. Pop is also <strong>O(log n)</strong>: one swap per level, at
          most.
        </p>
      </QA>
      <Table
        tone="purple"
        title="Heap operations"
        columns={['Operation', 'Time', 'How']}
        rows={[
          ['peek (min or max)', 'O(1)', 'read index 0'],
          ['push', 'O(log n)', 'add at the end, sift up'],
          ['pop', 'O(log n)', 'last to the root, sift down'],
          ['build from n items', 'O(n)', 'sift down from the middle'],
        ]}
      />
      <Recognize
        signs={['Repeatedly take the smallest or largest', 'Process items in priority order', 'A loop of pop until the heap is empty']}
        examples={['heapq.heappop in Python', 'Heap sort', 'Dijkstra: take the closest unvisited vertex']}
      />
    </>
  )
}

export function TopK() {
  return (
    <>
      <QA core n={7} q="How do I find the k largest values?">
        <p>
          The trick sounds backwards: use a <strong>min-heap of size k</strong>. It holds the k largest values seen so far, and its top is the
          weakest of them. Every new value is pushed; if the heap now has k + 1 items, pop the smallest. Whatever is left at the end is the top k.
        </p>
        <p>
          Think of a club with k seats. A new person comes in; if the club is over capacity, the least impressive member is asked to leave. The
          bouncer only needs to know who that is: the top of the min-heap.
        </p>
      </QA>
      <TopKAnimation />
      <CodeTracer trace={TRACES.topK} title="Top k largest, line by line" />
      <QA n={8} q="Why is that better than sorting?">
        <p>
          Sorting costs O(n log n). The heap never grows past k, so each push and pop costs O(log k), and the total is <strong>O(n log k)</strong> with
          O(k) extra memory. With n = 1,000,000 and k = 10, log k is about 3 instead of 20. It also works on a stream that never ends, where sorting
          is impossible.
        </p>
      </QA>
      <Box tone="pink" title="Common mistake">
        <p>
          Using a max-heap for the k largest. A max-heap with all n items works, but it uses O(n) memory and you pop k times. The min-heap of size k
          keeps memory small because it throws out losers as soon as they arrive. For the k smallest, flip it: max-heap of size k.
        </p>
      </Box>
      <Recognize
        signs={['"k largest", "k smallest", "k most frequent", "k closest"', 'k is much smaller than n', 'You do not need the whole list sorted']}
        examples={['LeetCode 215: Kth Largest Element in an Array', 'LeetCode 347: Top K Frequent Elements', 'LeetCode 973: K Closest Points to Origin']}
      />
    </>
  )
}

export function KthStream() {
  return (
    <>
      <QA core n={9} q="What is the kth largest element in a stream (LeetCode 703)?">
        <p>
          Numbers arrive one at a time through <code className={code}>add(val)</code>, and after each one you must return the kth largest so far.
          Sorting after every add would cost O(n log n) per call.
        </p>
        <p>
          Keep the same min-heap of size k from the previous chapter. After each add, the heap holds the k largest values, and its top is the
          smallest of them: <strong>exactly the kth largest</strong>. A leaderboard that only shows the top 3 works the same way: the score you need to
          enter it is the 3rd place.
        </p>
      </QA>
      <KthAnimation />
      <CodeTracer trace={TRACES.kthLargest} title="KthLargest (LeetCode 703), line by line" />
      <QA n={10} q="How much does each call cost?">
        <p>
          Each <code className={code}>add</code> does one push and at most one pop on a heap of size k: <strong>O(log k)</strong>, no matter how many
          numbers came before. Memory is O(k).
        </p>
      </QA>
      <Recognize
        signs={['Values keep arriving and you answer after each one', 'The answer is a rank: kth, median, top k', 'A class with add and a query method']}
        examples={['LeetCode 703: Kth Largest in a Stream', 'LeetCode 295: Find Median from Data Stream (two heaps)', 'Live leaderboards']}
      />
    </>
  )
}

export function MergeK() {
  return (
    <>
      <QA core n={11} q="How do I merge k sorted lists?">
        <p>
          The smallest value left is always at the <strong>front of one of the lists</strong>. So keep only the k fronts in a min-heap. Pop the
          smallest, append it to the result, and push the next value from the same list. Repeat until the heap is empty.
        </p>
        <p>
          Like merging k queues at airport security into one: you only ever look at the first person of each queue, never at the rest.
        </p>
      </QA>
      <MergeAnimation />
      <QA n={12} q="Why store the list number with the value?">
        <p>
          When a value leaves the heap, you need to know which list it came from to push that list&apos;s next value. So each entry is
          <code className={code}> [value, list, index]</code>, and the heap compares only the value. LeetCode 23 uses linked lists, where you store the
          node and push <code className={code}>node.next</code>, but the idea is the same.
        </p>
      </QA>
      <CodeTracer trace={TRACES.mergeK} title="Merge k sorted lists, line by line" />
      <QA n={13} q="How much does it cost?">
        <p>
          With N values in total, there are N pops and up to N pushes, each O(log k) because the heap never holds more than k entries. Total
          <strong> O(N log k)</strong> time and O(k) extra memory. Joining everything and sorting would be O(N log N).
        </p>
      </QA>
      <Recognize
        signs={['Several sorted inputs combined into one', 'Always pick the smallest front among k sources', 'k pointers, one per list']}
        examples={['LeetCode 23: Merge k Sorted Lists', 'LeetCode 378: Kth Smallest in a Sorted Matrix', 'External sort: merging sorted chunks from disk']}
      />
    </>
  )
}

const QUIZ = [
  { question: 'In a heap array, what is the index of the left child of index 3?', answers: ['7'], hint: 'a number' },
  { question: 'In a heap array, what is the index of the parent of index 6?', answers: ['2'], hint: 'a number' },
  { question: 'Time complexity of pop on a heap with n items?', answers: ['O(log n)', 'log n', 'O(logn)', 'logarithmic'], hint: 'e.g. O(n)' },
  { question: 'To keep the k largest values, which kind of heap do you use?', answers: ['min-heap', 'min heap', 'minheap', 'min'], hint: 'min-heap or max-heap' },
]

export function Lab() {
  return (
    <>
      <QA n={14} q="How does the lab work?">
        <p>
          Six short challenges. Run each code line by line, watch the heap array change, and answer. Tip: sketch the array as a tree on paper (index 0
          on top, then 1 and 2, then 3 to 6) and the swaps become easy to follow.
        </p>
      </QA>
      <ChoiceLab challenges={CHALLENGES} />
      <Quiz items={QUIZ} title="Quick review: type the answer" />
    </>
  )
}
