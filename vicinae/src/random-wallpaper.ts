import { showHUD } from "@vicinae/api";
import { applyWallpaper, commandOptions, filterLibrary, isLive, missingTools, scanWallpapers, variantRoots } from "./lib";

// No view, so it can sit on a keybind. Stills only: a shuffle should not start a
// video decoder on battery. Picking a clip stays a choice made in the picker.
export default async function randomWallpaper() {
  const { scan, apply } = commandOptions();
  const missing = missingTools();
  if (missing.length) return showHUD(`Install ${missing.join(", ")} to change wallpapers`);
  let library;
  try { library = await scanWallpapers(scan); }
  catch { return showHUD("Could not read the wallpaper folder. Check extension preferences."); }
  const pool = filterLibrary(library, "", new Set()).filter((w) => !w.current && !isLive(w.path));
  // A picture first, then one of its variants, so 36 recolours of one image do not make it 36 times as likely.
  const roots = variantRoots(library);
  const stacks = new Map<string, typeof pool>();
  for (const w of pool) {
    const root = roots.get(w.path) ?? w.path;
    stacks.set(root, [...(stacks.get(root) ?? []), w]);
  }
  const any = <T>(items: T[]) => items[Math.floor(Math.random() * items.length)];
  const pick = stacks.size > 0 ? any(any([...stacks.values()])) : undefined;
  if (!pick) return showHUD("No other still wallpapers in the library");
  if (!applyWallpaper(pick.path, apply)) {
    return showHUD("Could not change the wallpaper");
  }
}
