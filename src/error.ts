/** An Error that also has the `error` property that versions before 1.1.0 threw on a plain object. */
export class QueryError extends Error {
    readonly error: string;

    constructor(message: string) {
        super(message);
        this.name = 'QueryError';
        this.error = message;
    }
}
