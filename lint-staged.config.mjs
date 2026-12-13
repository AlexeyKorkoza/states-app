/** @type {import("lint-staged").Configuration} */
const config = {
  "*.{css,json,md}": ["prettier --write"],
  "*.{cjs,js,jsx,mjs,ts,tsx}": [
    "eslint --max-warnings=0 --fix",
    "prettier --write",
  ],
};

export default config;
