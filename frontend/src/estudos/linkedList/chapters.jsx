import { Clock, Database, FunctionIcon, Key, TerminalIcon } from '../icons.jsx'
import { Box, Bullets, Hub, QA, Quiz, Quote, Table, TopicList } from '../ui.jsx'
import { ChoiceLab, Recognize } from '../dsa/ui.jsx'
import { CodeTracer } from '../dsa/player.jsx'
import { CycleAnimation, FrontAnimation, MiddleAnimation, ReverseAnimation } from './figures.jsx'
import { CHALLENGES, TRACES } from './logic.js'

// Capítulos do estudo de Linked List: a ideia com uma analogia, a animação, o
// código rodando linha a linha e como reconhecer; o último é o laboratório.

const code = 'rounded bg-slate-100 px-1 font-mono sm:whitespace-nowrap'

const HUB = [
  [Database, 'Nodes'],
  [Key, 'Pointers'],
  [TerminalIcon, 'Code'],
  [FunctionIcon, 'Two pointers'],
  [Clock, 'O(1) insert'],
]

const TOPICS = [
  ['Nodes and pointers vs. arrays', 'nodes'],
  ['Reverse a linked list', 'reverse'],
  ['Find the middle with slow and fast pointers', 'middle'],
  ["Detect a cycle: Floyd's tortoise and hare", 'cycle'],
  ['Practice lab', 'lab'],
]

export function Cover() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <p className="text-sm font-medium text-sky-600">Learn · Build · Grow</p>
        <p className="mt-2 text-lg font-semibold text-slate-600">Data Structures & Algorithms</p>
        <p className="text-4xl font-black tracking-tight sm:text-5xl">
          <span className="text-amber-500">LINKED</span> <span className="text-slate-800">LIST</span>
        </p>
        <p className="mx-auto mt-3 inline-block rounded-md bg-pink-100 px-3 py-1 text-sm font-medium text-pink-900">
          Concepts | Animations | Code | Practice
        </p>
        <p className="mt-2 text-sm text-slate-500">A chain of nodes, each one knowing only where the next one is</p>
      </div>

      <Hub items={HUB}>
        <span className="font-mono text-xl font-black whitespace-nowrap text-indigo-600">1 → 2 → 3</span>
        <span className="font-mono text-[10px] whitespace-nowrap text-slate-500">val + next</span>
      </Hub>

      <div className="grid gap-4 sm:grid-cols-[3fr_2fr] sm:items-center">
        <TopicList topics={TOPICS} />
        <div className="space-y-4">
          <Quote>Most linked list problems are solved by moving two pointers carefully.</Quote>
          <p className="text-center font-mono text-sm text-slate-500">head → … → null</p>
        </div>
      </div>
    </div>
  )
}

export function Nodes() {
  return (
    <>
      <QA core n={1} q="What is a linked list?">
        <p>
          A chain of <strong>nodes</strong>. Each node holds a value and a pointer to the next node: <code className={code}>{'{ val, next }'}</code>.
          The last node points to <code className={code}>null</code>. You only keep a reference to the first node, the <strong>head</strong>.
        </p>
        <p>
          Think of a treasure hunt: each clue tells you where the next clue is. To reach the fifth clue, you must follow the first four. An array is
          more like a row of numbered lockers: you can walk straight to locker 5.
        </p>
        <p>
          In TypeScript a node is usually <code className={code}>{'type ListNode = { val: number; next: ListNode | null }'}</code>.
        </p>
      </QA>
      <QA core n={2} q="What is it good at, and what is it bad at?">
        <p>
          <strong>Good:</strong> inserting or removing at the head is O(1). Create the node, point it at the old head, move head: no other node moves.
          In an array, inserting at the front shifts every item, O(n).
        </p>
        <p>
          <strong>Bad:</strong> there is no index. Nodes live anywhere in memory, so reading position k means following k next pointers, O(n). An
          array computes the address and jumps there in O(1).
        </p>
      </QA>
      <FrontAnimation />
      <CodeTracer trace={TRACES.getAt} />
      <Table
        tone="purple"
        title="Array vs. linked list"
        columns={['Operation', 'Array', 'Linked list']}
        rows={[
          ['Read position k', 'O(1)', 'O(n)'],
          ['Insert or remove at the front', 'O(n)', 'O(1)'],
          ['Insert after a node you already hold', 'O(n)', 'O(1)'],
          ['Search for a value', 'O(n)', 'O(n)'],
        ]}
      />
      <Recognize
        signs={['The input is given as a head node, not an array', 'Many inserts or removals at the ends', 'Nodes must be re-linked without copying']}
        examples={['Queues and stacks built from nodes', 'LRU caches (doubly linked list + hash map)', 'Adjacency lists in graphs']}
      />
    </>
  )
}

export function Reverse() {
  return (
    <>
      <QA core n={3} q="How do you reverse a linked list?">
        <p>
          Walk the list once and turn each arrow around, so every node points to the one that came <strong>before</strong> it (LeetCode 206). You
          need three pointers:
        </p>
        <Bullets
          items={[
            <>
              <code className={code}>prev</code>: the head of the part already reversed (starts as null).
            </>,
            <>
              <code className={code}>curr</code>: the node being turned now.
            </>,
            <>
              <code className={code}>next</code>: a bookmark to the rest of the list, saved before the arrow changes.
            </>,
          ]}
        />
        <p>
          Each round: save next, point curr back to prev, then move prev and curr one step forward. When curr is null, prev is the new head.
        </p>
      </QA>
      <ReverseAnimation />
      <CodeTracer trace={TRACES.reverse} title="Run reverseList line by line (prev and curr shown as lists)" />
      <QA n={4} q="How much does it cost?">
        <p>
          <strong>O(n) time</strong>: one pass, a few pointer writes per node. <strong>O(1) extra space</strong>: only three pointers. No new nodes
          are created; the same nodes are re-linked.
        </p>
      </QA>
      <Box tone="pink" title="Common mistake">
        <p>
          Writing <code className={code}>curr.next = prev</code> before saving <code className={code}>curr.next</code>. The only path to the rest of
          the list is overwritten and those nodes are lost. Always save next first.
        </p>
      </Box>
      <Recognize
        signs={['"Reverse", "in place", "without extra memory"', 'You need to re-link nodes, not copy values', 'A sub-step of a bigger problem (palindrome list, reverse in groups)']}
        examples={['Reverse linked list (LeetCode 206)', 'Palindrome linked list (LeetCode 234)', 'Reverse nodes in k-group (LeetCode 25)']}
      />
    </>
  )
}

export function Middle() {
  return (
    <>
      <QA core n={5} q="How do you find the middle without counting first?">
        <p>
          Use two runners on a track. One runs twice as fast as the other. When the fast one reaches the finish line, the slow one is exactly halfway.
        </p>
        <p>
          In code: <code className={code}>slow</code> takes one hop per round and <code className={code}>fast</code> takes two. When fast cannot take
          two more hops, slow is on the middle node (LeetCode 876).
        </p>
      </QA>
      <MiddleAnimation />
      <CodeTracer trace={TRACES.middle} />
      <QA n={6} q="What about an even number of nodes?">
        <p>
          With 1 → 2 → 3 → 4 → 5 → 6 there are two middles, 3 and 4. The loop above stops when fast becomes null, which leaves slow on the{' '}
          <strong>second</strong> middle, 4. To get the first middle instead, stop one round earlier with{' '}
          <code className={code}>fast.next.next !== null</code>.
        </p>
      </QA>
      <QA n={7} q="How much does it cost?">
        <p>
          <strong>O(n) time</strong> and <strong>O(1) space</strong>. Counting the nodes and then walking to n / 2 is also O(n), but takes two passes.
        </p>
      </QA>
      <Recognize
        signs={['"Middle", "halfway", "split the list in two"', 'You cannot index the list and do not know its length', 'One pass, no extra memory']}
        examples={['Middle of the linked list (LeetCode 876)', 'Merge sort on a linked list (split at the middle)', 'Palindrome check (find middle, reverse second half)']}
      />
    </>
  )
}

export function Cycle() {
  return (
    <>
      <QA core n={8} q="What is a cycle in a linked list?">
        <p>
          A node whose next points back to an earlier node. Then the list never reaches null: a loop that walks it with{' '}
          <code className={code}>while (curr !== null)</code> runs forever. The question (LeetCode 141) is how to detect it.
        </p>
      </QA>
      <QA core n={9} q="How does Floyd's tortoise and hare work?">
        <p>
          Same two pointers as before: slow (the tortoise) takes one hop, fast (the hare) takes two. Two things can happen:
        </p>
        <Bullets
          items={[
            'No cycle: fast reaches null. Return false.',
            'A cycle: both end up going around the loop. Each round, fast gets one node closer to slow, so the gap shrinks to zero and they land on the same node. Return true.',
          ]}
          check
        />
        <p>
          Like two runners on a circular track: the faster one always laps the slower one eventually.
        </p>
      </QA>
      <CycleAnimation />
      <CodeTracer trace={TRACES.cycle} />
      <QA n={10} q="How much does it cost?">
        <p>
          <strong>O(n) time</strong>: once both are inside the loop, they meet within one lap. <strong>O(1) space</strong>: two pointers. The other
          common solution stores every visited node in a set and checks it on each hop: also O(n) time, but <strong>O(n) space</strong>.
        </p>
      </QA>
      <Box tone="pink" title="Common mistake">
        <p>
          Checking <code className={code}>fast.next.next</code> without checking <code className={code}>fast</code> and{' '}
          <code className={code}>fast.next</code> first. On a list without a cycle, fast reaches null and the code crashes. Keep the loop condition{' '}
          <code className={code}>fast !== null && fast.next !== null</code>.
        </p>
      </Box>
      <Recognize
        signs={['"Cycle", "loop", "does it ever end?"', 'Following next pointers might never stop', 'O(1) memory is required']}
        examples={['Linked list cycle (LeetCode 141 and 142)', 'Find the duplicate number (LeetCode 287)', 'Happy number (LeetCode 202)']}
      />
    </>
  )
}

const QUIZ = [
  { question: 'Reading the k-th node of a linked list is O(?)', answers: ['O(n)', 'n', 'linear', 'O(k)'], hint: 'e.g. O(1)' },
  { question: 'Inserting a new node at the head is O(?)', answers: ['O(1)', '1', 'constant'], hint: 'e.g. O(n)' },
  { question: 'In reverseList, which pointer is returned as the new head?', answers: ['prev'], hint: 'prev, curr or next' },
  { question: "How many pointers does Floyd's cycle detection use?", answers: ['2', 'two'], hint: 'a number' },
]

export function Lab() {
  return (
    <>
      <QA n={11} q="How does the lab work?">
        <p>
          Five short challenges. Run each one line by line, watch the pointers in the values panel, then pick the answer. If you miss, step through
          again and follow each hop.
        </p>
      </QA>
      <ChoiceLab challenges={CHALLENGES} />
      <Quiz items={QUIZ} title="Quick review: type the answer" />
    </>
  )
}
