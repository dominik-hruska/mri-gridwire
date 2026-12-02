// Creates or updates the Storyblok components defined in schema.mjs.
// Run: node --env-file=.env scripts/storyblok/push-schema.mjs
import { mapi } from "./lib/mapi.mjs";
import { components } from "./schema.mjs";

const { components: existing } = await mapi("GET", "/components");
const byName = new Map(existing.map((component) => [component.name, component]));

for (const component of components) {
  const current = byName.get(component.name);
  if (current) {
    await mapi("PUT", `/components/${current.id}`, {
      component: { ...component, id: current.id },
    });
    console.log(`updated  ${component.name}`);
  } else {
    await mapi("POST", "/components", { component });
    console.log(`created  ${component.name}`);
  }
}
