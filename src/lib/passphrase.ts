import { passphraseWords } from "@/data/passphrase-words";

/** Picks words on this page. The result is only what the field then shows. */
export function suggestPassphrase(wordCount = 4): string {
  const count = Math.min(Math.max(wordCount, 1), passphraseWords.length);
  const cryptoApi = globalThis.crypto;
  if (!cryptoApi?.getRandomValues) {
    throw new Error("Passphrase suggestions need a browser that can pick random words.");
  }

  const pool = [...passphraseWords];
  const chosen: string[] = [];
  const values = new Uint32Array(count);
  cryptoApi.getRandomValues(values);

  for (let index = 0; index < count; index += 1) {
    const pick = values[index]! % pool.length;
    const word = pool.splice(pick, 1)[0];
    if (word) {
      chosen.push(word);
    }
  }

  return chosen.join(" ");
}
