import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { I18nProvider } from "@/i18n";
import { LocaleLayout } from "@/components/layout/Layout";
import { Home } from "@/pages/Home";
import { ChapterPage, NotFound } from "@/pages/ChapterPage";

// 使用 hash 路由：纯静态托管下，深层链接（如 /#/zh/learn/architecture）无需服务端回退规则即可打开
export default function App() {
  return (
    <HashRouter>
      <I18nProvider locale={undefined}>
        <Routes>
          <Route path="/" element={<Navigate to="/zh" replace />} />
          <Route path="/:locale" element={<LocaleLayout />}>
            <Route index element={<Home />} />
            <Route path="learn/:slug" element={<ChapterPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="*" element={<Navigate to="/zh" replace />} />
        </Routes>
      </I18nProvider>
    </HashRouter>
  );
}
