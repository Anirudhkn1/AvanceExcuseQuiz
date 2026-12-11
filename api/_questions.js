// The eight scenarios. The page fetches these from /api/questions and /api/judge looks them up by id,
// so the browser never decides what the question was.
export const QUESTIONS = [
  { id: 1, scenario: "You didn't do your homework. The teacher looks at you and says, \"Why is your notebook empty?\"" },
  { id: 2, scenario: "You walk into the 8 AM lecture at 9:40. Everyone turns around. The professor says, \"And what is your reason today?\"" },
  { id: 3, scenario: "Your attendance is 62%. The HOD calls you in and says, \"Explain yourself.\"" },
  { id: 4, scenario: "You are caught scrolling Instagram Reels in the middle of an exam. The invigilator says, \"Why is your phone out?\"" },
  { id: 5, scenario: "Group project day. Your teammates ask, \"What exactly did YOU contribute?\" You contributed nothing." },
  { id: 6, scenario: "You are fast asleep, face down on the desk, mid-lecture. The professor taps your shoulder: \"Am I boring you?\"" },
  { id: 7, scenario: "Your assignment is word-for-word the same as your friend's, typos included. The teacher asks, \"How is this possible?\"" },
  { id: 8, scenario: "You hand in an answer sheet with only your name and a small doodle of a cat. The examiner asks, \"Where are the answers?\"" },
];
