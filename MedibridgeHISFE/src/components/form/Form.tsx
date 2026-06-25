import React from 'react';
import { FormContext } from './Form.context';
import { FormRow } from './FormRow';
import { FormField } from './FormField';
import type { ComponentSize } from '../types';

export interface FormProps extends React.FormHTMLAttributes<HTMLFormElement> {
    size?: 'none' | ComponentSize;
    children: React.ReactNode;
}

const FormRoot = ({
    size = 'sm',
    children,
    style,
    ...props
}: FormProps) => {
    const getGap = (s: string) => {
        switch (s) {
            case 'xs': return '12px';
            case 'sm': return '16px';
            case 'md': return '20px';
            case 'lg': return '24px';
            case 'none': return '0px';
            default: return '16px';
        }
    };

    const rowGap = getGap(size);

    return (
        <FormContext.Provider value={{ size }}>
            <form
                style={{ width: '100%', display: 'flex', flexDirection: 'column', rowGap, ...style }}
                {...props}
            >
                {children}
            </form>
        </FormContext.Provider>
    );
};

FormRoot.displayName = 'Form';

export const Form = FormRoot as typeof FormRoot & {
    Row: typeof FormRow;
    Field: typeof FormField;
};

Form.Row = FormRow;
Form.Field = FormField;
