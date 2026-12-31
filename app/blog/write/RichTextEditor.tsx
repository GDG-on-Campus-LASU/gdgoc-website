'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type Quill from 'quill';
import type ImageBlot from 'quill/formats/image';
import 'quill/dist/quill.snow.css';
import type { BlogPicture } from '../pictures';
import PicturePicker from './PicturePicker';
import styles from './RichTextEditor.module.css';

const TOOLBAR = [
  [{ header: [2, 3, false] }],
  ['bold', 'italic', 'strike', 'code'],
  ['link', 'image', 'blockquote', 'code-block'],
  [{ list: 'ordered' }, { list: 'bullet' }],
  ['clean'],
];

const BUTTON_LABELS: Record<string, string> = {
  '.ql-bold': 'Bold',
  '.ql-italic': 'Italic',
  '.ql-strike': 'Strikethrough',
  '.ql-code': 'Inline code',
  '.ql-link': 'Link',
  '.ql-image': 'Picture',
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

const FORMATS = ['header', 'bold', 'italic', 'strike', 'code', 'link', 'image', 'blockquote', 'code-block', 'list'];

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
  /** Where the picture goes, or null while the picker is closed. */
  const [adding, setAdding] = useState<{ at: number; file: File | null } | null>(null);
  const closePicker = useCallback(() => setAdding(null), []);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let isCancelled = false;

    import('quill').then(({ default: QuillEditor }) => {
      if (isCancelled) return;

      // Google refuses its photos to pages that say where the request came from.
      const BaseImage = QuillEditor.import('formats/image') as typeof ImageBlot;
      class QuietImage extends BaseImage {
        static create(value: string) {
          const image = super.create(value);
          image.setAttribute('referrerpolicy', 'no-referrer');
          return image;
        }
      }
      QuillEditor.register('formats/image', QuietImage, true);

      const mount = document.createElement('div');
      host.appendChild(mount);

      const quill = new QuillEditor(mount, {
        theme: 'snow',
        placeholder: 'Start writing your post. Use the toolbar above for headings, lists, links, pictures and code.',
        modules: {
          toolbar: {
            container: TOOLBAR,
            handlers: { image: () => setAdding({ at: quill.getSelection(true)?.index ?? quill.getLength(), file: null }) },
          },
          // By default a pasted or dropped file is written into the article itself, which the chapter API then removes.
          uploader: {
            mimetypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'image/heic'],
            handler: ({ index }: { index: number }, [file]: File[]) => { if (file) setAdding({ at: index, file }); },
          },
        },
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

  function addPicture({ src, alt }: BlogPicture) {
    const quill = quillRef.current;
    const at = adding?.at ?? 0;
    setAdding(null);
    if (!quill) return;
    // On its own line, so it stands between paragraphs.
    const isMidLine = quill.getLine(at)[1] > 0;
    if (isMidLine) quill.insertText(at, '\n', 'user');
    const index = isMidLine ? at + 1 : at;
    quill.insertEmbed(index, 'image', src, 'user');
    quill.formatText(index, 1, 'alt', alt, 'user');
    quill.insertText(index + 1, '\n', 'user');
    quill.setSelection(index + 2, 0, 'user');
  }

  return (
    <>
      <div ref={hostRef} className={styles.editor} />
      {adding && !isDisabled && <PicturePicker initialFile={adding.file} onPick={addPicture} onClose={closePicker} />}
    </>
  );
}
