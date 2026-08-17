'use strict'

/**
 * dsh-chat-skin — node half.
 *
 * Pure-browser UI plugin: the host side has nothing to do. It exists so the
 * profile row mounts a real Loader fiber; the browser half ships through
 * `exports["./client"]` (declared via `dsh.client` in package.json).
 */

/** Plugin name (row `name`). */
exports.name = 'dsh-chat-skin'

/** No host services are required. */
exports.inject = []

/** No host work. */
exports.apply = function apply() {
  // intentionally empty — everything lives in the browser half
}