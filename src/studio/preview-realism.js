// Studio-only concept-preview polish. This runs after the legacy UI so the
// frozen reference HTML and its preview code stay untouched.
(() => {
  const extraStandalone = new Set(['shark', 'ladybug', 'butterfly', 'pumpkin', 'strawberry', 'snowman', 'avocado']);
  for (const type of extraStandalone) STANDALONE_VISUAL_TYPES.add(type);

  const RP_DEFS = `
    <defs>
      <radialGradient id="rp-form" cx="36%" cy="24%" r="82%">
        <stop offset="0" stop-color="#ffffff" stop-opacity=".46"/>
        <stop offset=".38" stop-color="#ffffff" stop-opacity=".10"/>
        <stop offset=".76" stop-color="#36283d" stop-opacity=".04"/>
        <stop offset="1" stop-color="#36283d" stop-opacity=".30"/>
      </radialGradient>
      <radialGradient id="rp-low" cx="50%" cy="34%" r="72%">
        <stop offset="0" stop-color="#ffffff" stop-opacity=".28"/>
        <stop offset=".62" stop-color="#ffffff" stop-opacity="0"/>
        <stop offset="1" stop-color="#2e2234" stop-opacity=".22"/>
      </radialGradient>
      <pattern id="rp-stitch" width="11" height="9" patternUnits="userSpaceOnUse" patternTransform="translate(0 2)">
        <path d="M1 6 Q5.5 1 10 6" fill="none" stroke="#ffffff" stroke-opacity=".36" stroke-width="1.05" stroke-linecap="round"/>
        <path d="M1 15 Q5.5 10 10 15" fill="none" stroke="#ffffff" stroke-opacity=".25" stroke-width="1.05" stroke-linecap="round"/>
      </pattern>
      <filter id="rp-soft" x="-30%" y="-30%" width="160%" height="170%">
        <feDropShadow dx="0" dy="8" stdDeviation="7" flood-color="#3d3046" flood-opacity=".17"/>
      </filter>
      <filter id="rp-grain" x="-20%" y="-20%" width="140%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency=".78" numOctaves="2" seed="8" result="noise"/>
        <feComposite in="noise" in2="SourceGraphic" operator="in" result="clipped"/>
        <feBlend in="SourceGraphic" in2="clipped" mode="soft-light"/>
      </filter>
    </defs>`;

  const rpShadow = '<ellipse cx="160" cy="326" rx="92" ry="14" fill="#3d3046" opacity=".13"/>';

  function rpSvg(p, art) {
    return '<svg viewBox="0 0 320 350" role="img" aria-label="Stylized concept of ' + esc(visualName(p.spec)) + '">' + RP_DEFS + rpShadow + art + '</svg>';
  }

  function rpShape(piece, d, options = {}) {
    if (!piece) return '';
    const color = colorHex(piece.color);
    const stroke = options.stroke || 3.2;
    const shade = options.shade === undefined ? .54 : options.shade;
    const stitch = options.stitch === undefined ? .16 : options.stitch;
    const extra = options.extra || '';
    return featureGroup(piece, '<path d="' + d + '" fill="' + color + '" stroke="#433948" stroke-width="' + stroke + '" stroke-linejoin="round" stroke-linecap="round" ' + extra + '/>' +
      (shade ? '<path d="' + d + '" fill="url(#rp-form)" opacity="' + shade + '" pointer-events="none"/>' : '') +
      (stitch ? '<path d="' + d + '" fill="url(#rp-stitch)" opacity="' + stitch + '" pointer-events="none"/>' : ''));
  }

  function rpEllipse(piece, cx, cy, rx, ry, options = {}) {
    if (!piece) return '';
    const color = colorHex(piece.color);
    const stroke = options.stroke || 3.2;
    const shade = options.shade === undefined ? .54 : options.shade;
    const stitch = options.stitch === undefined ? .16 : options.stitch;
    return featureGroup(piece, '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + color + '" stroke="#433948" stroke-width="' + stroke + '"/>' +
      (shade ? '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="url(#rp-form)" opacity="' + shade + '" pointer-events="none"/>' : '') +
      (stitch ? '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="url(#rp-stitch)" opacity="' + stitch + '" pointer-events="none"/>' : ''));
  }

  function rpEye(x, y, r = 6.2) {
    return '<g class="rp-eye"><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#2f2832"/><circle cx="' + (x - 2.1) + '" cy="' + (y - 2.2) + '" r="1.9" fill="#fff" opacity=".9"/><circle cx="' + (x + 1.8) + '" cy="' + (y + 1.7) + '" r=".9" fill="#fff" opacity=".45"/></g>';
  }

  function rpBlush(x, y) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="10" ry="5.5" fill="#c76f76" opacity=".18"/>';
  }

  function rpSmile(x, y, width = 18) {
    return '<path d="M' + (x - width / 2) + ' ' + y + ' Q' + x + ' ' + (y + 9) + ' ' + (x + width / 2) + ' ' + y + '" fill="none" stroke="#433948" stroke-width="3.1" stroke-linecap="round"/>';
  }

  function rpFace(x, y, spacing = 25) {
    return rpEye(x - spacing, y) + rpEye(x + spacing, y) + rpSmile(x, y + 23, 20) + rpBlush(x - 43, y + 18) + rpBlush(x + 43, y + 18);
  }

  function rpLongNeck(p) {
    const neck = previewPart(p, 'llama-neck') || previewPart(p, 'giraffe-neck') || previewPart(p, 'emu-neck');
    if (!neck) return '';
    return rpShape(neck, 'M140 111 Q160 103 180 111 L176 204 Q160 216 144 204Z', { shade: .42, stitch: .2 }) +
      '<path d="M147 131 Q160 138 173 131 M146 150 Q160 157 174 150 M146 169 Q160 176 174 169 M146 188 Q160 195 174 188" fill="none" stroke="#433948" stroke-width="2.1" opacity=".26"/>' +
      '<path d="M146 121 Q143 158 146 198" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="3" stroke-linecap="round"/>';
  }

  function rpHorseEars(p, hy) {
    if (!['horse', 'llama'].includes(p.spec.type)) return '';
    const left = previewPart(p, 'ear1'), right = previewPart(p, 'ear2');
    if (!left || !right) return '';
    const tall = p.spec.type === 'llama';
    const d = tall
      ? ['M124 84 Q118 56 128 42 Q140 51 139 84Z', 'M196 84 Q202 56 192 42 Q180 51 181 84Z']
      : ['M113 84 Q108 58 121 43 Q134 58 133 84Z', 'M207 84 Q212 58 199 43 Q186 58 187 84Z'];
    const inner = tall
      ? ['M128 79 Q126 62 130 54 Q135 62 134 79Z', 'M192 79 Q194 62 190 54 Q185 62 186 79Z']
      : ['M120 79 Q119 65 124 56 Q129 66 128 79Z', 'M200 79 Q201 65 196 56 Q191 66 192 79Z'];
    return featureGroup(left, '<path d="' + d[0] + '" fill="' + colorHex(left.color) + '" stroke="#433948" stroke-width="3"/>') +
      featureGroup(right, '<path d="' + d[1] + '" fill="' + colorHex(right.color) + '" stroke="#433948" stroke-width="3"/>') +
      '<path d="' + inner[0] + '" fill="#b77f72" opacity=".4"/><path d="' + inner[1] + '" fill="#b77f72" opacity=".4"/>';
  }

  function rpMermaidFront(p) {
    const tail = previewPart(p, 'mermaid-tail');
    if (!tail) return '';
    const color = colorHex(tail.color);
    const fin1 = previewPart(p, 'mermaid-fin1'), fin2 = previewPart(p, 'mermaid-fin2');
    const bodyPath = 'M112 216 C103 246 107 274 124 293 C138 308 151 316 160 321 C169 316 182 308 196 293 C213 274 217 246 208 216Z';
    const finColor = colorHex((fin1 && fin1.color) || tail.color), finColor2 = colorHex((fin2 && fin2.color) || tail.color);
    let out = '<path d="' + bodyPath + '" fill="' + color + '" stroke="#433948" stroke-width="3.8" stroke-linejoin="round"/>';
    out += '<path d="' + bodyPath + '" fill="url(#rp-form)" opacity=".5" pointer-events="none"/>';
    out += '<path d="' + bodyPath + '" fill="url(#rp-stitch)" opacity=".13" pointer-events="none"/>';
    out += '<path d="M109 244 Q160 262 211 244 M111 264 Q160 281 209 264 M117 282 Q160 299 203 282" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="2.3" stroke-linecap="round"/>';
    out += '<path d="M160 316 Q134 304 111 334 Q142 345 160 330 Q178 345 209 334 Q186 304 160 316Z" fill="' + finColor + '" stroke="#433948" stroke-width="3.4" stroke-linejoin="round"/>';
    out += '<path d="M160 320 Q145 319 134 330 M160 320 Q175 319 186 330" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="2" stroke-linecap="round"/>';
    out += '<path d="M119 230 Q113 255 120 278 M201 230 Q207 255 200 278" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="2.5" stroke-linecap="round"/>';
    if (fin2) out += '<path d="M160 316 Q178 337 199 335 Q190 318 160 316Z" fill="' + finColor2 + '" opacity=".62" stroke="#433948" stroke-width="2.2"/>';
    out += '<path d="M111 216 Q160 229 209 216" fill="none" stroke="#433948" stroke-width="3" opacity=".55"/>';
    return out;
  }

  function rpHorseMane(p, hy) {
    const mane = previewPart(p, 'horse-mane');
    if (!mane) return '';
    const color = colorHex(mane.color);
    return featureGroup(mane, '<path d="M100 121 Q78 96 92 64 Q104 74 118 91 Q116 61 135 43 Q145 66 146 88 Q158 55 181 43 Q184 72 181 94 Q204 75 225 80 Q218 104 208 120 Q190 105 178 100 Q159 90 140 101 Q119 108 100 121Z" fill="' + color + '" stroke="#433948" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M110 92 Q124 104 137 103 M144 71 Q151 91 162 99 M181 76 Q178 92 175 104" fill="none" stroke="#fff" stroke-opacity=".17" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M142 ' + (hy - 48) + ' Q151 ' + (hy - 64) + ' 161 ' + (hy - 56) + ' Q174 ' + (hy - 66) + ' 182 ' + (hy - 47) + ' Q169 ' + (hy - 40) + ' 161 ' + (hy - 43) + ' Q151 ' + (hy - 40) + ' 142 ' + (hy - 48) + 'Z" fill="' + color + '" stroke="#433948" stroke-width="2.8"/>');
  }

  function rpMonkeyFace(p, hy) {
    const patch = previewPart(p, 'monkey-face');
    if (!patch) return '';
    return rpEllipse(patch, 160, hy + 3, 46, 41, { shade: .28, stitch: .1 });
  }

  function rpKoalaEars(p, hy) {
    if (!['koala'].includes(p.spec.type)) return '';
    return '<ellipse cx="115" cy="' + (hy - 43) + '" rx="14" ry="15" fill="#e5d7d2" opacity=".72"/><ellipse cx="205" cy="' + (hy - 43) + '" rx="14" ry="15" fill="#e5d7d2" opacity=".72"/>';
  }

  function rpMermaidTail() {
    const prior = patternLower;
    patternLower = function (p, old) {
      const tail = previewPart(p, 'mermaid-tail');
      if (tail) {
        const fin1 = previewPart(p, 'mermaid-fin1'), fin2 = previewPart(p, 'mermaid-fin2');
        const color = colorHex(tail.color);
        let out = '<path d="M104 212 C91 252 100 293 129 316 C141 326 152 331 160 334 C168 331 179 326 191 316 C220 293 229 252 216 212Z" fill="' + color + '" stroke="#433948" stroke-width="3.8" stroke-linejoin="round"/>';
        out += '<path d="M104 212 C91 252 100 293 129 316 C141 326 152 331 160 334 C168 331 179 326 191 316 C220 293 229 252 216 212Z" fill="url(#rp-form)" opacity=".48" pointer-events="none"/>';
        out += '<path d="M108 242 Q160 260 212 242 M112 266 Q160 284 208 266 M122 289 Q160 305 198 289" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="2.2" stroke-linecap="round"/>';
        if (fin1) out += rpShape(fin1, 'M160 326 Q137 313 124 336 Q150 337 160 326Z', { shade: .2, stitch: .06 });
        if (fin2) out += rpShape(fin2, 'M160 326 Q183 313 196 336 Q170 337 160 326Z', { shade: .2, stitch: .06 });
        return out;
      }
      if (['emu', 'kiwi', 'basilisk'].includes(p.spec.type)) return prior(p, old);
      const legs = p.pieces.filter(x => /^leg[12]$/.test(x.id));
      if (legs.length) return legs.map(leg => rpEllipse(leg, leg.id === 'leg1' ? 126 : 194, 306, 24, 34, { shade: .46, stitch: .14 })).join('');
      return prior(p, old);
    };
  }

  function rpEnhance(svg, spec, p) {
    if (!svg || !svg.startsWith('<svg') || !p) return svg;
    if (!svg.includes('id="rp-form"')) {
      svg = svg.replace(/(<svg[^>]*>)/, '$1' + RP_DEFS + rpShadow);
    }
    const hy = ['giraffe', 'llama', 'emu'].includes(spec.type) ? 80 : 116;
    const body = previewPart(p, 'body');
    const head = previewPart(p, 'head');
    const bodyRe = /<ellipse cx="160" cy="229" rx="62" ry="72" fill="[^"]+" stroke="#433948" stroke-width="4"\/>/;
    const headRe = new RegExp('<circle cx="160" cy="' + hy + '" r="67" fill="[^"]+" stroke="#433948" stroke-width="4"\\/>');
    const mane = rpHorseMane(p, hy);
    const horseEars = rpHorseEars(p, hy);
    const monkey = rpMonkeyFace(p, hy);
    const neck = rpLongNeck(p);
    const koala = rpKoalaEars(p, hy);
    let bodyDone = false, headDone = false;
    svg = svg.replace(bodyRe, (match) => {
      bodyDone = true;
      return match + '<ellipse cx="160" cy="229" rx="62" ry="72" fill="url(#rp-form)" opacity=".54"/><ellipse cx="160" cy="229" rx="62" ry="72" fill="url(#rp-stitch)" opacity=".15"/>' + (neck || '');
    });
    svg = svg.replace(headRe, (match) => {
      headDone = true;
      return (horseEars || '') + (mane || '') + match + '<circle cx="160" cy="' + hy + '" r="67" fill="url(#rp-form)" opacity=".44"/><circle cx="160" cy="' + hy + '" r="67" fill="url(#rp-stitch)" opacity=".14"/>' + (koala || '') + (monkey || '');
    });
    if (headDone) {
      const specialEyes = ['alien', 'mothman', 'shadow-fiend', 'cyclops'].includes(spec.type);
      if (!specialEyes) {
        svg = svg.replace('</g><text', '<g aria-hidden="true"><circle cx="137" cy="' + (hy - 8) + '" r="2" fill="#fff" opacity=".8"/><circle cx="185" cy="' + (hy - 8) + '" r="2" fill="#fff" opacity=".8"/>' + rpBlush(112, hy + 26) + rpBlush(208, hy + 26) + '</g></g><text');
      }
    }
    if (spec.fantasy === 'mermaid') svg = svg.replace('</g><text', rpMermaidFront(p) + '</g><text');
    svg = svg.replace(/<text x="160" y="337"[^>]*>[^<]*<\/text>/, '');
    return svg;
  }

  function rpShark(p) {
    const part = id => previewPart(p, id);
    const blue = colorHex(part('body')?.color || 'blue');
    const bodyD = 'M55 184 C67 154 96 132 137 124 C187 113 232 128 260 151 C274 163 284 178 290 191 C276 202 258 213 237 222 C211 234 180 241 149 240 C113 239 83 228 64 212 C58 204 54 194 55 184Z';
    let out = '';
    out += rpShape(part('shark-tail1'), 'M247 190 Q276 148 304 158 Q288 186 254 197Z', { shade: .35, stitch: .08 });
    out += rpShape(part('shark-tail2'), 'M251 195 Q285 181 304 213 Q278 229 251 204Z', { shade: .35, stitch: .08 });
    out += rpShape(part('shark-fin1'), 'M112 207 Q83 236 64 229 Q91 199 112 207Z', { shade: .25 });
    out += rpShape(part('shark-fin2'), 'M202 207 Q231 238 254 231 Q227 199 202 207Z', { shade: .25 });
    out += '<path d="' + bodyD + '" fill="' + blue + '" stroke="#433948" stroke-width="3.8" stroke-linejoin="round"/>';
    out += '<path d="M58 183 C74 160 103 143 139 138 C181 132 218 145 244 163 C257 172 266 181 272 188 C254 193 233 195 211 196 C168 198 126 199 91 196 C76 194 65 190 58 183Z" fill="#eef0e8" opacity=".78"/>';
    out += '<path d="' + bodyD + '" fill="url(#rp-form)" opacity=".48" pointer-events="none"/>';
    out += '<path d="' + bodyD + '" fill="url(#rp-stitch)" opacity=".13" pointer-events="none"/>';
    out += rpShape(part('shark-dorsal'), 'M146 129 Q164 71 207 123 Q179 139 146 129Z', { shade: .32, stitch: .08 });
    out += '<path d="M198 151 Q212 167 203 184 M215 160 Q229 176 220 193 M185 205 Q201 215 219 209" fill="none" stroke="#433948" stroke-width="2.5" opacity=".5" stroke-linecap="round"/>';
    out += rpEye(91, 170, 6.4);
    out += '<path d="M63 190 Q91 207 124 194" fill="none" stroke="#433948" stroke-width="3" stroke-linecap="round"/>';
    out += '<path d="M69 191 l7 8 6-8 7 9 6-9 7 8" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>';
    out += rpBlush(119, 183);
    return rpSvg(p, out);
  }

  function rpLadybug(p) {
    const part = id => previewPart(p, id);
    const dark = '#343039';
    let out = '';
    out += '<ellipse cx="160" cy="216" rx="75" ry="65" fill="' + colorHex(part('body')?.color || 'red') + '" stroke="#433948" stroke-width="3.8"/>';
    out += rpShape(part('wing1-1'), 'M160 154 Q96 157 86 207 Q83 250 127 271 Q160 282 160 274Z', { shade: .22, stitch: .12, stroke: 3 });
    out += rpShape(part('wing1-2'), 'M160 154 Q224 157 234 207 Q237 250 193 271 Q160 282 160 274Z', { shade: .22, stitch: .12, stroke: 3 });
    out += '<path d="M160 151 V275" stroke="#433948" stroke-width="3.4"/>';
    out += '<path d="M160 158 Q116 164 105 204 Q96 240 128 259 Q146 267 160 264Z" fill="url(#rp-form)" opacity=".3"/><path d="M160 158 Q204 164 215 204 Q224 240 192 259 Q174 267 160 264Z" fill="url(#rp-low)" opacity=".28"/>';
    out += '<g fill="#30272f" stroke="#30272f" stroke-width="1"><ellipse cx="127" cy="189" rx="11" ry="9"/><ellipse cx="192" cy="183" rx="10" ry="8"/><ellipse cx="112" cy="225" rx="9" ry="8"/><ellipse cx="207" cy="221" rx="10" ry="9"/><ellipse cx="146" cy="248" rx="7" ry="6"/><ellipse cx="177" cy="247" rx="8" ry="6"/></g>';
    out += '<circle cx="160" cy="147" r="32" fill="' + dark + '" stroke="#433948" stroke-width="3"/>';
    out += '<circle cx="160" cy="147" r="32" fill="url(#rp-form)" opacity=".3"/>';
    out += rpEye(147, 145, 5.5) + rpEye(173, 145, 5.5) + rpSmile(160, 161, 15);
    for (let i = 0; i < 2; i++) {
      const n = i + 1;
      out += rpShape(part('antenna' + n), n === 1 ? 'M145 126 Q128 96 116 88' : 'M175 126 Q192 96 204 88', { shade: 0, stitch: 0, stroke: 5 });
      out += '<circle cx="' + (n === 1 ? 116 : 204) + '" cy="88" r="7" fill="' + dark + '" stroke="#433948" stroke-width="2.4"/>';
    }
    for (let i = 0; i < 3; i++) {
      const y = 201 + i * 22;
      out += '<path d="M89 ' + y + ' Q62 ' + (y + 7) + ' 48 ' + (y + 3) + ' M231 ' + y + ' Q258 ' + (y + 7) + ' 272 ' + (y + 3) + '" fill="none" stroke="#433948" stroke-width="5" stroke-linecap="round"/>';
    }
    return rpSvg(p, out);
  }

  function rpButterfly(p) {
    const part = id => previewPart(p, id);
    const fill = colorHex(part('wing1-1')?.color || 'lavender');
    let out = '';
    out += rpShape(part('wing1-1'), 'M161 158 Q107 107 58 120 Q48 159 78 190 Q111 213 161 192Z', { shade: .3, stitch: .12 });
    out += rpShape(part('wing2-1'), 'M161 198 Q111 193 81 222 Q84 264 123 268 Q149 251 161 221Z', { shade: .3, stitch: .12 });
    out += rpShape(part('wing1-2'), 'M159 158 Q213 107 262 120 Q272 159 242 190 Q209 213 159 192Z', { shade: .3, stitch: .12 });
    out += rpShape(part('wing2-2'), 'M159 198 Q209 193 239 222 Q236 264 197 268 Q171 251 159 221Z', { shade: .3, stitch: .12 });
    out += '<path d="M160 171 Q147 170 143 190 Q142 224 160 248 Q178 224 177 190 Q173 170 160 171Z" fill="' + colorHex(part('body')?.color || 'lavender') + '" stroke="#433948" stroke-width="3.4"/>';
    out += '<path d="M160 171 Q147 170 143 190 Q142 224 160 248 Q178 224 177 190 Q173 170 160 171Z" fill="url(#rp-form)" opacity=".35"/>';
    out += '<circle cx="160" cy="166" r="28" fill="' + fill + '" stroke="#433948" stroke-width="3.2"/>';
    out += rpEye(149, 163, 5.2) + rpEye(171, 163, 5.2) + rpSmile(160, 178, 13);
    out += '<ellipse cx="132" cy="181" rx="10" ry="5.5" fill="#f1b6c2" opacity=".18"/><ellipse cx="188" cy="181" rx="10" ry="5.5" fill="#f1b6c2" opacity=".18"/>';
    for (let i = 0; i < 2; i++) {
      const n = i + 1;
      out += rpShape(part('antenna' + n), n === 1 ? 'M148 140 Q131 111 121 101' : 'M172 140 Q189 111 199 101', { shade: 0, stitch: 0, stroke: 4.5 });
      out += '<circle cx="' + (n === 1 ? 121 : 199) + '" cy="101" r="6" fill="#343039" stroke="#433948" stroke-width="2.2"/>';
    }
    out += '<path d="M74 146 Q103 145 126 163 M76 232 Q103 218 128 214 M246 146 Q217 145 194 163 M244 232 Q217 218 192 214" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/>';
    return rpSvg(p, out);
  }

  function rpPumpkin(p) {
    const part = id => previewPart(p, id);
    const bodyD = 'M74 243 C55 228 57 206 76 193 C61 167 78 142 103 140 C114 113 146 101 160 119 C174 101 206 113 217 140 C242 142 259 167 244 193 C263 206 265 228 246 243 C222 267 98 267 74 243Z';
    let out = rpShape(part('body'), bodyD, { stroke: 3.6, shade: .5, stitch: .15 });
    out += '<path d="M104 142 Q98 190 110 254 M137 120 Q127 179 137 263 M183 120 Q193 179 183 263 M216 142 Q222 190 210 254" fill="none" stroke="#b85f2d" stroke-width="3" opacity=".38"/>';
    out += rpShape(part('pumpkin-stem'), 'M151 121 Q147 101 158 96 Q172 99 169 120 Q161 127 151 121Z', { shade: .1, stitch: .05, stroke: 3 });
    out += rpShape(part('pumpkin-leaf'), 'M176 112 Q195 94 219 99 Q215 119 190 126 Q182 120 176 112Z', { shade: .2, stitch: .08 });
    out += '<path d="M177 113 Q196 108 211 103" fill="none" stroke="#433948" stroke-width="2" opacity=".4"/>';
    out += rpFace(160, 207, 27);
    out += rpBlush(112, 231) + rpBlush(208, 231);
    return rpSvg(p, out);
  }

  function rpStrawberry(p) {
    const part = id => previewPart(p, id);
    const bodyD = 'M160 108 C125 108 99 146 106 185 C112 226 139 260 160 276 C181 260 208 226 214 185 C221 146 195 108 160 108Z';
    let out = rpShape(part('body'), bodyD, { stroke: 3.8, shade: .48, stitch: .13 });
    out += '<path d="M120 152 Q160 166 200 152 M112 179 Q160 194 208 179 M119 207 Q160 221 201 207 M129 234 Q160 246 191 234" fill="none" stroke="#a93b45" stroke-width="2.4" opacity=".28"/>';
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 4; col++) {
        const x = 119 + col * 28 + (row % 2 ? 7 : 0);
        const y = 143 + row * 27;
        out += '<ellipse cx="' + x + '" cy="' + y + '" rx="2.8" ry="4.1" fill="#f3d788" opacity=".88" transform="rotate(' + (col % 2 ? -18 : 18) + ' ' + x + ' ' + y + ')"/>';
      }
    }
    out += rpShape(part('strawberry-leaves'), 'M160 119 L139 103 L135 121 L121 105 L124 126 L108 119 L119 139 L104 143 L123 151 L114 166 L139 159 L147 178 L160 158 L173 178 L181 159 L206 166 L197 151 L216 143 L201 139 L212 119 L196 126 L199 105 L185 121 L181 103Z', { shade: .18, stitch: .06 });
    out += rpShape(part('strawberry-stem'), 'M157 116 Q153 94 165 85 Q176 94 169 117 Q163 121 157 116Z', { shade: .1, stitch: .04, stroke: 3 });
    out += rpFace(160, 190, 25);
    return rpSvg(p, out);
  }

  function rpSnowman(p) {
    const part = id => previewPart(p, id);
    let out = '';
    out += rpShape(part('snowman-arm1'), 'M112 203 Q82 187 62 157 M82 174 L62 171 M93 188 L75 199', { shade: 0, stitch: 0, stroke: 5 });
    out += rpShape(part('snowman-arm2'), 'M208 203 Q238 187 258 157 M238 174 L258 171 M227 188 L245 199', { shade: 0, stitch: 0, stroke: 5 });
    out += rpEllipse(part('body'), 160, 245, 77, 66, { shade: .42, stitch: .14 });
    out += rpEllipse(part('head'), 160, 151, 56, 53, { shade: .4, stitch: .13 });
    out += '<path d="M114 198 Q160 188 206 198" fill="none" stroke="#7fa9b5" stroke-width="3" opacity=".4"/>';
    out += rpShape(part('snowman-scarf'), 'M111 201 Q160 190 209 201 L204 218 Q160 226 116 218Z', { shade: .18, stitch: .06 });
    out += '<path d="M194 216 L201 254 L184 251 L185 219Z" fill="' + colorHex(part('snowman-scarf')?.color || 'red') + '" stroke="#433948" stroke-width="3"/>';
    out += '<path d="M130 190 H190 M132 195 H188" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>';
    out += rpShape(part('carrot-nose'), 'M145 158 L104 168 L145 174Z', { shade: .2, stitch: .04, stroke: 2.8 });
    out += '<path d="M112 164 L134 164" stroke="#433948" stroke-width="2" opacity=".35"/>';
    out += rpEye(143, 144, 5.4) + rpEye(177, 144, 5.4);
    out += rpSmile(160, 177, 18);
    out += rpBlush(122, 166) + rpBlush(198, 166);
    out += '<g fill="#343039"><circle cx="160" cy="221" r="5.2"/><circle cx="160" cy="241" r="5.2"/><circle cx="160" cy="261" r="5.2"/></g>';
    return rpSvg(p, out);
  }

  function rpAvocado(p) {
    const part = id => previewPart(p, id);
    const bodyD = 'M160 101 C143 102 132 122 134 146 C136 173 119 187 108 207 C96 232 111 264 143 278 C153 283 167 283 177 278 C209 264 224 232 212 207 C201 187 184 173 186 146 C188 122 177 102 160 101Z';
    let out = rpShape(part('body'), bodyD, { stroke: 3.8, shade: .5, stitch: .13 });
    out += '<path d="M147 114 Q161 122 173 114 M137 132 Q160 142 183 132 M124 154 Q160 166 196 154" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="2.4" stroke-linecap="round"/>';
    out += rpShape(part('avocado-leaf'), 'M160 104 Q157 78 174 62 Q190 75 183 99 Q172 112 160 104Z', { shade: .22, stitch: .07 });
    out += '<path d="M165 99 Q173 82 180 72" fill="none" stroke="#433948" stroke-width="2" opacity=".4" stroke-linecap="round"/>';
    out += rpEllipse(part('avocado-pit'), 160, 225, 33, 30, { shade: .38, stitch: .1 });
    out += '<ellipse cx="151" cy="214" rx="8" ry="5" fill="#fff" opacity=".2"/>';
    out += rpFace(160, 173, 25);
    return rpSvg(p, out);
  }

  function rpStandalone(p) {
    if (!p) return '';
    switch (p.spec.type) {
      case 'shark': return rpShark(p);
      case 'ladybug': return rpLadybug(p);
      case 'butterfly': return rpButterfly(p);
      case 'pumpkin': return rpPumpkin(p);
      case 'strawberry': return rpStrawberry(p);
      case 'snowman': return rpSnowman(p);
      case 'avocado': return rpAvocado(p);
      default: return '';
    }
  }

  rpMermaidTail();

  const priorFeatureSvg = featureSvg;
  featureSvg = function (p, art) {
    return priorFeatureSvg(p, art).replace(/<text x="160" y="343"[^>]*>[^<]*<\/text>/, '').replace('Pattern-based concept of', 'Stylized concept of');
  };

  const legacyArtwork = legacyVisualArtwork;
  legacyVisualArtwork = function (spec) {
    if (extraStandalone.has(spec.type)) {
      return rpStandalone(previewPattern) || legacyArtwork(spec);
    }
    return rpEnhance(legacyArtwork(spec), spec, previewPattern);
  };

  // Keep the coverage note accurate without claiming a photo simulation.
  const renderWithCoverage = renderArtwork;
  renderArtwork = function (spec = currentVisualSpec()) {
    renderWithCoverage(spec);
    const host = $('character-visualizer');
    if (host) {
      host.querySelector('.rp-caption')?.remove();
      if (spec) host.insertAdjacentHTML('beforeend', '<div class="rp-caption">' + esc(visualName(spec)) + '</div>');
    }
    const box = $('preview-coverage');
    if (box) {
      const hint = box.querySelector('.hint');
      if (hint) hint.textContent = hint.textContent.replace('Schematic placement', 'Stylized placement').replace('schematic, not a simulation', 'stylized, not a photo simulation');
    }
  };

  if (typeof renderVisualizer === 'function') renderVisualizer(false);
})();
