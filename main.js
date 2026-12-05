import { setupClaudeAnalysis } from "./js/analysis/claude-analysis.js";
import { initGraph } from "./js/graph/index.js";
import { showNodeEmptyState } from "./js/scorecard/node-scorecard.js";
import { loadSiteScorecard } from "./js/scorecard/site-scorecard.js";

initGraph();
loadSiteScorecard();
showNodeEmptyState();
setupClaudeAnalysis();
