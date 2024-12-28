import type { 
    MouseEvent as ReactMouseEvent, 
    FormEvent as ReactFormEvent,
    ChangeEvent as ReactChangeEvent 
} from 'react';

export type MouseEvent = ReactMouseEvent<HTMLElement>;
export type FormEvent = ReactFormEvent<HTMLFormElement>;
export type ChangeEvent = ReactChangeEvent<HTMLInputElement>;

export interface CustomEvent {
    type: string;
    payload: any;
}