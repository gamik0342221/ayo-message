globalThis.process ??= {}; globalThis.process.env ??= {};
import { a as requirePassword } from './index_D8eSdHaF.mjs';

function _mergeNamespaces(n, m) {
	for (var i = 0; i < m.length; i++) {
		const e = m[i];
		if (typeof e !== 'string' && !Array.isArray(e)) { for (const k in e) {
			if (k !== 'default' && !(k in n)) {
				const d = Object.getOwnPropertyDescriptor(e, k);
				if (d) {
					Object.defineProperty(n, k, d.get ? d : {
						enumerable: true,
						get: () => e[k]
					});
				}
			}
		} }
	}
	return Object.freeze(Object.defineProperty(n, Symbol.toStringTag, { value: 'Module' }));
}

var PasswordExports = requirePassword();

const Password = /*#__PURE__*/_mergeNamespaces({
	__proto__: null
}, [PasswordExports]);

export { Password as P };
