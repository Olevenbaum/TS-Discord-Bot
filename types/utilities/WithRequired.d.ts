/** Make the listed properties of T required */
export type WithRequired<T, Keys extends keyof T> = Omit<T, Keys> & Required<Pick<T, Keys>>;
