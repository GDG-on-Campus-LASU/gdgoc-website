'use client';

import { useEffect, useRef } from 'react';
import type Quill from 'quill';
import 'quill/dist/quill.snow.css';
import styles from './RichTextEditor.module.css';

const TOOLBAR = [
  [{ header: [2, 3, false] }],
  ['bold', 'italic', 'strike', 'code'],
  ['link', 'blockquote', 'code-block'],
  [{ list: 'ordered' }, { list: 'bullet' }],
  ['clean'],
];

const BUTTON_LABELS: Record<string, string> = {
  '.ql-bold': 'Bold',
  '.ql-italic': 'Italic',
  '.ql-strike': 'Strikethrough',
  '.ql-code': 'Inline code',
  '.ql-link': 'Link',
  '.ql-blockquote': 'Quote',
  '.ql-code-block': 'Code block',
  '.ql-list[value="ordered"]': 'Numbered list',
  '.ql-list[value="bullet"]': 'Bulleted list',
  '.ql-clean': 'Clear formatting',
};

function labelToolbarButtons(host: HTMLElement) {
  for (const [selector, label] of Object.entries(BUTTON_LABELS)) {
    host.querySelectorAll<HTMLButtonElement>(`button${selector}`).forEach((button) => {
      button.title = label;
      button.setAttribute('aria-label', label);
    });
  }
}

const FORMATS = ['header', 'bold', 'italic', 'strike', 'code', 'link', 'blockquote', 'code-block', 'list'];

interface RichTextEditorProps {
  labelId: string;
  initialHtml: string;
  isDisabled: boolean;
  onChange: (html: string) => void;
}

export default function RichTextEditor({
  labelId,
  initialHtml,
  isDisabled,
  onChange,
}: RichTextEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const quillRef = useRef<Quill | null>(null);
  const onChangeRef = useRef(onChange);
  const initialHtmlRef = useRef(initialHtml);
  const isDisabledRef = useRef(isDisabled);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let isCancelled = false;

    import('quill').then(({ default: QuillEditor }) => {
      if (isCancelled) return;

      const mount = document.createElement('div');
      host.appendChild(mount);

      const quill = new QuillEditor(mount, {
        theme: 'snow',
        placeholder: 'Start writing your post. Use the toolbar above for headings, lists, links and code.',
        modules: { toolbar: TOOLBAR },
        formats: FORMATS,
      });

      if (initialHtmlRef.current) {
        quill.setContents(quill.clipboard.convert({ html: initialHtmlRef.current }), 'silent');
      }

      labelToolbarButtons(host);
      quill.root.setAttribute('role', 'textbox');
      quill.root.setAttribute('aria-multiline', 'true');
      quill.root.setAttribute('aria-labelledby', labelId);
      quill.enable(!isDisabledRef.current);
      quill.on('text-change', () => onChangeRef.current(quill.getSemanticHTML()));
      quillRef.current = quill;
    });

    return () => {
      isCancelled = true;
      quillRef.current = null;
      host.replaceChildren();
    };
  }, [labelId]);

  useEffect(() => {
    isDisabledRef.current = isDisabled;
    quillRef.current?.enable(!isDisabled);
  }, [isDisabled]);

  return <div ref={hostRef} className={styles.editor} />;
}
