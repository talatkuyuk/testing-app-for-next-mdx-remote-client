type Props = {
  error: unknown;
};

// errors passed through getStaticProps are plain objects, not Error instances
function getErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "message" in error) {
    return String(error.message);
  }

  return String(error);
}

export default function ErrorComponent({ error }: Props) {
  const message = getErrorMessage(error);

  return (
    <div id="mdx-error">
      <pre style={{ color: "red" }}>
        <code>{message}</code>
      </pre>
    </div>
  );
}
