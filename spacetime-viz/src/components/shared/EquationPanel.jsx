import { useState } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

/**
 * Panel for displaying mathematical equations with LaTeX rendering
 */
export default function EquationPanel({ title, equations, isOpen: initialOpen = true }) {
  const [isOpen, setIsOpen] = useState(initialOpen);

  const renderLatex = (latex) => {
    try {
      return katex.renderToString(latex, {
        throwOnError: false,
        displayMode: false
      });
    } catch (e) {
      return latex;
    }
  };

  const renderLatexBlock = (latex) => {
    try {
      return katex.renderToString(latex, {
        throwOnError: false,
        displayMode: true
      });
    } catch (e) {
      return latex;
    }
  };

  return (
    <div className="bg-gray-900 rounded-lg border border-gray-700 overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 flex justify-between items-center hover:bg-gray-800 transition-colors"
      >
        <h3 className="text-lg font-semibold text-spacetime-gold">
          {title}
        </h3>
        <span className="text-gray-400">
          {isOpen ? '▼' : '▶'}
        </span>
      </button>

      {isOpen && (
        <div className="px-4 py-3 space-y-4 border-t border-gray-700">
          {equations.map((eq, index) => (
            <div key={index} className="equation-item">
              {eq.label && (
                <div className="text-sm font-medium text-gray-300 mb-1">
                  {eq.label}
                </div>
              )}

              {eq.formula && (
                <div
                  className="equation-formula my-2 overflow-x-auto"
                  dangerouslySetInnerHTML={{ __html: renderLatexBlock(eq.formula) }}
                />
              )}

              {eq.inline && (
                <div
                  className="equation-inline text-sm text-gray-300"
                  dangerouslySetInnerHTML={{ __html: renderLatex(eq.inline) }}
                />
              )}

              {eq.values && (
                <div className="mt-2 space-y-1">
                  {eq.values.map((val, i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span className="text-gray-400">{val.name}:</span>
                      <span className="font-mono text-spacetime-blue">{val.value}</span>
                    </div>
                  ))}
                </div>
              )}

              {eq.description && (
                <p className="text-xs text-gray-500 mt-2 italic">
                  {eq.description}
                </p>
              )}

              {eq.highlight && (
                <div className="mt-2 p-2 bg-spacetime-purple bg-opacity-20 border border-spacetime-purple rounded">
                  <p className="text-sm text-spacetime-purple font-medium">
                    {eq.highlight}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <style jsx>{`
        .equation-formula {
          display: flex;
          justify-content: center;
          padding: 0.5rem 0;
        }

        .equation-inline {
          line-height: 2;
        }

        .katex {
          font-size: 1.1em;
        }

        .katex-display {
          margin: 0.5rem 0;
        }
      `}</style>
    </div>
  );
}

/**
 * Utility component for inline math
 */
export function InlineMath({ latex }) {
  const renderLatex = (latex) => {
    try {
      return katex.renderToString(latex, {
        throwOnError: false,
        displayMode: false
      });
    } catch (e) {
      return latex;
    }
  };

  return (
    <span
      className="inline-math"
      dangerouslySetInnerHTML={{ __html: renderLatex(latex) }}
    />
  );
}

/**
 * Utility component for block math
 */
export function BlockMath({ latex }) {
  const renderLatex = (latex) => {
    try {
      return katex.renderToString(latex, {
        throwOnError: false,
        displayMode: true
      });
    } catch (e) {
      return latex;
    }
  };

  return (
    <div
      className="block-math my-4 overflow-x-auto"
      dangerouslySetInnerHTML={{ __html: renderLatex(latex) }}
    />
  );
}
