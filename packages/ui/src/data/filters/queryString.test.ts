import { parseQueryString, stringifyQuery } from './queryString';
import { createQueryParams, getQueryParams, readQueryParam } from './utils';

describe('parseQueryString', () => {
    it('should parse, decode and sort params', () => {
        const query = parseQueryString('?b=caf%C3%A9+noir&a=1%3D2&c=x=y');
        expect({ ...query }).toEqual({ a: '1=2', b: 'café noir', c: 'x=y' });
        expect(Object.keys(query)).toEqual(['a', 'b', 'c']);
    });

    it('should handle empty, valueless and repeated params', () => {
        expect({ ...parseQueryString('') }).toEqual({});
        expect({ ...parseQueryString('?') }).toEqual({});
        expect({ ...parseQueryString('?a&b=&c=1&c=2&c') }).toEqual({ a: null, b: '', c: ['1', '2', null] });
    });

    it('should not throw on malformed encoding', () => {
        expect({ ...parseQueryString('?a=100%&b=%20100%&c=%E0%A4') }).toEqual({ a: '100%', b: ' 100%', c: '%E0%A4' });
    });

    it('should not expose nor alter the object prototype', () => {
        const query = parseQueryString('?__proto__=polluted');
        expect(Object.keys(query)).toEqual(['__proto__']);
        expect(query.toString).toBeUndefined();
        expect(({} as any).polluted).toBeUndefined();
    });
});

describe('stringifyQuery', () => {
    it('should sort and strictly encode params', () => {
        // Keys are not sorted on purpose, to check that stringifyQuery sorts them
        // eslint-disable-next-line sort-keys-fix/sort-keys-fix
        expect(stringifyQuery({ b: "é !'()*", a: 1 })).toEqual('a=1&b=%C3%A9%20%21%27%28%29%2A');
    });

    it('should handle undefined, null, empty and array values', () => {
        expect(stringifyQuery({ a: undefined, b: null, c: '', d: ['1', null, undefined, '2'], e: [] })).toEqual(
            'b&c=&d=1&d&d=2',
        );
    });
});

describe('query params utils', () => {
    const filters = { content: [{ content: { field: 'name', value: ['A & B', "l'été"] }, op: 'in' }], op: 'and' };

    it('should read back what createQueryParams wrote', () => {
        const search = createQueryParams({ filters, tab: 'files' });
        expect({ ...getQueryParams(search) }).toEqual({ filters: JSON.stringify(filters), tab: 'files' });
        expect(JSON.parse(readQueryParam('filters', { defaultValue: '' }, search))).toEqual(filters);
    });

    it('should return the default value when the param is missing', () => {
        expect(readQueryParam('missing', { defaultValue: 'default' }, '?a=1')).toEqual('default');
    });
});
