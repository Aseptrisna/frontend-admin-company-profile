import React, { useRef } from 'react';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  required?: boolean;
  minHeight?: string;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  label,
  placeholder = 'Enter text...',
  required = false,
  minHeight = '200px',
}) => {
  const editorRef = useRef<HTMLDivElement>(null);

  const handleBold = () => {
    document.execCommand('bold', false);
    editorRef.current?.focus();
  };

  const handleItalic = () => {
    document.execCommand('italic', false);
    editorRef.current?.focus();
  };

  const handleUnderline = () => {
    document.execCommand('underline', false);
    editorRef.current?.focus();
  };

  const handleBulletList = () => {
    document.execCommand('insertUnorderedList', false);
    editorRef.current?.focus();
  };

  const handleNumberList = () => {
    document.execCommand('insertOrderedList', false);
    editorRef.current?.focus();
  };

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div className="border border-gray-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-primary-500 focus-within:border-transparent">
        <div className="bg-gray-50 border-b border-gray-300 px-3 py-2 flex gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleBold}
            className="px-3 py-1 text-sm font-semibold border border-gray-300 rounded hover:bg-gray-100 bg-white"
            title="Bold"
          >
            B
          </button>
          <button
            type="button"
            onClick={handleItalic}
            className="px-3 py-1 text-sm italic border border-gray-300 rounded hover:bg-gray-100 bg-white"
            title="Italic"
          >
            I
          </button>
          <button
            type="button"
            onClick={handleUnderline}
            className="px-3 py-1 text-sm underline border border-gray-300 rounded hover:bg-gray-100 bg-white"
            title="Underline"
          >
            U
          </button>
          <div className="border-l border-gray-300 mx-1"></div>
          <button
            type="button"
            onClick={handleBulletList}
            className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-100 bg-white"
            title="Bullet List"
          >
            • List
          </button>
          <button
            type="button"
            onClick={handleNumberList}
            className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-100 bg-white"
            title="Numbered List"
          >
            1. List
          </button>
        </div>
        <div
          ref={editorRef}
          contentEditable
          className="px-4 py-3 focus:outline-none prose max-w-none"
          style={{ minHeight }}
          onInput={handleInput}
          dangerouslySetInnerHTML={{ __html: value }}
          data-placeholder={placeholder}
        />
      </div>
      <style>{`
        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #9ca3af;
          pointer-events: none;
          position: absolute;
        }
        [contenteditable] {
          overflow-y: auto;
        }
        [contenteditable] ul,
        [contenteditable] ol {
          margin-left: 1.5rem;
          margin-top: 0.5rem;
          margin-bottom: 0.5rem;
        }
        [contenteditable] ul {
          list-style-type: disc;
        }
        [contenteditable] ol {
          list-style-type: decimal;
        }
        [contenteditable] p {
          margin-bottom: 0.5rem;
        }
      `}</style>
    </div>
  );
};
