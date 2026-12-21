/* Simulation questions taken out of the bank, kept only so past attempts can
 * still be reviewed.
 *
 * A saved attempt records each question by id, with the option you picked
 * and the order the options were shown in. Once a question leaves
 * SIM_QUESTIONS, its review would have nothing to show: the "review the ones
 * you missed" screen used to skip it. Mapping the id to a surviving
 * question doesn't work either, because the pick and order belong to the
 * question you actually saw. So a removed question keeps its exact text
 * here.
 *
 * Nothing draws from this file. simBank() reads SIM_QUESTIONS only, so an
 * archived question never appears on a paper, in a count or in rotation;
 * simQuestion() falls back to it for review alone. An id here must never
 * return to the bank or be reused (tests/sim-test.js checks both).
 *
 * Move questions here with `npm run sim:archive -- <id> --reason "..."`
 * rather than by hand. The tool also rebuilds the objective lists. Each
 * entry carries `archived: { date, reason }`; the reason is shown to the
 * reader under the question, so write it for them ("Moved to the drills").
 */
const SIM_ARCHIVE = [
];
