"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { CodeBlock } from "./CodeBlock";
import type { ComponentPropsWithoutRef } from "react";

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeHighlight]}
      components={{
        pre({ children }) {
          return <>{children}</>;
        },
        code({ className, children, ...props }: ComponentPropsWithoutRef<"code">) {
          const isBlock = className?.includes("language-") || className?.includes("hljs");
          if (isBlock) {
            return (
              <CodeBlock className={className}>
                {children}
              </CodeBlock>
            );
          }
          return (
            <code
              className="rounded bg-gray-100 px-1.5 py-0.5 text-sm font-mono text-indigo-700 dark:bg-gray-800 dark:text-indigo-300"
              {...props}
            >
              {children}
            </code>
          );
        },
        p({ children }) {
          return <p className="mb-3 last:mb-0">{children}</p>;
        },
        ul({ children }) {
          return <ul className="mb-3 ml-4 list-disc space-y-1 last:mb-0">{children}</ul>;
        },
        ol({ children }) {
          return <ol className="mb-3 ml-4 list-decimal space-y-1 last:mb-0">{children}</ol>;
        },
        li({ children }) {
          return <li className="pl-1">{children}</li>;
        },
        h1({ children }) {
          return <h1 className="mb-2 mt-4 text-xl font-bold first:mt-0">{children}</h1>;
        },
        h2({ children }) {
          return <h2 className="mb-2 mt-3 text-lg font-bold first:mt-0">{children}</h2>;
        },
        h3({ children }) {
          return <h3 className="mb-1.5 mt-2.5 text-base font-semibold first:mt-0">{children}</h3>;
        },
        blockquote({ children }) {
          return (
            <blockquote className="my-3 border-l-4 border-indigo-300 pl-4 italic text-gray-600 dark:border-indigo-600 dark:text-gray-400">
              {children}
            </blockquote>
          );
        },
        table({ children }) {
          return (
            <div className="my-3 overflow-x-auto">
              <table className="min-w-full border-collapse text-sm">
                {children}
              </table>
            </div>
          );
        },
        thead({ children }) {
          return <thead className="border-b-2 border-gray-200 dark:border-gray-700">{children}</thead>;
        },
        th({ children }) {
          return (
            <th className="px-3 py-2 text-left font-semibold text-gray-700 dark:text-gray-300">
              {children}
            </th>
          );
        },
        td({ children }) {
          return (
            <td className="border-b border-gray-100 px-3 py-2 dark:border-gray-800">
              {children}
            </td>
          );
        },
        a({ href, children }) {
          return (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-600 underline hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300"
            >
              {children}
            </a>
          );
        },
        strong({ children }) {
          return <strong className="font-semibold">{children}</strong>;
        },
        hr() {
          return <hr className="my-4 border-gray-200 dark:border-gray-700" />;
        },
      }}
    >
      {content}
    </ReactMarkdown>
  );
}
