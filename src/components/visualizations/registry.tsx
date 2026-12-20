import { lazy, Suspense, type ComponentType } from "react";
import type { VisualId } from "@/types/content";
import { useLocale } from "@/i18n";
import { getUI } from "@/data/chapters";

const map: Record<VisualId, ReturnType<typeof lazy<ComponentType>>> = {
  "plugin-vs-traditional": lazy(() => import("./PluginVsTraditional")),
  "di-concept": lazy(() => import("./DiConcept")),
  "brain-body": lazy(() => import("./BrainBody")),
  "boot-sequence": lazy(() => import("./BootSequence")),
  "first-plugin": lazy(() => import("./FirstPlugin")),
  "layered-panorama": lazy(() => import("./LayeredPanorama")),
  "patch-stack": lazy(() => import("./PatchStack")),
  "di-assembly": lazy(() => import("./DiAssembly")),
  "event-dispatch": lazy(() => import("./EventDispatch")),
  "fiber-state": lazy(() => import("./FiberState")),
  "message-journey": lazy(() => import("./MessageJourney")),
  "session-log": lazy(() => import("./SessionLog")),
  seam: lazy(() => import("./Seam")),
  "module-map": lazy(() => import("./ModuleMap")),
  "profile-builder": lazy(() => import("./ProfileBuilder")),
  "lifecycle-timeline": lazy(() => import("./LifecycleTimeline")),
  waterfall: lazy(() => import("./Waterfall")),
  "config-schema": lazy(() => import("./ConfigSchema")),
  "tool-pipeline": lazy(() => import("./ToolPipeline")),
  "hook-flow": lazy(() => import("./HookFlow")),
  "adapter-stream": lazy(() => import("./AdapterStream")),
  "bundle-install": lazy(() => import("./BundleInstall")),
};

export function Visual({ id }: { id: VisualId }) {
  const { locale } = useLocale();
  const t = getUI(locale);
  const C = map[id];
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-line bg-surface-2 p-6 text-center text-sm text-fg-3">{t.viz.placeholder}</div>
      }
    >
      <C />
    </Suspense>
  );
}
