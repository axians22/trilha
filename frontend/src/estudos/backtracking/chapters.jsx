import { Clock, Folder, FunctionIcon, Key, TerminalIcon } from '../icons.jsx'
import { Box, Bullets, Hub, QA, Quiz, Quote, Table, TopicList } from '../ui.jsx'
import { CodeTracer } from '../dsa/player.jsx'
import { ChoiceLab, Recognize } from '../dsa/ui.jsx'
import {
  BinaryTreeAnimation,
  CombinationsAnimation,
  GrowthAnimation,
  PermutationsAnimation,
  PruningAnimation,
  SubsetsAnimation,
} from './figures.jsx'
import { CHALLENGES, TRACES } from './logic.js'

// Capítulos do estudo de backtracking: a ideia com uma analogia, a árvore de
// decisão animada, o código rodando linha a linha e como reconhecer o padrão.

const HUB = [
  [FunctionIcon, 'Recursion'],
  [Folder, 'Tree'],
  [Key, 'Choices'],
  [Clock, 'Cost'],
  [TerminalIcon, 'Code'],
]

const TOPICS = [
  ['Choose, explore, un-choose', 'idea'],
  ['Subsets (LeetCode 78)', 'subsets'],
  ['Permutations', 'permutations'],
  ['Combinations: n choose k', 'combinations'],
  ['Pruning', 'pruning'],
  ['Why it costs 2ⁿ or n!', 'cost'],
  ['Practice lab', 'lab'],
]

const code = 'rounded bg-slate-100 px-1'

export function Cover() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <p className="text-sm font-medium text-sky-600">Learn · Build · Grow</p>
        <p className="mt-2 text-lg font-semibold text-slate-600">Data Structures & Algorithms</p>
        <p className="text-4xl font-black tracking-tight sm:text-5xl">
          <span className="text-amber-500">BACK</span>
          <span className="text-slate-800">TRACKING</span>
        </p>
        <p className="mx-auto mt-3 inline-block rounded-md bg-pink-100 px-3 py-1 text-sm font-medium text-pink-900">
          Concepts | Animations | Code | Practice
        </p>
        <p className="mt-2 text-sm text-slate-500">How to list every answer by trying a choice, exploring it and taking it back</p>
      </div>

      <Hub items={HUB}>
        <span className="font-mono text-lg font-black whitespace-nowrap text-indigo-600">try · undo</span>
        <span className="font-mono text-[10px] text-slate-500">one branch at a time</span>
      </Hub>

      <div className="grid gap-4 sm:grid-cols-[3fr_2fr] sm:items-center">
        <TopicList topics={TOPICS} />
        <div className="space-y-4">
          <Quote>Walk a maze with a piece of chalk: mark your turn, go as far as you can, and when you hit a wall, walk back to the last fork.</Quote>
          <p className="text-center font-mono text-sm text-slate-500">choose → explore → un-choose</p>
        </div>
      </div>
    </div>
  )
}

export function Idea() {
  return (
    <>
      <QA core n={1} q="What is backtracking?">
        <p>
          Backtracking is a way to <strong>build every possible answer one choice at a time</strong>. You make a choice, follow it as far as it goes,
          and then <strong>undo it</strong> to try the next option. It is how you would solve a maze with chalk: mark a turn, walk until you reach the
          exit or a wall, then go back to the last fork and take the other path.
        </p>
        <p>
          It is used when the question says <em>all</em>: all subsets, all orderings, all ways to place queens on a board, all valid combinations.
        </p>
      </QA>
      <QA core n={2} q="What is the template?">
        <p>Almost every backtracking function has the same three moves inside a loop over the options:</p>
        <Bullets
          items={[
            'Choose: add one option to the current path (path.push).',
            'Explore: call the function again to make the next choice.',
            'Un-choose: remove that option (path.pop), so the path is clean for the next option.',
          ]}
          check
        />
        <p>
          Plus a <strong>base case</strong> at the top: when the path is a complete answer, save a copy and return.
        </p>
      </QA>
      <QA n={3} q="What is the decision tree?">
        <p>
          Draw every choice as a branch. The root is the empty path; each level is one decision; each leaf is a finished path. The recursion walks
          this tree <strong>depth first</strong>: it goes all the way down one branch before it tries the next. The <code className={code}>path</code>{' '}
          array always holds the choices from the root to the node you are standing on.
        </p>
      </QA>
      <BinaryTreeAnimation />
      <CodeTracer trace={TRACES.binary} title="Run the template line by line (watch path grow and shrink)" />
      <Recognize
        signs={['The question asks for all answers, not just one number', 'Each answer is built from a series of choices', 'Inputs are small (often n ≤ 10 to 20)']}
        examples={['Subsets, permutations, combinations', 'Sudoku and N-Queens', 'Word search on a grid of letters']}
      />
      <Box tone="pink" title="Common mistake">
        <p>
          Forgetting the un-choose step. The path is shared by every call, so if one branch does not clean up after itself, the next branch starts
          with leftover choices in it.
        </p>
      </Box>
    </>
  )
}

export function Subsets() {
  return (
    <>
      <QA core n={4} q="How do you list every subset (LeetCode 78)?">
        <p>
          A subset is any group of the items, from none to all. Walk the list and, from each node, try to add only items that come{' '}
          <strong>after</strong> the last one you added. That rule (a <code className={code}>start</code> index) is what stops [1, 2] and [2, 1] from
          both appearing.
        </p>
        <p>
          In this version there is no "complete" check: <strong>every node of the tree is a valid subset</strong>, so it is recorded the moment you
          reach it. For [1, 2, 3] the tree has exactly 8 nodes: 2³.
        </p>
      </QA>
      <QA n={5} q="Why push a copy of the path, and not the path itself?">
        <p>
          Because <code className={code}>path</code> is one array that keeps changing. If you push the array itself, every entry in{' '}
          <code className={code}>out</code> points to the same array, and at the end they all show its final state: empty. Pushing{' '}
          <code className={code}>[...path]</code> freezes a snapshot.
        </p>
      </QA>
      <SubsetsAnimation />
      <CodeTracer trace={TRACES.subsets} title="Run subsets line by line" />
      <Table
        tone="blue"
        title="Complexity"
        columns={['Measure', 'Cost', 'Why']}
        rows={[
          ['Time', 'O(n · 2ⁿ)', '2ⁿ subsets, each copied in up to n steps'],
          ['Extra space', 'O(n)', 'The path and the recursion are at most n deep'],
          ['Output', 'O(n · 2ⁿ)', 'The answer itself is that big'],
        ]}
      />
      <Recognize
        signs={['"All subsets", "power set", "every group of items"', 'Each item is either in or out', 'A start index so the order never repeats']}
        examples={['LeetCode 78 Subsets', 'Every set of toppings for a pizza', 'Feature flags: every on/off mix to test']}
      />
    </>
  )
}

export function Permutations() {
  return (
    <>
      <QA core n={6} q="How are permutations different from subsets?">
        <p>
          A permutation uses <strong>every item, in some order</strong>. [1, 2, 3] and [3, 2, 1] are different answers. So at every level you may
          pick <em>any</em> item that is not in the path yet, not only the ones after the last pick.
        </p>
        <p>
          The answer is complete only at a leaf, when the path has all n items. The first level has n branches, the next n − 1, then n − 2: n! leaves
          in total.
        </p>
      </QA>
      <QA n={7} q="What is the used array for?">
        <p>
          It remembers which items are already in the path, so a check costs O(1) instead of searching the path. Choosing sets{' '}
          <code className={code}>used[i] = true</code>; un-choosing sets it back to <code className={code}>false</code>. Both the path and the marks
          must be undone, or later branches think the item is still taken.
        </p>
      </QA>
      <PermutationsAnimation />
      <CodeTracer trace={TRACES.permute} title="Run permute line by line" />
      <Table
        tone="blue"
        title="Complexity"
        columns={['Measure', 'Cost', 'Why']}
        rows={[
          ['Time', 'O(n · n!)', 'n! orderings, each copied in n steps'],
          ['Extra space', 'O(n)', 'path, used and the call stack'],
        ]}
      />
      <Recognize
        signs={['"All orderings", "all arrangements"', 'Every item must be used exactly once', 'Order matters: [1, 2] is not [2, 1]']}
        examples={['LeetCode 46 Permutations', 'Every seating plan for a table', 'Trying every route through a few cities']}
      />
    </>
  )
}

export function Combinations() {
  return (
    <>
      <QA core n={8} q="How do you choose k items out of n (combinations)?">
        <p>
          A combination is a group of exactly <strong>k items where order does not matter</strong>: picking 2 out of 4 people for a team, [1, 2] and
          [2, 1] are the same team. It is the subsets template with two changes: record only when the path has k items, and stop going deeper at
          that point.
        </p>
        <p>
          The <code className={code}>start</code> index again keeps the picks in increasing order, so each group appears once. The count is
          C(n, k) = n! / (k! · (n − k)!). For n = 4 and k = 2 that is 6.
        </p>
      </QA>
      <CombinationsAnimation />
      <CodeTracer trace={TRACES.combine} title="Run combine line by line" />
      <Table
        tone="purple"
        title="Subsets, permutations and combinations side by side"
        columns={['Problem', 'Record when', 'Next options', 'Answers']}
        rows={[
          ['Subsets', 'every node', 'items after start', '2ⁿ'],
          ['Permutations', 'path has n items', 'any unused item', 'n!'],
          ['Combinations', 'path has k items', 'items after start', 'C(n, k)'],
        ]}
      />
      <Recognize
        signs={['"Choose k", "groups of size k", "teams of"', 'Order does not matter', 'A fixed answer size k']}
        examples={['LeetCode 77 Combinations', 'Combination Sum (LeetCode 39)', 'Picking k features out of n to test']}
      />
    </>
  )
}

export function Pruning() {
  return (
    <>
      <QA core n={9} q="What is pruning?">
        <p>
          Pruning means <strong>cutting a branch before exploring it</strong>, because you can already tell it will never produce an answer. Like a
          maze where you can see a dead end from the fork: you do not walk into it.
        </p>
        <p>
          In the example, the numbers are sorted. If adding the next number already makes the sum bigger than the target, every number after it is
          bigger still, so the loop can <code className={code}>break</code>, not just skip one item. One check removes a whole subtree.
        </p>
      </QA>
      <QA n={10} q="Where else can you prune?">
        <Bullets
          items={[
            'Combinations: stop when there are not enough numbers left to reach k items.',
            'Sums: stop when the running sum already passed the target (sorted input).',
            'Boards (Sudoku, N-Queens): stop as soon as a rule is broken, not at the end.',
            'Duplicates: sort first and skip an item equal to the one before it at the same level.',
          ]}
          check
        />
        <p>Pruning does not change the worst-case Big O, but in practice it can turn minutes into milliseconds.</p>
      </QA>
      <PruningAnimation />
      <CodeTracer trace={TRACES.sumSubsets} title="Run the pruned search line by line" />
      <Recognize
        signs={['A constraint you can check before the end (a sum, a size, a rule)', 'Sorted input, so one failure means every later item fails too', 'Many branches that are obviously hopeless']}
        examples={['Combination Sum (LeetCode 39 and 40)', 'N-Queens: no two queens attack each other', 'Sudoku: a digit already in the row']}
      />
      <Box tone="pink" title="Common mistake">
        <p>
          Using <code className={code}>break</code> on unsorted input. If a bigger number can be followed by a smaller one, breaking skips valid
          answers. Sort first, or use <code className={code}>continue</code> instead.
        </p>
      </Box>
    </>
  )
}

export function Cost() {
  return (
    <>
      <QA core n={11} q="Why is backtracking exponential?">
        <p>
          Because it visits <strong>every leaf of the decision tree</strong>, and the number of leaves explodes. For subsets, each item doubles the
          tree (in or out): 2ⁿ leaves. For permutations, the first level has n branches, the next n − 1, and so on: n! leaves.
        </p>
        <p>
          You cannot do better than the size of the answer: if the question asks for every subset, there are 2ⁿ of them to write down. The work per
          answer (copying a path of up to n items) adds a factor of n.
        </p>
      </QA>
      <QA n={12} q="So when is backtracking the right tool?">
        <p>
          When you really need every answer, or when the input is small: 2²⁰ is about a million (fast), 2³⁰ is a billion (slow), 12! is about 479
          million. If the question asks only for a count or a best value, there is often a faster way, such as dynamic programming.
        </p>
      </QA>
      <GrowthAnimation />
      <CodeTracer trace={TRACES.countLeaves} title="Count the leaves line by line (each call doubles)" />
      <Table
        tone="blue"
        title="Leaves for each input size"
        columns={['n', 'Subsets 2ⁿ', 'Permutations n!', 'C(n, n/2)']}
        rows={[
          ['4', '16', '24', '6'],
          ['8', '256', '40,320', '70'],
          ['10', '1,024', '3,628,800', '252'],
          ['20', '1,048,576', '≈ 2.4 × 10¹⁸', '184,756'],
        ]}
      />
      <Recognize
        signs={['Two or more recursive calls per level', 'The output itself has 2ⁿ or n! items', 'The input size limit in the problem is tiny']}
        examples={['All subsets: O(n · 2ⁿ)', 'All permutations: O(n · n!)', 'Brute-force password search']}
        signsTitle="Signs of exponential cost"
        examplesTitle="Typical costs"
      />
    </>
  )
}

const QUIZ = [
  { question: 'How many subsets does a set of 4 items have?', answers: ['16'], hint: 'a number' },
  { question: 'How many orderings (permutations) do 4 distinct items have?', answers: ['24'], hint: 'a number' },
  { question: 'How many ways are there to choose 2 items out of 4?', answers: ['6'], hint: 'a number' },
  {
    question: 'After exploring a choice, which step removes it from the path?',
    answers: ['un-choose', 'unchoose', 'undo', 'pop', 'path.pop()', 'backtrack'],
    hint: 'one word',
  },
]

export function Lab() {
  return (
    <>
      <QA n={13} q="How does the lab work?">
        <p>
          Five short challenges. In each one, run the code line by line, watch the path and the results, and pick the answer. A wrong pick shakes;
          use the hint and run it again.
        </p>
      </QA>
      <ChoiceLab challenges={CHALLENGES} />
      <Quiz items={QUIZ} title="Quick review: type the answer" />
    </>
  )
}
