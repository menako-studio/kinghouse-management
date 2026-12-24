import { readdirSync } from "node:fs"
import { expect, it } from "vitest"

it("gives every Supabase migration its own version number", () => {
  // Supabase keys migrations by the digits before the first underscore. A repeated
  // version fails the deployment and holds back every later migration.
  const versions = readdirSync("supabase/migrations")
    .filter((f) => f.endsWith(".sql"))
    .map((f) => f.split("_")[0])
  expect(versions).toEqual([...new Set(versions)])
})
