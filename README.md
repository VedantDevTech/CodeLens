<p align="center"><img alt="CodeLens" width="100%" src="https://capsule-render.vercel.app/api?type=rounded&amp;color=0:14243A,55:254464,100:086B68&amp;height=125&amp;text=CodeLens&amp;fontSize=54&amp;fontColor=FFFFFF" /></p>
<p align="center"><strong>A coding coach that remembers why your last test failed.</strong></p>
<p align="center">
<img alt="Stage · Proposal" src="https://img.shields.io/static/v1?label=Stage&amp;message=Proposal&amp;color=804BB4&amp;style=for-the-badge&amp;labelColor=20293E" />
<img alt="Coach · Gemini" src="https://img.shields.io/static/v1?label=Coach&amp;message=Gemini&amp;color=315FB7&amp;style=for-the-badge&amp;labelColor=20293E&amp;logo=googlegemini&amp;logoColor=white" />
<img alt="Sprint · Pune Metro" src="https://img.shields.io/static/v1?label=Sprint&amp;message=Pune+Metro&amp;color=0B7068&amp;style=for-the-badge&amp;labelColor=20293E" />
</p>

**Build with Gemini · Pune Metro Edition · Everyday Productivity and Developer Tools**
<p align="center">
  <a href="https://codelens-app-rose.vercel.app/">
    <img src="https://img.shields.io/badge/CodeLens-Live%20Demo-087569?style=for-the-badge&logo=vercel&logoColor=white&labelColor=20293E"
         alt="Launch the CodeLens live demo" />
  </a>
</p>

A student can pass a problem today and make the same mistake tomorrow. CodeLens is a proposed coding practice platform that will connect each failed test to a hint, each fix to a personal mistake diary, and each diary entry to a fresh problem the student can try independently.

[Practice library](#practice-library) · [Gemini coach](#gemini-coach) · [Student dashboard](#student-dashboard) · [Competitions](#competitions) · [Hiring report](#hiring-report) · [Hackathon demo](#hackathon-demo)

## One minute at the keyboard

| Step | A student attempts *Second Distinct Maximum* |
|---|---|
| **Run** | The code passes on `[7, 5, 3]`. On `[5, 5, 3]` it returns `5`. The expected answer is `3`. |
| **Get a hint** | Gemini asks, “Pause at the second 5. Which variable changes? What does *distinct* require here?” |
| **Fix** | The student traces the three values, changes the comparison, and reruns the tests. |
| **Remember** | Their diary records: “I let a repeated maximum fill the second-place slot. Next time I’ll test duplicate and all-equal inputs.” |
| **Practise again** | The planner recommends *First Non-Repeating Character*. The student meets repeated values in a different problem and tries it independently. |

## Practice library

<img alt="Proposed bank · 42 questions" src="https://img.shields.io/static/v1?label=Proposed+bank&amp;message=42+questions&amp;color=315FB7&amp;style=flat-square&amp;labelColor=20293E" /> <img alt="Practice · 8 tracks" src="https://img.shields.io/static/v1?label=Practice&amp;message=8+tracks&amp;color=0B7068&amp;style=flat-square&amp;labelColor=20293E" />

The proposed starter bank contains **42 questions across eight categories**, searchable by topic, difficulty, prerequisites, language, and estimated time.

| Track | Planned questions | Example challenge |
|---|---:|---|
| Programming fundamentals | 8 | Rotate an array when the rotation count exceeds its length. |
| Data structures and algorithms | 10 | Find the first and last occurrence of a target in logarithmic time. |
| Competitive programming | 5 | Process 100,000 range-sum queries efficiently. |
| Story-based problem solving | 4 | Compute the minimum metro platforms required by a timetable. |
| SQL and databases | 5 | Find the highest-paid employees in each department, including ties. |
| Web development | 4 | Build a keyboard-accessible form that preserves valid entries after a failed submit. |
| Debugging and optimization | 3 | Explain why a binary search gets stuck on a two-element range. |
| Company-style assessments | 3 | Produce a valid build order from dependencies and detect cycles. |

### Planned language coverage

**Programming**  
<img alt="C" src="https://img.shields.io/static/v1?label=&amp;message=C&amp;color=315FB7&amp;style=flat-square&amp;labelColor=20293E&amp;logo=c&amp;logoColor=white" /> <img alt="C++" src="https://img.shields.io/static/v1?label=&amp;message=C%2B%2B&amp;color=315FB7&amp;style=flat-square&amp;labelColor=20293E&amp;logo=cplusplus&amp;logoColor=white" /> <img alt="Java" src="https://img.shields.io/static/v1?label=&amp;message=Java&amp;color=315FB7&amp;style=flat-square&amp;labelColor=20293E&amp;logo=openjdk&amp;logoColor=white" /> <img alt="Python" src="https://img.shields.io/static/v1?label=&amp;message=Python&amp;color=315FB7&amp;style=flat-square&amp;labelColor=20293E&amp;logo=python&amp;logoColor=white" /> <img alt="JavaScript" src="https://img.shields.io/static/v1?label=&amp;message=JavaScript&amp;color=315FB7&amp;style=flat-square&amp;labelColor=20293E&amp;logo=javascript&amp;logoColor=white" /> <img alt="TypeScript" src="https://img.shields.io/static/v1?label=&amp;message=TypeScript&amp;color=315FB7&amp;style=flat-square&amp;labelColor=20293E&amp;logo=typescript&amp;logoColor=white" />

**Databases**  
<img alt="SQL" src="https://img.shields.io/static/v1?label=&amp;message=SQL&amp;color=7453A6&amp;style=flat-square&amp;labelColor=20293E&amp;logo=sqlite&amp;logoColor=white" />

**Browser**  
<img alt="HTML" src="https://img.shields.io/static/v1?label=&amp;message=HTML&amp;color=087569&amp;style=flat-square&amp;labelColor=20293E&amp;logo=html5&amp;logoColor=white" /> <img alt="CSS" src="https://img.shields.io/static/v1?label=&amp;message=CSS&amp;color=087569&amp;style=flat-square&amp;labelColor=20293E&amp;logo=css&amp;logoColor=white" /> <img alt="JavaScript" src="https://img.shields.io/static/v1?label=&amp;message=JavaScript&amp;color=087569&amp;style=flat-square&amp;labelColor=20293E&amp;logo=javascript&amp;logoColor=white" />

## Gemini coach

- **During an attempt**, the student can request a hint, a syntax reminder, a useful function, a concept explanation, or a flowchart. The student writes the implementation. Clear syntax errors get prompt feedback. A failed test or trace gives Gemini evidence for a logic hint.
- **After every submission**, the test runner supplies a verdict. Gemini explains the compiler message, failing edge case, or expensive operation and suggests one next action. Students can replay variable changes on a small counterexample.
- **After acceptance or an explicit reveal**, students can compare their code with an optimized solution in the same language. The review explains runtime and memory trade-offs. For example, replacing nested loops in Pair Sum with a hash map trades extra storage for expected linear time.
- **For deeper review**, students can study a different solved question, challenge a deliberately buggy solution, or tackle an interview follow-up that changes one constraint.

## Student dashboard

The first card answers **“What should I solve today, and why?”** The planner uses the student’s goal, available time, prerequisites, and actual attempts. A 30-minute session might include a five-minute bug replay, fifteen minutes on a new problem, and ten minutes to compare approaches.

| View | Planned contents |
|---|---|
| **Progress** | Unique questions solved and attempted, independent solves, assisted solves, reveals, and breakdowns by language, topic, and difficulty. |
| **Mistake diary** | The submission, triggering input, explanation, hints used, eventual fix, and a fresh problem that tests the same skill. |
| **Strengths and next steps** | Evidence of mastered patterns, recurring weak spots, and recommended data structures or algorithms to learn next. |
| **Consistency** | Daily questions, opt-in reminders, current and longest streaks, weekly goals, and achievement badges. |
| **Competition record** | Contest scores, ranks, ratings, practice points, Olympiad entries, qualifications, and wins. |

### Achievement shelf

These proposed badges reward a specific, observable action. A streak measures consistency. An independent retry shows whether a lesson carried over to a new problem.

| Badge | How a student earns it |
|---|---|
| <img alt="Debugging · Edge Case Detective" src="https://img.shields.io/static/v1?label=Debugging&amp;message=Edge+Case+Detective&amp;color=087569&amp;style=flat-square&amp;labelColor=20293E" /> | Supply a small failing input, explain the bug, and pass the corrected tests. |
| <img alt="Mastery · Pattern Recall" src="https://img.shields.io/static/v1?label=Mastery&amp;message=Pattern+Recall&amp;color=315FB7&amp;style=flat-square&amp;labelColor=20293E" /> | Solve a fresh problem independently after using a hint on the same pattern. |
| <img alt="Practice · Seven Day Streak" src="https://img.shields.io/static/v1?label=Practice&amp;message=Seven+Day+Streak&amp;color=996318&amp;style=flat-square&amp;labelColor=20293E" /> | Complete a practice session on seven consecutive days. |
| <img alt="Contest · Clean Sweep" src="https://img.shields.io/static/v1?label=Contest&amp;message=Clean+Sweep&amp;color=804BB4&amp;style=flat-square&amp;labelColor=20293E" /> | Earn full marks on every task in a ranked round under its published rules. |

## Competitions

| Planned event | What it offers |
|---|---|
| Weekly contests | Short timed sets, rankings, and editorials after the round. |
| Monthly championships | Mixed-topic assessments, divisions, and performance history. |
| DSA Olympiads | State, national, and international divisions with qualification and placement records. |
| Company-style mocks | Original screening problems for timed interview practice. |
| Employer-hosted rounds | Assessments created by participating employers under their published rules. |

The editor will restrict external pasting during independent attempts. Practice mode offers Gemini hints. Ranked rounds disable in-editor AI assistance and record the conditions of each attempt. Paste controls alone cannot establish authorship.

## Hiring report

Students will control a shareable, revocable, read-only report. Recruiters can trace a selected score, rank, or points entry to its recorded submission, scoring rule, or contest result. A report can show that a student solved three new problems independently after earlier hint-assisted attempts. Detailed diary entries stay private unless the student chooses to include them.

## Hackathon demo

<img alt="Demo · Planned" src="https://img.shields.io/static/v1?label=Demo&amp;message=Planned&amp;color=996318&amp;style=flat-square&amp;labelColor=20293E" /> <img alt="Deployment target · Cloud Run" src="https://img.shields.io/static/v1?label=Deployment+target&amp;message=Cloud+Run&amp;color=315FB7&amp;style=flat-square&amp;labelColor=20293E&amp;logo=googlecloud&amp;logoColor=white" />

The first prototype will demonstrate one complete learning session. The intended deployment target is Google Cloud Run.

- [ ] Reproduce a failing test in the editor.
- [ ] Ask Gemini for a targeted hint and let the student write the fix.
- [ ] Run the corrected submission, compare approaches, and save the diary entry.
- [ ] Show the dashboard recommending the next problem because of the mistake just observed.

The broader question bank, additional execution environments, competitions, and employer reporting are planned extensions.
