import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

test("production publisher verification alone never enables ad serving", () => {
  const result = spawnSync(process.execPath, ["--input-type=module", "-e", "import { ADSENSE_VERIFICATION_CLIENT, ADSENSE_SERVING_ENABLED } from './src/lib/monetize-config.ts'; console.log(JSON.stringify([ADSENSE_VERIFICATION_CLIENT, ADSENSE_SERVING_ENABLED]))"], {
    encoding: "utf-8",
    env: { ...process.env, NEXT_PUBLIC_SITE_URL: "https://cognitive-traits.maro-create.com", NEXT_PUBLIC_ADSENSE_CLIENT: "", NEXT_PUBLIC_ADSENSE_SLOT: "", NEXT_PUBLIC_ADSENSE_SERVING_ENABLED: "" },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), ["ca-pub-3253036254640658", false]);
});
test("global analytics and private result pages do not load an ad slot", () => {
  assert.doesNotMatch(readFileSync("src/components/Analytics.tsx", "utf8"), /adsbygoogle/);
  assert.doesNotMatch(readFileSync("src/components/ResultView.tsx", "utf8"), /<AdSlot/);
});
