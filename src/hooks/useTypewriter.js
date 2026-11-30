import { useEffect, useState } from 'react';

export function useTypewriter(words, { typingSpeed = 68, deletingSpeed = 38, pauseMs = 1700 } = {}) {
  const safeWords = words && words.length > 0 ? words : ['Aspiring Software Developer'];
  const [wordIndex, setWordIndex] = useState(0);
  const [displayed, setDisplayed] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (reducedMotion) {
      setDisplayed(safeWords[0]);
      return undefined;
    }

    const currentWord = safeWords[wordIndex % safeWords.length];
    let timeout;

    if (!isDeleting && displayed === currentWord) {
      timeout = setTimeout(() => setIsDeleting(true), pauseMs);
    } else if (isDeleting && displayed === '') {
      setIsDeleting(false);
      setWordIndex((prev) => (prev + 1) % safeWords.length);
    } else {
      const nextText = isDeleting
        ? currentWord.slice(0, displayed.length - 1)
        : currentWord.slice(0, displayed.length + 1);
      timeout = setTimeout(
        () => setDisplayed(nextText),
        isDeleting ? deletingSpeed : typingSpeed
      );
    }

    return () => clearTimeout(timeout);
  }, [displayed, isDeleting, wordIndex, safeWords, typingSpeed, deletingSpeed, pauseMs, reducedMotion]);

  return displayed || safeWords[0];
}
