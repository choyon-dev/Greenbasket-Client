import Markdown from 'react-markdown';

interface RichTextProps {
  children: string;
}

/**
 * Shows formatted text that staff wrote. HTML inside the text is shown as text and unsafe links are
 * removed, so it cannot add scripts to the page. Headings start at level 2, below the page title.
 */
export function RichText({ children }: RichTextProps) {
  return (
    <div className="flex flex-col gap-4 leading-relaxed break-words">
      <Markdown
        allowedElements={['p', 'h1', 'h2', 'h3', 'strong', 'em', 'ul', 'ol', 'li', 'a', 'br']}
        unwrapDisallowed
        components={{
          h1: ({ children: content }) => <h2 className="text-xl font-semibold">{content}</h2>,
          h2: ({ children: content }) => <h2 className="text-xl font-semibold">{content}</h2>,
          h3: ({ children: content }) => <h3 className="text-lg font-semibold">{content}</h3>,
          ul: ({ children: content }) => (
            <ul className="flex list-disc flex-col gap-1 pl-6">{content}</ul>
          ),
          ol: ({ children: content }) => (
            <ol className="flex list-decimal flex-col gap-1 pl-6">{content}</ol>
          ),
          a: ({ children: content, href }) => (
            <a href={href} className="link">
              {content}
            </a>
          ),
        }}
      >
        {children}
      </Markdown>
    </div>
  );
}
