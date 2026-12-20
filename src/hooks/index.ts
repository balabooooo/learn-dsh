import { useCallback, useEffect, useRef, useState } from "react";

interface SteppedOptions {
  totalSteps: number;
  /** 自动播放间隔（毫秒） */
  interval?: number;
}

/** 分步动画的通用状态机：上一步 / 下一步 / 自动播放 / 重置 */
export function useStepped({ totalSteps, interval = 1800 }: SteppedOptions) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const next = useCallback(() => {
    setCurrentStep((prev) => Math.min(prev + 1, totalSteps - 1));
  }, [totalSteps]);

  const prev = useCallback(() => {
    setCurrentStep((p) => Math.max(p - 1, 0));
  }, []);

  const reset = useCallback(() => {
    setCurrentStep(0);
    setIsPlaying(false);
  }, []);

  const goTo = useCallback(
    (i: number) => {
      setCurrentStep(Math.max(0, Math.min(i, totalSteps - 1)));
    },
    [totalSteps],
  );

  const toggle = useCallback(() => {
    setCurrentStep((p) => (p >= totalSteps - 1 ? 0 : p));
    setIsPlaying((p) => !p);
  }, [totalSteps]);

  useEffect(() => {
    if (!isPlaying) return;
    timer.current = setInterval(() => {
      setCurrentStep((p) => {
        if (p >= totalSteps - 1) {
          setIsPlaying(false);
          return p;
        }
        return p + 1;
      });
    }, interval);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [isPlaying, totalSteps, interval]);

  // 用户手动点「上一步/下一步」时停止自动播放
  const manual =
    <A extends unknown[]>(fn: (...args: A) => void) =>
    (...args: A) => {
      stop();
      fn(...args);
    };

  return {
    currentStep,
    totalSteps,
    isPlaying,
    next: manual(next),
    prev: manual(prev),
    reset,
    goTo: manual(goTo),
    toggle,
    isFirst: currentStep === 0,
    isLast: currentStep >= totalSteps - 1,
  };
}

export function useTheme() {
  const [dark, setDark] = useState(() =>
    typeof document !== "undefined" ? document.documentElement.classList.contains("dark") : false,
  );
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("dsh-theme", next ? "dark" : "light");
    } catch {}
  };
  return { dark, toggle };
}

const PROGRESS_KEY = "dsh-progress";

export function useProgress() {
  const [completed, setCompleted] = useState<Set<string>>(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem(PROGRESS_KEY) || "[]"));
    } catch {
      return new Set();
    }
  });

  const persist = (next: Set<string>) => {
    setCompleted(next);
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify([...next]));
    } catch {}
  };

  const toggle = (slug: string) => {
    const next = new Set(completed);
    if (next.has(slug)) next.delete(slug);
    else next.add(slug);
    persist(next);
  };

  return { completed, toggle, isDone: (slug: string) => completed.has(slug) };
}
