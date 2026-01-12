import { seedGoonsToStrapi } from "./utils/seed";

seedGoonsToStrapi()
  .then(() => console.log("Done"))
  .catch((e) => console.error(e));
