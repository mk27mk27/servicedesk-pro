(function (global) {
  "use strict";

  const matrix = {
    High: { High: "P1", Medium: "P2", Low: "P3" },
    Medium: { High: "P2", Medium: "P3", Low: "P4" },
    Low: { High: "P3", Medium: "P4", Low: "P4" }
  };
  const responseTargets = { P1: 1, P2: 4, P3: 8, P4: 24 };
  let exerciseDefect = "";

  function calculate(impact, urgency) {
    if (exerciseDefect === "priority-calculation") {
      throw new Error("Controlled v2.0.0 exercise: priority calculation failed.");
    }
    const impactLevel = typeof impact === "string" ? impact[0].toUpperCase() + impact.slice(1).toLowerCase() : "";
    const urgencyLevel = typeof urgency === "string" ? urgency[0].toUpperCase() + urgency.slice(1).toLowerCase() : "";
    const row = matrix[impactLevel];
    const priority = row && row[urgencyLevel];
    if (!priority) throw new RangeError("Unsupported impact or urgency value.");
    return priority;
  }

  function responseTargetHours(priority) {
    const hours = responseTargets[priority];
    if (!hours) throw new RangeError("Unsupported priority value.");
    return hours;
  }

  function setExerciseDefect(mode) {
    exerciseDefect = mode === "priority-calculation" ? mode : "";
  }

  global.ServiceDeskPriority = { matrix, responseTargets, calculate, responseTargetHours, setExerciseDefect };
})(window);
