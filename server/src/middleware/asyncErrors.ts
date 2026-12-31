/**
 * Express 4 does not forward rejected promises from async routes.
 * Wrapping each layer sends those failures to the central error handler.
 * Successful responses are unchanged.
 */
import { createRequire } from 'module';

const nodeRequire = createRequire(__filename);
const Layer = nodeRequire('express/lib/router/layer');

Object.defineProperty(Layer.prototype, 'handle', {
  enumerable: true,
  configurable: true,
  get(this: { __handle?: Function }) {
    return this.__handle;
  },
  set(this: { __handle?: Function }, fn: Function) {
    // Express identifies error handlers by their four parameters.
    if (fn.length === 4) {
      this.__handle = fn;
      return;
    }
    this.__handle = function asyncWrapped(this: unknown, req: unknown, res: unknown, next: (err?: unknown) => void) {
      try {
        const result = fn.call(this, req, res, next);
        if (result && typeof (result as Promise<unknown>).catch === 'function') {
          (result as Promise<unknown>).catch(next);
        }
        return result;
      } catch (err) {
        next(err);
      }
    };
  }
});
