/** True on Apple platforms, where the command key replaces Ctrl in shortcuts. */
export function isApplePlatform(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const platform = nav.userAgentData?.platform ?? navigator.platform ?? '';
  return /mac|iphone|ipad|ipod/i.test(platform);
}

/** Label for the primary modifier key: "⌘" on Apple platforms, "Ctrl" elsewhere. */
export const modifierKeyLabel = (): string => (isApplePlatform() ? '⌘' : 'Ctrl');
