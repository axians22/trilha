import { formatValue, runTrace } from '../dsa/trace.js'

// Stack: funções puras do estudo. Os rastreios linha a linha, os passos de cada
// animação e os desafios do laboratório saem daqui; os componentes só desenham.

export { formatValue }

// Código de exemplo: operações básicas numa pilha.
export function basicsTrace() {
  return {
    input: 'no parameters: a fixed sequence of operations',
    params: [],
    code: [
      'function demo(): number[] {',
      '  const stack: number[] = [];',
      '  stack.push(3);',
      '  stack.push(7);',
      '  stack.push(5);',
      '  const top = stack[stack.length - 1]; // peek',
      '  const popped = stack.pop();',
      '  stack.pop();',
      '  stack.push(9);',
      '  return stack;',
      '}',
    ],
    run(t) {
      const stack = []
      t(0, {}, 'The function takes no parameters: it just runs a few operations on a stack.')
      t(1, { stack }, 'stack starts empty. A plain array works as a stack if you only touch its end.')
      for (const [line, value] of [
        [2, 3],
        [3, 7],
        [4, 5],
      ]) {
        stack.push(value)
        t(line, { stack }, `push(${value}) adds ${value} to the end, the top. The stack is now ${formatValue(stack)}.`)
      }
      const top = stack[stack.length - 1]
      t(5, { stack, top }, `Peek: read the last item without removing it. top = ${top}. The stack did not change.`)
      const popped = stack.pop()
      t(6, { stack, top, popped }, `pop() removes the top and returns it: popped = ${popped}. Left: ${formatValue(stack)}.`)
      const second = stack.pop()
      t(7, { stack, top, popped }, `pop() again removes ${second}, the new top. Left: ${formatValue(stack)}.`)
      stack.push(9)
      t(8, { stack, top, popped }, `push(9) puts 9 on top of 3. The stack is now ${formatValue(stack)}.`)
      t(9, { stack }, `Return ${formatValue(stack)}. Every operation touched only the end of the array: O(1) each.`)
      return stack
    },
  }
}

const IS_VALID_CODE = [
  'function isValid(s: string): boolean {',
  '  const pairs: Record<string, string> = {',
  '    ")": "(", "]": "[", "}": "{",',
  '  };',
  '  const stack: string[] = [];',
  '  for (const ch of s) {',
  '    if (!(ch in pairs)) {',
  '      stack.push(ch); // opening: wait for its match',
  '      continue;',
  '    }',
  '    const top = stack.pop(); // closing: check the last one',
  '    if (top !== pairs[ch]) return false;',
  '  }',
  '  return stack.length === 0;',
  '}',
]

// Valid Parentheses (LeetCode 20) para uma string qualquer.
export function isValidTrace(s) {
  return {
    input: `s = "${s}"`,
    params: ['s'],
    code: IS_VALID_CODE,
    run(t) {
      const pairs = new Map([
        [')', '('],
        [']', '['],
        ['}', '{'],
      ])
      const stack = []
      t(0, { s }, `The function receives the string "${s}" as its parameter.`)
      t(1, { s, pairs }, 'pairs maps each closing bracket to the opening bracket it needs.')
      t(4, { s, stack }, 'stack starts empty. It will hold the opening brackets still waiting for their match.')
      for (const ch of s) {
        t(5, { s, ch, stack }, `Next character: "${ch}".`)
        const opening = !pairs.has(ch)
        t(
          6,
          { s, ch, stack },
          opening ? `"${ch}" is not a key of pairs, so it is an opening bracket.` : `"${ch}" is a closing bracket. It needs "${pairs.get(ch)}".`,
        )
        if (opening) {
          stack.push(ch)
          t(7, { s, ch, stack }, `Push "${ch}". The stack is now ${formatValue(stack)}, with "${ch}" on top.`)
          continue
        }
        const top = stack.pop()
        t(
          10,
          { s, ch, stack, top },
          top === undefined
            ? 'The stack was empty, so pop() gives undefined: nothing is open to close.'
            : `Pop the top: "${top}". The stack is now ${formatValue(stack)}.`,
        )
        if (top !== pairs.get(ch)) {
          t(11, { s, ch, stack, top }, `${top === undefined ? 'undefined' : `"${top}"`} is not "${pairs.get(ch)}": no match. Return false.`)
          return false
        }
        t(11, { s, ch, stack, top }, `"${top}" is exactly the "${pairs.get(ch)}" that "${ch}" needs. They match: keep going.`)
      }
      const valid = stack.length === 0
      t(
        13,
        { s, stack },
        valid
          ? 'Every character was read and the stack is empty: every bracket found its partner. Return true.'
          : `Every character was read, but ${stack.length} bracket(s) never closed. Return false.`,
      )
      return valid
    },
  }
}

const NEXT_GREATER_CODE = [
  'function nextGreater(nums: number[]): number[] {',
  '  const answer = new Array(nums.length).fill(-1);',
  '  const stack: number[] = []; // positions still waiting',
  '  for (let i = 0; i < nums.length; i++) {',
  '    while (stack.length && nums[i] > nums[stack.at(-1)!]) {',
  '      const j = stack.pop()!;',
  '      answer[j] = nums[i]; // nums[i] is j\'s next greater',
  '    }',
  '    stack.push(i);',
  '  }',
  '  return answer;',
  '}',
]

// Next Greater Element com pilha monotônica (guarda posições, valores decrescentes).
export function nextGreaterTrace(nums) {
  return {
    input: `nums = ${formatValue(nums)}`,
    params: ['nums'],
    code: NEXT_GREATER_CODE,
    run(t) {
      t(0, { nums }, `The function receives ${formatValue(nums)} as its parameter.`)
      const answer = Array.from({ length: nums.length }, () => -1)
      t(1, { nums, answer }, 'answer starts full of -1: "no greater number found yet".')
      const stack = []
      t(2, { nums, answer, stack }, 'stack starts empty. It will hold positions whose next greater is still unknown.')
      for (let i = 0; i < nums.length; i++) {
        t(3, { nums, answer, stack, i }, `i = ${i}: look at nums[${i}] = ${nums[i]}.`)
        for (;;) {
          const top = stack.at(-1)
          const beats = stack.length > 0 && nums[i] > nums[top]
          t(
            4,
            { nums, answer, stack, i },
            stack.length === 0
              ? 'The stack is empty: nobody is waiting, so the while loop stops.'
              : beats
                ? `Top of the stack is position ${top} (value ${nums[top]}). ${nums[i]} > ${nums[top]}: yes.`
                : `Top of the stack is position ${top} (value ${nums[top]}). ${nums[i]} > ${nums[top]}? No: stop.`,
          )
          if (!beats) break
          const j = stack.pop()
          t(5, { nums, answer, stack, i, j }, `Pop position ${j}: it no longer waits.`)
          answer[j] = nums[i]
          t(6, { nums, answer, stack, i, j }, `answer[${j}] = ${nums[i]}: the first number bigger than ${nums[j]} on its right is ${nums[i]}.`)
        }
        stack.push(i)
        t(8, { nums, answer, stack, i }, `Push position ${i}: ${nums[i]} now waits for its own next greater.`)
      }
      t(
        10,
        { nums, answer, stack },
        `Done. Positions left on the stack never met a bigger number and keep -1. Return ${formatValue(answer)}.`,
      )
      return answer
    },
  }
}

const BROWSE_CODE = [
  'function browse(actions: string[]): string {',
  '  const back: string[] = [];',
  '  let current = "home";',
  '  for (const action of actions) {',
  '    if (action === "back") {',
  '      if (back.length > 0) current = back.pop()!;',
  '    } else {',
  '      back.push(current); // remember where we were',
  '      current = action;',
  '    }',
  '  }',
  '  return current;',
  '}',
]

// O botão "voltar" do navegador: cada página nova empilha a atual.
export function browseTrace(actions) {
  return {
    input: `actions = ${formatValue(actions)}`,
    params: ['actions'],
    code: BROWSE_CODE,
    run(t) {
      t(0, { actions }, `The function receives the list of actions ${formatValue(actions)}.`)
      const back = []
      t(1, { actions, back }, 'back starts empty: there is no page to go back to yet.')
      let current = 'home'
      t(2, { actions, back, current }, 'The browser starts on "home".')
      for (const action of actions) {
        t(3, { back, current, action }, `Next action: "${action}".`)
        const isBack = action === 'back'
        t(4, { back, current, action }, isBack ? 'It is the back button.' : `It is not "back": the user opens "${action}".`)
        if (isBack) {
          if (back.length > 0) {
            current = back.pop()
            t(5, { back, current, action }, `Pop the top of back: current is "${current}" again. back is now ${formatValue(back)}.`)
          } else {
            t(5, { back, current, action }, 'back is empty: there is nowhere to go, so nothing changes.')
          }
        } else {
          back.push(current)
          t(7, { back, current, action }, `Push "${current}" onto back, so the user can return to it. back is now ${formatValue(back)}.`)
          current = action
          t(8, { back, current, action }, `current = "${current}".`)
        }
      }
      t(11, { back, current }, `No more actions. Return "${current}".`)
      return current
    },
  }
}

// Código do laboratório: uma sequência curta de push e pop.
export function opsTrace() {
  return {
    input: 'no parameters: a fixed sequence of operations',
    params: [],
    code: [
      'function ops(): number {',
      '  const stack: number[] = [];',
      '  stack.push(1);',
      '  stack.push(2);',
      '  stack.pop();',
      '  stack.push(3);',
      '  stack.push(4);',
      '  stack.pop();',
      '  return stack[stack.length - 1];',
      '}',
    ],
    run(t) {
      const stack = []
      t(0, {}, 'The function takes no parameters.')
      t(1, { stack }, 'stack starts empty.')
      const plan = [
        [2, 'push', 1],
        [3, 'push', 2],
        [4, 'pop'],
        [5, 'push', 3],
        [6, 'push', 4],
        [7, 'pop'],
      ]
      for (const [line, op, value] of plan) {
        if (op === 'push') {
          stack.push(value)
          t(line, { stack }, `push(${value}). The stack is now ${formatValue(stack)}.`)
        } else {
          const removed = stack.pop()
          t(line, { stack }, `pop() removes ${removed}. The stack is now ${formatValue(stack)}.`)
        }
      }
      const top = stack[stack.length - 1]
      t(8, { stack, top }, `Return the top: ${top}.`)
      return top
    },
  }
}

// Rastreios dos capítulos.
export const TRACES = {
  basics: basicsTrace(),
  isValid: isValidTrace('([]{})'),
  nextGreater: nextGreaterTrace([2, 1, 5, 3, 4]),
  browse: browseTrace(['news', 'mail', 'back', 'docs', 'back']),
}

export const traceSteps = (trace) => runTrace(trace)

// Resultado de um rastreio (o `run` devolve o que a função devolveria).
export const traceResult = (trace) => trace.run(() => {})

// Animações. Cada passo tem `label`, `text` e o estado que a figura desenha.

// push, push, push, peek, pop, pop, push: a pilha e a operação da vez.
export function opsSteps() {
  const steps = []
  const stack = []
  let count = 0
  const snap = (extra) => steps.push({ items: [...stack], count, ...extra })
  snap({
    label: 'empty stack',
    op: null,
    text: 'A stack is a pile where you only touch the top, like a pile of plates. It starts empty.',
  })
  const pushes = [
    [3, 'push(3): the plate 3 goes on the pile. With one item, 3 is both the bottom and the top.'],
    [7, 'push(7): 7 goes on top of 3. To reach 3 now, 7 must leave first.'],
    [5, 'push(5): 5 is the new top. The last one in is always on top.'],
  ]
  for (const [value, text] of pushes) {
    stack.push(value)
    count++
    snap({ label: `push(${value})`, op: 'push', text })
  }
  count++
  snap({ label: 'peek()', op: 'peek', result: 5, text: 'peek() looks at the top without removing it: 5. Nothing moves.' })
  stack.pop()
  count++
  snap({ label: 'pop()', op: 'pop', result: 5, text: 'pop() removes the top and hands it back: 5. The last in is the first out (LIFO).' })
  stack.pop()
  count++
  snap({ label: 'pop()', op: 'pop', result: 7, text: 'pop() again: 7 leaves. Only 3 is left.' })
  stack.push(9)
  count++
  snap({ label: 'push(9)', op: 'push', text: 'push(9): 9 lands on top of 3.' })
  snap({
    label: 'done',
    op: null,
    text: `${count} operations, and each one touched only the top. With 3 items or 3 million, push, pop and peek take one step each: O(1).`,
  })
  return steps
}

const PAIRS = { ')': '(', ']': '[', '}': '{' }

// Uma passada de Valid Parentheses, em passos de animação.
function bracketRun(s) {
  const stack = []
  const steps = []
  const snap = (i, extra) => steps.push({ s, i, stack: [...stack], label: `s = "${s}"`, ...extra })
  snap(null, {
    text: `Check "${s}" from left to right. Opening brackets go on the stack; each closing bracket must match the one on top.`,
  })
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (!(ch in PAIRS)) {
      stack.push(ch)
      snap(i, { event: 'push', text: `"${ch}" opens something. Push it: it waits for its closing partner.` })
      continue
    }
    const top = stack.at(-1)
    if (top === PAIRS[ch]) {
      stack.pop()
      snap(i, { event: 'match', text: `"${ch}" closes. The top is "${top}", its partner. Pop it: this pair is done.` })
    } else {
      snap(i, {
        event: 'bad',
        verdict: false,
        text:
          top === undefined
            ? `"${ch}" closes, but the stack is empty: nothing to close. Return false.`
            : `"${ch}" closes, but the top is "${top}", which needs a different partner. The order is wrong: return false.`,
      })
      return steps
    }
  }
  const valid = stack.length === 0
  snap(null, {
    done: true,
    verdict: valid,
    text: valid
      ? `End of "${s}" and the stack is empty: every bracket was closed in the right order. Valid.`
      : `End of "${s}", but ${stack.length} bracket(s) are still open. Not valid.`,
  })
  return steps
}

export function parenSteps() {
  return [...bracketRun('{[()]}'), ...bracketRun('([)]')]
}

// Pilha monotônica do Next Greater Element: posições esperando resposta.
export function nextGreaterSteps(nums = [2, 1, 5, 3, 4]) {
  const answer = nums.map(() => null)
  const stack = []
  let pushes = 0
  let pops = 0
  const steps = []
  const snap = (i, extra) => steps.push({ nums, i, answer: [...answer], stack: [...stack], pushes, pops, ...extra })
  snap(null, {
    label: 'start',
    text: 'For each number, find the first bigger number to its right. The stack holds the positions still waiting for that answer.',
  })
  for (let i = 0; i < nums.length; i++) {
    const top = stack.at(-1)
    snap(i, {
      label: `i = ${i}`,
      quick: false,
      text:
        stack.length === 0
          ? `Look at ${nums[i]}. The stack is empty: nobody is waiting.`
          : `Look at ${nums[i]}. Is it bigger than ${nums[top]}, the value waiting on top?`,
    })
    while (stack.length && nums[i] > nums[stack.at(-1)]) {
      const j = stack.pop()
      pops++
      answer[j] = nums[i]
      snap(i, {
        label: 'pop',
        resolved: j,
        text: `${nums[i]} > ${nums[j]}: ${nums[i]} is the next greater of ${nums[j]} (position ${j}). Pop it and write the answer.`,
      })
    }
    const blocker = stack.at(-1)
    stack.push(i)
    pushes++
    snap(i, {
      label: 'push',
      text:
        blocker === undefined
          ? `Push position ${i} (${nums[i]}). It now waits for its own next greater.`
          : `${nums[i]} is not bigger than ${nums[blocker]}, so the popping stops. Push position ${i} (${nums[i]}): it waits too.`,
    })
  }
  const left = [...stack]
  for (const j of left) answer[j] = -1
  stack.length = 0
  snap(null, {
    label: 'end',
    left,
    text: `No more numbers. Positions ${left.join(' and ')} never met a bigger number: -1. Result ${formatValue(answer)}. ${pushes} pushes and ${pops} pops: each position went in once and out at most once, so the work is at most 2n.`,
  })
  return steps
}

// A pilha de chamadas de fact(3): cada chamada espera a de cima terminar.
const waiting = (n) => ({ call: `fact(${n})`, note: `${n} × fact(${n - 1})` })

export function callStackSteps() {
  return [
    { label: 'start', frames: [], text: 'Every function call gets a frame with its own variables. The frames form a stack: the call stack.' },
    { label: 'call fact(3)', frames: [waiting(3)], text: 'fact(3) starts. It needs fact(2) before it can finish, so it waits.' },
    { label: 'call fact(2)', frames: [waiting(3), waiting(2)], text: 'fact(2) is pushed on top. It needs fact(1), so it waits too.' },
    {
      label: 'call fact(1)',
      frames: [waiting(3), waiting(2), { call: 'fact(1)', note: 'base case', active: true }],
      text: 'fact(1) is pushed on top. It is the base case: it can answer right away.',
    },
    {
      label: 'return 1',
      frames: [waiting(3), { call: 'fact(2)', note: '2 × 1 = 2', active: true }],
      text: 'fact(1) returns 1 and its frame is popped. Only the top frame can run: fact(2) resumes and computes 2 × 1 = 2.',
    },
    {
      label: 'return 2',
      frames: [{ call: 'fact(3)', note: '3 × 2 = 6', active: true }],
      text: 'fact(2) returns 2 and is popped. fact(3) resumes: 3 × 2 = 6.',
    },
    {
      label: 'return 6',
      frames: [],
      result: 6,
      text: 'fact(3) returns 6 and the stack is empty again. The last call made was the first to finish: last in, first out.',
    },
  ]
}

// Desafios do laboratório.
export const CHALLENGES = [
  {
    title: 'Mismatched pair',
    trace: isValidTrace('(]'),
    question: 'What does isValid("(]") return?',
    options: ['true', 'false'],
    answer: 'false',
    hint: 'Watch what is popped when "]" arrives, and what "]" needs.',
    explanation: '"]" needs "[", but the top was "(". The pair does not match, so it returns false right away.',
  },
  {
    title: 'Push and pop',
    trace: opsTrace(),
    question: 'What does ops() return?',
    options: ['1', '2', '3', '4'],
    answer: '3',
    hint: 'Each pop removes the most recent push that is still there.',
    explanation: 'The first pop removes 2 and the second removes 4. The stack ends as [1, 3], so the top is 3.',
  },
  {
    title: 'Next greater, small input',
    trace: nextGreaterTrace([4, 2, 6]),
    question: 'What does nextGreater([4, 2, 6]) return?',
    options: ['[6, 6, -1]', '[2, 6, -1]', '[6, 2, 6]', '[-1, 6, -1]'],
    answer: '[6, 6, -1]',
    hint: 'When 6 arrives, which positions are waiting on the stack?',
    explanation: '4 and 2 wait on the stack until 6 arrives and pops both. Nothing comes after 6, so it keeps -1.',
  },
  {
    title: 'A while inside a for',
    trace: nextGreaterTrace([3, 1, 2, 4]),
    question: 'nextGreater has a while loop inside a for loop. What is its time complexity?',
    options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(1)'],
    answer: 'O(n)',
    hint: 'Count how many times each position can be pushed and popped in total.',
    explanation: 'Each position is pushed once and popped at most once, so all the while loops together run at most n times. Total: O(n).',
  },
  {
    title: 'An unclosed bracket',
    trace: isValidTrace('(()'),
    question: 'How many brackets are left on the stack when the loop ends?',
    options: ['0', '1', '2', '3'],
    answer: '1',
    hint: 'Count pushes and matched pops.',
    explanation: 'Two pushes and one matching pop leave one "(" waiting. A non-empty stack means not valid, so isValid returns false.',
  },
  {
    title: 'Too many back clicks',
    trace: browseTrace(['a', 'b', 'back', 'back', 'back']),
    question: 'What does browse return?',
    options: ['"home"', '"a"', '"b"', 'an error'],
    answer: '"home"',
    hint: 'What happens when back is pressed and the back stack is empty?',
    explanation: 'Two backs return to "a" and then "home". The third finds the stack empty and does nothing, so the result is "home".',
  },
]
