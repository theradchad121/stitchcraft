globalThis.StitchCraftStyle = (() => {
  const single = '(sc|dc)';
  function formatInstruction(value, count) {
    let text = String(value ?? '');
    // Keep compact wording without changing the frozen engine's stored rows.
    text = text.replace(/\bWork\s+(\d+)\s+(sc|dc)\s+into a magic ring\.?\s*Pull ring closed\.?/gi,
      (_, n, stitch) => `Start ${n} ${stitch.toLowerCase()} in a magic loop, pull closed`);
    text = text.replace(/\b(sc|dc)\s+in the next\s+(\d+)\s+stitches\b/gi,
      (_, stitch, n) => `${n} ${stitch.toLowerCase()}`);
    text = text.replace(/\b(sc|dc)\s+in the next\s+(\d+)\s+sts?\b/gi,
      (_, stitch, n) => `${n} ${stitch.toLowerCase()}`);
    text = text.replace(/\b(sc|dc)\s+in next\s+(\d+)\s+sts?\b/gi,
      (_, stitch, n) => `${n} ${stitch.toLowerCase()}`);
    text = text.replace(/\bStarting in the second chain from the hook, sc in each chain across\b/gi,
      (_, stitch) => `Start in 2nd ch from hook, ${count} ${/\bdc\b/i.test(text) ? 'dc' : 'sc'}`);
    text = text.replace(/\bJoin with a slip stitch without twisting, then sc once in each chain to form an open (\d+)-stitch foundation ring\b/gi,
      (_, n) => `Join with sl st without twisting, ${n} sc into ring`);
    text = text.replace(/\bThe skipped chain does not count as a stitch\b/gi, 'Skipped ch does not count');
    if (Number.isInteger(Number(count)) && Number(count) > 0) {
      const stitch = /\bdc\b/i.test(text) ? 'dc' : 'sc';
      text = text.replace(/\bSc in each stitch across\b/gi, `${count} ${stitch}`);
    }
    text = text.replace(/\bTurning chain does not count as a stitch\b/gi, 'Turning ch does not count');
    text = text.replace(/\bInc in the first stitch\b/gi, 'inc in first st');
    text = text.replace(/\binc in the last stitch\b/gi, 'inc in last st');
    text = text.replace(/\bDec over the first 2 stitches\b/gi, 'dec over first 2 sts');
    text = text.replace(/\bdec over the last 2 stitches\b/gi, 'dec over last 2 sts');
    text = text.replace(/\bsc across the remaining stitches\b/gi, 'sc across');
    text = text.replace(/\bsc across to the final 2 stitches\b/gi, 'sc across to last 2 sts');
    text = text.replace(/\(([^()]+)\)\s*(?:×|x)\s*(\d+)/gi, (_, body, repeats) => {
      const compact = body.trim().replace(/\s+/g, ' ');
      if (/^(inc|dec)$/i.test(compact)) return `${repeats} ${compact.toLowerCase()}`;
      return `[${compact}] x ${repeats}`;
    });
    text = text.replace(/×/g, 'x');
    text = text.replace(/\bSc\b/g, 'sc').replace(/\bInc\b/g, 'inc').replace(/\bDec\b/g, 'dec');
    text = text.replace(/\s+/g, ' ').trim();
    return text.replace(/\.$/, '');
  }
  function formatRow(value, count) {
    const instruction = formatInstruction(value, count);
    return count != null && Number.isFinite(Number(count)) && Number(count) >= 0
      ? `${instruction} (${count})`
      : instruction;
  }
  function stylePattern(pattern) {
    const copy = structuredClone(pattern);
    for (const piece of copy.pieces || []) for (const row of piece.rows || []) row.text = formatInstruction(row.text, row.count);
    return copy;
  }
  const engine = globalThis.StitchEngine;
  if (engine && typeof engine.toText === 'function') {
    const baseText = engine.toText;
    engine.toText = function styledText(pattern) {
      return baseText(stylePattern(pattern)).replace(/ \[(\d+) sts\]/g, ' ($1)');
    };
  }
  return {formatInstruction, formatRow, stylePattern};
})();
