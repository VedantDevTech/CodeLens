import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { ProblemDefinition } from './types.ts';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in server environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const COACH_MODEL = 'gemini-4-hydrogen';

export interface CoachAssistRequest {
  problem: ProblemDefinition;
  mode:
    | 'hint'
    | 'explain_line'
    | 'dry_run'
    | 'data_structure'
    | 'flowchart'
    | 'similar_solved'
    | 'syntax_check'
    | 'chat';
  language: string;
  code: string;
  hintLevel?: number; // 1..5
  selectedLineNumber?: number;
  selectedLineText?: string;
  customMessage?: string;
  lastExecution?: {
    verdict?: string;
    failingInput?: string;
    expected?: string;
    actual?: string;
    error?: string;
  } | null;
}

export async function runCoachAssist(req: CoachAssistRequest) {
  const ai = getGeminiClient();
  const { problem, mode, language, code, hintLevel = 1, lastExecution } = req;

  const execContext = lastExecution
    ? `Observed Execution Result:
- Verdict: ${lastExecution.verdict ?? 'N/A'}
- Failing Input: ${lastExecution.failingInput ?? 'N/A'}
- Expected Output: ${lastExecution.expected ?? 'N/A'}
- Actual Output: ${lastExecution.actual ?? 'N/A'}
- Runtime/Syntax Error: ${lastExecution.error ?? 'None'}`
    : 'No test run recorded yet.';

  const sharedRules = `You are the CodeLens Live Coding Coach guiding a student during an ACTIVE attempt.
STRICT RULES:
1. NEVER provide a copy-paste complete solution to "${problem.title}" during an active attempt.
2. Ground every point in the student's ACTUAL code and observed execution output.
3. Explicitly distinguish OBSERVED failures (from the test run) from POSSIBLE explanations or illustrative traces.
4. Keep responses concise, structured, and immediately actionable.`;

  if (mode === 'flowchart') {
    const response = await ai.models.generateContent({
      model: COACH_MODEL,
      contents: `Problem: ${problem.title} (${problem.topic})
Statement: ${problem.statement}
Student's ${language} code:\n\`\`\`\n${code}\n\`\`\`
${execContext}

Generate a clear conceptual step-by-step algorithm flowchart (4 to 7 nodes) that guides the student's logic WITHOUT giving copy-paste solution code. Each node should describe a clear decision, state transition, or edge-case guard.`,
      config: {
        systemInstruction: sharedRules,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            steps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  kind: { type: Type.STRING, description: 'start | process | decision | end' },
                  label: { type: Type.STRING },
                  detail: { type: Type.STRING },
                },
                required: ['id', 'kind', 'label', 'detail'],
              },
            },
          },
          required: ['title', 'summary', 'steps'],
        },
      },
    });
    const parsed = JSON.parse((response.text ?? '{}').trim());
    return { mode: 'flowchart', flowchart: parsed, text: parsed.summary ?? '' };
  }

  const levelDescriptions: Record<number, string> = {
    1: 'Level 1 (Guiding Question): Ask ONE sharp Socratic question that draws attention to the exact flaw or missing invariant in the student’s code. Do NOT reveal the fix.',
    2: 'Level 2 (Edge Case): Point out a specific small failing edge case (e.g., duplicate maximums, negative numbers, ties, or boundary conditions) and ask what their variables hold on that input. Do NOT write the fixed code.',
    3: 'Level 3 (Core Concept): Explain the underlying algorithmic concept or invariant needed to resolve the issue, referencing their current code structure without giving a drop-in patch.',
    4: 'Level 4 (Relevant Syntax / API): Mention the helpful language construct, comparison operator, or data structure method (e.g., strict inequality, null sentinel, Map/Set, LEFT JOIN) without writing the complete solution.',
    5: 'Level 5 (Visual Solution Outline): Provide a numbered high-level pseudocode outline (3–5 short conceptual bullets) without supplying copy-paste code.',
  };

  let modePrompt = '';
  switch (mode) {
    case 'hint':
      modePrompt = `Provide a progressive hint at ${levelDescriptions[Math.min(5, Math.max(1, hintLevel))]}`;
      break;
    case 'explain_line':
      modePrompt = `Explain line ${req.selectedLineNumber ?? '?'} of the student's code: \`${req.selectedLineText ?? ''}\`. Explain what it currently does during execution, whether it relates to any observed failure, and any subtle pitfall to watch for. Do NOT supply the full fixed function.`;
      break;
    case 'dry_run':
      modePrompt = `Walk through a step-by-step dry run of the student's ACTUAL code on ${
        lastExecution?.failingInput ? `the failing input (${lastExecution.failingInput})` : 'the first worked example'
      }. Show variable values at each step in a clean table or bullet trace. Explicitly label this as an "Illustrative Dry Run Trace" (not a live debugger capture) and point out the exact step where behavior diverges from expected.`;
      break;
    case 'data_structure':
      modePrompt = `Advise "Which data structure fits?" for ${problem.title}. Compare 2 candidate data structures/approaches with time and space complexity trade-offs without writing the full solution.`;
      break;
    case 'similar_solved':
      modePrompt = `Show a brief SIMILAR solved problem (different from "${problem.title}") that uses the same core technique (${problem.topic}). Explain how the pattern transfers, while keeping the full solution to "${problem.title}" hidden.`;
      break;
    case 'syntax_check':
      modePrompt = `Inspect the student's ${language} code strictly for clear syntax errors or obvious runtime type hazards. If the syntax looks valid, say so briefly in one sentence and do not interrupt an unfinished algorithm.`;
      break;
    case 'chat':
      modePrompt = `Student question: "${req.customMessage ?? ''}". Answer helpfully using their actual code and execution output without giving away a copy-paste full solution.`;
      break;
  }

  const response = await ai.models.generateContent({
    model: COACH_MODEL,
    contents: `Problem: ${problem.title} (${problem.category} · ${problem.topic} · ${problem.difficulty})
Statement: ${problem.statement}
Constraints: ${problem.constraints.join('; ')}
Language: ${language}
Student Code:\n\`\`\`${language}\n${code}\n\`\`\`
${execContext}

Task: ${modePrompt}`,
    config: {
      systemInstruction: sharedRules,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });

  return {
    mode,
    hintLevel: mode === 'hint' ? hintLevel : undefined,
    text: (response.text ?? '').trim(),
  };
}

export interface SubmissionReviewRequest {
  problem: ProblemDefinition;
  language: string;
  code: string;
  verdict: string;
  passedTests: number;
  totalTests: number;
  failingCase?: {
    label: string;
    inputDisplay: string;
    expectedDisplay: string;
    actualDisplay: string;
    error?: string;
    hidden?: boolean;
  } | null;
  allProblemCatalog: Array<{ slug: string; title: string; topic: string; difficulty: string }>;
}

export async function generateSubmissionReview(req: SubmissionReviewRequest) {
  const ai = getGeminiClient();
  const { problem, language, code, verdict, passedTests, totalTests, failingCase, allProblemCatalog } = req;

  if (verdict === 'Accepted') {
    const catalogStr = allProblemCatalog
      .filter((p) => p.slug !== problem.slug)
      .map((p) => `${p.slug}: ${p.title} (${p.topic}, ${p.difficulty})`)
      .join('\n');

    const response = await ai.models.generateContent({
      model: COACH_MODEL,
      contents: `A student just got ACCEPTED (${passedTests}/${totalTests} tests) on "${problem.title}" (${problem.topic}, ${problem.difficulty}) in ${language}.
Student's Accepted Code:
\`\`\`${language}
${code}
\`\`\`

Reference editorial summary: ${problem.editorial.summary}
Reference optimal complexity: Time ${problem.editorial.timeComplexity}, Space ${problem.editorial.spaceComplexity}
Default recommended follow-up: ${problem.recommendedFollowUpSlug ?? 'none'}

Available problems in CodeLens library:
${catalogStr}

Analyze the student's actual accepted code honestly:
- Explain their approach clearly.
- Estimate time and space complexity WITH reasoning grounded in their loops/data structures.
- List the key edge cases their solution handles.
- Set alreadyOptimal = true if their solution is already optimal and clean; otherwise false.
- Provide optimizedCode in the SAME language (${language}) (if alreadyOptimal is true, provide a concise clean polish or note how it matches optimal).
- Explain whatChanged and tradeOff for a side-by-side comparison.
- Choose one followUpSlug from the CodeLens library above (prefer "${problem.recommendedFollowUpSlug ?? ''}" when relevant) and give a clear 1-sentence followUpReason explaining the connection.`,
      config: {
        systemInstruction:
          'You are an honest, concise senior code reviewer on CodeLens. Never claim a student solution is suboptimal if it already achieves optimal time and space complexity.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            approachExplanation: { type: Type.STRING },
            timeComplexity: { type: Type.STRING },
            spaceComplexity: { type: Type.STRING },
            complexityReasoning: { type: Type.STRING },
            edgeCasesHandled: { type: Type.ARRAY, items: { type: Type.STRING } },
            alreadyOptimal: { type: Type.BOOLEAN },
            optimalityNote: { type: Type.STRING },
            optimizedCode: { type: Type.STRING },
            whatChanged: { type: Type.STRING },
            tradeOff: { type: Type.STRING },
            followUpSlug: { type: Type.STRING },
            followUpReason: { type: Type.STRING },
            nextAction: { type: Type.STRING },
          },
          required: [
            'approachExplanation',
            'timeComplexity',
            'spaceComplexity',
            'complexityReasoning',
            'edgeCasesHandled',
            'alreadyOptimal',
            'optimalityNote',
            'optimizedCode',
            'whatChanged',
            'tradeOff',
            'followUpSlug',
            'followUpReason',
            'nextAction',
          ],
        },
      },
    });
    return { kind: 'accepted', ...JSON.parse((response.text ?? '{}').trim()) };
  }

  // Wrong Answer / Runtime Error / TLE review — do NOT reveal complete solution!
  const failText = failingCase
    ? failingCase.hidden
      ? `Failed on hidden test "${failingCase.label}" (${failingCase.error ?? 'Wrong output'}).`
      : `Failed on "${failingCase.label}": Input=${failingCase.inputDisplay}, Expected=${failingCase.expectedDisplay}, Actual=${failingCase.actualDisplay}${failingCase.error ? `, Error=${failingCase.error}` : ''}.`
    : 'Execution failed.';

  const response = await ai.models.generateContent({
    model: COACH_MODEL,
    contents: `A student submitted code for "${problem.title}" (${problem.topic}) in ${language} and received verdict "${verdict}" (${passedTests}/${totalTests} passed).
${failText}
Student Code:
\`\`\`${language}
${code}
\`\`\`

Provide structured debugging feedback WITHOUT giving the full copy-paste solution:
- targetedHint: 1-2 sentences pinpointing what to inspect.
- suggestedBugCategory: one of boundary_errors, duplicates, loop_conditions, indexing, sql_joins, performance, language_syntax.
- smallerReproInput: a small concrete input reproducing the same bug (if applicable).
- illustrativeTrace: 3-5 short step objects showing variable changes on that small input (explicitly illustrative, not captured from runtime).
- nextAction: one concrete next step for the student.`,
    config: {
      systemInstruction:
        'You are the CodeLens Debugging Coach. Never give away the complete solution on a failed submission. Clearly distinguish observed failures from illustrative traces.',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          targetedHint: { type: Type.STRING },
          suggestedBugCategory: { type: Type.STRING },
          smallerReproInput: { type: Type.STRING },
          illustrativeTrace: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                step: { type: Type.STRING },
                state: { type: Type.STRING },
                note: { type: Type.STRING },
              },
              required: ['step', 'state', 'note'],
            },
          },
          nextAction: { type: Type.STRING },
        },
        required: [
          'targetedHint',
          'suggestedBugCategory',
          'smallerReproInput',
          'illustrativeTrace',
          'nextAction',
        ],
      },
    },
  });

  return { kind: 'failed', ...JSON.parse((response.text ?? '{}').trim()) };
}
