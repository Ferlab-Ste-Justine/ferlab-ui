export type TQueryValue = string | null;
export type TParsedQuery = Record<string, TQueryValue | TQueryValue[]>;

/** Decodes every valid percent-encoded sequence and leaves malformed ones as is, instead of throwing */
const decode = (value: string): string => {
    try {
        return decodeURIComponent(value);
    } catch {
        return value.replace(/(?:%[0-9a-f]{2})+/gi, (sequence) => {
            try {
                return decodeURIComponent(sequence);
            } catch {
                return sequence;
            }
        });
    }
};

/** encodeURIComponent, plus the characters reserved by RFC 3986 that it leaves untouched */
const encode = (value: unknown): string =>
    encodeURIComponent(String(value)).replace(
        /[!'()*]/g,
        (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
    );

/**
 * Keys are sorted, a repeated key gives an array and a key without `=` gives null.
 * The result has no prototype, so that a key coming from the url can't alter it.
 */
export const parseQueryString = (search: string): TParsedQuery => {
    const query: TParsedQuery = Object.create(null);

    search
        .trim()
        .replace(/^[?#&]/, '')
        .split('&')
        .filter((param) => param !== '')
        .forEach((param) => {
            const spaced = param.replace(/\+/g, ' ');
            const separator = spaced.indexOf('=');
            const key = decode(separator === -1 ? spaced : spaced.slice(0, separator));
            const value = separator === -1 ? null : decode(spaced.slice(separator + 1));
            const current = query[key];

            query[key] = current === undefined ? value : ([] as TQueryValue[]).concat(current, value);
        });

    return Object.keys(query)
        .sort()
        .reduce((sorted: TParsedQuery, key) => {
            sorted[key] = query[key];
            return sorted;
        }, Object.create(null));
};

/** Keys are sorted, undefined values are skipped and null gives a key without `=` */
export const stringifyQuery = (query: Record<string, unknown>): string =>
    Object.keys(query)
        .sort()
        .flatMap((key) => {
            const value = query[key];
            const values: unknown[] = Array.isArray(value) ? value : [value];

            return values
                .filter((item) => item !== undefined)
                .map((item) => (item === null ? encode(key) : `${encode(key)}=${encode(item)}`));
        })
        .join('&');
