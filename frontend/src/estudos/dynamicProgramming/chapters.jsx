import { Clock, Database, FunctionIcon, TerminalIcon, Document } from '../icons.jsx'
import { Box, Bullets, Hub, QA, Quiz, Quote, Table, TopicList } from '../ui.jsx'
import { CodeTracer } from '../dsa/player.jsx'
import { ChoiceLab, Recognize } from '../dsa/ui.jsx'
import { GridAnimation, KnapsackAnimation, MemoAnimation, NaiveTreeAnimation, RobAnimation, StairsAnimation } from './figures.jsx'
import { CHALLENGES, TRACES } from './logic.js'

// Capítulos do estudo de programação dinâmica: por que a recursão ingênua
// explode, como o memo e a tabela consertam, três problemas clássicos e a
// receita para reconhecer e montar uma solução.

const HUB = [
  [FunctionIcon, 'Recursion'],
  [Database, 'Memo'],
  [Document, 'Table'],
  [Clock, 'Cost'],
  [TerminalIcon, 'Code'],
]

const TOPICS = [
  ['Overlapping subproblems and optimal substructure', 'idea'],
  ['From recursion to memo to table', 'memo'],
  ['Climbing stairs (LeetCode 70)', 'stairs'],
  ['0/1 knapsack', 'knapsack'],
  ['Minimum path sum (LeetCode 64)', 'grid'],
  ['Recognizing a DP problem', 'recognize'],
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
          <span className="text-amber-500">DYNAMIC</span> <span className="text-slate-800">PROGRAMMING</span>
        </p>
        <p className="mx-auto mt-3 inline-block rounded-md bg-pink-100 px-3 py-1 text-sm font-medium text-pink-900">
          Concepts | Animations | Code | Practice
        </p>
        <p className="mt-2 text-sm text-slate-500">How to stop solving the same small problem twice</p>
      </div>

      <Hub items={HUB}>
        <span className="font-mono text-lg font-black whitespace-nowrap text-indigo-600">dp[i]</span>
        <span className="font-mono text-[10px] text-slate-500">solve once, reuse</span>
      </Hub>

      <div className="grid gap-4 sm:grid-cols-[3fr_2fr] sm:items-center">
        <TopicList topics={TOPICS} />
        <div className="space-y-4">
          <Quote>Work out each small answer once, write it down, and never pay for it again.</Quote>
          <p className="text-center font-mono text-sm text-slate-500">O(2ⁿ) → O(n)</p>
        </div>
      </div>
    </div>
  )
}

export function Idea() {
  return (
    <>
      <QA core n={1} q="What is dynamic programming?">
        <p>
          Dynamic programming (DP) solves a big problem by <strong>combining the answers of smaller versions of the same problem</strong>, and{' '}
          <strong>storing each small answer so it is computed only once</strong>. The name sounds fancy; the idea is "write it down so you do not
          work it out again".
        </p>
        <p>
          Ask someone to add 1 + 1 + 1 + 1 + 1. They count: 5. Add another "+ 1" and they answer 6 at once, without counting again, because they
          remember the 5. That is DP.
        </p>
      </QA>
      <QA core n={2} q="What are overlapping subproblems?">
        <p>
          The same smaller question comes up <strong>many times</strong> inside the bigger one. Fibonacci is the classic case: fib(5) needs fib(4)
          and fib(3), but fib(4) also needs fib(3). Plain recursion does not notice and solves fib(3) twice, fib(2) three times, and so on. The work
          nearly doubles with every extra n.
        </p>
      </QA>
      <QA core n={3} q="What is optimal substructure?">
        <p>
          The <strong>best answer to the big problem is built from the best answers to smaller ones</strong>. The cheapest route to a city goes
          through some neighbor, and the part up to that neighbor must itself be the cheapest route to it. If that holds, you can trust the stored
          small answers and combine them.
        </p>
        <p>A problem needs both properties for DP to apply. Without overlap, plain recursion (divide and conquer) is enough.</p>
      </QA>
      <NaiveTreeAnimation />
      <CodeTracer trace={TRACES.naiveFib} title="Run naive fib line by line (count the calls)" />
      <Recognize
        signs={['A recursive formula where the same arguments come back', 'The answer to n depends on answers to smaller n', 'Plain recursion works but is far too slow']}
        examples={['Fibonacci and its cousins', 'Counting ways to do something', 'Best (min or max) total under rules']}
      />
    </>
  )
}

export function Memo() {
  return (
    <>
      <QA core n={4} q="What is memoization (top-down)?">
        <p>
          Keep the recursive function exactly as it is, and add a <strong>memo</strong>: a map from the arguments to the answer. Before computing,
          check the memo; after computing, save the result. Each subproblem is now solved once, and every later call is an O(1) lookup.
        </p>
        <p>
          For fib(n) there are only n + 1 different subproblems, so the work drops from about 2ⁿ calls to about 2n: from O(2ⁿ) to O(n).
        </p>
      </QA>
      <QA core n={5} q="What is the bottom-up table (tabulation)?">
        <p>
          Turn it around: instead of starting at n and asking for smaller answers, <strong>start from the base cases and fill a table upward</strong>,
          in an order where every cell's ingredients are already filled. No recursion, no call stack, just a loop.
        </p>
      </QA>
      <QA n={6} q="Which one should I use?">
        <Table
          tone="purple"
          columns={['', 'Top-down (memo)', 'Bottom-up (table)']}
          rows={[
            ['How it starts', 'From the question, recursively', 'From the base cases, in a loop'],
            ['Easy to write', 'Yes: add a memo to the recursion', 'Needs the fill order'],
            ['Solves', 'Only the subproblems it needs', 'Every cell of the table'],
            ['Stack risk', 'Deep recursion can overflow', 'None'],
            ['Saving memory', 'Hard', 'Often keep only the last rows'],
          ]}
        />
        <p>Both have the same Big O. Start with the memo if the recursion is clear; switch to a table when you need speed or less memory.</p>
      </QA>
      <MemoAnimation />
      <CodeTracer trace={TRACES.memoFib} title="Top-down: fib with a memo, line by line" />
      <CodeTracer trace={TRACES.tableFib} title="Bottom-up: fib with a table, line by line" />
      <Box tone="pink" title="Common mistake">
        <p>
          Creating the memo inside the recursive function. Each call then gets a fresh, empty map and nothing is ever reused. The memo must be shared
          by every call: outside the function, or passed along as a parameter.
        </p>
      </Box>
    </>
  )
}

export function Stairs() {
  return (
    <>
      <QA core n={7} q="How many ways can you climb n stairs, 1 or 2 steps at a time (LeetCode 70)?">
        <p>
          Think about the <strong>last move</strong>. To stand on step i, you arrived either from step i − 1 (a 1-step) or from step i − 2 (a 2-step).
          Those two groups of routes never overlap, so the number of ways is their sum:
        </p>
        <p className="text-center">
          <code className={`${code} sm:whitespace-nowrap`}>ways(i) = ways(i − 1) + ways(i − 2)</code>
        </p>
        <p>
          With ways(0) = 1 (stay on the ground) and ways(1) = 1. It is the Fibonacci recurrence with different starting values: 1, 1, 2, 3, 5, 8…
        </p>
      </QA>
      <QA n={8} q="Do I really need the whole table?">
        <p>
          No. Each cell only looks at the two before it, so two variables are enough: <code className={code}>prev</code> and{' '}
          <code className={code}>curr</code>. Time stays O(n) and space drops from O(n) to O(1). Many 1D DP problems can be squeezed like this once
          the table version works.
        </p>
      </QA>
      <StairsAnimation />
      <CodeTracer trace={TRACES.climbStairs} title="Run climbStairs line by line" />
      <Recognize
        signs={['"How many ways" to reach the end', 'Each move depends only on a few previous positions', 'Small fixed set of moves (1 or 2, coins, digits)']}
        examples={['LeetCode 70 Climbing Stairs', 'Decode Ways (LeetCode 91)', 'Coin Change 2: ways to make an amount']}
      />
    </>
  )
}

export function Knapsack() {
  return (
    <>
      <QA core n={9} q="What is the 0/1 knapsack problem?">
        <p>
          You have a bag that holds a <strong>weight limit</strong>, and items that each have a weight and a value. Each item is taken whole or left
          behind (that is the 0/1). Which items give the <strong>biggest total value</strong> without going over the limit?
        </p>
        <p>
          Trying every subset is 2ⁿ. DP asks a smaller question instead, and stores it in a table:
        </p>
        <p className="text-center">
          <code className={`${code} sm:whitespace-nowrap`}>dp[i][c] = best value with the first i items and capacity c</code>
        </p>
      </QA>
      <QA core n={10} q="How is each cell filled?">
        <p>For item i, there are only two options:</p>
        <Bullets
          items={[
            'Skip it: the best stays what it was without this item, dp[i − 1][c] (the cell above).',
            'Take it (if it fits): its value plus the best for the capacity left, dp[i − 1][c − w] + v.',
          ]}
          check
        />
        <p>
          The cell keeps the bigger of the two. Row 0 (no items) and column 0 (no room) are all 0: those are the base cases. The answer is the
          bottom-right cell.
        </p>
      </QA>
      <KnapsackAnimation />
      <CodeTracer trace={TRACES.knapsack} title="Run knapsack line by line (one step per cell)" />
      <Table
        tone="blue"
        title="Complexity"
        columns={['Measure', 'Cost', 'Why']}
        rows={[
          ['Time', 'O(n · W)', 'One O(1) cell per item and capacity'],
          ['Space', 'O(n · W)', 'The full table; O(W) if you keep one row'],
          ['Brute force', 'O(2ⁿ)', 'Every subset of items'],
        ]}
      />
      <Recognize
        signs={['Pick a subset of items under a limit (weight, budget, time)', 'Each item is used at most once', 'Maximize or minimize a total']}
        examples={['Partition Equal Subset Sum (LeetCode 416)', 'Target Sum (LeetCode 494)', 'Choosing tasks for a fixed time budget']}
      />
      <Box tone="pink" title="Common mistake">
        <p>
          Reading the "take" value from the current row, dp[i][c − w], instead of the row above. That lets the same item be taken twice, which is a
          different problem (unbounded knapsack).
        </p>
      </Box>
    </>
  )
}

export function Grid() {
  return (
    <>
      <QA core n={11} q="How do you find the minimum path sum in a grid (LeetCode 64)?">
        <p>
          You walk from the top-left to the bottom-right corner, only <strong>right or down</strong>, and pay the number in every cell you enter.
          You want the cheapest total.
        </p>
        <p>
          Every cell can only be entered from above or from the left. So the cheapest way to reach it is the cheaper of those two, plus its own cost:
        </p>
        <p className="text-center">
          <code className={`${code} sm:whitespace-nowrap`}>dp[r][c] = min(dp[r − 1][c], dp[r][c − 1]) + grid[r][c]</code>
        </p>
        <p>The top row can only come from the left, and the left column only from above: those are the edge cases.</p>
      </QA>
      <QA n={12} q="How do I recover the actual path?">
        <p>
          Start at the bottom-right cell and walk backward, each time stepping to the neighbor (above or left) with the smaller dp value. The table
          already holds every decision; you just read them in reverse.
        </p>
      </QA>
      <GridAnimation />
      <CodeTracer trace={TRACES.minPathSum} title="Run minPathSum line by line" />
      <Recognize
        signs={['A grid where you move in fixed directions', 'Each cell depends on its neighbors above and to the left', 'Minimum cost, maximum gain or number of routes']}
        examples={['LeetCode 64 Minimum Path Sum', 'Unique Paths (LeetCode 62)', 'Edit distance between two words']}
      />
    </>
  )
}

export function RecognizeDp() {
  return (
    <>
      <QA core n={13} q="How do I know a problem is a DP problem?">
        <Bullets
          items={[
            'It asks for a count ("how many ways"), a best value ("minimum", "maximum") or a yes/no ("is it possible").',
            'It does not ask for every answer listed out (that is backtracking).',
            'A decision at each step (take or skip, which move) leads to a smaller version of the same problem.',
            'The brute-force recursion repeats the same arguments.',
          ]}
          check
        />
      </QA>
      <QA core n={14} q="What is the recipe to build the solution?">
        <Table
          tone="purple"
          columns={['Step', 'Question to ask', 'House robber']}
          rows={[
            ['State', 'What does one cell mean?', 'dp[i] = most money from houses 0..i'],
            ['Recurrence', 'How is a cell built from smaller ones?', 'max(dp[i−1], dp[i−2] + house[i])'],
            ['Base cases', 'Which cells are known directly?', 'dp[0] = h[0], dp[1] = max(h[0], h[1])'],
            ['Order', 'Which cells must be filled first?', 'Left to right'],
            ['Answer', 'Which cell holds the result?', 'dp[n − 1]'],
          ]}
        />
      </QA>
      <QA n={15} q="Can you walk through one example?">
        <p>
          House robber: houses in a row hold some money, and robbing two neighbors sets off the alarm. At house i you either <strong>skip it</strong>{' '}
          (keep the best up to i − 1) or <strong>rob it</strong> (its money plus the best up to i − 2, since i − 1 is now off limits). The state,
          recurrence, base cases and order from the table above give the whole solution.
        </p>
      </QA>
      <RobAnimation />
      <CodeTracer trace={TRACES.rob} title="Run rob line by line" />
      <Recognize
        signs={['Count, minimum, maximum or possible', 'Take-or-skip decisions in sequence', 'Small changes to n give a related problem']}
        examples={['House Robber (LeetCode 198)', 'Coin Change (LeetCode 322)', 'Longest Increasing Subsequence (LeetCode 300)']}
        signsTitle="Clues in the problem statement"
        examplesTitle="Classic DP problems to practice"
      />
      <Box tone="pink" title="Common mistake">
        <p>
          Jumping to the table before the state is clear. If you cannot say in one sentence what dp[i] means, the recurrence will not come. Write the
          sentence first, then the formula.
        </p>
      </Box>
    </>
  )
}

const QUIZ = [
  { question: 'Climbing stairs with 1 or 2 steps: how many ways for n = 6?', answers: ['13'], hint: 'a number' },
  { question: 'Minimum path sum of the grid [[1, 2], [1, 1]]?', answers: ['3'], hint: 'a number' },
  {
    question: 'Recursion plus a stored map of answers is called…',
    answers: ['memoization', 'memoisation', 'memo', 'top-down', 'caching'],
    hint: 'one word',
  },
  {
    question: 'The cells you know without computing (like dp[0]) are the…',
    answers: ['base cases', 'base case', 'base'],
    hint: 'two words',
  },
]

export function Lab() {
  return (
    <>
      <QA n={16} q="How does the lab work?">
        <p>
          Five short challenges. In each one, run the code line by line, watch how the table fills, and use it to answer a question one step beyond
          what the code computed.
        </p>
      </QA>
      <ChoiceLab challenges={CHALLENGES} />
      <Quiz items={QUIZ} title="Quick review: type the answer" />
    </>
  )
}
