// Sets the Visual Editor preview URLs of the space.
// Run: node --env-file=.env scripts/storyblok/configure-space.mjs
import { mapi } from "./lib/mapi.mjs";

const PRODUCTION_URL = "https://mri-gridwire.netlify.app/";
const LOCAL_URL = "https://localhost:3000/";

await mapi("PUT", "", {
  space: {
    domain: PRODUCTION_URL,
    environments: [{ name: "Local (yarn dev:https)", location: LOCAL_URL }],
  },
});

const { space } = await mapi("GET", "");
console.log("domain:", space.domain);
console.log("environments:", JSON.stringify(space.environments));
