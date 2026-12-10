/* Decode the compressed offline PDF/OCR payloads embedded by scripts/build.cjs. */
globalThis.StitchStudioPayload = (() => {
  const decode64 = value => Uint8Array.from(atob(value), char => char.charCodeAt(0));
  const supported = () => typeof DecompressionStream === 'function' && typeof Response === 'function';
  async function bytes(pack, key) {
    const encoded = pack?.[key];
    if (typeof encoded !== 'string') throw Error('The offline resource is missing from this build.');
    const raw = decode64(encoded);
    if (pack.encoding !== 'gzip') return raw;
    if (!supported()) throw Error('This browser cannot unpack the compressed offline resources. Use a current Edge, Chrome, Firefox or Safari version.');
    const stream = new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  async function text(pack, key) { return new TextDecoder().decode(await bytes(pack, key)); }
  async function base64(pack, key) {
    const data = await bytes(pack, key);
    let output = '';
    for (let index = 0; index < data.length; index += 0x8000) output += String.fromCharCode(...data.subarray(index, index + 0x8000));
    return btoa(output);
  }
  return { bytes, text, base64, supported };
})();
