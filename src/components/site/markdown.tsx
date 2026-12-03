import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/**
 * Renders markdown written in the admin. Raw HTML in the source is not rendered (react-markdown's default),
 * so a body can't inject scripts or styles.
 */
export function Markdown({ children }: { children: string }) {
    return (
        <div className="prose prose-site max-w-none prose-headings:font-heading prose-headings:font-medium prose-a:underline-offset-4 prose-img:rounded-lg">
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                    a: ({ href, children: label }) => {
                        const external = href ? /^https?:\/\//.test(href) : false;
                        return (
                            <a href={href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
                                {label}
                            </a>
                        );
                    },
                    img: ({ src, alt }) => <img src={src} alt={alt ?? ""} loading="lazy" />,
                }}
            >
                {children}
            </ReactMarkdown>
        </div>
    );
}
