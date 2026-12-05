import { renderInlineMarkdown } from "./inline.js";

function splitTableRow(line) {
  const t = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  const cells = [];
  let cur = "";
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (ch === "\\" && t[i + 1] === "|") {
      cur += "|";
      i++;
    } else if (ch === "|") {
      cells.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}

export function isTableSeparator(line) {
  const t = line.trim();
  if (!t.includes("|") || !t.includes("-")) return false;
  const cells = splitTableRow(t);
  return cells.length > 0 && cells.every((c) => /^:?-+:?$/.test(c));
}

function tableAlignments(sepLine) {
  return splitTableRow(sepLine).map((c) => {
    const left = c.startsWith(":");
    const right = c.endsWith(":");
    if (left && right) return "center";
    if (right) return "right";
    if (left) return "left";
    return "";
  });
}

export function renderTable(headerLine, sepLine, bodyLines) {
  const aligns = tableAlignments(sepLine);
  const headerCells = splitTableRow(headerLine);
  const alignAttr = (i) =>
    aligns[i] ? ` style="text-align:${aligns[i]}"` : "";
  const thead =
    "<thead><tr>" +
    headerCells
      .map((c, i) => `<th${alignAttr(i)}>${renderInlineMarkdown(c)}</th>`)
      .join("") +
    "</tr></thead>";
  const tbody =
    "<tbody>" +
    bodyLines
      .map((row) => {
        const cells = splitTableRow(row);
        let tds = "";
        for (let i = 0; i < headerCells.length; i++) {
          tds += `<td${alignAttr(i)}>${renderInlineMarkdown(cells[i] || "")}</td>`;
        }
        return `<tr>${tds}</tr>`;
      })
      .join("") +
    "</tbody>";
  return `<div class="md-table-wrap"><table class="md-table">${thead}${tbody}</table></div>`;
}
