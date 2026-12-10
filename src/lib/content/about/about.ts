const files = import.meta.glob('./*.txt', {
  query: '?raw',
  import: 'default',
  eager: true
}) as Record<string, string>;

export const aboutTexts: Record<string, string[]> = Object.fromEntries(
  Object.entries(files).map(([path, text]) => {
    const id = path.split('/').pop()!.replace('.txt', '');

    return [
      id,
      text
        .split(/\n\s*\n/)
        .map((part) => part.trim())
        .filter(Boolean)
    ];
  })
);