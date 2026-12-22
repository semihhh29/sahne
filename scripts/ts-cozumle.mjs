// Node'un uzantısız TS içe aktarımlarını (./sahneler) bulabilmesi için: önce .ts, sonra .tsx dener.
import { registerHooks } from 'node:module';
registerHooks({
  resolve(spec, ctx, next) {
    try { return next(spec, ctx); } catch (e) {
      if (!spec.startsWith('.')) throw e;
      for (const ek of ['.ts', '.tsx']) { try { return next(spec + ek, ctx); } catch {} }
      throw e;
    }
  },
});
