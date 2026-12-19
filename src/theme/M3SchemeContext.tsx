import {createContext, useContext} from 'react';

export type M3Scheme = 'dark' | 'light';

export const M3SchemeContext = createContext<M3Scheme>('dark');

/** The scheme currently in effect for this subtree. */
export const useM3Scheme = (): M3Scheme => useContext(M3SchemeContext);
