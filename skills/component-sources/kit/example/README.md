# Example variation

The test that proved the kit: React Bits Aurora, PillNav and BlurText, an Astryx Button, the Scroll component, dark and light.
React Bits source is not kept here (its licence forbids redistributing the parts on their own); fetch it first:

    NODE_USE_ENV_PROXY=1 node ../../scripts/fetch.mjs . Aurora PillNav BlurText
    npm --prefix .. install --no-save motion @astryxdesign/core @stylexjs/stylex
    node ../build.mjs . --title example
