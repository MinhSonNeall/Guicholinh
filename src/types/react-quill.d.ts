declare module 'react-quill-new' {
    import React from 'react';

    export interface QuillOptions {
        theme?: string;
        modules?: any;
        formats?: string[];
        placeholder?: string;
        readOnly?: boolean;
        value?: string | { ops: any[] };
        defaultValue?: string | { ops: any[] };
        onChange?: (content: string, delta: any, source: string, editor: any) => void;
        onChangeSelection?: (range: any, source: string, editor: any) => void;
        onFocus?: (range: any, source: string, editor: any) => void;
        onBlur?: (previousRange: any, source: string, editor: any) => void;
        onKeyDown?: (event: any) => void;
        onKeyPress?: (event: any) => void;
        onKeyUp?: (event: any) => void;
        id?: string;
        className?: string;
        style?: React.CSSProperties;
        tabIndex?: number;
        preserveWhitespace?: boolean;
        children?: React.ReactElement<any>;
    }

    export default class ReactQuill extends React.Component<QuillOptions> {
        focus(): void;
        blur(): void;
        getEditor(): any;
    }
}
