/** Text from config/site.ts with its *starred* words in the accent colour. */
export default function Headline({ text, accent }: { text: string; accent: string }) {
  return (
    <span className="whitespace-pre-line">
      {text.split("*").map((part, i) =>
        i % 2 ? (
          <span key={i} className={accent}>
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </span>
  );
}
