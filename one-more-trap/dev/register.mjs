// Lets plain Node run tgcloud/ modules: 'sdk' and 'sdk/*' resolve to the local emulator.
import { registerHooks } from 'node:module';
const sdk = new URL('./sdk.mjs', import.meta.url).href;
registerHooks({
  resolve(spec, ctx, next) {
    if (spec === 'sdk' || spec.startsWith('sdk/')) return { url: sdk, shortCircuit: true };
    return next(spec, ctx);
  },
});
