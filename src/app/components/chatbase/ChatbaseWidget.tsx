import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { useAuth } from "../AuthContext";

declare global {
  interface Window {
    chatbase?: ((...args: unknown[]) => unknown) & { q?: unknown[] };
    __CLEANSWIFT_CHATBASE_BOT_ID__?: string;
  }
}

const CHATBASE_SCRIPT_ID = "chatbase-embed-script";
const CHATBASE_SESSION_KEY = "cleanswift_chatbase_loaded";
const CHATBASE_BOT_ID = "RjYWSIgxWEizGQ9Rzkd1V";
const CHATBASE_SCRIPT_URL = "https://www.chatbase.co/embed.min.js";

type ChatbaseWidgetProps = {
  mode: "landing" | "dashboard";
};

function injectChatbaseBootstrap() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  if (window.sessionStorage.getItem(CHATBASE_SESSION_KEY) === "true") {
    return;
  }

  if (typeof window.chatbase !== "function" || window.chatbase("getState") !== "initialized") {
    const stub = ((...args: unknown[]) => {
      const stubFn = window.chatbase as ((...args: unknown[]) => unknown) & { q?: unknown[] } | undefined;
      if (!stubFn) {
        return;
      }

      stubFn.q = stubFn.q || [];
      stubFn.q.push(args);
    }) as ((...args: unknown[]) => unknown) & { q?: unknown[] };

    window.chatbase = new Proxy(stub, {
      get(target, prop) {
        if (prop === "q") {
          return target.q;
        }

        return (...args: unknown[]) => target(prop, ...args);
      },
    }) as Window["chatbase"];
  }

  if (document.getElementById(CHATBASE_SCRIPT_ID)) {
    window.sessionStorage.setItem(CHATBASE_SESSION_KEY, "true");
    return;
  }

  const onLoad = () => {
    const script = document.createElement("script");
    script.src = CHATBASE_SCRIPT_URL;
    script.id = CHATBASE_SCRIPT_ID;
    script.setAttribute("domain", "www.chatbase.co");
    document.body.appendChild(script);
    window.sessionStorage.setItem(CHATBASE_SESSION_KEY, "true");
  };

  if (document.readyState === "complete") {
    onLoad();
  } else {
    window.addEventListener("load", onLoad, { once: true });
  }
}

export function ChatbaseWidget({ mode }: ChatbaseWidgetProps) {
  const { isLoggedIn } = useAuth();
  const location = useLocation();
  const hasScheduledAutoOpen = useRef(false);

  useEffect(() => {
    if (mode === "dashboard" && !isLoggedIn) {
      return;
    }

    injectChatbaseBootstrap();

    const isChatbaseInitialized = () =>
      typeof window.chatbase === "function" && window.chatbase("getState") === "initialized";

    if (isChatbaseInitialized()) {
      window.chatbase!("show");
    }

    return () => {
      if (isChatbaseInitialized()) {
        window.chatbase!("hide");
      }
    };
  }, [isLoggedIn, mode]);

  useEffect(() => {
    if (mode !== "landing") {
      return;
    }

    if (typeof window === "undefined") {
      return;
    }

    const triggerChat = () => {
      if (!hasScheduledAutoOpen.current && window.chatbase) {
        hasScheduledAutoOpen.current = true;
        window.chatbase("open");
      }
    };

    const timeoutId = window.setTimeout(triggerChat, 8000);

    const handleScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) {
        return;
      }

      const progress = window.scrollY / maxScroll;
      if (progress >= 0.4) {
        triggerChat();
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [mode, location.pathname]);

  return null;
}
