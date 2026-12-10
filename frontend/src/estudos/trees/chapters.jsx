import { Database, FileIcon, Folder, FunctionIcon, Globe } from '../icons.jsx'
import { Box, Bullets, Hub, QA, Quiz, Quote, Table, TopicList } from '../ui.jsx'
import { CodeTracer } from '../dsa/player.jsx'
import { ChoiceLab, Recognize } from '../dsa/ui.jsx'
import { BfsAnimation, BstAnimation, DepthAnimation, DfsAnimation, InvertAnimation, VocabularyAnimation } from './figures.jsx'
import { CHALLENGES, MAIN_TEXT, TRACES } from './logic.js'

// Capítulos do estudo de árvores: a ideia com uma analogia, a animação, o código
// rodando linha a linha e como reconhecer o padrão. O último é o laboratório.

const code = 'rounded bg-slate-100 px-1 font-mono text-[13px] sm:whitespace-nowrap'

const HUB = [
  [Folder, 'Folders'],
  [Globe, 'Web pages'],
  [Database, 'Indexes'],
  [FileIcon, 'Files'],
  [FunctionIcon, 'Recursion'],
]

const TOPICS = [
  ['Tree vocabulary', 'vocabulary'],
  ['Depth-first: preorder, inorder, postorder', 'dfs'],
  ['Breadth-first: level order', 'bfs'],
  ['Maximum depth', 'max-depth'],
  ['Invert a binary tree', 'invert'],
  ['Binary search trees and the LCA', 'bst'],
  ['Practice lab', 'lab'],
]

export function Cover() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <p className="text-sm font-medium text-sky-600">Learn · Build · Grow</p>
        <p className="mt-2 text-lg font-semibold text-slate-600">Data Structures & Algorithms</p>
        <p className="text-4xl font-black tracking-tight sm:text-5xl">
          <span className="text-amber-500">BINARY</span> <span className="text-slate-800">TREES</span>
        </p>
        <p className="mx-auto mt-3 inline-block rounded-md bg-pink-100 px-3 py-1 text-sm font-medium text-pink-900">
          Concepts | Animations | Code | Practice
        </p>
        <p className="mt-2 text-sm text-slate-500">Data that branches: how to walk it, measure it and search it</p>
      </div>

      <Hub items={HUB}>
        <span className="font-mono text-2xl font-black text-indigo-600">root</span>
        <span className="font-mono text-[10px] whitespace-nowrap text-slate-500">left · right</span>
      </Hub>

      <div className="grid gap-4 sm:grid-cols-[3fr_2fr] sm:items-center">
        <TopicList topics={TOPICS} />
        <div className="space-y-4">
          <Quote>Every node is the root of a smaller tree. Solve it for one node, and recursion solves it for all of them.</Quote>
          <p className="text-center font-mono text-sm text-slate-500">f(node) = f(left) + f(right)</p>
        </div>
      </div>
    </div>
  )
}

export function Vocabulary() {
  return (
    <>
      <QA core n={1} q="What is a tree?">
        <p>
          A tree is a set of <strong>nodes</strong> connected by links, where every node except one has exactly one parent and there are no loops.
          Think of a family tree drawn upside down, or the folders on your computer: one folder at the top, folders inside it, files at the ends.
        </p>
        <p>
          In a <strong>binary tree</strong>, each node has at most two children, called <strong>left</strong> and <strong>right</strong>. In code, a
          node is a small object: <code className={code}>{'{ val, left, right }'}</code>, where a missing child is <code className={code}>null</code>.
        </p>
      </QA>
      <QA core n={2} q="Which words do I need to know?">
        <Table
          tone="blue"
          columns={['Word', 'Meaning']}
          rows={[
            ['Root', 'The top node. It has no parent.'],
            ['Parent / child', 'A node and the nodes linked directly below it.'],
            ['Leaf', 'A node with no children.'],
            ['Depth of a node', 'Links from the root down to it. The root has depth 0.'],
            ['Height of a tree', 'Links on the longest path from the root to a leaf.'],
            ['Subtree', 'A node plus everything below it.'],
          ]}
        />
        <p>
          Careful with height: some books count links, LeetCode counts nodes. For the tree below, the height is 3 links and LeetCode&apos;s
          &quot;maximum depth&quot; is 4 nodes. Both describe the same path.
        </p>
      </QA>
      <VocabularyAnimation />
      <QA n={3} q="How is a tree written down in examples?">
        <p>
          LeetCode lists the nodes level by level, left to right, with <code className={code}>null</code> for a missing child. The tree in the
          animation is <code className={code}>{MAIN_TEXT}</code>. Each code below runs on that tree.
        </p>
      </QA>
      <CodeTracer trace={TRACES.countLeaves} title="Count the leaves (watch the call level go down and back up)" />
      <Recognize
        signs={['Each item has one parent and some children', 'Data that nests: folders, menus, comments with replies', 'Code that calls itself on node.left and node.right']}
        examples={['File systems and the HTML DOM', 'Database indexes (B-trees)', 'Decision trees, syntax trees in compilers']}
      />
    </>
  )
}

export function Dfs() {
  return (
    <>
      <QA core n={4} q="What is depth-first search (DFS) on a tree?">
        <p>
          DFS goes <strong>as deep as possible along one branch before backing up</strong>. Picture exploring a cave: you follow one tunnel to its end,
          walk back to the last fork, and take the next tunnel.
        </p>
        <p>
          The recursive version is three lines: handle the node, recurse left, recurse right. The order of those three lines gives the three
          classic traversals:
        </p>
        <Table
          tone="purple"
          columns={['Traversal', 'Order', 'On the example tree']}
          rows={[
            ['Preorder', 'node, left, right', '8 4 2 6 5 12 14'],
            ['Inorder', 'left, node, right', '2 4 5 6 8 12 14'],
            ['Postorder', 'left, right, node', '2 5 6 4 14 12 8'],
          ]}
        />
      </QA>
      <DfsAnimation />
      <QA n={5} q="Where is the stack?">
        <p>
          Every recursive call waits on the <strong>call stack</strong> until its children finish. That stack is what lets DFS remember the way back.
          You can also write DFS with your own explicit stack (an array with push and pop) instead of recursion.
        </p>
      </QA>
      <CodeTracer trace={TRACES.inorder} title="Inorder, line by line (out comes out sorted on a BST)" />
      <QA n={6} q="How much does it cost?">
        <p>
          Time <strong>O(n)</strong>: each node is entered once. Extra space <strong>O(h)</strong>, where h is the height, for the calls waiting on
          the stack. A balanced tree has h ≈ log n; a tree that is one long chain has h = n.
        </p>
      </QA>
      <Recognize
        signs={['You need to look at every node, in any order', 'The answer for a node depends on its subtrees', 'Copying, serializing or deleting a tree']}
        examples={['Preorder: copy or serialize a tree', 'Inorder: sorted output from a BST', 'Postorder: free memory, compute sizes']}
      />
    </>
  )
}

export function Bfs() {
  return (
    <>
      <QA core n={7} q="What is breadth-first search (BFS) on a tree?">
        <p>
          BFS visits the tree <strong>level by level</strong>: the root, then all nodes at depth 1, then all at depth 2. Like the news spreading in a
          company: the CEO tells the directors, the directors tell their managers, and so on.
        </p>
        <p>
          It uses a <strong>queue</strong> (first in, first out). Take a node from the front, visit it, put its children at the back. Children always
          wait behind the nodes of the current level, so levels never mix.
        </p>
      </QA>
      <BfsAnimation />
      <QA n={8} q="How do I know where one level ends?">
        <p>
          At the start of each round, the queue holds exactly one full level. Save <code className={code}>size = queue.length</code> and take exactly
          that many nodes. That is how LeetCode 102 (Binary Tree Level Order Traversal) groups the values.
        </p>
      </QA>
      <CodeTracer trace={TRACES.levelOrder} title="Level order traversal, line by line" />
      <QA n={9} q="How much does it cost?">
        <p>
          Time <strong>O(n)</strong>: every node enters and leaves the queue once. Space <strong>O(w)</strong>, where w is the widest level; in a full
          tree the last level holds about half of the nodes, so that is O(n) in the worst case.
        </p>
      </QA>
      <Box tone="pink" title="Common mistake">
        <p>
          Using <code className={code}>queue.pop()</code> instead of <code className={code}>queue.shift()</code> turns the queue into a stack, and
          you get a depth-first order. Also, <code className={code}>shift()</code> on a JS array is O(n); for big inputs, keep a head index instead.
        </p>
      </Box>
      <Recognize
        signs={['The question says "level", "row" or "closest to the root"', 'You need the first node that meets a condition, nearest first', 'Right side view, zigzag, level averages']}
        examples={['LeetCode 102: Level Order Traversal', 'LeetCode 199: Right Side View', 'Minimum depth of a tree']}
      />
    </>
  )
}

export function MaxDepth() {
  return (
    <>
      <QA core n={10} q="How do I find the maximum depth (height) of a tree?">
        <p>
          Ask each node a question it can answer from its children: <em>how many nodes are on your longest path down?</em> A missing child answers 0.
          Any other node answers <code className={code}>1 + max(left, right)</code>: itself plus its deeper side.
        </p>
        <p>
          It is like asking the height of a family line: each person asks their children, takes the larger answer and adds one for themselves.
        </p>
      </QA>
      <DepthAnimation />
      <CodeTracer trace={TRACES.maxDepth} title="maxDepth (LeetCode 104), line by line" />
      <QA n={11} q="What is the general pattern here?">
        <p>
          This is postorder: a node waits for both children, then combines their answers. The same shape solves many tree problems: size of the tree,
          sum of the values, whether it is balanced, the diameter.
        </p>
        <p>
          Time <strong>O(n)</strong>, space <strong>O(h)</strong> for the call stack.
        </p>
      </QA>
      <Box tone="pink" title="Common mistake">
        <p>
          Forgetting the base case <code className={code}>if (node === null) return 0</code>. Without it, the code reads
          <code className={code}> node.left</code> of null and crashes on the first leaf.
        </p>
      </Box>
      <Recognize
        signs={['The answer for a node comes from its children', 'Words like height, depth, size, balanced, diameter', 'Return a number from each recursive call']}
        examples={['LeetCode 104: Maximum Depth', 'LeetCode 110: Balanced Binary Tree', 'LeetCode 543: Diameter of Binary Tree']}
      />
    </>
  )
}

export function Invert() {
  return (
    <>
      <QA core n={12} q="How do I invert (mirror) a binary tree?">
        <p>
          Imagine holding the tree up to a mirror: what was on the left is now on the right. The surprisingly short solution is: at every node,
          <strong> swap its left and right children</strong>, then do the same in both subtrees.
        </p>
        <p>
          When you swap two children, the whole subtree under each one moves with it. So after every node has swapped once, the tree is fully
          mirrored.
        </p>
      </QA>
      <InvertAnimation />
      <CodeTracer trace={TRACES.invertTree} title="invertTree (LeetCode 226), line by line" />
      <QA n={13} q="Does the order of the visits matter?">
        <p>
          No. Swap before the recursive calls (preorder) or after them (postorder): both work, as long as every node is swapped exactly once. A BFS
          with a queue works too. Time <strong>O(n)</strong>, space <strong>O(h)</strong>.
        </p>
      </QA>
      <Recognize
        signs={['Change the shape of the tree node by node', 'Mirror, flip or compare two trees', 'The fix at one node does not depend on the others']}
        examples={['LeetCode 226: Invert Binary Tree', 'LeetCode 101: Symmetric Tree', 'LeetCode 100: Same Tree']}
      />
    </>
  )
}

export function Bst() {
  return (
    <>
      <QA core n={14} q="What makes a binary search tree (BST) special?">
        <p>
          A BST keeps one rule at every node: <strong>everything in the left subtree is smaller, everything in the right subtree is bigger</strong>.
          It works like a phone book: you never read the whole book, you jump left or right based on the name.
        </p>
        <p>
          To search, compare with the current node and go left or right. Each step drops a whole subtree. In a balanced tree that is about
          <strong> O(log n)</strong> steps; in a tree that leans to one side it can be O(n).
        </p>
      </QA>
      <BstAnimation />
      <CodeTracer trace={TRACES.search} title="Search a BST, line by line" />
      <QA core n={15} q="What is the lowest common ancestor (LCA)?">
        <p>
          The LCA of two nodes p and q is the <strong>deepest node that has both below it</strong> (a node counts as below itself). In a family tree,
          it is the closest shared grandparent.
        </p>
        <p>
          In a BST you do not need to search both nodes. Start at the root: if p and q are both smaller, the answer is on the left; if both are
          bigger, it is on the right. The first node where they split (or that equals one of them) is the LCA. This is LeetCode 235.
        </p>
      </QA>
      <CodeTracer trace={TRACES.lca} title="Lowest common ancestor in a BST, line by line" />
      <Box tone="pink" title="Common mistake">
        <p>
          Checking only the children: <code className={code}>left.val {'<'} node.val {'<'} right.val</code> at each node is not enough to prove a tree
          is a BST. The rule is about the whole subtree, so a value deep on the left must still be smaller than the root.
        </p>
      </Box>
      <Recognize
        signs={['The tree is said to be a BST, or sorted', 'Compare with the node and pick one side', 'Inorder gives a sorted list']}
        examples={['LeetCode 235: LCA of a BST', 'LeetCode 98: Validate BST', 'LeetCode 230: Kth Smallest in a BST']}
      />
      <Bullets
        check
        items={['Search, insert and delete: O(h), which is O(log n) when balanced', 'Self-balancing trees (red-black, AVL) keep h small', 'Map and set types in Java and C++ are built on them']}
      />
    </>
  )
}

const QUIZ = [
  { question: 'A node with no children is called a…', answers: ['leaf', 'a leaf', 'leaf node'], hint: 'one word' },
  { question: 'Which traversal of a BST returns the values sorted?', answers: ['inorder', 'in-order', 'in order'], hint: 'preorder, inorder or postorder' },
  { question: 'Which data structure does BFS on a tree use?', answers: ['queue', 'a queue', 'fifo'], hint: 'one word' },
  { question: 'Time complexity of maxDepth on a tree with n nodes?', answers: ['O(n)', 'n', 'linear'], hint: 'e.g. O(log n)' },
]

export function Lab() {
  return (
    <>
      <QA n={16} q="How does the lab work?">
        <p>
          Six short challenges. In each one, run the code line by line and watch the values change. Then answer the question below it. If you are
          stuck, draw the tree on paper from the input list and follow the code with your finger.
        </p>
      </QA>
      <ChoiceLab challenges={CHALLENGES} />
      <Quiz items={QUIZ} title="Quick review: type the answer" />
    </>
  )
}
