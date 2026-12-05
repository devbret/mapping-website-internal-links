import { renderMarkdown } from "../markdown/render.js";
import { getSelectedNode } from "../selection.js";

function renderClaudeMarkdown(md) {
  if (window.marked && window.DOMPurify) {
    return DOMPurify.sanitize(marked.parse(String(md)));
  }
  return renderMarkdown(md);
}

export function setupClaudeAnalysis() {
  document.addEventListener("DOMContentLoaded", () => {
    const analyzeButton = document.getElementById("analyze-node-button");
    const analysisOutput = document.getElementById("claude-analysis-output");

    if (analyzeButton && analysisOutput) {
      analyzeButton.addEventListener("click", () => {
        const currentlySelectedNode = getSelectedNode();
        if (!currentlySelectedNode || !currentlySelectedNode.id) {
          analysisOutput.textContent =
            "Please hover over a node to select it before running analysis.";
          return;
        }

        analysisOutput.textContent = "Running analysis...";

        fetch("/api/analyze", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ url: currentlySelectedNode.id }),
        })
          .then(async (response) => {
            const responseText = await response.text();
            if (!response.ok) {
              throw new Error(`HTTP error ${response.status}: ${responseText}`);
            }
            try {
              return JSON.parse(responseText);
            } catch (e) {
              throw new Error("Invalid JSON response: " + responseText);
            }
          })
          .then((data) => {
            if (data.analysis) {
              analysisOutput.innerHTML = renderClaudeMarkdown(data.analysis);
            } else {
              analysisOutput.textContent = `Error: ${
                data.error || "Unexpected response format."
              }`;
            }
          })
          .catch((err) => {
            analysisOutput.textContent = `Request failed: ${err.message}`;
          });
      });
    } else {
      if (!analyzeButton) console.error("Analyze button not found.");
      if (!analysisOutput)
        console.error("Claude analysis output element not found.");
    }
  });
}
